import { lookPage } from '../look-page.mjs';

export default lookPage('bw-bleach', {
  updated: '2026-12-17',
  zh: {
    what: "漂白黑白模拟银盐漂白（bleach bypass）：红、绿、蓝按约 0.35 / 0.50 / 0.15 加权，S 曲线加 1.15 倍对比，黑位略抬（0 灰到约 3，128 灰到约 130），高光压到约 218 并带一点发银的亮感。它比普通黑白更硬，但中间调不是死黑。",
    goodFor: ["工业、金属和硬光街头", "需要粗粝质感的纪实", "强对比但不想要纯黑死白的画面"],
    differs: "和黑白高反差比，它抬了一点黑位并压住高光，亮部有银盐感；和银盐比，它反差更硬、中间调更亮，黑色更深。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和黑白高反差比，它抬了一点黑位并压住高光，亮部有银盐感；和银盐比，它反差更硬、中间调更亮，黑色更深。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Bleach B&W mimics bleach bypass: red, green and blue are weighted roughly 0.35 / 0.50 / 0.15, an S-curve plus 1.15× contrast hardens the frame, black lifts slightly (0 grey to about 3, 128 grey to about 130) and highlights compress toward 218 with a silvery top end. It is harder than plain monochrome without crushing the mid-tones to black.",
    goodFor: ["Industry, metal and hard-light street scenes", "Gritty documentary work", "High contrast without pure black-and-white clipping"],
    differs: "Mono Contrast crushes the shadows more and does not lift the mid-tones; Silver Gelatin keeps deeper blacks and a smoother tone curve, where Bleach is punchier and highlights look metallic.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Mono Contrast crushes the shadows more and does not lift the mid-tones; Silver Gelatin keeps deeper blacks and a smoother tone curve, where Bleach is punchier and highlights look metallic."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
