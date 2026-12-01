import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R gain 1.06, B gain 0.93, a shallow
// S-curve, +0.022 lift, shoulder from 0.74 and only +5 % saturation. The copy
// below describes what the shipped cube actually does — profiled on a grey ramp
// plus a hue ring at 45 % saturation / 60 % value.
export default lookPage('kodak-gold-200', {
  updated: '2026-12-01',
  zh: {
    what: '这一支走的是消费级负片那种「暖而软」：R 通道提 6%、B 压 7%，抬一点黑（+0.022），中间调加一段很浅的 S 曲线，高光从 0.74 开始用肩部压住，饱和度只加了 5%。实测行为：中间调 128 灰变成约 (139,130,112)（b* +11），阴影也是一起暖的（32 灰是 (31,29,25)）——不是只暖高光；白点被肩部收到约 218，白墙和天空不容易死白；红往橙偏约 10°，绿略压低约 5%。所以观感是偏黄、柔和、有点发旧，而不是高饱和的日光片。',
    goodFor: ['晴天街头、旧城店面、日落前后的暖光', '画面里有大片白色或浅色（墙、衣服、天空）的旅行照——肩部会替你把高光收住', '想要胶片感但不想要重色罩的日常记录'],
    differs: '和柯达 Portra 400 比：Portra 更中性、肤色更保真、对比也更高，适合人像；Gold 200 整体更黄、更旧、白点更低，更适合拍场景而不适合拍皮肤。和 Kodachrome 64 比：Kodachrome 红极浓、阴影偏冷、反差大得多；Gold 200 是暖、软、平的那一头。',
    faq: [
      ['这是柯达官方的胶片数据吗？', '不是。这是为本站写的原创配方，风格上参考 Gold 200 的观感；不含胶片扫描数据，也不含厂商发布的 LUT。上面的数值是把导出的 .cube 在灰阶和色环上实测得到的行为，不是胶片的化学参数。'],
      ['为什么白点只到 218？纯白会不会发灰？', '这是有意的：肩部从 0.74 就开始压、加上抬黑，消费级负片的高光本来就容易「化开」，把白点收一点之后白墙和天空不刺眼。代价是纯白会拍成偏灰的米白；需要干净的白时可以降强度或补曝光。'],
      ['套在人像上会太黄吗？', '会明显偏暖。人像建议把强度降到 50–70%，或者改用 Portra 400；Gold 200 更适合有环境、有旧物、有阳光的场面。'],
    ],
  },
  en: {
    what: 'This one chases the warm, soft look of a consumer negative: red is gained 6 %, blue is pulled 7 %, blacks are lifted (+0.022), a shallow S-curve sits in the mid-tones, highlights are rolled off with a shoulder starting at 0.74, and saturation is raised by only 5 %. What it actually does: a 128 grey becomes about (139,130,112) (b* +11) and shadows warm up too (a 32 grey is (31,29,25)) — the warmth is not confined to the highlights. The shoulder pulls the white point down to about 218 so white walls and skies stop short of clipping; reds shift about 10° toward orange and greens drop about 5°. The result reads yellow, soft and slightly faded rather than as a saturated daylight film.',
    goodFor: ['Sunny streets, old shopfronts, and the hour before sunset', 'Travel photos with large white or pale areas — the shoulder keeps highlights in check', 'Everyday shots that want a film feel without a heavy colour cast'],
    differs: 'Against Kodak Portra 400: Portra is neutral, keeps skin far more faithful and has more contrast, which is why it is the portrait pick; Gold 200 is yellower, older-looking and has a lower white point, so it suits scenes rather than faces. Against Kodachrome 64: Kodachrome has much stronger reds, cool shadows and far more contrast; Gold 200 is the warm, soft, flat end of the shelf.',
    faq: [
      ['Is this official Kodak film data?', 'No. It is an original recipe written for this site, inspired by how Gold 200 looks; it contains no film-scan data and no vendor-published LUT. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring — they describe the transform, not the chemistry.'],
      ['Why does the white point stop at 218? Will pure white look grey?', 'On purpose: the shoulder starts at 0.74 and blacks are lifted, because consumer negatives blow their highlights softly, and holding the white point back keeps white walls and skies from glaring. The cost is that pure white comes out as off-white; lower the strength or add exposure if you need a clean white.'],
      ['Is it too yellow for portraits?', 'It is clearly warm. For faces, drop the strength to 50–70 % or use Portra 400 instead; Gold 200 is happiest with environments, old objects and sunlight in the frame.'],
    ],
  },
});
