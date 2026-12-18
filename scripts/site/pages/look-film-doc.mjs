import { lookPage } from '../look-page.mjs';

export default lookPage('film-doc', {
  updated: '2026-12-17',
  zh: {
    what: "纪录片是一支偏冷、层次清楚的纪实 look：中间调往蓝偏（128 灰约到 107, 112, 124，b* 约 -7.7），蓝和青相对保留，红被收低（约 0.94 倍）；对比度约 1.13 倍，饱和度降到约 0.70 倍。暗部压得比较实，高光有轻微暖意。",
    goodFor: ["街头纪实、旅行和采访花絮", "阴天、室内荧光灯这类偏冷的现场光", "想让画面显得冷静、有信息量的照片"],
    differs: "和电影 709 比，它更冷、更灰、饱和度更低；和经典胶片比，它几乎没有暖棕调，肤色也更冷静。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影 709 比，它更冷、更灰、饱和度更低；和经典胶片比，它几乎没有暖棕调，肤色也更冷静。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Documentary is a cool, legible reportage look: the mid-tones lean blue (128 grey to about 107, 112, 124, b* around -7.7), blues and cyans are relatively preserved while reds are pulled back (about 0.94×); contrast rises to about 1.13× and saturation falls to about 0.70×. Blacks stay solid and highlights take a touch of warmth.",
    goodFor: ["Street reportage, travel and behind-the-scenes work", "Cool overcast or fluorescent indoor light", "Photos that should feel cool and informative"],
    differs: "Cinema 709 is warmer and less blue; Film Classic has a warm brown base where this one has none and keeps skin cooler.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema 709 is warmer and less blue; Film Classic has a warm brown base where this one has none and keeps skin cooler."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
