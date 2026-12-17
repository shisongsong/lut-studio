import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): a monochrome conversion with luma
// weights 0.28/0.60/0.12, a 0.34 S-curve, −0.018 lift and a 0.84 shoulder. The
// copy below describes what the shipped cube actually does — profiled with
// `node scripts/profile-cube.mjs luts-src/ricoh-hi-bw.cube`.
export default lookPage('ricoh-hi-bw', {
  updated: '2026-12-17',
  zh: {
    what: '这是一支纯黑白：先把颜色按 0.28 R / 0.60 G / 0.12 B 的权重折成亮度，再套一条 0.34 的 S 曲线，压黑 −0.018，高光用 0.84 的肩部收住。实测下来：64 灰掉到 45（L* 18.5），191 灰到 194，斜率 **1.20**——比中性陡两成；黑位不掉（0 仍是 0），白点收到 223。中间调被压得比中性暗，所以画面读起来「重、硬、黑得实」，不是柔和的黑白。因为它是纯亮度映射，任何颜色在它下面都只变成灰，不存在偏色。',
    goodFor: ['街头、建筑、工业题材：需要硬朗的黑白分离度', '阴天或低对比场景——S 曲线会把中间调拉开', '想用高反差强调形状和质感，而不是讲细腻过渡'],
    differs: '和理光 GR 正片比：正片是彩色的高对比（红绿都浓、阴影微洋红），黑白这一支没有颜色，只有明暗；共同的「硬」是一样的。和理光 GR 负片比：负片是抬黑、暖、低反差的彩色负片感，正好相反。和富士 Acros 比（另一支黑白）：Acros 的曲线更平缓、黑位中性，适合雾天雪景的层次；这支高反差黑白专治「不够狠」。',
    faq: [
      ['这是理光的官方黑白模式吗？', '不是。这是为本站写的原创配方，风格上参考 Ricoh GR 高反差黑白模式的观感；不含相机厂商的 ICC/LUT 数据。上面的数字是 `node scripts/profile-cube.mjs` 对导出的 .cube 在灰阶上实测得到的行为。'],
      ['为什么中间调会变暗？', '配方在 S 曲线（0.34）之外还压了 −0.018 的黑位，实测 64 灰从 64 掉到 45。这是有意的「重」：中低调沉下去，白色才跳出来。如果觉得暗部太闷，把强度降到 70% 左右。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This one is pure monochrome: colours are folded to luminance with 0.28 R / 0.60 G / 0.12 B weights, then a 0.34 S-curve, a −0.018 lift and a 0.84 shoulder. Measured: a 64 grey drops to 45 (L* 18.5), a 191 grey rises to 194, slope **1.20** — twenty percent steeper than neutral; blacks stay at 0 and the white point is held at 223. Mid-tones sit darker than neutral, so it reads heavy, hard and solidly black rather than soft. Being a pure luminance map, no colour can tint it.',
    goodFor: ['Street, architecture and industrial subjects that need hard black-and-white separation', 'Overcast or low-contrast scenes — the S-curve pulls the mid-tones apart', 'Emphasising shape and texture rather than gentle gradients'],
    differs: 'Against Ricoh GR Positive: Positive is a high-contrast *colour* look (dense reds and greens, slightly magenta shadows); this one has no colour at all, only light and dark — the hardness is shared. Against Ricoh GR Negative: Negative is lifted, warm and low-contrast, the exact opposite. Unlike Fujifilm Acros (the other monochrome), Acros has a gentler curve and a neutral black for fog and snow; this one is for when you want it harsh.',
    faq: [
      ['Is this Ricoh’s official black-and-white mode?', 'No. It is an original recipe written for this site, inspired by how the Ricoh GR high-contrast monochrome mode looks; it contains no camera-maker ICC or LUT data. The numbers come from `node scripts/profile-cube.mjs` run on the exported .cube.'],
      ['Why do the mid-tones get darker?', 'Besides the 0.34 S-curve the recipe crushes the black by −0.018, which measures as a 64 grey falling to 45. That is the intended weight: the low mids sink so the whites jump. If the shadows feel mossy, drop the strength to around 70 %.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
