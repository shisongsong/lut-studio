import { lookPage } from '../look-page.mjs';

export default lookPage('vintage-instant', {
  updated: '2026-12-17',
  zh: {
    what: "一次成像是拍立得式的低对比色彩：黑位不是黑，而是带紫的 (49, 33, 57)，阴影偏青紫、高光偏暖（128 灰到约 143, 137, 139），对比斜率只有约 0.72，饱和度降到约 0.70。颜色像在一张白色相纸上显影，黑位永远蒙着一层化学雾。",
    goodFor: ["拍立得、派对和夏日日常", "强光人像和闪光灯照片", "想要彩色相纸怀旧感的静物"],
    differs: "和褪色比，它的黑位带明显的紫青，不是中性灰；和空气感比，它更旧、更哑光，颜色也更偏化学紫。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和褪色比，它的黑位带明显的紫青，不是中性灰；和空气感比，它更旧、更哑光，颜色也更偏化学紫。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Instant Film is an instant-photo colour look: the black point is not black but purple-tinted (49, 33, 57), shadows lean cyan-violet, highlights warm (128 grey to about 143, 137, 139), contrast slope is only about 0.72 and saturation falls to roughly 0.70. It reads like colour developing on paper, with a permanent chemical veil over the blacks.",
    goodFor: ["Instant-photo, party and summer snapshots", "Hard-light portraits and flash photos", "Still life that wants the nostalgia of colour paper"],
    differs: "Faded Matte has a neutral lifted black rather than purple-cyan; Airy Cream is cleaner and warmer, where this one keeps the matte purple shadows.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Faded Matte has a neutral lifted black rather than purple-cyan; Airy Cream is cleaner and warmer, where this one keeps the matte purple shadows."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
