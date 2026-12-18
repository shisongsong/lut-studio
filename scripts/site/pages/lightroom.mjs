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
    h1: 'Lightroom 读不了 .cube，先试一支免费的 Lightroom 样本',
    lede: '免费的 64 款 LUT 是标准 .cube 文件，Lightroom Classic 和 Lightroom 移动端都不能直接导入。我们已经把现有 look 做成 Lightroom 可用的样本：手机端用 DNG 载入并保存为预设，电脑端/配置文件用 .xmp；先放出一支免费的徕卡经典，测试通过后再整理完整 64 款。',
    body: `<h2 id="why">为什么 Lightroom 需要单独的包</h2>
<p>Lightroom 读的是配置文件（<code>.xmp</code> / <code>.dcp</code>）和预设，不是 <code>.cube</code>。现在要把本站的 LUT 放进 Lightroom，需要在有 Photoshop 的电脑上用 Camera Raw 的 Create Profile 把每个 <code>.cube</code> 包成配置文件，再导入 Lightroom，桌面版才会同步到手机。64 款一支一支做，步骤多，而且手机上单独完不成。</p>
<p>具体的手动路线在<a href="/guides/install-lut">LUT 安装指南</a>的 Lightroom Classic 一行；手机端能不能用 <code>.cube</code> 的核对结论在<a href="/guides/lut-on-phone">手机端指南</a>。</p>

<h2 id="sample">先试一支免费的徕卡经典</h2>
<p><strong>手机 Lightroom（Android / iPhone / iPad）请用 DNG 样本。</strong>安卓 Lightroom 虽然能导入独立 .xmp 配置文件，但可能不渲染其中的 LUT 表，出现“找得到但没效果”；DNG 载入是手机端验证过的方式。</p>
<p><strong>手机步骤（推荐）：</strong></p>
<ol>
  <li>下载 <code>leica-classic.dng</code> 到手机（约 1.3 MB）。</li>
  <li>在 Lightroom 里像普通照片一样把它添加/导入，打开它，应该已经带上徕卡经典效果。</li>
  <li>点右上角「…」→「创建预设 / Create Preset」，确认勾选「配置文件 / Profile」，保存到「你的 / Yours」。</li>
  <li>之后在任意照片的「预设 → 你的」里套用；强度用预设下方的滑块调。</li>
</ol>
<p><a class="btn" href="/download/lightroom/leica-classic.dng?v=1" download data-track="lightroom_dng_sample">下载手机 DNG 样本（徕卡经典）</a></p>
<p><strong>电脑 / 配置文件路线：</strong>Lightroom Classic / Camera Raw 用 <code>leica-classic.xmp</code> 配置文件（Profile，不是预设）：在 Profile Browser 里导入配置文件，或把 .xmp 放到 Camera Raw 的 Settings 文件夹后重启 Lightroom；它会在 Develop → Basic → Profile Browser 的「LUT ARCHIVE」组里（名字是「Leica Classic」）。</p>
<p><a class="btn secondary" href="/download/lightroom/leica-classic.xmp?v=3" download data-track="lightroom_sample">下载 .xmp 配置文件样本（电脑/配置文件名）</a></p>
<p class="note"><code>.xmp</code> 是配置文件、不是预设；<code>DNG</code> 是给手机 Lightroom 用的“载入样本”，导入后保存为预设即可反复套用。两者和免费 .cube 是同一条 look。</p>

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
      ['Lightroom 安装包现在能买吗？', '还不能。现在先放出一支免费的 .xmp 样本（徕卡经典）用来核对格式和显示；完整 64 款安装包仍在预约阶段，测试通过前不收款。'],
      ['免费 .xmp 样本和免费 .cube 包有什么区别？', '数据相同，都是同一支 33³ LUT；.xmp 是 Lightroom/相机原始数据直接导入的配置文件，.cube 给 Resolve、Premiere、Photoshop 等软件用。'],
      ['手机 Lightroom 应该用 DNG 还是 .xmp？', '手机（Android / iPhone / iPad）优先用 DNG 样本：当照片导入，打开后创建预设并勾选“配置文件”，就能在 Presets → 你的 里反复用。安卓上独立 .xmp 配置文件可能显示但 LUT 不生效，iPhone 还不能直接导入配置文件。'],
      ['我在手机 Lightroom 里用「导入预设」导入了，为什么找不到？', '因为它是配置文件（Profile），不是预设（Preset），不会出现在 Presets 里。Android 请在 Edit → Profiles → 选项 → Import Profiles 导入并在 Profiles 的 LUT ARCHIVE 组里找；iPhone/iPad 当前不支持直接导入配置文件，需要用桌面云版或 Android 版同账号导入后同步。'],
      ['为什么 Lightroom 不能直接用 .cube？', 'Lightroom 读的是配置文件和预设（.xmp / .dcp），不读 .cube。常规路线是在带 Photoshop 的桌面用 Camera Raw 把 LUT 包成配置文件，再让 Lightroom 同步到手机。'],
      ['留下联系方式会收到什么？', '只会在 Lightroom 安装包有进展或确认上线时通知你；不会用于广告，也不会转给第三方，离开方式见隐私政策。'],
    ],
  },
  en: {
    title: 'Lightroom LUT profiles: join the waitlist',
    description: 'Lightroom Classic and mobile cannot import .cube directly. Join the waitlist for a packaged .xmp profile set for the 64 looks, with installation notes.',
    kicker: 'LIGHTROOM',
    h1: 'Lightroom cannot read .cube — try a free Lightroom sample',
    lede: 'The free 64 LUTs are standard .cube files, and neither Lightroom Classic nor Lightroom mobile imports them directly. We have packaged existing looks as Lightroom-ready samples: on mobile, a DNG carrier that you save as a preset; on desktop/profiles, an .xmp. One free Leica Classic sample is out now; once it checks out, the full 64-look pack will follow.',
    body: `<h2 id="why">Why Lightroom needs a separate pack</h2>
