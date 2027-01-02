# Backlog — measured, prioritized, owner: the daily traffic run

Everything below came from two measurements taken on 2026-11-25, not from taste:
[`research/growth-2026-11-25.md`](research/growth-2026-11-25.md) (demand, competitors,
distribution, crawl state) and [`research/ux-perf-audit-2026-11-25.md`](research/ux-perf-audit-2026-11-25.md)
(real-browser timings, interaction cost, mobile/a11y). Re-verify a finding before
acting on it — two of the audit's items were already fixed the same day.

The daily run picks **one** item, ships it, verifies it in production, and records
it. If the day's traffic data shows something more urgent (a P0 error, a broken
funnel step), that wins.

## Blocked on someone other than the code (ask / wait)

- **A1 — Cloudflare AI-crawler gate. Still open on 2027-01-01.** GPTBot gets
  **HTTP 403** at the edge on every path including `/llms.txt` (re-checked daily
  by `node scripts/prod-health.mjs`). The 2026-11-25 workers.dev mirror is
  **gone**: `wrangler.jsonc` now sets `workers_dev: false` and
  `preview_urls: false` (since the login-gate launch 12-19/20), so there is no
  outside-the-zone route left for blocked crawlers. The observed posture is now
  **selective, not "all AI blocked"**: in the week 12-22 → 12-28 `perplexitybot`
  fetched 168 distinct paths while `gptbot` got 7 hits (164 the week before);
  `public/robots.txt` allows regular crawlers and the Worker guard blocks
  Anthropic crawlers only. Baidu coverage is still ~zero. What to allow is the
  owner's call; the fix is dashboard-only (zone `openanthropic.com` → AI Crawl
  Control → managed robots; Security → Bots → AI crawler access → Allow).
  Verify after any change:
  ```sh
  for ua in "ClaudeBot/1.0" "GPTBot/1.2" "PerplexityBot/1.0" "Baiduspider/2.0"; do
    curl -s -o /dev/null -w "%{http_code} " -A "Mozilla/5.0 (compatible; $ua)" \
      https://lut.openanthropic.com/guides/raw-in-browser; done; echo
  # expect 200 200 200 200, and robots.txt no longer starting with "# As a condition"
  ```
- **A2 — Google Search Console.** No API credentials here. GSC is where the
  format/look pages' impressions would be measured; ask for read access or a
  token before investing in more content.

## Product / performance (evidence, then fix)

- **B1 — AUTO tone: partially fixed 2026-11-25 (second pass).** What shipped:
  the button now dims immediately (busy state + `aria-busy`), the work is split
  across three frames so the pressed state paints first, and the result is cached
  per photo (`WeakMap` keyed on the source, keyed by photo/log/denoise/camera-look
  /exposure), so a repeat press does **zero work** — measured: first press leaves
  a ~116 ms long task, repeat presses leave **no** long task (was ~90 ms each).
  Slider values are byte-identical to before. **What remains:** the first press
  still blocks ~90–120 ms, because the six-to-ten 240 px WebGL read-backs are
  synchronous. A worker refactor is the real fix; it is a half-day job and it must
  keep `npm run test:tone`'s exact slider contracts.
- **B2 — LUT pack: progressive decode shipped 2026-11-25.** The pack is a
  header plus one independent delta-coded block per look, so the client now
  decodes blocks *as the gzip stream arrives* instead of waiting for the whole
  1.34 MB (`streamLutPack` / `noteLutBytes`). Readiness became a count
  (`lutReadyCount`), `lutData()` returns null for blocks still in flight, the
  strip repaints as blocks land, a chip whose look has not arrived shows a toast
  instead of selecting nothing, and a `?look=` deep link is retried until its
  block arrives. Measured (headless, 1.6 Mbps / 250 ms RTT, local server):
  **first look 17 ms normal / 627 ms throttled** (before: nothing until the whole
  pack finished, ~9.7 s on the same profile), half the strip at 7.4 s, full pack
  7.2 s, all 65 thumbnails painted at the end, deep link to the *last* look
  applies at 7.3 s when its block lands, no console errors. Fallback to the plain
  `luts.bin` still works (verified by blocking the .gz). New telemetry:
  `events.looks-first` (first block) in addition to `events.looks` (whole pack).
  Still open: on a metered connection the full pack is still downloaded in the
  background; a `saveData`/2G variant could stop after the first N blocks.
- **B3 — Mobile tap targets: key ones fixed 2026-11-25, rest open.** The quick
  bar buttons are now real 40 px-tall boxes (photo 38, tone/export/zoom/import 40),
  top-bar links 34–36 px, category chips 30 px — measured on 390 px before/after:
  PHOTO 28.5×15 → 55×38, 色调 28.5×15 → ~19×40, 导出 39×15 → ~29×40, no horizontal
  overflow, 导出 still above the fold. Still open: the *type* is 7–8 px (readability,
  see B5) and the 44 px Apple-HIG target is only reached by width+gap, not height.
  A transparent `::after` expansion was tried first and failed the hit probe
  (rows painted later won the hit test) — do not retry it.
- **B4 — English mode: leaks fixed 2026-11-25; switch cost fixed too.** All the
  leaked strings have `t()` keys and are updated by `applyLang()`; the only
  Chinese left in EN mode is the `中文` toggle itself. The switch no longer
  rebuilds the strip: `applyLang()` updates the chip labels and category labels
  in place, and only calls `buildFilm()` if the inventory changed underneath it.
  Measured on the same harness: click-to-paint **208 ms → 112 ms p50** (n=3), and
  the thumbnails are no longer touched at all (canvas hashes identical before and
  after the switch, 0 chips re-entering the `loading` state — previously all 65
  were reset to skeletons and repainted). A category filter now also survives a
  language switch (verified: FILM filter kept, 10 visible chips, labels updated).
- **B5 — Mobile readability: shipped 2026-11-25.** A `@media(max-width:820px)`
  block at the **end** of the stylesheet (order matters — the develop-panel base
  rules are declared later than the first mobile block, so an override placed
  there loses) now puts phones at: chip names 10 px, categories 10 px, quick row
  9 px, look line/trust 9.5–10 px, develop labels/values 10 px, develop hint
  10 px, toasts 10 px. Measured on 390 px: min font 7 px → 8.5 px (only the
  decorative thumbnail index), 154 nodes under 12 px → most are now 9–10 px,
  no label wraps, no horizontal overflow, panel still scrolls. `--faint` is
  .5 alpha (≈4.5:1 on the dark background). Screenshots:
  `research/shots/mobile-readability-after.png`, `mobile-develop-panel-after.png`.
  Note: desktop type is intentionally unchanged (print-like art direction).
