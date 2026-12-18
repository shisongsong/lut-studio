import { lookPage } from '../look-page.mjs';

export default lookPage('style-dusk', {
  updated: '2026-12-17',
  zh: {
    what: "蓝调黄昏让整张照片偏蓝：红增益 0.88、蓝 1.16，128 灰到约 (96, 112, 153)，蓝和红都带一点紫移（红约 -33°），蓝彩度约到 2 倍。对比约 1.07，饱和度略降到 0.88，所以是傍晚那种发蓝的空气感，而不是夸张霓虹。",
    goodFor: ["蓝调时刻、雨雾和黄昏最后的天空", "城市夜景与冷调街景", "想要安静、偏冷的情绪照片"],
    differs: "和电影蓝比，它整张都偏蓝、没有暖高光，也没有那么高的反差；和夜色青蓝比，它蓝得轻得多、饱和度也更克制。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影蓝比，它整张都偏蓝、没有暖高光，也没有那么高的反差；和夜色青蓝比，它蓝得轻得多、饱和度也更克制。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Blue Dusk tints the whole photo blue: red gain 0.88, blue 1.16, 128 grey to about (96, 112, 153), red and blue shifted slightly purple (red about -33°), and blue chroma around 2×. Contrast is about 1.07 and saturation drops slightly to 0.88, so it reads as the blue air of late evening rather than loud neon.",
    goodFor: ["Blue hour, rain haze and the last light of dusk", "City nights and cool street scenes", "Quiet, cool-toned mood photos"],
    differs: "Cinema Blue keeps warm highlights and more contrast; Tungsten Night is far bluer and more saturated; this one is a softer, all-over blue.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Blue keeps warm highlights and more contrast; Tungsten Night is far bluer and more saturated; this one is a softer, all-over blue."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
