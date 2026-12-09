import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): the Leica colour stage plus a strong
// magenta shadow split-tone (+0.034 R / −0.022 G / +0.040 B), a 0.17 S-curve,
// green pulled 2.8 % and a warm-skin term. The copy below describes what the
// shipped cube actually does — profiled on a grey ramp plus a hue ring.
export default lookPage('leica-ccd', {
  updated: '2026-12-09',
  zh: {
    what: '这一支模仿的是老 CCD 数码机的「错色」：阴影里压进明显的洋红（实测 32 灰变成 (35,16,36)，a* +14.1、b* −10.0），越暗越紫，到中间调还有 a* +8.6，高光才慢慢回到接近中性（240 灰 a* +4.1）；同时绿被压低 2.8%，红色被单独提亮，肤色被往红/洋红方向推（肤色色相偏 −13.8°）。对比只比中性略陡（斜率 1.04），白点 225，黑位不压。饱和整体偏浓（色度 ×1.5–2.0）。观感是「有年代感的数码味」，不是干净的现代显影。',
    goodFor: ['夜景、霓虹、演唱会这类本来就多彩的场景：洋红阴影会放大氛围', '老镜头、老机身拍的日常，想要一点「2000 年代数码机」的味道', '想要暖肤色 + 紫阴影的强风格人像（建议先看预览图再决定）'],
    differs: '和徕卡经典比：经典是亮调、暖高光、阴影基本中性；CCD 的阴影是洋红偏紫，风格强得多。和徕卡现代比：现代几乎无色罩（中间调 b* 在 0 附近、对比还更平），CCD 正好相反——色罩就是它的目的。所以这三支不是「同款三档」，而是三种完全不同的显影。',
    faq: [
      ['这是徕卡 CCD 机身的官方色彩吗？', '不是。这是为本站写的原创配方，风格上参考早期 CCD 数码机的观感（洋红阴影、暖肤色、绿略降）；不含任何相机厂商的 ICC/LUT 数据。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['阴影发紫是 bug 吗？', '不是，是这支的全部意义。实测 32 灰 a* +14.1、b* −10.0，越暗越紫；不想要这个色罩就该用徕卡现代（几乎无色罩）。拍雪景、白墙这类大面积中性色时尤其明显。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This one chases the “wrong colour” of an old CCD digital camera: a strong magenta pushed into the shadows (measured: a 32 grey becomes (35,16,36), a* +14.1, b* −10.0 — the darker it gets, the more purple), still a* +8.6 in the mid-tones, only easing back to near-neutral in the highlights (240 grey a* +4.1); green is pulled down 2.8 %, red is lifted on its own, and skin is pushed toward red/magenta (skin hue shifts −13.8°). Contrast is only slightly above neutral (slope 1.04), the white point is 225 and blacks are not lifted. Saturation runs rich (chroma ×1.5–2.0). It reads as period digital character, not a clean modern render.',
    goodFor: ['Night scenes, neon and gigs — busy colour where a magenta shadow amplifies the mood', 'Everyday shots from older glass and bodies, when you want that 2000s-digital flavour', 'Strong-style portraits with warm skin and purple shadows (check the preview first)'],
    differs: 'Against Leica Classic: Classic is bright with warm highlights and essentially neutral shadows; CCD puts magenta in the darks and is far more opinionated. Against Leica Modern: Modern has almost no cast (mid-tone b* around 0, flatter contrast); CCD is the opposite — the cast is the point. These three are not three strengths of one look, they are three different developments.',
    faq: [
      ['Is this the official colour of Leica CCD bodies?', 'No. It is an original recipe written for this site, inspired by how early CCD cameras looked (magenta shadows, warm skin, slightly muted green); it contains no camera-maker ICC or LUT data. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Is the purple in the shadows a bug?', 'No — it is the whole point. Measured at a 32 grey: a* +14.1, b* −10.0, getting more purple as it darkens. If you do not want the cast, use Leica Modern, which has almost none. It is most visible on large neutral areas such as snow or white walls.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
