import { lookPage } from '../look-page.mjs';

// Hand-written recipe (scripts/looks.mjs): R −1.2 %, G +1.6 %, a 0.12 S-curve,
// +0.018 lift, mint-green shadows with a faint pink highlight split-tone, and
// saturation pulled to 0.95. The copy below describes what the shipped cube
// actually does — profiled on a grey ramp plus a hue ring at 45 % / 60 % value.
export default lookPage('fuji-pro400h', {
  updated: '2026-12-02',
  zh: {
    what: '这一支的特征集中在阴影和高光的「错色」上：通道增益是 R −1.2%、G +1.6%，抬黑 +0.018，阴影再叠一点薄荷绿，高光补一点红与洋红。实测下来：128 灰变成 (125,131,129)（a* 约 −2.6，偏绿），32 灰更绿（a* −3.0）——所以暗部有一层很淡的青色，不是中性的黑；白点被收到 224，高光柔和；对比只比中性略陡（斜率约 1.04），饱和度整体反而略收（配方 0.95），但中间调分离度还是往上走了约 1.3 倍。整体是「柔、粉、暗部带薄荷绿」的日系人像观感。',
    goodFor: ['阴天或逆光的人像：高光柔和、肤色偏粉而不是偏黄', '想要淡青色暗部的文艺/日系题材', '绿色为主的场景（植物、旧墙面）——阴影的薄荷绿会透出来'],
    differs: '和富士 Velvia 50 比：Velvia 是另一个极端，饱和极高、绿色极深、反差大；Pro 400H 是低反差、柔肩、暗部带青的那一头。和富士 Provia 100F 比：Provia 更中性微冷、颜色更实、没有薄荷绿阴影和粉调高光；Pro 400H 的辨识度就在这层错色上。',
    faq: [
      ['这是富士官方的胶片数据吗？', '不是。这是为本站写的原创配方，风格上参考 Pro 400H 的观感；不含胶片扫描数据，也不含厂商发布的 LUT。上面的数字是把导出的 .cube 在灰阶和色环上实测得到的行为。'],
      ['暗部发绿是故意的吗？比如拍雪景会不会奇怪？', '是故意的：配方在阴影里加了薄荷绿、在灰阶上表现为 a* 约 −2.6 的淡青。拍雪景、白墙这类大面积中性色时这层青会看得出来；如果想要干净的雪，建议降强度或换 Portra 160。'],
      ['能用在 Premiere 或 Resolve 吗？', '可以。下载的 .cube 是标准 33³ LUT，按页面里的路径导入即可。Lightroom Classic 不能直接读 .cube，需要先用 Photoshop 的 Camera Raw 包成配置文件。'],
    ],
  },
  en: {
    what: 'This look lives in the split between shadows and highlights rather than in contrast: channel gains are R −1.2 % and G +1.6 %, blacks are lifted +0.018, shadows get a mint-green push and the highlights a faint pink one. Measured: a 128 grey becomes (125,131,129) (a* about −2.6, green-leaning) and a 32 grey leans further (a* −3.0) — so the darks carry a thin cyan haze instead of being neutral black; the white point is held around 224 and the highlights stay soft; contrast is only slightly above neutral (slope about 1.04) and saturation is actually pulled back in the recipe (0.95), yet mid-tone separation still lands about 1.3× stronger. The result is the soft, pink-highlight, mint-shadow look associated with Japanese portrait film.',
    goodFor: ['Portraits in overcast or backlit light: soft highlights, skin that goes pink rather than yellow', 'Wistful, airy subjects that suit a pale cyan in the darks', 'Green-heavy scenes — foliage and old walls — where the mint shadows show through'],
    differs: 'Against Fujifilm Velvia 50: Velvia is the opposite pole — extremely saturated, very deep greens, high contrast; Pro 400H is the low-contrast, soft-shouldered, cyan-shadow end. Against Fujifilm Provia 100F: Provia is neutral-cool with more solid colour and none of the mint shadow or pink highlight; Pro 400H is recognisable precisely by that split.',
    faq: [
      ['Is this official Fujifilm film data?', 'No. It is an original recipe written for this site, inspired by how Pro 400H looks; it contains no film-scan data and no vendor-published LUT. The numbers above come from profiling the exported .cube on a grey ramp and a hue ring.'],
      ['Is the green cast in the shadows deliberate? Will it look odd on snow?', 'Deliberate: the recipe adds mint green to the shadows, which shows up as a* about −2.6 of pale cyan on the grey ramp. On large neutral areas — snow, white walls — that cyan is visible; lower the strength or use Portra 160 if you want clean snow.'],
      ['Does it work in Premiere or Resolve?', 'Yes. The downloaded .cube is a standard 33³ LUT; import it using the paths on this page. Lightroom Classic cannot open a .cube directly — package it as a Camera Raw profile in Photoshop first.'],
    ],
  },
});
