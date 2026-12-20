import { articleLd } from '../../site.mjs';

export default {
  slug: 'services',
  kind: 'guide',
  hub: null,
  priority: 0.7,
  changefreq: 'monthly',
  updated: '2026-12-20',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title: lang === 'zh' ? '定制 LUT 与商业调色服务' : 'Custom LUT and commercial colour grading',
      description:
        lang === 'zh'
          ? '为你的项目定制 LUT，或对接商业调色：提交需求后沟通方案与报价，实际工作由合作的摄影师与调色师完成。'
          : 'Custom LUT creation and commercial colour grading: send a brief, agree on scope and quote, and a partner photographer or colourist does the work.',
      path: lang === 'zh' ? '/services' : '/en/services',
      updated: '2026-12-20',
      hub: lang === 'zh' ? '服务' : 'Services',
    }),
  ],
  zh: {
    title: '定制 LUT 与商业调色服务',
    description: '定制 LUT 与商业调色对接：提交项目需求后沟通方案和报价，由合作的摄影师与调色师执行；完整 64 款 LUT 包目前限时免费、登录后下载。',
    kicker: '服务',
    h1: '定制 LUT 与商业调色',
    lede: '如果你需要的不只是现成的 64 款 look，而是贴合某个项目、品牌或参考图的专属色彩方案，可以在这里提交需求。本站负责梳理需求与项目对接，具体制作由合作的摄影师和调色师完成。',
    body: `<p>完整的 64 款 LUT 包目前是限时免费、登录后下载，这里的定制服务是另一个可选项，用来覆盖需要定制或商业交付的场景。我们不会声称能“精确复制某款胶片官方效果”，也不提供厂商 LUT 数据；交付的是为标准 <code>.cube</code> 流程写的原始调色配方和可复现的文件。</p>

<h2 id="what">可以做什么</h2>
<ul>
  <li><strong>定制 LUT</strong>：根据你给的参考图、样片或风格描述，做一套（或一组）专属 <code>.cube</code> LUT，交付 LUT 文件、前后对比预览与导入说明。</li>
  <li><strong>商业调色</strong>：照片或视频项目的调色需求，例如短片、广告、人像、婚礼、产品图，由合作的调色师按项目完成。</li>
  <li><strong>批量风格统一</strong>：让一个系列的照片或素材保持统一的色彩方向，例如品牌账号、婚礼套片、课程示例。</li>
</ul>

<h2 id="how">怎么合作</h2>
<ol>
  <li>你在下方表单里写清用途、参考方向、使用软件和大概时间，不留联系方式会无法回复。</li>
  <li>我们看完需求后会通过你留下的联系方式沟通细节，确认范围、修改轮数和周期，再给出方案与报价。</li>
  <li>双方确认后开始制作；制作期间只在约定的渠道沟通素材，不要公开上传私密原片。</li>
  <li>交付后按约定轮数修改，验收完成后再约定后续使用或传播范围。</li>
</ol>
<p><strong>关于报价</strong>：目前不设公开固定价格。定制范围、素材量、交付时间、修改次数和是否需要商业授权都会影响成本，先聊清需求再报价，避免用低价吸引之后反复加项。</p>

<h2 id="who">谁来做</h2>
<p>实际调色与制作由合作的专业摄影师、调色师完成；本站负责需求整理、对接、进度协调和交付前检查。合作方按项目分工，所以如果你的需求更偏照片还是视频、更偏 LUT 还是整片调色，对接的人会不同。</p>
<p>同时请准备好参考图或作品链接的授权：如果参考图包含他人的受版权保护作品，只把它当风格方向，不要要求照搬具体画面。原片和客户素材只在确认合作后交换。</p>

<h2 id="limits">边界与授权</h2>
<ul>
  <li>不提供任何厂商（松下、富士、佳能、尼康、索尼等）官方 LUT 数据，也不做官方 LUT 的再分发。</li>
  <li>定制 LUT 的商用范围、是否独家、是否可二次分发，会在报价和确认阶段写清楚。</li>
  <li>视频调色涉及 log 素材、色彩空间和工作流，提交需求时请注明相机、格式和目标输出。</li>
  <li>本站不会在未确认前读取或保存你的照片；表单里只收集联系方式与文字需求，说明见 <a href="/privacy">隐私政策</a>。</li>
</ul>

<h2 id="form">提交需求</h2>
<p>填得越具体，第一次回复就越有用。带 * 的是必填项；不确定的可以先空着，或者选“还不确定”。</p>
<form class="lead-form" data-lead-form method="post" action="/api/lead" novalidate>
  <div class="field">
    <label for="lead-name">怎么称呼你 *</label>
    <input id="lead-name" name="name" type="text" maxlength="80" required autocomplete="name">
  </div>
  <div class="field">
    <label for="lead-contact">联系方式：邮箱或微信 *</label>
    <input id="lead-contact" name="contact" type="text" maxlength="160" required placeholder="name@example.com / 微信号">
  </div>
  <div class="field">
    <label for="lead-kind">需求类型 *</label>
    <select id="lead-kind" name="kind" required>
      <option value="custom_lut">定制 LUT</option>
      <option value="grading">商业调色</option>
      <option value="other">其他 / 还不确定</option>
    </select>
  </div>
  <div class="field">
    <label for="lead-app">使用的软件（选填）</label>
    <input id="lead-app" name="app" type="text" maxlength="120" placeholder="DaVinci Resolve / Premiere Pro / Lightroom / Photoshop …">
  </div>
  <div class="field">
    <label for="lead-link">参考图或作品链接（选填）</label>
    <input id="lead-link" name="link" type="text" inputmode="url" maxlength="300" placeholder="https://…">
  </div>
  <div class="field">
    <label for="lead-message">项目说明 *</label>
    <textarea id="lead-message" name="message" maxlength="1800" required placeholder="想做什么风格、用途、大概什么时候要、参考方向，以及是否商用…"></textarea>
    <p class="hint">请不要在这里上传原片或私密照片；确认合作后再通过你方便的方式发素材。</p>
  </div>
  <div class="hp" aria-hidden="true">
    <label for="hp-website">Website</label>
    <input id="hp-website" name="website" type="text" tabindex="-1" autocomplete="off">
  </div>
  <button class="btn" type="submit">提交需求</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
  <p class="hint">提交即表示你同意按<a href="/privacy">隐私政策</a>保存你填写的联系方式与需求说明。</p>
</form>

<p>相关：<a href="/download">64 款 LUT 完整包</a> · <a href="/looks">look 目录</a> · <a href="/guides/install-lut">LUT 安装指南</a> · <a href="/faq">常见问题</a></p>`,
    faq: [
      ['为什么没有公开价格？', '定制 LUT 和商业调色的范围差异很大：素材量、修改次数、交付时间、授权范围都会影响成本。先提交需求，沟通清楚后再给出方案和报价。'],
      ['LUT 是你们自己做的吗？', '是。本站的 64 款内置 look 和定制 LUT 都来自自己的原始配方；定制项目由合作的调色师按需求制作，不包含厂商发布的 LUT 数据。'],
      ['可以精确复制某款胶片或相机吗？', '不能承诺精确复制。我们做的是针对你的参考图和用途写一套可复现的色彩映射；胶片扫描和厂商内部管线无法被一个 3D LUT 完整还原。'],
      ['照片或原片会被上传吗？', '这个页面只收集文字需求和联系方式，不上传照片。确认合作后，素材通过你们约定的渠道交换；详见隐私政策。'],
      ['定制服务和 LUT 完整包是什么关系？', '两者独立：完整 64 款 LUT 包目前限时免费、登录后下载；定制 LUT 与商业调色按项目另行沟通方案和报价。'],
    ],
  },
  en: {
    title: 'Custom LUT and commercial colour grading',
    description: 'Custom LUT work and commercial colour grading: send a brief, agree on scope and a quote, and a partner photographer or colourist delivers the work.',
    kicker: 'SERVICES',
    h1: 'Custom LUTs and commercial colour grading',
    lede: 'If the standard 64 looks are not enough and you need a colour response tailored to a project, brand or reference image, send a brief here. This site handles scoping and coordination; the work itself is done by partner photographers and colourists.',
    body: `<p>The complete 64-look pack is free for a limited time with a free login; the services here are a separate option for custom or commercial delivery. We do not claim to reproduce an official film or camera pipeline exactly, and we do not provide vendor LUT data: what you get is an original grading recipe written for the standard <code>.cube</code> workflow and reproducible files.</p>

<h2 id="what">What we can do</h2>
<ul>
  <li><strong>Custom LUT</strong>: a bespoke <code>.cube</code> LUT (or a small set) based on your reference images, sample frames or a written description, delivered with before/after previews and import notes.</li>
  <li><strong>Commercial grading</strong>: colour work for photo or video projects — short films, ads, portraits, weddings, product shots — handled by a partner colourist on a per-project basis.</li>
  <li><strong>Series consistency</strong>: keep a set of photos or footage on one colour direction, for example a brand feed, a wedding set or course examples.</li>
</ul>

<h2 id="how">How it works</h2>
<ol>
  <li>Send the brief in the form below with the intended use, references, software and rough deadline. Without a contact field we cannot reply.</li>
  <li>We read the brief, discuss the details through the contact you leave, agree on scope, revision rounds and timing, then send a plan and quote.</li>
  <li>Once both sides confirm, production starts. Footage and photos are exchanged only through the channel you agree on, never through this form.</li>
  <li>After delivery you review the agreed revision rounds; usage and redistribution terms are confirmed before work starts.</li>
</ol>
<p><strong>About quotes</strong>: there is no public fixed price list yet. Scope, volume, deadline, revision rounds and whether commercial licensing is needed all change the cost, so we discuss the brief first and then quote — rather than advertising a low number and adding extras later.</p>

<h2 id="who">Who does the work</h2>
<p>The actual grading and production is done by partner photographers and colourists. This site handles the brief, matching, schedule coordination and a delivery check. The partner depends on the job, so a photo or video request, or a LUT versus a full grade, may be matched with a different person.</p>
<p>Please also make sure you have the right to use any reference images or links you send: use third-party copyrighted work only as a direction, not as a request to copy a specific frame. Original footage and client material are exchanged only after the engagement is confirmed.</p>

<h2 id="limits">Limits and licensing</h2>
<ul>
  <li>No official vendor LUT data (Panasonic, Fujifilm, Canon, Nikon, Sony) and no redistribution of official vendor LUTs.</li>
  <li>Commercial scope, exclusivity and whether a custom LUT may be redistributed are written down before the job is confirmed.</li>
  <li>Video grading depends on log footage, colour space and workflow — include the camera, format and target output in the brief.</li>
  <li>We do not read or store your photos before an engagement is confirmed. The form collects only contact details and the written brief; see the <a href="/en/privacy">privacy policy</a>.</li>
</ul>

<h2 id="form">Send a brief</h2>
<p>The more specific the brief, the more useful the first reply. Fields marked * are required; leave anything you are unsure about blank or choose "not sure yet".</p>
<form class="lead-form" data-lead-form method="post" action="/api/lead" novalidate>
  <div class="field">
    <label for="lead-name">Your name *</label>
    <input id="lead-name" name="name" type="text" maxlength="80" required autocomplete="name">
  </div>
  <div class="field">
    <label for="lead-contact">Contact — email or WeChat *</label>
    <input id="lead-contact" name="contact" type="text" maxlength="160" required placeholder="name@example.com / WeChat ID">
  </div>
  <div class="field">
    <label for="lead-kind">What do you need? *</label>
    <select id="lead-kind" name="kind" required>
      <option value="custom_lut">Custom LUT</option>
      <option value="grading">Commercial grading</option>
      <option value="other">Other / not sure yet</option>
    </select>
  </div>
  <div class="field">
    <label for="lead-app">Software (optional)</label>
    <input id="lead-app" name="app" type="text" maxlength="120" placeholder="DaVinci Resolve / Premiere Pro / Lightroom / Photoshop …">
  </div>
  <div class="field">
    <label for="lead-link">Reference or portfolio link (optional)</label>
    <input id="lead-link" name="link" type="text" inputmode="url" maxlength="300" placeholder="https://…">
  </div>
  <div class="field">
    <label for="lead-message">Project brief *</label>
    <textarea id="lead-message" name="message" maxlength="1800" required placeholder="The look you want, intended use, rough deadline, references, and whether it is commercial…"></textarea>
    <p class="hint">Please do not upload originals or private photos here; we will arrange a channel for files after confirming the job.</p>
  </div>
  <div class="hp" aria-hidden="true">
    <label for="hp-website">Website</label>
    <input id="hp-website" name="website" type="text" tabindex="-1" autocomplete="off">
  </div>
  <button class="btn" type="submit">Send the brief</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
  <p class="hint">By submitting you agree that your contact details and brief are stored under the <a href="/en/privacy">privacy policy</a>.</p>
</form>

<p>Related: <a href="/en/download">complete 64-look pack</a> · <a href="/en/looks">look catalogue</a> · <a href="/en/guides/install-lut">LUT install guide</a> · <a href="/en/faq">FAQ</a></p>`,
    faq: [
      ['Why is there no public price?', 'Custom LUTs and commercial grading vary widely: volume, revisions, deadline and licensing all affect the cost. Send a brief first and we will agree on scope and a quote.'],
      ['Are the LUTs made by you?', 'Yes. The 64 built-in looks and custom LUTs come from original recipes; custom projects are produced by partner colourists and never include vendor-published LUT data.'],
      ['Can you exactly copy a film stock or camera?', 'No exact-copy promise. We write a reproducible colour mapping for your references and intended use; a film scan or a vendor internal pipeline cannot be fully recreated by one 3D LUT.'],
      ['Are photos or originals uploaded here?', 'This page only collects the written brief and contact details. Once a job is confirmed, files are exchanged through the channel you agree on; see the privacy policy.'],
      ['Does this affect the free download?', 'No. The limited-time free download of the 64 LUTs stays free after a quick email login; no consultation or payment is required.'],
    ],
  },
};
