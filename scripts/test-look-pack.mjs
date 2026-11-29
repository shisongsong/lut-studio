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
 * It also checks that `luts-src/<measured>.cube` is exactly the cube committed
 * in `luts-measured/` (title line aside), so a stale bake cannot ship.
 */
import { readFileSync } from 'node:fs';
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

// ---- luts-src is the committed measured cube ------------------------------
for (const { look } of measured) {
  const read9 = (file) => {
    const text = readFileSync(file, 'utf8');
    return text.split(/\r?\n/).filter((line) => /^[-+]?[\d.]/.test(line.trim()));
  };
  const src = read9(join(ROOT, 'luts-src', `${look.id}.cube`));
  const measuredCube = read9(join(ROOT, 'luts-measured', `${look.id}.cube`));
  check(`${look.id}: luts-src matches luts-measured`, src.length === measuredCube.length && src.every((v, i) => v === measuredCube[i]),
    `${src.length} vs ${measuredCube.length} values`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
