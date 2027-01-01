// Daily traffic report for lut.openanthropic.com.
//
// Reads the first-party analytics tables straight out of the remote D1 database
// (schema: scripts/analytics-schema.sql, ingestion: src/worker.js) and prints
// one compact page: yesterday vs the days before, which pages earn visits, where
// visitors come from, whether crawlers show up at all, the product funnel, and
// how the site actually performs on visitors' devices.
//
//   node scripts/traffic-report.mjs            # 7-day window
//   node scripts/traffic-report.mjs --days 30
//   node scripts/traffic-report.mjs --json     # machine-readable, for a cron diff
//   node scripts/traffic-report.mjs --prune    # delete rows older than 180 days
//   node scripts/traffic-report.mjs --append   # also update docs/traffic-history.csv
//
// Days are ASIA/SHANGHAI (UTC+8) calendar days, computed at write time, so
// "yesterday" here is the same yesterday the owner saw.
//
// Note: this intentionally ignores wrangler's non-zero exit when no rows match;
// an empty table is a valid report, not a failure.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const DB = 'lut-studio-db';

const args = process.argv.slice(2);
const argDays = Number(args[args.indexOf('--days') + 1]);
const DAYS = Number.isFinite(argDays) && argDays > 0 ? Math.min(365, argDays) : 7;
const AS_JSON = args.includes('--json');
const PRUNE = args.includes('--prune');
// --append writes (or refreshes) today's row in docs/traffic-history.csv so the
// daily run leaves a git-diffable trend next to the ledger entry.
const APPEND = args.includes('--append');
const HISTORY = new URL('../docs/traffic-history.csv', import.meta.url);

// A failed query must not look like an empty table: the report would quietly
// claim "no crawlers" or "no pages" and a run that appends to the history file
// would write a wrong row. One retry, then flag the run as incomplete.
let queryFailures = 0;

async function query(sql) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { stdout } = await run(
        'npx',
        ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql],
        { maxBuffer: 40 * 1024 * 1024 }
      );
      const start = stdout.indexOf('[');
      if (start < 0) return [];
      const parsed = JSON.parse(stdout.slice(start));
      // --json returns [{results: [...]}, ...]; a multi-statement call returns one
      // entry per statement, we only ever send one.
      return parsed[0]?.results || [];
    } catch (error) {
      if (attempt === 0) continue;
      queryFailures++;
      console.error(`query failed: ${String(error.message).split('\n')[0]}`);
    }
  }
  return [];
}

const num = (value) => Number(value) || 0;
const pad = (value, width) => String(value).padStart(width);
const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

function bar(value, max, width = 22) {
  if (!max || !value) return '';
  return '█'.repeat(Math.max(1, Math.round((value / max) * width)));
}

function percentile(values, p) {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const rank = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return sorted[rank];
}

function fmtMs(ms) {
  if (ms == null) return '—';
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
}

// Local (UTC+8) calendar date for "today", so the report window lines up with
// the day column the Worker wrote.
function todayUTC8() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// YYYY-MM-DD + n days, no timezone surprises (the string is already a UTC+8 day).
function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Run several SELECTs in one wrangler call and return every result set.
 *
 * The history row must describe ONE day, and the main report's numbers are
 * window aggregates — writing those into a per-day row produced fake "10x
 * growth" (469 PV was a 14-day window total, not a day). This helper gets the
 * real per-day numbers with a single D1 round trip.
 */
async function querySets(sql) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { stdout } = await run(
        'npx',
        ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql],
        { maxBuffer: 40 * 1024 * 1024 }
      );
      const start = stdout.indexOf('[');
      if (start < 0) return [];
      return JSON.parse(stdout.slice(start)).map((set) => set.results || []);
    } catch (error) {
      if (attempt === 0) continue;
      console.error(`history query failed: ${String(error.message).split('\n')[0]}`);
      return null;
    }
  }
  return null;
}

/**
 * One CSV row per day, idempotent: a second run on the same day replaces the
 * row. The row describes the most recent COMPLETE day (the run happens in the
 * morning), and every column is a per-day value.
 */
