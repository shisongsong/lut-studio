import { lookPage } from '../look-page.mjs';

export default lookPage('pana-l-monochrome', {
  updated: '2026-12-17',
  zh: {
    what: "松下 L.单色是一支平灰、低反差的黑白：亮度权重约 26 / 62 / 12，S 曲线很轻，黑位抬到约 12，32 灰到约 28、128 灰到约 127，白位约 219。整体没有明显偏色，明暗关系温和，适合把注意力放在形状和质地上。",
    goodFor: ["日常、咖啡馆和街头黑白", "柔和光线下的人像与静物", "需要平缓灰阶、不抢眼的背景"],
    differs: "和中性黑白比，它的黑位更抬、反差更低；和松下 L.单色 D 比，它明显更平更亮，不是深黑路线。",
    faq: [
      ["这是松下官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考松下 L.单色的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和中性黑白比，它的黑位更抬、反差更低；和松下 L.单色 D 比，它明显更平更亮，不是深黑路线。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Lumix L. Monochrome is a flat, low-contrast black and white: luminance weights around 26 / 62 / 12, a light S-curve, black lifted to about 12, 32 grey to about 28, 128 grey to about 127 and white near 219. There is no visible cast; the tonal relationships are gentle, keeping attention on shape and texture.",
    goodFor: ["Everyday, café and street black and white", "Portraits and still life in soft light", "Calm backgrounds that should not steal attention"],
    differs: "Mono Classic keeps black at zero and adds a little more contrast; Lumix L. Monochrome D goes the opposite way with deep blacks and high contrast.",
    faq: [
      ["Is this an official Panasonic LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Lumix L. Monochrome; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Mono Classic keeps black at zero and adds a little more contrast; Lumix L. Monochrome D goes the opposite way with deep blacks and high contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
