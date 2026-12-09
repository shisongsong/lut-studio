import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R −4 % / B +4 %, a 0.17–0.19 S-curve,
// green pulled 2 %, a cool blue shadow split-tone with a slightly green highlight,
// a 0.84 shoulder and +10 % saturation, plus the Hasselblad colour stage. The copy
// below describes what the shipped cube actually does — profiled on a grey ramp
// plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('hasselblad-landscape', {
  updated: '2026-12-09',
  zh: {
    what: '这一支是给风光做的冷调：红压 4%、蓝提 4%，0.17–0.19 的 S 曲线，绿再压 2%，阴影补青蓝、高光补一点点绿，白点用 0.84 的肩部收住，饱和度 +10%。实测行为：阴影明显偏蓝青（32 灰到 (16,24,36)，b* −9.1），中间调仍然冷（128 灰 b* −7.7），高光才回到 −2.5 左右；蓝的色度涨得最多（约 ×2.0），绿约 ×1.6；对比略陡（斜率 1.06），白点 219、黑位不压。所以它比理光青调更「风景」——整段灰阶都偏冷，而不是只压暗部。',
    goodFor: ['蓝天、海水、雪山：蓝的色度被推到接近两倍，天空层次更明显', '绿色植被的森林与山谷——绿被压深而不是变艳', '阴天风光：整段偏冷能压掉灰雾感，又不像青橙那样抢眼'],
    differs: '和哈苏自然比：自然更中性、更亮、白点更高（240 附近），是「干净」；风光这一支整段偏冷、白点压到 219，是「氛围」。和理光青调比：理光青调只在暗部加青、高光回到中性；风光是从暗到亮都偏冷，蓝的色度也更高，更适合大场景。',
    faq: [
      ['这是哈苏的官方色彩吗？', '不是。这是为本站写的原创配方，风格上参考哈苏风光 JPEG 的冷调观感；不含相机厂商的 ICC/LUT 数据。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['整张都偏冷，会不会不好看？', '看题材：天空、水、雪、森林会因此更有层次；但拍暖光人像、日落、室内黄光时会显得脏。这类场景建议降到 60–70% 强度，或者改用哈苏自然/哈苏人像。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This is the cold grade built for landscapes: red −4 %, blue +4 %, a 0.17–0.19 S-curve, green pulled another 2 %, cyan-blue added to the shadows with a hint of green in the highlights, a 0.84 shoulder to hold the white point and +10 % saturation. Measured: shadows are clearly blue-cyan (a 32 grey becomes (16,24,36), b* −9.1) and the mid-tones stay cool (128 grey b* −7.7), only reaching about −2.5 in the highlights; blue gains the most chroma (about ×2.0) and green about ×1.6; contrast is slightly above neutral (slope 1.06) with the white point at 219 and blacks untouched. It is more of a landscape look than Ricoh Teal — the whole ramp runs cool, not just the darks.',
    goodFor: ['Blue skies, sea and snow: blue chroma nearly doubles, so sky gradients separate', 'Forests and valleys — greens are deepened rather than made vivid', 'Overcast landscapes, where a cool ramp cuts the haze without the showiness of Cinema Teal'],
    differs: 'Against Hasselblad Natural: Natural is more neutral, brighter and holds a higher white point (around 240) — the clean one. Landscape runs cool across the whole ramp and stops the white at 219 — the atmospheric one. Against Ricoh Teal: Ricoh Teal adds cyan only in the darks and returns to neutral in the highlights; Landscape is cool from dark to light with higher blue chroma, which suits big scenes.',
    faq: [
      ['Is this official Hasselblad colour?', 'No. It is an original recipe written for this site, inspired by the cool rendering of Hasselblad landscape JPEGs; it contains no camera-maker ICC or LUT data. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Everything looks cool — is that a problem?', 'It depends on the subject: skies, water, snow and forests gain depth; warm-light portraits, sunsets and indoor tungsten will look off. For those, drop to 60–70 % strength or use Hasselblad Natural or Hasselblad Portrait.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
