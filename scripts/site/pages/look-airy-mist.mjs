import { lookPage } from '../look-page.mjs';

export default lookPage('airy-mist', {
  updated: '2026-12-17',
  zh: {
    what: "薄雾是空气感里最轻、最低对比的一支：黑位抬到约 34，对比斜率约 0.76，饱和度降到约 0.80，整体略微偏冷（128 灰到约 131, 133, 138）。它不是把颜色抽干，而是让画面像隔着一层冷雾，反差和饱和度都往后退。",
    goodFor: ["阴天、森林和海边的清冷空气感", "极简、留白多的构图", "人像和静物需要轻、淡、冷的感觉"],
    differs: "和日系空气比，它更灰、更冷，黑位抬得更高；和杂志褪色比，它的颜色更多一些，没那么“印刷”。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和日系空气比，它更灰、更冷，黑位抬得更高；和杂志褪色比，它的颜色更多一些，没那么“印刷”。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Mist is the lightest, lowest-contrast airy look: blacks lift to about 34, contrast slope is around 0.76, saturation drops to roughly 0.80 and the frame leans cool (128 grey to about 131, 133, 138). It does not drain colour — it simply pushes contrast and saturation back like a pane of cold mist.",
    goodFor: ["Overcast, forest and coastal air", "Minimal compositions with lots of negative space", "Portraits and still life that should feel light, pale and cool"],
    differs: "Airy Day is brighter and keeps more contrast; Magazine Fade is more desaturated and less blue; this one sits in the middle with a cool, lifted black.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Airy Day is brighter and keeps more contrast; Magazine Fade is more desaturated and less blue; this one sits in the middle with a cool, lifted black."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
