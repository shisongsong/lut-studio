/**
 * Factory for the per-look pages.
 *
 * 64 named looks ship with the editor but only the catalogue lists them, so the
 * individual film-stock names have no URL. Each page built here is the same
 * shape — before/after figure rendered from the real pipeline, what the look is,
 * what it suits, how it differs from its two nearest neighbours, and a one-click
 * .cube download — so the page is unique by its content, not by its template.
 *
 * The preview images are produced by `scripts/build-look-previews.mjs` (headless
 * Chromium against a local static server) and live in `public/photos/looks/`.
 * A page whose preview is missing still renders; the figure is simply empty, so
 * run that script before shipping a new batch.
 */
import { articleLd } from '../site.mjs';
import { LOOKS } from '../../public/js/looks.js';

/** Looks that have a page. Batches are added here as they are written. */
export const LAUNCHED_LOOK_IDS = [
  'kodak-portra-400',
  'kodak-ektar-100',
  'kodachrome-64',
  'kodak-trix-400',
  'fuji-classic-chrome',
  'fuji-velvia-50',
  'fuji-acros-100',
  'leica-classic',
  'hasselblad-natural',
  'ricoh-positive',
  'cinema-teal',
  'film-bleach',
  'leica-modern',
  'kodak-gold-200',
  'kodak-portra-160',
  'fuji-pro400h',
  'fuji-provia-100f',
  'hasselblad-portrait',
  'ricoh-negative',
  'ricoh-teal',
  'leica-ccd',
  'hasselblad-landscape',
  'ricoh-hi-bw',
  'fuji-astia-100f',
  'cinema-709',
  'cinema-blue',
  'cinema-noir',
  'film-classic',
  'soft-veil',
  'film-eter',
  'film-doc',
  'film-neg-hi',
  'film-green-neg',
  'film-tungsten',
  'film-cream',
  'mono-classic',
  'mono-contrast',
  'bw-bleach',
  'bw-silver',
  'bw-red',
  'warm-sun',
  'cool-shade',
  'punch',
  'style-dusk',
  'style-warmth',
  'faded-matte',
  'vintage-70',
  'vintage-instant',
  'vintage-gold',
  'vintage-mag',
  'airy-day',
  'haze-dream',
  'airy-mist',
  'airy-cream',
  'leica-vivid',
  'leica-mono',
  'leica-mono-contrast',
  'hasselblad-cream',
  'hasselblad-cool',
  'hasselblad-mono',
  'pana-l-monochrome',
  'pana-l-monochrome-d',
  'pana-cine-d',
  'pana-cine-v',
];

const CAT_EN = {
  cinema: 'Cinema',
  film: 'Film',
  bw: 'Black & white',
  warm: 'Warm & cool',
  punch: 'Style',
  vintage: 'Vintage',
  airy: 'Airy',
  leica: 'Leica',
  hasselblad: 'Hasselblad',
  kodak: 'Kodak',
  fuji: 'Fujifilm',
  ricoh: 'Ricoh',
  pana: 'Panasonic',
};

const BTN = {
  zh: '在编辑器里套上它',
  en: 'Open it in the editor',
};

function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function siblingsHtml(lang, self) {
  const others = LAUNCHED_LOOK_IDS.filter((id) => id !== self).map((id) => LOOKS.find((l) => l.id === id)).filter(Boolean);
  const links = others.map((look) => {
    const name = lang === 'zh' ? look.name : look.en;
    return `<a href="${lang === 'zh' ? '' : '/en'}/looks/${look.id}">${esc(name)}</a>`;
  });
  return `<nav aria-label="${lang === 'zh' ? '其他 look' : 'Other looks'}" style="display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:28px">${links.join('')}</nav>`;
}

function figure(lang, src, alt, caption) {
  return `<figure class="figure"><img src="/photos/looks/${src}" width="1200" height="801" alt="${esc(alt)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`;
}

function isFilmLabLook(look) { return look.id === 'film-classic'; }
function edgeOf(look) { return isFilmLabLook(look) ? '65³' : '33³'; }
function fileSize(look, zh) { return isFilmLabLook(look) ? (zh ? '约 9 MB' : 'about 9 MB') : (zh ? '约 0.8 MB' : 'about 0.8 MB'); }

