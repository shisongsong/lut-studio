#!/usr/bin/env node
/**
 * Build the web LUT bundle.
 *
 * Source: ./luts-src — one 33³ .cube per look, generated at build time from the
 * recipes in scripts/looks.mjs by `npm run export:cubes` into a git-ignored
 * working directory. `film-classic` is the exception: it is FilmLab's 65³
 * deepPrint cube, sampled down to the 33³ pack as a fallback and also emitted
 * as `public/luts-film-classic-65.bin.gz` for the runtime.
 *
 * Vendor LUTs (Panasonic/FUJIFILM/Canon/Nikon/Sony) are intentionally NOT
 * included: their terms only allow local personal use, not public
 * redistribution. The app imports user-supplied .cube files instead.
 *
 * Output: public/luts.bin — one LUT_EDGE³ RGBA block per look, in the exact order of
 * LOOKS in public/js/looks.js. 17³ keeps the whole pack under ~1 MB while
 * trilinear filtering keeps the grades smooth.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOKS, LUT_EDGE } from '../public/js/looks.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SRC = join(ROOT, 'luts-src');
const SIZE = LUT_EDGE;

function parseCube(text) {
  const lines = text.split(/\r?\n/);
  let size = 0;
  const values = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const upper = line.toUpperCase();
    if (upper.startsWith('TITLE')) continue;
    if (upper.startsWith('LUT_3D_SIZE')) { size = Number(line.split(/\s+/)[1]); continue; }
    if (upper.startsWith('DOMAIN_')) continue;
    if (/^[-+]?[\d.]/.test(line)) {
      const p = line.split(/\s+/);
      if (p.length >= 3) values.push(Number(p[0]), Number(p[1]), Number(p[2]));
    }
  }
  if (values.length !== size ** 3 * 3) throw new Error(`bad cube (${values.length})`);
  return { size, values };
}

function sample(values, srcSize, x, y, z) {
  const fx = x * (srcSize - 1);
  const fy = y * (srcSize - 1);
  const fz = z * (srcSize - 1);
  const x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz);
  const x1 = Math.min(srcSize - 1, x0 + 1);
  const y1 = Math.min(srcSize - 1, y0 + 1);
  const z1 = Math.min(srcSize - 1, z0 + 1);
  const tx = fx - x0, ty = fy - y0, tz = fz - z0;
  const at = (ix, iy, iz) => ((iz * srcSize + iy) * srcSize + ix) * 3;
  const out = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const c00 = values[at(x0, y0, z0) + c] * (1 - tx) + values[at(x1, y0, z0) + c] * tx;
    const c10 = values[at(x0, y1, z0) + c] * (1 - tx) + values[at(x1, y1, z0) + c] * tx;
    const c01 = values[at(x0, y0, z1) + c] * (1 - tx) + values[at(x1, y0, z1) + c] * tx;
    const c11 = values[at(x0, y1, z1) + c] * (1 - tx) + values[at(x1, y1, z1) + c] * tx;
    const c0 = c00 * (1 - ty) + c10 * ty;
    const c1 = c01 * (1 - ty) + c11 * ty;
    out[c] = c0 * (1 - tz) + c1 * tz;
  }
  return out;
}

// FilmLab's sample65: 4×4×4 cubic B-spline from a 33³ table to a 65³ grid,
// with edge-clamped indices. Applied to every 33³ look as its 65³ display cube.
function upsample65(values) {
  const SRC = 33, DST = 65;
  const out = new Float32Array(DST ** 3 * 3);
  const w = [0, 0, 0, 0];
  const at = (r, g, b) => ((b * SRC + g) * SRC + r) * 3;
  let o = 0;
  for (let b = 0; b < DST; b++) {
    const z = b * (SRC - 1) / (DST - 1), iz = Math.floor(z), tz = z - iz, uz = 1 - tz;
    const wz = [uz * uz * uz / 6, (4 - 6 * tz * tz + 3 * tz * tz * tz) / 6, (4 - 6 * uz * uz + 3 * uz * uz * uz) / 6, tz * tz * tz / 6];
    const izs = [0, 0, 0, 0].map((_, j) => Math.max(0, Math.min(SRC - 1, iz - 1 + j)));
    for (let g = 0; g < DST; g++) {
      const y = g * (SRC - 1) / (DST - 1), iy = Math.floor(y), ty = y - iy, uy = 1 - ty;
      const wy = [uy * uy * uy / 6, (4 - 6 * ty * ty + 3 * ty * ty * ty) / 6, (4 - 6 * uy * uy + 3 * uy * uy * uy) / 6, ty * ty * ty / 6];
      const iys = [0, 0, 0, 0].map((_, j) => Math.max(0, Math.min(SRC - 1, iy - 1 + j)));
      for (let r = 0; r < DST; r++) {
        const x = r * (SRC - 1) / (DST - 1), ix = Math.floor(x), tx = x - ix, ux = 1 - tx;
        const wx = [ux * ux * ux / 6, (4 - 6 * tx * tx + 3 * tx * tx * tx) / 6, (4 - 6 * ux * ux + 3 * ux * ux * ux) / 6, tx * tx * tx / 6];
        const ixs = [0, 0, 0, 0].map((_, j) => Math.max(0, Math.min(SRC - 1, ix - 1 + j)));
        let cr = 0, cg = 0, cb = 0;
        for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) {
          const wyz = wy[j] * wz[k];
          for (let i = 0; i < 4; i++) {
            const ww = wx[i] * wyz;
            const p = at(ixs[i], iys[j], izs[k]);
            cr += values[p] * ww; cg += values[p + 1] * ww; cb += values[p + 2] * ww;
          }
        }
        out[o++] = cr; out[o++] = cg; out[o++] = cb;
      }
    }
  }
  return out;
}

const perLut = SIZE ** 3 * 4;
const out = Buffer.alloc(LOOKS.length * perLut);

LOOKS.forEach((look, index) => {
  const { size, values } = parseCube(readFileSync(join(SRC, `${look.id}.cube`), 'utf8'));
  const base = index * perLut;
  for (let b = 0; b < SIZE; b++) {
    for (let g = 0; g < SIZE; g++) {
      for (let r = 0; r < SIZE; r++) {
        const [cr, cg, cb] = sample(values, size, r / (SIZE - 1), g / (SIZE - 1), b / (SIZE - 1));
        const o = base + (((b * SIZE + g) * SIZE + r) * 4);
        out[o] = Math.max(0, Math.min(255, Math.round(cr * 255)));
        out[o + 1] = Math.max(0, Math.min(255, Math.round(cg * 255)));
        out[o + 2] = Math.max(0, Math.min(255, Math.round(cb * 255)));
        out[o + 3] = 255;
      }
    }
  }
  console.log('baked', look.id);
});

/*
 * Store the cubes delta-encoded along the fastest axis, behind a small header.
 *
 * A LUT is a smooth 3D gradient, so neighbouring samples differ by a few code
 * values: storing those differences instead of the values shrinks the gzipped
 * pack from ~4.2 MB to ~1.3 MB at 33^3 with no loss at all (the decoder adds
 * them back). The header also lets the loader reject a stale or mismatched
 * bundle instead of feeding garbage to the shader — a version skew here is what
 * produced the "rainbow" frames earlier.
 *
 * Layout: "LUTD" | u8 edge | u8 format(1 = delta) | u16 looks | u32 reserved
 */
