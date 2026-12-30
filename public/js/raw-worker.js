/**
 * RAW development, off the main thread.
 *
 * flashraw develops directly to scene-linear half floats (`linear-rgb-f16`):
 * demosaic, as-shot white balance and the camera matrix happen inside WASM, and
 * highlight headroom stays intact without a second JS pass through an sRGB
 * 16-bit curve. The worker then applies EXIF orientation, builds the GPU preview,
 * the tone guide and automatic exposure from that same frame.
 *
 * It also extracts the embedded camera JPEG once per opened file: its summary
 * statistics drive the camera-look fit, and its encoded bytes are handed back
 * unchanged when the sensor decode has to fall back to the camera preview.
 */
import { FlashRaw, init } from '/vendor/flashraw/browser.js';
import { imageStats } from './camera-look.js';
import {
  orientLinear,
  buildLinearPreview,
  buildLinearGuide,
  autoExposureLinear,
  HALF_TO_FLOAT,
  PREVIEW_LONG_EDGE,
} from './raw-linear.js';

let ready = null;
function ensureReady() {
  if (!ready) {
    // Single-threaded SIMD is the proven path for now. The threaded WASM build
    // needs a second 3.5 MB binary plus a worker pool; on a slow link or a
    // browser where nested shared-memory workers stall it pushed the first RAW
    // open past the 60 s timeout and forced an embedded-JPEG fallback. It can be
    // re-enabled behind a capability probe once it has its own short timeout and
    // a guaranteed SIMD retry.
    ready = init({ threads: false }).catch((err) => { ready = null; throw err; });
  }
  return ready;
}

function modelFromMeta(meta) {
  const make = (meta?.camera?.make || '').trim();
  const name = (meta?.camera?.model || '').trim();
  const brand = make.split(/\s+/)[0] || '';
  return name && brand && !name.toUpperCase().includes(brand.toUpperCase()) ? `${make} ${name}` : name || make;
}

/**
 * flashraw 0.3.1 decodes only the top of very wide frames (the known Z 9 8256px
 * NEF case leaves exact zero rows at the bottom). Keep this guard narrow to
 * that width class — applying it to normal frames falsely rejected real night
 * pictures whose bottom fifth is black and sent them to the embedded JPEG.
 */
function decodeLooksTruncated(data, width, height) {
  if (width < 6000) return false;
  const bands = 32;
  if (height < bands * 8) return false;
  let lastContent = -1;
  for (let b = 0; b < bands; b++) {
    const y0 = Math.floor(height * b / bands);
    const y1 = Math.floor(height * (b + 1) / bands);
    const stepY = Math.max(1, Math.floor((y1 - y0) / 16));
    let s = 0, n = 0;
    for (let y = y0; y < y1; y += stepY) {
      for (let x = 0; x < width; x += 41) {
        const i = (y * width + x) * 3;
        s += HALF_TO_FLOAT[data[i]] + HALF_TO_FLOAT[data[i + 1]] + HALF_TO_FLOAT[data[i + 2]];
        n += 3;
      }
    }
    if (s / Math.max(1, n) > 0.0005) lastContent = b;
  }
  if (lastContent < 0 || lastContent > bands - 6) return false;
  for (let b = lastContent + 1; b < bands; b++) {
    const y = Math.floor(height * (b + 0.5) / bands);
    for (let x = 0; x < width; x += 37) {
      const i = (y * width + x) * 3;
      if (data[i] || data[i + 1] || data[i + 2]) return false;
    }
  }
  return true;
}

async function extractEncodedPreview(raw) {
  try {
    const pv = await raw.preview({ format: 'encoded' });
    if (!pv || !pv.data || pv.data.length < 8000) return null;
    return pv;
  } catch {
    return null;
  }
}

/**
 * Camera-look reference statistics, measured inside the worker so decoding the
 * embedded JPEG no longer stalls the main thread. If OffscreenCanvas or image
 * decoding is unavailable here, the encoded preview bytes are returned so the
 * caller can compute the same statistics on the main thread.
 */
async function cameraStatsFromPreview(pv) {
  if (!pv || typeof createImageBitmap !== 'function' || typeof OffscreenCanvas === 'undefined') {
    return { cameraStats: null, preview: pv ? { bytes: pv.data, mime: pv.mimeType || 'image/jpeg' } : null };
  }
  let bitmap = null;
  try {
    const blob = new Blob([pv.data], { type: pv.mimeType || 'image/jpeg' });
    try {
      bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image', resizeWidth: 1024, resizeQuality: 'medium' });
    } catch {
      bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    }
    const W = 480;
    const H = Math.max(8, Math.round(480 * bitmap.height / bitmap.width));
    const canvas = new OffscreenCanvas(W, H);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, W, H);
    const stats = imageStats(ctx.getImageData(0, 0, W, H).data, W, H);
    bitmap.close?.();
    return { cameraStats: stats, preview: { bytes: pv.data, mime: pv.mimeType || 'image/jpeg', width: pv.width, height: pv.height, orientation: pv.orientation || 1 } };
  } catch {
    try { bitmap?.close?.(); } catch { /* ignore */ }
    return { cameraStats: null, preview: { bytes: pv.data, mime: pv.mimeType || 'image/jpeg' } };
  }
}

