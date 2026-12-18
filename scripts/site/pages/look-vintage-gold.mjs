import { lookPage } from '../look-page.mjs';

export default lookPage('vintage-gold', {
  updated: '2026-12-17',
  zh: {
    what: "金色负片是饱和的暖金复古色：红增益 1.12、蓝压到 0.86，128 灰到约 (157, 126, 85)，红和肤色的彩度推到约 2.4 到 2.7 倍，蓝被明显收住。S 曲线和高光肩部把金色压得浓而不脏，白位仍在 225 左右。",
    goodFor: ["日落、秋天和金色光线", "复古暖调人像和街头", "红黄招牌、灯光和暖色织物"],
    differs: "和暖阳比，它更金黄、饱和度更高，反差也更明显；和七十年代比，它不褪色，反而把暖色全打开。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和暖阳比，它更金黄、饱和度更高，反差也更明显；和七十年代比，它不褪色，反而把暖色全打开。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Golden Film is a saturated warm-gold retro look: red gain 1.12, blue pulled to 0.86, 128 grey to about (157, 126, 85), red and skin chroma pushed to roughly 2.4–2.7× while blue is held back. An S-curve and highlight shoulder keep the gold rich rather than muddy, with white still around 225.",
    goodFor: ["Sunsets, autumn and golden light", "Vintage warm portraits and street scenes", "Red/yellow signs, lamps and warm fabrics"],
    differs: "Warm Sun is more restrained and less yellow; Vintage 70 fades and lowers saturation, where this one opens the warm colours wide up.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Warm Sun is more restrained and less yellow; Vintage 70 fades and lowers saturation, where this one opens the warm colours wide up."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