<p>Lightroom reads profiles (<code>.xmp</code> / <code>.dcp</code>) and presets, not <code>.cube</code>. To use a LUT from this site in Lightroom today you need a desktop with Photoshop: run Camera Raw's Create Profile on each <code>.cube</code>, save the resulting profile, import it into Lightroom, and let desktop sync it to mobile. Doing that for 64 looks one by one is a lot of steps, and it cannot be completed on a phone alone.</p>
<p>The manual route is in the Lightroom Classic row of the <a href="/guides/install-lut">LUT install guide</a>; what phones can and cannot import is covered in the <a href="/guides/lut-on-phone">phone guide</a>.</p>

<h2 id="sample">Try a free Leica Classic sample</h2>
<p><strong>On Lightroom mobile (Android / iPhone / iPad), use the DNG sample.</strong> Android Lightroom can import a standalone .xmp profile, but may not render its LUT table (it appears in the list but does nothing). The DNG carrier is the mobile-safe route.</p>
<p><strong>Mobile steps (recommended):</strong></p>
<ol>
  <li>Download <code>leica-classic.dng</code> to your phone (about 1.3 MB).</li>
  <li>Add/import it into Lightroom like a normal photo and open it — it should already have the Leica Classic look.</li>
  <li>Tap ••• top right → Create Preset, make sure Profile is ticked, and save it under Presets → Yours.</li>
  <li>Apply it from Presets → Yours on any photo; adjust strength with the slider under the preset.</li>
</ol>
<p><a class="btn" href="/download/lightroom/leica-classic.dng?v=1" download data-track="lightroom_dng_sample">Download the mobile DNG sample (Leica Classic)</a></p>
<p><strong>Desktop / profile route:</strong> in Lightroom Classic / Camera Raw use the <code>leica-classic.xmp</code> profile (not a preset): import it in the Profile Browser, or put the .xmp into the Camera Raw Settings folder and restart Lightroom; it appears under Develop → Basic → Profile Browser → "LUT ARCHIVE" as "Leica Classic".</p>
<p><a class="btn secondary" href="/download/lightroom/leica-classic.xmp?v=3" download data-track="lightroom_sample">Download the .xmp profile sample (desktop/profile)</a></p>
<p class="note">The .xmp is a profile, not a preset. The DNG is a carrier photo for mobile Lightroom: import it, save it as a preset, then reuse it. Both contain the same look as the free .cube.</p>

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
      ['Can I buy the Lightroom pack now?', 'Not yet. One free .xmp sample (Leica Classic) is available now to check the format and rendering; the full 64-look pack is still on the waitlist and nothing is charged until it is verified.'],
      ['What is the difference between the free .xmp sample and the free .cube pack?', 'They contain the same 33³ LUT data. The .xmp is a profile that Lightroom / Camera Raw can load directly; .cube is for Resolve, Premiere, Photoshop and other LUT-capable apps.'],
      ['Should I use DNG or .xmp on Lightroom mobile?', 'Use the DNG sample on mobile (Android / iPhone / iPad): import it as a photo, open it, Create Preset with Profile ticked, then reuse it from Presets → Yours. A standalone .xmp profile may appear on Android but not render its LUT, and iPhone cannot import profiles directly.'],
      ['I used Import Presets in Lightroom mobile but cannot find it — why?', 'It is a profile, not a preset, so it never appears under Presets. On Android use Edit → Profiles → options → Import Profiles and look in the LUT ARCHIVE profile group; iPhone/iPad cannot import profiles directly today and need a sync from Lightroom desktop cloud or Android with the same Adobe account.'],
      ['Why can Lightroom not use .cube directly?', 'Lightroom reads profiles and presets (.xmp / .dcp), not .cube. The usual route is to package each LUT as a Camera Raw profile on a desktop with Photoshop, then let Lightroom sync it to mobile.'],
      ['What will you send if I leave a contact?', 'Only updates when the Lightroom pack has progress or a confirmed release; never advertising or third-party sharing. See the privacy policy for removal.'],
    ],
  },
};
