#!/usr/bin/env node
/**
 * Look-pack regression checks.
 *
 * The web bundle is one big binary, so a bad recipe (or a measured cube with a
 * hole in its extrapolation) fails silently — the app just renders something
 * ugly. These checks read `public/luts.bin` the same way the browser does and
 * assert the pack is structurally sound plus a few safety properties that the
 * measured Leica cubes specifically must keep:
 *
 *   - saturated blues stay blue and dark colours stay visible (a free lattice
 *     extrapolation once turned skies black, a polynomial prior turned them
 *     yellow);
 *   - the grey axis stays monotone (no tone inversion);
 *   - blacks and whites are not crushed to 0/255 on the neutral ramp.
 *
 */
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOKS } from '../public/js/looks.js';
import { GRADES } from './looks.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

let passed = 0;
let failed = 0;
const check = (name, cond, extra = '') => {
  if (cond) {
    passed++;
    console.log(`PASS  ${name}`);
  } else {
    failed++;
    console.log(`FAIL  ${name} ${extra}`);
  }
};

// ---- header ---------------------------------------------------------------
const buf = readFileSync(join(ROOT, 'public', 'luts.bin'));
const magic = buf.toString('latin1', 0, 4);
const edge = buf[4];
const format = buf[5];
const count = buf.readUInt16LE(6);
const block = edge ** 3 * 4;
check('pack magic is LUTD', magic === 'LUTD', magic);
check('pack format is delta-coded', format === 1, String(format));
check('pack edge matches LUT_EDGE', edge === 33, String(edge));
check('pack holds one block per look', count === LOOKS.length, `${count} vs ${LOOKS.length}`);
check('pack length matches header', buf.length === 8 + block * count, `${buf.length} vs ${8 + block * count}`);
check('manifest order is unique', new Set(LOOKS.map((l) => l.id)).size === LOOKS.length);

// Decode one look block from the delta-coded pack (same formula as the loader).
function decodeLook(index) {
  const out = new Uint8Array(block);
  const base = 8 + index * block;
  const rowBytes = edge * 4;
  for (let row = 0; row < edge * edge; row++) {
    const o = row * rowBytes;
    for (let c = 0; c < 4; c++) out[o + c] = buf[base + o + c];
    for (let x = 1; x < edge; x++) {
      const i = o + x * 4;
      for (let c = 0; c < 3; c++) {
        out[i + c] = (out[i - 4 + c] + buf[base + i + c]) & 0xff;
      }
      out[i + 3] = 255;
    }
  }
  return out;
}

