import { lookPage } from '../look-page.mjs';

export default lookPage('film-classic', {
  updated: '2026-12-17',
  zh: {
    what: "经典胶片是一支偏日常的负片色：黑位带一点暖棕（0 灰约到 9,4,0），中间调轻暖，128 灰落到约 (137, 129, 122)；红和肤色饱和度提高明显（约 1.5 倍），绿和蓝则收着，所以红色发润但不刺眼，高光有柔和的过渡。",
    goodFor: ["日常人像和街头抓拍", "阴天、室内这类光线不强烈的场景", "想要一点胶片暖调但不想偏黄的照片"],
    differs: "和柯达 Portra 400 比，它的绿色更克制、整体更中性，肤色也没有那么奶油；和奶油负片比，它的对比更清楚、抬黑更少。",
    faq: [
      ["这是厂商官方的 LUT 吗？", "不是。这是为本站写的原创 33³ 配方，风格上参考对应胶片或相机的观感；不含胶片扫描数据，也不含任何厂商发布的 LUT 数据。"],
      ["它和相邻的 look 怎么选？", "和柯达 Portra 400 比，它的绿色更克制、整体更中性，肤色也没有那么奶油；和奶油负片比，它的对比更清楚、抬黑更少。"],
      ["能用在 Premiere 或 Resolve 吗？", "可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可；Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。"],
    ],
  },
  en: {
    what: "Film Classic reads as an everyday colour negative: the black point leans warm brown (0 grey lands near 9, 4, 0), the mid-tones are lightly warm (128 grey to about 137, 129, 122), reds and skin gain noticeably more chroma (around 1.5×) while greens and blues are held back, so reds feel rich without shouting and highlights roll off softly.",
    goodFor: ["Everyday portraits and street snapshots", "Flat overcast or indoor light", "Photos that want a touch of film warmth without going yellow"],
    differs: "Kodak Portra 400 is cooler in the greens and creamier in skin; Cream Negative lifts the shadows and drops contrast much further; this one keeps the blacks grounded.",
    faq: [
      ["Is this an official vendor LUT?", "No. It is an original 33³ recipe written for this site, inspired by that film or camera look; it contains no film-scan data and no vendor-published LUT data."],
      ["How does it compare with its neighbours?", "Kodak Portra 400 is cooler in the greens and creamier in skin; Cream Negative lifts the shadows and drops contrast much further; this one keeps the blacks grounded."],
      ["Does it work in Premiere or Resolve?", "Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a profile in Adobe Camera Raw first."],
    ],
  },
});
