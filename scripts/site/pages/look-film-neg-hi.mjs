import { lookPage } from '../look-page.mjs';

export default lookPage('film-neg-hi', {
  updated: '2026-12-17',
  zh: {
    what: "专业负片把暖调负片的饱和度推得很足：红和肤色的彩度分别到约 2.4 倍和 2.6 倍，整体中间调明显偏暖（128 灰约到 150, 126, 101），对比约 1.07 倍，高光柔和不炸。它像阳光下的高饱和彩色负片，红黄干净，肤色被单独护住。",
    goodFor: ["暖光或黄昏的人像", "街拍里的红黄色招牌、墙面和织物", "想要浓郁但不过曝的旅行照片"],
    differs: "和金色负片比，它更偏橙棕、高光没那么金黄；和奶油负片比，它的对比和饱和度都高得多，肤色更鲜活。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和金色负片比，它更偏橙棕、高光没那么金黄；和奶油负片比，它的对比和饱和度都高得多，肤色更鲜活。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Pro Negative pushes a warm colour negative hard: red and skin chroma reach roughly 2.4× and 2.6×, the mid-tones sit clearly warm (128 grey to about 150, 126, 101), contrast is about 1.07× and highlights stay soft instead of clipping. It reads like a saturated daylight negative with clean reds and yellows and protected skin.",
    goodFor: ["Portraits in warm light or at golden hour", "Street scenes with red and yellow signs, walls or fabric", "Travel photos that should be rich without blowing out"],
    differs: "Golden Film leans more yellow-gold in the whites and is a little brighter; Cream Negative is far softer, lower in contrast and much less saturated.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Golden Film leans more yellow-gold in the whites and is a little brighter; Cream Negative is far softer, lower in contrast and much less saturated."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
