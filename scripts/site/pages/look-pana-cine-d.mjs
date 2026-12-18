import { lookPage } from '../look-page.mjs';

export default lookPage('pana-cine-d', {
  updated: '2026-12-17',
  zh: {
    what: "松下 Cinelike D 是拿来继续调色的灰平底片：黑位抬到约 19，对比斜率只有约 0.84，饱和度约 0.90，中间调基本中性（128 灰约到 129, 129, 131），阴影微冷、高光微暖。它不会帮你把画面做完，而是留出余量。",
    goodFor: ["视频素材和需要后期继续调色的画面", "阴天、室内等高动态场景", "想先压低对比再接 LUT 或曲线的流程"],
    differs: "和松下 Cinelike V 比，它又灰又平、饱和度低很多；和漂白黑白比，它是彩色的低对比底片，不是黑白。",
    faq: [
      ["这是松下官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考松下 Cinelike D的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和松下 Cinelike V 比，它又灰又平、饱和度低很多；和漂白黑白比，它是彩色的低对比底片，不是黑白。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Lumix Cinelike D is a flat base meant for further grading: black lifted to about 19, contrast slope only around 0.84, saturation near 0.90 and mid-tones almost neutral (128 grey to about 129, 129, 131), with cool shadows and slightly warm highlights. It does not finish the image — it leaves headroom.",
    goodFor: ["Video footage and frames that will be graded further", "High-dynamic-range overcast or indoor scenes", "Workflows that lower contrast before adding a LUT or curves"],
    differs: "Lumix Cinelike V is finished, contrasty and saturated; Bleach B&W is monochrome; this one is the colour flat stock.",
    faq: [
      ["Is this an official Panasonic LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Lumix Cinelike D; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Lumix Cinelike V is finished, contrasty and saturated; Bleach B&W is monochrome; this one is the colour flat stock."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
