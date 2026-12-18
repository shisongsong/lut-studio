import { lookPage } from '../look-page.mjs';

export default lookPage('hasselblad-mono', {
  updated: '2026-12-17',
  zh: {
    what: "哈苏黑白用 34 / 52 / 14 的偏离红滤镜权重，S 曲线和 0.74 的柔和高光肩部让中间调平滑；它并不是完全中性的黑白，输出带很轻的暖调（白位约 224, 219, 212），像暖调相纸。",
    goodFor: ["人像、静物和婚礼黑白", "窗边柔光和阴天", "想要柔和中间调、不带冷硬感的黑白"],
    differs: "和中性黑白比，它更柔和并带轻微暖棕；和哈苏自然比，它去掉颜色但保留了哈苏式的柔高光，反差也更低。",
    faq: [
      ["这是哈苏官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考哈苏黑白的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和中性黑白比，它更柔和并带轻微暖棕；和哈苏自然比，它去掉颜色但保留了哈苏式的柔高光，反差也更低。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Hasselblad Mono uses shifted 34 / 52 / 14 weights, an S-curve and a soft 0.74 highlight shoulder for smooth mid-tones; it is not fully neutral black and white — the output carries a faint warm tone (white around 224, 219, 212), like warm-toned paper.",
    goodFor: ["Portraits, still life and wedding black and white", "Window light and overcast days", "Soft mid-tones without a cold, hard monochrome feel"],
    differs: "Mono Classic is neutral with cleaner blacks; Hasselblad Natural keeps colour; this one removes colour but keeps a gentle warm cast and lower contrast.",
    faq: [
      ["Is this an official Hasselblad LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Hasselblad Mono; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Mono Classic is neutral with cleaner blacks; Hasselblad Natural keeps colour; this one removes colour but keeps a gentle warm cast and lower contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
