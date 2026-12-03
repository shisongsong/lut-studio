import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): B +0.8 %, a 0.22 S-curve, a cool
// shadow split-tone, saturation 1.10. The copy below describes what the shipped
// cube actually does — profiled on a grey ramp plus a hue ring at 45 % / 60 %.
export default lookPage('fuji-provia-100f', {
  updated: '2026-12-03',
  zh: {
    what: 'Provia 是富士的反转片基准，这一支也做得很「正」：通道只动蓝（+0.8%），阴影压一点冷（32 灰 b* −2.4，到 128 灰收到 −1.5），中间调几乎是中性的；中间调那条 0.22 的 S 曲线加一点点偏向蓝色高光的分色，再叠 10% 饱和度，实测把色度推高约 1.6–1.8 倍，对比斜率约 1.10，白点收到 224。观感是「干净、通透、颜色偏实、阴影微冷」，没有明显的胶味或褪色感——它更像是把照片「校正到位」，而不是给它加风格。',
    goodFor: ['风光与建筑：天空的青蓝和石材的中性都保得住', '产品、静物这类要求颜色准确又不想寡淡的题材', '户外阴天：微冷的阴影能压掉一点灰雾感'],
    differs: '和富士 Velvia 50 比：Velvia 是另一个极端，饱和极高、绿极深、反差大；Provia 是它的「克制版」，色彩准、反差适中。和富士 Pro 400H 比：Pro 400H 靠薄荷绿阴影和粉调高光营造氛围、反差低；Provia 阴影只是轻微偏冷，颜色更实、也没有那层错色。',
    faq: [
      ['这是富士官方的胶片数据吗？', '不是。这是为本站写的原创配方，风格上参考 Provia 100F 的观感；不含胶片扫描数据，也不含厂商发布的 LUT。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['为什么阴影偏冷、高光却偏蓝？', '配方在阴影里压了一点蓝（32 灰 b* −2.4），高光的分色也加了少量蓝；两者叠加就是「冷阴影 + 干净高光」。这也意味着拍雪景、白墙时会有一点点冷调，不喜欢可以把强度降到 70% 左右。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'Provia is Fujifilm’s reversal-film baseline and this recipe stays true to that: only blue moves (+0.8 %), shadows are pushed a little cool (a 32 grey lands at b* −2.4, easing to −1.5 by a 128 grey) and the mid-tones stay close to neutral. On top of that come a 0.22 mid-tone S-curve, a faint blue-leaning highlight split-tone and +10 % saturation, which together raise measured chroma about 1.6–1.8×; contrast slope is about 1.10 and the white point is held at 224. It reads clean, open and fairly saturated with slightly cool shadows — no obvious faded-film character. It corrects a photo rather than styling it.',
    goodFor: ['Landscapes and architecture: cyan skies and neutral stone survive', 'Product and still life where colour should be accurate but not dull', 'Overcast outdoor shots where cool shadows cut a little of the haze'],
    differs: 'Against Fujifilm Velvia 50: Velvia is the opposite pole — extreme saturation, very deep greens, high contrast; Provia is its restrained sibling, accurate colour with moderate contrast. Against Fujifilm Pro 400H: Pro 400H builds its mood from mint-green shadows and pink highlights at low contrast; Provia only cools the shadows slightly, with more solid colour and none of that split.',
    faq: [
      ['Is this official Fujifilm film data?', 'No. It is an original recipe written for this site, inspired by how Provia 100F looks; it contains no film-scan data and no vendor-published LUT. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Why are the shadows cool while the highlights lean blue?', 'The recipe pushes a little blue into the shadows (32 grey b* −2.4) and adds a small blue component to the highlight split-tone; together that gives cool shadows with clean highlights. It also means snow and white walls pick up a faint cool cast — drop the strength to around 70 % if you do not want it.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
