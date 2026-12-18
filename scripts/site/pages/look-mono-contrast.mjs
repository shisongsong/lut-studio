import { lookPage } from '../look-page.mjs';

export default lookPage('mono-contrast', {
  updated: '2026-12-17',
  zh: {
    what: "黑白高反差用普通亮度权重加一条更陡的 S 曲线和约 1.22 倍对比：32 灰被压到约 5，64 灰到约 43，186 灰到约 191，白位约 224。它不偏色，也不使用红滤镜，所以是纯粹靠明暗分离增强冲击力的黑白。",
    goodFor: ["建筑、几何和强光下的影子", "需要强调云层和天空层次的风景", "硬朗的黑白纪实"],
    differs: "和中性黑白比，它的阴影更黑、反差明显更强；和红滤镜黑白比，它不会单独压暗蓝天或提亮肤色，只是整体加大反差。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和中性黑白比，它的阴影更黑、反差明显更强；和红滤镜黑白比，它不会单独压暗蓝天或提亮肤色，只是整体加大反差。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Mono Contrast adds a steeper S-curve and about 1.22× contrast on ordinary luminance weights: 32 grey drops to about 5, 64 grey to about 43, 186 grey rises to about 191 and white sits near 224. It has no colour cast and no red-filter weighting, so the punch comes purely from tonal separation.",
    goodFor: ["Architecture, geometry and hard-light shadows", "Landscapes where cloud and sky layers should stand out", "Graphic documentary black and white"],
    differs: "Mono Classic is far gentler and keeps more shadow detail; Red Filter darkens skies and brightens skin through channel weighting, while this one only steepens contrast.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Mono Classic is far gentler and keeps more shadow detail; Red Filter darkens skies and brightens skin through channel weighting, while this one only steepens contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