- **B6 — First-visit trust signal: shipped 2026-11-25.** A muted line
  `◦ 照片不上传 · 只在本机处理` / `◦ Photos never leave your device` now sits under
  the look name (visible on phone and desktop; the `.hint` above it is hidden on
  phones), and the primary action is a bordered `打开照片` / `Open photo` button
  instead of a 8 px `PHOTO` text run. Verified in headless at 390 px and 1440 px,
  both languages, no page errors, no horizontal overflow. Watch `events.photo`
  and the ready→photo conversion in the daily report; if conversion does not move
  in two weeks, try a larger empty-state CTA over the canvas.
  **Intent split added 2026-12-04:** the conversion has sat at 10–11 % for the
  whole window (11 of 102 app visitors) and `photo` alone cannot say why —
  "nobody tried" and "tried, then the picker was cancelled or the file failed"
  look identical. `events.photo-pick` now fires the moment a file is asked for,
  with `meta.via = button | drop`, so the funnel reads
  ready → photo-pick → photo. Verified end-to-end in production with a real
  Chrome UA and a fixed test visitor id (the Worker intentionally drops
  headless/crawler beacons, so the first attempt recorded nothing); the test rows
  were deleted from D1 afterwards. Give it a week before acting on it.
  **Failure reason added 2026-12-10:** `events.photo-fail` with
  `meta = { kind, reason, mb }` — `reason` is one of `empty` (0 bytes), `type`
  (dropped a PDF/MOV/text), `heic` / `tiff` (a format the browser cannot decode
  here), `timeout` (25 s decode guard — the phone-out-of-memory case), `decode`
  (everything else), or, on the RAW path, `read` (file could not be read) and
  `no-preview` (LibRaw unsupported *and* no embedded JPEG). The two obvious
  non-image cases now fail fast with the error toast instead of showing a
  read/decode overlay first. Verified: local drops of a `.txt`, a 0-byte image
  and a corrupt JPEG produced `type` / `empty` / `decode`, a valid PNG still
  produced `photo` with no fail; then production with a real Chrome UA + test vid
  produced `photo-fail {"kind":"image","reason":"type"}` and the test rows were
  deleted. Read it for a week before changing UI.
  **Format attribution + hang guards added 2026-12-11:** every photo event now
  carries `meta.ext` (a format family such as `nef`/`cr3`/`heic` — never the file
  name), so a format LibRaw cannot unpack can be told apart from a corrupt file,
  and the RAW path now records a real success when it falls back to the camera's
  embedded JPEG (`photo {kind:"raw-preview"}`) — until now that fallback was
  invisible, which made "unsupported RAW" look like a total loss. Two hang guards
  were added while testing it: `developRaw` is capped at **30 s** and
  `extractRawPreview` at **15 s** (the image path already had 25 s). Why: on
  production a dropped fake `.CR3` produced `photo-pick` and then *nothing* for
  12 s because the decoder download was stalled by this machine's bad network —
  i.e. a real visitor on a flaky connection could sit on the busy overlay
  forever. After the guard the same drop records
  `photo-fail {"kind":"raw","reason":"decode","ext":"cr3"}` instead of hanging.
  Verified locally (fake `.NEF` → `decode` + `ext:nef`, 0-byte PNG → `empty` +
  `ext:png`, valid PNG → `photo` + `ext:png`) and in production; test rows
  deleted. The timeout branches themselves were not forced end-to-end — treat
  that as code-reviewed, not exercised.
  **Correction 2026-12-12 — the "60 % of attempts fail" reading was wrong.** With
  eight days of `photo-pick` (12-04 → 12-11): **37 people asked for a file, 25 got
  a photo, 1 failed, 11 cancelled the picker** → completion **68 %**, real failure
  **3 %**. The earlier 60 % came from comparing `photo` (which has rows from
  before `photo-pick` existed) against a `photo-pick` window that only started on
  12-04. So **do not build a picker fix**: the funnel's constraint is *intent* —
  only 13 % of app visitors (37 of 287) even try with their own photo. The daily
  report now prints `pick -> photo 25/37 = 68 % over 8d (1 fail, 11 cancelled)`
  computed only over days where `photo-pick` existed, so this cannot be misread
  again.
- **B7 — mobile first screen leaves a dead band above the demo (measured
  2026-12-04, not fixed).** At 390×844 the demo (3:2 landscape) is *contained*
  inside a full-bleed stage that is 414×895 at y = −26, so the photo sits at
  y ≈ 280–540 with **≈215 px of empty black above it** and the chrome starting at
  y ≈ 558. The photo therefore owns only ~31 % of the first screen. The staged
  fix already exists for user photos (`updateStageLift()` lifts the contained
  frame by half the bottom chrome) but it is gated on `state.userPhoto`, so the
  demo — the first thing every visitor sees — never gets it. Left unfixed on
  purpose: on a tall phone a 3:2 photo letterboxes no matter what, and the two
  candidate fixes (lift the demo, or stop the stage from being taller than the
  photo) trade one empty band for another. Decide with a screenshot set at
  360/390/430 px and a real device, and treat any change as a visual experiment
  with before/after images, not a "fix".
- **B8 — URL and icon hygiene: shipped 2026-12-05.** The edge log (Cloudflare
  GraphQL, 3 days on the LUT host) showed a steady trickle of avoidable 404s:
  `/favicon.ico` **32**, `/apple-touch-icon.png` **9** + `/apple-touch-icon-precomposed.png`
  **8**, plus trailing-slash variants of real pages (`/faq/`, `/looks/`,
  `/download/`). Two causes: the `<link rel="apple-touch-icon">` pointed at
  `favicon.svg`, which iOS ignores — it then asks for the default PNG paths — and
  the router only knew `.html` → clean redirects and directory indexes, so
  `/faq/` fell through to 404. Fix: `apple-touch-icon.png` (180×180, opaque
  background because iOS composites transparent icons onto black) and
  `favicon-32.png` rasterised from the existing `favicon.svg` with headless
  Chromium, declared in the shared head; `/favicon.ico` → 301 `/favicon.svg`;
  `/apple-touch-icon-precomposed.png` → 301 the PNG; a trailing-slash 404 → 301
  the clean page with the query string kept; both icons moved to the 7-day cache
  tier. Verified in `wrangler dev` and then in production: `/faq/`, `/looks/`,
  `/download/`, `/en/looks/<id>/` all 301 to the clean URL (query preserved),
  `/guides/` still 200 (a real directory), icons 200 `image/png` with
  `max-age=604800`. `/en/` stays 404 deliberately: there is no `/en` page and
  inventing one would be worse than the 404.

## Growth (needs content, not code)

- **C1 — `/download` shipped 2026-11-25** (64 `.cube`, 14.3 MB, MIT, no email;
  GitHub release v1.1.0). Watch `events.download_pack` and `visits.path =
  /download`; if it earns referrers (Reddit/小红书/GitHub), the pack is the link
  magnet — put a per-look gallery on it next.
