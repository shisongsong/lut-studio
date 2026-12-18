import { lookPage } from '../look-page.mjs';

export default lookPage('hasselblad-cool', {
  updated: '2026-12-17',
  zh: {
    what: "哈苏清冷把中间调往蓝推（128 灰到约 106, 117, 134，b* 约 -10.6），蓝彩度约到 1.7 倍，阴影明显偏冷；对比约 1.07，饱和度降到约 0.90，高光有 0.72 的柔肩，白色仍然干净。它不是重蓝滤镜，而是干净的冷调空气。",
    goodFor: ["阴天、雪景和海边人像", "冷色建筑、玻璃和静物", "需要干净白和冷阴影的风景"],
    differs: "和冷调比，它更干净、饱和度更低，白色更中性；和哈苏风光比，它的蓝是偏冷的灰蓝，不是风光的深青绿。",
    faq: [
      ["这是哈苏官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考哈苏清冷的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和冷调比，它更干净、饱和度更低，白色更中性；和哈苏风光比，它的蓝是偏冷的灰蓝，不是风光的深青绿。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Hasselblad Cool pushes the mid-tones blue (128 grey to about 106, 117, 134, b* around -10.6), increases blue chroma to about 1.7× and cools the shadows clearly; contrast is about 1.07, saturation drops to roughly 0.90 and a 0.72 highlight shoulder keeps the whites clean. It is not a heavy blue filter — it is clean, cool air.",
    goodFor: ["Overcast days, snow and coastal portraits", "Cool architecture, glass and still life", "Landscapes that need clean whites and cold shadows"],
    differs: "Cool Shade is slightly more saturated and less shadow-weighted; Hasselblad Landscape pushes deep cyan-green rather than this clean cool blue.",
    faq: [
      ["Is this an official Hasselblad LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Hasselblad Cool; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Cool Shade is slightly more saturated and less shadow-weighted; Hasselblad Landscape pushes deep cyan-green rather than this clean cool blue."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
