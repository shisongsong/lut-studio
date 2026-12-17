import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R +0.6 %, a 0.12–0.13 S-curve,
// +0.010 lift, a faint warm-magenta split-tone and saturation 0.96. The copy
// below describes what the shipped cube actually does — profiled with
// `node scripts/profile-cube.mjs luts-src/fuji-astia-100f.cube`.
export default lookPage('fuji-astia-100f', {
  updated: '2026-12-17',
  zh: {
    what: 'Astia 是富士的反转片里偏「柔和人像」的那一支，但实测下来它的对比其实与中性持平（64→59、191→193，斜率 **1.00**），不是低反差片。真正做出来的是三件事：一条 0.12–0.13 的浅 S 曲线、一点抬黑（+0.010）、以及阴影和中间调的轻微洋红（128 灰 a* +0.9，32 灰 a* +1.1）；饱和度收到 0.96，但中间调分离度把色度推高了约 1.4 倍。白点 224。所以观感是「中性、微粉、颜色柔但不灰」，不是老电影那种低反差。',
    goodFor: ['人像与肤色：微洋红让皮肤显得更健康，又不会像暖调那样发黄', '阴天或柔和光线的日常记录', '想要「干净但有一点粉调」而不是「暖」的场景'],
    differs: '和富士 Provia 100F 比：Provia 的对比更陡（斜率 1.10）、阴影偏冷（b* −2.4）、颜色更实；Astia 几乎是中性对比，阴影带一点洋红而不是青。和富士 Pro 400H 比：Pro 400H 的错色更明显（薄荷绿阴影、粉高光）且对比更低（1.04）；Astia 的偏色只到「微粉」，更接近一支中性片。',
    faq: [
      ['这是富士官方的 Astia 数据吗？', '不是。这是为本站写的原创配方，风格上参考 Astia 100F 的人像观感；不含胶片扫描数据，也不含厂商发布的 LUT。上面的数字是 `node scripts/profile-cube.mjs` 对导出的 .cube 实测得到的行为。'],
      ['页面标签写「低反差」，实测却只有 1.00？', '是的，标签写的是设计意图，实测对比与中性持平（斜率 1.00）。它看起来「柔」主要来自浅 S 曲线、抬黑 +0.010 和微洋红，而不是把反差压下去。我们按实测写文案，所以这里把差别说清楚。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'Astia is Fujifilm’s softer portrait reversal film, but measured it is not low-contrast at all: a 64 grey goes to 59 and a 191 grey to 193, slope **1.00** — neutral. What it actually does is three things: a shallow 0.12–0.13 S-curve, a small lift (+0.010), and a faint magenta in the shadows and mids (a 128 grey lands at a* +0.9, a 32 grey at a* +1.1); saturation is set to 0.96, yet mid-tone separation pushes measured chroma up about 1.4×. White point 224. It reads neutral, slightly pink, gentle in colour but not flat — not the faded-film kind of low contrast.',
    goodFor: ['Portraits and skin: the faint magenta makes skin look healthy without the yellow of a warm look', 'Overcast or soft-light everyday shots', 'Scenes that should be clean with a hint of pink rather than warm'],
    differs: 'Against Fujifilm Provia 100F: Provia is steeper (slope 1.10), cools the shadows (b* −2.4) and keeps colour more solid; Astia is near-neutral in contrast and puts a little magenta, not cyan, in the shadows. Against Fujifilm Pro 400H: Pro 400H splits much harder (mint shadows, pink highlights) and is lower in contrast (1.04); Astia’s cast only reaches “faint pink”, closer to a neutral film.',
    faq: [
      ['Is this official Fujifilm Astia data?', 'No. It is an original recipe written for this site, inspired by how Astia 100F renders people; it contains no film-scan data and no vendor-published LUT. The numbers come from `node scripts/profile-cube.mjs` run on the exported .cube.'],
      ['The tag says “low contrast” but it measures 1.00?', 'Correct — the tag describes the intent, while the measurement shows contrast equal to neutral (slope 1.00). The softness comes from the shallow S-curve, the +0.010 lift and the faint magenta, not from flattening contrast. This page describes what the file does, so the difference is stated here.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