- **C2 — Per-look pages: first batch of 12 shipped 2026-11-25.** Factory
  `scripts/site/look-page.mjs` (`lookPage(id, copy)` + `LAUNCHED_LOOK_IDS`),
  previews rendered from the real pipeline by `scripts/build-look-previews.mjs`
  (headless Chromium, `public/photos/looks/*.jpg`, 1200×801, committed), copy
  modules under `scripts/site/pages/look-*.mjs` written per look from the actual
  recipe values. Each page: before/after figures, what the look does, three
  concrete subjects, how it differs from its two nearest looks, a `?look=` CTA,
  a single `.cube` download (`/download/cubes/<id>.cube`, now served gzip:
  862 KB → 295 KB) and an honest "original recipe, not film data" block.
  `/looks` and `/download` link the launched looks; sitemap grew to 63 URLs.
  **Catalogue upgrade (same day):** `/looks` now opens with a visual
  "有独立页面的 look" grid — 12 uniform cards using 480×320 thumbnails rendered
  by the same script (`<id>-thumb.jpg`, ~40 KB each, lazy) — before the plain
  text catalogue. A first attempt put the images inside the existing text grid;
  mixing image cards with text-only cards left oversized empty boxes, so the
  visual section is separate. Also corrected the Lightroom Classic copy on the
  look pages and `/download`: LrC cannot open a `.cube` directly, but you can
  package it as a Camera Raw profile (Presets ⋯ → Create Profile → Color Lookup
  Table) and use it from the Profile Browser — that is the accurate route, per
  Adobe documentation and Phlearn's install guide.
  **Batch 2 shipped 2026-12-01 (2 of 6):** `leica-modern` and `kodak-gold-200`
  are live (`/looks/…` + `/en/looks/…`, sitemap lastmod 2026-12-01, previews
  rendered from the real pipeline, IndexNow submitted 71 URLs, seo:validate
  71/71 clean). Decision basis: googlebot had reached 13/13 of the batch-1 look
  pages against the Monday criterion of 5+ distinct pages, so indexation was no
  longer the bottleneck. Copy is written from measurements rather than from the
  recipe's intent — each shipped `.cube` was profiled on a grey ramp and a hue
  ring before writing: `kodak-gold-200` puts a 128 grey at (139,130,112) with
  b* +11 and holds the white point near 218; `leica-modern` is the flat, neutral
  half of the measured Leica pair (contrast slope 0.93, 128 grey → 168, greens
  pulled ×0.82). The factory now takes a per-page `updated` date so new batches
  carry an honest sitemap lastmod.
  **Batch 2 continued 2026-12-02 (4 of 6):** `kodak-portra-160` and
  `fuji-pro400h` are live (sitemap lastmod 2026-12-02, IndexNow 75 URLs,
  seo:validate 75/75 clean). Same measured-copy method: Portra 160 is the
  near-cast-free one — greys stay neutral (128 grey → (129,125,124), b* +1.0)
  while the 0.18 S-curve pushes mid-tone *chroma* about 1.4–1.6×, so it reads
  clean but solid, not soft; Pro 400H is defined by its split (128 grey a* −2.6
  mint shadows, a faint pink highlight tone, slope 1.04, white point 224). Both
  are gentle on a bright scene, which is why their before/after previews look
  subtler than the Kodak Gold one — that is the look, not a render failure.
  First crawl signal for the 12-01 pair arrived within hours: gptbot fetched all
  four URLs (via the `workers.dev` mirror), yandexbot one.
  **Batch 2 complete 2026-12-03 (6 of 6):** `fuji-provia-100f` and
  `hasselblad-portrait` are live — sitemap 79 URLs, IndexNow 79, seo:validate
  79/79 clean. Provia is the accurate, slightly cool one (32 grey b* −2.4,
  slope 1.10, measured chroma ×1.6–1.8, white point 224); Hasselblad Portrait is
  compressed contrast (slope 0.94) + warm mid-tones (128 grey b* +5.0) + a low
  shoulder (white point 212) with vibrance and skin protection, so whites go
  cream on purpose. The 12-02 pair was crawled within ~2 h by yandexbot and by
  gptbot/other-bot the same day; googlebot still lags, which matches the
  long-standing googlebot budget on new URLs.
  **Batch 3 decided 2026-12-07 (cluster depth, not a new brand):** Google now has
  32 of the 38 look URLs, so the cadence gate is met — but the traffic says brand
  clusters are what earn visits (14-day pv on the top look pages: Kodak Portra 400
  79, Ricoh Positive 51, Leica Classic 50, Hasselblad Natural 32), so the next
  four pages deepen the clusters that are already working instead of opening a
  fifth brand: `ricoh-negative`, `ricoh-teal`, `leica-ccd`,
  `hasselblad-landscape`. Two per day from 12-08, measured copy as always. Baidu
  remains a separate problem: 1 of 38 look URLs crawled in two weeks while China
  is the #1 country — IndexNow does not reach Baidu at all, so that needs a manual
  百度搜索资源平台 submission (owner account).
  **Batch 3 shipped 2026-12-08 (2 of 4):** `ricoh-negative` and `ricoh-teal` are
  live (sitemap 83 URLs, IndexNow 83, seo:validate 83/83). Measured copy again:
  Ricoh Negative is the warm, lifted-black one (128 grey → (136,128,119), b* +5.8,
  black point 1, white 224, slope 1.07) — gentler in the warmth than Gold 200
  (b* +11) and deliberately not the sharp, magenta-shadow Positive; Ricoh Teal is
  the cool-shadow night one (32 grey b* −4.1, mid −2.5, highlights back to −0.3,
  slope 1.11, blue chroma ×1.72) and stays far more restrained than Cinema Teal.
  Remaining: `leica-ccd`, `hasselblad-landscape` on 12-09.
  **Batch 3 complete 2026-12-09 (4 of 4):** `leica-ccd` and
  `hasselblad-landscape` are live — sitemap **87 URLs**, IndexNow 87,
  seo:validate 87/87, 22 look pages in two languages. Measured copy again: Leica
  CCD is the period-digital one (32 grey → (35,16,36), a* +14.1 / b* −10.0 — the
  darks go magenta-purple, skin hue −13.8°, slope 1.04, white 225) and is
  deliberately the opposite of Leica Modern's no-cast render; Hasselblad
  Landscape is the cool-ramp one (32 grey b* −9.1, 128 grey −7.7, highlights back
  to −2.5, blue chroma ×2.0, slope 1.06, white 219).
  **Batch 4 decided 2026-12-14 (one deep page, not four thin ones):** the data
  changed the priority — half of all pageviews are mobile, CN is the top country,
  `/download` (zh) is the busiest page, and **every install guide we have assumes
  a desktop app** (Resolve / Premiere / Photoshop / Lightroom Classic). There is
  nothing explaining what a phone can do with a `.cube`. So batch 4 is
  `guides/lut-on-phone` (zh + en) — written only from checked current app
  documentation, and dropped rather than padded if the facts cannot be pinned
  down — plus two look pages in the clusters that already earn visits
  (`ricoh-hi-bw`, `fuji-astia-100f`). Google has slipped to 29 of 44 look URLs
  (bingbot 42, yandexbot 45), so no big content push until that recovers.
  **`guides/lut-on-phone` shipped 2026-12-15 (the deep half of batch 4).** zh +
  en, sitemap 89 URLs, IndexNow 89, deploy 45402f0e. Content is the opposite of
  guesswork: every "yes you can" and "no you cannot" was checked against the app's
  own docs or its official release notes on 2026-12-15, sources linked at the
  bottom of the page, and anything unconfirmed is written as *unverified*.
  Findings worth remembering: **Snapseed 4.2+ (Nov 2026) imports `.cube`
  directly** through Manage Looks in the gallery menu — that is the free,
  no-account phone route for photos; **Lightroom mobile cannot read `.cube`**
  (profiles/presets only, so a desktop Camera Raw wrapper is required);
  **CapCut mobile cannot import custom LUTs at all** (desktop only); phone *video*
  editors (LumaFusion, VN, Resolve for iPad) are the permissive ones. The page
  also states plainly that the site's own editor runs in the phone browser, which
  is the zero-install route and keeps the privacy promise.
  **Batch 4 complete 2026-12-17 (2 look pages):** `ricoh-hi-bw` and
  `fuji-astia-100f` are live — sitemap **95 URLs**, IndexNow 95, seo:validate
  95/95, 24 look pages in two languages. Both were written from measurements:
  Ricoh Hi-BW is a pure luminance map with a 0.34 S-curve and a −0.018 lift —
  64 grey → 45, 191 → 194, slope **1.20**, white 223, no colour at all; Astia
  measures contrast **1.00** (its "low contrast" tag is intent, not fact), with a
  faint magenta (128 grey a* +0.9), slope flat, chroma ×1.4, white 224. The page
  copy says so explicitly, including the tag mismatch.
  **New dev tool:** `scripts/profile-cube.mjs` now lives in the repo (it kept
  being lost with `/tmp`): `node scripts/profile-cube.mjs <file.cube>` prints the
  grey ramp, contrast slope and per-hue chroma/hue shift used by every look page.
  It is the measuring stick — run it before writing any look copy.
