import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R −1.2 %, B +2.0 %, a 0.20 S-curve,
// a cool shadow split-tone with a small warm highlight term and +5 % saturation.
// The copy below describes what the shipped cube actually does — profiled on a
// grey ramp plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('ricoh-teal', {
  updated: '2026-12-08',
  zh: {
    what: '这一支是「冷阴影 + 暖高光」的夜感配方：红压 1.2%、蓝提 2%，0.20 的中间调 S 曲线，阴影补青蓝、高光补一点暖，饱和度 +5%。实测行为：阴影明显偏青（32 灰到 (19,25,29)，b* −4.1、a* −1.4），中间调仍偏冷（128 灰 b* −2.5），到高光才收回到接近中性（240 灰 b* −0.3）；对比比中性陡（斜率 1.11），白点 224，黑位不压（0 灰仍是 0）。蓝的色度涨得最多（约 ×1.7），红绿约 ×1.5。所以它比电影青橙更「轻」——青只压在暗部，高光没有被推暖到橙。',
    goodFor: ['夜景、霓虹、雨后街道：暗部的青把画面拉冷，高光不脏', '蓝调时刻（blue hour）的城市与建筑', '想给阴天照片加一点「冷感层次」但不想整张偏蓝的场景'],
    differs: '和电影青橙比：青橙是强色相分离（阴影很青、高光明显暖橘、对比更硬）；理光青调更克制，青主要在暗部，高光只轻微回暖，适合纪实而不是「电影感」。和理光正片比：正片把红绿都推浓、阴影微洋红；青调把颜色往冷里挪、蓝最突出，两支的性格几乎是反的。',
    faq: [
      ['这是理光的官方数据吗？', '不是。这是为本站写的原创配方，风格上参考 Ricoh GR 青调模式的观感；不含相机厂商的 ICC/LUT 数据。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['为什么阴影是青的、高光却几乎中性？', '配方在阴影里加了青蓝（实测 32 灰 b* −4.1），高光只补很少的暖，所以越亮越中性。这意味着拍白墙、雪景时只有暗部会带青；如果整张都偏蓝，多半是场景本身的白平衡，先把曝光/白平衡调正再套。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This is the “cool shadows, warm highlights” night recipe: red −1.2 %, blue +2 %, a 0.20 mid-tone S-curve, cyan-blue added to the shadows and a little warmth to the highlights, plus +5 % saturation. Measured: the shadows are clearly cool (a 32 grey becomes (19,25,29), b* −4.1, a* −1.4) and the mid-tones stay cool (128 grey b* −2.5), only settling back to near-neutral in the highlights (240 grey b* −0.3); contrast is steeper than neutral (slope 1.11), the white point is held at 224 and blacks are not lifted (0 grey stays 0). Blue gains the most chroma (about ×1.7) with red and green around ×1.5. It is a lighter touch than Cinema Teal — the cyan stays in the darks and the highlights never go orange.',
    goodFor: ['Night scenes, neon, wet streets: cool darks without dirty highlights', 'Blue hour city and architecture shots', 'Overcast photos that need a cooler sense of depth without tinting the whole frame blue'],
    differs: 'Against Cinema Teal: Cinema Teal is strong hue separation — very cyan shadows, clearly warm-orange highlights, harder contrast; Ricoh Teal is restrained, keeps the cyan mostly in the darks and only warms the highlights slightly, so it suits documentary work rather than a “cinematic” look. Against Ricoh GR Positive: Positive pushes reds and greens and gives shadows a faint magenta; Teal moves everything cool with blue standing out — near opposites.',
    faq: [
      ['Is this official Ricoh data?', 'No. It is an original recipe written for this site, inspired by how the Ricoh GR teal mode looks; it contains no camera-maker ICC or LUT data. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Why are the shadows cyan while the highlights stay nearly neutral?', 'The recipe adds cyan-blue to the shadows (32 grey measures b* −4.1) and only a little warmth to the highlights, so the brighter a tone is the more neutral it becomes. That means only the darks pick up cyan on a white wall or snow; if the whole frame looks blue, the scene white balance is the cause — correct that before applying the look.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
