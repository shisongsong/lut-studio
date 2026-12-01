import { lookPage } from '../look-page.mjs';

// Measured look: luts-measured/leica-modern.cube was fitted from real Leica Q3
// "Leica Contemporary" reference pairs (camera JPEG ↔ Lightroom Adobe Color
// export of the same DNG). Fidelity numbers and method: luts-measured/README.md.
// The copy below describes what the measured LUT actually does — profiled on a
// grey ramp plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('leica-modern', {
  updated: '2026-12-01',
  zh: {
    measured: true,
    what: '这一支是徕卡实测拟合里的「中性版」：从真实的 Leica Q3「Leica Contemporary」JPEG 与同机位 RAW 导出逐像素拟合出 33³ 变换。实测行为：中间调抬亮但比经典款克制——128 灰到约 (168,170,170)（L* 约 69）；对比比中性还平一点（64 灰到 92、191 灰到 210，斜率约 0.93），黑位不压（0 灰到约 3）；白点提前收敛在 239–245。灰阶几乎是中性的（中间调 b* 在 0 附近，高光略偏冷绿，a* 约 −2.5），没有经典款的暖高光。绿色被收（色度约 ×0.82），红与肤色小幅加强，蓝基本不动。所以它更像「干净、透亮的自然显影」，不会一眼看出被调过。',
    goodFor: ['明亮的日常与旅行照，尤其是高光容易死白的场景', '阴天、室内、需要把中间调打开但不想整体变暖的照片', '肤色为主的画面：暖偏移很小，皮肤不会被推到橙色'],
    differs: '和徕卡经典比：经典中间调抬得更多（128 灰到约 188）、高光偏暖（b* +5…+7）、对比略陡（约 1.03），是明显的亮调暖调；现代更中性、更平、高光略冷，适合不想要色罩的场景。和徕卡鲜艳比：鲜艳是手写的高饱和高对比配方，会压黑、加重颜色；现代收绿、不压黑，更适合当基础显影，再在上面做局部调整。',
    faq: [
      ['这是 Leica 官方的 LUT 吗？', '不是。这是用真实 Leica 参考照片拟合出来的 33³ 色彩变换；参考来源、拟合方法和实测误差写在 luts-measured/README.md。它不含厂商发布的 LUT 文件，也不含厂商数据；参考照片本身没有随仓库分发。'],
      ['误差有多大？样本够吗？', '在 2 组 Q3 参考对上平均 ΔE00 为 2.6（p50 2.0、p90 5.7），上一版手写配方是 7.9。需要说明的是：现代这一支只有 2 组参考对（经典是 3 组），样本更少；参考里没出现过的颜色（例如很饱和的天空）靠平滑曲线与单调曲线兜底，不是逐像素拟合出来的。'],
      ['能用在 Premiere、Resolve 或手机上吗？', '可以。下载的 .cube 是标准 33³ LUT：Resolve 在 Project Settings → Color Management → Lookup Tables，Premiere 在 Lumetri → Creative → Look，Photoshop 用「颜色查找」调整图层。Lightroom Classic 不能直接读 .cube，需要先用 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    measured: true,
    what: 'This is the neutral half of the measured Leica pair: a 33³ transform fitted pixel-by-pixel from real Leica Q3 “Leica Contemporary” JPEGs against untouched RAW exports of the same shots. What it actually does: mid-tones are lifted, but far less than the Classic — a 128 grey lands near (168,170,170) (L* about 69); contrast is slightly *flatter* than neutral (64 → 92, 191 → 210, slope about 0.93); blacks are not crushed (0 → about 3); the white point rolls off early at 239–245. Greys stay close to neutral (mid-tone b* around 0, highlights a touch cool-green at a* about −2.5) with none of the Classic’s warm highlight. Greens are pulled back (chroma about ×0.82), reds and skin are nudged up slightly, blues barely move. The result reads as a clean, airy natural render rather than an obvious grade.',
    goodFor: ['Bright everyday and travel photos, especially ones whose highlights are close to clipping', 'Flat light — overcast or indoor — that needs its mid-tones opened without a warm cast', 'Skin-heavy frames: the warm shift is small, so faces are not pushed orange'],
    differs: 'Against Leica Classic: Classic lifts mid-tones far more (128 grey to about 188), warms the highlights (b* +5…+7) and is slightly steeper (about 1.03) — a bright, warm look. Modern stays neutral, flatter and a little cool, for photos that should not carry a colour cast. Against Leica Vivid: Vivid is a hand-written high-saturation, high-contrast recipe that crushes blacks; Modern pulls greens back without crushing anything, so it works better as a base render for local edits.',
    faq: [
      ['Is this an official Leica LUT?', 'No. It is a 33³ colour transform fitted from real Leica reference photographs; the sources, method and measured error are in luts-measured/README.md. It contains no vendor-published LUT file and no vendor data, and the reference photographs themselves are not redistributed.'],
      ['How large is the error, and is the sample big enough?', 'Mean ΔE00 is 2.6 on the 2 Q3 reference pairs (p50 2.0, p90 5.7); the previous hand-written recipe scored 7.9. Caveat: Modern has only 2 reference pairs (Classic has 3), so the sample is smaller — colours the references never contain (a saturated sky, for instance) come from the smooth/​monotone prior rather than from fitted pixels.'],
      ['Does it work in Premiere, Resolve or on a phone?', 'Yes. The downloaded .cube is a standard 33³ LUT: Resolve → Project Settings → Color Management → Lookup Tables, Premiere → Lumetri → Creative → Look, Photoshop → Color Lookup adjustment layer. Lightroom Classic cannot read a .cube directly; package it as a Camera Raw profile first.'],
    ],
  },
});
