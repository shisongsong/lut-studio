import { lookPage } from '../look-page.mjs';

export default lookPage('pana-cine-v', {
  updated: '2026-12-17',
  zh: {
    what: "松下 Cinelike V 是鲜明、略带电影味的成片色：S 曲线给中间调一点对比，阴影偏青、高光偏暖，红绿蓝的彩度都被抬到约 1.6 到 1.8 倍；128 灰基本保持中性（约 127, 126, 125），对比约 1.08，肤色没有被推得过黄。",
    goodFor: ["夜景、街拍和旅行", "需要鲜明但不夸张的视频/照片", "红绿蓝都丰富的城市与室内场景"],
    differs: "和松下 Cinelike D 比，它的反差和饱和都高很多，可以直接出片；和电影青橙比，它的青橙分离更轻，整体更亮更自然。",
    faq: [
      ["这是松下官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考松下 Cinelike V的外观；不含厂商发布的 LUT 文件，也不含任何厂商数据。"],
      ["它和相邻的 look 怎么选？", "和松下 Cinelike D 比，它的反差和饱和都高很多，可以直接出片；和电影青橙比，它的青橙分离更轻，整体更亮更自然。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Lumix Cinelike V is a vivid, mildly cinematic finished look: an S-curve adds mid-tone contrast, shadows lean cyan and highlights warm, and red, green and blue chroma all rise to roughly 1.6–1.8×; 128 grey stays nearly neutral (about 127, 126, 125) and contrast is about 1.08, with skin kept from going yellow.",
    goodFor: ["Night scenes, street and travel", "Vivid but not extreme photos or video", "Colourful cities and interiors"],
    differs: "Lumix Cinelike D is much flatter and desaturated for grading later; Cinema Teal separates teal and orange much more strongly, where this one is brighter and more natural.",
    faq: [
      ["Is this an official Panasonic LUT?", "No. It is an original 33³ recipe written for this site, inspired by the look of Lumix Cinelike V; it contains no vendor-published LUT file and no vendor data."],
      ["How does it compare with its neighbours?", "Lumix Cinelike D is much flatter and desaturated for grading later; Cinema Teal separates teal and orange much more strongly, where this one is brighter and more natural."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