async function appendHistory(report) {
  const fs = await import('node:fs/promises');
  const day = report.yesterday.day;
  const sets = await querySets(`
    SELECT COUNT(*) AS pv, COUNT(DISTINCT vid) AS uv, SUM(new_visitor) AS fresh FROM visits WHERE day = '${day}';
    SELECT COUNT(*) AS bots FROM bot_hits WHERE day = '${day}';
    SELECT path, COUNT(*) AS n FROM visits WHERE day = '${day}' GROUP BY path ORDER BY n DESC LIMIT 1;
    SELECT ref, COUNT(*) AS n FROM visits WHERE day = '${day}' AND ref != '' GROUP BY ref ORDER BY n DESC LIMIT 1;
    SELECT lcp, inp, cls FROM vitals WHERE day = '${day}' LIMIT 20000;
    SELECT COUNT(*) AS n FROM events WHERE day = '${day}' AND name = 'js-error';
  `);
  if (!sets || sets.length < 6) {
    console.warn('  history file not written: per-day queries failed');
    return;
  }
  const [visitRows, botRows, topPathRows, refRows, vitalsRows, errRows] = sets;
  const v = visitRows[0] || {};
  const lcp = vitalsRows.map((r) => r.lcp).filter((n) => n != null).sort((a, b) => a - b);
  const inp = vitalsRows.map((r) => r.inp).filter((n) => n != null).sort((a, b) => a - b);
  const cls = vitalsRows.map((r) => r.cls).filter((n) => n != null).sort((a, b) => a - b);
  const p = (arr, q) => (arr.length ? arr[Math.min(arr.length - 1, Math.round((q / 100) * (arr.length - 1)))] : '');
  const header = 'day,pv,uv,new_visitors,crawler_hits,top_path,top_referrer,lcp_p75_ms,inp_p75_ms,cls_p75,js_errors\n';
  const row = [
    day,
    num(v.pv),
    num(v.uv),
    num(v.fresh),
    num(botRows[0]?.bots),
    String((topPathRows[0]?.path ?? '')).replace(/,/g, '%2C'),
    String((refRows[0]?.ref ?? '')).replace(/,/g, '%2C'),
    p(lcp, 75),
    p(inp, 75),
    cls.length ? (p(cls, 75) / 1000).toFixed(3) : '',
    num(errRows[0]?.n),
  ].join(',');
  let text = header;
  try {
    text = await fs.readFile(HISTORY, 'utf8');
    if (!text.endsWith('\n')) text += '\n';
  } catch { /* first run */ }
  const lines = text
    .split('\n')
    .filter((line, i) => i === 0 || (line && !line.startsWith(`${day},`)));
  lines.push(row);
  const [head, ...rows] = lines;
  rows.sort((a, b) => a.slice(0, 10).localeCompare(b.slice(0, 10)));
  await fs.writeFile(HISTORY, [head, ...rows].join('\n') + '\n');
  console.log(`history: docs/traffic-history.csv updated for ${day} (per-day values)`);
}