- **C3 — `/en/get-luts`: shipped 2026-11-25.** The hand-written zh-only
  `public/get-luts.html` was ported to `scripts/site/pages/get-luts.mjs`, so both
  languages are generated with hreflang pairs, JSON-LD, sitemap entries and the
  standard nav. Content rewritten: vendor sources table (verified 2026-11-25 —
  Nikon's old support link was dead and now points at the N-Log LUT v2.00
  download page), the three-step import, the log-input explanation and the
  redistribution limits, plus four FAQs. `/en/download` and `/en/looks` now link
  the English mirror. Live: `/get-luts` and `/en/get-luts` (39 sitemap URLs
  submitted to IndexNow).
- **C4 — Distribution, in order of expected value:** one honest Show HN, one
  r/postprocessing before/after (never r/photography — Rule 1 bans promotion),
  Product Hunt with 4–5 real stills, V2EX /go/create, 少数派 社区作品. One good
  artifact + five honest communities beats fifty directories. Read the
  distribution table in the research doc for the exact rules before posting.

- **C5 — `/looks/compared` shipped 2026-11-25.** One page that puts 12 looks on the
  same photo under one neutral development, at 100 % each, with four pairwise
  "easy to mix up" sections (Portra 400/160/Gold, Tri-X/Acros, Velvia/Classic
  Chrome, Cinema Teal/Bleach) and a decision list by subject. It is the strongest
  internal hub for the 12 look pages (linked from `/looks` and from every look
  page) and targets comparison-shaped queries the single-look pages cannot.
  Crawl evidence that motivated it: after IndexNow, each engine had fetched
  exactly **one** look page (`/looks/kodak-portra-400`) — crawl budget, not
  sitemap visibility, is the constraint. Next: watch whether the comparison page
  and the second look page get fetched within a week; if not, add look links
  directly to the app shell footer.

- **C6 — `/guides/install-lut` shipped 2026-11-25.** The evergreen "where does a
  .cube actually go" page: 7 apps (Photoshop, Premiere, Resolve, Final Cut Pro,
  After Effects, Affinity, Lightroom Classic) with exact menu paths and folders,
  the LOG-input-vs-creative distinction that explains most "it looks wrong"
  cases, a four-step workflow (preview in the browser → download → install →
  verify by toggling off), three traps (Resolve's Update Lists, FCP's
  restart-only scan, Lightroom's profile route) and three FAQs. Paths checked
  against Adobe's docs and the Phlearn install guide. Linked from `/download`,
  every look page's install step and `/get-luts`. Sitemap 67 URLs; IndexNow
  submitted. Watch: it should rank for install-shaped queries long before the
  look pages rank for stock names, and it funnels into `/download`.

- **Daily trend log (shipped 2026-11-25):** `node scripts/traffic-report.mjs --append`
  refreshes today's row in `docs/traffic-history.csv` (day, PV, UV, new visitors,
  crawler hits, top path, top referrer, LCP/INP/CLS p75, JS errors). Idempotent
  per day, so a second run replaces the row. The report now also retries a failed
  D1 query once and **refuses to append** when any query failed — a partial row
  ("no crawlers" when the query actually errored) is worse than no row.
- **Reduced motion (shipped 2026-11-25):** the intro used the Web Animations API
  and ignored `prefers-reduced-motion` while the CSS animations already honoured
  it. `playIntro()` now skips the blur/scale zoom entirely under that setting
  (verified with Playwright emulation: 0 animations on `#field`/`#film` and the
  intro marked done immediately, vs 1+1 animations in the default mode).
- **Monitoring accuracy (shipped 2026-11-25):** `bot_hits.status` used to be a
  hard-coded 200, so a crawler walking into a 404 was invisible. The Worker now
  logs the status it actually returned (verified in production: a Googlebot-UA
  request to a missing path records `status 404`), and `scripts/traffic-report.mjs`
  prints a "crawler errors" block listing every bot × path × status ≥ 400. Watch
  that block: a crawler 404 usually means a broken internal link or an outdated
  sitemap entry.