async function handleJob(id, buffer, previewLongEdge = PREVIEW_LONG_EDGE) {
  await ensureReady();
  let raw = null;
  try {
    raw = await FlashRaw.open(buffer);
    const meta = raw.metadata;
    const model = modelFromMeta(meta);

    const frame = await raw.decode({
      output: 'linear-rgb-f16',
      demosaic: 'auto',
      whiteBalance: 'as-shot',
      highlights: 'clip',
      corruptionPolicy: 'strict',
    });
    if (frame.incomplete || frame.source === 'preview') {
      const err = new Error('RAW decoder returned an incomplete frame');
      err.kind = 'IncompleteDecode';
      throw err;
    }
    const w = frame.width, h = frame.height;
    const data = frame.data;
    if (!data || data.length !== w * h * 3) {
      const err = new Error('unexpected RGB16F layout');
      err.kind = 'IncompleteDecode';
      throw err;
    }
    if (decodeLooksTruncated(data, w, h)) {
      const err = new Error('RAW decoder returned an incomplete frame');
      err.kind = 'IncompleteDecode';
      throw err;
    }

    const orientation = frame.orientation || meta?.orientation || 1;
    const oriented = orientLinear(data, w, h, orientation);
    const preview = buildLinearPreview(oriented.data, oriented.w, oriented.h, previewLongEdge);
    const guide = buildLinearGuide(
      preview ? preview.data : oriented.data,
      preview ? preview.w : oriented.w,
      preview ? preview.h : oriented.h,
    );
    const exposureEV = autoExposureLinear(
      preview ? preview.data : oriented.data,
      preview ? preview.w : oriented.w,
      preview ? preview.h : oriented.h,
    );

    // Post the developed frame immediately; the camera JPEG statistics follow
    // in a second message while the photo is already on screen.
    self.postMessage({
      id, ok: true, linear: true, model, hasCameraStats: true,
      full: oriented.data, width: oriented.w, height: oriented.h,
      preview, guide, scene: guide.scene, exposureEV,
    }, [
      oriented.data.buffer,
      ...(preview ? [preview.data.buffer] : []),
      guide.data.buffer,
      guide.evMap.buffer,
    ]);

    const pv = await extractEncodedPreview(raw);
    const cam = pv ? await cameraStatsFromPreview(pv) : { cameraStats: null, preview: null };
    const transfer = cam.preview?.bytes ? [cam.preview.bytes.buffer] : [];
    self.postMessage({ id, type: 'cameraStats', cameraStats: cam.cameraStats, preview: cam.preview }, transfer);
  } catch (err) {
    // Sensor decode failed: hand back the embedded camera JPEG (parsed by
    // flashraw, not by a full-file byte scan) so the caller can still show it.
    let preview = null;
    if (raw) {
      const pv = await extractEncodedPreview(raw);
      if (pv) preview = { bytes: pv.data, mime: pv.mimeType || 'image/jpeg', width: pv.width, height: pv.height, orientation: pv.orientation || 1 };
    }
    self.postMessage(
      {
        id, ok: false, kind: err?.kind || null, message: String(err?.message || err), preview,
      },
      preview?.bytes ? [preview.bytes.buffer] : [],
    );
  } finally {
    try { raw?.close(); } catch { /* ignore */ }
  }
}

// Jobs run one at a time. A batch can post several files without overlapping
// their WASM decode buffers in memory; the page keeps receiving each result as
// soon as its job finishes.
let chain = Promise.resolve();
self.onmessage = (event) => {
  const msg = event.data || {};
  if (msg.warm) {
    ensureReady()
      .then(() => self.postMessage({ type: 'warm', ok: true }))
      .catch((err) => self.postMessage({ type: 'warm', ok: false, message: String(err?.message || err) }));
    return;
  }
  const { id, buffer, previewLongEdge } = msg;
  chain = chain.then(() => handleJob(id, buffer, previewLongEdge)).catch((err) => {
    self.postMessage({ id, ok: false, kind: err?.kind || null, message: String(err?.message || err), preview: null });
  });
};
