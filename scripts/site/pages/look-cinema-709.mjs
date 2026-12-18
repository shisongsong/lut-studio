import { lookPage } from '../look-page.mjs';

export default lookPage('cinema-709', {
  updated: '2026-12-17',
  zh: {
    what: "电影 709 是把画面收进 Rec.709 监看感的一支：轻 S 曲线把 64 灰压到约 37、240 白收在约 207，饱和度往回收（整体约 0.82 倍），阴影加了一点冷、高光带一点暖。肤色被单独按住，不会因为曲线变陡而发红。",
    goodFor: ["视频截图或需要 Rec.709 观感的画面", "日常街拍和纪实，不想让色彩抢戏", "需要给后期留余地的中性底片"],
    differs: "和电影青橙比，它几乎不带青橙分离，颜色更克制；和暗调电影比，它没有压暗中间调，高光也留得更多；和漂白比，它保留完整的彩色。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影青橙比，它几乎不带青橙分离，颜色更克制；和暗调电影比，它没有压暗中间调，高光也留得更多；和漂白比，它保留完整的彩色。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cinema 709 pulls a frame toward a Rec.709 monitor look: a light S-curve takes 64 grey down to about 37 and trims 240 white to about 207, saturation is pulled back to roughly 0.82×, shadows lean slightly cool and highlights slightly warm. Skin is held in place so the steeper curve does not turn faces red.",
    goodFor: ["Video stills or footage that should read as Rec.709", "Everyday street and documentary frames where colour should not dominate", "A neutral base that leaves room for further grading"],
    differs: "Cinema Teal separates shadows and highlights much harder; Cinema Noir crushes the mid-tones and drops saturation further; Film Bleach strips colour almost entirely, while this one keeps it.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Teal separates shadows and highlights much harder; Cinema Noir crushes the mid-tones and drops saturation further; Film Bleach strips colour almost entirely, while this one keeps it."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