- **P2-2b — Demo photo as a real `<img>` for the first paint: attempted
  2026-11-26, reverted (needs a rework, see below).** The LCP element is still
  the 8 px `#hint` text (confirmed on a 4× CPU / 4 Mbps desktop profile: LCP
  460 ms, 1,818 px²), because the photo only exists after the inline module has
  run and painted a canvas. Adding `<img id="hero">` alone does **not** work:
  - the element was removed at ~505 ms by `loadDemoImage()`, i.e. *before*
    `img.complete` ever became true, so it never painted and never became an LCP
    candidate;
  - it issued a **second** request for `demo.webp`: the preload/imgsrc are
    version-stamped (`?v=853d887c`) while the app's own `fetch()` used the
    un-stamped URL, so the browser could not coalesce them;
  - the intro overlay covers the whole field until ~900 ms, so even a decoded
    hero has no visible window before the canvas paints.
  **Rework requirements:** (1) one network request — fetch via the `<img>`
  element and reuse it (blob URL for the canvas), or make every URL identical
  including `?v=`; (2) remove the hero only after `decode()` + first canvas
  paint; (3) measure both LCP *element* and perceived paint (an `lcpwho`-style
  probe plus a 600 ms screenshot at 1.6 Mbps), and if the metric still reads
  text, accept the audit's P2-2 guidance ("do not optimise against this LCP")
  and target the perceived frame instead of the number.

## Tried and rejected (with numbers — do not retry blindly)

- **Externalising the inline app module into `/js/app.js`: reverted 2026-11-25.**
  The 193 KB `public/index.html` carries ~149 KB of inline app JS, which looked
  like the obvious thing to move into a versioned, cacheable file. Measured on
  the 1.6 Mbps / 200 ms throttled profile, same harness, p50 of 3 runs:

  | variant | first look | FCP | DCL | HTML transfer |
  | --- | --- | --- | --- | --- |
  | inline (current) | **2026 ms** | 536 ms | **1502 ms** | 59 KB gz |
  | external app.js + modulepreload + early LUT hint | 2371 ms | 488 ms | 2300 ms | 13.5 KB gz |

  Transfer drops by 45 KB and FCP improves ~50 ms, but the LUT fetch can no
  longer start until `app.js` has arrived, which pushes the product's core
  moment (first usable look) **~350 ms later** and DCL ~800 ms later. The inline
  module is part of the HTML the browser already has; splitting it serialises
  the pipeline on a slow link. Repeat visits barely benefit either — HTML is
  revalidated with a cheap 304 either way. Keep it inline; if the HTML ever
  grows much larger, revisit by measuring with `scripts/bench-app-load.mjs`
  rather than by intuition.
- **Transparent `::after` expansion for mobile tap targets: rejected.** The hit
  probe showed the rows painted after the button won the hit test, so the extra
  area was not actually tappable (see B3).

## Watch (current as of 2027-01-02)

- **BLOCKED 2027-01-02 — wrangler OAuth is dead; daily data report and deploys
  cannot run until re-login.** Symptom: every `npx wrangler d1 execute … --remote`
  fails with "non-interactive environment: set CLOUDFLARE_API_TOKEN"; the daily
  report then prints `query failed … this report is incomplete` and correctly
  **does not** append a history row. Diagnosis: the stored access token gets
  HTTP 403 `Invalid access token` from the Cloudflare API, and refreshing with the
  stored `refresh_token` at `https://dash.cloudflare.com/oauth2/token`
  (client_id `54d11594-84e4-41aa-b438-e81b8fa78ee7`) returns **400 invalid_grant**
  — the refresh token was last rewritten 2027-01-01 14:35 local by a wrangler
  run in another project (`~/…/x-media/lut2any/looks-shop`) and is now
  unusable. No `CLOUDFLARE_API_TOKEN`, `.dev.vars` or other credential exists
  on this machine. **Owner action:** `cd …/lut-studio && npx wrangler login`
  (or export a `CLOUDFLARE_API_TOKEN` with D1 edit + Workers Scripts + Account
  Analytics read). What still works without it: `node scripts/prod-health.mjs`,
  plain curl, D1-backed **public** stats only, git. What does not: the traffic
  report, SEO/IndexNow D1 jobs, `npm run deploy`.
- **Not re-verifiable today:** 2027-01-01 PV/UV/accounts/downloads — the report
  could not read D1, so the 01-01 row is missing from `traffic-history.csv`
  (next successful run backfills it via `--append`).

- **Monthly maintenance 2027-01-01 (done).** `--prune`: visits/events/vitals/
  bot_hits/leads/subscribers older than 2026-07-05 deleted (nothing that old
  existed); `download_limits` 0 rows. Extended `--prune` to the login-gate
  tables and ran it: **auth_limits 615 → 0, oauth_pending 3 → 0**, oauth_states 0,
  sessions 578 all still valid (expiry is epoch ms, auth tables epoch s). D1
  `info`: **9.31 MB**, 18 tables; row counts visits 13 969, events 13 062,
  bot_hits 14 277, vitals 8 616, users 547, sessions 578, download_counts 870,
  newsletter-style `subscribers` 238, `subscriptions` 3, `oauth_accounts` 70,
  leads 0. Assets: **public/ 127 MB (download/ 80 MB zip+cubes, luts65/ 7.3 MB)**
  — the 65³ overlays added 7.3 MB on 12-30, nothing anomalous. `wrangler tail`
  failed again (ECONNRESET), so 5xx were checked through the Cloudflare GraphQL
  analytics API with the wrangler OAuth token: last 24 h **9 609 requests,
  0 errors** (8 877 subrequests). `prod-health` all green, GPTBot 403.
  Backlog: refreshed the stale A1 entry (the workers.dev mirror description was
  obsolete). See `docs/research/monthly-2027-01.md`.
- **Run `node scripts/prod-health.mjs` after every deploy (added 2026-12-29).**
  One command checks the pages, `/login`, `/api/stats`, the anonymous download
  gate (302) and — the point of it — the **download assets via HEAD**
  (`/download/lut-archive-64-luts.zip` and a cube must be 200). HEAD is not
  gated, so it answers 200/404 for the real asset even though an anonymous GET
  only ever shows the 302 to `/login`; the 12-23/24 outage would have been caught
  by this in one second. It also prints the GPTBot → `/llms.txt` status (403
  today, informational). Exit code is non-zero on failure, so it can gate a
  deploy script. Not wired into `predeploy` (the deploy may be the thing you are
  checking); run it right after.
