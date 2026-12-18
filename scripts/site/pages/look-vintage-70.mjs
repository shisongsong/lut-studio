import { lookPage } from '../look-page.mjs';

export default lookPage('vintage-70', {
  updated: '2026-12-17',
  zh: {
    what: "七十年代是一支暖黄褪色的复古 look：黑位抬到约 14，中间调偏暖黄（128 灰到约 139, 132, 122），绿和蓝的彩度都被压低（约 0.78 和 0.66 倍），红也收了一点；对比约 0.91，像老胶片在阳光下放了三十年。",
    goodFor: ["七十年代复古穿搭和街景", "暖色墙面、老建筑和室内", "想要旧照片氛围的家庭与旅行照"],
    differs: "和金色负片比，它不追求饱和，反而把颜色压旧；和褪色比，它的暖黄更明显、黑位抬得少一些。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和金色负片比，它不追求饱和，反而把颜色压旧；和褪色比，它的暖黄更明显、黑位抬得少一些。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Vintage 70 is a warm faded retro look: the black point lifts to about 14, the mid-tones turn warm yellow (128 grey to about 139, 132, 122), green and blue chroma are cut to roughly 0.78× and 0.66×, and red is pulled back a little; contrast is about 0.91, like old film left in the sun for thirty years.",
    goodFor: ["1970s styling and street scenes", "Warm walls, old buildings and interiors", "Family and travel photos that want an aged-print mood"],
    differs: "Golden Film goes for saturation rather than fading; Faded Matte is more neutral; this one puts the warm yellow cast right in the mid-tones.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Golden Film goes for saturation rather than fading; Faded Matte is more neutral; this one puts the warm yellow cast right in the mid-tones."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