function downloadBox(lang, look) {
  const zh = lang === 'zh';
  const edge = edgeOf(look), size = fileSize(look, zh);
  return `<div class="dl-box">
  <div class="dl-box-copy">
    <span class="dl-box-kicker">${zh ? '限时免费 · 登录下载' : 'LIMITED-TIME FREE · SIGN IN'}</span>
    <b>${look.id}.cube</b>
    <span class="dl-box-meta">${zh ? `标准 ${edge} · ${size} · 限时免费，登录后下载` : `Standard ${edge} · ${size} · free for a limited time, login required`}<span class="dl-count" data-look-count="${look.id}" hidden></span></span>
  </div>
  <div class="dl-box-actions">
    <a class="btn" href="/download/cubes/${look.id}.cube" download data-download-cta data-cta-out="${zh ? '登录后下载 .cube' : 'Log in to download .cube'}" data-cta-in="${zh ? '下载 .cube' : 'Download .cube'}">${zh ? '登录 / 注册后下载 .cube' : 'Log in / sign up to download .cube'}</a>
    <a class="btn ghost" href="${zh ? '/download' : '/en/download'}">${zh ? '全部 64 款打包' : 'All 64 as one pack'}</a>
  </div>
</div>
<p class="dl-service-line">${zh ? '需要专属 look 或商业调色？' : 'Need a bespoke look or commercial grading?'}<a href="/services" data-track="service_click">${zh ? '提交定制需求 →' : 'Send a brief →'}</a></p>`;
}

function bodyZh(look, copy) {
  const goodFor = (copy.goodFor || []).map((item) => `<li>${item}</li>`).join('');
  const limits = isFilmLabLook(look)
    ? `<p>这一支直接采用 <b>FilmLab</b> 的 LUT 处理链：从 FilmLab 原始 33³ 色表出发，先用 <code>smoothColor</code> 修正节点过渡，再用三次 B 样条重采样到 65³，最后用 <code>deepPrint</code> 分离明度与色差。它是 65³ 标准 LUT，不是本站其余 look 使用的 33³ 配方；参数由 FilmLab 针对原色表和示例照片校准，不是所有照片通用的调色参数。</p>`
    : copy.measured
    ? `<p>这一支是<b>实测</b>出来的：用真实的 ${esc(look.en)} 相机 JPEG 与同机位 RAW 导出做参考对，按像素拟合出 33³ LUT。它仍然<b>不是</b>厂商发布的 LUT 文件，也不含厂商数据；参考照片本身没有随仓库分发。每张照片单独处理，没有批量。强度从 100% 开始判断，想更淡就往下调；<a href="/guides/merge-lut">两支也能合并成一支新的 .cube</a>。</p>`
    : `<p>这是为本站写的原创配方，风格上参考 <b>${esc(look.name)}</b> 的外观，<b>不是</b>胶片扫描数据，也不是厂商发布的 LUT。每张照片单独处理，没有批量。强度从 100% 开始判断，想更淡就往下调；<a href="/guides/merge-lut">两支也能合并成一支新的 .cube</a>。编辑器运行时会按需加载 65³ 显示立方体（普通 look 由三次 B 样条从 33³ 节点上采样），下载的 .cube 是同一组节点。</p>`;
  return `${figure('zh', 'before.jpg', '示例照片的原始显影：没有套 LUT 的中性渲染', '原片：没有套 LUT 的中性显影（同一张示例照片）。')}
${figure('zh', `${look.id}.jpg`, `${look.name} 套用在示例照片上的效果`, `${look.name}：强度 100% 时的显影结果。`)}
${downloadBox('zh', look)}
<h2 id="what">${esc(look.name)} 是什么</h2>
<p>${copy.what}</p>
<h2 id="use">适合什么照片</h2>
<ul>${goodFor}</ul>
<h2 id="near">和相邻的两款差在哪</h2>
<p>${copy.differs}</p>
<h2 id="get">怎么用</h2>
<p><a class="btn" href="/?look=${look.id}">${BTN.zh}</a></p>
<ol>
<li>上面的按钮会打开编辑器、直接套上这一支（照片在本机处理，不会上传）。</li>
<li>想要文件：用上面的下载框登录后下载单独的 <code>${look.id}.cube</code>（标准 ${edgeOf(look)}、${fileSize(look, true)}，限时免费，需要邮箱账号），或者一次拿全部 64 款。</li>
<li>放进别的软件：<a href="/guides/install-lut">各软件的确切路径与步骤</a>——Resolve 在 Project Settings → Color Management → Lookup Tables；Premiere 在 Lumetri → Creative → Look；Photoshop 用「颜色查找」调整图层；Lightroom Classic 需要在 Camera Raw 里把 LUT 包成配置文件。</li>
</ol>
<h2 id="limits">边界</h2>
${limits}
<p>相关：<a href="/looks">全部 ${LOOKS.length} 款 look</a> · <a href="/looks/compared">同一张照片上的 ${LAUNCHED_LOOK_IDS.length} 款对比</a> · <a href="/download">${LOOKS.length} 款打包下载</a> · <a href="/guides/what-is-lut">LUT 是什么</a> · <a href="/guides/lut-size">LUT 精度实测</a> · <a href="/faq">常见问题</a></p>
${siblingsHtml('zh', look.id)}`;
}

