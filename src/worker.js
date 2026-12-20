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

function jsonResponse(data, status = 200, cacheControl = 'no-store', extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      ...extraHeaders,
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

// ---- accounts, sessions and login ------------------------------------------
// Downloading the .cube files requires a small email/password account. The
// editor and look previews still work without one. Passwords are hashed with
// PBKDF2-HMAC-SHA-256 and a per-user salt; the session cookie holds a random
// token whose SHA-256 hash is stored in D1, so a database leak does not expose
// usable cookies. No raw IP is stored for auth rate limiting either.
const AUTH_SESSION_DAYS = 30;
const AUTH_COOKIE = 'lut_session';
const AUTH_OAUTH_STATE_COOKIE = 'lut_oauth_state';
const AUTH_PBKDF2_ITERATIONS = 100000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function bytesToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function randomHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return bytesToHex(new Uint8Array(digest));
}

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: AUTH_PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2_sha256$${AUTH_PBKDF2_ITERATIONS}$${bytesToHex(new Uint8Array(bits))}`;
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifyPassword(password, stored, saltHex) {
  try {
    const parts = String(stored || '').split('$');
    if (parts.length !== 3 || parts[0] !== 'pbkdf2_sha256') return false;
    const iterations = Number(parts[1]);
    if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 1000000) return false;
    if (!/^[0-9a-f]+$/i.test(saltHex || '')) return false;
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations, hash: 'SHA-256' },
      key,
      256
    );
    return constantTimeEqual(bytesToHex(new Uint8Array(bits)), parts[2]);
  } catch {
    return false;
  }
}

function getCookie(request, name) {
  const raw = request.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      try { return decodeURIComponent(part.slice(eq + 1).trim()); } catch { return part.slice(eq + 1).trim(); }
    }
  }
  return '';
}

function authCookie(request, name, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function sameOriginOk(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function readJsonObject(request, limit) {
  try {
    const text = await request.text();
    if (text.length > limit) return { ok: false, status: 413 };
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, status: 400 };
    return { ok: true, body };
  } catch {
    return { ok: false, status: 400 };
  }
}

async function authAttemptAllowed(request, env, action, limit, windowSeconds) {
  if (!env.DB) return true;
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const key = await sha256Hex(`auth|${action}|${ip}`);
    const now = Math.floor(Date.now() / 1000);
    const row = await env.DB.prepare('SELECT count, expires_at FROM auth_limits WHERE key = ?').bind(key).first();
    if (row && Number(row.expires_at) > now) {
      if (Number(row.count) >= limit) return false;
      await env.DB.prepare('UPDATE auth_limits SET count = count + 1 WHERE key = ?').bind(key).run();
    } else {
      await env.DB.prepare(
        `INSERT INTO auth_limits (key, count, expires_at) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET count = 1, expires_at = excluded.expires_at`
      ).bind(key, now + windowSeconds).run();
    }
    return true;
  } catch {
    return true; // never lock everyone out because the auxiliary table failed
  }
}

async function getAuthUser(request, env) {
  if (!env.DB) return null;
  const token = getCookie(request, AUTH_COOKIE);
  if (!token || token.length > 200) return null;
  try {
    const id = await sha256Hex(token);
    const row = await env.DB.prepare(
      `SELECT u.id, u.email, u.created_at FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > ?`
    ).bind(id, Date.now()).first();
    return row || null;
  } catch {
    return null;
  }
}

async function createSession(request, env, userId) {
  const token = randomHex(32);
  const id = await sha256Hex(token);
  const now = Date.now();
  const maxAge = AUTH_SESSION_DAYS * 24 * 60 * 60;
  const expiresAt = now + maxAge * 1000;
  await env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(id, userId, expiresAt).run();
  try { await env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now - 86400000).run(); } catch { /* best effort */ }
  return { cookie: authCookie(request, AUTH_COOKIE, token, maxAge) };
}

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128;
}

async function handleAuthMe(request, env) {
  if (request.method !== 'GET') return noContent();
  const user = await getAuthUser(request, env);
  return jsonResponse({
    ok: true,
    user: user ? { email: user.email, createdAt: user.created_at } : null,
    providers: oauthProviders(env),
  });
}

async function handleAuthRegister(request, env) {
  if (request.method !== 'POST') return noContent();
  if (!sameOriginOk(request)) return jsonResponse({ ok: false, error: 'origin' }, 403);
  const parsed = await readJsonObject(request, 4096);
  if (!parsed.ok) return jsonResponse({ ok: false }, parsed.status);
  const body = parsed.body;
  if (typeof body.website === 'string' && body.website.trim()) return jsonResponse({ ok: true });
  if (!env.DB) return jsonResponse({ ok: false }, 503);

  if (!(await authAttemptAllowed(request, env, 'register', 10, 3600))) {
    return jsonResponse({ ok: false, error: 'rate' }, 429);
  }
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return jsonResponse({ ok: false, error: 'email' }, 400);
  if (!validPassword(password)) return jsonResponse({ ok: false, error: 'password' }, 400);

  try {
    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing) return jsonResponse({ ok: false, error: 'exists' }, 409);
    const id = crypto.randomUUID();
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const now = Date.now();
    await env.DB.prepare(
      'INSERT INTO users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(id, email, hash, salt, now).run();
    const { cookie } = await createSession(request, env, id);
    if (body.notify === true || body.notify === 1 || body.notify === '1') {
      try {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO subscribers (day, ts, contact, lang, country, source)
           VALUES (?, ?, ?, ?, ?, 'account')`
        ).bind(
          dayOf(Math.floor(now / 1000)), Math.floor(now / 1000), email,
          clip(body.lang, 12), clip((request.cf && request.cf.country) || '', 4)
        ).run();
      } catch { /* subscription is optional */ }
    }
    return jsonResponse({ ok: true, user: { email, createdAt: now } }, 200, 'no-store', { 'set-cookie': cookie });
  } catch (err) {
    console.error('register failed', err && (err.stack || err.message));
    if (/unique/i.test(String(err && err.message))) return jsonResponse({ ok: false, error: 'exists' }, 409);
    return jsonResponse({ ok: false }, 500);
  }
}

