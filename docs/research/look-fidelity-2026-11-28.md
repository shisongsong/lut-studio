# Look fidelity: measuring the "Leica" grades against real output (2026-11-28)

## Why

The 64 built-in looks were hand-written recipes ("approximate the response of the
named style"). A photographer comparing them with real Leica output called them
far off. Rather than re-tuning by eye, this round measured the gap and rebuilt
the two most-used Leica grades from reference data.

## What was measured

The only honest baseline is same-shot pairs: (a) the camera's in-camera JPEG with
the official Leica Look applied, (b) an untouched conversion of the same DNG.
Robin Schimko publishes both for the Q3 Leica Looks:

- <https://www.robinschimko.com/blog/the-leica-q3-look> — Classic ×2, Contemporary ×2
- <https://www.robinschimko.com/blog/the-return-of-the-leica-looks> — Classic ×1
  (the only pair there with an Adobe Color export for the same frame)

Five pairs total: three Classic, two Contemporary. Pairs verified pixel-aligned
(best luminance NCC at dx = dy = 0, 0.96–0.99). Images are not redistributed;
only the fitted 33³ colour transforms are committed (`luts-measured/`).

## What the old recipes actually did

ΔE00, mapping the neutral export to the real camera JPEG:

| | Classic | Contemporary |
| --- | --- | --- |
| previous hand-written recipe | 9.8 | 7.9 |
| identity (apply nothing) | 8.0 | 7.4 |
| measured LUT (shipped 2026-11-28) | **3.2** | **2.6** |

The old grades were further from the real look than doing nothing — they imposed
an invented amber/dark character of roughly the same magnitude as the look itself.
Leave-one-scene-out for Classic (fit on two scenes, score the third): 4.1.

Character of the measured cubes (grey ramp / hue ring): Classic lifts mid-tones
hard (128 → ~186), keeps shadows near neutral, warms the highlights (b* ≈ +6),
contrast ≈ 1.2×, gentle saturation, ~240 white; Contemporary is almost neutral
(|Δb*| < 1.5), lifts shadows, ≈ 1.08× contrast.

## Method (why the naive fit failed twice)

1. Free lattice least squares maps the neutral export to the camera JPEG well
   in-sample but extrapolates catastrophically: the first fit turned a saturated
   blue sky **black** (harmonic extension with no samples).
2. A cubic polynomial prior fixed black but turned the same sky **yellow**.
3. What works: a per-channel monotone tone curve fitted to the same pairs as a
   prior, weighted by inverse local sample mass, plus per-pair exposure/WB
   nuisance gains (±0.9 stop) so the camera-vs-converter exposure difference does
   not leak into the look. Finally, a monotone envelope is enforced on the near-
   neutral axis (input-saturation weighted), because the reference response can
   dip slightly near white.
4. Regression test `scripts/test-look-pack.mjs` now guards all of this: deep blue
   must stay blue (hue shift < 30°), deep red must stay red, the grey axis must
   stay monotone, and black/white must not be crushed. It also checks that
   `luts-src/<measured>.cube` is byte-identical to `luts-measured/`.

## Known limits / next

- The reference baseline is Lightroom Adobe Color; in the app the LUT runs on top
  of the camera-matched development, so a small residual remains.
- Two or three scenes per look pin down character, not the whole gamut. More
  photographers/cameras with published pairs is the cheapest way to improve.
- The other brand looks (Kodak, Fujifilm, Ricoh, Panasonic, Hasselblad) still
  have no same-shot reference pairs. Same pipeline is ready for them:
  <code>luts-measured/README.md</code> documents the fit; a dev harness fits and
  reports ΔE00 with leave-one-scene-out.
- A fundamental improvement for Leica specifically: fit the LUT in the app's own
  baseline space with a Leica DNG whose embedded JPEG uses a known Look (not
  publicly available) — or add a "measured camera grade" stage alongside the
  existing per-image camera look.
