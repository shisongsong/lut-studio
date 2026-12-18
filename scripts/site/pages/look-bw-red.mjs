import { lookPage } from '../look-page.mjs';

export default lookPage('bw-red', {
  updated: '2026-12-17',
  zh: {
    what: "红滤镜黑白把亮度权重改成约 78% 红、18% 绿、4% 蓝：红色和肤色会明显提亮，蓝天空和黄绿植被被压暗；随后用 S 曲线和 1.12 倍对比收住画面。它不是整体压暗，而是按颜色重新分配明度。",
    goodFor: ["蓝天白云的风光，需要压暗天空时", "户外人像，让肤色更亮、嘴唇和血色更有层次", "建筑与红色物体突出的黑白场景"],
    differs: "和黑白高反差比，它靠红滤镜改变明暗关系，而不是只加对比；和徕卡黑白比，它的红权重更高，肤色更亮、蓝天空压得更狠。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和黑白高反差比，它靠红滤镜改变明暗关系，而不是只加对比；和徕卡黑白比，它的红权重更高，肤色更亮、蓝天空压得更狠。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Red Filter black and white changes the luminance weights to roughly 78 % red, 18 % green and 4 % blue: reds and skin brighten noticeably while blue sky and yellow-green foliage darken; an S-curve and 1.12× contrast then hold the frame together. It does not simply darken everything — it redistributes brightness by colour.",
    goodFor: ["Landscapes with blue sky and clouds that need a darker sky", "Outdoor portraits that want brighter skin and richer lips", "Architectural scenes with strong red objects"],
    differs: "Mono Contrast adds contrast on neutral weights; Leica Mono uses a gentler 50/40/10 red weighting, where this one pushes red much harder and darkens blue skies more.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Mono Contrast adds contrast on neutral weights; Leica Mono uses a gentler 50/40/10 red weighting, where this one pushes red much harder and darkens blue skies more."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