function bodyEn(look, copy) {
  const goodFor = (copy.goodFor || []).map((item) => `<li>${item}</li>`).join('');
  const limits = isFilmLabLook(look)
    ? `<p>This one uses <b>FilmLab</b>'s LUT chain directly: starting from FilmLab's original 33³ cube, <code>smoothColor</code> corrects node-level transitions, cubic B-spline resampling lifts it to 65³, and <code>deepPrint</code> separates luminance from the two chroma differences. It is a standard 65³ LUT, not the 33³ recipe used by the other looks; FilmLab tuned its parameters for that original cube and sample photo, so they are not universal grade parameters.</p>`
    : copy.measured
    ? `<p>This one is <b>measured</b>: real ${esc(look.en)} camera JPEGs were compared with untouched RAW exports of the same shots (same framing), and the 33³ LUT was fitted to those pixels. It is still <b>not</b> a vendor-published LUT and contains no vendor data; the reference photographs themselves are not redistributed. One photo at a time, no batch. Judge it at 100 % strength and lower it to taste; <a href="/en/guides/merge-lut">two looks can also be merged into a new .cube</a>.</p>`
    : `<p>An original recipe written for this site. It is inspired by the look of <b>${esc(look.en)}</b>; it is <b>not</b> film-scan data and <b>not</b> a vendor-published LUT. One photo at a time, no batch. Judge it at 100 % strength and lower it to taste; <a href="/en/guides/merge-lut">two looks can also be merged into a new .cube</a>. The editor lazily loads a 65³ display cube (cubic B-spline resampling of the 33³ nodes for regular looks); the downloadable .cube contains the same nodes.</p>`;
  return `${figure('en', 'before.jpg', 'The sample photo, developed neutrally with no LUT applied', 'Before: the same sample photo developed neutrally, no LUT.')}
${figure('en', `${look.id}.jpg`, `${look.en} applied to the sample photo`, `${look.en} at 100 % strength.`)}
${downloadBox('en', look)}
<h2 id="what">What ${esc(look.en)} is</h2>
<p>${copy.what}</p>
<h2 id="use">What it suits</h2>
<ul>${goodFor}</ul>
<h2 id="near">How it differs from its two nearest looks</h2>
<p>${copy.differs}</p>
<h2 id="get">How to use it</h2>
<p><a class="btn" href="/?look=${look.id}">${BTN.en}</a></p>
<ol>
<li>The button opens the editor with this look already applied (the photo is processed on your device, never uploaded).</li>
<li>Want the file: log in and use the download box above for this single <code>${look.id}.cube</code> (standard ${edgeOf(look)}, ${fileSize(look, false)}, free for a limited time; an email account is required), or take all 64 as one pack.</li>
<li>Elsewhere: <a href="/en/guides/install-lut">the exact path and steps for each app</a> — Resolve → Project Settings → Color Management → Lookup Tables; Premiere → Lumetri → Creative → Look; Photoshop → Color Lookup adjustment layer; Lightroom Classic needs the LUT packaged as a Camera Raw profile.</li>
</ol>
<h2 id="limits">The limits</h2>
${limits}
<p>Related: <a href="/en/looks">all ${LOOKS.length} looks</a> · <a href="/en/looks/compared">${LAUNCHED_LOOK_IDS.length} looks compared on one photo</a> · <a href="/en/download">the ${LOOKS.length}-look pack</a> · <a href="/en/guides/what-is-lut">what a LUT is</a> · <a href="/en/guides/lut-size">measured LUT precision</a> · <a href="/en/faq">FAQ</a></p>
${siblingsHtml('en', look.id)}`;
}

