import { lookPage } from '../look-page.mjs';

export default lookPage('airy-cream', {
  updated: '2026-12-17',
  zh: {
    what: "奶油高光把高光肩部提前到 0.52 并且压得很宽，黑位抬到约 23，对比斜率降到约 0.78；中间调暖而偏奶油（128 灰到约 141, 135, 123），蓝被收到约 0.69 倍，白位落在约 194。它是明显的暖白、低对比、柔和高光。",
    goodFor: ["窗边、逆光和柔光人像", "奶油风、日系生活方式", "白色和浅色背景的静物"],
    differs: "和哈苏奶油比，它更浅、更粉白，黑位抬得更高；和日系空气比，它明显更暖、更黄白。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和哈苏奶油比，它更浅、更粉白，黑位抬得更高；和日系空气比，它明显更暖、更黄白。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cream Highlight pulls the highlight shoulder down to 0.52 and compresses it wide, lifts blacks to about 23 and lowers the contrast slope to roughly 0.78; the mid-tones turn warm and creamy (128 grey to about 141, 135, 123), blue is reduced to about 0.69× and white lands near 194. It is visibly warm-white, low-contrast and soft in the highlights.",
    goodFor: ["Window, backlight and soft-light portraits", "Creamy, Japanese-style lifestyle", "Still life on white or pale backgrounds"],
    differs: "Hasselblad Cream is cleaner and less pale; Airy Day is neutral and cooler; this one is the warm-white, lifted-black version.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Hasselblad Cream is cleaner and less pale; Airy Day is neutral and cooler; this one is the warm-white, lifted-black version."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
