/**
 * FilmLab's film-classic LUT chain, ported from MakeLUT.cpp:
 *   1. smoothColor()  — 33³ node-level correction of the grey-blue→orange edge
 *   2. sample65()     — cubic B-spline resampling 33³ → 65³
 *   3. deepPrint()    — luminance / red-green / blue-green print separation
 *
 * The original 33³ cube is the one shipped with FilmLab (assets/filmlab).
 * The output is the exact FilmLab "Film Classic - Deep Print" 65³ cube.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const N = 33, M = 65;

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const square = (x) => x * x;
const softplus = (x, w) => w * Math.log1p(Math.exp(x / w));
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const luma = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
const ease = (start, end, value) => {
  const x = clamp((value - start) / (end - start), 0, 1);
  return x * x * x * (10 + x * (6 * x - 15));
};
const limitChange = (x) => {
  const t = Math.abs(x);
  const v = t - softplus(t - 11, 1.24) + softplus(-11, 1.24);
  return x < 0 ? -v : v;
};
const index33 = (r, g, b) => r + N * (g + N * b);

function parseCube(text) {
  const rows = [];
  let size = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    const t = line.split(/\s+/);
    if (t[0] === 'TITLE' || t[0] === 'DOMAIN_MIN' || t[0] === 'DOMAIN_MAX') continue;
    if (t[0] === 'LUT_3D_SIZE') { size = Number(t[1]); continue; }
    rows.push([Number(t[0]) * 255, Number(t[1]) * 255, Number(t[2]) * 255]);
  }
  if (size !== N || rows.length !== N * N * N) throw new Error(`expected a ${N}³ cube, got size=${size} rows=${rows.length}`);
  return rows;
}

function writeCube(title, n, digits, map) {
  const lines = [`TITLE "${title}"`, `LUT_3D_SIZE ${n}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const p = [255 * r / (n - 1), 255 * g / (n - 1), 255 * b / (n - 1)];
        const v = map(p, r, g, b).map((x) => clamp(x / 255, 0, 1).toFixed(digits));
        lines.push(v.join(' '));
      }
    }
  }
  return lines.join('\n') + '\n';
}

function smoothColor(input, original) {
  const [r, g, b] = input;
  const d = r - b, y = luma(input), tint = g - (0.53 * r + 0.47 * b);
  const w = ease(50, 89, y) * ease(164, 120, y) * ease(40, 14, Math.abs(tint + 2))
    * ease(-74, -43, d) * ease(8, 35, r);
  const warm = ease(132, 44, d);

  let dg = -12.85 + 0.105 * (y - 115) + 0.15 * (d + 46) - 0.20 * softplus(d - 33, 10);
  let dr = dg + 1.9 + 0.091 * (d + 46) + 0.00045 * square(softplus(d + 6, 6));
  let db = dg - 1.45 - 0.091 * (d + 46) + 0.00024 * square(softplus(d - 17, 6));
  const f = ease(-48, -3, d) * ease(110, 43, d) * (0.58 + 0.42 * ease(6, -6, tint));
  dr -= 2.2 * f * 1.35;
  dg += 0.72 * f * 1.35;
  db -= 0.85 * f * 1.35;

  const r0 = original[0] - r, g0 = original[1] - g, b0 = original[2] - b;
  const wr = w * warm * ease(1, 27, b);
  const wg = w * warm * ease(0, 32, b);
  const wb = w * warm * ease(21, 52, b);

  const orange = ease(34, 94, d) * ease(149, 113, d) * ease(103, 83, y) * ease(0, 17, b);
  const shoulder = 4.6 + 0.156 * b + 0.085 * (y - 84);
  let rs = r0 + wr * (dr - r0);
  rs -= 0.90 * orange * w * softplus(rs - shoulder, 0.6);

  const rr = r + rs, gg = g + g0 + wg * (dg - g0), bb = b + b0 + wb * (db - b0);
  return [
    r + r0 + limitChange(rr - r - r0),
    g + g0 + limitChange(gg - g - g0),
    b + b0 + limitChange(bb - b - b0),
  ];
}

function sample65(lut, r, g, b) {
  const pos = [r, g, b];
  const weight = [[], [], []], ix = [[], [], []];
  for (let a = 0; a < 3; a++) {
    const x = pos[a] * (N - 1) / (M - 1);
    const i = Math.floor(x);
    const t = x - i, u = 1 - t;
    for (let j = 0; j < 4; j++) ix[a][j] = clamp(i - 1 + j, 0, N - 1);
    weight[a][0] = u * u * u / 6;
    weight[a][1] = (4 - 6 * t * t + 3 * t * t * t) / 6;
    weight[a][2] = (4 - 6 * u * u + 3 * u * u * u) / 6;
    weight[a][3] = t * t * t / 6;
  }
  const sum = [0, 0, 0];
  for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const v = lut[index33(ix[0][i], ix[1][j], ix[2][k])];
    const w = weight[0][i] * weight[1][j] * weight[2][k];
    for (let c = 0; c < 3; c++) sum[c] += v[c] * w;
  }
  return sum;
}

function softRange(x, low, high, width) {
  return low + softplus(x - low, width) - softplus(x - high, width);
}

function deepPrint(input, base) {
  const [r, g, b] = base;
  const y = luma(base);
  const highlight = sigmoid((y - 130) / 17), toe = sigmoid((y - 56) / 19);
  const cool = input[2] - input[0];
  const transition = 4 * Math.tanh((cool - 18) / 42) * sigmoid((y - 76) / 14) * sigmoid((135 - y) / 12);
  const edge = Math.exp(-square((r - b - 19) / 58)) * sigmoid((y - 65) / 16) * sigmoid((135 - y) / 10);
  const yOut = 20.5 + 0.278 * y + 1.344 * softplus(y - 64, 14) - 1.39 * softplus(y - 173, 13)
    + 1.47 * transition - 1.80 * edge;
  const rg = (r - g) * 1.02 + (19.5 * Math.tanh((r - b) / 71) - 5.5) * (0.37 + 0.63 * toe)
    + 11.5 * highlight - 1.9 * edge;
  const bg = (b - g) * 1.01 + 3.6 * Math.tanh((r - b) / 112) + 8.8 - 5.6 * toe
    - 17 * highlight - 3.3 * edge;
  const green = yOut - 0.2126 * rg - 0.0722 * bg;
  return [softRange(green + rg, 10, 249, 9), softRange(green, 11, 244, 8), softRange(green + bg, 11, 238, 9)];
}

export function filmLabLuts(originalText) {
  const original = parseCube(originalText);
  const smooth = writeCube('Film Classic - Smooth', N, 7, (p, r, g, b) => smoothColor(p, original[index33(r, g, b)]));
  // FilmLab reads the 7-decimal smooth cube back before the B-spline stage.
  const smoothTable = parseCube(smooth);
  const deep = writeCube('Film Classic - Deep Print', M, 8, (p, r, g, b) => deepPrint(p, sample65(smoothTable, r, g, b)));
  return { smooth, deep };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const src = readFileSync(join(ROOT, 'assets', 'filmlab', 'film-classic.cube'), 'utf8');
  const { smooth, deep } = filmLabLuts(src);
  const [smoothOut, deepOut] = process.argv.slice(2);
  if (smoothOut) { const { writeFileSync } = await import('node:fs'); writeFileSync(smoothOut, smooth); }
  if (deepOut) { const { writeFileSync } = await import('node:fs'); writeFileSync(deepOut, deep); }
  if (!smoothOut && !deepOut) console.log('usage: node scripts/filmlab-lut.mjs [smooth33.cube] [deep65.cube]');
}
