#!/usr/bin/env node
/**
 * Export the look recipes to standard .cube files.
 *
 * Writes one 33³ `.cube` per look into `luts-src/` (git-ignored), named
 * `<id>.cube`, at build/deploy time. Ready-made cube files are NOT committed to
 * the repository; the generated files feed `build:luts`, `build:cubes` and
 * `build:zip` during predeploy.
 *
 * The output is deterministic: values are quantised to 5 decimals, exactly the
 * precision the original hand-made cubes used, so re-running this script is a
 * no-op for existing files.
 *
 * Looks flagged `measured: true` in looks.mjs are not generated from a recipe:
 * their fitted source data lives in scripts/measured-luts.mjs (compressed),
 * and is expanded here with the TITLE line set to the display name.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRADES, gradeLook } from './looks.mjs';
import { measuredCubeText } from './measured-luts.mjs';
import { filmLabLuts } from './filmlab-lut.mjs';
import { LOOKS } from '../public/js/looks.js';

const SIZE = 33;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const OUT = join(ROOT, 'luts-src');

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const fmt = (v) => clamp01(v).toFixed(5);

const byId = new Map(GRADES.map((g) => [g.id, g]));

mkdirSync(OUT, { recursive: true });
const filmLabOriginal = join(ROOT, 'assets', 'filmlab', 'film-classic.cube');
for (const look of LOOKS) {
  if (look.id === 'film-classic') {
    // FilmLab's own chain: smoothColor 33³ -> cubic B-spline 65³ -> deepPrint.
    const { deep } = filmLabLuts(readFileSync(filmLabOriginal, 'utf8'));
    writeFileSync(join(OUT, `${look.id}.cube`), deep);
    console.log('generated FilmLab deep65 luts-src/' + look.id + '.cube');
    continue;
  }
  const grade = byId.get(look.id);
  if (!grade) throw new Error(`no recipe for ${look.id}`);
  if (grade.measured) {
    writeFileSync(join(OUT, `${look.id}.cube`), measuredCubeText(look.id, look.name));
    console.log('generated measured luts-src/' + look.id + '.cube');
    continue;
  }
  const grid = new Float32Array(SIZE * SIZE * SIZE * 3);
  for (let b = 0; b < SIZE; b++) {
    for (let g = 0; g < SIZE; g++) {
      for (let r = 0; r < SIZE; r++) {
        const [cr, cg, cb] = gradeLook(grade, [r / (SIZE - 1), g / (SIZE - 1), b / (SIZE - 1)]);
        const o = ((b * SIZE + g) * SIZE + r) * 3;
        grid[o] = cr; grid[o + 1] = cg; grid[o + 2] = cb;
      }
    }
  }
  // Three light 6-neighbour regularisation passes over interior nodes. The
  // recipes contain nonlinear hue lobes and soft gamut limits; smoothing the 3D
  // table removes node-to-node acceleration (visible as faint colour contour
  // lines in large defocused gradients) while preserving edges and endpoints.
  // Endpoints stay pinned so white/black behaviour is untouched.
  let gridCur = grid;
  const W = 0.30;
  for (let pass = 0; pass < 3; pass++) {
    const next = new Float32Array(gridCur.length);
    for (let b = 0; b < SIZE; b++) for (let g = 0; g < SIZE; g++) for (let r = 0; r < SIZE; r++) {
      const o = ((b * SIZE + g) * SIZE + r) * 3;
      if (r === 0 || r === SIZE - 1 || g === 0 || g === SIZE - 1 || b === 0 || b === SIZE - 1) {
        next[o] = gridCur[o]; next[o + 1] = gridCur[o + 1]; next[o + 2] = gridCur[o + 2];
        continue;
      }
      const nb = [
        o - 3, o + 3,
        o - SIZE * 3, o + SIZE * 3,
        o - SIZE * SIZE * 3, o + SIZE * SIZE * 3,
      ];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (const n of nb) sum += gridCur[n + c];
        next[o + c] = gridCur[o + c] * (1 - W) + (sum / 6) * W;
      }
    }
    gridCur = next;
  }
  const smooth = gridCur;
  const lines = [
    `TITLE "${look.name}"`,
    `LUT_3D_SIZE ${SIZE}`,
    'DOMAIN_MIN 0 0 0',
    'DOMAIN_MAX 1 1 1',
  ];
  for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
    lines.push(`${fmt(smooth[i * 3])} ${fmt(smooth[i * 3 + 1])} ${fmt(smooth[i * 3 + 2])}`);
  }
  writeFileSync(join(OUT, `${look.id}.cube`), lines.join('\n') + '\n');
  console.log('wrote luts-src/' + look.id + '.cube');
}
console.log(`\n${LOOKS.length} cubes in ${OUT}`);
