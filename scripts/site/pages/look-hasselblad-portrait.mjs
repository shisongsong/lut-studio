import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R +3.5 % / B −2.8 %, contrast 0.96,
// +0.014 lift, a low shoulder (knee 0.62) and a warm split-tone at both ends,
// saturation 0.93, plus the Hasselblad colour stage (hue shifts at yellow and
// blue, vibrance 1.06, skin protected). The copy below describes what the
// shipped cube actually does — profiled on a grey ramp plus a hue ring.
export default lookPage('hasselblad-portrait', {
  updated: '2026-12-03',
  zh: {
    what: '这一支是「奶油肤色」的做法：红提 3.5%、蓝压 2.8%，对比压到 0.96（比中性更平），抬黑 +0.014，然后用一个从 0.62 就开始的肩部把高光整体压软，两端再各加一点暖分色。实测下来：灰阶一路偏暖（128 灰 b* +5.0，32 灰 +3.8），对比斜率只有 0.94，黑位被抬到 7 左右，白点收到 212——所以画面会显得「软、暖、不发白」；暖色（红、肤色）的色度反而上升约 1.4–1.5 倍（配方里有 6% 的鲜艳度并保护肤色），冷色几乎不动。整体不是「薄薄一层暖滤镜」，而是「压反差 + 暖中间调 + 柔高光」的组合。',
    goodFor: ['室内或窗边的自然光人像：肩部压高光，皮肤不容易跳出白斑', '想要暖、柔、不锐利的日常记录', '背光/侧逆光：低对比与抬黑能保住暗部细节'],
    differs: '和哈苏自然比：哈苏自然更中性、对比更高、颜色更准，适合风光与产品；人像这一支更暖、更平、高光更柔，牺牲的是通透感和白点（只到 212）。和柯达 Portra 400 比：Portra 400 的暖更「奶油」、肩更软但没有这么低的对比；哈苏人像更平、阴影抬得更多，肤色也更「厚」。',
    faq: [
      ['这是哈苏官方的色彩数据吗？', '不是。这是为本站写的原创配方，风格上参考哈苏相机 JPEG 里偏暖柔的人像观感；不含相机厂商的 ICC/LUT 数据。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['为什么纯白只有 212？会不会显得脏？', '肩部从 0.62 就开始压，是有意的：人像里最怕的是额头、鼻梁、白衣服先炸，压住之后高光会更耐看。代价是白点偏低，大面积白墙会偏米色；需要干净的白时降强度或换哈苏自然。'],
      ['肤色会不会过饱和？', '成年肤色在受保护的色相范围内（配方 protectSkin），但暖色整体确实更浓（实测色度 ×1.4–1.5）。如果觉得皮肤太重，强度降到 70–80% 会自然很多。'],
    ],
  },
  en: {
    what: 'This is the “creamy skin” recipe: red +3.5 %, blue −2.8 %, contrast pulled to 0.96 (flatter than neutral), blacks lifted +0.014, then a shoulder starting at 0.62 to soften the highlights, plus a warm split-tone at both ends. Measured: the grey ramp is warm throughout (a 128 grey lands at b* +5.0, a 32 grey at +3.8), contrast slope is only 0.94, the black point sits near 7 and the white point stops at 212 — so the picture reads soft, warm and never glaring. Warm colours (reds, skin) actually gain about 1.4–1.5× chroma, because the recipe adds 6 % vibrance while protecting skin, and cool colours barely move. It is not a thin warm filter: it is compressed contrast plus a warm mid-tone plus soft highlights.',
    goodFor: ['Natural-light portraits indoors or by a window: the shoulder keeps foreheads and white shirts from blowing', 'Everyday shots that should feel warm, soft and not sharp', 'Backlit or side-lit frames, where the low contrast and lifted blacks hold shadow detail'],
    differs: 'Against Hasselblad Natural: Natural is more neutral, higher contrast and more colour-accurate — a landscape and product look. Portrait is warmer, flatter and softer in the highlights, giving up openness and white point (212 only). Against Kodak Portra 400: Portra 400 is creamier in its warmth with a softer shoulder but nowhere near this flat; Hasselblad Portrait lifts shadows further and renders skin “thicker”.',
    faq: [
      ['Is this official Hasselblad colour data?', 'No. It is an original recipe written for this site, inspired by the warm, soft portrait rendering of Hasselblad JPEGs; it contains no camera-maker ICC or LUT data. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Why does pure white stop at 212? Will it look dirty?', 'The shoulder starts at 0.62 on purpose: in portraits the first things to blow out are foreheads, noses and white clothing, and holding them back keeps highlights readable. The cost is a low white point, so a white wall turns cream; lower the strength or use Hasselblad Natural if you need clean white.'],
      ['Is skin oversaturated?', 'Adult skin sits inside the protected hue range (the recipe enables skin protection), but warm colours are genuinely richer (measured chroma about 1.4–1.5×). If faces feel heavy, 70–80 % strength looks much more natural.'],
    ],
  },
});
