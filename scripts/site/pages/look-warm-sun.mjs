import { lookPage } from '../look-page.mjs';

export default lookPage('warm-sun', {
  updated: '2026-12-17',
  zh: {
    what: "暖阳是一支金色的暖调：红增益约 1.085、蓝压到 0.90，128 灰到约 (143, 125, 105)，暖偏色明显但不脏；红和肤色彩度约到 1.9 到 2.0 倍，对比接近中性（约 1.0），高光保持在 225 左右不刺眼。",
    goodFor: ["夕阳、逆光和金色时刻", "暖色灯光下的旅行与人像", "秋天、沙漠和暖色建筑"],
    differs: "和金色负片比，它更克制、高光没那么金黄，饱和也低一档；和奶油负片比，它抬黑少、反差更清楚，肤色更明亮。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和金色负片比，它更克制、高光没那么金黄，饱和也低一档；和奶油负片比，它抬黑少、反差更清楚，肤色更明亮。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Warm Sun is a golden cast: red gain around 1.085, blue pulled to 0.90, 128 grey to about (143, 125, 105), warm without turning muddy; red and skin chroma reach roughly 1.9–2.0× while contrast stays near neutral (about 1.0) and highlights remain around 225 without glare.",
    goodFor: ["Sunset, backlight and golden hour", "Travel and portraits under warm artificial light", "Autumn, desert and warm-coloured architecture"],
    differs: "Golden Film is more saturated and more yellow in the highlights; Cream Negative lifts the blacks and softens contrast, where this one keeps black and mid-tone separation.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Golden Film is more saturated and more yellow in the highlights; Cream Negative lifts the blacks and softens contrast, where this one keeps black and mid-tone separation."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
