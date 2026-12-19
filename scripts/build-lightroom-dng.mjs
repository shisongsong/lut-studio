#!/usr/bin/env node
/**
 * Build a mobile-compatible Lightroom "preset carrier" DNG for each look.
 *
 * Lightroom mobile (Android/iOS) can import a DNG photo whose embedded XMP
 * carries an inline crs:Look + RGBTable. Opening the DNG shows the look; the
 * user taps "Create Preset" with "Profile" ticked to save it under Presets >
 * Yours, and it then applies to any photo. This avoids the desktop-only
 * Camera Raw profile import path.
 *
 *   node scripts/build-lightroom-dng.mjs --sample-only   # leica-classic.dng -> public/download/lightroom
 *   node scripts/build-lightroom-dng.mjs                # all 64 -> testdata/lightroom-dng + sample
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { LOOKS } from '../public/js/looks.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'luts-src');
const FULL_OUT = join(ROOT, 'testdata', 'lightroom-dng');
const PUBLIC_OUT = join(ROOT, 'public', 'download', 'lightroom');
const SAMPLE_ID = 'leica-classic';
const SAMPLE_ONLY = process.argv.includes('--sample-only');
const ALPHA = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?`'|()[]{}@%$#";

function parseCube(text) {
  let size = 0;
  const values = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const upper = line.toUpperCase();
    if (upper.startsWith('TITLE') || upper.startsWith('DOMAIN_')) continue;
    if (upper.startsWith('LUT_3D_SIZE')) { size = Number(line.split(/\s+/)[1]); continue; }
    if (/^[-+]?[\d.]/.test(line)) {
      const p = line.split(/\s+/);
      if (p.length >= 3) values.push(Number(p[0]), Number(p[1]), Number(p[2]));
    }
  }
  if (!size || values.length !== size ** 3 * 3) throw new Error('bad cube');
  return { size, values };
}

const clamp = (v) => Math.min(1, Math.max(0, v));
const nop = (i, n) => Math.floor((i * 0xffff + Math.floor(n / 2)) / (n - 1));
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
          body.writeUInt16LE((q - ids[c] + 65536) & 0xffff, o);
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
  tail.writeUInt32LE(0, 0);
  tail.writeUInt32LE(1, 4);
  tail.writeUInt32LE(0, 8);
  tail.writeDoubleLE(0, 12);
  tail.writeDoubleLE(2, 20);
  return Buffer.concat([header, body, tail]);
}

function b85Encode(buf) {
  let out = '';
  for (let i = 0; i < buf.length; i += 4) {
    const chunk = buf.subarray(i, i + 4);
    const pad = Buffer.alloc(4);
    chunk.copy(pad);
    let v = pad.readUInt32LE(0);
    for (let k = 0; k < chunk.length + 1; k++) {
      out += ALPHA[v % 85];
      v = Math.floor(v / 85);
    }
  }
  return out;
}

const md5Hex = (data) => createHash('md5').update(data).digest('hex').toUpperCase();
const xmlEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

function lookXmp(look, md5, table) {
  const lookUuid = createHash('md5').update(`lut-studio:look:${look.id}`).digest('hex').toUpperCase();
  const docHex = createHash('md5').update(`lut-studio:dng:${look.id}:${md5}`).digest('hex');
  const docId = `${docHex.slice(0, 8)}-${docHex.slice(8, 12)}-${docHex.slice(12, 16)}-${docHex.slice(16, 20)}-${docHex.slice(20)}`;
  const xmp =
`<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:xmpMM="http://ns.adobe.com/xap/1.0/mm/"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
   xmpMM:DocumentID="xmp.did:${docId}"
   xmpMM:InstanceID="xmp.iid:${docId}"
   dc:format="image/dng"
   crs:Version="15.0"
   crs:ProcessVersion="11.0"
   crs:WhiteBalance="As Shot"
   crs:Table_${md5}="${table}"
   crs:HasSettings="True">
   <crs:Look>
    <rdf:Description
     crs:Name="${xmlEsc(look.en)}"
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
${' '.repeat(2048)}
<?xpacket end="w"?>`;
  return Buffer.from(xmp, 'utf8');
}

function srgbToLinear(v) {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function hsvToRgb(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

const PATCHES = [
  [115, 82, 68], [194, 150, 130], [98, 122, 157], [87, 108, 67], [133, 128, 177], [103, 189, 170],
  [214, 126, 44], [80, 91, 166], [193, 90, 99], [94, 60, 108], [157, 188, 64], [224, 163, 46],
  [56, 61, 150], [70, 148, 73], [175, 54, 60], [231, 199, 31], [187, 86, 149], [8, 133, 161],
  [243, 243, 242], [200, 200, 200], [160, 160, 160], [122, 122, 121], [85, 85, 85], [52, 52, 52],
];

function carrierPattern(w, h) {
  const rgb = new Uint8Array(w * h * 3);
  const split = Math.round(h * 0.62);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let c;
      if (y < split) {
        const hue = (x / w) * 360;
        const sat = 0.15 + 0.8 * (y / split);
        const val = 0.95 - 0.25 * (x / w);
        c = hsvToRgb(hue, sat, val);
      } else {
        const cols = 6, rows = 4, pad = 6;
        const cellW = w / cols, cellH = (h - split) / rows;
        const cx = Math.floor(x / cellW), cy = Math.floor((y - split) / cellH);
        const lx = x - cx * cellW, ly = (y - split) - cy * cellH;
        if (lx < pad || ly < pad || lx > cellW - pad || ly > cellH - pad) c = [232, 230, 226];
        else c = PATCHES[(cy * cols + cx) % PATCHES.length];
      }
      const o = (y * w + x) * 3;
      rgb[o] = c[0]; rgb[o + 1] = c[1]; rgb[o + 2] = c[2];
    }
  }
  return rgb;
}

function resizeRgb(rgb, w, h, tw, th) {
  const out = new Uint8Array(tw * th * 3);
  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const sx = Math.min(w - 1, Math.floor((x + 0.5) * w / tw));
      const sy = Math.min(h - 1, Math.floor((y + 0.5) * h / th));
      const si = (sy * w + sx) * 3, di = (y * tw + x) * 3;
      out[di] = rgb[si]; out[di + 1] = rgb[si + 1]; out[di + 2] = rgb[si + 2];
    }
  }
  return out;
}

const TYPES = { BYTE: 1, ASCII: 2, SHORT: 3, LONG: 4, RATIONAL: 5, UNDEFINED: 7, SRATIONAL: 10 };

function encodeValue(typ, v) {
  const code = TYPES[typ];
  if (typ === 'ASCII') {
    const raw = Buffer.alloc(v.length + 1);
    raw.write(v, 0, 'latin1');
    return { code, cnt: raw.length, raw };
  }
  if ((typ === 'BYTE' || typ === 'UNDEFINED') && v instanceof Uint8Array) return { code, cnt: v.length, raw: Buffer.from(v) };
  if (!Array.isArray(v)) v = [v];
  if (typ === 'RATIONAL' || typ === 'SRATIONAL') {
    const raw = Buffer.alloc(v.length * 8);
    v.forEach((pair, i) => {
      if (typ === 'RATIONAL') { raw.writeUInt32LE(pair[0], i * 8); raw.writeUInt32LE(pair[1], i * 8 + 4); }
      else { raw.writeInt32LE(pair[0], i * 8); raw.writeInt32LE(pair[1], i * 8 + 4); }
    });
    return { code, cnt: v.length, raw };
  }
  const sz = typ === 'SHORT' ? 2 : 4;
  const raw = Buffer.alloc(v.length * sz);
  v.forEach((n, i) => (sz === 2 ? raw.writeUInt16LE(n, i * 2) : raw.writeUInt32LE(n, i * 4)));
  return { code, cnt: v.length, raw };
}

function writeDng(rgb8, w, h, thumb8, tw, th, xmpPacket, uniqueSeed) {
  const raw = Buffer.alloc(w * h * 6);
  for (let i = 0; i < w * h * 3; i++) raw.writeUInt16LE(Math.round(srgbToLinear(rgb8[i]) * 65535), i * 2);
  const uid = createHash('md5').update(uniqueSeed).digest();
  const cm = [31336, -16168, -4907, -9787, 19161, 335, 721, -2291, 14054].map((v) => [v, 10000]);
  const ifd0 = [
    [254, 'LONG', 1], [256, 'LONG', tw], [257, 'LONG', th], [258, 'SHORT', [8, 8, 8]], [259, 'SHORT', 1],
    [262, 'SHORT', 2], [273, 'LONG', 'THUMB_OFF'], [274, 'SHORT', 1], [277, 'SHORT', 3], [278, 'LONG', th],
    [279, 'LONG', thumb8.length], [284, 'SHORT', 1], [305, 'ASCII', 'LUT ARCHIVE DNG carrier'],
    [330, 'LONG', 'SUBIFD_OFF'], [700, 'BYTE', xmpPacket],
    [50706, 'BYTE', Buffer.from([1, 4, 0, 0])], [50707, 'BYTE', Buffer.from([1, 1, 0, 0])], [50708, 'ASCII', 'JPEG'],
    [50721, 'SRATIONAL', cm], [50727, 'RATIONAL', [[1, 1], [1, 1], [1, 1]]],
    [50729, 'RATIONAL', [[345700, 1000000], [358500, 1000000]]], [50730, 'SRATIONAL', [[0, 100]]],
    [50731, 'RATIONAL', [[1, 1]]], [50732, 'RATIONAL', [[1, 1]]], [50734, 'RATIONAL', [[1, 1]]],
    [50739, 'RATIONAL', [[1, 1]]], [50778, 'SHORT', 0], [50781, 'BYTE', uid], [50879, 'SHORT', 1],
    [50936, 'ASCII', 'Embedded'], [50941, 'LONG', 0],
  ];
  const sub = [
    [254, 'LONG', 0], [256, 'LONG', w], [257, 'LONG', h], [258, 'SHORT', [16, 16, 16]], [259, 'SHORT', 1],
    [262, 'SHORT', 34892], [273, 'LONG', 'RAW_OFF'], [277, 'SHORT', 3], [278, 'LONG', h],
    [279, 'LONG', raw.length], [284, 'SHORT', 1], [50713, 'SHORT', [1, 1]],
    [50714, 'RATIONAL', [[0, 1], [0, 1], [0, 1]]], [50717, 'SHORT', [65535, 65535, 65535]],
    [50718, 'RATIONAL', [[1, 1], [1, 1]]], [50719, 'RATIONAL', [[0, 1], [0, 1]]],
    [50720, 'RATIONAL', [[w, 1], [h, 1]]], [50780, 'RATIONAL', [[1, 1]]], [50829, 'LONG', [0, 0, h, w]],
  ];
  const isFix = (e) => typeof e[2] === 'string' && e[1] !== 'ASCII';
  const ifdSize = (entries) => {
    let size = 2 + 12 * entries.length + 4;
    for (const e of entries) {
      if (isFix(e)) continue;
      const ev = encodeValue(e[1], e[2]);
      if (ev.raw.length > 4) size += ev.raw.length + (ev.raw.length & 1);
    }
    return size;
  };
  const offIfd0 = 8;
  let offSub = offIfd0 + ifdSize(ifd0); offSub += offSub & 1;
  let offThumb = offSub + ifdSize(sub); offThumb += offThumb & 1;
  let offRaw = offThumb + thumb8.length; offRaw += offRaw & 1;
  const fix = { THUMB_OFF: offThumb, SUBIFD_OFF: offSub, RAW_OFF: offRaw };
  const buildIfd = (entries, start) => {
    entries = entries.slice().sort((a, b) => a[0] - b[0]);
    const n = entries.length;
    const dataOff = start + 2 + 12 * n + 4;
    const body = Buffer.alloc(2 + 12 * n + 4);
    body.writeUInt16LE(n, 0);
    const extra = [];
    let extraLen = 0;
    entries.forEach((e, k) => {
      const val = isFix(e) ? fix[e[2]] : e[2];
      const ev = encodeValue(e[1], val);
      const p = 2 + 12 * k;
      body.writeUInt16LE(e[0], p);
      body.writeUInt16LE(ev.code, p + 2);
      body.writeUInt32LE(ev.cnt, p + 4);
      if (ev.raw.length <= 4) body.set(ev.raw, p + 8);
      else {
        body.writeUInt32LE(dataOff + extraLen, p + 8);
        extra.push(ev.raw);
        extraLen += ev.raw.length;
        if (ev.raw.length & 1) { extra.push(Buffer.alloc(1)); extraLen += 1; }
      }
    });
    return Buffer.concat([body, ...extra]);
  };
  const a = buildIfd(ifd0, offIfd0);
  const b = buildIfd(sub, offSub);
  const out = Buffer.alloc(offRaw + raw.length);
  out.set([0x49, 0x49, 0x2a, 0x00], 0);
  out.writeUInt32LE(offIfd0, 4);
  a.copy(out, offIfd0);
  b.copy(out, offSub);
  Buffer.from(thumb8).copy(out, offThumb);
  raw.copy(out, offRaw);
  return out;
}

function dngForLook(look) {
  const cube = parseCube(readFileSync(join(SRC, `${look.id}.cube`), 'utf8'));
  const data = tableBytes(cube);
  const md5 = md5Hex(data);
  const len = Buffer.alloc(4);
  len.writeUInt32LE(data.length, 0);
  const table = b85Encode(Buffer.concat([len, deflateSync(data, { level: 9 })]));
  const xmp = lookXmp(look, md5, table);
  const w = 512, h = 320, tw = 256, th = 160;
  const rgb = carrierPattern(w, h);
  const thumb = resizeRgb(rgb, w, h, tw, th);
  return writeDng(rgb, w, h, thumb, tw, th, xmp, `lut-studio-dng:${look.id}:${md5}`);
}

const sample = LOOKS.find((l) => l.id === SAMPLE_ID);
if (!sample) throw new Error('sample look missing');
mkdirSync(PUBLIC_OUT, { recursive: true });
const samplePath = join(PUBLIC_OUT, `${SAMPLE_ID}.dng`);
writeFileSync(samplePath, dngForLook(sample));
console.log(`sample: ${samplePath}`);

if (!SAMPLE_ONLY) {
  mkdirSync(FULL_OUT, { recursive: true });
  for (const look of LOOKS) writeFileSync(join(FULL_OUT, `${look.id}.dng`), dngForLook(look));
  console.log(`wrote ${LOOKS.length} Lightroom DNG carriers to ${FULL_OUT}`);
}
