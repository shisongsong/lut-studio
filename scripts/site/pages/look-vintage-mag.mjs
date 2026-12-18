import { lookPage } from '../look-page.mjs';

export default lookPage('vintage-mag', {
  updated: '2026-12-17',
  zh: {
    what: "杂志褪色是低饱和、偏冷的印刷感：黑位抬到约 25，对比斜率约 0.82，饱和度降到约 0.62，整体稍微向蓝偏（128 灰到约 130, 129, 133）。红、绿都被收得比较狠，像旧杂志上的四色网点，颜色安静、略有灰雾。",
    goodFor: ["编辑风、时装和静物", "极简室内和干净背景", "想要低饱和印刷质感的人像"],
    differs: "和褪色比，它更冷、更灰、饱和度更低；和薄雾比，它的颜色保留得少一些，也没有薄雾那种蓝灰空气。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和褪色比，它更冷、更灰、饱和度更低；和薄雾比，它的颜色保留得少一些，也没有薄雾那种蓝灰空气。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Magazine Fade is a low-saturation, slightly cool print look: black lifts to about 25, contrast slope is around 0.82, saturation drops to roughly 0.62 and the frame tips slightly blue (128 grey to about 130, 129, 133). Reds and greens are cut hard, like four-colour ink on old magazine paper — quiet colour with a light grey haze.",
    goodFor: ["Editorial, fashion and still life", "Minimal interiors and clean backgrounds", "Portraits that want a muted print texture"],
    differs: "Faded Matte is warmer and keeps more saturation; Mist is cooler and airier; this one is the driest, most print-like reduction.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Faded Matte is warmer and keeps more saturation; Mist is cooler and airier; this one is the driest, most print-like reduction."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
