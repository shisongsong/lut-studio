import { lookPage } from '../look-page.mjs';

export default lookPage('pana-l-monochrome-d', {
  updated: '2026-12-17',
  zh: {
    what: "松下 L.单色 D 是同一组亮度权重的高反差版本：S 曲线加约 1.16 倍对比，32 灰压到约 15、64 灰到约 46，黑位从 0 开始并压得更实，白位约 223，高光有 0.86 的短肩保护。它比 L.单色硬朗得多。",
    goodFor: ["硬光、建筑和强阴影", "需要深黑和高分离度的黑白纪实", "人像中强调轮廓和对比"],
    differs: "和松下 L.单色比，它的黑更深、反差明显更高；和中性黑白高反差比，它的亮度权重偏绿，肤色略沉、反差略柔一点。",
    faq: [
      ["这是松下官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考松下 L.单色 D的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和松下 L.单色比，它的黑更深、反差明显更高；和中性黑白高反差比，它的亮度权重偏绿，肤色略沉、反差略柔一点。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Lumix L. Monochrome D is the high-contrast version of the same weights: an S-curve plus about 1.16× contrast drops 32 grey to roughly 15 and 64 grey to about 46, starts black at 0 and holds it firm, with white around 223 and a short 0.86 highlight shoulder. It is much harder than L. Monochrome.",
    goodFor: ["Hard light, architecture and strong shadows", "Documentary black and white with deep blacks", "Portraits where contour and contrast matter"],
    differs: "Lumix L. Monochrome is flat and lifted; Mono Contrast is neutral-weighted and a little harsher; this one adds green-weighted skin tones to a high-contrast curve.",
    faq: [
      ["Is this an official Panasonic LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Lumix L. Monochrome D; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Lumix L. Monochrome is flat and lifted; Mono Contrast is neutral-weighted and a little harsher; this one adds green-weighted skin tones to a high-contrast curve."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