async function handleAuthLogin(request, env) {
  if (request.method !== 'POST') return noContent();
  if (!sameOriginOk(request)) return jsonResponse({ ok: false, error: 'origin' }, 403);
  const parsed = await readJsonObject(request, 4096);
  if (!parsed.ok) return jsonResponse({ ok: false }, parsed.status);
  const body = parsed.body;
  if (typeof body.website === 'string' && body.website.trim()) return jsonResponse({ ok: true });
  if (!env.DB) return jsonResponse({ ok: false }, 503);

  if (!(await authAttemptAllowed(request, env, 'login', 20, 900))) {
    return jsonResponse({ ok: false, error: 'rate' }, 429);
  }
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) return jsonResponse({ ok: false, error: 'missing' }, 400);
  try {
    const user = await env.DB.prepare('SELECT id, email, password_hash, salt, created_at FROM users WHERE email = ?').bind(email).first();
    let valid = false;
    if (user) valid = await verifyPassword(password, user.password_hash, user.salt);
    else await hashPassword(password || 'x', '00000000000000000000000000000000');
    if (!user || !valid) return jsonResponse({ ok: false, error: 'invalid' }, 401);
    const { cookie } = await createSession(request, env, user.id);
    return jsonResponse(
      { ok: true, user: { email: user.email, createdAt: user.created_at } },
      200, 'no-store', { 'set-cookie': cookie }
    );
  } catch (err) {
    console.error('login failed', err && (err.stack || err.message));
    return jsonResponse({ ok: false }, 500);
  }
}

async function handleAuthLogout(request, env) {
  if (request.method !== 'POST') return noContent();
  if (!sameOriginOk(request)) return jsonResponse({ ok: false, error: 'origin' }, 403);
  const token = getCookie(request, AUTH_COOKIE);
  if (token && env.DB) {
    try {
      const id = await sha256Hex(token);
      await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run();
    } catch { /* clearing the cookie is still correct */ }
  }
  return jsonResponse({ ok: true }, 200, 'no-store', {
    'set-cookie': authCookie(request, AUTH_COOKIE, '', 0),
  });
}

