import { lookPage } from '../look-page.mjs';

export default lookPage('cinema-noir', {
  updated: '2026-12-17',
  zh: {
    what: "暗调电影是第一支真正“压暗”的电影 look：29% 左右的反差提升加上 1.22 的 gamma，让 64 灰只剩约 13 的亮度，几乎把阴影收进黑里；饱和度降到约一半，阴影偏冷、高光略暖。它不是黑白，而是很低饱和的暗调彩色。",
    goodFor: ["黑色电影式的夜景和雨夜街头", "强光比、硬阴影的场景", "需要压暗环境、突出高光的犯罪/悬疑题材"],
    differs: "和电影蓝比，它明显更暗、饱和度更低，也没有那么重的蓝；和电影 709 比，它把阴影和中间调都压了下去，反差更硬。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影蓝比，它明显更暗、饱和度更低，也没有那么重的蓝；和电影 709 比，它把阴影和中间调都压了下去，反差更硬。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cinema Noir is the darkest of the cinema looks: about 29 % more contrast plus a 1.22 gamma drops 64 grey to roughly 13, pulling the shadows nearly into black; saturation falls to about half, shadows lean cool and highlights stay slightly warm. It is not black and white — it is a low-saturation colour grade built for shadow.",
    goodFor: ["Film-noir night scenes and rainy streets", "High-contrast light with hard shadows", "Crime or thriller subjects where the environment should recede"],
    differs: "Cinema Blue is far more blue and much brighter; Cinema 709 leaves the shadows open and reads neutral; this one trades shadow detail for weight and low saturation.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Blue is far more blue and much brighter; Cinema 709 leaves the shadows open and reads neutral; this one trades shadow detail for weight and low saturation."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
