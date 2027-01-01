# Monthly review — December 2026 (written 2027-01-01)

The month the site stopped being a demo and became a product with accounts, a
licence, 64 looks and two supported LUT precisions. It also had one P0 outage
and one abusive account, both of which now have a paper trail.

## December in numbers (D1, UTC+8 days 12-01 → 12-31)

| | December | before the gate (12-01 → 12-19) | with the gate (12-20 → 12-31) |
| --- | --- | --- | --- |
| pageviews | **12 992** | 5 813 | 7 179 |
| unique visitors | **3 519** | 1 975 | 1 609 |
| new visitors (first-ever vid in range) | 3 501 | — | — |
| pv / day | 419 | 306 | **598** |
| uv / day | 113.5 | 103.9 | 134.1 |
| accounts created | **532** | 0 | 532 |
| successful downloads | **2 207** (of which 607 one account, 12-25) ≈ **1 600** real | — | — |

The gate did not cost traffic: the 12 days with it averaged nearly twice the PV
per day of the 19 days without it (598 vs 306). The year ended on a record day
for the gate: **12-31 — 66 new accounts, 117 login-page PV, 226 downloads by 71
people**; the earlier 12-20 launch day still holds the single-day PV record (964).

Caveats: `users` counts 547 rows at month end, 532 of them created in December;
15 came from a pre-December test account or earlier. "Unique visitors" is the
first-party rotating `vid`, not people. Downloads are successful server-side
200s per account per day (`download_counts`); the 607-download burst from one
account on 12-25 is excluded from the "real" figure.

## What happened

- **12-19/20 — login gate launched** (owner): downloads need an email or OAuth
  account; free for now. `.cube` sources removed from the repo, licence changed
  to MITNC-1.0 (no Anthropic), `workers_dev` and preview URLs turned off, so the
  old outside-the-zone AI-crawler mirror disappeared. A Worker guard blocks
  Anthropic crawlers; `robots.txt` allows regular crawlers.
- **12-23/24 — download 404 P0.** A deploy from another checkout omitted
  `public/download/*`; anonymous probes still got the 302 to `/login`, so only an
  authenticated GET (or the edge 404 count) showed it. Rebuilt and redeployed
  12-24 09:50; fixed. **Guard added 12-29:** `scripts/prod-health.mjs` uses HEAD
  (not gated) on the zip and a cube — 200 present, 404 missing — plus the public
  pages, `/login`, `/api/stats`, the anonymous 302 and the GPTBot status.
- **12-25 — one account pulled the pack 607 times in under a minute** (85 % of
  that day's downloads, ~8.4 GB). Per-file/IP limits had been removed by design;
  no ban was issued (owner's call). The daily report now prints a concentration
  warning when one account takes ≥ 25 % of a day's downloads.
- **Product:** all 64 look pages in both languages (175 sitemap URLs, 175/175
  SEO clean); gamut softening and highlight rolloff; Leica measured LUTs
  re-fitted with the reference exposure offset removed (128 grey back from ~188
  to ~132, no more washed-out photos); hue-selective stage made luma-preserving;
  camera white-balance from neutral pixels; linear-RAW helpers extracted with a
  Node test; export share sheet with PNG default; export banding/grain-seam and
  load-race fixes; **65³ LUTs** — `film-classic` now uses FilmLab's 65³ chain
  (smoothColor → B-spline → deepPrint) shipped as a 0.19 MB override next to the
  33³ pack; `test-versions` checks `versions.json` against all 219 assets.
- **Instrumentation:** `download_click` event (restores the pre-login funnel
  step), accounts & downloads section in the daily report, `profile-cube.mjs`
  for measuring a cube before writing copy, `--append` history unchanged.
- **Daily run commits:** several rounds of "commit WIP that is already deployed"
  after verifying preview hashes and running tests (88 → 94 look tests). No
  committed-but-not-deployed code was left behind at month end.

## Site checks

- `seo:validate` 12-28: **175 / 175, 0 issues**; `seo:audit`: **175 clean, 0 issues**.
- `npm test`: 94 / 94 look tests, versions consistent (219 assets); `build-site --check`: 88 modules.
- `prod-health` 2027-01-01: all green; **GPTBot → /llms.txt still 403**.
- Ongoing pattern: `wrangler tail` cannot hold a connection from this machine
  (ECONNRESET), and `git push` needs 1–4 retries on most days.

## Monthly maintenance (2027-01-01)

- `node scripts/traffic-report.mjs --prune`: deleted rows older than 2026-07-05
  from visits/events/vitals/bot_hits/leads/subscribers (nothing that old existed);
  `download_limits` 0 rows. **Extended `--prune`** to the login-gate tables and
  ran it: `auth_limits` **615 → 0**, `oauth_pending` **3 → 0**, `oauth_states` 0,
  `sessions` 578 — none expired (sessions use epoch ms; auth tables epoch s).
  Safe because the worker already treats any row with `expires_at <= now` as
  absent; the rows were just accumulating.
- D1 `info`: **9.31 MB**, 18 tables. Rows: visits 13 969, events 13 062,
  bot_hits 14 277, vitals 8 616, users 547, sessions 578, auth_limits 0 after
  prune, download_counts 870, download_totals 59, leads 0, subscribers 238,
  subscriptions 3, oauth_accounts 70.
- Assets: `public/` **127 MB** (download/ 80 MB zip + cubes, luts65/ 7.3 MB,
  rest pages and previews); `.git` 245 MB. The 65³ overlays are the only new
  bulk this week (7.3 MB, 64 files).
- Logs: `wrangler tail` failed again (ECONNRESET). Fallback via Cloudflare
  GraphQL analytics with the wrangler OAuth token: last 24 h **9 609 requests,
  0 errors**, 8 877 subrequests. No 5xx signal.
- Backlog hygiene: refreshed the stale **A1** entry (it still described the
  2026-11-25 workers.dev mirror, which no longer exists) to the current observed
  posture: GPTBot 403 at the edge, perplexitybot crawling 168 paths/week,
  Anthropic crawlers blocked by the Worker guard, Baidu coverage ~zero.

## Decisions

1. **No new content batch.** All 64 look pages exist; the previous gate was
   index coverage, not page count. 12-22 → 12-28 crawl: perplexitybot 168 paths,
   bingbot 116, googlebot 108 — but Baidu still ~zero. Until Baidu/GSC are
   measurable or indexed, more pages add nothing.
2. **Abuse: no ban, keep measuring.** The 12-25 burst was the owner's removed
   limit meeting one script; the daily report now makes it visible. A per-account
   cap (suggest 5/day for the zip) is still the owner's decision.
3. **AI posture needs an owner decision.** The current state lets some AI
   crawlers in and blocks others; it should be deliberate, not a drift between
   the zone setting, robots.txt and the Worker guard.
4. **January goals:** weekly UV ≥ 900; weekly accounts ≥ 250; Baidu 10+ look
   pages indexed (requires 百度搜索资源平台 access); keep `prod-health` green
   after every deploy; zero download-asset outages.

## Next month first actions

- 01-02 → 01-04: daily runs (holiday tail) — watch the gate funnel and any new
  referrer; Monday 01-04 weekly review + SEO audit/validate.
- Keep `node scripts/prod-health.mjs` after every deploy made outside this
  checkout (HEAD zip/cube must be 200).
- Awaiting owner: A1 posture, GSC read access, Baidu 搜索资源平台, per-account
  download cap.
