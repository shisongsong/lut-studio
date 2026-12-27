/**
 * Pure linear-RAW helpers shared by the decode worker and Node tests.
 *
 * flashraw can develop directly to scene-linear half floats (`linear-rgb-f16`).
 * Keeping this data untouched avoids a second per-sample pass through an 8/16-bit
 * sRGB curve and keeps highlight headroom. The helpers below apply EXIF
 * orientation, build the GPU preview, the tone guide and automatic exposure.
 */
import { evStats } from './tone-curve.js';

export const PREVIEW_LONG_EDGE = 4096;
export const GUIDE_LONG_EDGE = 320;

const f32 = new Float32Array(1);
const i32 = new Int32Array(f32.buffer);

/** IEEE half bits → float32 (table built once; 256 KB). */
export const HALF_TO_FLOAT = (() => {
  const table = new Float32Array(65536);
  for (let h = 0; h < 65536; h++) {
    const s = (h & 0x8000) ? -1 : 1;
    const e = (h >> 10) & 0x1f;
    const f = h & 0x3ff;
    if (e === 0) table[h] = s * 6.103515625e-5 * (f / 1024);
    else if (e === 31) table[h] = f ? NaN : s * Infinity;
    else table[h] = s * Math.pow(2, e - 15) * (1 + f / 1024);
  }
  return table;
})();

export function floatToHalf(value) {
  f32[0] = value;
  const x = i32[0];
  let bits = (x >> 16) & 0x8000;
  let m = (x >> 12) & 0x07ff;
  const e = (x >> 23) & 0xff;
  if (e < 103) return bits;
  if (e > 142) { bits |= 0x7c00; return bits; }
  if (e < 113) {
    m |= 0x0800;
    bits |= ((m >> (114 - e)) + ((m >> (113 - e)) & 1)) & 0x7fff;
    return bits;
  }
  bits |= ((e - 112) << 10) | (m >> 1);
  bits += m & 1;
  return bits & 0xffff;
}

/**
 * Apply an EXIF orientation to a half-float RGB frame. Returns the same array
 * for orientation 1 (no copy), otherwise a newly allocated display-oriented
 * frame and its display dimensions.
 */
export function orientLinear(data, w, h, orientation = 1) {
  const o = Number(orientation) || 1;
  if (o === 1) return { data, w, h };
  const swap = o >= 5;
  const dw = swap ? h : w;
  const dh = swap ? w : h;
  const out = new Uint16Array(dw * dh * 3);
  const srow = w * 3;
  if (o === 2) {
    for (let y = 0; y < h; y++) {
      const si = y * srow;
      const di = y * srow;
      for (let x = 0; x < w; x++) {
        const s = si + (w - 1 - x) * 3, d = di + x * 3;
        out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2];
      }
    }
  } else if (o === 3) {
    for (let y = 0; y < h; y++) {
      const si = (h - 1 - y) * srow;
      const di = y * srow;
      for (let x = 0; x < w; x++) {
        const s = si + (w - 1 - x) * 3, d = di + x * 3;
        out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2];
      }
    }
  } else if (o === 4) {
    for (let y = 0; y < h; y++) {
      const si = (h - 1 - y) * srow;
      const di = y * srow;
      for (let x = 0; x < w; x++) {
        const s = si + x * 3, d = di + x * 3;
        out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2];
      }
    }
  } else {
    // 5/6/7/8 rotate the sensor frame by 90°; iterate source pixels so writes
    // stay contiguous along the display rows.
    for (let sy = 0; sy < h; sy++) {
      for (let sx = 0; sx < w; sx++) {
        let x, y;
        if (o === 5) { x = sy; y = sx; }
        else if (o === 6) { x = h - 1 - sy; y = sx; }
        else if (o === 7) { x = h - 1 - sy; y = w - 1 - sx; }
        else { x = sy; y = w - 1 - sx; }
        const s = (sy * w + sx) * 3, d = (y * dw + x) * 3;
        out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2];
      }
    }
  }
  return { data: out, w: dw, h: dh };
}

/** Box-average the linear frame to the GPU preview size (half-float RGB). */
export function buildLinearPreview(data, w, h, longEdge = PREVIEW_LONG_EDGE) {
  const scale = Math.min(1, longEdge / Math.max(w, h));
  if (scale >= 1) return null;
  const dw = Math.max(8, Math.round(w * scale));
  const dh = Math.max(8, Math.round(h * scale));
  const out = new Uint16Array(dw * dh * 3);
  const half = HALF_TO_FLOAT;
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * h / dh);
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / dh));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * w / dw);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / dw));
      let r = 0, g = 0, b = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) {
        let i = (yy * w + x0) * 3;
        for (let xx = x0; xx < x1; xx++) {
          r += half[data[i]]; g += half[data[i + 1]]; b += half[data[i + 2]];
          i += 3; n++;
        }
      }
      const o = (y * dw + x) * 3;
      out[o] = floatToHalf(r / n);
      out[o + 1] = floatToHalf(g / n);
      out[o + 2] = floatToHalf(b / n);
    }
  }
  return { data: out, w: dw, h: dh };
}

