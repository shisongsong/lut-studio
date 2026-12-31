// Guard the immutable-cache contract: every asset in versions.json must exist
// and its ?v= hash must match the file's current contents. A stale manifest is
// what makes the browser serve old JS against new HTML (immutable for a year).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const MANIFEST = join(PUBLIC, 'js', 'versions.json');

let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) { failed++; console.error(`FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
};

const versions = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const entries = Object.entries(versions);
check('manifest is non-empty', entries.length > 0);

for (const [url, hash] of entries) {
  check(`url path ${url}`, url.startsWith('/') && !url.includes('..'));
  const file = join(PUBLIC, url.slice(1));
  let bytes;
  try {
    bytes = readFileSync(file);
  } catch {
    check(`exists ${url}`, false, 'referenced by versions.json but missing on disk');
    continue;
  }
  const actual = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
  check(`hash ${url}`, hash === actual, `manifest ${hash} vs file ${actual}`);
}

const expected = new Set();
for (const file of readdirSync(join(PUBLIC, 'js'))) {
  if (file.endsWith('.js')) expected.add('/js/' + file);
}
expected.add('/luts.bin.gz');
expected.add('/luts.bin');
try { for (const file of readdirSync(join(PUBLIC, 'luts65'))) if (file.endsWith('.bin.gz')) expected.add('/luts65/' + file); } catch { /* optional */ }
const walk = (rel) => {
  for (const entry of readdirSync(join(PUBLIC, rel), { withFileTypes: true })) {
    const child = `${rel}/${entry.name}`;
    if (entry.isDirectory()) walk(child);
    else if (/\.(webp|jpg|jpeg|png)$/i.test(entry.name)) expected.add('/' + child);
  }
};
walk('photos');

for (const url of expected) {
  if (!statSync(join(PUBLIC, url.slice(1))).isFile()) continue;
  check(`listed ${url}`, Object.hasOwn(versions, url), 'built asset missing from versions.json');
}

const rawJs = readFileSync(join(PUBLIC, 'js', 'raw.js'), 'utf8');
const html = readFileSync(join(PUBLIC, 'index.html'), 'utf8');
check('raw worker URL is content-hashed via index.html',
  !rawJs.includes('raw-worker.js?v=') && html.includes("setRawWorkerUrl('/js/raw-worker.js')"),
  'manual ?v= on the worker bypasses stampAssetUrls');

if (failed) {
  console.error(`\n${failed} failed — run "npm run build:versions"`);
  process.exit(1);
}
console.log(`PASS  versions.json consistent (${entries.length} assets)`);
