import { lookPage } from '../look-page.mjs';

// Measured look: the cube in luts-measured/leica-classic.cube was fitted from
// real Leica Q3 reference pairs (camera JPEG ↔ Lightroom Adobe Color export of
// the same DNG). Fidelity numbers and method: luts-measured/README.md.
// The copy below describes what the measured LUT actually does (profiled on a
// grey ramp and a hue ring, 35 % / 65 % lightness).
export default lookPage('leica-classic', {
  updated: '2026-12-17',
  zh: {
    measured: true,
    what: '这一支不是手写曲线，而是从真实的 Leica Q3「Leica Classic」JPEG 与同机位 RAW 导出逐像素拟合出来的：中间调大幅提亮（128 灰约到 186），阴影保持中性、高光转暖（b* 约 +6），对比比中性略陡（约 1.2 倍），饱和度温和，没有夸张的琥珀色罩。黑位不压死、白位留有余量（约 240），所以在强反差场景里也不容易炸掉。',
    goodFor: ['傍晚街头、老城街区这类暖光场景', '阴天或室内需要提亮中间调的照片', '肤色与红色同时出现在画面里的纪实/人像'],
    differs: '和徕卡现代比，这一支中间调提得更多、高光更暖、对比更陡；和徕卡 CCD 比，CCD 是阴影偏洋红、整体更中性，这一支是「亮调 + 暖高光」，没有洋红阴影。',
    faq: [
      ['这是 Leica 官方的 LUT 吗？', '不是。这是用真实 Leica 参考照片拟合出来的 33³ 色彩变换：参考来源、拟合方法和实测误差写在 luts-measured/README.md。它不含厂商发布的 LUT 文件，也不含厂商数据；参考照片本身没有随仓库分发。'],
      ['为什么和上一版的徕卡经典不一样？', '上一版是手写参数曲线，画面更暗、更琥珀；这一版是用真实 Leica Q3 的 3 组同机位参考照片（机内 Classic JPEG 对比同机 DNG 的 Lightroom 中性导出）拟合的：参考对上平均 ΔE00 3.2，旧手写版 9.8，完全不套是 8.0。实测版本来就会大幅提亮中间调，所以比旧图更亮、更柔；之前的文章配图误用了旧版画面，已于 2026-12-17 修正为当前实测版的真实渲染。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，但可以先用 Photoshop 的 Camera Raw 把它包成配置文件。'],
    ],
  },
  en: {
    measured: true,
    what: 'This one is not a hand-written curve: it was fitted pixel-by-pixel from real Leica Q3 “Leica Classic” JPEGs against untouched RAW exports of the same shots. Mid-tones are lifted hard (a 128 grey lands near 186), shadows stay neutral while highlights turn warm (b* about +6), contrast is slightly steeper than neutral (about 1.2×), and saturation stays gentle — there is no heavy amber wash. Neither black nor white is crushed (white lands around 240), so high-contrast scenes keep their headroom.',
    goodFor: ['Street and old-town scenes in late warm light', 'Flat or indoor light that needs its mid-tones opened up', 'Documentary and portraits where skin and reds share the frame'],
    differs: 'Against Leica Modern this one lifts mid-tones further, warms the highlights and adds more contrast; against Leica CCD it stays clear of the magenta shadow cast and works as a bright, warm-highlight grade instead.',
    faq: [
      ['Is this an official Leica LUT?', 'No. It is a 33³ colour transform fitted from real Leica reference photographs; the sources, method and measured error are in luts-measured/README.md. It contains no vendor-published LUT file and no vendor data, and the reference photographs themselves are not redistributed.'],
      ['Why did it change from the previous version?', 'The old version was a hand-written curve with a darker, amber cast; this version is fitted from three same-shot Leica Q3 reference pairs (in-camera Classic JPEG against the Lightroom neutral export of the same DNG): mean ΔE00 is 3.2 on the pairs, versus 9.8 for the old hand-written recipe and 8.0 for doing nothing. The measured cube genuinely lifts mid-tones, so it looks brighter and softer than the old preview; the article image was mistakenly showing the old render and was corrected to the current measured render on 2026-12-17.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first.'],
    ],
  },
});
