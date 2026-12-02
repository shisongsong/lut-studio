import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): near-neutral channel gains
// (R +1.4 %, B −0.6 %), a 0.18 S-curve, +0.004 lift and a mild split-tone.
// The copy below describes what the shipped cube actually does — profiled on a
// grey ramp plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('kodak-portra-160', {
  updated: '2026-12-02',
  zh: {
    what: '这是 Portra 系列里最「干净」的一支：通道增益几乎不动（R +1.4%、B −0.6%），抬黑只有 +0.004，所以没有明显的色罩——实测灰阶基本中性（128 灰到 (129,125,124)，b* 只有 +1.0），阴影也不偏色（32 灰 b* −1.1）。真正起作用的是中间调那条 0.18 的 S 曲线：对比比中性略陡（64→55、191→195，斜率约 1.10），把中间调的颜色推开，所以红、绿、肤色的色度实测会上升约 1.4–1.6 倍，而灰阶保持不动。高光用肩部收到 224 左右，白墙不会死白。整体观感是「干净、利落、颜色偏实」，不是低反差的柔片。',
    goodFor: ['晴天的人像与纪实：皮肤不会被推黄，也不会被压灰', '画面颜色杂但想让它「各归各位」的街拍', '需要干净白点、又不想整体变暖的室内与产品照'],
    differs: '和柯达 Portra 400 比：Portra 400 更暖（肤色往黄里走）、肩部更软、饱和度更收，是「奶油感」；Portra 160 偏色小得多、对比更利落，适合想要干净而不是柔和的时候。和柯达 Ektar 100 比：Ektar 更艳、红更浓、阴影偏冷，是硬朗的商业感；Portra 160 的饱和来自中间调分离，不是整体加浓。',
    faq: [
      ['这是柯达官方的胶片数据吗？', '不是。这是为本站写的原创配方，风格上参考 Portra 160 的观感；不含胶片扫描数据，也不含厂商发布的 LUT。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为，不是胶片的化学参数。'],
      ['为什么灰阶中性、颜色却变浓了？', '因为这条配方主要靠中间调 S 曲线（强度 0.18）拉开层次：灰阶上的三个通道同时被同样地推，所以保持中性；红、绿这类三通道不等的颜色会被推得更开，实测色度约 ×1.4–1.6。这也是它「干净但颜色偏实」的原因。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件再在配置文件浏览器里使用。'],
    ],
  },
  en: {
    what: 'This is the cleanest of the Portra family here: the channel gains barely move (R +1.4 %, B −0.6 %) and the black lift is only +0.004, so there is no visible cast — the measured grey ramp stays neutral (a 128 grey lands at (129,125,124), b* just +1.0) and shadows do not drift either (32 grey b* −1.1). What does the work is the 0.18 S-curve in the mid-tones: contrast is a little steeper than neutral (64 → 55, 191 → 195, slope about 1.10) and that pushes colour apart, so reds, greens and skin gain roughly 1.4–1.6× chroma while greys stay put. Highlights roll off to about 224 via the shoulder, so white walls stop short of clipping. It reads as clean, crisp and fairly saturated rather than as a soft low-contrast film.',
    goodFor: ['Portraits and documentary work in daylight: skin is neither pushed yellow nor flattened grey', 'Busy street scenes whose colours need separating', 'Indoor and product shots that want a clean white point without an overall warm shift'],
    differs: 'Against Kodak Portra 400: Portra 400 is warmer (skin drifts yellow), has a softer shoulder and less saturation — the creamy one; Portra 160 has far less cast and crisper contrast, for when you want clean rather than soft. Against Kodak Ektar 100: Ektar is more vivid, with denser reds and cool shadows — a harder commercial look; Portra 160 gains its colour from mid-tone separation, not from a global saturation boost.',
    faq: [
      ['Is this official Kodak film data?', 'No. It is an original recipe written for this site, inspired by how Portra 160 looks; it contains no film-scan data and no vendor-published LUT. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring — they describe the transform, not the chemistry.'],
      ['Why do colours get stronger while greys stay neutral?', 'Because the recipe works mainly through a 0.18 mid-tone S-curve: on a grey all three channels are pushed identically, so it stays neutral, while colours whose channels differ get pulled further apart — measured chroma rises about 1.4–1.6×. That is also why it looks clean but fairly saturated.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
