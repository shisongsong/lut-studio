/**
 * RAW support.
 *
 * A WebAssembly build of [flashraw](https://github.com/ybouane/flashraw) unpacks
 * and demosaics RAW files in a Web Worker, applying as-shot white balance and the
 * camera colour matrix. It develops directly to scene-linear half floats with
 * highlight headroom; the WebGL renderer applies the display transform before
 * any LUT. The worker returns the embedded camera JPEG's statistics in a
 * follow-up message for the camera-look fit, and hands back its encoded bytes
 * when sensor development fails so the caller can fall back without scanning the
 * whole RAW file on the main thread.
 *
 * The decoder is a ~3.4 MB WASM payload that is only fetched the first time a RAW
 * file is opened.
 */

function findJpegSpans(bytes) {
  const spans = [];
  for (let i = 0; i + 3 < bytes.length; i++) {
    if (bytes[i] !== 0xff || bytes[i + 1] !== 0xd8 || bytes[i + 2] !== 0xff) continue;
    const end = findEoi(bytes, i + 2);
    if (end < 0) continue;
    spans.push({ start: i, end });
    i = end - 1;
  }
  return spans;
}

function findEoi(bytes, from) {
  for (let i = from; i + 1 < bytes.length; i++) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) return i + 2;
  }
  return -1;
}

/** EXIF orientation from a TIFF header at `base` (1 when absent/invalid). */
function tiffOrientation(bytes, base = 0) {
  if (base + 8 > bytes.length) return 1;
  const little = bytes[base] === 0x49 && bytes[base + 1] === 0x49;
  const big = bytes[base] === 0x4d && bytes[base + 1] === 0x4d;
  if (!little && !big) return 1;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (o) => view.getUint16(o, little);
  const u32 = (o) => view.getUint32(o, little);
  if (u16(base + 2) !== 42) return 1;
  const ifd = base + u32(base + 4);
  if (ifd + 2 > bytes.length) return 1;
  const n = u16(ifd);
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > bytes.length) break;
    if (u16(e) === 0x0112 && u16(e + 2) === 3 && u32(e + 4) === 1) {
      const v = u16(e + 8);
      return v >= 1 && v <= 8 ? v : 1;
    }
  }
  return 1;
}

