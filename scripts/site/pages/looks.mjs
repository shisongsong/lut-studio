import { articleLd } from '../../site.mjs';
import { LAUNCHED_LOOK_IDS } from '../look-page.mjs';
import { LOOKS, FILTERS } from '../../../public/js/looks.js';

const escAttr = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CAT_ORDER = FILTERS.filter(([id]) => id !== 'all').map(([id]) => id);

function groups(lang) {
  return CAT_ORDER.map((cat) => {
    const items = LOOKS.filter((look) => look.cat === cat);
    if (!items.length) return '';
    const label = lang === 'zh' ? items[0].catLabel : catLabelEn(cat);
    const cards = items
      .map((look) => {
        const name = lang === 'zh' ? look.name : look.en;
        const sub = lang === 'zh' ? look.tag : label;
        const tag = lang === 'zh' ? look.tag : label;
        const href = LAUNCHED_LOOK_IDS.includes(look.id)
          ? lang === 'zh' ? `/looks/${look.id}` : `/en/looks/${look.id}`
          : '';
        const nameHtml = href ? `<a href="${href}">${name}</a>` : name;
        const actions = `<span class="look-actions"><a class="look-dl" href="/download/cubes/${look.id}.cube" download>${lang === 'zh' ? '登录后下载 .cube' : 'Log in to download .cube'}</a><span class="look-count" data-look-count="${look.id}" hidden></span></span>`;
        return `<li class="look" data-look-id="${look.id}" data-look-name="${escAttr(name)}" data-look-tag="${escAttr(tag)}" data-look-href="${href}"><b>${nameHtml}</b><span>${sub}</span>${actions}</li>`;
      })
      .join('');
    return `<h2 id="${cat}">${label}</h2><ul class="lookgrid">${cards}</ul>`;
  }).join('');
}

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
const catLabelEn = (cat) => CAT_EN[cat] || cat;

/**
 * The looks that have their own page, as a visual grid at the top of the
 * catalogue. Only looks with a rendered preview go in here, so every card has
 * the same shape — mixing image cards with text-only cards inside one grid left
 * the text ones sitting in oversized empty boxes.
 */
function pageCards(lang) {
  const looks = LAUNCHED_LOOK_IDS.map((id) => LOOKS.find((l) => l.id === id)).filter(Boolean);
  const cards = looks
    .map((look) => {
      const name = lang === 'zh' ? look.name : look.en;
      const href = lang === 'zh' ? `/looks/${look.id}` : `/en/looks/${look.id}`;
      const alt = lang === 'zh' ? `${name} 套用在示例照片上的显影效果` : `${look.en} applied to the sample photo`;
      const tag = lang === 'zh' ? look.tag : `${look.en} — before/after preview and a limited-time free .cube download`;
      return `<a class="card" href="${href}"><img src="/photos/looks/${look.id}-thumb.jpg" width="480" height="320" alt="${alt}" loading="lazy" style="width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;display:block;margin-bottom:12px"><h3>${name}</h3><p>${tag}</p></a>`;
    })
    .join('\n');
  const title = lang === 'zh' ? '有独立页面的 look' : 'Looks with their own page';
  const lede =
    lang === 'zh'
      ? '每一页都有同一张示例照片的真实 before/after、适合的题材、与相邻两款的差别，以及限时免费（登录后）单支 .cube 下载。'
      : 'Each page has a real before/after on the same sample photo, what it suits, how it differs from its neighbours, and a limited-time free single .cube download (login required).';
  return `<h2 id="look-pages">${title}</h2><p>${lede}</p><div class="cards">\n${cards}\n</div>`;
}


