import { lookPage } from '../look-page.mjs';

export default lookPage('cinema-blue', {
  updated: '2026-12-17',
  zh: {
    what: "电影蓝把阴影推成明显的青蓝：64 灰会落到约 (24, 47, 60)，中间调也带蓝；蓝与青的饱和度分别抬到约 1.9 倍和 1.5 倍，高光往暖里拉一点，红会略微偏洋红（约 -15°）。整体对比约 1.1 倍，适合夜景和霓虹。",
    goodFor: ["蓝调时刻与霓虹夜景", "城市街头、雨夜和冷暖对照的场景", "想给画面加冷色电影感的夜景人像"],
    differs: "和电影青橙比，它的蓝铺得更满、红色偏洋红更多，反差也略硬；和蓝调黄昏比，它多了暖高光，不是整张都偏蓝。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影青橙比，它的蓝铺得更满、红色偏洋红更多，反差也略硬；和蓝调黄昏比，它多了暖高光，不是整张都偏蓝。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Cinema Blue pushes the shadows decisively into cyan-blue: 64 grey lands near (24, 47, 60) and the mid-tones carry a blue cast too; blue and green chroma rise to roughly 1.9× and 1.5×, highlights are pulled slightly warm, and red shifts a little toward magenta (about -15°). Contrast is mild at about 1.1×, built for night and neon.",
    goodFor: ["Blue hour and neon night scenes", "City streets, rain and warm/cool contrast setups", "Night portraits that need a cold cinematic cast"],
    differs: "Cinema Teal is less dominated by blue and much more balanced; Blue Dusk makes the whole frame blue instead of pairing cold shadows with warm highlights.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Teal is less dominated by blue and much more balanced; Blue Dusk makes the whole frame blue instead of pairing cold shadows with warm highlights."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
