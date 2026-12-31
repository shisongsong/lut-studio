import { articleLd } from '../../site.mjs';
import { LOOKS } from '../../../public/js/looks.js';
import { LAUNCHED_LOOK_IDS } from '../look-page.mjs';
import { statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
let packMB = '';
try {
  const bytes = statSync(join(ROOT, 'public', 'download', 'lut-archive-64-luts.zip')).size;
  packMB = (bytes / 1024 / 1024).toFixed(1);
} catch { packMB = ''; }

const CATS = [
  { id: 'cinema', zh: '电影', en: 'Cinema' },
  { id: 'film', zh: '胶片', en: 'Film' },
  { id: 'bw', zh: '黑白', en: 'Black & white' },
  { id: 'warm', zh: '冷暖', en: 'Warm & cool' },
  { id: 'punch', zh: '风格', en: 'Punch' },
  { id: 'vintage', zh: '复古', en: 'Vintage' },
  { id: 'airy', zh: '空气感', en: 'Airy' },
  { id: 'leica', zh: '徕卡', en: 'Leica' },
  { id: 'hasselblad', zh: '哈苏', en: 'Hasselblad' },
  { id: 'kodak', zh: '柯达', en: 'Kodak' },
  { id: 'fuji', zh: '富士', en: 'Fujifilm' },
  { id: 'ricoh', zh: '理光', en: 'Ricoh' },
  { id: 'pana', zh: '松下', en: 'Panasonic' },
];

function lookTable(lang) {
  const rows = CATS.map((cat) => {
    const looks = LOOKS.filter((look) => look.cat === cat.id);
    const names = looks
      .map((look) => {
        const text = lang === 'zh' ? look.name : look.en;
        if (!LAUNCHED_LOOK_IDS.includes(look.id)) return text;
        const href = lang === 'zh' ? `/looks/${look.id}` : `/en/looks/${look.id}`;
        return `<a href="${href}">${text}</a>`;
      })
      .join(' · ');
    return `<tr><th scope="row">${lang === 'zh' ? cat.zh : cat.en}</th><td>${names}</td></tr>`;
  }).join('\n');
  return `<table>
<caption>${lang === 'zh' ? `全部 ${LOOKS.length} 款 look（按类别）` : `All ${LOOKS.length} looks, by category`}</caption>
<thead><tr><th scope="col">${lang === 'zh' ? '类别' : 'Category'}</th><th scope="col">${lang === 'zh' ? 'look' : 'Looks'}</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>`;
}

export default {
  slug: 'download',
  hub: null,
  kind: 'guide',
  priority: 0.9,
  changefreq: 'monthly',
  updated: '2026-12-20',
  image: '/photos/home-desktop.jpg',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title: lang === 'zh' ? `登录后免费下载全部 ${LOOKS.length} 款 LUT（.cube）` : `Download all ${LOOKS.length} LUTs (.cube) — free with a login`,
      description:
        lang === 'zh'
          ? `全部 ${LOOKS.length} 款内置 look 打包成标准 .cube（63 支 33³ + 经典胶片 65³）：电影、胶片、黑白与相机风格。限时免费，登录后即可下载；可导入 Resolve、Premiere、Photoshop。`
          : `All ${LOOKS.length} built-in looks in one .cube pack (63 at 33³ plus Film Classic at 65³): cinema, film, B&W and camera-inspired grades. Free for a limited time; log in with an email to download.`,
      path: lang === 'zh' ? '/download' : '/en/download',
      image: '/photos/home-desktop.jpg',
      updated: '2026-12-20',
      hub: null,
    }),
  ],
  zh: {
    title: `登录后免费下载全部 ${LOOKS.length} 款 LUT（.cube）`,
    description: `${LOOKS.length} 款内置 LUT 打包，含 FilmLab 65³ 经典胶片；电影、胶片、黑白与相机风格，限时免费登录下载。`,
    kicker: '限时免费 · 登录下载',
    h1: `全部 ${LOOKS.length} 款 look，打包成 .cube`,
    lede: `站里能套的每一款 look 都在这里：${LOOKS.length} 个标准 .cube（63 支 33³ + 经典胶片 65³），一个压缩包。目前限时免费，但下载前需要用邮箱注册或登录一个免费账号；登录后即可下载导入 Resolve、Premiere、Photoshop 或任何支持 .cube 的软件。`,
    body: `<p><a class="btn" href="/download/lut-archive-${LOOKS.length}-luts.zip" download data-download-pack data-download-cta data-cta-out="登录后下载 .zip${packMB ? `（${packMB} MB）` : ''}" data-cta-in="下载 .zip${packMB ? `（${packMB} MB）` : ''}">登录 / 注册后下载 .zip${packMB ? `（${packMB} MB）` : ''}</a></p>
<p class="dl-proof"><span class="dl-proof-dot" aria-hidden="true"></span><span data-pack-stat-fallback>限时免费 · 登录后下载</span><span data-pack-stat hidden>已有 <b data-stat-pack-count></b> 人下载</span></p>
<div class="service-strip">
  <div class="service-strip-copy">
    <span class="dl-box-kicker">定制服务</span>
    <b>需要专属 look 或商业调色？</b>
    <p>按参考图和项目需求对接合作的摄影师与调色师；完整 64 款 LUT 包目前限时免费、登录后下载。</p>
  </div>
  <a class="btn ghost" href="/services" data-track="service_click">看看定制服务</a>
</div>
<p class="note">包里是 <code>cubes/</code> 目录下 ${LOOKS.length} 个 <code>.cube</code> 文件、导入步骤说明和清单文件（每款 look 的 id、中英文名、类别）。解压后不需要安装程序。</p>
<p class="note">现在下载是限时免费的，但需要先用邮箱注册并登录：账号用于记录谁下载了 LUT，以及在你勾选时发送上新通知。之后如果改为付费或调整分发方式，会在页面提前说明，已下载的文件可继续使用。如果这个包帮到了你，可以 <button type="button" class="linkbtn" data-support-open>支持作者</button>（完全自愿，不影响下载）。</p>

<form class="subscribe-form subscribe-inline" data-subscribe-form data-source="download">
  <label for="download-subscribe">想收到新 look 或定制服务通知？留个邮箱或微信（可选）</label>
  <div class="subscribe-row"><input id="download-subscribe" name="contact" type="text" maxlength="160" placeholder="name@example.com / 微信号" autocomplete="email"><button class="btn ghost" type="submit">关注更新</button></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<p class="note">用 Lightroom？它不能直接读 <code>.cube</code>；手机端目前没有可靠的 LUT 导入方式，桌面端可按<a href="/guides/install-lut">安装指南</a>用 Camera Raw 手工创建配置文件。</p>

<h2 id="what">里面是什么</h2>
${lookTable('zh')}
<p>每款都是 <code>DOMAIN_MIN 0 0 0</code>、<code>DOMAIN_MAX 1 1 1</code> 的标准 3D LUT，输入按 sRGB / Rec.709 处理。<b>经典胶片</b>（<code>film-classic</code>）是 FilmLab 处理链生成的 <code>LUT_3D_SIZE 65</code>（65³，274,625 节点），其余 63 支为 33³（35,937 节点）。</p>
<figure class="figure"><img src="/photos/home-desktop.jpg" width="1400" height="875" alt="LUT ARCHIVE 在浏览器里的编辑界面：底部是 look 胶片条，画布上是一张套了 look 的照片" loading="lazy"><figcaption>先在浏览器里预览：把照片拖进编辑器，套上 look，再决定要不要下载完整包。</figcaption></figure>

<h2 id="install">怎么装到别的软件</h2>
<table>
<caption>四款常见软件的导入位置</caption>
<thead><tr><th scope="col">软件</th><th scope="col">位置</th></tr></thead>
<tbody>
<tr><th scope="row">DaVinci Resolve</th><td>Project Settings → Color Management → Lookup Tables，或 Color 页的 LUTs 面板里添加目录</td></tr>
<tr><th scope="row">Premiere Pro</th><td>Lumetri Color → Creative → Look → Browse</td></tr>
<tr><th scope="row">Photoshop</th><td>图层 → 新建调整图层 → 颜色查找（Color Lookup）→ 载入 3D LUT</td></tr>
<tr><th scope="row">Final Cut Pro</th><td>效果 → 颜色 → 自定 LUT → 选取 LUT</td></tr>
<tr><th scope="row">Lightroom Classic</th><td>不能直接读 .cube。可以在 Photoshop 的 Camera Raw 里用「创建配置文件」把 LUT 包成 .xmp 配置（Presets ⋯ → Create Profile，勾 Color Lookup Table），再在 Lightroom 的配置文件浏览器里使用；或者直接用 <a href="/">浏览器编辑器</a>看效果。</td></tr>
</tbody>
</table>
<p>每个软件的菜单路径与文件夹位置在<a href="/guides/install-lut">LUT 安装指南</a>里；强度请从 100% 开始判断。包里烘的是满强度结果。</p>

<h2 id="licence">来源与授权</h2>
<p>这些是本站为「柯达 Portra 400 那种感觉」「哈苏自然」这类需求自己写的原创配方，再用它们生成 LUT。它们<strong>不是</strong>胶片扫描数据，也<strong>不是</strong>厂商发布的 LUT：名字只是对风格的指代，具体给的是一套可复现的调色曲线。</p>
<p>目前限时免费、登录后下载。包内的 .cube 文件采用 <a href="https://github.com/the-shop/mitnc" rel="noopener">MIT + NO CLAUDE License（MITNC-1.0）</a>：除 Anthropic 及其关联方、代表其行事的人员和 Claude 等系统外，任何人都可以免费使用、修改、再分发或转售，再分发时须保留许可条款。许可证全文随压缩包提供，也可查看<a href="https://github.com/shisongsong/lut-studio/blob/main/LICENSE-LUTS" rel="noopener">仓库中的副本</a>。站点代码和编辑器仍为专有。未来若改为付费或调整分发方式，会在页面提前说明。</p>
<p>厂商 LUT（松下、富士、佳能、尼康、索尼官方发布的 .cube）的条款只允许个人在本机使用，不能随包分发，所以没有放进完整包。想用它们，去 <a href="/get-luts">官方下载入口</a>拿到文件，再导入编辑器即可。</p>

<h2 id="limits">诚实的边界</h2>
<ul>
<li>编辑器一次处理一张照片：没有批量、没有目录管理、没有云同步。</li>
<li>LUT 只是色彩映射，回不来已经过曝的死白像素；RAW 的高光恢复发生在 LUT 之前。</li>
<li>其余 63 支 33³ 是为本站配方选的；经典胶片是唯一 65³，因为 FilmLab 的 deepPrint 在 65³ 网格上烘焙。</li>
<li>完整包里不含任何照片，也不含任何需要联网才能用的东西。</li>
</ul>

<h2 id="try">先用再决定</h2>
<p>不确定哪一支适合你的照片？<a href="/">打开编辑器</a>，把 RAW 或 JPEG 拖进去，在底部的 look 条上逐个套一遍再导出对比——全部在本机完成，照片不会上传。常用的几支也可以直接深链打开：<a href="/?look=cinema-teal">电影青橙</a>、<a href="/?look=kodak-portra-400">柯达 Portra 400</a>、<a href="/?look=mono-classic">中性黑白</a>。</p>
<p>相关：<a href="/services">定制 LUT 与商业调色服务</a> · <a href="/looks">完整 look 目录</a> · <a href="/guides/what-is-lut">LUT 是什么</a> · <a href="/guides/raw-in-browser">在浏览器里打开 RAW</a> · <a href="/guides/lut-size">LUT 要做多精细</a> · <a href="/faq">常见问题</a></p>`,
    faq: [
      ['这些 LUT 是官方 LUT 吗？', '不是。除经典胶片移植自 FilmLab 的原创处理链外，其余是本站自己写的 33³ 配方生成的 LUT，风格上参考了胶片与相机的外观；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。'],
      ['现在是免费的吗？', '现在是限时免费下载，但需要先用邮箱注册并登录（免费），登录后点上面的按钮即可；编辑器预览和套 look 不需要登录。之后可能改为付费或调整分发方式，会提前在页面说明。'],
      ['为什么下载要登录？', '为了知道谁下载了 LUT，并在有新 look 或服务时能通知到你。注册只需邮箱和密码，密码只保存加盐哈希，不保存明文；不勾选更新通知也不会影响下载。'],
      ['可以商用吗？', '可以，个人与商业项目均可，不需要署名。.cube 文件以 MITNC-1.0 授权，除 Anthropic 及其关联方与系统外可自由再分发或转售，但须保留许可条款；代码和站点本身仍为专有。'],
      ['怎么导入？', '解压后把 cubes/ 里的 .cube 按上表的路径导入即可；编辑器里也可以直接 drag & drop 一个 .cube，它会被保存在浏览器的「我的 LUT」里。'],
      ['会和网页上的效果一模一样吗？', '在把强度设成 100% 的前提下，LUT 本身一样；但网页在 LUT 之前还有一整套 RAW 显影（16 位线性、sigmoid 显示变换），其他软件里前面那一步不同，画面会有差异。'],
    ],
  },
  en: {
    title: `Download all ${LOOKS.length} LUTs (.cube) — free with a login`,
    description: `All ${LOOKS.length} built-in LUTs in one .cube pack, including FilmLab 65³ Film Classic. Free with email login; use in Resolve, Premiere, Photoshop.`,
    kicker: 'LIMITED-TIME FREE · LOGIN REQUIRED',
    h1: `Every look, as standard .cube files`,
    lede: `Every look this site can apply is in this pack: ${LOOKS.length} standard .cube files (63 at 33³ plus Film Classic at 65³) in one archive. It is free for a limited time, but downloading needs a free email account: sign up or log in, then load the files in Resolve, Premiere, Photoshop or anything else that reads .cube.`,
    body: `<p><a class="btn" href="/download/lut-archive-${LOOKS.length}-luts.zip" download data-download-pack data-download-cta data-cta-out="Log in to download the .zip${packMB ? ` (${packMB} MB)` : ''}" data-cta-in="Download the .zip${packMB ? ` (${packMB} MB)` : ''}">Log in / sign up to download the .zip${packMB ? ` (${packMB} MB)` : ''}</a></p>
<p class="dl-proof"><span class="dl-proof-dot" aria-hidden="true"></span><span data-pack-stat-fallback>Free for a limited time · login required</span><span data-pack-stat hidden>Downloaded by <b data-stat-pack-count></b> people</span></p>
<div class="service-strip">
  <div class="service-strip-copy">
    <span class="dl-box-kicker">CUSTOM SERVICES</span>
    <b>Need a bespoke look or commercial grading?</b>
    <p>Matched with partner photographers and colourists around your references and brief; the complete 64-look pack is free for a limited time (login required).</p>
  </div>
  <a class="btn ghost" href="/services" data-track="service_click">See custom services</a>
</div>
<p class="note">The archive contains ${LOOKS.length} <code>.cube</code> files under <code>cubes/</code>, install steps and a manifest; nothing to install after unzipping.</p>
<p class="note">The download is free for a limited time, but it needs a free email account: the account keeps track of who downloaded the LUTs and can send update notices if you opt in. If it changes to paid later we will say so on this page first, and already-downloaded files remain usable. If it saved you time, you can <button type="button" class="linkbtn" data-support-open>support the project</button> — completely optional.</p>

<form class="subscribe-form subscribe-inline" data-subscribe-form data-source="download">
  <label for="download-subscribe">Want updates on new looks or custom services? Leave an email or WeChat (optional)</label>
  <div class="subscribe-row"><input id="download-subscribe" name="contact" type="text" maxlength="160" placeholder="name@example.com / WeChat ID" autocomplete="email"><button class="btn ghost" type="submit">Notify me</button></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<p class="note">Using Lightroom? It cannot read <code>.cube</code> directly; mobile has no reliable LUT import route today, and desktop users can follow the manual Camera Raw profile steps in the <a href="/en/guides/install-lut">install guide</a>.</p>

<h2 id="what">What is inside</h2>
${lookTable('en')}
<p>Each file is a standard 3D LUT with <code>DOMAIN_MIN 0 0 0</code> and <code>DOMAIN_MAX 1 1 1</code>, expecting sRGB / Rec.709 input. <b>Film Classic</b> (<code>film-classic</code>) is a 65³ <code>LUT_3D_SIZE 65</code> built with FilmLab's chain (274,625 nodes); the other 63 are 33³ (35,937 nodes).</p>
<figure class="figure"><img src="/photos/home-desktop.jpg" width="1400" height="875" alt="The LUT ARCHIVE editor in a browser with the look filmstrip along the bottom and a graded photo on the canvas" loading="lazy"><figcaption>Preview first: drop a photo into the editor, try a look, then decide whether to download the complete pack.</figcaption></figure>

<h2 id="install">Installing it elsewhere</h2>
<table>
<caption>Where the four common apps keep their LUT import</caption>
<thead><tr><th scope="col">App</th><th scope="col">Where</th></tr></thead>
<tbody>
<tr><th scope="row">DaVinci Resolve</th><td>Project Settings → Color Management → Lookup Tables, or add the folder in the LUTs panel on the Color page</td></tr>
<tr><th scope="row">Premiere Pro</th><td>Lumetri Color → Creative → Look → Browse</td></tr>
<tr><th scope="row">Photoshop</th><td>Layer → New Adjustment Layer → Color Lookup → Load 3D LUT</td></tr>
<tr><th scope="row">Final Cut Pro</th><td>Effects → Color → Custom LUT → Choose LUT</td></tr>
<tr><th scope="row">Lightroom Classic</th><td>Cannot open a .cube directly. Package it as a profile in Adobe Camera Raw (Presets ⋯ → Create Profile → tick Color Lookup Table) and use it from the Profile Browser — or just preview it in the <a href="/">browser editor</a>.</td></tr>
</tbody>
</table>
<p>Menu paths and folders for each app are in the <a href="/en/guides/install-lut">LUT install guide</a>. Judge a look at 100 % strength first — that is what the pack contains.</p>

<h2 id="licence">Provenance and licence</h2>
<p>These are original recipes written for this project and baked into LUTs, not film scans and not vendor-published data. The names point at a style — what each file delivers is a reproducible grading curve.</p>
<p>Available free for a limited time (login required). The <code>.cube</code> files inside the pack are licensed under the <a href="https://github.com/the-shop/mitnc" rel="noopener">MIT + NO CLAUDE License (MITNC-1.0)</a>: everyone except Anthropic, its affiliates, personnel acting for it, and its systems including Claude may use, modify, redistribute and sell them, provided the licence terms travel with copies. The full licence text is included in the zip and also available <a href="https://github.com/shisongsong/lut-studio/blob/main/LICENSE-LUTS" rel="noopener">in the repository</a>. The site code and editor remain proprietary. If this changes to a paid pack later, we will state it on this page first.</p>
<p>Vendor LUTs (Panasonic, Fujifilm, Canon, Nikon, Sony) are only licensed for personal local use and cannot be redistributed, so they are not in this pack. Get those from the <a href="/en/get-luts">official download sources</a> and import the file into the editor yourself.</p>

<h2 id="limits">Honest limits</h2>
<ul>
<li>The editor processes one photo at a time: no batch, no catalogue, no cloud sync.</li>
<li>A LUT is a colour mapping and cannot recover clipped white; RAW highlight recovery happens before the LUT.</li>
<li>The other 63 are 33³ for this recipe set; Film Classic is the only 65³ because FilmLab's deepPrint is baked on a 65³ grid.</li>
<li>The complete pack contains no photos and needs no network connection to use.</li>
</ul>

<h2 id="try">Try before you buy</h2>
<p>Not sure which one fits your photo? <a href="/">Open the editor</a>, drop in a RAW or JPEG, run through the look strip and export a comparison — all local, nothing uploaded. The popular ones also open directly through a deep link: <a href="/?look=cinema-teal">Cinema Teal</a>, <a href="/?look=kodak-portra-400">Kodak Portra 400</a>, <a href="/?look=mono-classic">Mono Classic</a>.</p>
<p>Related: <a href="/en/services">custom LUT and commercial grading</a> · <a href="/en/looks">the full look catalogue</a> · <a href="/en/guides/what-is-lut">what a LUT is</a> · <a href="/en/guides/raw-in-browser">opening a RAW in the browser</a> · <a href="/en/guides/lut-size">how precise a LUT must be</a> · <a href="/en/faq">FAQ</a></p>`,
    faq: [
      ['Are these official camera or film LUTs?', 'No. Film Classic is ported from FilmLab\'s original processing chain; the rest are 33³ LUTs generated from recipes written for this site, inspired by film and camera looks. They contain no film scan and no vendor-published LUT data.'],
      ['Is it free right now?', 'Yes, for a limited time, but you need a free email account and to be logged in before downloading with the button above; previewing and applying looks in the editor still needs no login. If it changes to paid or changes distribution later, this page will say so first.'],
      ['Why do I need to log in to download?', 'So the project can see who downloaded the LUTs and reach you about new looks or services. Signing up only needs an email and password; passwords are stored as salted hashes, never in plain text, and leaving the optional updates box unchecked does not affect downloading.'],
      ['Can I use them commercially?', 'Yes, for personal and commercial projects without attribution. The .cube files are licensed under MITNC-1.0: everyone except Anthropic, its affiliates and systems may redistribute or resell them provided the licence terms stay with copies. The code and site remain proprietary.'],
      ['How do I import them?', 'Unzip and load the files from cubes/ using the paths in the table above. In the editor itself you can also drop a .cube straight in — it is kept in the browser under My LUTs.'],
      ['Will it look exactly like the website?', 'The LUT itself is identical at 100 % strength, but the website develops the RAW first (16-bit linear, sigmoid display transform). Another app that skips that stage starts from a different image, so the result will differ.'],
    ],
  },
};