const at = (blockTable, r, g, b) => {
  const o = ((b * edge + g) * edge + r) * 4;
  return [blockTable[o], blockTable[o + 1], blockTable[o + 2]];
};
// trilinear sample, same convention as the shader
function sample(table, r, g, b) {
  const s = edge - 1;
  const fr = (r / 255) * s, fg = (g / 255) * s, fb = (b / 255) * s;
  const r0 = Math.min(edge - 2, Math.max(0, Math.floor(fr)));
  const g0 = Math.min(edge - 2, Math.max(0, Math.floor(fg)));
  const b0 = Math.min(edge - 2, Math.max(0, Math.floor(fb)));
  const tr = fr - r0, tg = fg - g0, tb = fb - b0;
  const out = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    let v = 0;
    for (let dz = 0; dz <= 1; dz++) for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
      const w = (dx ? tr : 1 - tr) * (dy ? tg : 1 - tg) * (dz ? tb : 1 - tb);
      v += w * at(table, r0 + dx, g0 + dy, b0 + dz)[c];
    }
    out[c] = v;
  }
  return out;
}
const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
function hueOffset(a, b) {
  const hue = (c) => {
    const [r, g, bl] = c.map((v) => v / 255);
    const max = Math.max(r, g, bl), min = Math.min(r, g, bl), d = max - min;
    if (!d) return null;
    let h;
    if (max === r) h = ((g - bl) / d + 6) % 6;
    else if (max === g) h = (bl - r) / d + 2;
    else h = (r - g) / d + 4;
    return (h / 6) * 360;
  };
  const h0 = hue(a), h1 = hue(b);
  if (h0 === null || h1 === null) return null;
  let d = h1 - h0;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

// ---- structural checks ----------------------------------------------------
const gradeById = new Map(GRADES.map((g) => [g.id, g]));
const measured = [];
for (let i = 0; i < LOOKS.length; i++) {
  const look = LOOKS[i];
  const grade = gradeById.get(look.id);
  check(`recipe exists for ${look.id}`, !!grade);
  if (grade?.measured) measured.push({ look, index: i });
}
check('measured looks are the expected pair', measured.map((m) => m.look.id).join(',') === 'leica-classic,leica-modern', measured.map((m) => m.look.id).join(','));

// ---- measured-cube safety -------------------------------------------------
for (const { look, index } of measured) {
  const table = decodeLook(index);
  let bad = 0;
  for (let i = 0; i < block; i++) {
    if (i % 4 === 3) { if (table[i] !== 255) bad++; continue; }
    if (table[i] < 0 || table[i] > 255) bad++;
  }
  check(`${look.id}: all samples are valid bytes`, bad === 0, `${bad} bad`);

  // saturated blue sky must stay blue (not black, not yellow)
  const sky = sample(table, 40, 90, 200);
  const skyHue = hueOffset([40, 90, 200], sky);
  check(`${look.id}: deep blue stays blue`, skyHue !== null && Math.abs(skyHue) < 30 && luma(sky) > 20,
    `dHue=${skyHue?.toFixed(1)} luma=${luma(sky).toFixed(0)}`);
  // saturated red must not turn green/cyan
  const red = sample(table, 200, 40, 40);
  const redHue = hueOffset([200, 40, 40], red);
  check(`${look.id}: deep red stays red`, redHue !== null && Math.abs(redHue) < 30, `dHue=${redHue?.toFixed(1)}`);
  // grey axis monotone (tolerance 1 level for quantisation)
  let inversions = 0, prev = -1;
  for (let v = 0; v <= 255; v += 8) {
    const l = luma(sample(table, v, v, v));
    if (prev >= 0 && l < prev - 1) inversions++;
    prev = l;
  }
  check(`${look.id}: grey axis stays monotone`, inversions === 0, `${inversions} inversions`);
  // no crushed neutral ramp
  const black = luma(sample(table, 8, 8, 8));
  const white = luma(sample(table, 250, 250, 250));
  check(`${look.id}: neutral ramp keeps black and white`, black > 0 && black < 12 && white > 225 && white < 254,
    `black=${black.toFixed(0)} white=${white.toFixed(0)}`);
}

// ---- 65³ display cubes -----------------------------------------------------
// Every look has a lazily loaded 65³ display cube: film-classic is FilmLab's
// exact deepPrint 65³; the other 63 are cubic B-spline resamplings of the 33³
// pack nodes. The 33³ pack remains the fallback block.
{
  const dir = join(ROOT, 'public', 'luts65');
  const files = readdirSync(dir).filter((f) => f.endsWith('.bin.gz'));
  check('65³ display cubes exist for every look', LOOKS.every((l) => files.includes(`${l.id}.bin.gz`)) && files.length === LOOKS.length, `${files.length}/${LOOKS.length}`);
  const raw = gunzipSync(readFileSync(join(dir, 'film-classic.bin.gz')));
  const S = 65, expected = S * S * S * 4;
  check('film-classic 65³ override has the expected byte length', raw.length === expected, `${raw.length} vs ${expected}`);
  if (raw.length === expected) {
    const table = new Uint8Array(expected);
    const rowBytes = S * 4;
    for (let row = 0; row < S * S; row++) {
      const o = row * rowBytes;
      table[o] = raw[o]; table[o + 1] = raw[o + 1]; table[o + 2] = raw[o + 2]; table[o + 3] = 255;
      for (let x = 1; x < S; x++) {
        const i = o + x * 4;
        table[i] = (table[i - 4] + raw[i]) & 0xff;
        table[i + 1] = (table[i - 3] + raw[i + 1]) & 0xff;
        table[i + 2] = (table[i - 2] + raw[i + 2]) & 0xff;
        table[i + 3] = 255;
      }
    }
    const at65 = (r, g, b) => {
      const o = ((b * S + g) * S + r) * 4;
      return [table[o], table[o + 1], table[o + 2]];
    };
    const mid = at65(32, 32, 32);
    const midY = luma(mid);
    check('film-classic 65³ override: neutral 128 stays natural', midY > 100 && midY < 160, `luma=${midY.toFixed(1)}`);
    const black = at65(0, 0, 0);
    const white = at65(64, 64, 64);
    check('film-classic 65³ override: Film Classic identity endpoints', luma(black) < 40 && luma(white) > 200,
      `black=${luma(black).toFixed(0)} white=${luma(white).toFixed(0)}`);
  }
}

// ---- structural smoothness / gamut checks (all 64 looks) ------------------
// A 3D LUT is a smooth mapping: steep S-curves, hue-lobe seams, hard clipping
// or coarse quantisation show up as abrupt second differences or flat top
// plates in smooth gradients. These synthetic ramps are the same diagnostics
// used when investigating banded/blotchy transitions in defocused areas.
{
  const ramps = [
    [[26, 89, 217], [230, 115, 26]],   // blue -> orange
    [[26, 64, 204], [242, 230, 26]],   // blue -> yellow
    [[230, 51, 38], [26, 179, 191]],   // red -> cyan
  ];
  let worstSd = { v: 0, id: '' }, worstStep = { v: 0, id: '' }, worstMid = { v: 0, id: '', mid: 0 };
  let worstHue = { v: 0, id: '' }, worstChroma = { v: 0, id: '' };
  let worstGrid = { v: 0, id: '' }, worstHigh = { v: 0, id: '' };
  const rgbHue = (c) => {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (d < 0.02) return null;
    let h;
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return (h / 6) * 360;
  };
  for (let i = 0; i < LOOKS.length; i++) {
    const look = LOOKS[i];
    const table = decodeLook(i);
    // grid second difference (8-bit levels between adjacent nodes)
    for (let axis = 0; axis < 3; axis++) {
      for (let z = 0; z < edge; z++) for (let y = 0; y < edge; y++) for (let x = 0; x < edge; x++) {
        const co = [x, y, z];
        const p0 = co[axis];
        if (p0 < 1 || p0 > edge - 2) continue;
        const c0 = [...co], c1 = [...co], c2 = [...co];
        c0[axis] = p0 - 1; c1[axis] = p0; c2[axis] = p0 + 1;
        const a = at(table, c0[0], c0[1], c0[2]);
        const b = at(table, c1[0], c1[1], c1[2]);
        const c = at(table, c2[0], c2[1], c2[2]);
        for (let ch = 0; ch < 3; ch++) {
          const sd = Math.abs(c[ch] - 2 * b[ch] + a[ch]);
          if (sd > worstGrid.v) worstGrid = { v: sd, id: look.id };
        }
      }
    }
    // top-end clipping fraction over the whole cube
    let hi = 0;
    for (let z = 0; z < edge; z++) for (let y = 0; y < edge; y++) for (let x = 0; x < edge; x++) {
      const c = at(table, x, y, z);
      if (c[0] === 255 || c[1] === 255 || c[2] === 255) hi++;
    }
    const hiFrac = hi / (edge ** 3) * 100;
    if (hiFrac > worstHigh.v) worstHigh = { v: hiFrac, id: look.id };
    const mid = luma(sample(table, 128, 128, 128));
    const midDev = Math.abs(mid - 128);
    if (midDev > worstMid.v) worstMid = { v: midDev, id: look.id, mid };

    for (const [from, to] of ramps) {
      let prev = null, prevDiff = null;
      for (let k = 0; k < 256; k++) {
        const t = k / 255;
        const r = from[0] + (to[0] - from[0]) * t;
        const g = from[1] + (to[1] - from[1]) * t;
        const b = from[2] + (to[2] - from[2]) * t;
        const c = sample(table, r, g, b);
        if (prev) {
          for (let ch = 0; ch < 3; ch++) {
            const d = c[ch] - prev[ch];
            if (Math.abs(d) > worstStep.v) worstStep = { v: Math.abs(d), id: look.id };
            if (prevDiff !== null) {
              const sd = Math.abs(d - prevDiff[ch]);
              if (sd > worstSd.v) worstSd = { v: sd, id: look.id };
            }
          }
          const chroma0 = Math.max(...prev) - Math.min(...prev);
          const chroma1 = Math.max(...c) - Math.min(...c);
          const cj = Math.abs(chroma1 - chroma0);
          if (cj > worstChroma.v) worstChroma = { v: cj, id: look.id };
          prevDiff = [c[0] - prev[0], c[1] - prev[1], c[2] - prev[2]];
        }
        prev = c;
      }
    }
    // hue wheel: constant lightness + saturation, full hue rotation
    let prevHue = null;
    for (let k = 0; k <= 360; k++) {
      const h = (k % 360) / 360;
      const q = 0.5 < 0.5 ? 0 : 0; // 0.5 lightness; compute HSL -> RGB
      const s = 0.7, l = 0.5;
      const qq = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const pp = 2 * l - qq;
      const chan = (tt) => {
        tt = ((tt % 1) + 1) % 1;
        if (tt < 1 / 6) return pp + (qq - pp) * 6 * tt;
        if (tt < 1 / 2) return qq;
        if (tt < 2 / 3) return pp + (qq - pp) * (2 / 3 - tt) * 6;
        return pp;
      };
      const inRgb = [chan(h + 1 / 3) * 255, chan(h) * 255, chan(h - 1 / 3) * 255];
      const outRgb = sample(table, inRgb[0], inRgb[1], inRgb[2]);
      const hueOut = rgbHue(outRgb);
      if (hueOut !== null) {
        if (prevHue !== null) {
          let d = Math.abs(hueOut - prevHue);
          if (d > 180) d = 360 - d;
          if (d > worstHue.v) worstHue = { v: d, id: look.id };
        }
        prevHue = hueOut;
      } else {
        prevHue = null;
      }
    }
  }
  check('all looks: gradient adjacent step <= 6 levels', worstStep.v <= 6, `worst ${worstStep.v.toFixed(2)} (${worstStep.id})`);
  check('all looks: gradient second difference <= 4 levels', worstSd.v <= 4, `worst ${worstSd.v.toFixed(2)} (${worstSd.id})`);
  check('all looks: complementary gradients keep chroma step <= 8 levels', worstChroma.v <= 8, `worst ${worstChroma.v.toFixed(2)} (${worstChroma.id})`);
  check('all looks: hue wheel stays continuous (<= 4 deg/step)', worstHue.v <= 4, `worst ${worstHue.v.toFixed(2)} (${worstHue.id})`);
  check('all looks: 3D grid second difference <= 70 levels', worstGrid.v <= 70, `worst ${worstGrid.v.toFixed(1)} (${worstGrid.id})`);
  check('all looks: no hard white clipping in cube (<= 2%)', worstHigh.v <= 2, `worst ${worstHigh.v.toFixed(2)}% (${worstHigh.id})`);
  check('all looks: neutral 128 grey stays within 100..156', worstMid.mid >= 100 && worstMid.mid <= 156, `worst ${worstMid.mid.toFixed(1)} (${worstMid.id})`);

  // Every look's neutral ramp must stay monotone (a bump in the shadows or a
  // dip in the highlights shows up as banding on grey skies and white walls).
  let worstGrayInv = { v: 0, id: '' };
  let worstGrayStep = { v: 0, id: '' };
  for (let i = 0; i < LOOKS.length; i++) {
    const table = decodeLook(i);
    let prev = -1, inv = 0;
    for (let v = 0; v <= 255; v++) {
      const l = luma(sample(table, v, v, v));
      if (prev >= 0) {
        if (l < prev - 1) inv++;
        const step = Math.abs(l - prev);
        if (step > worstGrayStep.v) worstGrayStep = { v: step, id: LOOKS[i].id };
      }
      prev = l;
    }
    if (inv > worstGrayInv.v) worstGrayInv = { v: inv, id: LOOKS[i].id };
  }
  check('all looks: neutral grey ramp stays monotone', worstGrayInv.v === 0, `${worstGrayInv.v} inversions (${worstGrayInv.id})`);
  check('all looks: neutral grey ramp has no jump > 8 levels', worstGrayStep.v <= 8, `worst ${worstGrayStep.v.toFixed(1)} (${worstGrayStep.id})`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
