# Measured looks

Most looks in `scripts/looks.mjs` are hand-written recipes: a parametric tone curve
plus a hue-selective character stage. Two of them are not. **Leica Classic** and
**Leica Contemporary** ("徕卡风 · 经典 / 现代" in the UI) are 33³ cubes fitted from
real reference photographs, and this directory holds the fitted cubes.

The app still ships them as ordinary LUTs — no special-casing at runtime.

## Reference data

Same-shot pairs, published for comparing the official Leica Looks against raw
conversions:

| Look | Source | Pairs |
| --- | --- | --- |
| Leica Classic (Q3) | [The Leica Q3 Look](https://www.robinschimko.com/blog/the-leica-q3-look) · [The Return of the Leica Looks](https://www.robinschimko.com/blog/the-return-of-the-leica-looks) | 3 scenes: in-camera JPEG ↔ Lightroom "untouched" (Adobe Color) export of the same DNG |
| Leica Contemporary (Q3) | [The Leica Q3 Look](https://www.robinschimko.com/blog/the-leica-q3-look) | 2 scenes, same construction |

The pairs are pixel-aligned (verified: best cross-correlation at dx = dy = 0;
luminance NCC 0.96–0.99). The images themselves are not redistributed here — only
the resulting colour transform is.

## Fit

`fit` solves for a smooth 33³ lattice whose trilinear interpolation maps the
neutral export to the camera JPEG. Implementation (the same one that produced
these files, kept in this repo's history as a dev tool):

- **Per-pair baseline gains.** Camera JPEGs and Lightroom's untouched export
  disagree on exposure and white balance scene by scene, because the camera
  meters and balances on its own. Every pair gets three free linear gains
  (±0.9 stops, fitted against the shared lattice) so exposure differences do not
  leak into the look. Without this, the fitted LUT turned into a per-scene
  brightness patch and the leave-one-scene-out error doubled.
- **Regularised least squares.** Grid values are solved with `WᵀPW + λ·L`, where
  `L` is the graph Laplacian of the lattice, so colours the references never
  contain are filled harmonically instead of being left as holes.
- **Safe prior outside the data.** A free lattice extrapolates badly — the first
  version turned a saturated blue sky black, the second turned it yellow. A
  per-channel monotone tone curve is fitted to the same pairs and used as a
  prior whose weight is inversely proportional to the local sample mass: where
  the references have data the lattice wins, where they do not the monotone
  curve does. This is why saturated skies now survive.
- Lattice 13³ (fitted), resampled to 33³ for the shipped `.cube`; λ = 0.03,
  prior weight 0.35, ~40–60k sampled pixels per pair.

## Measured fidelity

ΔE00 between the mapped neutral export and the real camera JPEG, on the
reference pairs (30k sampled pixels per pair):

| Look | Scene pair | ΔE00 mean | p50 | p90 |
| --- | --- | --- | --- | --- |
| Classic | 3 pairs (all) | **3.2** | 2.0 | 7.2 |
| Classic | leave one scene out | 4.1 | 2.3 | 8.9 |
| Contemporary | 2 pairs (all) | **2.6** | 2.0 | 5.7 |
| Classic | previous hand-authored recipe | 9.8 | 8.5 | 20.5 |
| Contemporary | previous hand-authored recipe | 7.9 | 6.1 | 18.1 |

For scale: doing nothing at all (identity) scores 8.0 / 7.4 on the same pairs —
the old recipes were further from the real Leica output than leaving the photo
ungraded. The fitted looks are the first ones in the pack whose error is
measured against the real thing rather than authored by eye.

Validation is deliberately conservative: a look has to generalise to scenes that
were not used for fitting. Leave-one-scene-out is reported above; it is higher
than the in-sample number by construction (two or three reference scenes cannot
cover every colour a photo contains).

## Caveats

- The reference baseline is Lightroom's Adobe Color export. In the app the LUT
  runs on top of the camera-matched development, so the baseline is close but
  not identical; expect a small residual compared with the numbers above.
- Two or three scenes per look is enough to pin down the look's character, not
  enough to make the lattice interpolate perfectly everywhere. More reference
  pairs (other photographers, other cameras) are the way to improve these
  numbers.
- These are colour transforms fitted from reference photographs, not
  vendor-published LUT data, and the names are used descriptively.

## Regenerating

The fitting code is a development tool; it is not part of `npm run deploy`.
It needs the reference images locally and writes `luts-measured/<look>.cube`.
Keep `luts-src` in sync afterwards:

```
npm run export:cubes   # copies luts-measured/*.cube through (TITLE rewritten)
npm run build:luts     # bakes public/luts.bin
npm test               # includes the look-pack safety checks
```
