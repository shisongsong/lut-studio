import { lookPage } from '../look-page.mjs';

export default lookPage('film-cream', {
  updated: '2026-12-17',
  zh: {
    what: "奶油负片把黑位明显抬起来（0 灰到约 28），对比斜率降到约 0.79，中间调暖而柔（128 灰约到 146, 135, 119）；肤色饱和度提高约 1.3 倍而蓝被收低。整体是暖、软、低对比的负片色，高光肩部压得很早。",
    goodFor: ["婚礼、室内暖光人像", "窗边柔光和肤色特写", "想要奶油感、低对比的日常照片"],
    differs: "和哈苏奶油比，它的色调更暖更黄，暗部抬得更多；和柔光比，它明显更暖、更偏奶油肤色。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和哈苏奶油比，它的色调更暖更黄，暗部抬得更多；和柔光比，它明显更暖、更偏奶油肤色。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cream Negative lifts the black point visibly (0 grey to about 28), drops the contrast slope to roughly 0.79 and warms the mid-tones (128 grey to about 146, 135, 119); skin chroma is lifted around 1.3× while blue is reduced. It is a warm, soft, low-contrast negative with an early highlight shoulder.",
    goodFor: ["Weddings and warm indoor portraits", "Window light and skin close-ups", "Everyday photos that should feel creamy and low-contrast"],
    differs: "Hasselblad Cream is cleaner and less yellow; Soft Veil is neutral-hazy rather than warm and creamy.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Hasselblad Cream is cleaner and less yellow; Soft Veil is neutral-hazy rather than warm and creamy."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
