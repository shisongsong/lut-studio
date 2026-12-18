import { lookPage } from '../look-page.mjs';

export default lookPage('leica-mono-contrast', {
  updated: '2026-12-17',
  zh: {
    what: "徕卡黑白高反差用约 52 / 38 / 10 的红绿蓝权重，加上更强的 S 曲线、1.12 倍对比和更低的黑位：32 灰被压到约 2，64 灰到约 37，186 灰到约 197；高光有 0.84 的柔肩，所以黑很实但白不会硬爆。",
    goodFor: ["硬光街头、建筑和几何", "需要黑白分离度的人像与纪实", "想要徕卡式硬朗黑白但保留高光的照片"],
    differs: "和徕卡黑白比，它更硬、暗部更沉；和中性黑白高反差比，它带红滤镜权重，肤色更亮、蓝天更暗。",
    faq: [
      ["这是徕卡官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考徕卡黑白高反差的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和徕卡黑白比，它更硬、暗部更沉；和中性黑白高反差比，它带红滤镜权重，肤色更亮、蓝天更暗。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Leica Mono HC weights channels roughly 52 / 38 / 10 (red/green/blue) and stacks a stronger S-curve, 1.12× contrast and a lower black point: 32 grey goes down to about 2, 64 grey to about 37 and 186 grey to about 197; a 0.84 highlight shoulder keeps whites from clipping hard while blacks stay solid.",
    goodFor: ["Hard-light street, architecture and geometry", "Portraits and reportage that need strong monochrome separation", "A harder Leica-style black and white without blown highlights"],
    differs: "Leica Mono is gentler in the mid-tones; Mono Contrast is neutral-weighted; this one combines red-filter channel weighting with strong contrast.",
    faq: [
      ["Is this an official Leica LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Leica Mono HC; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Leica Mono is gentler in the mid-tones; Mono Contrast is neutral-weighted; this one combines red-filter channel weighting with strong contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
