#!/usr/bin/env node
/**
 * Unit checks for the pure linear-RAW helpers: EXIF orientation, half-float
 * conversion, preview box averaging, guide/exposure on a flat linear frame.
 */
import {
  orientLinear, floatToHalf, HALF_TO_FLOAT, buildLinearPreview, buildLinearGuide, autoExposureLinear,
} from '../public/js/raw-linear.js';

let failed = 0;
const check = (name, ok, detail = '') => {
  if (ok) console.log(`PASS  ${name}`);
  else { failed++; console.error(`FAIL  ${name} ${detail}`); }
};

// Half round-trip for representative linear values (including headroom > 1).
let roundOk = true;
for (const v of [0, 1e-5, 0.001, 0.01, 0.18, 0.5, 1, 2, 8, 16]) {
  const back = HALF_TO_FLOAT[floatToHalf(v)];
  if (Math.abs(back - v) > Math.max(1e-4, v * 0.002)) { roundOk = false; console.error(' half', v, back); }
}
check('half-float round-trip keeps scene values with headroom', roundOk);

// Map every orientation's display coordinates back to the source pixel and
// verify each output pixel appears exactly once with the expected value.
function expectedSource(o, x, y, w, h) {
  switch (o) {
    case 1: return [x, y];
    case 2: return [w - 1 - x, y];
    case 3: return [w - 1 - x, h - 1 - y];
    case 4: return [x, h - 1 - y];
    case 5: return [y, x];
    case 6: return [y, h - 1 - x];
    case 7: return [w - 1 - y, h - 1 - x];
    case 8: return [w - 1 - y, x];
  }
}
for (let o = 1; o <= 8; o++) {
  const w = 4, h = 3;
  const src = new Uint16Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3;
    src[i] = floatToHalf(y * 10 + x);
    src[i + 1] = floatToHalf(100 + y * 10 + x);
    src[i + 2] = floatToHalf(3);
  }
  const out = orientLinear(src, w, h, o);
  const swap = o >= 5;
  const dw = swap ? h : w, dh = swap ? w : h;
  let ok = out.w === dw && out.h === dh && out.data.length === dw * dh * 3;
  const seen = new Set();
  for (let y = 0; y < dh && ok; y++) for (let x = 0; x < dw; x++) {
    const [sx, sy] = expectedSource(o, x, y, w, h);
    const s = (sy * w + sx) * 3, d = (y * dw + x) * 3;
    if (out.data[d] !== src[s] || out.data[d + 1] !== src[s + 1] || out.data[d + 2] !== src[s + 2]) { ok = false; break; }
    seen.add(sy * w + sx);
  }
  if (seen.size !== w * h) ok = false;
  check(`orientation ${o} maps every pixel once`, ok, `got ${dw}x${dh}`);
}

// Flat linear frame: preview averages/changes size, guide and auto EV are stable.
const W = 64, H = 32;
const flat = new Uint16Array(W * H * 3);
const v = floatToHalf(0.18);
flat.fill(v);
const pv = buildLinearPreview(flat, W, H, 32);
check('preview downscales to requested long edge', pv && Math.max(pv.w, pv.h) === 32 && pv.data.length === pv.w * pv.h * 3);
let pvOk = true;
for (let i = 0; i < pv.data.length; i++) if (Math.abs(HALF_TO_FLOAT[pv.data[i]] - 0.18) > 0.001) { pvOk = false; break; }
check('preview keeps constant linear value', pvOk);
const g = buildLinearGuide(flat, W, H, 16);
check('guide has expected dimensions and neutral EV', g.w === 16 && g.h === 8 && g.data.length === 128 && Math.abs(g.evMap[0]) < 0.01);
const wantEV = Math.log2(0.39 / 0.18);
const gotEV = autoExposureLinear(flat, W, H);
check('auto exposure lifts flat middle grey to the midtone target', Math.abs(gotEV - wantEV) < 0.01, `${gotEV} vs ${wantEV}`);

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log('\nall raw-linear checks passed');
