import { lookPage } from '../look-page.mjs';

export default lookPage('haze-dream', {
  updated: '2026-12-17',
  zh: {
    what: "雾面把黑位抬到约 22、对比斜率降到约 0.84，中间调微微偏蓝（128 灰到约 130, 132, 140），高光加了偏冷的薄雾，饱和度降到约 0.84。它比柔光更冷，亮部像蒙着一层水汽，但颜色没有完全消失。",
    goodFor: ["逆光、晨雾和窗边的柔光人像", "情绪片、雨景和安静室内", "需要柔和高光但不想完全褪色的照片"],
    differs: "和柔光比，它更偏冷、高光带蓝；和薄雾比，它更亮一些，中间调也更有颜色。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和柔光比，它更偏冷、高光带蓝；和薄雾比，它更亮一些，中间调也更有颜色。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Haze Dream lifts blacks to about 22, lowers the contrast slope to roughly 0.84, nudges the mid-tones slightly cool (128 grey to about 130, 132, 140), adds a cool haze to highlights and drops saturation to about 0.84. It is cooler than Soft Veil — highlights feel misty — while colour does not disappear completely.",
    goodFor: ["Backlight, morning mist and soft window portraits", "Moody frames, rain and quiet interiors", "Photos that want soft highlights without full fading"],
    differs: "Soft Veil is warmer and cleaner; Mist is flatter and greyer; this one keeps a little more brightness and colour in the mid-tones.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Soft Veil is warmer and cleaner; Mist is flatter and greyer; this one keeps a little more brightness and colour in the mid-tones."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