const HEADER = 8;
const body = Buffer.alloc(out.length);
const rowBytes = SIZE * 4;
for (let look = 0; look < LOOKS.length; look++) {
  const base = look * perLut;
  for (let row = 0; row < SIZE * SIZE; row++) {
    const o = base + row * rowBytes;
    for (let c = 0; c < 4; c++) body[o + c] = out[o + c];
    for (let x = 1; x < SIZE; x++) {
      const i = o + x * 4;
      for (let c = 0; c < 3; c++) body[i + c] = (out[i + c] - out[i - 4 + c]) & 0xff;
      body[i + 3] = 0; // alpha is constant 255
    }
  }
}
const header = Buffer.alloc(HEADER);
header.write('LUTD', 0, 'latin1');
header.writeUInt8(SIZE, 4);
header.writeUInt8(1, 5);
header.writeUInt16LE(LOOKS.length, 6);
const pack = Buffer.concat([header, body]);

mkdirSync(join(ROOT, 'public'), { recursive: true });
const target = join(ROOT, 'public', 'luts.bin');
writeFileSync(target, pack);
console.log(`\nwrote ${target} · ${LOOKS.length} looks · ${SIZE}³ · delta-coded · ${(pack.length / 1024).toFixed(0)} KB`);

// 65³ display cubes for every look, loaded lazily per look by the page.
// film-classic is FilmLab's exact deepPrint 65³; the other 63 are the same
// 33³ nodes passed through FilmLab's cubic B-spline sample65. Each file is
// delta-coded RGBA + gzip (~10-20 KB), so selecting a look upgrades its
// interpolation without inflating the initial pack.
{
  const dir = join(ROOT, 'public', 'luts65');
  mkdirSync(dir, { recursive: true });
  let total = 0;
  const hashes = {};
  for (const look of LOOKS) {
    const { size, values } = parseCube(readFileSync(join(SRC, `${look.id}.cube`), 'utf8'));
    const S = 65;
    let src;
    if (size === S) {
      src = values; // film-classic: already the FilmLab deep65 cube
    } else if (size === 33) {
      src = upsample65(values);
    } else {
      throw new Error(`${look.id}: unsupported LUT size ${size}`);
    }
    const rgba = Buffer.alloc(S ** 3 * 4);
    for (let i = 0; i < S ** 3; i++) {
      const o = i * 4, v = i * 3;
      rgba[o] = Math.max(0, Math.min(255, Math.round(src[v] * 255)));
      rgba[o + 1] = Math.max(0, Math.min(255, Math.round(src[v + 1] * 255)));
      rgba[o + 2] = Math.max(0, Math.min(255, Math.round(src[v + 2] * 255)));
      rgba[o + 3] = 255;
    }
    const delta = Buffer.alloc(S ** 3 * 4);
    const rowBytes = S * 4;
    for (let row = 0; row < S * S; row++) {
      const o = row * rowBytes;
      for (let c = 0; c < 4; c++) delta[o + c] = rgba[o + c];
      for (let x = 1; x < S; x++) {
        const i = o + x * 4;
        for (let c = 0; c < 3; c++) delta[i + c] = (rgba[i + c] - rgba[i - 4 + c]) & 0xff;
        delta[i + 3] = 0;
      }
    }
    const gz = gzipSync(delta, { level: 9 });
    writeFileSync(join(dir, `${look.id}.bin.gz`), gz);
    hashes[look.id] = createHash('sha256').update(gz).digest('hex').slice(0, 8);
    total += gz.length;
  }
  const mapPath = join(ROOT, 'public', 'js', 'luts65-versions.js');
  writeFileSync(mapPath, `export const LUT65_VERSIONS = ${JSON.stringify(hashes, null, 0)};\n`);
  console.log(`wrote ${dir}/ · ${LOOKS.length} × 65³ display cubes · ${(total / 1024).toFixed(0)} KB gz`);
  console.log(`wrote ${mapPath}`);
}
