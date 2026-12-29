#!/usr/bin/env node
// One-command production health check.
//
// Why this exists: on 2026-12-23/24 a deploy from another checkout shipped
// without `public/download/*`. Downloads returned 404 to logged-in users for a
// day, but an *anonymous* GET still gets the usual 302 to /login — so the
// obvious probe looked fine. A HEAD request is not gated (the gate only covers
// GET) and answers 200 when the asset is deployed and 404 when it is missing.
//
//   node scripts/prod-health.mjs            # human output, exit 1 on failure
//   node scripts/prod-health.mjs --json
//
// Run it after every deploy, especially deploys made outside this machine.
const BASE = (process.env.BASE || 'https://lut.openanthropic.com').replace(/\/$/, '');
const AS_JSON = process.argv.includes('--json');
const TIMEOUT_MS = Number(process.env.HEALTH_TIMEOUT_MS || 30000);

async function once(url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'manual' });
  // Drain the body so the connection can be reused / closed cleanly.
  await res.arrayBuffer().catch(() => {});
  return res;
}

async function probe(name, url, options = {}, expect = () => true, attempts = 2) {
  let last = null;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await once(url, options);
      const ok = expect(res.status);
      const result = { name, url, status: res.status, ok };
      if (ok) return result;
      last = result;
    } catch (err) {
      last = { name, url, status: 0, ok: false, error: String(err && err.message ? err.message : err) };
    }
    if (i + 1 < attempts) await new Promise((r) => setTimeout(r, 1500));
  }
  return last;
}

const results = [];
const page = (status) => status === 200;

results.push(await probe('home', `${BASE}/`, {}, page));
results.push(await probe('look page', `${BASE}/looks/kodak-portra-400`, {}, page));
results.push(await probe('llms.txt', `${BASE}/llms.txt`, {}, page));
results.push(await probe('login page', `${BASE}/login`, {}, (s) => s === 200 || s === 302));
results.push(await probe('download assets: 64-pack zip (HEAD)', `${BASE}/download/lut-archive-64-luts.zip`, { method: 'HEAD' }, page));
results.push(await probe('download assets: single cube (HEAD)', `${BASE}/download/cubes/kodak-gold-200.cube`, { method: 'HEAD' }, page));
results.push(
  await probe('download gate: anonymous zip GET is 302', `${BASE}/download/lut-archive-64-luts.zip`, {}, (s) => s === 302)
);
results.push(
  await probe('public stats', `${BASE}/api/stats`, {}, (s) => s === 200)
);

// Informational only: A1 is a Cloudflare-zone setting the owner has to change;
// this records what an AI crawler sees today so the report can track it.
const gptbot = await probe(
  'GPTBot -> /llms.txt (A1)',
  `${BASE}/llms.txt`,
  { headers: { 'user-agent': 'Mozilla/5.0 (compatible; GPTBot/1.2)' } },
  (s) => s === 200 || s === 403
);
gptbot.informational = true;
results.push(gptbot);

const failed = results.filter((r) => !r.ok && !r.informational);
if (AS_JSON) {
  console.log(JSON.stringify({ base: BASE, checkedAt: new Date().toISOString(), ok: failed.length === 0, results }, null, 2));
} else {
  console.log(`\nProduction health — ${BASE}\n`);
  for (const r of results) {
    const mark = r.ok ? '✓' : r.informational ? '·' : '✗';
    const status = r.status || (r.error ? 'ERR' : 0);
    console.log(`  ${mark} ${String(status).padEnd(4)} ${r.name}${r.error ? ` — ${r.error}` : ''}`);
  }
  console.log(`\n${failed.length ? `✗ ${failed.length} check(s) failed` : '✓ all checks passed'}`);
}
process.exit(failed.length ? 1 : 0);
