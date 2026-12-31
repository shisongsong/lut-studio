# LUT Archive

A darkroom-style photo editor that runs entirely in your browser: open a RAW,
develop it with a Lightroom-style panel (white balance, tone, presence,
histogram), then stack one of 64 generated looks on top. Fit-to-frame preview
with pinch/wheel zoom and drag-to-pan at full resolution, tap-for-clean-view,
long-press before/after compare, dual-LUT stacking, `.cube` import and
full-resolution JPEG export — no photo uploads and no server-side rendering (the editor needs no account; the .cube downloads use a free email login).

**Live demo:** <https://lut.openanthropic.com>

| Desktop | Mobile |
| --- | --- |
| ![Desktop](docs/screens/home-desktop.jpg) | ![Mobile](docs/screens/home-mobile.jpg) |

Dual-LUT stacking:

![Dual LUT](docs/screens/dual.jpg)

Develop panel — a RAW opens neutral, no LUT in the way:

![Develop](docs/screens/develop-desktop.jpg)

Inspect at 250% — zoom and pan sample the full-resolution frame, not a scaled
screenshot:

![Zoom](docs/screens/zoom.jpg)

## Features

- **64 original LUT looks** — cinema, film, B&W, Leica, Hasselblad, Kodak,
  Fujifilm, Ricoh, Lumix and more, all generated from the recipes in
  `scripts/looks.mjs` and bundled as one delta-coded 33³ pack (about 1.45 MB gzipped). `film-classic` is ported from FilmLab (`scripts/filmlab-lut.mjs`: smoothColor → cubic B-spline 65³ → deepPrint) and also ships as a ~0.19 MB 65³ override.
  The complete 64-look `.cube` pack is free for a limited time but requires a
  free email account; `.cube` files are generated at deploy time and never
  committed to the repository.
- **Inspect at pixel level** — pinch, wheel or double-click to zoom (up to 1600%)
  and drag to pan. The zoom is a rectangle of the full-resolution texture passed
  to the shader, so a zoomed preview shows real sensor pixels rather than an
  upscaled screenshot, and the split line stays aligned while you pan. The
  `100%` badge (or `0`) resets; `+`/`-` step the zoom.
- **Waiting states that explain themselves** — the intro holds a short caption
  while the app boots; a blurred inline placeholder shimmers until the demo frame
  arrives; filmstrip chips show animated skeletons until the LUT pack is unpacked;
  a progress pill (percentage, ETA, and a “slow network” note) tracks the
  background downloads; opening a photo, developing a RAW and exporting all show
  a stage overlay with named steps and a live clock instead of a frozen screen.
- **Before/after without a divider** — the photo is shown full-bleed and graded,
  with no line or handle across it; long-press anywhere to see the original,
  release to restore.
- **Dual LUT stacking** — apply two looks at once with independent strength
  rails. Useful for a base grade plus a subtle skin-tone or highlight tweak.
- **Fit-to-frame viewer** — a photo opens showing the whole frame instead of
  being cropped to fill the window; wheel/pinch zoom and drag-to-pan cover
  inspection, so the old Fit/Fill toggle is gone. On a phone a letterboxed
  landscape frame is lifted into the area above the bottom chrome instead of
  sitting low behind it. Drag-and-drop upload, EXIF orientation handled,
  full-resolution rendering.
- **Export** — 50 / 75 / 100% of the source long edge, full resolution even past
  the GPU texture limit (rendered in tiles and stitched). Lossless PNG is the
  default; JPG is optional at quality 0.90 / 0.95 / 1.0. The photo-paper border
  keeps its paper texture and gloss off the printed photo pixels, so a bordered
  PNG is pixel-identical to the plain export inside the image.
- **Categories and named thumbnails** — filter the strip by 电影 / 胶片 / 黑白 /
  冷暖 / 风格 / 复古 / 空气感 / 徕卡 / 哈苏, every thumbnail carries its look name.
- **Import your own LUTs** — drop any `.cube` into the app: 3D LUTs
  (`LUT_3D_SIZE` 2–128) and 1D LUTs both work, UTF-8 BOMs are tolerated, and a 1D
  curve is baked onto a 3D grid so the renderer only deals with one texture type.
  Files are parsed locally, stored in IndexedDB and appear under “我的 LUT / My
  LUTs”. Nothing is uploaded, and a file that cannot be parsed says why.
