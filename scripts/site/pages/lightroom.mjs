import { articleLd } from '../../site.mjs';

export default {
  slug: 'lightroom',
  kind: 'guide',
  hub: null,
  priority: 0.6,
  changefreq: 'monthly',
  updated: '2026-12-17',
  image: '/photos/home-desktop.jpg',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title: lang === 'zh' ? 'Lightroom 专用 LUT 安装包预约' : 'Lightroom LUT profiles waitlist',
      description:
        lang === 'zh'
          ? 'Lightroom Classic 和移动端不能直接读 .cube。我们正在整理现有 64 款 look 的 .xmp 配置文件安装包，可留下邮箱或微信接收预约通知。'
          : 'Lightroom Classic and mobile cannot import .cube directly. Join the waitlist for a packaged .xmp profile set for the 64 looks, with installation notes.',
      path: lang === 'zh' ? '/lightroom' : '/en/lightroom',
      image: '/photos/home-desktop.jpg',
      updated: '2026-12-17',
      hub: lang === 'zh' ? 'Lightroom' : 'Lightroom',
    }),
  ],
  zh: {
    title: 'Lightroom 专用 LUT 安装包（预约）',
    description: 'Lightroom Classic 和移动端不能直接读 .cube。我们正在整理 64 款 look 的 .xmp 配置文件安装包，可留下邮箱或微信接收预约通知。',
    kicker: 'Lightroom',
    h1: 'Lightroom 读不了 .cube，试一支内嵌 LUT 的预设',
    lede: '免费的 64 款 LUT 是标准 .cube 文件，Lightroom Classic 和 Lightroom 移动端都不能直接导入。我们正在验证一种内嵌 32³ LUT 表的标准预设 .xmp，先放出一支徕卡经典样本；确认能生效后再考虑做完整 64 款。',
    body: `<h2 id="why">为什么 Lightroom 需要单独的包</h2>
<p>Lightroom 读的是配置文件（<code>.xmp</code> / <code>.dcp</code>）和预设，不是 <code>.cube</code>。现在要把本站的 LUT 放进 Lightroom，需要在有 Photoshop 的电脑上用 Camera Raw 的 Create Profile 把每个 <code>.cube</code> 包成配置文件，再导入 Lightroom，桌面版才会同步到手机。64 款一支一支做，步骤多，而且手机上单独完不成。</p>
<p>具体的手动路线在<a href="/guides/install-lut">LUT 安装指南</a>的 Lightroom Classic 一行；手机端能不能用 <code>.cube</code> 的核对结论在<a href="/guides/lut-on-phone">手机端指南</a>。</p>

<h2 id="sample">试一支内嵌 LUT 的 Lightroom 预设</h2>
<p>这是标准的 Lightroom <strong>预设（PresetType Normal）</strong>，不是配置文件；里面内嵌了 32³ 颜色表，导入后会直接出现在「预设 / Presets → 你的 / Yours」里。</p>
<ol>
  <li>下载 <code>leica-classic-preset.xmp</code>。</li>
  <li>手机：打开照片 → 预设 → 你的 → 选项（…）→ 导入预设，选它；电脑：文件 → 导入配置文件和预设。</li>
  <li>在「你的」里找到 <strong>Leica Classic</strong>，套用到一张正常照片上。</li>
</ol>
<p><a class="btn" href="/download/lightroom/leica-classic-preset.xmp?v=1" download data-track="lightroom_preset_sample">下载 Leica Classic 预设（.xmp）</a></p>
<p class="note">只应改变颜色；如果套到正常照片上仍然完全没有颜色变化，说明这台设备/这个版本的 Lightroom 忽略了内嵌 LUT 表，我们会撤下 Lightroom 安装包方案。</p>

<h2 id="what">正在准备什么</h2>
<ul>
  <li>把现有 64 款 look 整理成 Lightroom 可用的 <code>.xmp</code> 配置文件（先核对导入、强度滑轨和颜色表现）。</li>
  <li>一份从安装到同步手机的步骤说明，避免把「配置文件」和「预设」混在一起。</li>
  <li>在确认流程和测试之前不会收费，也不会承诺具体上线日期；这个页面目前只收集预约意向。</li>
</ul>
<p><strong>免费包不会变：</strong>现有的 64 款 <code>.cube</code> 继续免费、MIT 许可、不注册下载；Lightroom 安装包只是给需要省去手工步骤的人准备的可选版本。如果预约的人足够多、流程测试通过，我们再决定价格和交付方式。</p>

<h2 id="who">适合谁</h2>
<ul>
  <li>用 Lightroom Classic 或 Lightroom 移动端，但不想为 64 个 <code>.cube</code> 手工建配置文件。</li>
  <li>电脑上没有 Photoshop，做不了 Camera Raw 的 Create Profile。</li>
  <li>想在手机上直接用这些 look，并且希望安装步骤有人核对过。</li>
</ul>

<h2 id="waitlist">留下联系方式，做好后通知你</h2>
<p>留邮箱或微信号即可，不需要注册，也不会拦着免费下载。我们只在安装包有进展时通知你；想随时删除联系方式，可以通过 <a href="https://github.com/shisongsong/lut-studio/issues" rel="noopener">GitHub issue</a> 告诉我们。</p>
<form class="subscribe-form subscribe-inline" data-subscribe-form data-source="lightroom-waitlist">
  <label for="lightroom-subscribe">邮箱或微信号（必填）</label>
  <div class="subscribe-row"><input id="lightroom-subscribe" name="contact" type="text" maxlength="160" placeholder="name@example.com / 微信号" required autocomplete="email"><button class="btn" type="submit">加入预约</button></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
  <p class="hint">提交即表示你同意按<a href="/privacy">隐私政策</a>保存这个联系方式，仅用于通知 Lightroom 安装包进展。</p>
</form>

<h2 id="now">现在能做什么</h2>
<p>不想等安装包的话：直接<a href="/download">下载 64 款 .cube</a>，按 <a href="/guides/install-lut">安装指南</a>里 Lightroom Classic 的 Camera Raw 路线手工创建配置文件；或者用 <a href="/">浏览器编辑器</a>直接预览和导出。需要为品牌或项目定制专属 look、整片调色，可以看看<a href="/services">定制 LUT / 商业调色服务</a>。</p>
<p>相关：<a href="/download">下载 64 款 LUT</a> · <a href="/looks">全部 look 目录</a> · <a href="/guides/install-lut">LUT 安装指南</a> · <a href="/guides/lut-on-phone">手机端指南</a> · <a href="/privacy">隐私政策</a></p>`,
    faq: [
      ['免费的 64 款 LUT 会变成收费吗？', '不会。现有 .cube 包继续免费、MIT 许可、不注册下载；Lightroom 安装包如果做出来，会是可选的省事版本。'],
      ['Lightroom 安装包现在能买吗？', '还不能。现在只放出一支内嵌 LUT 的标准预设样本（徕卡经典）用于验证；确认在 Lightroom 里能生效前不收款，也不会当作成品出售。'],
      ['免费 .xmp 预设和免费 .cube 包有什么区别？', '数据来自同一支 LUT（源 cube 为 33³，预设里重采样为 Lightroom 支持上限 32³）；预设给 Lightroom，.cube 给 Resolve、Premiere、Photoshop 等软件用。'],
      ['手机 Lightroom 能用这个预设吗？', '正在验证：下载 leica-classic-preset.xmp，用「预设 → 你的 → … → 导入预设」导入，再套到一张正常照片上；如果仍然完全没有颜色变化，说明这个版本忽略了内嵌 LUT 表。'],
      ['为什么 Lightroom 不能直接用 .cube？', 'Lightroom 读的是配置文件和预设（.xmp / .dcp），不读 .cube。常规路线是在带 Photoshop 的桌面用 Camera Raw 把 LUT 包成配置文件，再让 Lightroom 同步到手机。'],
      ['留下联系方式会收到什么？', '只会在 Lightroom 安装包有进展或确认上线时通知你；不会用于广告，也不会转给第三方，离开方式见隐私政策。'],
    ],
  },
  en: {
    title: 'Lightroom LUT profiles: join the waitlist',
    description: 'Lightroom Classic and mobile cannot import .cube directly. Join the waitlist for a packaged .xmp profile set for the 64 looks, with installation notes.',
    kicker: 'LIGHTROOM',
    h1: 'Lightroom cannot read .cube — try a preset with an embedded LUT',
    lede: 'The free 64 LUTs are standard .cube files, and neither Lightroom Classic nor Lightroom mobile imports them directly. We are testing a standard preset .xmp with an embedded 32³ LUT table, starting with one Leica Classic sample; if it works, the full 64-look pack can follow.',
    body: `<h2 id="why">Why Lightroom needs a separate pack</h2>
<p>Lightroom reads profiles (<code>.xmp</code> / <code>.dcp</code>) and presets, not <code>.cube</code>. To use a LUT from this site in Lightroom today you need a desktop with Photoshop: run Camera Raw's Create Profile on each <code>.cube</code>, save the resulting profile, import it into Lightroom, and let desktop sync it to mobile. Doing that for 64 looks one by one is a lot of steps, and it cannot be completed on a phone alone.</p>
<p>The manual route is in the Lightroom Classic row of the <a href="/guides/install-lut">LUT install guide</a>; what phones can and cannot import is covered in the <a href="/guides/lut-on-phone">phone guide</a>.</p>

<h2 id="sample">Try a Lightroom preset with an embedded LUT</h2>
<p>This is a standard Lightroom <strong>preset (PresetType Normal)</strong>, not a profile. It carries a 32³ colour table inline and lands directly in Presets → Yours after import.</p>
<ol>
  <li>Download <code>leica-classic-preset.xmp</code>.</li>
  <li>Mobile: open a photo → Presets → Yours → ••• → Import Presets and pick it. Desktop: File → Import Profiles &amp; Presets.</li>
  <li>Find <strong>Leica Classic</strong> under Yours and apply it to a normal photo.</li>
</ol>
<p><a class="btn" href="/download/lightroom/leica-classic-preset.xmp?v=1" download data-track="lightroom_preset_sample">Download the Leica Classic preset (.xmp)</a></p>
<p class="note">It should only change colour. If a normal photo still shows no colour change at all, this Lightroom build ignores the embedded LUT table and we will withdraw the Lightroom pack.</p>

<h2 id="what">What is being prepared</h2>
<ul>
  <li>A Lightroom-ready <code>.xmp</code> profile set for the existing 64 looks (import, Amount slider and colour behaviour verified first).</li>
  <li>Step-by-step notes from installation to syncing with Lightroom mobile, so profiles and presets do not get mixed up.</li>
  <li>Nothing is charged and no release date is promised until the workflow and tests are confirmed; this page currently collects waitlist interest only.</li>
</ul>
<p><strong>The free pack does not change:</strong> all 64 <code>.cube</code> files stay free, MIT licensed and download-without-signup; the Lightroom pack would be an optional convenience version for people who want to skip the manual steps. If enough people join and the tests pass, we will decide on pricing and delivery.</p>

<h2 id="who">Who it is for</h2>
<ul>
  <li>Lightroom Classic or Lightroom mobile users who do not want to build 64 Camera Raw profiles by hand.</li>
  <li>People without Photoshop on the desktop, so Camera Raw's Create Profile is not available.</li>
  <li>Phone-first users who want a tested installation route rather than trial and error.</li>
</ul>

<h2 id="waitlist">Leave a contact and we will tell you when it is ready</h2>
<p>An email or WeChat ID is enough; no account, and it never blocks the free download. We will only write when the Lightroom pack has news. To remove your contact at any time, open a <a href="https://github.com/shisongsong/lut-studio/issues" rel="noopener">GitHub issue</a>.</p>
<form class="subscribe-form subscribe-inline" data-subscribe-form data-source="lightroom-waitlist">
  <label for="lightroom-subscribe">Email or WeChat ID (required)</label>
  <div class="subscribe-row"><input id="lightroom-subscribe" name="contact" type="text" maxlength="160" placeholder="name@example.com / WeChat ID" required autocomplete="email"><button class="btn" type="submit">Join the waitlist</button></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
  <p class="hint">By submitting you agree that the contact is stored under the <a href="/en/privacy">privacy policy</a>, used only for Lightroom pack updates.</p>
</form>

<h2 id="now">What you can do today</h2>
<p>If you do not want to wait: <a href="/en/download">download the 64 .cube files</a> and follow the Lightroom Classic Camera Raw route in the <a href="/en/guides/install-lut">install guide</a>, or preview and export in the <a href="/">browser editor</a>. For a bespoke look or commercial grading, see the <a href="/en/services">custom LUT / grading services</a>.</p>
<p>Related: <a href="/en/download">download the 64 LUTs</a> · <a href="/en/looks">all looks</a> · <a href="/en/guides/install-lut">LUT install guide</a> · <a href="/en/guides/lut-on-phone">phone guide</a> · <a href="/en/privacy">privacy policy</a></p>`,
    faq: [
      ['Will the free 64 LUTs become paid?', 'No. The existing .cube pack stays free, MIT licensed and requires no signup; any Lightroom pack would be an optional convenience version.'],
      ['Can I buy the Lightroom pack now?', 'Not yet. Only one standard preset sample with an embedded LUT (Leica Classic) is available for validation; nothing is charged and it is not sold as a finished pack until it works in Lightroom.'],
      ['What is the difference between the free .xmp preset and the free .cube pack?', 'Both come from the same LUT (33³ source cube, resampled to Lightroom\'s 32³ table limit); the preset is for Lightroom and .cube is for Resolve, Premiere, Photoshop and other apps.'],
      ['Does this preset work in Lightroom mobile?', 'Still being validated: download leica-classic-preset.xmp, import it via Presets → Yours → ••• → Import Presets, then apply it to a normal photo; if there is still no colour change, this build ignores embedded LUT tables.'],
      ['Why can Lightroom not use .cube directly?', 'Lightroom reads profiles and presets (.xmp / .dcp), not .cube. The usual route is to package each LUT as a Camera Raw profile on a desktop with Photoshop, then let Lightroom sync it to mobile.'],
      ['What will you send if I leave a contact?', 'Only updates when the Lightroom pack has progress or a confirmed release; never advertising or third-party sharing. See the privacy policy for removal.'],
    ],
  },
};