/**
 * @param {string} id look id from public/js/looks.js
 * @param {{zh: object, en: object}} copy per-language { what, goodFor: string[3], differs, title?, description?, faq? }
 */
export function lookPage(id, copy) {
  const look = LOOKS.find((l) => l.id === id);
  if (!look) throw new Error(`lookPage: unknown look ${id}`);
  if (!LAUNCHED_LOOK_IDS.includes(id)) throw new Error(`lookPage: ${id} is not in LAUNCHED_LOOK_IDS`);

  const catEn = CAT_EN[look.cat] || look.cat;
  const path = (lang) => (lang === 'zh' ? `/looks/${id}` : `/en/looks/${id}`);
  const name = (lang) => (lang === 'zh' ? look.name : look.en);
  const kicker = (lang) => (lang === 'zh' ? `${look.catLabel} · LOOK` : `${catEn.toUpperCase()} · LOOK`);
  const title = (lang) =>
    copy[lang].title || (lang === 'zh' ? `${look.name} LUT：登录后免费下载` : `${look.en} LUT: free download with login`);
  const description = (lang) =>
    copy[lang].description ||
    (lang === 'zh'
      ? `${isFilmLabLook(look) ? 'FilmLab 65³ LUT' : '原创 33³ LUT'}，参考${look.name}风格：可在线预览，限时免费、登录后下载 .cube 给 Resolve、PS 用。`
      : `${isFilmLabLook(look) ? 'FilmLab 65³ LUT' : 'An original 33³ LUT'} inspired by ${look.en}: preview it on RAW or JPEG in the browser; log in to download the .cube free for a limited time.`);
  const image = `/photos/looks/${id}.jpg`;
  // New batches get their own date; older pages keep the date they were written
  // so the sitemap lastmod and the Article JSON-LD stay honest.
  const updated = copy.updated || '2026-11-25';

  return {
    slug: `looks/${id}`,
    hub: null,
    kind: 'guide',
    priority: 0.7,
    changefreq: 'monthly',
    updated,
    readMinutes: 3,
    image,
    jsonLd: (lang) => [
      articleLd({
        lang,
        title: title(lang),
        description: description(lang),
        path: path(lang),
        image,
        updated,
        hub: lang === 'zh' ? 'LUT 目录' : 'Look catalogue',
      }),
    ],
    zh: {
      title: title('zh'),
      description: description('zh'),
      kicker: kicker('zh'),
      h1: `${look.name}：在浏览器里预览，登录后免费下载 .cube`,
      lede: `${look.tag}。这一页给出它在同一张示例照片上的实际效果、适合的拍摄题材，以及和相邻两款的差别；可以直接在编辑器里套用（无需登录），也可以用免费邮箱账号登录后限时免费下载这一支 .cube。`,
      body: bodyZh(look, copy.zh),
      faq: copy.zh.faq || [
        ['这是柯达/富士/厂商的官方数据吗？', '不是。这是为本站写的原创配方，风格上参考该型号的外观；不含胶片扫描数据，也不含厂商 LUT 数据。'],
        ['能用在 Premiere 或 Resolve 吗？', `可以。下载的 .cube 是标准 ${edgeOf(look)} LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，但可以在 Photoshop 的 Camera Raw 里包成 .xmp 配置再在配置文件浏览器里使用。`],
      ],
    },
    en: {
      title: title('en'),
      description: description('en'),
      kicker: kicker('en'),
      h1: `${look.en}: preview in the browser, log in to download the .cube`,
      lede: `This page shows the actual result on one sample photo, what subjects it suits and how it differs from its two nearest looks — apply it in the editor without an account, or log in with a free email account to download this single .cube (free for a limited time).`,
      body: bodyEn(look, copy.en),
      faq: copy.en.faq || [
        ['Is this official Kodak/Fujifilm/vendor data?', 'No. It is an original recipe written for this site, inspired by that model’s look; it contains no film-scan and no vendor-published LUT data.'],
        ['Does it work in Premiere or Resolve?', `Yes. The downloaded .cube is a standard ${edgeOf(look)} LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first.`],
      ],
    },
  };
}
