import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R +4 %, B −2.8 %, a 0.15 S-curve,
// +0.02 lift, a warm split-tone at both ends and +4 % saturation. The copy below
// describes what the shipped cube actually does — profiled on a grey ramp plus a
// hue ring at 45 % saturation / 60 % value.
export default lookPage('ricoh-negative', {
  updated: '2026-12-08',
  zh: {
    what: '这一支是理光 GR 那条「负片」路线的暖版本：红提 4%、蓝压 2.8%，抬黑 +0.02，中间调一段 0.15 的 S 曲线，两端再各补一点暖，饱和度只加 4%。实测行为：灰阶一路偏暖（128 灰到 (136,128,119)，b* +5.8；32 灰也是暖的，b* +2.5），黑位被抬到 1 左右、白点收到 224，对比只比中性略陡（斜率 1.07）；红往橙偏约 7°，冷色基本不动。观感是「暖、软、发旧」的日常负片，不是高饱和的日光片。',
    goodFor: ['阴天、室内、日落后这类平光场景：抬黑让暗部不那么死', '街拍、老城、旧物——暖偏移在这里是加分项', '想要「胶片日常感」但不想像 Gold 200 那么黄的时候'],
    differs: '和理光 GR 正片比：正片是高对比、红绿都浓、阴影微洋红的「显眼」路线；负片是低反差、抬黑、整体偏暖的「不显眼」路线，两者是同一台相机的两面。和柯达 Gold 200 比：Gold 200 更黄（b* +11）、白点更低（约 218）；负片的暖更轻（b* +5.8）、白点 224，肤色不会被推得那么黄。',
    faq: [
      ['这是理光的官方胶片数据吗？', '不是。这是为本站写的原创配方，风格上参考 Ricoh GR 的负片模式观感；不含相机厂商的 ICC/LUT 数据。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['为什么黑位不是纯黑？', '配方抬了 +0.02 的黑，实测 0 灰到 1 左右，这是有意做的「胶片黑」：暗部会带一点雾感、不容易糊成一块。代价是画面绝对反差变低，需要硬朗时建议降到 70% 或换理光正片。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This is the warm side of the Ricoh GR “negative” idea: red +4 %, blue −2.8 %, blacks lifted +0.02, a 0.15 S-curve in the mid-tones, a touch of warmth split into both ends and only +4 % saturation. Measured: the grey ramp is warm throughout (a 128 grey becomes (136,128,119), b* +5.8; even a 32 grey is warm at b* +2.5), the black point sits near 1 and the white point is held at 224, with contrast only slightly above neutral (slope 1.07); reds drift about 7° toward orange while cool colours barely move. It reads as a warm, soft, slightly faded everyday negative — not a saturated daylight film.',
    goodFor: ['Flat light — overcast, indoors, after sunset — where a lifted black keeps shadows alive', 'Street, old towns and worn objects, where the warm shift is the point', 'Everyday “film” feeling without the heavier yellow of Kodak Gold 200'],
    differs: 'Against Ricoh GR Positive: Positive is the high-contrast, dense-red-and-green, slightly magenta-shadow show-off; Negative is the low-contrast, lifted-black, warm, quiet sibling — two faces of the same camera. Against Kodak Gold 200: Gold 200 is much yellower (b* +11) and stops its white point lower (about 218); Negative is gentler in the warmth (b* +5.8), keeps the white point at 224 and pushes skin far less.',
    faq: [
      ['Is this official Ricoh film data?', 'No. It is an original recipe written for this site, inspired by how the Ricoh GR negative mode looks; it contains no camera-maker ICC or LUT data. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Why are the blacks not truly black?', 'The recipe lifts the black by +0.02, which measures as about 1 at 0 grey — a deliberate “film black” that gives shadows a little haze instead of collapsing into one mass. The cost is lower absolute contrast; when you need something harder, drop to 70 % or use Ricoh GR Positive.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
