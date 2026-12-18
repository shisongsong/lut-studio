import { lookPage } from '../look-page.mjs';

export default lookPage('faded-matte', {
  updated: '2026-12-17',
  zh: {
    what: "褪色把黑位抬到约 30、对比斜率降到约 0.82，同时把饱和度压到约 0.70：128 灰到约 (137, 135, 132)，0 灰是带暖意的 (30, 28, 26)。它没有强偏色，像一张放久了的哑光照片，颜色还在但不再鲜亮，高光也很少超过 220。",
    goodFor: ["复古街拍和日常记录", "阴天、室内这类本来光比不大的场景", "日系、旧照片和怀旧题材"],
    differs: "和柔光比，它的饱和度更低、褪得更彻底；和七十年代比，它更中性，没有那层明显暖黄。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和柔光比，它的饱和度更低、褪得更彻底；和七十年代比，它更中性，没有那层明显暖黄。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Faded Matte lifts the black point to about 30, drops the contrast slope to roughly 0.82 and pulls saturation down to about 0.70: 128 grey lands near (137, 135, 132) and 0 grey is a warm (30, 28, 26). There is no strong cast — it reads like an old matte print whose colour is still there but no longer bright, with highlights rarely passing 220.",
    goodFor: ["Vintage street and everyday snapshots", "Flat overcast or indoor scenes", "Japanese-style, old-photo and nostalgic subjects"],
    differs: "Soft Veil keeps much more saturation; Vintage 70 adds a clear warm yellow layer; this one is the neutral, fully faded version.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Soft Veil keeps much more saturation; Vintage 70 adds a clear warm yellow layer; this one is the neutral, fully faded version."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
