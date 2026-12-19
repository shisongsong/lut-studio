/**
 * LUT ARCHIVE — Cloudflare Worker.
 *
 * Static assets are served from env.ASSETS. The worker adds, on top of that:
 *
 *  1. clean URLs. The crawlable pages are generated as `foo.html` files but are
 *     canonical without the extension (`/guides/raw-in-browser`), so `.html` is
 *     redirected to the clean path and a missing extensionless asset is retried
 *     with `.html` / `/index.html`. Without this every page would have two URLs
 *     and Google would pick one for us.
 *  2. a real 404 page instead of the assets binding's bare "Not Found".
 *  3. /api/geo, the country hint the client uses for its initial language.
 *  4. /api/beacon, first-party, cookieless analytics (see public/js/beacon.js):
 *     pageviews, the product funnel and field Core Web Vitals go to D1. Crawler
 *     hits are counted separately so the daily report can tell "nobody visits"
 *     apart from "crawlers visit but the pages lose the ranking".
 *  5. cache headers that tell the truth: fonts, vendor binaries and marketing
 *     photos change only on a redesign, so they may sit in the browser cache;
 *     HTML and app JS stay on a short TTL because they change together.
 *
 * `run_worker_first` is on in wrangler.jsonc so these redirects are ours and
 * not the assets layer's temporary 307s: a permanent redirect is what tells a
 * crawler the two URLs are one page.
 *
 * Note: do NOT set `content-encoding` on responses here. Cloudflare compresses
 * Worker responses on its own, so an origin-compressed body ends up compressed
 * twice and the browser only undoes one layer. The LUT pack is instead shipped
 * as a plain `luts.bin.gz` asset that the page inflates itself.
 *
 * Analytics privacy: no IP address is stored (it is never read), the user agent
 * is reduced to a short label, the referrer to a bare hostname, and the visitor
 * id is random and browser-generated. Nothing here links a visit to a photo —
 * photos never leave the device at all.
 */
import { notFoundHtml } from './not-found.js';

// Built per request: workerd rejects constructing responses at module scope.
const notFound = () =>
  new Response(notFoundHtml, {
    status: 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });

const REDIRECT = (location, status = 301) =>
  new Response(null, { status, headers: { location, 'cache-control': 'public, max-age=3600' } });

const noContent = () =>
  new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

function withHeaders(response, headers) {
  const next = new Response(response.body, response);
  for (const [name, value] of Object.entries(headers)) next.headers.set(name, value);
  return next;
}

async function asset(env, request, pathname) {
  const url = new URL(request.url);
  url.pathname = pathname;
  return env.ASSETS.fetch(new Request(url, request));
}

// ---- crawler classification ------------------------------------------------
// Order matters: the named crawlers are also matched by the generic pattern, so
// test the specific ones first. AI crawlers are tracked by name on purpose: the
// pages are written for answer engines too, and this is the only way to know
// whether they actually arrive.
const NAMED_BOTS = [
  // Our own probes (scripts/seo-audit.mjs, scripts/seo-validate.mjs) fetch every
  // page in the sitemap whenever the daily run checks the deploy. They are real
  // requests at the edge — they appear in the Cloudflare request chart and make
  // 09:40 look like a traffic spike — so they get their own family instead of
  // being silently mixed into visitor data or into the crawler counts.
  [/lutarchiveseomonitor/i, 'self-monitor'],
  [/googlebot|google-inspectiontool|googleother/i, 'googlebot'],
  [/bingbot|bingpreview|adidxbot/i, 'bingbot'],
  [/baiduspider/i, 'baiduspider'],
  [/yandex(bot|images)/i, 'yandexbot'],
  [/applebot/i, 'applebot'],
  [/duckduckbot/i, 'duckduckbot'],
  [/gptbot|openai/i, 'gptbot'],
  [/claudebot|claude-web|anthropic/i, 'claudebot'],
  [/perplexitybot|perplexity/i, 'perplexitybot'],
  [/ccbot|commoncrawl/i, 'ccbot'],
  [/bytespider/i, 'bytespider'],
  [/petalbot|huaweicloud/i, 'petalbot'],
  [/semrushbot|ahrefsbot|mj12bot|dotbot|dataforseo|screaming frog/i, 'seo-tools'],
  [/amazonbot/i, 'amazonbot'],
  [/facebookexternalhit|twitterbot|linkedinbot|telegrambot|whatsapp|slackbot/i, 'social-preview'],
  [/curl\/|wget\/|python-requests|python-urllib|go-http-client|okhttp|axios\/|node-fetch|undici|postman/i, 'script'],
  [/headlesschrome|puppeteer|playwright|lighthouse|chrome-lighthouse/i, 'headless-browser'],
  [/bot\b|crawler|spider|slurp|crawl/i, 'other-bot'],
];

