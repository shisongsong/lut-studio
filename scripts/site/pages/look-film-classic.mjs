import { lookPage } from '../look-page.mjs';

export default lookPage('film-classic', {
  updated: '2026-12-30',
  zh: {
    what: "经典胶片直接沿用 FilmLab 的 LUT 处理链：从 FilmLab 原始 33³ 色表出发，先用 smoothColor 在色表节点上修正灰蓝到橙色的过渡，再用三次 B 样条重采样到 65³，最后用 deepPrint 分开调整明度与两组色差。成品是 65³ LUT：暗部抬起（0 灰约到 26,23,28），中间调偏暖（128 灰约到 138,133,120），高光柔和收敛（255 灰约到 232,226,208）。",
    goodFor: ["日常人像、街头和旅行照", "明亮但高光容易发硬的场景", "想要一点胶片色的厚度、又不想明显偏黄的照片"],
    differs: "本站其余 look 是 33³ 配方；这一支是唯一直接使用 FilmLab 65³ 生成链的 look，暗部抬得更高、高光收得更柔。和奶油负片比，它的黑位不是简单抬灰，而是带一点冷紫底色；和经典电影系 look 比，它的对比更克制。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。它基于 FilmLab 分享的原创处理链与原始 33³ 色表，用 smoothColor、三次 B 样条和 deepPrint 在本地生成 65³ LUT；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["为什么只有这一支是 65³？", "FilmLab 的 deepPrint 是在 65³ 网格上定义并烘焙的；其余 look 是本站 33³ 配方，强行套用同一组 FilmLab 参数会改变它们原来的颜色。这里只对原始 FilmLab film-classic 色表做忠实移植。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 65³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Film Classic uses FilmLab's LUT chain directly: starting from FilmLab's original 33³ cube, smoothColor corrects node-level transitions from grey-blue to orange, cubic B-spline resampling lifts it to 65³, and deepPrint separates luminance from the two chroma differences. The result is a 65³ LUT: lifted blacks (0 grey lands near 26, 23, 28), warm mid-tones (128 grey near 138, 133, 120) and softly rolled highlights (255 grey near 232, 226, 208).",
    goodFor: ["Everyday portraits, street and travel photos", "Bright scenes whose highlights tend to harden", "Photos that want filmic density without an obvious yellow cast"],
    differs: "The other looks on this site are 33³ recipes; this is the only look built with FilmLab's 65³ chain, with higher lifted blacks and softer highlights. Against Cream Negative its black point is not a plain grey lift but carries a slightly cool violet base; against the classic cinematic looks it keeps contrast more restrained.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is built from FilmLab's shared original processing chain and original 33³ cube, generating a 65³ LUT locally with smoothColor, cubic B-spline resampling and deepPrint. It contains no film-scan data and no vendor-published LUT data."],
      ["Why is only this look 65³?", "FilmLab defines and bakes deepPrint on a 65³ grid. The other looks are this site's 33³ recipes; applying the same FilmLab parameters to them would alter their intended colours. Only the original FilmLab film-classic cube is ported faithfully here."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 65³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
