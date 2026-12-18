import { lookPage } from '../look-page.mjs';

export default lookPage('film-eter', {
  updated: '2026-12-17',
  zh: {
    what: "电影绿是一支低饱和、偏青绿的胶片 look：64 灰到约 (47, 58, 53)，中间调明显带绿蓝（a* 约 -6），饱和度只有约 0.68 倍；暗部抬到约 30 左右，高光收得很柔。红被收得最厉害（约 0.75 倍），所以它适合有大量绿植、阴天或工业环境的画面。",
    goodFor: ["森林、草地和阴天外景", "安静、克制的纪实和日系场景", "想要院线胶片感但不想画面发灰的人像"],
    differs: "和绿调负片比，它更灰、饱和度更低，绿色偏青而不是偏黄绿；和富士 Pro 400H 比，它少了粉调高光和薄荷感，更靠近电影负片。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和绿调负片比，它更灰、饱和度更低，绿色偏青而不是偏黄绿；和富士 Pro 400H 比，它少了粉调高光和薄荷感，更靠近电影负片。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cinema Green is a desaturated, cyan-leaning film look: 64 grey lands near (47, 58, 53), the mid-tones carry a clear green-blue cast (a* around -6) and saturation falls to about 0.68×; shadows lift to around 30 and highlights roll off gently. Red is cut hardest (about 0.75×), which suits foliage, overcast weather and industrial surroundings.",
    goodFor: ["Forests, grass and overcast exteriors", "Quiet documentary and Japanese-style scenes", "Cinematic portraits that should not look washed out"],
    differs: "Green Negative is more saturated and pushes the cast toward yellow-green; Fujifilm Pro 400H has mint shadows and pink highlights, where this is a flatter, more cinema-negative green.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Green Negative is more saturated and pushes the cast toward yellow-green; Fujifilm Pro 400H has mint shadows and pink highlights, where this is a flatter, more cinema-negative green."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