async function main() {
  const today = todayUTC8();
  const since = `date('${today}', '-${DAYS} day')`;
  const yesterday = addDays(today, -1);

  const [daily, byPath, clients, referrers, landings, countries, devices, langs, events, vitalsRows, bots, botPaths, crawlErrors, errors, leads, subscribers, accounts, downloads, loginVisits, downloadMix] =
    await Promise.all([
      query(`SELECT day, COUNT(*) AS pv, COUNT(DISTINCT vid) AS uv,
                    SUM(new_visitor) AS fresh
             FROM visits WHERE day >= ${since} GROUP BY day ORDER BY day`),
      query(`SELECT path, COUNT(*) AS pv, COUNT(DISTINCT vid) AS uv
             FROM visits WHERE day >= ${since} GROUP BY path ORDER BY pv DESC LIMIT 15`),
      query(`SELECT client, COUNT(*) AS pv FROM visits WHERE day >= ${since} GROUP BY client`),
      query(`SELECT CASE WHEN ref = '' THEN '(direct/none)' ELSE ref END AS host, COUNT(*) AS pv
             FROM visits WHERE day >= ${since} GROUP BY host ORDER BY pv DESC LIMIT 12`),
      query(`SELECT path, COUNT(*) AS landings FROM (
               SELECT path, ROW_NUMBER() OVER (PARTITION BY vid, day ORDER BY ts) AS rn
               FROM visits WHERE day >= ${since}
             ) WHERE rn = 1 GROUP BY path ORDER BY landings DESC LIMIT 12`),
      query(`SELECT CASE WHEN country = '' THEN '??' ELSE country END AS country, COUNT(*) AS pv
             FROM visits WHERE day >= ${since} GROUP BY country ORDER BY pv DESC LIMIT 10`),
      query(`SELECT CASE WHEN device = '' THEN '??' ELSE device END AS device, COUNT(*) AS pv
             FROM visits WHERE day >= ${since} GROUP BY device ORDER BY pv DESC`),
      query(`SELECT CASE WHEN lang = '' THEN '??' ELSE lang END AS lang, COUNT(*) AS pv
             FROM visits WHERE day >= ${since} GROUP BY lang ORDER BY pv DESC LIMIT 8`),
      query(`SELECT day, name, COUNT(*) AS n, COUNT(DISTINCT vid) AS people
             FROM events WHERE day >= ${since} GROUP BY day, name ORDER BY day`),
      query(`SELECT device, lcp, inp, cls, ttfb, fcp FROM vitals WHERE day >= ${since} LIMIT 20000`),
      query(`SELECT bot, COUNT(*) AS hits FROM bot_hits WHERE day >= ${since} GROUP BY bot ORDER BY hits DESC`),
      query(`SELECT bot, path, COUNT(*) AS hits FROM bot_hits WHERE day >= ${since}
             GROUP BY bot, path ORDER BY hits DESC LIMIT 12`),
      query(`SELECT bot, path, status, COUNT(*) AS hits FROM bot_hits
             WHERE day >= ${since} AND status >= 400
             GROUP BY bot, path, status ORDER BY hits DESC LIMIT 10`),
      query(`SELECT meta, COUNT(*) AS n FROM events
             WHERE day >= ${since} AND name IN ('js-error') GROUP BY meta ORDER BY n DESC LIMIT 8`),
      query(`SELECT day, ts, name, contact, kind, app, link, message FROM leads
             WHERE day >= ${since} ORDER BY ts DESC LIMIT 50`),
      query(`SELECT day, ts, contact, source FROM subscribers
             WHERE day >= ${since} ORDER BY ts DESC LIMIT 100`),
      // The login gate (2026-12-19): accounts are the funnel step that replaced
      // the old "download_pack click"; successful downloads live in download_counts.
      // created_at / updated_at are unix milliseconds, hence the /1000.
      query(`SELECT date(created_at/1000,'unixepoch','+8 hours') AS day, COUNT(*) AS n
             FROM users GROUP BY day ORDER BY day`),
      query(`SELECT date(updated_at,'unixepoch','+8 hours') AS day, SUM(n) AS downloads,
                    COUNT(DISTINCT vid) AS people
             FROM download_counts GROUP BY day ORDER BY day`),
      query(`SELECT day, COUNT(*) AS pv, COUNT(DISTINCT vid) AS uv FROM visits
             WHERE day >= ${since} AND path LIKE '%login%' GROUP BY day ORDER BY day`),
      // Who did the downloading, not just how much: one account pulling the zip
      // 600 times in a minute (2026-12-25) makes the daily total meaningless
      // unless the concentration is visible next to it.
      query(`SELECT date(updated_at,'unixepoch','+8 hours') AS day, vid, SUM(n) AS dl
             FROM download_counts GROUP BY day, vid ORDER BY dl DESC LIMIT 200`),
    ]);

  const dayRows = new Map(daily.map((row) => [row.day, row]));
  const pvOf = (day) => num(dayRows.get(day)?.pv);
  const uvOf = (day) => num(dayRows.get(day)?.uv);

  const yRow = dayRows.get(yesterday) || {};
  const yPv = num(yRow.pv);
  const yUv = num(yRow.uv);

  // Baseline: the same-length window before yesterday.
  const prevWindow = daily.filter((r) => r.day < yesterday);
  const prevPv = prevWindow.reduce((sum, r) => sum + num(r.pv), 0);
  const prevDays = Math.max(1, prevWindow.length);
  const prevAvg = prevPv / prevDays;

  const totalPv = daily.reduce((sum, r) => sum + num(r.pv), 0);
  const totalUv = daily.reduce((sum, r) => sum + num(r.uv), 0);
  // Our own SEO checks are logged in bot_hits like any other non-human client.
  // They must not be read as crawler interest, but they are the explanation for
  // "why does the edge chart spike at 09:40", so keep the count visible.
  const selfMonitorHits = bots
    .filter((r) => r.bot === 'self-monitor')
    .reduce((sum, r) => sum + num(r.hits), 0);
  const crawlerBots = bots.filter((r) => r.bot !== 'self-monitor');
  const crawlerPaths = botPaths.filter((r) => r.bot !== 'self-monitor');
  const botTotal = crawlerBots.reduce((sum, r) => sum + num(r.hits), 0);

  const report = {
    generatedAt: new Date().toISOString(),
    day: today,
    windowDays: DAYS,
    yesterday: { day: yesterday, pv: yPv, uv: yUv, newVisitors: num(yRow.fresh) },
    previousWindowAvgPv: Number(prevAvg.toFixed(1)),
    window: { pv: totalPv, uv: totalUv, botHits: botTotal, selfMonitorHits, days: daily.length },
    daily: daily.map((r) => ({ day: r.day, pv: num(r.pv), uv: num(r.uv), newVisitors: num(r.fresh) })),
    topPaths: byPath.map((r) => ({ path: r.path, pv: num(r.pv), uv: num(r.uv) })),
    landingPages: landings.map((r) => ({ path: r.path, landings: num(r.landings) })),
    referrers: referrers.map((r) => ({ host: r.host, pv: num(r.pv) })),
    countries: countries.map((r) => ({ country: r.country, pv: num(r.pv) })),
    devices: devices.map((r) => ({ device: r.device, pv: num(r.pv) })),
    languages: langs.map((r) => ({ lang: r.lang, pv: num(r.pv) })),
    events: events.map((r) => ({ day: r.day, name: r.name, n: num(r.n), people: num(r.people) })),
    bots: crawlerBots.map((r) => ({ bot: r.bot, hits: num(r.hits) })),
    selfMonitorHits,
    jsErrors: errors.map((r) => ({ meta: r.meta, n: num(r.n) })),
    subscribers: subscribers.map((r) => ({ day: r.day, contact: r.contact, source: r.source })),
    accounts: accounts.map((r) => ({ day: r.day, n: num(r.n) })),
    downloads: downloads.map((r) => ({ day: r.day, downloads: num(r.downloads), people: num(r.people) })),
    loginVisits: loginVisits.map((r) => ({ day: r.day, pv: num(r.pv), uv: num(r.uv) })),
    leads: leads.map((r) => ({
      day: r.day,
      name: r.name,
      contact: r.contact,
      kind: r.kind,
      app: r.app,
      link: r.link,
      message: r.message,
    })),
    crawlErrors: crawlErrors.map((r) => ({ bot: r.bot, path: r.path, status: num(r.status), hits: num(r.hits) })),
    vitals: summarizeVitals(vitalsRows),
  };

  if (queryFailures > 0) {
    console.warn(`\n! ${queryFailures} quer${queryFailures === 1 ? 'y' : 'ies'} failed — this report is incomplete`);
    if (APPEND) console.warn('  history file not written (a partial row is worse than none)');
  } else if (APPEND) {
    await appendHistory(report);
  }

  if (AS_JSON) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  // ---- human report ------------------------------------------------------
  // Long labels (crawler paths) must not run into their value.
  const line = (label, value) => console.log(`${label.length >= 22 ? `${label} ` : label.padEnd(22)}${value}`);

  console.log(`\n■ LUT ARCHIVE traffic — ${today} (UTC+8), window ${DAYS}d\n`);

  const spark = daily
    .map((r) => `${r.day.slice(5)} ${pad(num(r.pv), 4)}pv/${pad(num(r.uv), 3)}uv ${bar(num(r.pv), Math.max(...daily.map((x) => num(x.pv))))}`)
    .join('\n');
  console.log(spark || '(no visits recorded yet)');

  console.log('');
  const delta = prevAvg ? Math.round(((yPv - prevAvg) / prevAvg) * 100) : null;
  line('yesterday', `${yesterday}  ${yPv} pv · ${yUv} uv`);
  line('7d avg before', prevAvg ? `${prevAvg.toFixed(1)} pv/day${delta == null ? '' : `  (${delta >= 0 ? '+' : ''}${delta}%)`}` : 'no baseline');
  line(`window total`, `${totalPv} pv · ${totalUv} uv · ${botTotal} crawler hits${selfMonitorHits ? ` · ${selfMonitorHits} self-monitor` : ''}`);
  line('new visitors', `${num(yRow.fresh)} yesterday (${pct(num(yRow.fresh), yUv)}% of uv)`);

  const clientTotal = clients.reduce((s, r) => s + num(r.pv), 0);
  console.log(`\n● client`);
  for (const row of clients) line(`  ${row.client}`, `${pad(num(row.pv), 6)}  ${bar(num(row.pv), clientTotal, 18)}`);

  console.log(`\n● pages (${DAYS}d)`);
  const maxPath = Math.max(0, ...byPath.map((r) => num(r.pv)));
  for (const row of byPath) line(`  ${row.path}`, `${pad(num(row.pv), 5)} pv · ${pad(num(row.uv), 4)} uv  ${bar(num(row.pv), maxPath, 14)}`);

  console.log(`\n● landing pages (first page of each visitor-day)`);
  if (!landings.length) console.log('  (none)');
  const maxLand = Math.max(0, ...landings.map((r) => num(r.landings)));
  for (const row of landings) line(`  ${row.path}`, `${pad(num(row.landings), 5)}  ${bar(num(row.landings), maxLand, 14)}`);

  console.log(`\n● referrers`);
  if (!referrers.length) console.log('  (none)');
  for (const row of referrers) line(`  ${row.host}`, `${pad(num(row.pv), 5)}`);

  console.log(`\n● countries / devices / languages`);
  line('  countries', countries.map((r) => `${r.country}:${num(r.pv)}`).join('  ') || '(none)');
  line('  devices', devices.map((r) => `${r.device}:${num(r.pv)}`).join('  ') || '(none)');
  line('  languages', langs.map((r) => `${r.lang}:${num(r.pv)}`).join('  ') || '(none)');

  console.log(`\n● funnel (people per event, ${DAYS}d)`);
  const totals = new Map();
  for (const row of events) totals.set(row.name, (totals.get(row.name) || 0) + num(row.people));
  // `photo-pick` sits before `photo` on purpose: it is the moment the visitor
  // asks for a file, so photo-pick → photo separates "never tried" (no intent)
  // from "tried and did not finish". `photo-fail` closes the last gap: it names
  // WHY the ask did not become a photo (type / heic / tiff / decode / timeout /
  // read / no-preview / empty), so the next change is aimed at a real cause.
  const order = ['ready', 'looks-first', 'looks', 'photo-pick', 'photo', 'photo-fail', 'look', 'autotone', 'export', 'cube', 'look_download', 'download_click', 'pack_downloaded', 'look_downloaded', 'download_pack', 'deeplink', 'lang', 'support_prompt_seen', 'support_click', 'support_dismiss', 'service_click', 'lead_submit', 'js-error'];
  const names = [...order.filter((n) => totals.has(n)), ...[...totals.keys()].filter((n) => !order.includes(n))];
  if (!names.length) console.log('  (no events yet)');
  const readyPeople = totals.get('ready') || 0;
  for (const name of names) {
    const people = totals.get(name);
    const share = name === 'ready' ? 100 : pct(people, readyPeople || totalUv);
    line(`  ${name}`, `${pad(people, 5)} people  ${pad(share, 3)}% of visitors`);
  }
  // The two numbers that matter are "did anyone try" and "did the try finish".
  // Only compare days where `photo-pick` actually existed: `photo` has rows from
  // before the event shipped, and mixing the two windows is exactly how I once
  // concluded a 60 % failure rate that was not there.
  const pickDays = new Set(events.filter((r) => r.name === 'photo-pick' && num(r.people) > 0).map((r) => r.day));
  if (pickDays.size) {
    const sumOn = (name) => events.filter((r) => r.name === name && pickDays.has(r.day)).reduce((s, r) => s + num(r.people), 0);
    const picked = sumOn('photo-pick');
    const got = sumOn('photo');
    const failed = sumOn('photo-fail');
    const rest = Math.max(0, picked - got - failed);
    line(
      '  pick -> photo',
      `${got}/${picked} = ${pct(got, picked)}% over ${pickDays.size}d   ` +
        `(${failed} fail, ${rest} cancelled/never finished)`
    );
  }

  console.log(`\n● field performance (${DAYS}d, real devices)`);
  const v = report.vitals;
  if (!v.samples) console.log('  (no vitals yet)');
  else {
    line('  samples', `${v.samples}`);
    line('  LCP p50 / p75', `${fmtMs(v.lcp?.p50)} / ${fmtMs(v.lcp?.p75)}   (good <2.5s, poor >4s)`);
    line('  INP p75', `${fmtMs(v.inp?.p75)}   (good <200ms)`);
    line('  CLS p75', `${v.cls?.p75 == null ? '—' : (v.cls.p75 / 1000).toFixed(3)}   (good <0.1)`);
    line('  TTFB p75', fmtMs(v.ttfb?.p75));
    for (const [device, dv] of Object.entries(v.byDevice || {})) {
      line(`  ${device} (n=${dv.samples})`, `LCP p75 ${fmtMs(dv.lcp?.p75)} · INP p75 ${fmtMs(dv.inp?.p75)}`);
    }
  }

  console.log(`\n● crawlers`);
  if (!crawlerBots.length) console.log('  (none — search engines have not fetched any page this window)');
  for (const row of crawlerBots) line(`  ${row.bot}`, `${pad(num(row.hits), 5)}`);
  for (const row of crawlerPaths) line(`  ↳ ${row.bot} ${row.path}`, `${num(row.hits)}`);
  if (selfMonitorHits) {
    line('  self-monitor (us)', `${pad(selfMonitorHits, 5)}  our own SEO audit, not a visitor or a crawler`);
  }

  if (crawlErrors.length) {
    console.log('\n● crawler errors (a 404 seen by a crawler is a broken link somewhere)');
    for (const row of crawlErrors) line(`  ${row.bot} ${row.path}`, `${num(row.hits)} × ${row.status}`);
  }

  console.log(`\n● accounts & downloads (login gate, ${DAYS}d)`);
  if (!accounts.length && !downloads.length) console.log('  (none)');
  else {
    const byDay = new Map();
    const slot = (day) => {
      if (!byDay.has(day)) byDay.set(day, { accounts: 0, downloads: 0, people: 0, loginPv: 0, loginUv: 0 });
      return byDay.get(day);
    };
    for (const r of accounts) slot(r.day).accounts = num(r.n);
    for (const r of downloads) {
      const s = slot(r.day);
      s.downloads = num(r.downloads);
      s.people = num(r.people);
    }
    for (const r of loginVisits) {
      const s = slot(r.day);
      s.loginPv = num(r.pv);
      s.loginUv = num(r.uv);
    }
    for (const day of [...byDay.keys()].sort()) {
      const d = byDay.get(day);
      line(
        `  ${day}`,
        `accounts ${pad(d.accounts, 3)} · login page ${pad(d.loginPv, 3)} pv/${pad(d.loginUv, 3)} uv · downloads ${pad(d.downloads, 3)} by ${pad(d.people, 3)} people`
      );
    }
    const topByDay = new Map();
    for (const r of downloadMix) {
      if (!topByDay.has(r.day)) topByDay.set(r.day, num(r.dl));
    }
    for (const [day, top] of topByDay) {
      const d = byDay.get(day);
      if (d && top > 0 && d.downloads > 0) {
        const share = pct(top, d.downloads);
        if (share >= 25) line(`    ${day} top account`, `${top} of ${d.downloads} downloads (${share}%)`);
      }
    }
    const totalAccounts = accounts.reduce((sum, r) => sum + num(r.n), 0);
    const totalDownloads = downloads.reduce((sum, r) => sum + num(r.downloads), 0);
    const totalPeople = downloads.reduce((sum, r) => sum + num(r.people), 0);
    line('  total', `${totalAccounts} accounts · ${totalDownloads} successful downloads · ${totalPeople} visitor-days with a download`);
  }

  console.log(`\n● service leads (${DAYS}d)`);
  if (!leads.length) console.log('  (none)');
  for (const row of leads.slice(0, 20)) {
    const snippet = String(row.message || '').replace(/\s+/g, ' ').slice(0, 90);
    line(`  ${row.day} ${row.kind}`, `${row.name} · ${row.contact}${row.app ? ` · ${row.app}` : ''} — ${snippet}`);
  }

  console.log(`\n● subscribers (${DAYS}d)`);
  if (!subscribers.length) console.log('  (none)');
  for (const row of subscribers.slice(0, 25)) line(`  ${row.day} ${row.source || ''}`, row.contact);

  console.log(`\n● javascript errors`);
  if (!errors.length) console.log('  (none)');
  // Cloudflare injects its own Insights beacon on every page; when it cannot
  // load (ad blockers, privacy browsers) it fires an error event that is not
  // our code and cannot be fixed by us. Label it instead of letting it look
  // like a site bug in the "N people had js-error" count.
  const isThirdPartyError = (meta) =>
    /cloudflareinsights|resource:script:s\/vce[0-9a-f]+/i.test(String(meta || ''));
  let thirdPartyEvents = 0;
  for (const row of errors) {
    const third = isThirdPartyError(row.meta);
    if (third) thirdPartyEvents += num(row.n);
    line('  ', `${row.n} × ${row.meta}${third ? '   [third-party: Cloudflare Insights, not our code]' : ''}`);
  }
  if (thirdPartyEvents) {
    line('  ', `${thirdPartyEvents} of the events above are the injected Insights beacon; read the count as "visitors with any browser noise", not as a site error rate.`);
  }

  console.log('');
}

