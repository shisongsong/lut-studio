#!/usr/bin/env node
/**
 * Build Camera Raw / Lightroom "Look" profiles (.xmp) from luts-src cubes.
 *
 * The format is the Adobe enhanced-profile XMP: a crs:PresetType="Look"
 * profile carrying a 3D RGB table in crs:RGBTable / crs:Table_<md5> (the DNG
 * big-table serialization of dng_rgb_table, sRGB primaries + sRGB encoding).
 * Node order is R-slowest / B-fastest; values are uint16 deltas from the neutral
 * identity ramp. No Adobe software is needed to generate or decode it.
 *
 *   node scripts/build-lightroom-xmp.mjs                # all 64 -> testdata/lightroom-xmp + public sample
 *   node scripts/build-lightroom-xmp.mjs --sample-only  # only the free sample (used in predeploy)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { LOOKS } from '../public/js/looks.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'luts-src');
const FULL_OUT = join(ROOT, 'testdata', 'lightroom-xmp');
const PUBLIC_OUT = join(ROOT, 'public', 'download', 'lightroom');
const SAMPLE_ID = 'leica-classic';
const SAMPLE_ONLY = process.argv.includes('--sample-only');

const ALPHA = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?`'|()[]{}@%$#";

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
  if (!size || values.length !== size ** 3 * 3) throw new Error(`bad cube (${values.length})`);
  return { size, values };
}

const clamp = (v) => Math.min(1, Math.max(0, v));
const nop = (i, n) => Math.floor((i * 0xffff + Math.floor(n / 2)) / (n - 1));
// Lightroom's DNG RGB table reader tops out at 32 divisions per side; a 33^3
// cube must be resampled to 32^3 or Lightroom lists the profile but ignores the
// look table (only base raw rendering changes remain).
const LR_TABLE_DIVISIONS = 32;

function sampleCube(cube, r, g, b, c) {
  const n = cube.size, v = cube.values;
  const x = clamp(r) * (n - 1), y = clamp(g) * (n - 1), z = clamp(b) * (n - 1);
  const x0 = Math.min(Math.floor(x), n - 2), y0 = Math.min(Math.floor(y), n - 2), z0 = Math.min(Math.floor(z), n - 2);
  const tx = x - x0, ty = y - y0, tz = z - z0;
  const at = (ix, iy, iz) => v[((iz * n + iy) * n + ix) * 3 + c];
  const c00 = at(x0, y0, z0) * (1 - tx) + at(x0 + 1, y0, z0) * tx;
  const c10 = at(x0, y0 + 1, z0) * (1 - tx) + at(x0 + 1, y0 + 1, z0) * tx;
  const c01 = at(x0, y0, z0 + 1) * (1 - tx) + at(x0 + 1, y0, z0 + 1) * tx;
  const c11 = at(x0, y0 + 1, z0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1, z0 + 1) * tx;
  const c0 = c00 * (1 - ty) + c10 * ty;
  const c1 = c01 * (1 - ty) + c11 * ty;
  return c0 * (1 - tz) + c1 * tz;
}

function tableBytes(cube) {
  const n = LR_TABLE_DIVISIONS;
  const body = Buffer.alloc(n * n * n * 6);
  let o = 0;
  for (let ri = 0; ri < n; ri++) {
    for (let gi = 0; gi < n; gi++) {
      for (let bi = 0; bi < n; bi++) {
        const ids = [nop(ri, n), nop(gi, n), nop(bi, n)];
        for (let c = 0; c < 3; c++) {
          const q = Math.round(clamp(sampleCube(cube, ri / (n - 1), gi / (n - 1), bi / (n - 1), c)) * 65535);
          const delta = (q - ids[c] + 65536) & 0xffff;
          body.writeUInt16LE(delta, o);
          o += 2;
        }
      }
    }
  }
  const header = Buffer.alloc(16);
  header.writeUInt32LE(1, 0);
  header.writeUInt32LE(1, 4);
  header.writeUInt32LE(3, 8);
  header.writeUInt32LE(n, 12);
  const tail = Buffer.alloc(28);
  tail.writeUInt32LE(0, 0); // sRGB primaries
  tail.writeUInt32LE(1, 4); // sRGB transfer function
  tail.writeUInt32LE(0, 8); // clip gamut
  tail.writeDoubleLE(0, 12); // min amount
  tail.writeDoubleLE(2, 20); // max amount (0-200 slider)
  return Buffer.concat([header, body, tail]);
}

function b85Encode(buf) {
  let out = '';
  for (let i = 0; i < buf.length; i += 4) {
    const chunk = buf.subarray(i, i + 4);
    const pad = Buffer.alloc(4);
    chunk.copy(pad);
    let v = pad.readUInt32LE(0);
    const nch = chunk.length + 1;
    for (let k = 0; k < nch; k++) {
      out += ALPHA[v % 85];
      v = Math.floor(v / 85);
    }
  }
  return out;
}

const xmlEsc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

function xmpForLook(look) {
  const cube = parseCube(readFileSync(join(SRC, `${look.id}.cube`), 'utf8'));
  const data = tableBytes(cube);
  const md5 = createHash('md5').update(data).digest('hex').toUpperCase();
  const uuid = createHash('md5').update(`lut-studio:look:${look.id}`).digest('hex').toUpperCase();
  const encoded = b85Encode(Buffer.concat([(() => { const b = Buffer.alloc(4); b.writeUInt32LE(data.length, 0); return b; })(), deflateSync(data, { level: 9 })]));
  const name = look.en;
  const description = `${look.en} · ${look.tag} · original recipe, MIT`;
  return `<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000 1.000000, 0000/00/00-00:00:00        ">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
   crs:PresetType="Look"
   crs:Cluster=""
   crs:UUID="${uuid}"
   crs:SupportsAmount="True"
   crs:SupportsColor="True"
   crs:SupportsMonochrome="True"
   crs:SupportsHighDynamicRange="True"
   crs:SupportsNormalDynamicRange="True"
   crs:SupportsSceneReferred="True"
   crs:SupportsOutputReferred="True"
   crs:RequiresRGBTables="False"
   crs:CameraModelRestriction=""
   crs:Copyright=""
   crs:ContactInfo=""
   crs:Version="14.3"
   crs:ProcessVersion="11.0"
   crs:ConvertToGrayscale="False"
   crs:RGBTable="${md5}"
   crs:RGBTableAmount="1"
   crs:Table_${md5}="${encoded}"
   crs:HasSettings="True">
   <crs:Name>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">${xmlEsc(name)}</rdf:li>
    </rdf:Alt>
   </crs:Name>
   <crs:Group>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">LUT ARCHIVE</rdf:li>
    </rdf:Alt>
   </crs:Group>
   <crs:ShortName>
    <rdf:Alt>
     <rdf:li xml:lang="x-default"/>
    </rdf:Alt>
   </crs:ShortName>
   <crs:SortName>
    <rdf:Alt>
     <rdf:li xml:lang="x-default"/>
    </rdf:Alt>
   </crs:SortName>
   <crs:Description>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">${xmlEsc(description)}</rdf:li>
    </rdf:Alt>
   </crs:Description>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
`;
}


function presetXmpForLook(look) {
  const cube = parseCube(readFileSync(join(SRC, `${look.id}.cube`), 'utf8'));
  const data = tableBytes(cube);
  const md5 = createHash('md5').update(data).digest('hex').toUpperCase();
  const presetUuid = createHash('md5').update(`lut-studio:preset:${look.id}`).digest('hex').toUpperCase();
  const lookUuid = createHash('md5').update(`lut-studio:look:${look.id}`).digest('hex').toUpperCase();
  const encoded = b85Encode(Buffer.concat([(() => { const b = Buffer.alloc(4); b.writeUInt32LE(data.length, 0); return b; })(), deflateSync(data, { level: 9 })]));
  const name = xmlEsc(look.en);
  const description = xmlEsc(`${look.en} · ${look.tag} · original recipe, MIT`);
  return `<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000 1.000000, 0000/00/00-00:00:00        ">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
   crs:PresetType="Normal"
   crs:Cluster="LUT ARCHIVE"
   crs:UUID="${presetUuid}"
   crs:SupportsAmount2="True"
   crs:SupportsAmount="True"
   crs:SupportsColor="True"
   crs:SupportsMonochrome="True"
   crs:SupportsHighDynamicRange="True"
   crs:SupportsNormalDynamicRange="True"
   crs:SupportsSceneReferred="True"
   crs:SupportsOutputReferred="True"
   crs:RequiresRGBTables="False"
   crs:CameraModelRestriction=""
   crs:Copyright=""
   crs:ContactInfo=""
   crs:Version="14.3"
   crs:ProcessVersion="11.0"
   crs:Table_${md5}="${encoded}"
   crs:HasSettings="True">
   <crs:Name>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">${name}</rdf:li>
    </rdf:Alt>
   </crs:Name>
   <crs:ShortName>
    <rdf:Alt>
     <rdf:li xml:lang="x-default"/>
    </rdf:Alt>
   </crs:ShortName>
   <crs:SortName>
    <rdf:Alt>
     <rdf:li xml:lang="x-default"/>
    </rdf:Alt>
   </crs:SortName>
   <crs:Group>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">LUT ARCHIVE</rdf:li>
    </rdf:Alt>
   </crs:Group>
   <crs:Description>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">${description}</rdf:li>
    </rdf:Alt>
   </crs:Description>
   <crs:Look>
    <rdf:Description
     crs:Name="${name}"
     crs:Amount="1.000000"
     crs:UUID="${lookUuid}"
     crs:SupportsAmount="true"
     crs:SupportsMonochrome="false"
     crs:SupportsOutputReferred="true"
     crs:Copyright="">
     <crs:Group>
      <rdf:Alt>
       <rdf:li xml:lang="x-default">LUT ARCHIVE</rdf:li>
      </rdf:Alt>
     </crs:Group>
     <crs:Parameters>
      <rdf:Description
       crs:Version="14.3"
       crs:ProcessVersion="11.0"
       crs:ConvertToGrayscale="False"
       crs:RGBTable="${md5}"
       crs:RGBTableAmount="1"/>
     </crs:Parameters>
    </rdf:Description>
   </crs:Look>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
`;
}

function writeLook(look, outDir) {
  mkdirSync(outDir, { recursive: true });
  const path = join(outDir, `${look.id}.xmp`);
  writeFileSync(path, xmpForLook(look));
  return path;
}

const sample = LOOKS.find((l) => l.id === SAMPLE_ID);
if (!sample) throw new Error('sample look missing');
const samplePath = writeLook(sample, PUBLIC_OUT);
mkdirSync(PUBLIC_OUT, { recursive: true });
const presetPath = join(PUBLIC_OUT, `${SAMPLE_ID}-preset.xmp`);
writeFileSync(presetPath, presetXmpForLook(sample));
console.log(`sample: ${samplePath}`);
console.log(`preset: ${presetPath}`);

if (!SAMPLE_ONLY) {
  for (const look of LOOKS) {
    writeLook(look, FULL_OUT);
  }
  console.log(`wrote ${LOOKS.length} Lightroom profiles to ${FULL_OUT}`);
}