/**
 * Scene-EV guide for local tone controls, downscaled from the already-boxed
 * linear preview. Returns the R8 guide, the float EV map and its percentiles.
 */
export function buildLinearGuide(data, w, h, longEdge = GUIDE_LONG_EDGE) {
  const scale = Math.min(1, longEdge / Math.max(w, h));
  const gw = Math.max(8, Math.round(w * scale));
  const gh = Math.max(8, Math.round(h * scale));
  const ev = new Float32Array(gw * gh);
  const evMap = new Float32Array(gw * gh);
  const half = HALF_TO_FLOAT;
  for (let y = 0; y < gh; y++) {
    const y0 = Math.floor(y * h / gh);
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / gh));
    for (let x = 0; x < gw; x++) {
      const x0 = Math.floor(x * w / gw);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / gw));
      let r = 0, g = 0, b = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) {
        let i = (yy * w + x0) * 3;
        for (let xx = x0; xx < x1; xx++) {
          r += half[data[i]]; g += half[data[i + 1]]; b += half[data[i + 2]];
          i += 3; n++;
        }
      }
      const lin = (0.2126 * r + 0.7152 * g + 0.0722 * b) / n;
      const sceneEV = Math.log2(Math.max(lin, 1e-7) / 0.18);
      ev[y * gw + x] = Math.max(-10, Math.min(8, sceneEV));
      evMap[y * gw + x] = Math.max(-10, Math.min(12, sceneEV));
    }
  }
  const radius = Math.max(2, Math.round(Math.min(gw, gh) * 0.035));
  const SIGMA = 0.65;
  const QUANT = 256;
  const wts = new Float32Array(QUANT + 1);
  for (let i = 0; i <= QUANT; i++) {
    const diff = (i / QUANT) * 5.0;
    wts[i] = Math.exp(-(diff * diff) / (2 * SIGMA * SIGMA));
  }
  const tmp = new Float32Array(ev.length);
  const pass = (srcArr, dstArr, horizontal) => {
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const ci = y * gw + x;
        const cv = srcArr[ci];
        let sum = 0, wsum = 0;
        const from = horizontal ? Math.max(0, x - radius) : Math.max(0, y - radius);
        const to = horizontal ? Math.min(gw - 1, x + radius) : Math.min(gh - 1, y + radius);
        for (let n = from; n <= to; n++) {
          const ni = horizontal ? y * gw + n : n * gw + x;
          const q = Math.min(QUANT, Math.round(Math.abs(srcArr[ni] - cv) / 5.0 * QUANT));
          const w = wts[q];
          sum += srcArr[ni] * w;
          wsum += w;
        }
        dstArr[ci] = wsum > 0 ? sum / wsum : cv;
      }
    }
  };
  pass(ev, tmp, true);
  pass(tmp, ev, false);

  const guide = new Uint8Array(gw * gh);
  for (let i = 0; i < guide.length; i++) guide[i] = Math.round(((ev[i] + 10) / 18) * 255);
  const scene = evStats(evMap, { linear: true });
  return { data: guide, evMap, w: gw, h: gh, scene };
}

/** Automatic exposure measured in scene-linear light (sensor white = 1.0). */
export function autoExposureLinear(data, w, h) {
  const N = w * h;
  const stride = Math.max(1, Math.floor(N / 120000));
  const half = HALF_TO_FLOAT;
  const lums = [];
  for (let p = 0; p < N; p += stride) {
    const i = p * 3;
    const lum = 0.2126 * half[data[i]] + 0.7152 * half[data[i + 1]] + 0.0722 * half[data[i + 2]];
    if (Number.isFinite(lum)) lums.push(lum);
  }
  if (!lums.length) return 0;
  lums.sort((a, b) => a - b);
  const at = (p) => lums[Math.min(lums.length - 1, Math.floor(lums.length * p))];
  const evHi = Math.log2(0.88 / Math.max(at(0.95), 1e-7));
  const evMid = Math.log2(0.39 / Math.max(at(0.50), 1e-7));
  return Math.max(-1.0, Math.min(4.5, Math.min(evHi, evMid)));
}