- **Weekly 2026-12-28:** week 12-22 → 12-28 = **3 062 PV / 773 UV** (−22 % PV,
  −18 % UV vs 3 924 / 948, which contained the gate launch). First full week
  behind the login gate: **231 accounts**, 1 204 downloads — 607 of them from one
  account on 12-25, so **597 real**. Event funnel 7d: `download_click` 246 →
  `account_register` 200 (81 %) → `pack_downloaded` 171 → `look_downloaded` 84.
  Sources: direct 2 283, **google.com 439**, cn.bing.com 233, github.com 29.
  Crawl: perplexitybot 168 paths (new), bingbot 116, googlebot 108, **gptbot 7**
  (down from 164 — workers_dev off + robots Allow, so only the Cloudflare gate
  hits it). Full report `docs/research/weekly-2026-12-28.md`. WIP: a LUT
  retuning is in the working tree (uncommitted, not deployed at review time) —
  check before the next deploy.
- **One account downloaded the pack 607 times in a minute (2026-12-25) — the
  download limit is gone and the daily total is now meaningless without a
  concentration check.** Account `3286585391@qq.com` was created 08:24 and made
  607 successful zip downloads at 08:27 (plus 5 singles); that is 607 of the day's
  622 and 69 % of `/api/stats` pack clicks (874). The per-IP/per-file limit was
  removed by the owner ("no per-file limit", worker line 1280), so this is not a
  bug; it may be a download manager, a loop test, or a scraper. **The daily report
  now prints `top account N of M downloads (X%)`** whenever one account takes
  ≥ 25 % of a day (12-24 28 %, 12-23 33 %, 12-25 98 %). It does not auto-block —
  the owner should decide whether to reinstate a per-account cap (say 5/day for
  the zip) or at least stop counting repeat downloads in the public counter.
  Bandwidth note: 607 × 14.2 MB ≈ 8.4 GB in one minute.
- **P0 2026-12-24: production downloads were 404 for ~1 day (fixed).** Between the
  other sessions' deploys on 12-23 (after 01:45Z) and my redeploy at 12-24 01:50Z,
  the deployed asset set had **no `public/download/*`** — a logged-in visitor got
  `404` on the zip and on every `.cube` (unauthenticated requests still 302 to
  `/login`, so the normal gate hides this; the edge 404 counter is what exposed
  it: ~125 `404 /download/lut-archive-64-luts.zip` hits on 12-23). Cause is a
  deploy that did not rebuild the generated download assets (`public/download/`
  is gitignored, and the local copy had cubes but no zip). **Fix: `npm run
  deploy` from a checkout where `npm run build:zip && npm run build:cubes` has
  run; verify with a logged-in GET, not just the 302.** A deploy done elsewhere
  (other clone / bare `wrangler deploy`) can silently drop the downloads again —
  whenever a deploy happens outside the daily run, re-test one authed download.
  Also note: `wrangler.jsonc` now sets `workers_dev: false` and the robots block
  for Anthropic crawlers — the old `workers.dev` mirror route for GPTBot is gone,
  so A1 is now a total block rather than a redirect to a mirror.
- **Weekly 2026-12-21:** week 12-15 → 12-21 = **3 562 PV / 872 UV** (+64 % PV,
  +7 % UV vs 2 175 / 815). Best day 12-20: 964 PV / 153 UV — PV inflated by the
  new `/login` flow (176 pv / 53 uv that day), so read UV as the growth number.
  The login gate's first two days: **61 accounts, 173 successful downloads by 107
  visitors** (12-20: 48 accounts, 125 downloads by 66 people; 12-21 partial: 13,
  9 by 5). Event funnel 7d: `download_pack` 334 people clicked → `account_register`
  40 → `pack_downloaded` 57 → `look_downloaded` 53 → `account_login` 4 — i.e. ~12 %
  of pack clicks became an account. Sources: direct 2 786, cn.bing 441, google
  192, bing 51, chatgpt 37, **github 23** (up from 9, likely the LICENSE/README
  noise), l.meta.ai 6. Crawl: gptbot 164 distinct paths, yandex 136, **bingbot
  112**, **googlebot 107** (the whole site, now 175 sitemap URLs, is crawled at a steady
  rate; seo:audit 175/175 clean). CWV 7d, 3 634 samples: LCP p75 1.3 s (mobile 1.2), INP 56, CLS 0.
  Full report: `docs/research/weekly-2026-12-21.md`. Next week's watch: do pack
  clicks → account stay ~12 % or collapse; does the `/lightroom` preset work in
  real Lightroom; does the support prompt (313 seen events/week) cost downloads.
