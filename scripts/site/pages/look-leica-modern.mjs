import { lookPage } from '../look-page.mjs';

// Measured look: fitted from real Leica Q3
// "Leica Contemporary" reference pairs (camera JPEG ↔ Lightroom Adobe Color
// export of the same DNG).
// The copy below describes what the measured LUT actually does — profiled on a
// grey ramp plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('leica-modern', {
  updated: '2026-12-01',
  zh: {
    measured: true,
    what: '这一支是徕卡实测拟合里的「中性版」：从真实的 Leica Q3「Leica Contemporary」JPEG 与同机位 RAW 导出逐像素拟合出 33³ 变换。构建时已按灰色轴去掉参考曝光偏移：128 灰回到约 (126, 129, 128)，64 灰约 64、191 灰约 191，对比接近中性，黑位不压（0 灰→0），白点柔和收敛在约 242；灰阶近乎中性，没有经典款的暖高光。绿色略收，红与肤色小幅加强，蓝基本不动。它更像「干净、自然的显影」，不会一眼看出被调过。',
    goodFor: ['明亮的日常与旅行照，尤其是高光容易死白的场景', '阴天、室内、需要把中间调打开但不想整体变暖的照片', '肤色为主的画面：暖偏移很小，皮肤不会被推到橙色'],
    differs: '和徕卡经典比：经典中间调略暖（128 灰约 132, 127, 119）、高光明显偏暖；现代更中性、更冷（128 灰约 126, 129, 128），适合不想要暖色罩的场景。和徕卡鲜艳比：鲜艳是手写的高饱和高对比配方，会压黑、加重颜色；现代收绿、不压黑，更适合当基础显影，再在上面做局部调整。',
    faq: [
      ['这是 Leica 官方的 LUT 吗？', '不是。这是用真实 Leica 参考照片拟合出来的 33³ 色彩变换；它不含厂商发布的 LUT 文件，也不含厂商数据；参考照片本身没有随仓库分发。'],
      ['误差有多大？样本够吗？', '拟合阶段在 2 组 Q3 参考对上平均 ΔE00 为 2.6（p50 2.0、p90 5.7），上一版手写配方是 7.9。注意：当前发布版在拟合之后又按灰色轴做了曝光归一，输出亮度已经改变，所以这个 ΔE 只描述拟合阶段，不应当作成品对参考图的误差。另外现代只有 2 组参考对（经典是 3 组），样本较小；参考里没出现过的颜色（例如很饱和的天空）靠平滑与单调约束兜底。'],
      ['能用在 Premiere、Resolve 或手机上吗？', '可以。下载的 .cube 是标准 33³ LUT：Resolve 在 Project Settings → Color Management → Lookup Tables，Premiere 在 Lumetri → Creative → Look，Photoshop 用「颜色查找」调整图层。Lightroom Classic 不能直接读 .cube，需要先用 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    measured: true,
    what: 'This is the neutral half of the measured Leica pair: a 33³ transform fitted pixel-by-pixel from real Leica Q3 “Leica Contemporary” JPEGs against untouched RAW exports of the same shots. The build now removes the reference exposure offset along the grey axis: a 128 grey lands near (126, 129, 128), 64 grey near 64 and 191 grey near 191, contrast is close to neutral, blacks are not crushed (0 → 0), and the white point rolls off softly near 242. Greys stay near neutral with none of the Classic’s warm highlight; greens are pulled back slightly, reds and skin are nudged up a little, blues barely move. The result reads as a clean, natural render rather than an obvious grade.',
    goodFor: ['Bright everyday and travel photos, especially ones whose highlights are close to clipping', 'Flat light — overcast or indoor — that needs its mid-tones opened without a warm cast', 'Skin-heavy frames: the warm shift is small, so faces are not pushed orange'],
    differs: 'Against Leica Classic: Classic has slightly warmer mid-tones (128 grey near 132, 127, 119) and clearly warmer highlights; Modern stays neutral and cool (128 grey near 126, 129, 128), for photos that should not carry a warm cast. Against Leica Vivid: Vivid is a hand-written high-saturation, high-contrast recipe that crushes blacks; Modern pulls greens back without crushing anything, so it works better as a base render for local edits.',
    faq: [
      ['Is this an official Leica LUT?', 'No. It is a 33³ colour transform fitted from real Leica reference photographs;  It contains no vendor-published LUT file and no vendor data, and the reference photographs themselves are not redistributed.'],
      ['How large is the error, and is the sample big enough?', 'During fitting, mean ΔE00 was 2.6 on the 2 Q3 reference pairs (p50 2.0, p90 5.7); the previous hand-written recipe scored 7.9. Note: the shipped build applies a grey-axis exposure normalisation after fitting, so its output brightness differs — that ΔE describes the fitting stage, not the final cube against the references. Modern also has only 2 reference pairs (Classic has 3), so the sample is smaller; colours the references never contain (a saturated sky, for instance) come from smoothness and monotonicity constraints rather than fitted pixels.'],
      ['Does it work in Premiere, Resolve or on a phone?', 'Yes. The downloaded .cube is a standard 33³ LUT: Resolve → Project Settings → Color Management → Lookup Tables, Premiere → Lumetri → Creative → Look, Photoshop → Color Lookup adjustment layer. Lightroom Classic cannot read a .cube directly; package it as a Camera Raw profile first.'],
    ],
  },
});
