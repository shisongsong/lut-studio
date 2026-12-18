import { lookPage } from '../look-page.mjs';

export default lookPage('leica-vivid', {
  updated: '2026-12-17',
  zh: {
    what: "徕卡鲜艳是高饱和、略暖的浓郁风格：红、肤、绿、蓝的彩度都在约 1.9 到 2.3 倍，中间调略偏暖（128 灰到约 130, 125, 120），对比约 1.12，黑位压实但高光有柔肩。它是原创配方，不是徕卡官方数据。",
    goodFor: ["旅行、风光和色彩丰富的街头", "蓝天下红黄主体突出的照片", "想要浓郁色彩但保留高光的画面"],
    differs: "和高对比比，它更暖、高光更柔，冲击力没有那么硬；和徕卡经典、徕卡现代这两支实测版比，它没有真实参考数据也更高饱和，是更风格化的选择。",
    faq: [
      ["这是徕卡官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考徕卡鲜艳的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和高对比比，它更暖、高光更柔，冲击力没有那么硬；和徕卡经典、徕卡现代这两支实测版比，它没有真实参考数据也更高饱和，是更风格化的选择。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Leica Vivid is a saturated, slightly warm style: red, skin, green and blue chroma all sit around 1.9–2.3×, the mid-tones lean warm (128 grey to about 130, 125, 120), contrast is about 1.12, blacks are grounded and highlights roll off softly. It is an original recipe, not official Leica data.",
    goodFor: ["Travel, landscapes and colourful street scenes", "Photos with red or yellow subjects against blue sky", "Rich colour while protecting highlights"],
    differs: "Punch is harder and more neutral; Leica Classic and Leica Modern are the measured reference fits and are far less saturated, so this one is the stylistic, saturated Leica-inspired option.",
    faq: [
      ["Is this an official Leica LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Leica Vivid; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Punch is harder and more neutral; Leica Classic and Leica Modern are the measured reference fits and are far less saturated, so this one is the stylistic, saturated Leica-inspired option."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