- **Business model pivot 2026-12-19/20 (owner's commits on `main`).** Downloads
  are now **login-gated** (email or OAuth): `/download/cubes/*` and the zip answer
  `302 → /login?next=…`; `/login` and `/en/login` exist; account downloads are
  recorded (tables `users`, `sessions`, `subscriptions`). The pack is advertised
  as "limited-time free", the `.cube` sources were removed from the repo, the
  LICENSE changed and the open-source claims were dropped (`5247ac1`); then copy
  was audited and download counting moved server-side (`4cc5213`, `e777e22`,
  `06a1182`, `f97…`), and `f04ecde` added the login requirement. Consequences for
  the daily data: `download_pack` / `look_download` events will now measure
  *clicks before login*; the real conversion is login → download, which lives in
  the account tables, not in `events`; the old "never gate the pack" guardrail is
  void. Also: `fde1e6f` added a TikTok developer verification file. Local git
  remote `archive` points at a separate history-archive repo — `main` now tracks
  `origin/main` again (it had been pointed at `archive/main`). Watch the login
  funnel this week: if signups outpace downloads, the gate is fine; if downloads
  collapse, the gate is the cause and the owner should know.
- **Big drop from the parallel session, committed 2026-12-18 (was live before
  that).** All **64 look pages** exist now (sitemap 133 URLs); new `/lightroom`
  page: Lightroom cannot read `.cube`, so it offers a free sample of
  *leica-classic* as a DNG (mobile: import the DNG, open it, Create Preset with
  Profile ticked) and as an XMP profile (desktop), with the full 64-pack promised
  only after testing — **only leica-classic has profiles today**, so a 404 on
  `/download/lightroom/<other>.xmp` is expected, not a broken link. (2026-12-19
  the approach changed: the sample is now `leica-classic-preset.xmp`, a standard
  *preset* carrying an embedded 32³ table instead of DNG/profile; the page says
  the whole Lightroom pack is dropped if the preset does nothing on a normal
  photo. `/download/lightroom/` is exempt from the per-IP download limit, which
  mobile retry behaviour would otherwise trip; those files are small so that is
  intended.) Also new:
  `POST /api/subscribe` (email or WeChat → `subscribers`, unique index; verified
  `{"ok":true}`, idempotent), `GET /api/stats` (aggregate download counts shown on
  the download/catalogue pages), and **download rate limiting** — one download per
  link per IP per 10 minutes, stored as `SHA-256(salt|IP|path)` in
  `download_limits` (fail-open, `429` with `no-store` + `retry-after`, so it is
  never edge-cached; expired rows pruned by `--prune`). **Do not read a 429 on a
  `.cube` as an outage**: from one IP, fetching the same path twice in ten minutes
  is supposed to return 429. New events `look_download`, `lightroom_sample`,
  `lightroom_dng_sample`; the daily report has a `subscribers` section — same rule
  as leads: report counts, never the contacts. Privacy page updated for all of it.
  Note there are now **133 sitemap URLs** and 88 page modules; a full
  `seo:validate` run takes ~15 minutes on this machine.
- **Services + support prompt went live 2026-12-15 (owner's work, committed
  2026-12-16).** `/services` + `/en/services` carry a lead form
  (`POST /api/lead` → D1 `leads`, honeypot, same-origin, 8 KB cap), every page's
  footer opens a "支持作者 / Support" dialog with WeChat/Alipay QR images
  (`public/support/`), and GitHub Sponsors / Ko-fi / PayPal are empty slots that
  are skipped at build time until they have a link. New events:
  `support_prompt_seen`, `support_click`, `support_dismiss`, `service_click`,
  `lead_submit`; the daily report now prints a "service leads" section.
  **Privacy note for whoever reads the report:** the leads section prints the
  visitor's name, contact and message verbatim — when quoting the report into a
  chat or the ledger, report the *count* only, never the contact details. The
  privacy page was updated with the leads section (180-day retention) and the
  support dialog's 7-day `lut.supportAt` throttle. The feature is verified
  end-to-end (test lead inserted then deleted); discount any support numbers on
  the first days: the prompt is new and visitors may be clicking it once out of
  curiosity.
- **First external visitors.** 2026-11-26 had 3 visitors (was 1): two new ones
  from the US and PL, both desktop, both direct/no referrer, both stopped after
  `ready` + `looks` and never opened a photo. One reported LCP 16.8 s (TTFB was
  187 ms), which is more likely a background tab than a site problem — the same
  profile loads locally at LCP ~460 ms. n=2: do not optimise against this yet;
  watch whether the next visitors interact.
- **Crawler errors (2026-11-30):** `script /actuator/heapdump` (a vulnerability
  scanner) and `/api*` scans are noise, not links. New: `/license` and
  `/en/license` were probed by a crawler that read the `opensource.org/license/mit`
  URL out of the JSON-LD; nothing on the site links to a licence page, so this is
  **not** a broken link — a real `/license` page (MIT terms, what is and is not
  redistributed) would be a reasonable small content item later.
- **Monthly maintenance (2026-12-01).** `--prune` ran with nothing to delete
  (oldest row is 2026-11-25, retention 180 d). D1 total: 828 visits, 726 events,
  758 vitals, 735 bot_hits. `npx wrangler tail` cannot connect from this Mac
  (`AggregateError [ETIMEDOUT]` on the tail websocket, the same DNS-path trouble
  as the GitHub pushes), so the monthly 5xx check was done over the Cloudflare
  GraphQL API instead: 34 h of LUT traffic had **0 × 5xx** (615 × 200, 460 × 204
  beacon, 296 × 404 scans, 5 × 499 client aborts, 6 × 403 = A1 AI-crawler blocks).
- **This Mac's egress is unreliable, so prod probes need `-4` and patience
  (2026-12-05).** Direct HTTPS from here to `lut.openanthropic.com` took
  **1.6–3.5 s TTFB and up to 25 s total** for a 12 KB file, and some requests
  returned `000` (curl could not connect at all) while `www.cloudflare.com`
  answered in 0.4 s; IPv4 (`curl -4`) works, IPv6 path appears to hang. Real
  users are fine — `vitals.ttfb` p75 is 564 ms — so this is the machine, not the
  site. Daily checks must use `curl -4 -m 30` and treat a lone `000` as a probe
  failure, not an outage; re-run before alarming.
- **The headless browser churn is fixed (2026-12-13).** This machine's
  `~/Library/Caches/ms-playwright` gets rotated without warning: build 1254
  vanished, then 1208 appeared, then Playwright's own resolver started asking for
  a headless shell 1259 that was never installed. Two changes make the workflow
  survive that: `playwright-core` is now a **devDependency** (so `/tmp` getting
  cleaned no longer breaks the daily run — 12-13 was the third time), and
  `scripts/lib/browser.mjs` resolves a browser by scanning the cache
  (`PLAYWRIGHT_CHROMIUM` → newest cached full Chromium → newest cached
  `chrome-headless-shell` → `''`, which lets Playwright print its own
  "run `npx playwright install`" hint). `build-look-previews.mjs` and
  `bench-app-load.mjs` both use it. Verified: a full re-render of `ricoh-teal`
  with the older cached Chromium 1208 produced an image within **1 code value per
  channel** of the committed one (4×4 downsample), i.e. the WebGL pipeline works
  on the fallback build — the committed images were then restored so the diff
  stayed clean.
- **`js-error` is mostly Cloudflare's beacon, and it now names the host
  (2026-12-14).** 60 of 65 error people last week came from
  `static.cloudflareinsights.com` (injected by Cloudflare, not our bundle) and 5
  from opaque `Script error.`; nothing from our own code. The meta used to store
  only the **last 48 characters** of the asset URL, so our own image looked like
  `hropic.com/photos/...` — nonsense that reads like a third-party request. Now it
  stores `host + pathname` (no query, 96 chars), verified in production. Do not
  read a high js-error share as a site bug before checking that split.
- **The Cloudflare dashboard is a request count, not a visitor count
  (2026-11-30).** The zone serves several hostnames and only ~22% of today's
  requests were LUT (`openanthropic.com` 71%, `dsh.` 5%, `gleit.`/`comfyui.`
  rest); most of the main-site traffic is MCP-directory probes
  (`SentinelOracle`, `mcpbeat`, `HostedMCPBot`, `INITE-Atlas`, `rokmcp-collector`
  …) hitting `/mcp`, not people. On the LUT host the single largest client today
  was our own `LutArchiveSeoMonitor` (271 requests) — that is
  `seo:audit`/`seo:validate` walking the sitemap, and it is why the request
  chart spikes every morning at ~09:40–10:15. Measured window 09:25–09:50 on
  2026-11-30: 267 requests, 176 of them our audit, ~17 a browser, and **1** real
  visitor in `visits` (Google → `/en/looks/hasselblad-natural`). The worker now
  logs that UA as `self-monitor` in `bot_hits`, so the daily report can name it;
  it is reported separately and never counted as a crawler. Visitor numbers come
  from `scripts/traffic-report.mjs` only. If a clean edge chart is ever wanted,
  point the daily audit at the `workers.dev` mirror instead of the custom domain.


## Traffic, 2026-11-25 → 29 (per-day, after fixing the history row)

`docs/traffic-history.csv` used to write window totals into a per-day row, which
made the trend look like a fake 10x jump (469 "PV" was a 14-day window total).
Fixed on 2026-11-29: the row now contains the most recent COMPLETE day, with
per-day queries for PV/UV/new visitors, crawler hits, top path, top referrer,
vitals p75 and JS errors. Corrected rows:

| day | PV | UV | new | crawlers | top path | top referrer | LCP p75 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11-25 | 37 | 1 | 1 | 146 | `/` | — | 764 ms |
| 11-26 | 27 | 10 | 10 | 55 | `/en/looks/leica-classic` | google.com | 644 ms |
| 11-27 | 95 | 46 | 46 | 81 | `/en/download` | google.com | 912 ms |
| 11-28 | 233 | 75 | 73 | 162 | `/en/download` | google.com | 960 ms |
| 11-29 | 182 | 63 | 58 | 135 | `/en/download` | google.com | 1028 ms |
| 11-30 | **215** | **90** | 85 | 96 | `/en/download` | google.com | 880 ms |
| 12-01 | 141 | 49 | 44 | 268 | `/en/download` | google.com | 688 ms |
| 12-02 | 184 | 73 | 71 | 306 | `/en/download` | google.com | 740 ms |
| 12-03 | 110 | 57 | 54 | — | `/en/download` | google.com | — |
| 12-04 | 139 | 76 | 70 | 161 | `/en/download` | google.com | 1252 ms |
| 12-05 | 181 | **99** | 93 | 171 | `/en/download` | **cn.bing.com** | 1158 ms |
| 12-06 | **324** | 96 | 94 | 146 | `/en/download` | **cn.bing.com** | 844 ms |
| 12-07 | 208 | 95 | 88 | 307 | `/download` | cn.bing.com | 1336 ms |
| 12-08 | **369** | **152** | 142 | 301 | `/download` | cn.bing.com | 1317 ms |
| 12-09 | 256 | 106 | 94 | 354 | `/download` | cn.bing.com | 1456 ms |
| 12-10 | 243 | **110** | 101 | 246 | `/en/download` | cn.bing.com | 1304 ms |
| 12-11 | 246 | 106 | 92 | 239 | `/download` | cn.bing.com | 1348 ms |
| 12-12 | 347 | 114 | 107 | 178 | `/download` | cn.bing.com | 1212 ms |
| 12-13 | **461** | **156** | 150 | 192 | `/download` | cn.bing.com | 1044 ms |

The level held and then rose again: 12-07 → 12-13 ran 208, 369, 256, 243, 246,
347, **461** PV a day (7-day average 228). The platform moved from ~130 to
~240–460 PV/day, driven by unique visitors (95 → 152 → 110 → 106 → 114 → 156).
**`/download` (zh) is now the busiest page on the site**, ahead of `/en/download`.

11-30 was the first record on unique visitors (90 vs a previous best of 75);
12-05 beat it with **99 UV**, 12-06 set the pageview record (**324 PV**), and
12-08 broke both again (**369 PV / 152 UV**, new visitors 142). The referrer
column changed hands on 12-04 → 12-08: **cn.bing.com is the top named referrer**
(134 over 14 d vs google.com 111), which is why Bing's crawler (106 hits) and
Baidu's (17) matter as much as Google's. `/download` became the top path on
12-07 → 12-09 — the zh download page is picking up the Chinese audience.

**The 12-08 → 12-09 traffic is mostly direct and Chinese, and it did not
disappear**: 12-08 had 284/369 pv and 105/152 uv with no referrer (CN desktop
48 uv + CN mobile 31 uv, 97 single-page visitors); 12-09 still had 58 uv direct
and 52 uv from CN. That shape is a link shared inside a Chinese app
(WeChat/QQ strip the referrer), not search. We cannot name the source from our
side — what we can do is watch whether it holds for a week; if it does, it is a
channel that deserves a page of its own.

The week of 12-01 → 12-07: **1 133 PV / 455 UV** (162 pv and 65 uv per day, up
+23 % pv/+43 % uv per day on the previous week). Full write-up with the funnel,
crawl coverage and next week's plan: `docs/research/weekly-2026-12-07.md`.

So the growth is real and it is coming from the new content: `/en/download` is
the top landing page, `/en/looks/*` pages are being found, and **google.com is
the top non-empty referrer on five days in a row** (the first organic search
visitors this project has had). `chatgpt.com` appeared once — first AI referrer.
`direct/none` still dominates individual pageviews (referrer stripped by apps),
so treat per-referrer numbers as a floor, not the full story.

Milestone update: "first organic search visitor" — **reached** (2026-11-26).
Next 30-day goals: weekly UV ≥ 100 (already 75 in a day), `/en/download` stays
top-3 landing page, and at least one non-brand, non-Google referrer with ≥5
visits (to distinguish "shared somewhere" from "search").

Goal check 2026-12-06: **record day on 12-05 — 181 PV / 99 UV** (previous best
90), 7-day avg 136 (+33 %). `cn.bing.com` is now the second referrer at **34**
(was 15), `chatgpt.com` reached **10**, `baiduspider` went from 4 to 17 hits, and
Bing's crawler is at 86 hits. The "non-Google referrer ≥5" goal is **met**
(cn.bing.com), and weekly UV ≥ 100 has been met for days. Remaining: `/en/download`
top-3 landing (already 1st) and turning the LUT-pack downloads into something
measurable beyond the click.

## Guardrails

- Never claim Lightroom equivalence, never fabricate numbers, never add
  `aggregateRating` without real ratings.
- **The product changed on 2026-12-19/20 (owner's decision): .cube downloads now
  require a free email/OAuth login, the pack is "limited-time free", the `.cube`
  sources were removed from the repo and the open-source/MIT claims were dropped
  (LICENSE changed).** So the old rule "never gate the pack behind email" and the
  "no accounts" line in earlier docs are dead — do not restore them. README now
  says: the editor needs no account, the .cube downloads use a free email login.
  The privacy page was updated for the accounts; the first-party analytics promise
  (no cookies, no photo data) still holds for the editor itself.
- **Never type a count that a list produces.** `/looks/compared` said "12 款"
  in its title, h1, lede, FAQ and JSON-LD for two days while rendering 18 cards,
  because the grid came from `LAUNCHED_LOOK_IDS` and the number was hard-coded
  (fixed 2026-12-06: every count is now `${LAUNCHED_LOOK_IDS.length}` /
  `${LOOKS.length}`). Same rule for "all 64 looks" links and any per-batch number.
- Keep the privacy promise: first-party, cookieless, no photo data; see README
  "Traffic measurement" and the privacy page.
- Data unchanged is a valid outcome: report the trend, do not invent a change.