function classifyBot(ua) {
  if (!ua) return 'no-ua';
  for (const [re, name] of NAMED_BOTS) if (re.test(ua)) return name;
  return '';
}

// A URL a crawler would consider a page (not an asset request).
function looksLikePage(path) {
  return !path.includes('.');
}

// ---- analytics -------------------------------------------------------------
const DAY_OFFSET_SECONDS = 8 * 60 * 60; // reports are in the owner's UTC+8 day

function dayOf(ts) {
  return new Date((ts + DAY_OFFSET_SECONDS) * 1000).toISOString().slice(0, 10);
}

function clip(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max);
}

function intIn(value, min, max) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

function cleanPath(value) {
  let path = clip(value, 120);
  if (!path.startsWith('/')) path = '/' + path;
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

function validVid(value) {
  const vid = typeof value === 'string' ? value : '';
  return /^[a-z0-9]{6,24}$/.test(vid) ? vid : '';
}

const DEVICES = new Set(['desktop', 'tablet', 'mobile']);

async function handleBeacon(request, env, ctx) {
  if (request.method !== 'POST') return noContent();

  // Same-origin only. sendBeacon from the site sends `Origin`; a curl drive-by
  // usually does not, so a missing origin is accepted but a foreign one is not.
  const origin = request.headers.get('origin');
  if (origin) {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      return noContent();
    }
    if (originHost && originHost !== new URL(request.url).host) return noContent();
  }

  let body;
  try {
    const text = await request.text();
    if (text.length > 4096) return noContent();
    body = JSON.parse(text);
  } catch {
    return noContent();
  }
  if (!body || typeof body !== 'object') return noContent();
  if (!env.DB) return noContent();

  const ua = request.headers.get('user-agent') || '';
  if (classifyBot(ua)) return noContent(); // do not let crawlers pollute human data

  const now = Math.floor(Date.now() / 1000);
  const day = dayOf(now);
  const country = clip((request.cf && request.cf.country) || '', 4);
  const base = body.b && typeof body.b === 'object' ? body.b : {};
  const vid = validVid(base.vid);
  if (!vid) return noContent();

  const path = cleanPath(base.p);
  const device = DEVICES.has(base.d) ? base.d : '';
  const kind = body.t;

  const write = (async () => {
    try {
      if (kind === 'p') {
        await env.DB.prepare(
          `INSERT INTO visits (day, ts, vid, path, ref, country, lang, device, client, new_visitor, vw, ua)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            day,
            now,
            vid,
            path,
            clip(base.r, 60),
            country,
            clip(base.l, 12),
            device,
            'browser',
            base.n ? 1 : 0,
            intIn(base.w, 0, 8000),
            uaFamily(ua) // coarse family label, never the raw UA string
          )
          .run();
      } else if (kind === 'v') {
        const v = body.v && typeof body.v === 'object' ? body.v : {};
        await env.DB.prepare(
          `INSERT INTO vitals (day, ts, vid, path, device, country, lcp, inp, cls, ttfb, fcp)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            day,
            now,
            vid,
            path,
            device,
            country,
            intIn(v.lcp, 0, 120000),
            intIn(v.inp, 0, 120000),
            intIn(v.cls, 0, 100000),
            intIn(v.ttfb, 0, 120000),
            intIn(v.fcp, 0, 120000)
          )
          .run();
      } else if (kind === 'e') {
        const name = clip(body.n, 40);
        if (!name) return;
        await env.DB.prepare(
          `INSERT INTO events (day, ts, vid, name, path, meta, country, device)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(day, now, vid, name, path, clip(body.m, 160), country, device)
          .run();
      }
    } catch {
      // Analytics must never take the site down; a failed insert is dropped.
    }
  })();

  ctx.waitUntil(write);
  return noContent();
}

function jsonResponse(data, status = 200, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
    },
  });
}

let statsCache = { at: 0, data: null };

async function handleStats(request, env) {
  if (request.method !== 'GET') return noContent();
  if (!env.DB) return jsonResponse({ ok: false }, 503);

  const nowMs = Date.now();
  if (statsCache.data && nowMs - statsCache.at < 60 * 1000) {
    return jsonResponse(statsCache.data, 200, 'public, max-age=60');
  }

  try {
    const [oldPackResult, newPackResult, oldLookResult, newLookResult] = await Promise.all([
      env.DB.prepare("SELECT COUNT(DISTINCT vid) AS people FROM events WHERE name = 'download_pack'").all(),
      env.DB.prepare(
        "SELECT COUNT(*) AS clicks, COUNT(DISTINCT vid) AS people FROM events WHERE name = 'pack_downloaded'"
      ).all(),
      env.DB.prepare(
        "SELECT json_extract(meta, '$.d') AS look, COUNT(DISTINCT vid) AS n FROM events WHERE name = 'look_download' AND meta != '' GROUP BY look"
      ).all(),
      env.DB.prepare(
        "SELECT json_extract(meta, '$.d') AS look, COUNT(DISTINCT vid) AS n FROM events WHERE name = 'look_downloaded' AND meta != '' GROUP BY look"
      ).all(),
    ]);
    const oldPack = (oldPackResult.results && oldPackResult.results[0]) || {};
    const newPack = (newPackResult.results && newPackResult.results[0]) || {};
    const oldPeople = Number(oldPack.people) || 0;
    const newPeople = Number(newPack.people) || 0;
    const looks = {};
    for (const rows of [oldLookResult.results || [], newLookResult.results || []]) {
      for (const row of rows) {
        if (row.look && /^[a-z0-9-]+$/.test(row.look)) looks[row.look] = (looks[row.look] || 0) + (Number(row.n) || 0);
      }
    }
    const data = {
      ok: true,
      pack: {
        clicks: Number(newPack.clicks) || 0,
        people: oldPeople + newPeople,
        historicalPeople: oldPeople,
        successfulPeople: newPeople,
      },
      looks,
      updatedAt: new Date().toISOString(),
    };
    statsCache = { at: nowMs, data };
    return jsonResponse(data, 200, 'public, max-age=60');
  } catch {
    return jsonResponse({ ok: false }, 500);
  }
}

async function handleSubscribe(request, env) {
  if (request.method !== 'POST') return noContent();
  const origin = request.headers.get('origin');
  if (origin) {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      return jsonResponse({ ok: false }, 400);
    }
    if (originHost && originHost !== new URL(request.url).host) return jsonResponse({ ok: false }, 403);
  }
  let body;
  try {
    const text = await request.text();
    if (text.length > 4096) return jsonResponse({ ok: false }, 413);
    body = JSON.parse(text);
  } catch {
    return jsonResponse({ ok: false }, 400);
  }
  if (!body || typeof body !== 'object') return jsonResponse({ ok: false }, 400);
  if (typeof body.website === 'string' && body.website.trim()) return jsonResponse({ ok: true });
  if (!env.DB) return jsonResponse({ ok: false }, 503);

  const contact = clip(body.contact, 160).trim();
  if (!contact) return jsonResponse({ ok: false, error: 'missing' }, 400);
  const source = clip(body.source, 60).trim();
  const lang = clip(body.lang, 12);
  const now = Math.floor(Date.now() / 1000);
  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO subscribers (day, ts, contact, lang, country, source)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(dayOf(now), now, contact, lang, clip((request.cf && request.cf.country) || '', 4), source)
      .run();
  } catch {
    return jsonResponse({ ok: false }, 500);
  }
  return jsonResponse({ ok: true });
}

async function handleLead(request, env) {
  if (request.method !== 'POST') return noContent();

  const origin = request.headers.get('origin');
  if (origin) {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      return jsonResponse({ ok: false }, 400);
    }
    if (originHost && originHost !== new URL(request.url).host) return jsonResponse({ ok: false }, 403);
  }

  let body;
  try {
    const text = await request.text();
    if (text.length > 8192) return jsonResponse({ ok: false }, 413);
    body = JSON.parse(text);
  } catch {
    return jsonResponse({ ok: false }, 400);
  }
  if (!body || typeof body !== 'object') return jsonResponse({ ok: false }, 400);

  // Hidden honeypot field: real visitors never fill it. Pretend success so a
  // scripted spammer gets no signal to retry.
  if (typeof body.website === 'string' && body.website.trim()) return jsonResponse({ ok: true });

  if (!env.DB) return jsonResponse({ ok: false }, 503);

  const name = clip(body.name, 80).trim();
  const contact = clip(body.contact, 160).trim();
  const message = clip(body.message, 1800).trim();
  if (!name || !contact || !message) return jsonResponse({ ok: false, error: 'missing' }, 400);

  const kinds = new Set(['custom_lut', 'grading', 'other']);
  const kind = kinds.has(body.kind) ? body.kind : 'other';
  const app = clip(body.app, 120).trim();
  const link = clip(body.link, 300).trim();
  const lang = clip(body.lang, 12);
  const now = Math.floor(Date.now() / 1000);

  try {
    await env.DB.prepare(
      `INSERT INTO leads (day, ts, name, contact, kind, app, link, message, lang, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        dayOf(now),
        now,
        name,
        contact,
        kind,
        app,
        link,
        message,
        lang,
        clip((request.cf && request.cf.country) || '', 4)
      )
      .run();
  } catch {
    return jsonResponse({ ok: false }, 500);
  }

  return jsonResponse({ ok: true });
}

// The stored label is a coarse browser family, not the raw UA string.
function uaFamily(ua) {
  if (!ua) return '';
  if (/edg\//i.test(ua)) return 'edge';
  if (/opr\/|opera/i.test(ua)) return 'opera';
  if (/firefox\//i.test(ua)) return 'firefox';
  if (/chrome\/|crios\//i.test(ua)) return 'chrome';
  if (/safari\//i.test(ua)) return 'safari';
  if (/micromessenger|wechat/i.test(ua)) return 'wechat';
  return 'other';
}

async function logBotHit(env, request, path, status) {
  if (!env.DB || !looksLikePage(path)) return;
  const bot = classifyBot(request.headers.get('user-agent') || '');
  if (!bot) return;
  const now = Math.floor(Date.now() / 1000);
  try {
    await env.DB.prepare('INSERT INTO bot_hits (day, ts, bot, path, status) VALUES (?, ?, ?, ?, ?)')
      .bind(dayOf(now), now, bot, cleanPath(path), Number(status) || 0)
      .run();
  } catch {
    /* dropped, see above */
  }
}

// ---- download rate limiting ------------------------------------------------
// One download per IP per exact file inside the window. The IP itself is never
// stored: only SHA-256(ip + path) goes into D1 together with an expiry. This is
// deliberately applied only to GETs under /download/ (the zip and single .cube
// files), not to app assets such as luts.bin.gz or photos.
const DOWNLOAD_LIMIT_WINDOW_SECONDS = 60 * 60;
const DOWNLOAD_LIMIT_SALT = 'lut-studio-download-limit-v1';

async function hashDownloadKey(ip, path) {
  const input = new TextEncoder().encode(`${DOWNLOAD_LIMIT_SALT}|${ip}|${path}`);
  const digest = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function limitedResponse(retryAfter) {
  const seconds = Math.max(1, Math.ceil(retryAfter || DOWNLOAD_LIMIT_WINDOW_SECONDS));
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  const windowMinutes = Math.round(DOWNLOAD_LIMIT_WINDOW_SECONDS / 60);
  const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>下载没有开始：操作太频繁</title>
<style>body{margin:0;background:#0a0a0b;color:#f2f1ec;font:16px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:560px;border:1px solid rgba(242,241,236,.18);padding:28px}a{color:#d9c7a3;text-decoration:underline;text-underline-offset:3px}p{color:rgba(242,241,236,.78)}b{color:#f2f1ec;font-weight:500}</style></head>
<body><main><p style="font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.16em;color:#d9c7a3">LUT ARCHIVE</p>
<h1 style="font-weight:500;font-size:26px;margin:0 0 12px">这次下载没有开始</h1>
<p><b>这个文件在最近 ${windowMinutes} 分钟内已经成功下载过一次，同一 IP 每 ${windowMinutes} 分钟只能下载一次</b>，所以这次请求被暂停了，文件没有开始下载。</p>
<p>请等待约 <b>${minutes} 分钟</b>后再点一次；<b>不要连续点击</b>，连续点不会更快，只会继续被拦截。</p>
<p style="font-size:13px;color:rgba(242,241,236,.58)">只有成功开始的下载才会触发 ${windowMinutes} 分钟限制；失败的请求不会占用次数。如果刚才没下完是网络或浏览器问题，请等 ${minutes} 分钟后再试，或换一个浏览器/网络。Download not started: this link can be downloaded once per IP every ${windowMinutes} minutes. Wait about ${minutes} minute${minutes === 1 ? '' : 's'} before trying again; repeated clicks will stay blocked.</p>
<p><a href="/download">返回下载页</a> · <a href="/">回到编辑器</a></p></main></body></html>`;
  return new Response(html, {
    status: 429,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'retry-after': String(seconds),
    },
  });
}

const DOWNLOAD_ASSET_RE = /^\/download\/(?:cubes\/[a-z0-9-]+\.cube|lut-archive-\d+-luts\.zip)$/;

async function checkDownloadLimit(request, env) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/download/')) return null;
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !env.DB) return null;
  const key = await hashDownloadKey(ip, url.pathname);
  const now = Math.floor(Date.now() / 1000);
  try {
    const row = await env.DB.prepare('SELECT expires_at FROM download_limits WHERE key = ?').bind(key).first();
    if (row && row.expires_at && Number(row.expires_at) > now) {
      return limitedResponse(Number(row.expires_at) - now);
    }
  } catch {
    return null; // analytics/limiting failure must not take downloads down
  }
  return null;
}

async function recordDownloadLimit(request, env, pathname) {
  if (request.method !== 'GET' || !DOWNLOAD_ASSET_RE.test(pathname)) return;
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !env.DB) return;
  const key = await hashDownloadKey(ip, pathname);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + DOWNLOAD_LIMIT_WINDOW_SECONDS;
  try {
    await env.DB.prepare(
      `INSERT INTO download_limits (key, expires_at) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET expires_at = excluded.expires_at`
    ).bind(key, expiresAt).run();
  } catch {
    /* never break a successful download because the limiter row failed */
  }
}

// Count only downloads that actually start: a 200 asset response that passed
// the rate limiter. Failed/429 requests never reach this function. Bots and
// script clients are ignored; no raw IP is stored — the short-lived rate-limit
// hash of IP + path is reused as the anonymous dedupe key.
const PACK_DOWNLOAD_RE = /^\/download\/lut-archive-\d+-luts\.zip$/;
const CUBE_DOWNLOAD_RE = /^\/download\/cubes\/([a-z0-9-]+)\.cube$/;

async function logDownloadSuccess(request, env, pathname) {
  if (!env.DB) return;
  const ua = request.headers.get('user-agent') || '';
  if (!ua || classifyBot(ua)) return;
  let name = '';
  let meta = '';
  const cube = CUBE_DOWNLOAD_RE.exec(pathname);
  if (PACK_DOWNLOAD_RE.test(pathname)) name = 'pack_downloaded';
  else if (cube) { name = 'look_downloaded'; meta = JSON.stringify({ d: cube[1] }); }
  else return;
  const ip = request.headers.get('CF-Connecting-IP');
  let vid = 'srv';
  if (ip) {
    try { vid = await hashDownloadKey(ip, pathname); } catch { /* keep fallback */ }
  }
  const now = Math.floor(Date.now() / 1000);
  const device = /iPad/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  try {
    await env.DB.prepare(
      `INSERT INTO events (day, ts, vid, name, path, meta, country, device)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(dayOf(now), now, vid, name, pathname, meta, clip((request.cf && request.cf.country) || '', 4), device)
      .run();
  } catch {
    /* analytics failure must never affect the download */
  }
}

// ---- asset versioning ------------------------------------------------------
// scripts/build-versions.mjs hashes the assets that are fetched by fixed path.
// Every HTML response gets `?v=<hash>` appended to those URLs, and a request
// whose `?v=` still matches the manifest may be cached for a year. A deploy
// changes the hash, the HTML points at a new URL, and nothing has to be purged.
// If the manifest is absent (self-hosted mirror, old deploy) HTML is served
// unchanged and everything falls back to the short-TTL policy.
let versionsPromise = null;

function loadVersions(env, request) {
  if (!versionsPromise) {
    versionsPromise = (async () => {
      try {
        const url = new URL('/js/versions.json', request.url);
        const res = await env.ASSETS.fetch(new Request(url.toString()));
        return res.ok ? await res.json() : {};
      } catch {
        return {};
      }
    })();
  }
  return versionsPromise;
}

// Only URLs that appear as a quoted literal in our own HTML: script imports,
// `new Worker(...)`, fetch('...'), <link href> and <img src>. Absolute URLs and
// prose are left alone.
const ASSET_URL_RE = /(["'])(\/(?:js\/[A-Za-z0-9_.-]+\.js|luts\.bin(?:\.gz)?|photos\/[A-Za-z0-9_./-]+\.(?:webp|jpg|jpeg|png)))\1/g;

function stampAssetUrls(html, versions) {
  return html.replace(ASSET_URL_RE, (match, quote, path) => {
    const version = versions[path];
    return version ? `${quote}${path}?v=${version}${quote}` : match;
  });
}

// ---- cache policy ----------------------------------------------------------
// Fonts, the decoder binaries and the marketing photos are effectively app
// version-independent: a stale copy is invisible. If the RAW decoder is ever
// upgraded, move it to a new /vendor/flashraw-<version>/ directory instead of
// reusing this path, otherwise browsers keep the old binary for a week.
const LONG_LIVED = /^\/(fonts|vendor|photos)\//;

function cacheControlFor(path, search, versions) {
  // A content-addressed URL can never go stale.
  if (versions) {
    const version = new URLSearchParams(search).get('v');
    if (version && versions[path] === version) return 'public, max-age=31536000, immutable';
  }
  if (
    LONG_LIVED.test(path) ||
    path === '/og.png' ||
    path === '/favicon.svg' ||
    path === '/favicon-32.png' ||
    path === '/apple-touch-icon.png'
  ) {
    return 'public, max-age=604800, stale-while-revalidate=86400';
  }
  // The downloadable LUT pack changes only when the looks change, and it is
  // 15 MB: a five-minute TTL would make repeat downloaders re-fetch it. One day
  // plus a week of stale-while-revalidate keeps it cheap without pinning an old
  // pack for long.
  if (path.startsWith('/download/')) {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  // HTML is handled separately; app JS, the LUT pack and looks.json change
  // together on deploy, so they stay on a short TTL with revalidation.
  return 'public, max-age=300, must-revalidate';
}

async function route(request, env, ctx, url, path, versions) {
    if (path === '/api/geo') {
      const country = (request.cf && request.cf.country) || 'US';
      return new Response(JSON.stringify({ country }), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        },
      });
    }

    // One canonical form per page: /index.html and /foo.html both redirect to
    // the clean URL a crawler should index. Google Search Console verification
    // files are the exception: the verifier fetches the exact `.html` URL and a
    // 301 there can fail ownership. Serve them byte-for-byte instead.
    if (/^\/google[0-9a-f]{16}\.html$/.test(path)) {
      return withHeaders(await env.ASSETS.fetch(request), { 'cache-control': 'no-store' });
    }
    if (path === '/index.html') return REDIRECT(`/${url.search}`);
    if (path.endsWith('.html')) {
      const clean = path.slice(0, -5) || '/';
      return REDIRECT(`${clean}${url.search}`);
    }
    // Browsers and iOS still ask for the legacy icon paths even when <link>
    // declares an SVG (iOS ignores SVG touch icons entirely), so point them at
    // the files we actually ship instead of answering 404.
    if (path === '/favicon.ico') return REDIRECT('/favicon.svg');
    if (path === '/apple-touch-icon-precomposed.png') return REDIRECT('/apple-touch-icon.png');

    let response = path === '/' ? await asset(env, request, '/index.html') : await env.ASSETS.fetch(request);

    // html_handling is "none": the mapping from a clean URL to the file on disk
    // is explicit here, both for a trailing-slash directory index and for a bare
    // page path.
    if (response.status === 404 && path.endsWith('/')) {
      response = await asset(env, request, `${path}index.html`);
    }
    // A stray trailing slash on a clean page URL (/faq/, /looks/, /download/)
    // is not a directory: 301 it to the page that exists instead of 404-ing at
    // whatever a crawler or a pasted link guessed.
    if (response.status === 404 && path.endsWith('/') && path !== '/') {
      const clean = path.replace(/\/+$/, '');
      const html = clean ? await asset(env, request, `${clean}.html`) : null;
      if (html && html.status === 200) return REDIRECT(`${clean}${url.search}`);
    }
    if (response.status === 404 && !path.includes('.') && !path.endsWith('/')) {
      const html = await asset(env, request, `${path}.html`);
      if (html.status === 200) response = html;
    }
    if (response.status === 404 && !path.endsWith('/')) {
      const index = await asset(env, request, `${path}/index.html`);
      if (index.status === 200) return REDIRECT(`${path}/${url.search}`);
    }

    // The assets layer redirects a directory to its trailing-slash form with a
    // temporary 307; make that permanent so the two URLs do not compete.
    if ((response.status === 307 || response.status === 308) && !path.includes('.')) {
      const location = response.headers.get('location');
      if (location) return REDIRECT(location);
    }

    if (response.status === 404 && !path.includes('.')) return notFound();

    // Generated HTML is rebuilt on every deploy; a short edge TTL keeps a deploy
    // from being invisible for hours without forcing a revalidation per request.
    if ((response.headers.get('content-type') || '').includes('text/html')) {
      const body = await response.text();
      const stamped = versions && Object.keys(versions).length ? stampAssetUrls(body, versions) : body;
      return new Response(stamped, {
        status: response.status,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=300, must-revalidate',
        },
      });
    }
    if (response.status === 200) {
      const headers = { 'cache-control': cacheControlFor(path, url.search, versions) };
      // .cube files are plain text: served as octet-stream Cloudflare will not
      // compress them (862 KB raw on a throttled link). Declaring text/plain lets
      // the edge gzip it, and the disposition keeps the browser downloading the
      // file instead of rendering the table in a tab.
      if (/^\/download\/cubes\/[a-z0-9-]+\.cube$/.test(path)) {
        headers['content-type'] = 'text/plain; charset=utf-8';
        headers['content-disposition'] = `attachment; filename="${path.split('/').pop()}"`;
      }
      return withHeaders(response, headers);
    }
    return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/lightroom' || path === '/en/lightroom') {
      return REDIRECT(path.startsWith('/en/') ? '/en/guides/lut-on-phone' : '/guides/lut-on-phone');
    }

    if (path === '/api/beacon') return handleBeacon(request, env, ctx);
    if (path === '/api/lead') return handleLead(request, env);
    if (path === '/api/subscribe') return handleSubscribe(request, env);
    if (path === '/api/stats') return handleStats(request, env);

    const limited = await checkDownloadLimit(request, env);
    if (limited) return limited;

    // Page-like requests need the manifest to stamp asset URLs; versioned asset
    // requests need it to decide whether their cache entry is immutable.
    const pageLike = path === '/' || path.endsWith('/') || path.endsWith('.html') || !path.includes('.');
    const versions = pageLike || url.searchParams.has('v') ? await loadVersions(env, request) : null;

    let response;
    try {
      response = await route(request, env, ctx, url, path, versions);
      if (request.method === 'GET' && response.status === 200 && DOWNLOAD_ASSET_RE.test(path)) {
        ctx.waitUntil(recordDownloadLimit(request, env, path));
        ctx.waitUntil(logDownloadSuccess(request, env, path));
      }
    } catch (err) {
      // A thrown handler must not take the page down, and the crawler log should
      // still record that this path failed.
      console.error('route failed', err && err.message);
      response = notFound();
    }

    // Crawler hits are logged with the status actually returned: a crawler
    // walking into a 404 is exactly the signal the daily report needs.
    if (request.method === 'GET') ctx.waitUntil(logBotHit(env, request, path, response.status));
    return response;
  },
};
