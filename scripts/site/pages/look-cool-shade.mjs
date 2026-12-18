import { lookPage } from '../look-page.mjs';

export default lookPage('cool-shade', {
  updated: '2026-12-17',
  zh: {
    what: "冷调把画面整体推向清冷的蓝：红增益 0.925、蓝 1.075，128 灰到约 (103, 116, 132)，阴影和中间调都带蓝（b* 约 -10）；蓝的彩度约提高到 1.7 倍，对比约 1.04，整体是阴天空气感而不是强蓝滤镜。",
    goodFor: ["阴天、雪景和海边", "想拍出清冷、干净空气感的人像", "蓝灰色调的建筑与静物"],
    differs: "和哈苏清冷比，它稍微更饱和、阴影没那么沉；和蓝调黄昏比，它蓝得轻很多、反差和饱和度都更克制。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和哈苏清冷比，它稍微更饱和、阴影没那么沉；和蓝调黄昏比，它蓝得轻很多、反差和饱和度都更克制。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cool Shade turns the frame toward a clear cool blue: red gain 0.925, blue 1.075, 128 grey to about (103, 116, 132), with blue in both shadows and mid-tones (b* around -10); blue chroma rises to about 1.7× and contrast is only about 1.04×, so it reads as overcast air rather than a hard blue filter.",
    goodFor: ["Overcast days, snow and the coast", "Portraits that want a cool, clean atmosphere", "Blue-grey architecture and still life"],
    differs: "Hasselblad Cool is slightly darker in the shadows and lower in saturation; Blue Dusk is a much heavier blue with more contrast.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Hasselblad Cool is slightly darker in the shadows and lower in saturation; Blue Dusk is a much heavier blue with more contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
