import { articleLd } from '../../site.mjs';

// Facts on this page were checked on 2026-12-15 against each app's own
// documentation (or the app team's release notes) and are linked in the sources
// block. Anything that could not be confirmed is phrased as unverified instead of
// being guessed — a wrong "how to" is worse than no page.
const VERIFIED = '2026-12-15';

export default {
  slug: 'guides/lut-on-phone',
  hub: 'guides',
  kind: 'guide',
  priority: 0.8,
  changefreq: 'monthly',
  updated: VERIFIED,
  readMinutes: 7,
  image: '/photos/home-mobile.jpg',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title:
        lang === 'zh'
          ? '手机上怎么用 .cube LUT：能直接导入的 App 与三条可行路径'
          : 'How to use a .cube LUT on a phone: the apps that import it, and three routes that work',
      description:
        lang === 'zh'
          ? '2026 年 12 月核对的手机端 LUT 现状：Snapseed 4.2+ 可导入 .cube，Lightroom 移动端不行，CapCut 手机版不行，视频类 App（LumaFusion、VN、Resolve iPad）可以；附解压与导入步骤。'
          : 'Phone LUT support as of December 2026: Snapseed 4.2+ imports .cube, Lightroom mobile does not, CapCut mobile does not, video apps (LumaFusion, VN, Resolve for iPad) do — with unzip and import steps.',
      path: lang === 'zh' ? '/guides/lut-on-phone' : '/en/guides/lut-on-phone',
      image: '/photos/home-mobile.jpg',
      updated: VERIFIED,
      hub: lang === 'zh' ? '指南' : 'Guides',
    }),
  ],
  zh: {
    title: '手机上怎么用 .cube LUT：能导入的 App 与三条路',
    description: '2026-12 核对：Snapseed 4.2+ 可直接导入 .cube；Lightroom 与 CapCut 手机版不行；视频 App 可以，附步骤。',
    kicker: '指南 · 手机端',
    h1: '在手机上用这些 LUT，哪条路真的能走通',
    lede:
      '这一页回答一个很具体的问题：把本站的 .cube 下载到手机里之后，到底能不能用、用哪个 App 用、哪条路是死路。所有结论都在 2026 年 12 月 15 日按各家官方文档或官方发布说明核对过，来源列在页尾；没核实到的地方会直接写「未验证」，不猜。',
    body: `<h2 id="answer">一分钟结论</h2>
<table>
  <thead><tr><th>你想做的事</th><th>能不能在手机上完成</th><th>怎么做</th></tr></thead>
  <tbody>
    <tr><td>给手机里的照片套上某个 look</td><td>能，而且不用装 App</td><td>用手机浏览器打开<a href="/">本站编辑器</a>，选一张照片，套 look，导出 JPEG。照片不离开手机。</td></tr>
    <tr><td>用第三方 App 套 .cube</td><td>能（免费）</td><td>Snapseed 4.2 及以上：相册菜单 → 管理 Looks → 导入 .cube</td></tr>
    <tr><td>在 Lightroom 移动端套 .cube</td><td>不能直接导入</td><td>只能在桌面版用 Camera Raw 把 .cube 包成配置文件，再通过 Adobe 账号同步到手机</td></tr>
    <tr><td>在 CapCut 手机版套自定义 .cube</td><td>不能</td><td>CapCut 只有桌面版支持导入自定义 LUT；手机版只有它自带的滤镜</td></tr>
    <tr><td>给视频套 .cube</td><td>能</td><td>LumaFusion、VN 视频编辑器、DaVinci Resolve for iPad 都支持导入 .cube</td></tr>
  </tbody>
</table>

<h2 id="own">路线一：什么都不装，直接用浏览器</h2>
<p>最省事的一条路其实不需要装任何 App。本站的编辑器本身就是网页应用，在手机浏览器里打开就能用：选一张照片 → 在底部胶片条里换 look → 调强度 → 导出 JPEG。RAW 也能读（在浏览器里用 WASM 解码），照片不会上传到任何服务器，这一点和桌面端一致。</p>
<p>它的限制也要说清楚：手机上处理大 RAW 会比桌面慢，而且受浏览器内存限制，特别大的文件（几十 MB 的 RAW）在旧手机上可能直接被系统杀掉页面。如果你要批量处理几十张，还是用电脑。</p>

<h2 id="snapseed">路线二：Snapseed 4.2 及以上，直接导入 .cube</h2>
<p>Google 在 2026 年 11 月的 Snapseed 4.2 里加了「预设与 LUT 导入」，支持的格式包括 <code>.cube</code>、<code>.xmp</code>、<code>.3dl</code>、<code>.png</code> 和它自己的 <code>.snapseed</code>。这是目前手机上最省事的免费方案：不用账号、不用订阅、没有水印。</p>
<ol>
  <li>先把下载到的 <code>.zip</code> 解压，拿到里面的 <code>.cube</code> 文件（下面的「解压」一节有 iOS 和 Android 的做法）。</li>
  <li>打开 Snapseed，在相册视图（不是编辑视图）的菜单里找 <strong>管理 Looks / Manage Looks</strong>。</li>
  <li>导入你的 <code>.cube</code> 文件，它就会出现在 Looks 列表里，之后可以套到任何一张照片上。</li>
</ol>
<p>两个注意点：这个功能是分阶段推送的，如果你的 Snapseed 里没有「管理 Looks」，先更新到 4.2 或更高版本；另外各家报道都没有说明导入后强度滑块的具体位置和范围，以你手机上实际看到的界面为准——我们不在每一台设备上实测过，这一点标为<strong>未验证</strong>。</p>

<h2 id="unzip">解压：iOS 和 Android 各一步</h2>
<p>我们提供的是打包下载（64 款一个 zip），App 只认解压后的 <code>.cube</code>，所以必须先解压：</p>
<ul>
  <li><strong>iPhone / iPad</strong>：用 Safari 下载后，打开「文件」App → 下载项 → 点一下 <code>.zip</code>，系统会就地解出一个同名文件夹。</li>
  <li><strong>Android</strong>：在「文件」或 Files by Google 里找到压缩包，选择「解压」。</li>
  <li>只想用其中一款的话，也可以直接在<a href="/looks">目录页</a>点进某一支 look，下载单独的 <code>.cube</code>（约 0.8 MB），不用解压。</li>
</ul>

<h2 id="lightroom">Lightroom 移动端：不能直接导入 .cube</h2>
<p>Lightroom 的手机版和桌面云端版都<strong>不读 <code>.cube</code></strong>。它读的是配置文件（<code>.dcp</code> / <code>.xmp</code>）和预设（<code>.xmp</code> / <code>.dng</code> / <code>.lrtemplate</code>）。要把 LUT 放进 Lightroom，得先在桌面用 Photoshop 的 Camera Raw 把它包成一个配置文件，再把那个配置文件导入 Lightroom（桌面版导入后会自动同步到手机）。这条路要一台装了 Photoshop 的电脑，手机上单独完不成。</p>
<p>如果你只有手机，那就别绕这条路——直接用 Snapseed，或者用本站的浏览器编辑器。我们实测过把 LUT 包成 Lightroom 配置文件 / 预设 / DNG 样本，安卓手机版 Lightroom 都无法稳定渲染自定义 LUT，所以目前不提供 Lightroom 安装包。</p>

<h2 id="video">视频类 App：反而都支持 .cube</h2>
<p>有意思的是，手机端的<strong>视频</strong>编辑器普遍支持自定义 LUT，比照片 App 更开放：</p>
<ul>
  <li><strong>LumaFusion</strong>（iPhone / iPad / Android）：色彩与效果 → LUT → 导入 LUT，强度用 Blend 滑块。支持到 65 点，我们这种 33³ 没问题。</li>
  <li><strong>VN 视频编辑器</strong>（iPhone / Android）：可以直接导入单个 <code>.cube</code> 或整包 zip，免费无水印。</li>
  <li><strong>DaVinci Resolve for iPad</strong>：把 <code>.cube</code> 拷进「文件」App 里 <code>On My iPad → DaVinci Resolve → LUT</code>，再到项目设置的色彩管理里点「更新列表」。</li>
</ul>
<p>注意这些是视频工具：把照片 LUT 套在视频上技术上可行（它就是一次色彩映射），但这些 look 是按普通对比度的照片写的，套在 log 或平淡的视频素材上效果会不一样。</p>

<h2 id="limits">边界</h2>
<p>这一页只覆盖我们核对过的东西，其余一律标未验证：我们没有在每一台机型、每一个系统版本上实测过；App 的菜单名和入口会随版本变化；Snapseed 的 LUT 强度调节、以及它是否支持批处理，我们都没有验证。如果某个 App 说「导入失败」，先确认文件是解压后的 <code>.cube</code>、颜色空间是 sRGB、大小是 33³——这三点对了，绝大多数失败都是 App 版本问题。</p>
<p>相关：<a href="/download">64 款打包下载</a> · <a href="/looks">全部 look 目录</a> · <a href="/guides/install-lut">桌面软件的安装路径</a> · <a href="/guides/what-is-lut">LUT 是什么</a> · <a href="/guides/lut-size">LUT 精度实测</a></p>
<p class="sources">核对来源（2026-12-15）：<a href="https://www.droid-life.com/2026/11/02/snapseed-4-2-rolling-out-lut-imports-motion-blur-and-more" rel="nofollow noopener">Droid Life：Snapseed 4.2 LUT 导入</a> · <a href="https://www.theverge.com/tech/1025181/snapseed-gets-another-big-update-this-time-adding-lut-imports" rel="nofollow noopener">The Verge：Snapseed 4.2</a> · <a href="https://helpx.adobe.com/lightroom/mobile/adjust-light-and-color/manage-profiles.html" rel="nofollow noopener">Adobe：Lightroom 移动端配置文件（.dcp / .xmp）</a> · <a href="https://phlearn.com/install-luts/" rel="nofollow noopener">Phlearn：安装 LUT（含 Lightroom 的 profile 路线）</a> · <a href="https://luma-touch.helpscoutdocs.com/article/44-how-to-i-imports-luts-cube-and-3dl-files-into-lumafusion" rel="nofollow noopener">LumaFusion：导入 .cube / .3dl</a> · <a href="https://aprture.com/blogs/news/how-to-add-lut-capcut" rel="nofollow noopener">Aprture：CapCut 手机版不支持自定义 LUT</a> · <a href="https://www.ypresets.com/pages/lut-installation-guide" rel="nofollow noopener">Ypresets：Resolve iPad 的 LUT 目录</a></p>`,
    faq: [
      ['手机上到底能不能用你们的 .cube？', '能，三条路：① 用手机浏览器打开本站编辑器（不用装 App）；② Snapseed 4.2 及以上直接导入 .cube；③ 视频类 App（LumaFusion、VN、Resolve for iPad）。Lightroom 移动端和 CapCut 手机版不能直接导入 .cube。'],
      ['为什么 Lightroom 不行？', 'Lightroom 只读配置文件和预设，不读 .cube。要用就得在桌面用 Photoshop 的 Camera Raw 把 .cube 包成一个配置文件再同步到手机，这一步手机上做不了。'],
      ['Snapseed 里找不到「管理 Looks」怎么办？', '先确认版本是 4.2 或更高；这个功能是分阶段推送的，更新后可能要等一段时间才出现。'],
      ['导入失败是什么原因？', '最常见的三个原因：文件还是 zip 没解压、颜色空间不是 sRGB、或者 LUT 不是 33³。这三点都对了还失败，基本是 App 版本问题。'],
    ],
  },
  en: {
    title: 'How to use a .cube LUT on a phone (2026)',
    description: 'Phone LUT support checked 15 Dec 2026: Snapseed 4.2+ imports .cube; Lightroom and CapCut mobile do not; video apps do. Steps and dead ends.',
    kicker: 'GUIDE · PHONE',
    h1: 'Using these LUTs on a phone: which route actually works',
    lede:
      'This page answers one concrete question: after downloading a .cube to your phone, can you use it, in which app, and which routes are dead ends. Everything here was checked on 15 December 2026 against each app’s own documentation or release notes — the sources are at the bottom. Anything we could not confirm is marked unverified instead of guessed.',
    body: `<h2 id="answer">The one-minute answer</h2>
<table>
  <thead><tr><th>What you want</th><th>On a phone?</th><th>How</th></tr></thead>
  <tbody>
    <tr><td>Grade a photo already on your phone</td><td>Yes, no install</td><td>Open <a href="/">this editor</a> in the phone browser, pick a photo, choose a look, export a JPEG. The photo never leaves the device.</td></tr>
    <tr><td>Use a third-party app with .cube</td><td>Yes (free)</td><td>Snapseed 4.2 or newer: gallery menu → Manage Looks → import the .cube</td></tr>
    <tr><td>Use .cube in Lightroom mobile</td><td>Not directly</td><td>Package it as a Camera Raw profile on desktop, then sync through your Adobe account</td></tr>
    <tr><td>Use custom .cube in CapCut mobile</td><td>No</td><td>Only CapCut desktop imports custom LUTs; the phone app has its own filters</td></tr>
    <tr><td>Grade video with .cube</td><td>Yes</td><td>LumaFusion, VN Video Editor and DaVinci Resolve for iPad all import .cube</td></tr>
  </tbody>
</table>

<h2 id="own">Route 1: install nothing, use the browser</h2>
<p>The simplest route needs no app at all. This editor is a web app: open it in the phone browser, choose a photo, sweep the look strip, adjust strength, export a JPEG. It reads RAW too (decoded in the browser with WASM), and the photo is never uploaded — same as on desktop.</p>
<p>Its limits are worth stating: large RAW files are slower on a phone, and very big files on an older phone can run the page out of memory and get it killed by the system. For batches of dozens of photos, use a computer.</p>

<h2 id="snapseed">Route 2: Snapseed 4.2+, which imports .cube directly</h2>
<p>Google’s Snapseed 4.2 (November 2026) added preset and LUT import, including <code>.cube</code> alongside <code>.xmp</code>, <code>.3dl</code>, <code>.png</code> and its own <code>.snapseed</code> looks. It is the least fussy free option on a phone: no account, no subscription, no watermark.</p>
<ol>
  <li>Unzip the downloaded <code>.zip</code> first so you have the <code>.cube</code> file (see the unzip section below).</li>
  <li>Open Snapseed and, in the <strong>gallery</strong> view (not the editor), find <strong>Manage Looks</strong> in the menu.</li>
  <li>Import your <code>.cube</code>; it appears in the Looks list and can be applied to any photo.</li>
</ol>
<p>Two caveats: the feature rolled out gradually, so update to 4.2 or newer if Manage Looks is missing; and none of the coverage describes where the strength control lives or how wide its range is, so treat that as device-specific — we have <strong>not verified</strong> it ourselves on every phone.</p>

<h2 id="unzip">Unzipping: one step on each platform</h2>
<p>The pack is a single zip because that is convenient to download, but apps only read loose <code>.cube</code> files:</p>
<ul>
  <li><strong>iPhone / iPad</strong>: download in Safari, open the Files app → Downloads → tap the <code>.zip</code>; iOS extracts a folder in place.</li>
  <li><strong>Android</strong>: in Files (or Files by Google), select the archive and choose Extract.</li>
  <li>If you only want one look, open it in the <a href="/en/looks">catalogue</a> and download that single <code>.cube</code> (about 0.8 MB) — no unzipping needed.</li>
</ul>

<h2 id="lightroom">Lightroom mobile: no direct .cube import</h2>
<p>Neither Lightroom mobile nor cloud Lightroom reads <code>.cube</code>. They read profiles (<code>.dcp</code> / <code>.xmp</code>) and presets (<code>.xmp</code> / <code>.dng</code> / <code>.lrtemplate</code>). To get a LUT into Lightroom you must wrap it as a Camera Raw profile on a desktop with Photoshop, then import that profile — Lightroom desktop syncs it to the phone. That route needs a computer; it cannot be finished on a phone alone.</p>
<p>If all you have is a phone, skip it: use Snapseed or this site’s browser editor. We tested packaging LUTs as Lightroom profiles, presets and DNG carriers, and Lightroom on Android did not reliably render the custom LUT, so no Lightroom pack is offered for now.</p>

<h2 id="video">Video apps are the permissive ones</h2>
<p>Interestingly, phone <em>video</em> editors accept custom LUTs more readily than photo apps:</p>
<ul>
  <li><strong>LumaFusion</strong> (iPhone / iPad / Android): Color and Effects → LUT → Import LUT; strength via the Blend slider; supports up to 65-point, so our 33³ files are fine.</li>
  <li><strong>VN Video Editor</strong> (iPhone / Android): imports single <code>.cube</code> files or a whole zip, free and without a watermark.</li>
  <li><strong>DaVinci Resolve for iPad</strong>: copy the <code>.cube</code> into Files → <code>On My iPad → DaVinci Resolve → LUT</code>, then Project Settings → Color Management → Update Lists.</li>
</ul>
<p>Note these are video tools: applying a photo look to video works technically (it is just a colour transform), but these looks were written for normal-contrast photos — on log or flat footage the result will differ.</p>

<h2 id="limits">The limits of this page</h2>
<p>Only what we checked is stated as fact; everything else is marked unverified. We did not test every device or OS version, menu names move between releases, and we have not verified Snapseed’s strength control or whether it batch-applies. If an app refuses a file, first confirm it is an unzipped <code>.cube</code>, in sRGB, at 33³ — with those three right, most failures are an app-version problem.</p>
<p>Related: <a href="/en/download">the 64-look pack</a> · <a href="/en/looks">all looks</a> · <a href="/en/guides/install-lut">desktop install paths</a> · <a href="/en/guides/what-is-lut">what a LUT is</a> · <a href="/en/guides/lut-size">measured LUT precision</a></p>
<p class="sources">Sources checked 2026-12-15: <a href="https://www.droid-life.com/2026/11/02/snapseed-4-2-rolling-out-lut-imports-motion-blur-and-more" rel="nofollow noopener">Droid Life on Snapseed 4.2</a> · <a href="https://www.theverge.com/tech/1025181/snapseed-gets-another-big-update-this-time-adding-lut-imports" rel="nofollow noopener">The Verge on Snapseed 4.2</a> · <a href="https://helpx.adobe.com/lightroom/mobile/adjust-light-and-color/manage-profiles.html" rel="nofollow noopener">Adobe: Lightroom mobile profiles (.dcp / .xmp)</a> · <a href="https://phlearn.com/install-luts/" rel="nofollow noopener">Phlearn: installing LUTs (the profile route)</a> · <a href="https://luma-touch.helpscoutdocs.com/article/44-how-to-i-imports-luts-cube-and-3dl-files-into-lumafusion" rel="nofollow noopener">LumaFusion: importing .cube / .3dl</a> · <a href="https://aprture.com/blogs/news/how-to-add-lut-capcut" rel="nofollow noopener">Aprture: CapCut mobile cannot import custom LUTs</a> · <a href="https://www.ypresets.com/pages/lut-installation-guide" rel="nofollow noopener">Ypresets: Resolve for iPad LUT folder</a></p>`,
    faq: [
      ['Can I use your .cube files on a phone at all?', 'Yes — three routes: the editor on this site in a phone browser (no install); Snapseed 4.2+ which imports .cube directly; and video apps such as LumaFusion, VN or Resolve for iPad. Lightroom mobile and CapCut mobile cannot import .cube.'],
      ['Why not Lightroom?', 'Lightroom reads profiles and presets, not .cube. The LUT has to be wrapped as a Camera Raw profile on a desktop first, and that step cannot be done on a phone.'],
      ['Snapseed has no Manage Looks — what now?', 'Check the version is 4.2 or newer; the feature rolled out gradually, so it can take a while to appear after updating.'],
      ['Why does an import fail?', 'The three usual causes: the file is still inside a zip, the colour space is not sRGB, or the LUT is not 33³. If all three are right, it is almost always the app version.'],
    ],
  },
};
