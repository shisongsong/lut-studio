import { lookPage } from '../look-page.mjs';

export default lookPage('mono-classic', {
  updated: '2026-12-17',
  zh: {
    what: "中性黑白是干净的黑白基准：三通道走同一亮度轴，斜率约 1.06，黑位从 0 开始、白位收在约 222，没有明显偏色，灰阶过渡平顺。它不模拟某一款胶片，而是给你一张通透、可以直接继续调的黑白底。",
    goodFor: ["日常黑白、街头和建筑", "人像和静物，需要准确肤色明度时", "后期还要继续拉曲线或加颗粒的黑白底稿"],
    differs: "和松下 L.单色比，它的黑位更实、反差略高；和黑白高反差比，它温和得多，高光也留得更多。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和松下 L.单色比，它的黑位更实、反差略高；和黑白高反差比，它温和得多，高光也留得更多。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Mono Classic is the clean black-and-white baseline: all three channels run through the same luminance axis, the slope is about 1.06, black starts at 0 and white settles around 222, with no visible cast and smooth grey transitions. It does not imitate one film stock — it gives you a clear monochrome base you can keep working on.",
    goodFor: ["Everyday black and white, street and architecture", "Portraits and still life where luminance accuracy matters", "A base for adding grain or further curves later"],
    differs: "Lumix L. Monochrome starts from a slight grey lift and is flatter; Mono Contrast is much harder and leaves less highlight; this one sits in between with clean blacks.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Lumix L. Monochrome starts from a slight grey lift and is flatter; Mono Contrast is much harder and leaves less highlight; this one sits in between with clean blacks."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
