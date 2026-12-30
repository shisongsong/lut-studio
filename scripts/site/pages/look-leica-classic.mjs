import { lookPage } from '../look-page.mjs';

// Measured look: fitted from
// real Leica Q3 reference pairs (camera JPEG ↔ Lightroom Adobe Color export of
// the same DNG).
// The copy below describes what the measured LUT actually does (profiled on a
// grey ramp and a hue ring, 35 % / 65 % lightness).
export default lookPage('leica-classic', {
  updated: '2026-12-17',
  zh: {
    measured: true,
    what: '这一支不是手写曲线，而是从真实的 Leica Q3「Leica Classic」JPEG 与同机位 RAW 导出逐像素拟合出来的。构建时已按灰色轴去掉参考曝光偏移：128 灰回到约 (132, 127, 119)，阴影接近中性、高光转暖（b* 约 +6），对比接近中性，白点柔和滚降到约 242，饱和度温和，没有夸张的琥珀色罩。',
    goodFor: ['傍晚街头、老城街区这类暖光场景', '阴天或室内需要提亮中间调的照片', '肤色与红色同时出现在画面里的纪实/人像'],
    differs: '和徕卡现代比，这一支中间调略暖（128 灰约 132, 127, 119）、高光明显更暖；现代更中性偏冷（128 灰约 126, 129, 128）。和徕卡 CCD 比，CCD 是阴影偏洋红、整体更中性，这一支是「暖高光」，没有洋红阴影。',
    faq: [
      ['这是 Leica 官方的 LUT 吗？', '不是。这是用真实 Leica 参考照片拟合出来的 33³ 色彩变换：它不含厂商发布的 LUT 文件，也不含厂商数据；参考照片本身没有随仓库分发。'],
      ['为什么和上一版的徕卡经典不一样？', '上一版用真实 Leica Q3 的 3 组同机位参考照片拟合，但把参考照片的曝光差也一起拟合了进去，导致 128 灰被抬到约 188，套到正常照片上会发白。这一版在构建阶段按灰色轴做曝光归一并保留色相/饱和度特征，128 灰回到约 (132, 127, 119)，高光暖调保留。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，但可以先用 Photoshop 的 Camera Raw 把它包成配置文件。'],
    ],
  },
  en: {
    measured: true,
    what: 'This one is not a hand-written curve: it was fitted pixel-by-pixel from real Leica Q3 “Leica Classic” JPEGs against untouched RAW exports of the same shots. The build now removes the reference exposure offset along the grey axis: a 128 grey lands near (132, 127, 119), shadows stay near neutral, highlights turn warm (b* about +6), contrast is close to neutral, the white point rolls off softly near 242, and saturation stays gentle — there is no heavy amber wash.',
    goodFor: ['Street and old-town scenes in late warm light', 'Flat or indoor light that needs its mid-tones opened up', 'Documentary and portraits where skin and reds share the frame'],
    differs: 'Against Leica Modern this one has slightly warmer mid-tones (128 grey near 132, 127, 119) and clearly warmer highlights; Modern is more neutral and cool (128 grey near 126, 129, 128). Against Leica CCD it stays clear of the magenta shadow cast and works as a warm-highlight grade instead.',
    faq: [
      ['Is this an official Leica LUT?', 'No. It is a 33³ colour transform fitted from real Leica reference photographs;  It contains no vendor-published LUT file and no vendor data, and the reference photographs themselves are not redistributed.'],
      ['Why did it change from the previous version?', 'The previous version fitted three same-shot Leica Q3 reference pairs, but also baked in the exposure difference of the reference photos: a 128 grey was lifted to about 188, which washed out normal photos. This build normalises the grey axis for exposure while keeping the hue/saturation character, bringing a 128 grey back to about (132, 127, 119) with the warm highlight retained.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first.'],
    ],
  },
});