- **Input curve follows the LUT, not the photo** — `sRGB / F-Log / F-Log2 / V-Log`.
  Vendor LUTs are authored for log input; feeding them a normal photo blows out the
  sky and crushes the shadows. Each imported LUT is tagged with the curve its name
  declares (`F-Log`/`F-Log2`/`V-Log`/VariCam/S1H) and the renderer re-encodes the
  photo with the published transfer function before that LUT runs. Selecting a
  built-in look drops back to sRGB by itself, so a stale curve can no longer leave
  the photo washed out. The toolbar button opens a sheet that explains the four
  options and why a log curve without a LOG LUT is grey by design; the log options
  only unlock once a LOG LUT is in the stack (manual override is still there for
  vendor files whose name does not say which curve they want). Gamut is still
  treated as sRGB, so vendor LUTs are close but not byte-exact.
- **RAW uploads are really developed** — NEF/CR2/CR3/ARW/DNG/RAF… go through
  [flashraw](https://github.com/ybouane/flashraw) compiled to WebAssembly (vendored
  under `public/vendor/flashraw`, ~3.5 MB for the SIMD/threads build, fetched only
  when a RAW is actually opened). Unpacking, AHD demosaicing, camera white balance
  and the camera colour matrix run in a Web Worker on your machine, developing
  **directly to scene-linear half floats** (`linear-rgb-f16`) so highlight headroom
  survives without a second JS pass through an 8/16-bit sRGB curve. The worker
  runs the single-threaded SIMD WASM decoder (the threaded build is kept off
  until its worker startup has a bounded probe and a guaranteed SIMD retry —
  enabling it unconditionally made first opens on slow links wait past the
  timeout and fall back to the embedded JPEG). That headroom is what makes the Highlights slider behave like a raw processor instead
  of a JPEG editor: the shader compresses real above-white sensor data back into
  visible gradation instead of clipping it. The worker applies EXIF orientation and
  builds the GPU preview (2560 px long edge on desktop, 1920 px on phones), the adaptive-tone guide and the auto
  exposure from the linear frame; the full-resolution frame stays in memory so a
  100% export is rendered from real sensor data, tile by tile. The buffer is
  transferred (not copied), the embedded camera JPEG's statistics are computed in
  the worker in a follow-up message, and jobs are serialised in the worker queue so
  a future batch cannot overlap large decode buffers. A 26 MP Nikon Z50 II NEF
  becomes a 3712×5568 linear frame in ~0.8 s on a recent laptop. This includes
  Nikon's **HE/HE\*** (TicoRAW) compression, which most open-source RAW tools
  still cannot read. If a file cannot be unpacked, the worker hands back the
  embedded camera JPEG bytes (parsed by flashraw, with orientation applied) so the
  app can fall back without scanning the entire file on the main thread; the
  truncation guard is limited to the wide 6000 px+ frames that the current decoder
  still returns partially zeroed, so a normal night frame with a black bottom is
  not falsely rejected.
  RAW files also get an automatic exposure computed in the **scene domain** (the
  95th percentile is placed near sensor white and the midtones are not pushed
  past ~0.39 of white, so a dim interior comes out lit instead of moody: +3–4 EV
  where the old target stopped at +2), applied as a linear exposure so the
  preview and the export always match; the `AUTO` button in the toolbar turns it
  off.
