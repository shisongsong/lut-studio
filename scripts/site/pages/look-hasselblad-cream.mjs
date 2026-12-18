import { lookPage } from '../look-page.mjs';

export default lookPage('hasselblad-cream', {
  updated: '2026-12-17',
  zh: {
    what: "哈苏奶油把黑位抬到约 17，对比斜率降到约 0.86，中间调暖而偏奶油（128 灰到约 138, 131, 121），肤色饱和度约 1.3 倍，蓝被收低；高光肩部从 0.55 开始压得很宽，白色柔和，整体比哈苏自然更暖更软。",
    goodFor: ["柔光人像、婚礼和室内", "奶油肤色、浅色衣物和白色背景", "需要低对比但不发灰的人像"],
    differs: "和哈苏自然比，它明显更暖、更软，黑位也更高；和奶油高光比，它保留更多中间调对比，颜色没有那么浅白。",
    faq: [
      ["这是哈苏官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考哈苏奶油的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和哈苏自然比，它明显更暖、更软，黑位也更高；和奶油高光比，它保留更多中间调对比，颜色没有那么浅白。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Hasselblad Cream lifts blacks to about 17, lowers the contrast slope to roughly 0.86, warms the mid-tones (128 grey to about 138, 131, 121) and boosts skin chroma around 1.3× while reducing blue; the highlight shoulder starts at 0.55 and compresses wide, so whites stay soft. It is warmer and softer than Hasselblad Natural.",
    goodFor: ["Soft-light portraits, weddings and interiors", "Creamy skin, pale clothing and white backgrounds", "Low-contrast portraits that should not look grey"],
    differs: "Hasselblad Natural is neutral and cleaner; Cream Highlight is paler and lifts the blacks further; this one keeps more mid-tone contrast and a little more colour.",
    faq: [
      ["Is this an official Hasselblad LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Hasselblad Cream; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Hasselblad Natural is neutral and cleaner; Cream Highlight is paler and lifts the blacks further; this one keeps more mid-tone contrast and a little more colour."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
