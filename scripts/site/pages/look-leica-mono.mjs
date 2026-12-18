import { lookPage } from '../look-page.mjs';

export default lookPage('leica-mono', {
  updated: '2026-12-17',
  zh: {
    what: "徕卡黑白的通道权重是约 50% 红、40% 绿、10% 蓝：不是极端红滤镜，但仍会让肤色比普通黑白更亮、蓝天略压暗；S 曲线和约 1.10 的对比让它干净，黑位从 0 开始，白位落在约 224。",
    goodFor: ["人像和街头黑白", "希望肤色明亮、天空略暗的黑白照片", "想要比中性黑白多一点分离度的画面"],
    differs: "和红滤镜黑白比，它的红权重更低，肤色不会过亮、蓝天也不会压到发黑；和徕卡黑白高反差比，它的反差更克制，中间调更柔和。",
    faq: [
      ["这是徕卡官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考徕卡黑白的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和红滤镜黑白比，它的红权重更低，肤色不会过亮、蓝天也不会压到发黑；和徕卡黑白高反差比，它的反差更克制，中间调更柔和。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Leica Mono weights channels roughly 50 % red, 40 % green and 10 % blue: not an extreme red filter, but it still lifts skin above ordinary monochrome and slightly darkens blue sky; an S-curve and about 1.10× contrast keep it clean, with black at 0 and white near 224.",
    goodFor: ["Portraits and street black and white", "Monochrome where skin should be bright and skies slightly darker", "A little more separation than neutral black and white"],
    differs: "Red Filter uses a much stronger red weighting (78 %), pushing skin and sky further; Leica Mono HC adds much more contrast; this one stays in the middle.",
    faq: [
      ["Is this an official Leica LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Leica Mono; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Red Filter uses a much stronger red weighting (78 %), pushing skin and sky further; Leica Mono HC adds much more contrast; this one stays in the middle."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