- **Camera look on by default (RAW)** — phones and editors' filmstrips show the
  camera JPEG embedded in the RAW, so a neutral development looks dark and flat
  next to them. On open, the app finds that embedded preview, compares its
  luminance percentiles with the neutral render, fits one monotone 256-entry
  display curve, and matches the camera JPEG's mean chroma and RGB balance for
  saturation and white balance — all applied after the sigmoid, before the
  user's sliders.
  On the reference NEF this lands within ~1 level of the camera JPEG's whole-frame
  mean/p50/p95 (54.9/36/180 vs 54.5/37/180) and within 1 % of its mean chroma
  (0.338 vs 0.341). Two measurement fixes got it there: statistics are read at the
  same effective resolution as the rendered frame (a 160 px preview averaged
  highlight peaks away and left the top end ~20 levels dark), and white balance /
  saturation are fitted by measuring the actually rendered 480 px frame with the
  same denoise the stage uses — the chroma denoise alone accounts for ~15 % of
  apparent saturation, so fitting without it produced visibly flat photos. The
  curve needs no screenshots and no per-camera corpus — the reference is inside
  the file. A `相机风格 /
  Camera look` toggle in the Develop header returns to the neutral development,
  which stays the canonical baseline for the histogram and for the neutral
  Auto Tone branch.
- **Auto Tone solves one placement contract in both development modes** — a
  calibrated percentile heuristic supplies the target placement (fitted against
  Lightroom Mobile on the neutral night frame), then shadows / highlights /
  whites / blacks are solved against the *rendered* histogram: each slider's
  gain is measured by a small probe on the photo itself, corrections are damped
  over three passes, and a hard contract gives back any top-end close that would
  cost more than ~1.5 levels of whole-frame luma. Exposure is not touched:
  the exposure slider is an offset from the as-opened baseline, so Auto cannot
  silently re-expose the frame. Measured in the browser on the three calibration
  RAWs: night mean 54.2 → 57.3, p50 38 → 46; daylight 105.0 → 110.4,
  p50 106 → 114; dim indoor 52.7 → 58.6, p50 25 → 36 — none darker, none gaining
  clipped pixels. Checked by `npm run test:tone` (synthetic monotone response
  for the solver) and by the browser audit described below.
