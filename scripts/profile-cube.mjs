#!/usr/bin/env node
// Profile a .cube LUT: what it actually does to greys and to a few hues.
//
// This is the measuring stick behind every look page's copy. The pages describe
// what the shipped file does, not what the recipe was supposed to do — so the
// numbers come from the file itself: a neutral grey ramp for the tone response
// (lift, contrast slope, white point, cast) and a hue ring for the colour
// response (chroma gain and hue shift per hue family).
//
//   node scripts/profile-cube.mjs luts-src/kodak-gold-200.cube [more.cube ...]
//
// No dependencies. Reads LUT_3D_SIZE / DOMAIN_MIN / DOMAIN_MAX, interpolates
// trilinearly (the same way the GPU does), converts sRGB to CIELAB (D65) for the
// chroma and hue numbers. Values are the ones quoted in the page copy.
import { readFileSync } from 'node:fs';

function loadCube(path) {
  let size = 0;
  let domainMin = [0, 0, 0];
  let domainMax = [1, 1, 1];
  const values = [];
  for (const rawLine of readFileSync(path, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts[0] === 'LUT_3D_SIZE') size = Number(parts[1]);
    else if (parts[0] === 'DOMAIN_MIN') domainMin = parts.slice(1, 4).map(Number);
    else if (parts[0] === 'DOMAIN_MAX') domainMax = parts.slice(1, 4).map(Number);
    else if (/^-?\d/.test(parts[0]) && parts.length >= 3) {
      values.push([Number(parts[0]), Number(parts[1]), Number(parts[2])]);
    }
  }
  if (!size) throw new Error(`${path}: no LUT_3D_SIZE`);
  return { size, domainMin, domainMax, values };
}

function sample(cube, rgb) {
  const { size, domainMin, domainMax, values } = cube;
  const p = rgb.map((v, i) => {
    const t = ((v - domainMin[i]) / (domainMax[i] - domainMin[i])) * (size - 1);
    return Math.min(Math.max(t, 0), size - 1 - 1e-9);
  });
  const i = p.map(Math.floor);
  const f = p.map((v, k) => v - i[k]);
  const at = (a, b, c) => values[(c * size + b) * size + a];
  const out = [0, 0, 0];
  for (let j = 0; j < 3; j++) {
    const c00 = at(i[0], i[1], i[2])[j] * (1 - f[0]) + at(i[0] + 1, i[1], i[2])[j] * f[0];
    const c01 = at(i[0], i[1], i[2] + 1)[j] * (1 - f[0]) + at(i[0] + 1, i[1], i[2] + 1)[j] * f[0];
    const c10 = at(i[0], i[1] + 1, i[2])[j] * (1 - f[0]) + at(i[0] + 1, i[1] + 1, i[2])[j] * f[0];
    const c11 = at(i[0], i[1] + 1, i[2] + 1)[j] * (1 - f[0]) + at(i[0] + 1, i[1] + 1, i[2] + 1)[j] * f[0];
    out[j] = (c00 * (1 - f[1]) + c10 * f[1]) * (1 - f[2]) + (c01 * (1 - f[1]) + c11 * f[1]) * f[2];
  }
  return out;
}

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

function lab(rgb) {
  const [r, g, b] = rgb.map(srgbToLinear);
  const X = r * 0.4124 + g * 0.3576 + b * 0.1805;
  const Y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const Z = r * 0.0193 + g * 0.1192 + b * 0.9505;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X / 0.95047);
  const fy = f(Y / 1.0);
  const fz = f(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  const table = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]];
  return table[i % 6];
}

const pct = (v) => Math.round(v * 255);
const f1 = (v) => v.toFixed(1);

for (const path of process.argv.slice(2)) {
  const cube = loadCube(path);
  console.log(`\n== ${path} (${cube.size}³)`);
  console.log('  grey ramp:');
  for (const v of [0, 0.125, 0.25, 0.5, 0.729, 0.941, 1]) {
    const o = sample(cube, [v, v, v]);
    const [L, a, b] = lab(o);
    console.log(`    ${String(pct(v)).padStart(3)} -> (${pct(o[0])},${pct(o[1])},${pct(o[2])})  L*=${f1(L)} a*=${f1(a)} b*=${f1(b)}`);
  }
  const lo = sample(cube, [0.25, 0.25, 0.25])[0];
  const hi = sample(cube, [0.75, 0.75, 0.75])[0];
  console.log(`  contrast: 64 -> ${pct(lo)}, 191 -> ${pct(hi)} (slope ${f1((hi - lo) / 0.5)})`);
  console.log('  hue ring (45 % saturation, 60 % value):');
  for (const [name, h] of [['red', 0], ['skin', 0.08], ['green', 1 / 3], ['blue', 2 / 3]]) {
    const rgb = hsvToRgb(h, 0.45, 0.6);
    const out = sample(cube, rgb);
    const [L0, a0, b0] = lab(rgb);
    const [L1, a1, b1] = lab(out);
    const c0 = Math.hypot(a0, b0);
    const c1 = Math.hypot(a1, b1);
    const hueShift = (Math.atan2(b1, a1) - Math.atan2(b0, a0)) * (180 / Math.PI);
    console.log(
      `    ${name.padEnd(5)} chroma ${f1(c0)} -> ${f1(c1)} (x${(c1 / c0).toFixed(2)})  hue ${hueShift >= 0 ? '+' : ''}${f1(hueShift)}°  L* ${f1(L0)} -> ${f1(L1)}`
    );
  }
}
