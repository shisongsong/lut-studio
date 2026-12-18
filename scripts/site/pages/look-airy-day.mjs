import { lookPage } from '../look-page.mjs';

export default lookPage('airy-day', {
  updated: '2026-12-17',
  zh: {
    what: "日系空气是明亮、低饱和的白天调子：黑位只抬到约 13，整体提亮（128 灰到约 134, 138, 135），对比斜率约 0.91，饱和约 0.94，绿色略偏清透、阴影带一点冷。它的反差不算极低，所以画面仍然清楚，只是空气感更轻。",
    goodFor: ["户外日常、咖啡馆和旅行", "想要清透日系感的人像", "阴天和窗边自然光"],
    differs: "和富士 Pro 400H 比，它没有明显的粉调高光，颜色更中性清淡；和奶油高光比，它的白不暖黄、黑位更低。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和富士 Pro 400H 比，它没有明显的粉调高光，颜色更中性清淡；和奶油高光比，它的白不暖黄、黑位更低。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Airy Day is a bright, low-saturation daylight grade: the black point lifts only to about 13, the frame opens up (128 grey to about 134, 138, 135), contrast slope is around 0.91, saturation about 0.94, with slightly cleaner greens and a cool hint in the shadows. Contrast is not extremely low, so the image stays clear while feeling lighter.",
    goodFor: ["Everyday outdoors, cafés and travel", "Portraits that should feel clean and Japanese-style", "Overcast days and window light"],
    differs: "Fujifilm Pro 400H has pink highlights and mint shadows; Cream Highlight is warmer in the whites and keeps blacks lower; this one is the neutral, clear version.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Fujifilm Pro 400H has pink highlights and mint shadows; Cream Highlight is warmer in the whites and keeps blacks lower; this one is the neutral, clear version."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