function summarizeVitals(rows) {
  if (!rows.length) return { samples: 0, lcp: null, inp: null, cls: null, ttfb: null, fcp: null, byDevice: {} };
  const pick = (key) => {
    const values = rows.map((r) => (r[key] == null ? NaN : Number(r[key])));
    return {
      p50: percentile(values, 50),
      p75: percentile(values, 75),
      p90: percentile(values, 90),
    };
  };
  const byDevice = {};
  for (const device of new Set(rows.map((r) => r.device || 'unknown'))) {
    const subset = rows.filter((r) => (r.device || 'unknown') === device);
    byDevice[device] = {
      samples: subset.length,
      lcp: { p75: percentile(subset.map((r) => r.lcp), 75) },
      inp: { p75: percentile(subset.map((r) => r.inp), 75) },
      cls: { p75: percentile(subset.map((r) => r.cls), 75) },
    };
  }
  return {
    samples: rows.length,
    lcp: pick('lcp'),
    inp: pick('inp'),
    cls: pick('cls'),
    ttfb: pick('ttfb'),
    fcp: pick('fcp'),
    byDevice,
  };
}

async function prune() {
  const cutoff = new Date(Date.now() - 180 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  for (const table of ['visits', 'events', 'vitals', 'bot_hits', 'leads', 'subscribers']) {
    try {
      await run(
        'npx',
        ['wrangler', 'd1', 'execute', DB, '--remote', '--command', `DELETE FROM ${table} WHERE day < '${cutoff}'`],
        { maxBuffer: 8 * 1024 * 1024 }
      );
      console.log(`pruned ${table} < ${cutoff}`);
    } catch (error) {
      console.error(`prune ${table} failed: ${String(error.message).split('\n')[0]}`);
    }
  }
  // Login-gate tables. `download_limits` (legacy per-file limits), `auth_limits`
  // (login/register rate-limit counters, one row per hashed IP+action) and the
  // two OAuth handshake tables all store expires_at as epoch seconds. The worker
  // only clears them opportunistically when the same key is used again, so
  // expired rows pile up: 2027-01-01 there were 615 dead auth_limits rows and
  // 3 dead oauth_pending rows. Removing an expired row is behaviour-neutral —
  // the worker's own checks treat anything with expires_at <= now as absent.
  const nowSec = Math.floor(Date.now() / 1000);
  for (const table of ['download_limits', 'auth_limits', 'oauth_pending', 'oauth_states']) {
    try {
      await run(
        'npx',
        ['wrangler', 'd1', 'execute', DB, '--remote', '--command', `DELETE FROM ${table} WHERE expires_at <= ${nowSec}`],
        { maxBuffer: 8 * 1024 * 1024 }
      );
      console.log(`pruned expired ${table} rows`);
    } catch (error) {
      console.error(`prune ${table} failed: ${String(error.message).split('\n')[0]}`);
    }
  }
  // sessions.expires_at is epoch milliseconds (created as Date.now() + maxAge*1000).
  // Expired sessions are already refused by getAuthUser; deleting them only saves
  // space. The worker clears them with a one-day grace on session creation; this
  // monthly sweep catches anything left behind.
  try {
    await run(
      'npx',
      ['wrangler', 'd1', 'execute', DB, '--remote', '--command', `DELETE FROM sessions WHERE expires_at <= ${Date.now()}`],
      { maxBuffer: 8 * 1024 * 1024 }
    );
    console.log('pruned expired sessions rows');
  } catch (error) {
    console.error(`prune sessions failed: ${String(error.message).split('\n')[0]}`);
  }
}

if (PRUNE) await prune();
await main();
