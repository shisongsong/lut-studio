import { lookPage } from '../look-page.mjs';

export default lookPage('style-warmth', {
  updated: '2026-12-17',
  zh: {
    what: "暖光室内模拟钨丝灯下的暖黄：红增益 1.14、蓝压到 0.80，0 灰抬到约 20，128 灰到约 (155, 129, 96)，暖偏色很强但中间调被压低对比（斜率约 0.84）。红和肤色饱和度接近 2 倍，高光压成柔和暖白。",
    goodFor: ["钨丝灯、餐厅、酒吧和暖光室内", "夜晚的客厅、静物与人物", "想要老照片般暖黄氛围的冬日场景"],
    differs: "和暖阳比，它更暖更黄、黑位抬得更高，像室内钨丝灯而不是夕阳；和奶油负片比，它的暖偏橙黄更重、饱和度更高。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和暖阳比，它更暖更黄、黑位抬得更高，像室内钨丝灯而不是夕阳；和奶油负片比，它的暖偏橙黄更重、饱和度更高。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Warm Interior mimics warm tungsten light: red gain 1.14, blue cut to 0.80, 0 grey lifted to about 20, 128 grey to about (155, 129, 96) — a strong warm cast but with mid-tone contrast lowered to a slope near 0.84. Red and skin chroma approach 2× while highlights compress into a soft warm white.",
    goodFor: ["Tungsten, restaurants, bars and warm indoor light", "Evening living rooms, still life and people", "Winter scenes that want an old-photo amber warmth"],
    differs: "Warm Sun is more golden daylight and keeps its blacks; Cream Negative is gentler and creamier, while this one is heavier in orange-yellow and much more saturated.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Warm Sun is more golden daylight and keeps its blacks; Cream Negative is gentler and creamier, while this one is heavier in orange-yellow and much more saturated."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
