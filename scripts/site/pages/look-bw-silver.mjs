import { lookPage } from '../look-page.mjs';

export default lookPage('bw-silver', {
  updated: '2026-12-17',
  zh: {
    what: "银盐用标准亮度权重加 1.12 的 gamma 和略降的黑位（0 灰到 0，32 灰到约 11，128 灰到约 112），高光平顺落到约 224。它没有红滤镜那种夸张的肤色提亮，胜在深黑、平滑的中间调和全色响应。",
    goodFor: ["人像和静物，需要细腻灰阶时", "暗房银盐风格的黑白照片", "室内柔光或阴天的黑白"],
    differs: "和中性黑白比，它的黑更深、中间调更沉、对比略高；和漂白黑白比，它没有高光发银和抬黑，更接近传统银盐。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和中性黑白比，它的黑更深、中间调更沉、对比略高；和漂白黑白比，它没有高光发银和抬黑，更接近传统银盐。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Silver Gelatin uses neutral luminance weights with a 1.12 gamma and a slightly lowered black point (0 grey to 0, 32 grey to about 11, 128 grey to about 112), while highlights roll smoothly to about 224. It avoids the exaggerated skin lift of a red filter and focuses on deep blacks, smooth mid-tones and a full-spectrum response.",
    goodFor: ["Portraits and still life that need delicate greys", "Darkroom silver-gelatin black and white", "Soft indoor or overcast monochrome"],
    differs: "Mono Classic keeps the mid-tones lighter and more open; Bleach B&W has a lifted, metallic highlight; this one sits darker with smooth transitions.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Mono Classic keeps the mid-tones lighter and more open; Bleach B&W has a lifted, metallic highlight; this one sits darker with smooth transitions."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