function rankingSection(lang) {
  return `<section class="rank-panel" data-look-rank aria-labelledby="ranking">
  <h2 id="ranking">${lang === 'zh' ? '单支下载榜' : 'Most downloaded looks'}</h2>
  <p class="rank-note">${lang === 'zh' ? '按单支 .cube 的成功下载人数排序，随页面动态更新。' : 'Ranked by unique people who successfully downloaded each single .cube; updates live with the page.'}</p>
  <p class="rank-empty" data-look-rank-loading>${lang === 'zh' ? '榜单加载中…' : 'Loading ranking…'}</p>
  <p class="rank-empty" data-look-rank-empty hidden>${lang === 'zh' ? '还没有单支下载数据。从任意一款 look 的「下载 .cube」开始累计，这里会自动出现前 10 名。' : 'No single-look downloads yet. Once a .cube is downloaded from any look, the top 10 will appear here automatically.'}</p>
  <ol class="rank-list" data-look-rank-list hidden></ol>
</section>`;
}


export default {
  slug: 'looks',
  kind: 'guide',
  hub: null,
  priority: 0.7,
  changefreq: 'weekly',
  updated: '2026-12-19',
  image: '/photos/dual.jpg',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title: lang === 'zh' ? '64 款内置 LUT 一览' : 'All 64 built-in LUT looks',
      description:
        lang === 'zh'
          ? '按类别列出 64 款内置 look：电影、胶片、黑白、冷暖、复古、空气感、徕卡、哈苏、柯达、富士、理光、松下。'
          : 'Every built-in look by category: cinema, film, black and white, warm/cool, vintage, airy, Leica, Hasselblad, Kodak, Fujifilm, Ricoh, Panasonic.',
      path: lang === 'zh' ? '/looks' : '/en/looks',
      image: '/photos/dual.jpg',
      updated: '2026-12-19',
      hub: lang === 'zh' ? 'LUT' : 'Looks',
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'zh' ? 'LUT ARCHIVE 内置 look' : 'LUT ARCHIVE built-in looks',
      numberOfItems: LOOKS.length,
      itemListElement: LOOKS.map((look, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: lang === 'zh' ? look.name : look.en,
        description: lang === 'zh' ? look.tag : look.en,
      })),
    },
  ],
  zh: {
    title: '64 款内置 LUT：电影、胶片、黑白与相机风格',
    description: '按类别浏览 64 款内置 look：电影青橙、经典胶片、柯达、富士、理光、松下、徕卡与哈苏风格，附适用场景说明。',
    kicker: 'LUT 目录',
    h1: '64 款内置 look：实测的徕卡色，加上原创配方',
    lede: '这些不是厂商发布的 LUT 文件。柯达、富士、理光、松下等风格是按色彩响应写的原创配方；其中<b>徕卡经典</b>和<b>徕卡现代</b>是用真实 Leica 参考照片对实测拟合的 33³ LUT；<b>经典胶片</b>直接采用 FilmLab 的 smoothColor → 三次 B 样条 → deepPrint 65³ 生成链。',
    body: `<p>每一款都能调强度，也可以把两款叠在一起（比如一层胶片底子加一层轻微的高光偏色），再合并成一个 <code>.cube</code> 导出。内置 look 的 33³ 节点以约 1.45 MB 打包，选中某支时再按需加载它的 65³ 显示立方体（63 支用三次 B 样条上采样，经典胶片直接是 FilmLab deepPrint 65³）；完整 64 款 <code>.cube</code> 包目前<a href="/download">限时免费，登录后可下载</a>。</p>
${rankingSection('zh')}
${pageCards('zh')}
${groups('zh')}
<p>想看同一张照片上这些 look 的真实差别（同一套中性显影、每支 100% 强度）：<a href="/looks/compared">${LAUNCHED_LOOK_IDS.length} 款 look 并排对比</a>。</p>
<h2 id="how-to">怎么用</h2>
<p>打开浏览器里的编辑器，拖入一张照片，在底部的胶片条里切换 look；底部的纵向滑轨调强度，<code>DUAL LUT</code> 打开第二个槽位。想把这些 look 用在别的软件里，可以直接<a href="/download">打包下载全部 64 款 .cube</a>（限时免费，登录后下载）；要用厂商的 LOG LUT，去 <a href="/get-luts">官方下载入口</a> 拿文件再导入编辑器。</p>
<p>不确定 LUT 精度会不会影响画质，可以先看 <a href="/guides/lut-size">LUT 精度实测</a>。</p>`,
    faq: [
      ['这些 LUT 和柯达、富士官方的一样吗？', '不一样。绝大多数是按对应风格的色彩响应重新生成的配方；徕卡经典与徕卡现代是从真实徕卡参考照片实测拟合的。两者都不是厂商文件，也不是逐字节复刻。'],
      ['可以在 Premiere 或 Resolve 里用吗？', '可以。下载的 <code>.cube</code> 是标准 3D LUT 文件，直接导入即可。'],
      ['黑白 look 是怎么做的？', '在 LUT 内把三通道映射到同一亮度轴并保留局部对比，所以在浏览器里套用后饱和度会归零，而不是靠降低饱和度滑块模拟。'],
    ],
  },
  en: {
    title: 'All 64 built-in LUT looks: cinema, film, B&W and camera styles',
    description: 'Browse all 64 built-in looks by category: cinema, film, B&W, Kodak, Fujifilm, Ricoh, Panasonic, Leica and Hasselblad-inspired grades.',
    kicker: 'LOOK CATALOGUE',
    h1: '64 built-in looks: measured Leica colour plus original recipes',
    lede: 'These are not vendor-published LUT files. Kodak, Fujifilm, Ricoh, Panasonic and the rest are original recipes written to match those colour responses; <b>Leica Classic</b> and <b>Leica Contemporary</b> go further and are 33³ LUTs fitted from real Leica reference pairs (camera JPEG ↔ untouched RAW export of the same shot); <b>Film Classic</b> uses FilmLab’s smoothColor → cubic B-spline → deepPrint 65³ chain directly.',
    body: `<p>Every look has an adjustable strength, two looks can be stacked (a film base plus a slight highlight tint, for example), and the stack can be baked into one <code>.cube</code> for other software. The built-in 33³ nodes ship as a ~1.45 MB pack, and selecting a look lazily loads its 65³ display cube (cubic B-spline for the other 63, FilmLab's deepPrint 65³ for Film Classic); the complete 64-look <code>.cube</code> pack is <a href="/en/download">free for a limited time, with a login</a>.</p>
${rankingSection('en')}
${pageCards('en')}
${groups('en')}
<p>To see how they actually differ on one photo — same neutral development, every look at 100 % — open the <a href="/en/looks/compared">${LAUNCHED_LOOK_IDS.length}-look comparison</a>.</p>
<h2 id="how-to">How to use them</h2>
<p>Open the editor in the browser, drop in a photo, and switch looks in the filmstrip along the bottom; the vertical rail sets strength and <code>DUAL LUT</code> opens the second slot. To use the same grades in other software, <a href="/en/download">download all 64 as .cube files</a> (free for a limited time; login required); for vendor LOG LUTs, the <a href="/en/get-luts">LUT sources</a> page covers where the camera makers publish theirs.</p>
<p>If you are unsure whether LUT precision matters, the <a href="/guides/lut-size">measured LUT precision</a> write-up has the numbers.</p>`,
    faq: [
      ['Are these the same as the official Kodak or Fujifilm LUTs?', 'No. Most are recipes regenerated to match those colour responses; Leica Classic and Leica Contemporary are fitted from real Leica reference photographs. None are vendor files or byte-for-byte reproductions.'],
      ['Can I use them in Premiere or Resolve?', 'Yes. The downloaded <code>.cube</code> files are standard 3D LUTs and import directly.'],
      ['How are the black-and-white looks made?', 'Inside the LUT the three channels are mapped onto one luminance axis while preserving local contrast, so applying one drops saturation to zero instead of approximating it with the saturation slider.'],
    ],
  },
};