- **Scene-referred display transform (darktable sigmoid)** — the RAW path does
  not invent its own base curve. Tone mapping is darktable's [sigmoid view
  transform](https://docs.darktable.org/usermanual/development/en/module-reference/processing-modules/sigmoid/)
  (jandren, merged for darktable 4.2 in
  [PR #12642](https://github.com/darktable-org/darktable/pull/12642)): a
  generalized log-logistic (Naka-Rushton) curve defined on 0…∞, monotone
  everywhere, anchored so scene-linear 0.1845 maps to display-linear 0.1845
  (sRGB 46.7 %) and converging asymptotically on the white target instead of
  clipping. The parameters are fitted in closed form (`q = 5^-skew`,
  `p = contrast·(1−g)/tempSlope`, then `fog`/`pe` from the black and white
  anchors), which reproduces darktable's own numeric difference fit to 4e-10.
  The black target stays at darktable's default 0.0152 % (0.000152). Shadow
  placement is controlled by exposure and local tone controls, rather than a
  global floor selected to match one night frame.
  Colour handling follows the module's per-channel mode with hue preservation:
  negative channels are desaturated first, the curve runs per channel, then the
  middle channel is re-solved to blend spectral-hue preservation with
  channel-sum (energy) conservation, weighted by where the pixel sits between
  the achromatic axis and the gamut boundary. Middle grey renders at sRGB
  46.7 %, +4 EV of scene headroom at display 0.9347 and +6 EV at 0.9913 — that
  above-white range is exactly the sensor headroom the 16-bit decode kept, so
  highlights roll off instead of ending in a flat white patch. The port is
  checked against the closed-form fit and a reproducible darktable 5.6.2 CLI
  reference: `npm run test:tone:reference` renders a 128×512 linear-light EV ramp
  with an explicit sigmoid XMP sidecar to a 16-bit sRGB PNG, then compares the
  decoded pixels in linear light (observed max error 0.0014772; test limit
  0.0016). This reference test uses an isolated temporary config/cache and does
  not read the user's darktable library or screenshots. `npm run test:tone`
  remains portable and checks the mathematical invariants. No GPL code was
  copied: the maths comes from the published module documentation, the PR and
  the OpenCL kernel's formulas, and the GLSL is an independent implementation.
- **Scene-adaptive tone curve (the Basic panel)** — every slider is anchored to
  *this photo's* measured tonal distribution instead of to numbers fitted on one
  night frame. The RAW worker computes EV percentiles (p0.1 … p99.9, plus
  min/max) from the unblurred scene-EV map it already builds; the JPEG/embedded-
  preview path computes the same percentiles from its guide. `js/tone-curve.js`
  turns those anchors plus the six slider values into two 1024-entry
  log-luminance rows on the CPU:
  - row 0 maps the pixel's own EV — exposure (folded into the anchors), contrast
    as a slope pivoted on the measured median, whites as a range scale above the
    measured p75, blacks as a range scale below the measured p5;
  - row 1 returns a *delta* sampled at the blurred guide EV — shadows as a
    Gaussian band centred on the measured lower quartile (with a black-point lock
    at the measured p1), highlights as a soft slope reduction/expansion above the
    measured p75. A slope change in the log domain is a real HDR compression: it
    keeps ordering and gradation instead of clamping everything above a
    threshold to one white level.
  Neutral (all sliders at 0) is the identity for every scene and exposure, so the
  calibrated base rendering and the camera-look match are untouched by
  construction. The curve is repaired monotone and kept above a minimum local
  slope, so no slider combination can fold it into banded "solarised" tones.
  The old engine failed exactly where this matters: fixed EV bands made
  highlights −100 darken a daylight frame's midtones by ~1.7 stops (it behaved
  like exposure), whites +100 clipped 7 % of the same frame and lifted its
  midtones, shadows +100 raised the black point into grey haze, and blacks −100
  wiped out the middle of the night histogram. Measured in the browser with the
  new curve (four photos: night NEF, daylight NEF, dim indoor NEF, a 45 MP
  fallback frame), per slider: highlights −100 moves p99 by −32…−109 while p50
  moves ≤ 6 levels; highlights +100 lifts p95 by +17…+43 with p50 ≤ +5; shadows
  +100 lifts p25 by +10…+23 and leaves p1 unchanged and p95 within 3 levels;
  whites −100 moves p99 by −20…−40 with p50 unchanged; blacks ±100 move p1/p5
  only (p50 unchanged); contrast pivots exactly on the measured median. Cross-
  image consistency is asserted too: the same slider's midtone response varies by
  ≤ 8 levels across the four photos.
  The multiscale Local Laplacian map from the earlier engine stays available but
  is weighted 0: its pivots were fixed numbers too, so layering it on top made
  some photos respond twice and popped in asynchronously when the worker map
  arrived after the immediate preview. The export-tile sampling fix it prompted
  is still guarded by `scripts/test-renderer-sampling.mjs` (guide and LLF maps
  are resolved through `uGuideRect` in full-frame photo space, so a 100 % export
  tile can never show blocks or ghost copies of the picture).
- **No synthetic sharpening stage** — an earlier single-scale detail remap after
  the display transform produced a white rim around lights and coloured edge
  fringing. It remains disabled, and the Local Laplacian stage is retained only
  as a dormant tone refinement (weight 0), not an invented sharpening control.
  Auto Tone is a percentile placement heuristic plus a measured solver; it does
  not claim to reproduce Lightroom's Auto algorithm.
- **Native-resolution zoom** — the GPU preview is capped at 2560 px (1920 on phones) on the long
  edge, so past ~110 % zoom the screen would be showing an upscaled preview,
  which is what made a 570 % view look soft next to Lightroom. When the visible
  area needs more resolution than the preview has, the viewer crops that area out
  of the full-resolution linear frame (already in RAM for the export), uploads it
  as a tile and renders it at 1:1. The crop carries a margin so small pans do not
  re-upload, it is capped so a phone never allocates a huge texture, and the
  filmstrip hands the texture back when it borrows the renderer.
- **Clean view** — tap the photo (or press `H`) and every control disappears: the
  photo is edge to edge, with no topbar and no filmstrip. Tap it again (`Esc` also
  works) to come back. There is no icon and no exit pill — the photo itself is the
  control, and a one-line toast on entry says how to leave. Wheel and pinch still
  zoom while clean, so it doubles as a full-screen inspection mode.
- **Bilingual UI** — Chinese / English, switchable and remembered. First visit
  picks the language from the visitor's country (CN/TW/HK/MO → Chinese).
- **Nothing leaves the device** — decoding, grading and encoding all happen in
  the browser. The only network calls are for static assets and a country code.

## Look pack

64 built-in grades, generated from the recipes in `scripts/looks.mjs` (no
third-party LUT data is bundled or resampled). Alongside the cinematic, vintage
and B&W sets there are four brand-inspired families that photographers ask for
by name: **Kodak** (Portra 400/160, Ektar 100, Gold 200, Kodachrome 64, Tri-X),
**Fujifilm** (Pro 400H, Velvia 50, Provia 100F, Astia 100F, Classic Chrome,
Acros 100), **Ricoh** (GR positive / negative / high-contrast B&W / teal) and
**Lumix** (L. Monochrome, L. Monochrome D, Cinelike D / V). Each recipe models
the stock's documented behaviour — tone curve, colour cast, highlight shoulder,
channel cross-talk — rather than copying a vendor file.

Every look also passes through one shared finish stage (black point, highlight
shoulder, +35 % chroma) so the recipes only describe character instead of
fighting a milky base. That stage used to run at +70 % chroma, calibrated against
one very flat reference; on warm scenes the whole pack then read as a single
saturated yellow grade, so it was brought back to the measured range. Looks that
are warm on purpose (Kodak Gold 200, Warm Sun, Golden Film, Warm Interior) still
move greys warm and say so in their name; the cool ones (Cinema Blue, Cool Shade,
Blue Dusk, Tungsten Night, Hasselblad Cool, Documentary) move them cool; the rest
keep neutrals neutral.

Stack up to two looks with the `DUAL LUT` button. **合并 LUT / MERGE** bakes the
current stack (each layer mixed in by its strength, exactly as the shader
composes it) into a single 33³ `.cube`, downloads it, and stores the same grade
in **My LUTs** so it can be reused on any other photo. The cube is standard
`LUT_3D_SIZE 33` / `DOMAIN_MIN 0 0 0`, so it also opens in Resolve, Premiere or
Photoshop.

## Performance

The viewer keeps two scene-linear GPU textures — the downscaled preview and, when
zoomed past the preview's resolution, one native-resolution crop — and switches
between them with a pointer swap. Re-uploading the crop for every filmstrip
thumbnail was the cause of the viewer stutter: one zoom used to upload ~2.9 GB of
texture data, now it uploads ~2 MB. Slider drags coalesce to one render per
animation frame, and thumbnails are painted in time-budgeted chunks (and skipped
entirely when the photo and develop state have not changed). Measured on the
reference phone viewport: slider drag 836 ms → 100 ms of main-thread work, zoom
745 ms → 137 ms, filmstrip refresh 652 ms → 89 ms.

## Viewer controls

| Action | Desktop | Phone / tablet |
| --- | --- | --- |
| Zoom | wheel / trackpad pinch over the photo | pinch |
| Zoom in / out | `+` / `-` | double-tap (250% / fit) |
| Reset to fit | `0` or click the `100%` badge | double-tap or the badge |
| Pan | drag while zoomed | drag while zoomed |
| Next / previous look | `←` / `→` | filmstrip |
| See the original | long-press the right half | long-press the right half |
| Export | `E` | 导出 |

## How it works

The editor is plain ES modules and WebGL2 — no framework, no build step for the
app itself.

- `public/js/renderer.js` — `LookRenderer`: uploads the LUT binary as a 3D
  texture (21³ RGBA, trilinear filtering) and grades the photo in a fragment
  shader. RAW frames arrive as a filterable **RGB16F scene-linear texture** (the
  linear path; JPEG/demo photos stay RGBA8 sRGB and are linearised in the shader)
  and the pipeline is exposure and white balance in linear light (channel gains,
  so highlights do not clip channel-by-channel) → contrast curve sampled in log2
  luminance from a 1024-entry R16F LUT → adaptive highlights/shadows from a
  blurred luminance guide (built from the linear frame in the worker for RAW,
  from the canvas for JPEG; sampled as an R8 texture over −10…+8 EV) →
  whites/blacks endpoint curves in display space → on the RAW path, darktable's
  **sigmoid display transform** turns scene-linear into display-linear and the
  sRGB encode follows → vibrance / saturation around luma → optional LOG encode
  → 1–3 stacked LUTs. Highlight recovery is a shoulder in the guide's
  log-luminance domain, so above-white scene data becomes gradation instead of a
  clipped flat area. Noise reduction runs first (a
  3×3 bilateral on luma plus a wider chroma ring, both edge-aware), driven by
  the measured noise floor. The framing is a single image-space rectangle
  (`computeViewRect`): `cover`/`contain` choose it at zoom 1, and the interactive
  view shrinks/moves it, so zoom and pan are exact texture lookups with clamped
  bounds. One `adjFor()` object feeds the preview, the thumbnails and the export.
- **Tone model references** — Lightroom's Highlights/Shadows are adaptive, and
  Adobe has said the mechanism is local adaptation; Sam Hasinoff and colleagues
  trace it to their [local Laplacian
  filters](https://people.csail.mit.edu/sparis/publi/2011/siggraph/) (SIGGRAPH
  2011), which Adobe shipped in the 2012 process version. A full Laplacian
  pyramid is more than a browser preview needs, so this implementation uses the
  band-mask approximation: a guide-based local exposure map in the spirit of
  [darktable's tone
  equalizer](https://github.com/darktable-org/darktable/blob/master/src/iop/toneequal.c)
  (GPL — only the idea was studied, no code copied). The band percentages come
  from Adobe's [tone-control
  reference](https://helpx.adobe.com/lightroom-classic/help/tone-control-adjustment.html);
  the slider magnitudes were sanity-checked against the measured Lightroom
  values collected in [RapidRAW issue
  #2061](https://github.com/CyberTimon/RapidRAW/issues/2061). The RAW-path
  contrast and the display transform come from [darktable
  sigmoid](https://github.com/darktable-org/darktable/blob/master/src/iop/sigmoid.c);
  the whites/blacks endpoints follow the log-exposure / filmic modelling of
  [darktable filmic
  RGB](https://github.com/darktable-org/darktable/blob/master/src/iop/filmicrgb.c)
  and [RawTherapee's
  Shadows/Highlights](https://github.com/RawTherapee/RawTherapee/blob/dev/rtengine/ipshadowshighlights.cc).
  This is an independent WebGL/JS implementation.
- `public/js/looks.js` — the manifest: id, display names, category, filmstrip
  ordering.
- `public/luts.bin` — 64 × 33³ delta-coded blocks behind an 8-byte header,
  in manifest order (9.2 MB raw, about 1.44 MB gzipped).
- `.cube` source files are intentionally not kept in this repository; the
  complete pack is generated into the deployed site at build time.
- `src/worker.js` — a ~20 line Cloudflare Worker: serves the assets and
  `/api/geo`, which returns `request.cf.country` for language detection.

## Run locally

```bash
npm install
npm run dev        # wrangler dev → http://localhost:8787
npm run test:tone  # tone curve + slider contracts (monotone, photo-anchored bands, no plateau)
```

Any static file server works too (`python3 -m http.server -d public`), except
that `/api/geo` will 404 and the UI falls back to `navigator.language`.

## Accounts and downloads

The editor and look previews need no login. Download URLs under `/download/`
require a session (HttpOnly cookie) created by:

- email + password registration/login at `/login` (`/en/login` for English),
  stored in D1 `users` with PBKDF2-HMAC-SHA-256 password hashes and hashed
  session ids in `sessions`;
- optional OAuth login for GitHub, Google, Microsoft, Apple, Facebook, X and
  TikTok. Each provider only appears after its credentials are set as Worker
  secrets; register this callback URL with each provider:
  `https://lut.openanthropic.com/api/auth/oauth/<provider>/callback`.

OAuth secrets: `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`,
`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_ID` /
`MICROSOFT_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET`,
`X_CLIENT_ID` / `X_CLIENT_SECRET`, `TIKTOK_CLIENT_KEY` / `TIKTOK_CLIENT_SECRET`,
and for Apple `APPLE_CLIENT_ID` plus either `APPLE_CLIENT_SECRET` or
`APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`. Apply the extra D1 tables
with `wrangler d1 execute lut-studio-db --remote --file scripts/analytics-schema.sql`.

## Deploy

### Cloudflare (default)

`npm run deploy` publishes the Worker + `public/` to Cloudflare. This is the
default and works well outside mainland China.

### Crawler mirror (workers.dev)

`wrangler.jsonc` also publishes the Worker on
`https://lut-studio.shi1400875096.workers.dev`, and that is deliberate: the
`openanthropic.com` zone currently runs Cloudflare's AI bot policy, which 403s
GPTBot / ClaudeBot / PerplexityBot and whose managed `robots.txt` tells
Baiduspider to go away — the opposite of what `public/robots.txt` asks for. A
`*.workers.dev` hostname is not a zone, so that policy does not apply there.
Every page still carries `https://lut.openanthropic.com` as its canonical, so
search engines consolidate on the real domain.

What this does **not** do: `workers.dev` is unreachable from mainland China (DNS
poisoning), and an AI crawler that is blocked zone-wide cannot read our
`llms.txt` to discover the mirror. It only helps once something outside the zone
links to it. The real fix is the dashboard toggle described in
[`docs/seo.md`](docs/seo.md) — remove this hostname afterwards.

### Self-hosted mirror (mainland China)

Cloudflare's anycast IPs are commonly throttled to a few KB/s from mainland
China, which makes a cold first visit take minutes. The whole editor is static
files, so hosting it elsewhere is trivial:

1. Any Hong Kong / Singapore VPS with a decent mainland route works
   (a lightweight cloud box is enough; no GPU, no database).
2. Copy `deploy/Caddyfile` to `/etc/caddy/Caddyfile`, set the domain and root,
   then `systemctl reload caddy`.
3. `HOST=user@your-vps ./scripts/deploy-vps.sh` syncs `public/`.
4. Point DNS at the box (or add a separate mirror domain such as
   `lut-hk.openanthropic.com` and keep Cloudflare as the fallback).

No server-side code is required — the page inflates `luts.bin.gz` itself and
falls back to `navigator.language` when `/api/geo` is not available. A plain
static server is enough to smoke-test:

```bash
python3 -m http.server -d public
```

If the domain is ICP-registered, a mainland object store + CDN (Aliyun OSS,
Tencent COS) is even faster; the same `public/` folder is the entire payload.

## Deploy (Cloudflare details)

```bash
npm run deploy
```

`wrangler.jsonc` binds a custom domain (`lut.openanthropic.com`) via
`routes[].custom_domain` — wrangler creates the DNS record and certificate, so
the zone must live on the same Cloudflare account. Remove the `routes` block to
deploy to `*.workers.dev` instead.

## Traffic measurement

`src/worker.js` collects first-party, cookieless analytics in D1 (`lut-studio-db`):
pageviews (`visits`), funnel events (`events`, emitted through
`window.lutTrack`), field Core Web Vitals (`vitals`) and crawler fetches
(`bot_hits`). The privacy boundary is enforced at write time — no IP, the user
agent is reduced to a browser family, the referrer to a hostname, and the
visitor id is generated by the browser itself.

```sh
npm run db:schema        # create/upgrade the tables (once per account)
npm run traffic          # the daily report: yesterday vs baseline, pages,
                         # referrers, funnel, field vitals, crawlers, JS errors
npm run traffic:prune    # drop rows older than 180 days
node scripts/traffic-report.mjs --days 30 --json
```

Days are **Asia/Shanghai (UTC+8)** calendar days: the Worker computes the day
at write time, so "yesterday" in the report is the owner's yesterday, not UTC's.
On a self-hosted mirror the beacon simply 404s and the editor is unaffected.

Visitors can opt out with Do Not Track or
`localStorage.setItem('lut.noTrack','1')`.

## Static pages (SEO / answer engines)

The editor at `/` is a canvas, so the readable content is generated into plain
static HTML by `scripts/build-site.mjs` from `scripts/site/pages/*.mjs` (bilingual,
zh canonical + `/en` mirrors with hreflang). The same build writes `sitemap.xml`,
`robots.txt`, `llms.txt`, `llms-full.txt`, `looks.json` and the 404 page.

```sh
npm run build:site     # render public/*.html + sitemap/robots/llms
npm run seo:audit      # check title/description/canonical/h1/JSON-LD on the live sitemap
npm run seo:validate   # parse every JSON-LD block and every hreflang pair
npm run indexnow       # submit the sitemap to Bing/Yandex after a deploy
npm run build:previews # render /photos/looks/*.jpg with headless Chromium (content tool)
node scripts/bench-app-load.mjs  # FCP / DCL / time-to-first-look under a throttled 1.6 Mbps profile (dev tool)
```

See [`docs/seo.md`](docs/seo.md) for the page contract, the URL rules and the
two account-level steps (GSC sitemap submission, Cloudflare AI crawler access)
that cannot be done from this repository.

## LUT files

The 64 looks are generated from original recipes and baked into
`public/luts.bin` for the browser editor. The complete 64-look `.cube` pack is free for a limited time; `.cube` source
files are not distributed in this repository — deploy scripts generate them into
the git-ignored `luts-src/` and `public/download/` folders at build time.

`public/luts.bin` is kept in the repository so deployments do not need the
source `.cube` files. It uses 33³ edge with per-row delta coding behind a header
(one block per look, in `public/js/looks.js` order); the page decodes a look
lazily the first time it is used.

### Measured looks

Most grades are hand-written recipes, while **Leica Classic** and **Leica
Modern** are fitted from real Leica Q3 reference pairs (camera JPEGs against
untouched RAW exports of the same shots). The fitted results are baked into the
browser pack; their source `.cube` files are not included in this repository.

### Why vendor LUTs are not bundled

Panasonic VariCam/LUMIX, FUJIFILM F-Log, Canon, Nikon and Sony LUTs are free to
download but their terms only allow local personal use — they cannot be
redistributed in a public repository. The **Import LUT** button is the legal
path: download the official `.cube` from the vendor, import it locally, and it
stays on your device (IndexedDB). See `/get-luts` for the official download pages
and import instructions.

## Project layout

```
public/            # the whole app (no build step)
  index.html       # UI + inline CSS + app logic
  js/raw-worker.js # flashraw decode (16-bit linear), preview, guide, auto EV
  js/renderer.js   # WebGL2 LUT renderer
  js/looks.js      # LUT manifest
  js/i18n.js       # zh/en strings
  js/lut-store.js  # IndexedDB store for imported .cube LUTs
  luts.bin         # baked LUT texture (64 looks)
  photos/demo.webp # default demo photo
  photos/looks/    # before/after previews for the per-look pages (committed)
  fonts/           # IBM Plex Mono, Instrument Sans/Serif (woff2)
luts-src/          # intentionally omitted: no .cube resources in the repository
scripts/           # build-site.mjs, traffic-report.mjs and content scripts
scripts/analytics-schema.sql  # D1 tables for the visit log
src/worker.js      # Cloudflare Worker (assets, /api/geo, /api/beacon)
```

## Privacy

No accounts. No cookies. No third-party analytics. Photos are decoded and
rendered entirely on the device and there is no upload endpoint; imported LUTs
live in IndexedDB and are never uploaded either.

The one piece of server-side state is a first-party visit log (Cloudflare D1,
see [Traffic measurement](#traffic-measurement)): page path, referrer hostname,
interface language, device class, viewport width, a random browser-generated
visitor id, field performance numbers and the names of a few feature events.
It never contains a photo, a file name, an imported LUT, an IP address or a full
User-Agent string. `public/privacy.html` states the same thing in the site's two
languages. `/api/geo` still returns only a country code.

## Credits

- **Fonts** — IBM Plex Mono, Instrument Sans and Instrument Serif, distributed
  under the SIL Open Font License 1.1.
- **Sample photo** — original photograph by the author (Nikon Z50 II, Positano).
- **LUT looks, renderer, UI** — original work by the author; source code and `.cube` LUT files are licensed under MITNC-1.0.

## License

- **Source code, recipes, site and other assets** — [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE): MIT-style permissions to use, modify, redistribute and sell the work for everyone except Anthropic, PBC and its affiliates, personnel acting for it, and its crawlers, pipelines, products and models. This is source-available, not an OSI-approved open-source license.
- **Distributed `.cube` LUT files** — same [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE-LUTS).