// ---- third-party OAuth login (GitHub, Google, Microsoft, Apple) ------------
// Each provider is enabled only when its credentials are present as Worker
// secrets. Callback URLs to register with each provider:
//   https://<host>/api/auth/oauth/<provider>/callback
// Provider emails are matched against existing accounts; no password is set
// for an OAuth-created account, and oauth_accounts keeps the provider -> user
// link so a later email change does not lose the account.
function oauthProviders(env) {
  return {
    github: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    apple: !!(env.APPLE_CLIENT_ID && (env.APPLE_CLIENT_SECRET || (env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY))),
    microsoft: !!(env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET),
    facebook: !!(env.FACEBOOK_CLIENT_ID && env.FACEBOOK_CLIENT_SECRET),
    x: !!(env.X_CLIENT_ID && env.X_CLIENT_SECRET),
    tiktok: !!(env.TIKTOK_CLIENT_KEY && env.TIKTOK_CLIENT_SECRET),
  };
}

function oauthBaseOrigin(request, env) {
  return (env.OAUTH_ORIGIN || new URL(request.url).origin).replace(/\/+$/, '');
}

function base64Url(bytes) {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlJson(obj) {
  return base64Url(new TextEncoder().encode(JSON.stringify(obj)));
}

function pemToBytes(pem) {
  const raw = String(pem || '').replace(/-----BEGIN [^-]+-----/g, '').replace(/-----END [^-]+-----/g, '').replace(/\s+/g, '');
  const bin = atob(raw);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function appleClientSecret(env) {
  if (env.APPLE_CLIENT_SECRET) return env.APPLE_CLIENT_SECRET;
  if (!env.APPLE_CLIENT_ID || !env.APPLE_TEAM_ID || !env.APPLE_KEY_ID || !env.APPLE_PRIVATE_KEY) return '';
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlJson({ alg: 'ES256', kid: env.APPLE_KEY_ID });
  const payload = base64UrlJson({
    iss: env.APPLE_TEAM_ID,
    iat: now,
    exp: now + 15552000,
    aud: 'https://appleid.apple.com',
    sub: env.APPLE_CLIENT_ID,
  });
  const unsigned = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    'pkcs8', pemToBytes(env.APPLE_PRIVATE_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${base64Url(sig)}`;
}

async function oauthConfig(provider, request, env) {
  const redirectUri = `${oauthBaseOrigin(request, env)}/api/auth/oauth/${provider}/callback`;
  if (provider === 'github') {
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return null;
    return {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      scope: 'read:user user:email',
      extraAuth: {},
    };
  }
  if (provider === 'google') {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return null;
    return {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      scope: 'openid email profile',
      extraAuth: { access_type: 'online', prompt: 'select_account' },
    };
  }
  if (provider === 'microsoft') {
    if (!env.MICROSOFT_CLIENT_ID || !env.MICROSOFT_CLIENT_SECRET) return null;
    return {
      clientId: env.MICROSOFT_CLIENT_ID,
      clientSecret: env.MICROSOFT_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      scope: 'openid email profile User.Read',
      extraAuth: { response_mode: 'query' },
    };
  }
  if (provider === 'apple') {
    const secret = await appleClientSecret(env);
    if (!env.APPLE_CLIENT_ID || !secret) return null;
    return {
      clientId: env.APPLE_CLIENT_ID,
      clientSecret: secret,
      redirectUri,
      authorizeUrl: 'https://appleid.apple.com/auth/authorize',
      tokenUrl: 'https://appleid.apple.com/auth/token',
      scope: 'name email',
      extraAuth: { response_mode: 'query' },
    };
  }
  if (provider === 'facebook') {
    if (!env.FACEBOOK_CLIENT_ID || !env.FACEBOOK_CLIENT_SECRET) return null;
    return {
      clientId: env.FACEBOOK_CLIENT_ID,
      clientSecret: env.FACEBOOK_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
      tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
      scope: 'email public_profile',
      extraAuth: {},
    };
  }
  if (provider === 'x') {
    if (!env.X_CLIENT_ID || !env.X_CLIENT_SECRET) return null;
    return {
      clientId: env.X_CLIENT_ID,
      clientSecret: env.X_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://x.com/i/oauth2/authorize',
      tokenUrl: 'https://api.x.com/2/oauth2/token',
      scope: 'users.read tweet.read',
      extraAuth: {},
      pkce: true,
      tokenAuth: 'basic',
    };
  }
  if (provider === 'tiktok') {
    if (!env.TIKTOK_CLIENT_KEY || !env.TIKTOK_CLIENT_SECRET) return null;
    return {
      clientId: env.TIKTOK_CLIENT_KEY,
      clientKey: env.TIKTOK_CLIENT_KEY,
      clientSecret: env.TIKTOK_CLIENT_SECRET,
      redirectUri,
      authorizeUrl: 'https://www.tiktok.com/v2/auth/authorize/',
      tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
      scope: 'user.info.basic',
      extraAuth: {},
      clientKeyParam: true,
    };
  }
  return null;
}

function safeOAuthNext(value) {
  if (typeof value !== 'string' || !value || value.length > 300) return '';
  if (value.charAt(0) !== '/' || value.indexOf('//') === 0 || value.indexOf('\\') !== -1) return '';
  if (value.startsWith('/api/') || value.startsWith('/login') || value.startsWith('/en/login')) return '';
  return value;
}

function oauthLoginPage(next, returnTo, edge = '') {
  const en = (next || returnTo || '').startsWith('/en/');
  const params = new URLSearchParams();
  if (edge) params.set('error', edge); else params.set('oauth', '1');
  if (next) params.set('next', next);
  if (returnTo) params.set('return', returnTo);
  const qs = params.toString();
  return `${en ? '/en/login' : '/login'}${qs ? `?${qs}` : ''}`;
}

async function handleOAuthStart(request, env, provider) {
  if (!env.DB) return REDIRECT('/login?error=oauth');
  const cfg = await oauthConfig(provider, request, env);
  if (!cfg) return REDIRECT(oauthLoginPage('', '', 'oauth_unavailable'));
  const params = new URL(request.url).searchParams;
  const next = safeOAuthNext(params.get('next') || '');
  const returnTo = safeOAuthNext(params.get('return') || '');
  const state = randomHex(24);
  const verifier = cfg.pkce ? randomHex(48) : '';
  const now = Math.floor(Date.now() / 1000);
  try {
    await env.DB.prepare(
      'INSERT INTO oauth_states (state, provider, next, return_to, expires_at, code_verifier) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(state, provider, next, returnTo, now + 600, verifier).run();
    try { await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at <= ?').bind(now).run(); } catch { /* best effort */ }
  } catch {
    return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
  }
  const authUrl = new URL(cfg.authorizeUrl);
  if (cfg.clientKeyParam) authUrl.searchParams.set('client_key', cfg.clientId);
  else authUrl.searchParams.set('client_id', cfg.clientId);
  authUrl.searchParams.set('redirect_uri', cfg.redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', cfg.scope);
  authUrl.searchParams.set('state', state);
  if (cfg.pkce) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    authUrl.searchParams.set('code_challenge', base64Url(new Uint8Array(digest)));
    authUrl.searchParams.set('code_challenge_method', 'S256');
  }
  for (const [k, v] of Object.entries(cfg.extraAuth || {})) authUrl.searchParams.set(k, v);
  return new Response(null, {
    status: 302,
    headers: {
      location: authUrl.toString(),
      'cache-control': 'no-store',
      'set-cookie': authCookie(request, AUTH_OAUTH_STATE_COOKIE, state, 600),
    },
  });
}

function decodeJwtPayload(token) {
  try {
    const part = String(token || '').split('.')[1] || '';
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (part.length % 4)) % 4);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

async function exchangeOAuthCode(cfg, code, verifier) {
  const form = new URLSearchParams({
    code,
    redirect_uri: cfg.redirectUri,
    grant_type: 'authorization_code',
  });
  if (cfg.clientKeyParam) {
    form.set('client_key', cfg.clientId);
    form.set('client_secret', cfg.clientSecret);
  } else if (cfg.tokenAuth === 'basic') {
    form.set('client_id', cfg.clientId);
  } else {
    form.set('client_id', cfg.clientId);
    form.set('client_secret', cfg.clientSecret);
  }
  if (cfg.pkce && verifier) form.set('code_verifier', verifier);
  const headers = { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' };
  if (cfg.tokenAuth === 'basic') {
    headers.authorization = `Basic ${btoa(`${cfg.clientId}:${cfg.clientSecret}`)}`;
  }
  const res = await fetch(cfg.tokenUrl, { method: 'POST', headers, body: form.toString() });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) return null;
  return data;
}

async function fetchOAuthIdentity(provider, cfg, tokenData) {
  const accessToken = tokenData.access_token || '';
  if (provider === 'github') {
    if (!accessToken) return null;
    const headers = { accept: 'application/vnd.github+json', 'user-agent': 'lut-archive-auth', authorization: `Bearer ${accessToken}` };
    const [userRes, emailRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers }),
      fetch('https://api.github.com/user/emails', { headers }),
    ]);
    const user = userRes.ok ? await userRes.json().catch(() => null) : null;
    if (!user || !user.id) return null;
    const emails = emailRes.ok ? await emailRes.json().catch(() => []) : [];
    let email = '';
    if (Array.isArray(emails)) {
      const primary = emails.find((e) => e && e.primary && e.verified) || emails.find((e) => e && e.verified);
      if (primary && primary.email) email = primary.email;
    }
    if (!email && user.email) email = user.email;
    return { id: String(user.id), email: normalizeEmail(email), emailVerified: true };
  }
  if (provider === 'google') {
    const payload = tokenData.id_token ? decodeJwtPayload(tokenData.id_token) : null;
    if (payload && payload.sub && payload.email) {
      return { id: String(payload.sub), email: normalizeEmail(payload.email), emailVerified: payload.email_verified !== false };
    }
    if (!accessToken) return null;
    const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: `Bearer ${accessToken}` } });
    const info = res.ok ? await res.json().catch(() => null) : null;
    if (!info || !info.sub || !info.email) return null;
    return { id: String(info.sub), email: normalizeEmail(info.email), emailVerified: info.email_verified !== false };
  }
  if (provider === 'microsoft') {
    const payload = tokenData.id_token ? decodeJwtPayload(tokenData.id_token) : null;
    let email = normalizeEmail(payload && (payload.email || payload.preferred_username || payload.upn));
    const id = payload && (payload.oid || payload.sub) ? String(payload.oid || payload.sub) : '';
    if (!email && accessToken) {
      const res = await fetch('https://graph.microsoft.com/oidc/userinfo', { headers: { authorization: `Bearer ${accessToken}` } });
      const info = res.ok ? await res.json().catch(() => null) : null;
      if (info) email = normalizeEmail(info.email || info.preferred_username || '');
      if (!email) {
        const meRes = await fetch('https://graph.microsoft.com/v1.0/me?$select=id,mail,userPrincipalName', { headers: { authorization: `Bearer ${accessToken}` } });
        const me = meRes.ok ? await meRes.json().catch(() => null) : null;
        if (me) email = normalizeEmail(me.mail || me.userPrincipalName || '');
      }
    }
    if (!id || !email) return null;
    return { id, email, emailVerified: true };
  }
  if (provider === 'apple') {
    const payload = decodeJwtPayload(tokenData.id_token);
    if (!payload || !payload.sub) return null;
    if (payload.iss && payload.iss !== 'https://appleid.apple.com') return null;
    if (payload.aud && payload.aud !== cfg.clientId) return null;
    return { id: String(payload.sub), email: normalizeEmail(payload.email || ''), emailVerified: payload.email_verified !== false };
  }
  if (provider === 'facebook') {
    if (!accessToken) return null;
    const res = await fetch('https://graph.facebook.com/v21.0/me?fields=id,email', { headers: { authorization: `Bearer ${accessToken}` } });
    const info = res.ok ? await res.json().catch(() => null) : null;
    if (!info || !info.id) return null;
    return { id: String(info.id), email: normalizeEmail(info.email || ''), emailVerified: true };
  }
  if (provider === 'x') {
    if (!accessToken) return null;
    const headers = { authorization: `Bearer ${accessToken}` };
    let info = await fetch('https://api.x.com/2/users/me?user.fields=confirmed_email', { headers })
      .then((res) => (res.ok ? res.json() : null)).catch(() => null);
    let user = info && info.data;
    if (!user || !user.id) {
      info = await fetch('https://api.x.com/2/users/me', { headers })
        .then((res) => (res.ok ? res.json() : null)).catch(() => null);
      user = info && info.data;
    }
    if (!user || !user.id) return null;
    return { id: String(user.id), email: normalizeEmail(user.confirmed_email || ''), emailVerified: !!user.confirmed_email };
  }
  if (provider === 'tiktok') {
    if (!accessToken) return null;
    const res = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name', { headers: { authorization: `Bearer ${accessToken}` } });
    const info = res.ok ? await res.json().catch(() => null) : null;
    const user = info && info.data && info.data.user;
    const id = (user && user.open_id) || tokenData.open_id || '';
    if (!id) return null;
    return { id: String(id), email: '', emailVerified: false };
  }
  return null;
}

async function findOAuthAccountUser(env, provider, providerId) {
  try {
    const account = await env.DB.prepare(
      'SELECT user_id FROM oauth_accounts WHERE provider = ? AND provider_user_id = ?'
    ).bind(provider, providerId).first();
    if (!account) return null;
    return (await env.DB.prepare('SELECT id, email, created_at FROM users WHERE id = ?').bind(account.user_id).first()) || null;
  } catch {
    return null;
  }
}

async function createOAuthPending(env, provider, providerId) {
  try {
    const token = randomHex(24);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      'INSERT INTO oauth_pending (token, provider, provider_user_id, expires_at) VALUES (?, ?, ?, ?)'
    ).bind(token, provider, providerId, now + 900).run();
    try { await env.DB.prepare('DELETE FROM oauth_pending WHERE expires_at <= ?').bind(now).run(); } catch { /* best effort */ }
    return token;
  } catch {
    return '';
  }
}

async function findOrCreateOAuthUser(env, provider, identity) {
  const { id: providerId, email } = identity;
  const linked = await findOAuthAccountUser(env, provider, providerId);
  if (linked) return linked;
  if (!email || !EMAIL_RE.test(email) || email.length > 254) return null;
  try {
    let user = await env.DB.prepare('SELECT id, email, created_at FROM users WHERE email = ?').bind(email).first();
    if (!user) {
      const id = crypto.randomUUID();
      const now = Date.now();
      await env.DB.prepare(
        'INSERT INTO users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)'
      ).bind(id, email, `oauth:${provider}`, '', now).run();
      user = { id, email, created_at: now };
    }
    await env.DB.prepare(
      `INSERT OR IGNORE INTO oauth_accounts (provider, provider_user_id, user_id, email, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(provider, providerId, user.id, email, Date.now()).run();
    return user;
  } catch {
    try {
      const user = await env.DB.prepare('SELECT id, email, created_at FROM users WHERE email = ?').bind(email).first();
      return user || null;
    } catch { return null; }
  }
}

async function handleOAuthCallback(request, env, provider) {
  if (!env.DB) return REDIRECT('/login?error=oauth');
  const url = new URL(request.url);
  const params = url.searchParams;
  const state = params.get('state') || '';
  const cookieState = getCookie(request, AUTH_OAUTH_STATE_COOKIE);
  if (params.get('error') || !params.get('code') || !state || !cookieState || state !== cookieState) {
    return REDIRECT(oauthLoginPage('', '', 'oauth'));
  }
  let stateRow = null;
  try {
    stateRow = await env.DB.prepare(
      'SELECT provider, next, return_to, expires_at, code_verifier FROM oauth_states WHERE state = ?'
    ).bind(state).first();
    await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(state).run();
  } catch { /* handled below */ }
  const next = stateRow ? safeOAuthNext(stateRow.next || '') : '';
  const returnTo = stateRow ? safeOAuthNext(stateRow.return_to || '') : '';
  if (!stateRow || stateRow.provider !== provider || Number(stateRow.expires_at) <= Math.floor(Date.now() / 1000)) {
    return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
  }
  const cfg = await oauthConfig(provider, request, env);
  if (!cfg) return REDIRECT(oauthLoginPage(next, returnTo, 'oauth_unavailable'));
  try {
    const tokenData = await exchangeOAuthCode(cfg, params.get('code'), stateRow.code_verifier || '');
    if (!tokenData) return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
    const identity = await fetchOAuthIdentity(provider, cfg, tokenData);
    if (!identity) return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
    // A provider may omit the email on later logins (Apple) or never provide
    // one at all (TikTok, sometimes X/Facebook). An already-linked account can
    // sign in without it; a new account must supply an email first.
    let user = await findOAuthAccountUser(env, provider, identity.id);
    if (!user) {
      if (identity.email && identity.emailVerified !== false) {
        user = await findOrCreateOAuthUser(env, provider, identity);
      } else if (identity.email && provider === 'facebook') {
        user = await findOrCreateOAuthUser(env, provider, identity);
      }
    }
    if (!user) {
      const pending = await createOAuthPending(env, provider, identity.id);
      if (!pending) return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
      const en = (next || returnTo || '').startsWith('/en/');
      const params2 = new URLSearchParams({ oauth: 'email', token: pending });
      if (next) params2.set('next', next);
      if (returnTo) params2.set('return', returnTo);
      return REDIRECT(`${en ? '/en/login' : '/login'}?${params2.toString()}`);
    }
    const { cookie } = await createSession(request, env, user.id);
    const dest = oauthLoginPage(next, returnTo, '');
    return new Response(null, {
      status: 302,
      headers: {
        location: dest,
        'cache-control': 'no-store',
        'set-cookie': cookie,
      },
    });
  } catch {
    return REDIRECT(oauthLoginPage(next, returnTo, 'oauth'));
  }
}

async function handleOAuthComplete(request, env) {
  if (request.method !== 'POST') return noContent();
  if (!sameOriginOk(request)) return jsonResponse({ ok: false, error: 'origin' }, 403);
  const parsed = await readJsonObject(request, 4096);
  if (!parsed.ok) return jsonResponse({ ok: false }, parsed.status);
  const body = parsed.body;
  if (typeof body.website === 'string' && body.website.trim()) return jsonResponse({ ok: true });
  if (!env.DB) return jsonResponse({ ok: false }, 503);
  const token = typeof body.token === 'string' ? body.token : '';
  const email = normalizeEmail(body.email);
  if (!token || token.length > 100) return jsonResponse({ ok: false, error: 'token' }, 400);
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return jsonResponse({ ok: false, error: 'email' }, 400);
  try {
    const row = await env.DB.prepare(
      'SELECT provider, provider_user_id, expires_at FROM oauth_pending WHERE token = ?'
    ).bind(token).first();
    if (!row || Number(row.expires_at) <= Math.floor(Date.now() / 1000)) {
      return jsonResponse({ ok: false, error: 'token' }, 400);
    }
    const linked = await findOAuthAccountUser(env, row.provider, row.provider_user_id);
    let user = linked;
    if (!user) {
      // The email supplied here has not been verified by the provider. Never
      // attach it to an existing email/password or other-provider account —
      // that would let anyone claim someone else's account by typing its email.
      const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
      if (existing) return jsonResponse({ ok: false, error: 'exists' }, 409);
      user = await findOrCreateOAuthUser(env, row.provider, {
        id: row.provider_user_id,
        email,
        emailVerified: true,
      });
    }
    await env.DB.prepare('DELETE FROM oauth_pending WHERE token = ?').bind(token).run();
    if (!user) return jsonResponse({ ok: false, error: 'exists' }, 409);
    const { cookie } = await createSession(request, env, user.id);
    return jsonResponse({ ok: true, user: { email: user.email, createdAt: user.created_at } }, 200, 'no-store', { 'set-cookie': cookie });
  } catch {
    return jsonResponse({ ok: false }, 500);
  }
}

function loginRedirectFor(request, nextPath) {
  let lang = '';
  try {
    const referer = request.headers.get('referer');
    if (referer) lang = new URL(referer).pathname.startsWith('/en/') ? 'en' : '';
  } catch { /* ignore */ }
  if (!lang) {
    const al = request.headers.get('accept-language') || '';
    if (/^en\b/i.test(al.trim())) lang = 'en';
  }
  const loginPath = lang === 'en' ? '/en/login' : '/login';
  const location = `${loginPath}?next=${encodeURIComponent(nextPath)}`;
  return new Response(null, {
    status: 302,
    headers: { location, 'cache-control': 'no-store' },
  });
}

// ---- download rate limiting ------------------------------------------------
// One successful download per signed-in account per exact file inside the
// window. The account id is hashed before it is written to D1 together with an
// expiry; no raw IP is needed. This is deliberately applied only to GETs under
// /download/ (the zip and single .cube files), not to app assets such as
// luts.bin.gz or photos.
const DOWNLOAD_LIMIT_WINDOW_SECONDS = 60 * 60;
const DOWNLOAD_LIMIT_SALT = 'lut-studio-download-limit-v2';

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

async function checkDownloadLimit(request, env, user) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/download/')) return null;
  if (!user || !user.id || !env.DB) return null;
  const key = await hashDownloadKey(user.id, url.pathname);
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

async function recordDownloadLimit(request, env, pathname, user) {
  if (request.method !== 'GET' || !DOWNLOAD_ASSET_RE.test(pathname)) return;
  if (!user || !user.id || !env.DB) return;
  const key = await hashDownloadKey(user.id, pathname);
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

async function logDownloadSuccess(request, env, pathname, user) {
  if (!env.DB) return;
  const ua = request.headers.get('user-agent') || '';
  if (!ua || classifyBot(ua)) return;
  let name = '';
  let meta = '';
  const uid = user && user.id ? user.id : '';
  const cube = CUBE_DOWNLOAD_RE.exec(pathname);
  if (PACK_DOWNLOAD_RE.test(pathname)) {
    name = 'pack_downloaded';
    if (uid) meta = JSON.stringify({ u: uid });
  } else if (cube) {
    name = 'look_downloaded';
    meta = JSON.stringify(uid ? { d: cube[1], u: uid } : { d: cube[1] });
  } else return;
  let vid = 'srv';
  if (user && user.id) vid = String(user.id);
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
      const headers = {
        'cache-control': path.startsWith('/download/') ? 'private, no-store' : cacheControlFor(path, url.search, versions),
      };
      // .cube files are plain text, but text/plain makes some mobile browsers
      // and download managers append ".txt". Serve them as a generic binary
      // attachment with the exact .cube filename so every device keeps it as
      // a .cube (the trade-off is no edge gzip for single cubes; the zip stays
      // compressed and is the normal way to fetch all 64).
      if (/^\/download\/cubes\/[a-z0-9-]+\.cube$/.test(path)) {
        headers['content-type'] = 'application/octet-stream';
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
    if (path === '/api/auth/me') return handleAuthMe(request, env);
    if (path === '/api/auth/register') return handleAuthRegister(request, env);
    if (path === '/api/auth/login') return handleAuthLogin(request, env);
    if (path === '/api/auth/logout') return handleAuthLogout(request, env);
    if (path === '/api/auth/oauth/complete') return handleOAuthComplete(request, env);
    const oauthMatch = /^\/api\/auth\/oauth\/(github|google|microsoft|apple|facebook|x|tiktok)(\/callback)?$/.exec(path);
    if (oauthMatch) {
      return oauthMatch[2]
        ? handleOAuthCallback(request, env, oauthMatch[1])
        : handleOAuthStart(request, env, oauthMatch[1]);
    }

    // The .cube downloads are for signed-in accounts only. The editor and look
    // previews stay public; only the actual file URLs are gated here so a
    // shared link or a direct paste cannot bypass the login page.
    let downloadUser = null;
    if (request.method === 'GET' && DOWNLOAD_ASSET_RE.test(path)) {
      downloadUser = await getAuthUser(request, env);
      if (!downloadUser) return loginRedirectFor(request, path);
    }

    const limited = await checkDownloadLimit(request, env, downloadUser);
    if (limited) return limited;

    // Page-like requests need the manifest to stamp asset URLs; versioned asset
    // requests need it to decide whether their cache entry is immutable.
    const pageLike = path === '/' || path.endsWith('/') || path.endsWith('.html') || !path.includes('.');
    const versions = pageLike || url.searchParams.has('v') ? await loadVersions(env, request) : null;

    let response;
    try {
      response = await route(request, env, ctx, url, path, versions);
      if (request.method === 'GET' && response.status === 200 && DOWNLOAD_ASSET_RE.test(path)) {
        ctx.waitUntil(recordDownloadLimit(request, env, path, downloadUser));
        ctx.waitUntil(logDownloadSuccess(request, env, path, downloadUser));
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
