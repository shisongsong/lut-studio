import { lookPage } from '../look-page.mjs';

export default lookPage('punch', {
  updated: '2026-12-17',
  zh: {
    what: "高对比是直给的冲击力：三条通道各加约 1.18 倍对比，黑位轻压，红、绿、蓝的彩度都被推到约 1.8 到 2 倍，肤色受到保护。它没有明显偏色，所以看起来是“更硬、更艳”，而不是换了色调。",
    goodFor: ["街头、运动和强光下的主体", "旅行中色彩丰富的建筑与招牌", "需要一眼抓住人的缩略图和社交媒体照片"],
    differs: "和电影 709 比，它反差和饱和度都高得多，也更中性；和徕卡鲜艳比，它不带徕卡的暖调与柔肩，冲击更直接。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影 709 比，它反差和饱和度都高得多，也更中性；和徕卡鲜艳比，它不带徕卡的暖调与柔肩，冲击更直接。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Punch is direct impact: each channel gets about 1.18× contrast, black is pressed slightly, and red, green and blue chroma all climb roughly 1.8–2× while skin is protected. There is no strong cast, so it reads as harder and more saturated rather than as a different colour mood.",
    goodFor: ["Street, sport and subjects in hard light", "Colourful travel architecture and signage", "Thumbnails and social posts that must grab attention"],
    differs: "Cinema 709 is far softer and more restrained; Leica Vivid adds warmth and a gentler highlight shoulder, where Punch is more direct and neutral.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema 709 is far softer and more restrained; Leica Vivid adds warmth and a gentler highlight shoulder, where Punch is more direct and neutral."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
