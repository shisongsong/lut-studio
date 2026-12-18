import { lookPage } from '../look-page.mjs';

export default lookPage('soft-veil', {
  updated: '2026-12-17',
  zh: {
    what: "柔光把整条曲线托起来：0 灰抬到约 27，64 灰到约 80，白色压在 220 左右，反差斜率只有约 0.82，所以画面没有真正的黑，像蒙了一层很薄的雾。饱和度略降，红和肤色基本不动，绿色和蓝色收一点。",
    goodFor: ["逆光、窗光或阴天的柔光人像", "想降低对比、做出安静空气感的画面", "日系、生活方式和静物"],
    differs: "和褪色比，它的黑位抬得差不多但饱和度收得少，颜色更完整；和薄雾比，它更暖、更干净，没有薄雾那层冷灰。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和褪色比，它的黑位抬得差不多但饱和度收得少，颜色更完整；和薄雾比，它更暖、更干净，没有薄雾那层冷灰。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Soft Veil lifts the whole curve: 0 grey rises to about 27, 64 grey to about 80, white settles around 220, and the contrast slope is only about 0.82, so there is no true black and the frame reads like a thin layer of haze. Saturation is nudged down, reds and skin mostly hold, and greens and blues are trimmed slightly.",
    goodFor: ["Soft backlit, window-lit or overcast portraits", "Lower-contrast frames with a quiet, airy mood", "Japanese-style lifestyle and still life"],
    differs: "Faded Matte lifts the blacks similarly but cuts saturation harder; Mist goes cooler and greyer; this one stays warmer and keeps more colour.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Faded Matte lifts the blacks similarly but cuts saturation harder; Mist goes cooler and greyer; this one stays warmer and keeps more colour."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
