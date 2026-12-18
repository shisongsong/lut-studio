import { lookPage } from '../look-page.mjs';

export default lookPage('film-tungsten', {
  updated: '2026-12-17',
  zh: {
    what: "夜色青蓝把画面整体推向冷蓝：64 灰会到约 (28, 38, 82)，128 灰到约 (91, 107, 177)，蓝色彩度到约 2.7 倍；同时阴影更蓝、高光被拉暖一点，中间调对比约 1.15 倍。它不是还原白平衡，而是一支很强的夜色造型。",
    goodFor: ["夜景、霓虹和城市灯光", "蓝调时刻的街头和建筑", "需要强烈冷暖对冲的夜戏"],
    differs: "和电影蓝比，它的蓝更极端、中间调更亮同时反差更高；和蓝调黄昏比，它更蓝、更饱和，暖高光也更明显。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影蓝比，它的蓝更极端、中间调更亮同时反差更高；和蓝调黄昏比，它更蓝、更饱和，暖高光也更明显。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Tungsten Night pushes the frame strongly toward cold blue: 64 grey reaches about (28, 38, 82), 128 grey about (91, 107, 177), blue chroma rises to roughly 2.7×; shadows go bluer and highlights are pulled a little warm, with mid-tone contrast around 1.15×. It is not a white-balance correction — it is a deliberate night grade.",
    goodFor: ["Night streets, neon and city lights", "Blue-hour streets and architecture", "Night scenes that need a strong warm/cool clash"],
    differs: "Cinema Blue is strong too but less extreme and more even; Blue Dusk is blue across the frame without this much warm highlight or contrast.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Blue is strong too but less extreme and more even; Blue Dusk is blue across the frame without this much warm highlight or contrast."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