/** Orientation stored in a JPEG APP1/EXIF segment (1 when absent). */
function jpegExifOrientation(bytes, start, end) {
  let i = start + 2;
  while (i + 4 <= end) {
    if (bytes[i] !== 0xff) { i++; continue; }
    while (i < end && bytes[i] === 0xff) i++;
    if (i >= end) break;
    const marker = bytes[i++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (i + 2 > end) break;
    const len = (bytes[i] << 8) | bytes[i + 1];
    if (len < 2 || i + len > end) break;
    if (marker === 0xe1 && len >= 8 &&
        bytes[i + 2] === 0x45 && bytes[i + 3] === 0x78 && bytes[i + 4] === 0x69 &&
        bytes[i + 5] === 0x66 && bytes[i + 6] === 0x00 && bytes[i + 7] === 0x00) {
      return tiffOrientation(bytes, i + 8);
    }
    i += len;
  }
  return 1;
}

/**
 * @param {ArrayBuffer} buffer raw file bytes
 * @returns {Promise<{blob: Blob, width: number, height: number, bitmap: ImageBitmap} | null>}
 */
export async function extractRawPreview(buffer, maxWidth = 0) {
  const bytes = new Uint8Array(buffer);
  const spans = findJpegSpans(bytes)
    .map((s) => ({ ...s, size: s.end - s.start }))
    .filter((s) => s.size > 100 * 1024)
    .sort((a, b) => b.size - a.size)
    .slice(0, 4);

  for (const span of spans) {
    const blob = new Blob([bytes.subarray(span.start, span.end)], { type: 'image/jpeg' });
    // A histogram reference only needs a small decode; asking createImageBitmap to
    // resize avoids holding a 20 MP JPEG in memory on phones.
    const scaled = maxWidth > 0 ? { resizeWidth: maxWidth, resizeQuality: 'medium' } : {};
    try {
      let bitmap;
      try {
        bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image', ...scaled });
      } catch {
        bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      }
      // Embedded JPEGs often carry no EXIF rotation of their own (Nikon NEF
      // stores it in the RAW TIFF header). Report the orientation still to
      // apply; when the JPEG itself carries EXIF, createImageBitmap already
      // rotated it and nothing more is needed.
      const jpegOrient = jpegExifOrientation(bytes, span.start, span.end);
      const orientation = jpegOrient !== 1 ? 1 : tiffOrientation(bytes, 0);
      return { blob, width: bitmap.width, height: bitmap.height, bitmap, orientation };
    } catch {
      // not a decodable JPEG (thumbnail stub, EXIF preview…) — try the next one
    }
  }
  return null;
}

/**
 * Thrown when the RAW file is understood but cannot be developed — an unsupported
 * compression, a truncated file, an exotic sensor layout. The caller falls back
 * to the embedded JPEG preview.
 */
export class RawUnsupported extends Error {
  /** @param {'compression'|'corrupt'|'decode'} reason */
  constructor(reason, cause) {
    super(reason, cause ? { cause } : undefined);
    this.reason = reason;
  }
}

let rawWorker = null;
let workerUrl = '/js/raw-worker.js';
let nextId = 0;

/** Use the content-hashed worker URL stamped into index.html by the Worker. */
export function setRawWorkerUrl(url){
  if (url && !rawWorker) workerUrl = url;
}
const pending = new Map();
let warmPromise = null;
let warmResolve = null;

function getWorker() {
  if (rawWorker) return rawWorker;
  rawWorker = new Worker(workerUrl, { type: 'module' });
  rawWorker.onmessage = ({ data }) => {
    if (data?.type === 'warm') {
      const done = warmResolve;
      warmResolve = null;
      done?.(data);
      return;
    }
    const job = pending.get(data.id);
    if (!job) return;
    if (data.type === 'cameraStats') {
      pending.delete(data.id);
      try { job.onCameraStats?.(data); } catch (err) { console.warn('camera stats callback failed', err); }
      return;
    }
    if (data.ok) {
      if (!job.onCameraStats || !data.hasCameraStats) pending.delete(data.id);
      job.resolve(data);
      return;
    }
    pending.delete(data.id);
    const kind = data.kind;
    const err = new RawUnsupported(
      kind === 'UnsupportedCompression' || kind === 'CameraUnsupported' ? 'compression'
        : kind === 'CorruptFile' ? 'corrupt'
          : kind === 'IncompleteDecode' ? 'incomplete'
            : 'decode',
      new Error(data.message),
    );
    if (data.preview?.bytes) err.preview = data.preview;
    job.reject(err);
  };
  rawWorker.onerror = (event) => {
    for (const job of pending.values()) job.reject(event);
    pending.clear();
    warmResolve = null;
    warmPromise = null;
    rawWorker = null;
  };
  return rawWorker;
}

/**
 * Develop a RAW file, in a worker.
 *
 * The normal result is scene-linear half-float frames with highlight headroom:
 * `{ linear: true, data, preview, guide: { data, evMap, w, h }, ... }` for the
 * GPU path. `guide.evMap` is the downscaled unblurred scene-EV map used by the
 * Local Laplacian worker. `onCameraStats({ cameraStats, preview })` fires later
 * with the embedded camera JPEG's summary statistics (or its encoded bytes if
 * the worker could not decode it).
 *
 * The buffer is transferred, not copied: the caller must not read it afterwards.
 * A failed job carries `.preview` (encoded camera JPEG bytes) on RawUnsupported
 * when the file could still be opened, so the fallback skips a full-file scan.
 *
 * @param {ArrayBuffer} buffer raw file bytes (ownership transferred to the worker)
 * @param {{onCameraStats?: (msg: object) => void}} [options]
 * @returns {Promise<{linear:boolean, data?:Uint16Array, preview?:object, guide?:object,
 *   width:number, height:number, model:string, exposureEV:number, ms:number}>}
 */
export function developRaw(buffer, { onCameraStats = null, previewLongEdge = 0 } = {}) {
  const started = performance.now();
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, {
      onCameraStats,
      resolve: (data) => resolve({
        linear: !!data.linear,
        data: data.full || null,
        preview: data.preview || null,
        guide: data.guide || null,
        width: data.width,
        height: data.height,
        model: data.model,
        exposureEV: data.exposureEV || 0,
        ms: Math.round(performance.now() - started),
      }),
      reject,
    });
    getWorker().postMessage({ id, buffer, previewLongEdge: previewLongEdge || undefined }, [buffer]);
  });
}

/**
 * Start the decoder worker and compile/instantiate flashraw during idle time so
 * selecting a RAW does not pay worker startup or wasm download latency. The same
 * worker is reused by every later developRaw() call.
 */
export function prewarmRaw() {
  if (warmPromise) return warmPromise;
  const worker = getWorker();
  warmPromise = new Promise((resolve) => {
    warmResolve = resolve;
    worker.postMessage({ warm: true });
  });
  return warmPromise;
}
