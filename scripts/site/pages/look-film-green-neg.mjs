import { lookPage } from '../look-page.mjs';

export default lookPage('film-green-neg', {
  updated: '2026-12-17',
  zh: {
    what: "绿调负片把负片的偏色放在绿色上：64 灰落到约 (38, 60, 44)，中间调带明显绿（a* 约 -13），红和肤色饱和度被推到约 1.6 到 1.9 倍。它比电影绿更饱和、更偏黄绿，整体像旧负片在荧光灯或树木下的味道。",
    goodFor: ["森林、草地和植物主题", "阴天、雨天或带绿色环境光的场景", "喜欢复古负片偏色的人像"],
    differs: "和电影绿比，它更饱和、更偏黄绿，没那么灰；和富士 Pro 400H 比，它的绿是整体偏色而不是只压在阴影里。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和电影绿比，它更饱和、更偏黄绿，没那么灰；和富士 Pro 400H 比，它的绿是整体偏色而不是只压在阴影里。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Green Negative puts the cast squarely in the greens: 64 grey lands near (38, 60, 44), the mid-tones carry a strong green bias (a* around -13), and red and skin chroma are pushed to about 1.6–1.9×. It is more saturated and more yellow-green than Cinema Green, like an old negative shot under fluorescent light or trees.",
    goodFor: ["Forests, grass and plant subjects", "Overcast, rainy or green-lit environments", "Portraits that want a vintage negative colour cast"],
    differs: "Cinema Green is flatter and greyer and leans cyan; Fujifilm Pro 400H keeps the green mostly in the shadows with pink highlights, whereas this one spreads it across the mid-tones.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Cinema Green is flatter and greyer and leans cyan; Fujifilm Pro 400H keeps the green mostly in the shadows with pink highlights, whereas this one spreads it across the mid-tones."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
