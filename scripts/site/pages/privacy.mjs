import { articleLd } from '../../site.mjs';

export default {
  slug: 'privacy',
  kind: 'guide',
  hub: null,
  priority: 0.4,
  changefreq: 'yearly',
  updated: '2026-12-20',
  jsonLd: (lang) => [
    articleLd({
      lang,
      title: lang === 'zh' ? '隐私政策' : 'Privacy policy',
      description:
        lang === 'zh'
          ? 'LUT ARCHIVE 如何处理你的照片与数据：照片不上传；下载需要免费邮箱账号，支持第三方登录，没有第三方跟踪脚本，只有自有统计。'
          : 'How LUT ARCHIVE handles photos and data: no photo upload; downloads use a free email account, optional third-party login, and only first-party stats.',
      path: lang === 'zh' ? '/privacy' : '/en/privacy',
      updated: '2026-12-20',
      hub: lang === 'zh' ? '隐私' : 'Privacy',
    }),
  ],
  zh: {
    title: '隐私政策：照片不上传，下载需账号',
    description: '照片只在本机解码与渲染；编辑器免登录，下载 .cube 需要免费邮箱账号；没有第三方跟踪脚本，只有本站的匿名统计。',
    kicker: '隐私',
    h1: '照片不离开这台电脑',
    lede: '这一页只陈述实际发生的事，不写法律套话。编辑器不需要账号；下载 .cube 需要一个邮箱账号。',
    body: `<h2 id="photos">照片</h2>
<p>照片在浏览器的 Web Worker 和 GPU 里解码、显影、渲染、导出。应用没有上传照片的接口，也没有任何代码会把图像数据发到服务器。你关掉标签页，照片就没了（除非你自己另存了导出的 JPEG）。<strong>统计请求里不包含照片、文件名、元数据或你导入的 LUT。</strong></p>

<h2 id="network">网络请求</h2>
<p>页面只会请求自己的资源：HTML、脚本、字体、示例图、LUT 数据包，以及第一次打开 RAW 时才下载的约 3.4 MB 解码器。此外有几个本站自己的接口：</p>
<ul>
  <li><code>/api/geo</code>：向 Cloudflare 查询你所在的国家代码，仅用于决定界面默认显示中文还是英文。</li>
  <li><code>/api/beacon</code>：匿名的访问统计，见下一节。如果你的浏览器开启了「请勿追踪」（DNT），这个请求根本不会发出。</li>
  <li><code>/api/stats</code>：下载页和 look 目录用来读取聚合的下载次数，请求不携带访客编号或个人信息。</li>
  <li><code>/api/lead</code>：只在你主动提交<a href="/services">定制服务</a>表单时调用，用来保存你填写的联系方式和需求说明，见下文「定制服务咨询」。</li>
  <li><code>/api/subscribe</code>：只在你主动留下邮箱或微信号订阅更新时调用，见下文「更新通知」。</li>
  <li><code>/api/auth/me</code>、<code>/api/auth/register</code>、<code>/api/auth/login</code>、<code>/api/auth/logout</code>：只有在你登录、注册或退出下载账号时调用，见下文「账号与登录」。</li>
  <li><code>/api/auth/oauth/*</code>：只有在你选择 GitHub、Google、Microsoft、Apple、Facebook、X 或 TikTok 第三方登录时调用。</li>
</ul>

<h2 id="accounts">账号与登录</h2>
<p>编辑器、RAW 显影和 look 预览不需要账号；下载 <code>.cube</code> 文件需要注册并登录。用邮箱注册时，本站把邮箱、加盐后的密码哈希（PBKDF2-HMAC-SHA-256）和创建时间存入 D1 的 <code>users</code> 表，不保存明文密码；登录后在浏览器写入一个 30 天有效的 HttpOnly Cookie（<code>lut_session</code>），服务器只保存会话令牌的 SHA-256 哈希和过期时间（<code>sessions</code> 表）。注册时勾选更新通知的邮箱还会写入 <code>subscribers</code> 表。</p>
<p>你也可以选择 GitHub、Google、Microsoft、Apple、Facebook、X 或 TikTok 登录（具体显示哪些取决于站点已配置的服务）。这些服务会向我们提供账号 id 和邮箱（TikTok 等不提供邮箱的服务会在登录后要求你补填一个邮箱）；邮箱与第三方账号 id 存入 <code>users</code> 和 <code>oauth_accounts</code> 表，仅用于识别账号与登录，不用于广告或出售。登录尝试次数用 IP 的单向哈希短期记录在 <code>auth_limits</code> 表，不保存原始 IP。你可以随时通过 GitHub issue 要求删除账号、订阅和下载记录。</p>

<h2 id="measure">访问统计</h2>
<p>为了知道站点是否真的可用、哪些页面没人看、加载到底有多慢，本站记录一份汇总访问日志（存在 Cloudflare D1，不上传给任何第三方）。每次访问记录的内容只有：</p>
<ul>
  <li>访问的页面路径，以及来源网站的域名（例如 <code>google.com</code>，不记录完整来源链接）；</li>
  <li>浏览器自己生成的随机访客编号（存在本机 localStorage，和你的身份无关，清除浏览器数据即可重置）；</li>
  <li>界面语言、设备类型（桌面 / 平板 / 手机）、视口宽度；</li>
  <li>性能指标（加载耗时、最大内容绘制、布局偏移）与几个功能事件的名称（例如「打开了照片」「套用了某个 LUT」「导出了 JPEG」）；</li>
  <li>Cloudflare 边缘提供的两位国家代码。</li>
</ul>
<p>不记录：IP 地址（访问统计接口不读取）、完整 User-Agent、Cookie、照片内容、文件名、你导入或合并的 LUT 内容、任何可以还原成具体个人的信息。项目不建立用户画像，也不把这些数据用于广告或出售。</p>
<p><strong>下载限流与下载计数</strong>：为避免同一个下载链接被反复刷流量，Worker 在处理 <code>/download/</code> 下的文件请求时会把当前登录账号的内部 id 与下载路径做 SHA-256 哈希，并把哈希与过期时间写入 D1 的 <code>download_limits</code> 表（每个账号每个文件每 60 分钟最多成功下载一次；只有成功返回文件的下载才会占用这一次限制）。只有成功开始返回文件的下载（HTTP 200）才会写入限流记录和一条下载事件，事件关联当前账号的内部 id（用于作者了解谁下载了；公开页面只显示聚合人数），同时记录粗粒度设备类型和国家代码；失败的请求和被限流的请求既不限流也不计入下载量。下载流程不保存原始 IP；账号 id 不用于广告，访问日志按 180 天清理。</p>
<p><strong>如何退出统计</strong>：在浏览器里开启「请勿追踪」（Do Not Track），或在开发者工具里执行一次 <code>localStorage.setItem('lut.noTrack','1')</code> 后刷新页面。退出后编辑器功能完全不受影响。</p>

<h2 id="leads">定制服务咨询</h2>
<p>在<a href="/services">定制服务</a>页面提交表单时，本站会把表单里的称呼、联系方式（邮箱或微信）、需求类型、使用软件、参考链接、需求说明、界面语言和 Cloudflare 提供的国家代码存入同一个 D1 数据库，仅用于回复你的咨询和跟进这次合作。表单<strong>不接受照片或原片上传</strong>；确认合作后，素材通过你们另行约定的方式交换。线索记录与访问日志一样保留 180 天，之后由维护脚本删除，不会用于广告或出售给第三方。</p>

<h2 id="support">支持作者</h2>
<p>下载页和页脚有一个自愿的「支持作者」弹窗：它会记录弹窗是否展示、是否点击了某个支持渠道以及是否关闭（属于上面的功能事件），并在浏览器的 localStorage 里保存一个时间戳（键名 <code>lut.supportAt</code>）用于限制每 7 天最多主动提示一次。支持渠道如果是外部支付网站，点击后离开本站，由对方按其隐私政策处理支付信息；本站不接触你的支付账号。页面没有第三方广告脚本。</p>

<h2 id="subscribe">更新通知</h2>
<p>下载页和支持弹窗里有一个可选的「关注更新」表单：如果你留下邮箱或微信号，本站会把该联系方式、界面语言、来源位置和 Cloudflare 提供的国家代码存入 D1 的 <code>subscribers</code> 表，仅用于在有新 look 或定制服务信息时通知你，不用于广告或出售给第三方。你可以随时通过 GitHub issue 要求删除；记录与访问日志一样保留 180 天，之后由维护脚本删除。</p>

<h2 id="local">本地存储</h2>
<ul>
  <li>你导入的 <code>.cube</code> LUT 存在浏览器的 IndexedDB 里，只在本机。</li>
  <li>界面语言、自动亮度开关这类偏好、上面那个随机访客编号，以及支持弹窗的 7 天频控时间戳，存在 localStorage。</li>
  <li>登录下载账号后有一个 30 天有效的 HttpOnly 会话 Cookie（<code>lut_session</code>）；编辑器本身不依赖它。没有第三方分析脚本、没有广告。</li>
</ul>

<h2 id="retention">保留时间</h2>
<p>访问日志只保留最近 180 天，之后由维护脚本删除；汇总报表里不含任何可以指向个人的字段。账号与会话在删除请求前保留；会话 30 天过期；认证限流和 OAuth 临时状态在数分钟到数小时后过期。</p>

<h2 id="hosting">托管</h2>
<p>站点托管在 Cloudflare Workers 上。和所有网站一样，托管方会为传输和安全目的处理请求元数据（IP、User-Agent、时间）。项目本身不建立用户档案，也不把这些数据用于分析或营销。</p>

<h2 id="changes">变更</h2>
<p>如果这份政策有实质变化，会随代码一起提交，可以在 <a href="https://github.com/shisongsong/lut-studio" rel="noopener">仓库</a> 的历史里查到。访问统计与支持弹窗的变更日期：访问统计 2026-11-25，定制服务表单与支持弹窗 2026-12-15，下载账号与第三方登录 2026-12-20。</p>`,
  },
  en: {
    title: 'Privacy policy: no uploads, login for downloads',
    description: 'Photos are decoded and rendered on your machine only. The editor needs no login; downloads use a free email account. No third-party trackers.',
    kicker: 'PRIVACY',
    h1: 'Your photos stay on your computer',
    lede: 'This page only describes what actually happens. No legal boilerplate. The editor needs no account; downloading .cube files needs an email account.',
    body: `<h2 id="photos">Photos</h2>
<p>Photos are decoded, developed, rendered and exported inside the browser, in a Web Worker and on the GPU. There is no upload endpoint and no code path that sends image data to a server. Close the tab and the photo is gone, unless you saved the exported JPEG yourself. <strong>The visit statistics never include your photo, its file name, its metadata, or any LUT you imported.</strong></p>

<h2 id="network">Network requests</h2>
<p>The page only requests its own assets: HTML, scripts, fonts, the sample photo, the LUT pack, and the ~3.4 MB decoder that is fetched the first time a RAW is opened. There are a few endpoints of our own:</p>
<ul>
  <li><code>/api/geo</code> — returns a two-letter country code from Cloudflare, used solely to pick the initial interface language.</li>
  <li><code>/api/beacon</code> — the anonymous visit counter described below. If your browser sends Do Not Track, this request is never made at all.</li>
  <li><code>/api/stats</code> — read by the download page and look catalogue to show aggregate download counts; the request carries no visitor id or personal details.</li>
  <li><code>/api/lead</code> — called only when you submit the <a href="/en/services">custom services</a> form; it stores the contact details and brief you typed, described under "Service enquiries" below.</li>
  <li><code>/api/subscribe</code> — called only when you voluntarily leave an email or WeChat ID for updates, described under "Updates" below.</li>
  <li><code>/api/auth/me</code>, <code>/api/auth/register</code>, <code>/api/auth/login</code>, <code>/api/auth/logout</code> — called only when you log in, register or log out of the download account, described under "Accounts and login" below.</li>
  <li><code>/api/auth/oauth/*</code> — called only when you choose to sign in with GitHub, Google, Microsoft, Apple, Facebook, X or TikTok.</li>
</ul>

<h2 id="accounts">Accounts and login</h2>
<p>The editor, RAW developing and look previews need no account; downloading <code>.cube</code> files requires registering and logging in. With email registration, this site stores your email, a salted password hash (PBKDF2-HMAC-SHA-256) and the creation time in the D1 <code>users</code> table — never the plain password. After login the browser receives a 30-day HttpOnly cookie (<code>lut_session</code>) and the server stores only the SHA-256 hash of that session token plus its expiry (the <code>sessions</code> table). If you tick the updates box during registration, your email is also written to <code>subscribers</code>.</p>
<p>You may instead sign in with GitHub, Google, Microsoft, Apple, Facebook, X or TikTok (which providers appear depends on the site's configuration). Those services give us an account id and email address (services such as TikTok do not provide an email, so you are asked to add one after signing in); the email and third-party account id are stored in <code>users</code> and <code>oauth_accounts</code>, solely for account recognition and login — never for advertising or sale. Failed login-attempt counters use a one-way hash of the IP in the short-lived <code>auth_limits</code> table; the raw IP is not stored. You can ask for your account, subscription and download records to be deleted at any time through a GitHub issue.</p>

<h2 id="measure">Visit statistics</h2>
<p>So that we can tell whether the site actually works, which pages nobody reads, and how slow the load really is, the site keeps one aggregate visit log (in Cloudflare D1, never sent to a third party). Each visit records only:</p>
<ul>
  <li>the page path, and the hostname of the referring site (e.g. <code>google.com</code> — never the full referring URL);</li>
  <li>a random visitor id the browser generates itself and keeps in localStorage; it is not derived from you, and clearing site data resets it;</li>
  <li>interface language, device class (desktop / tablet / phone), viewport width;</li>
  <li>performance numbers (load timing, largest contentful paint, layout shift) and the names of a few feature events (e.g. "opened a photo", "applied a LUT", "exported a JPEG");</li>
  <li>the two-letter country code supplied by Cloudflare's edge.</li>
</ul>
<p>Never recorded: IP address (the visit counter never reads it), full User-Agent string, cookies, photo content, file names, imported or merged LUT contents, or anything that could be traced back to a person. No profiles are built, and the data is not sold or used for advertising.</p>
<p><strong>Download limiting and counting</strong>: to stop the same download link being hammered, when the Worker handles a request under <code>/download/</code> it hashes the signed-in account's internal id with the download path and stores that hash plus an expiry in the D1 <code>download_limits</code> table (one successful download per account per file every 60 minutes, and only a successful download consumes that limit). Only a download that successfully starts returning the file (HTTP 200) writes the limit row and a download event, which also records the internal id of the signed-in account (so the owner can see who downloaded; public pages show aggregate people counts only), plus coarse device type and country code; failed requests are neither limited nor counted, and rate-limited requests are not counted either. No raw IP is stored for the download flow; the account id is never used for advertising, and analytics rows are pruned after 180 days.</p>
<p><strong>Opting out</strong>: enable Do Not Track in the browser, or run <code>localStorage.setItem('lut.noTrack','1')</code> once in the developer console and reload. The editor is unaffected.</p>

<h2 id="leads">Service enquiries</h2>
<p>When you submit the form on the <a href="/en/services">custom services</a> page, this site stores the name, contact (email or WeChat), request type, software, reference link, brief, interface language and the country code supplied by Cloudflare in the same D1 database, solely to reply to your enquiry and follow up on that job. The form <strong>does not accept photo or footage uploads</strong>; files are exchanged through a channel you agree on after confirming the job. Enquiry rows are kept for 180 days like the visit logs and then deleted by the maintenance script; they are never used for advertising or sold to a third party.</p>

<h2 id="support">Supporting the project</h2>
<p>The download page and footer include an optional "support the project" dialog: it records whether the dialog was shown, whether a support channel was clicked and whether it was dismissed (as feature events above), and keeps a timestamp in localStorage (key <code>lut.supportAt</code>) so the automatic prompt is shown at most once every 7 days. If a support channel is an external payment site, clicking it leaves this site and the provider handles payment information under its own privacy policy; this site never sees your payment account. There are no third-party ad scripts on the page.</p>

<h2 id="subscribe">Updates</h2>
<p>The download page and support dialog include an optional "notify me" form: if you leave an email or WeChat ID, the site stores that contact, interface language, source location and the country code supplied by Cloudflare in the D1 <code>subscribers</code> table, solely to tell you about new looks or custom-service information — never for advertising or sale to third parties. You can ask for deletion at any time through a GitHub issue; rows are kept for 180 days like the visit logs and then deleted by the maintenance script.</p>

<h2 id="local">Local storage</h2>
<ul>
  <li><code>.cube</code> LUTs you import are stored in the browser's IndexedDB, on this machine only.</li>
  <li>Preferences such as interface language and the auto-brightness toggle, the random visitor id mentioned above, and the support-dialog frequency timestamp live in localStorage.</li>
  <li>When logged in to a download account there is one 30-day HttpOnly cookie (<code>lut_session</code>); the editor itself does not depend on it. There are no third-party analytics scripts and no ads.</li>
</ul>

<h2 id="retention">Retention</h2>
<p>Visit rows are kept for 180 days and then deleted by the maintenance script. Report output contains no per-person fields. Accounts and sessions are kept until deletion is requested; sessions expire after 30 days, and auth rate-limit and OAuth state rows expire within minutes to hours.</p>

<h2 id="hosting">Hosting</h2>
<p>The site runs on Cloudflare Workers. As with any website, the host processes request metadata (IP address, User-Agent, timestamp) for delivery and security. The project does not build user profiles or use that data for analytics or marketing.</p>

<h2 id="changes">Changes</h2>
<p>If this policy changes materially, the change lands with the code and is visible in the <a href="https://github.com/shisongsong/lut-studio" rel="noopener">repository</a> history. Change dates: the visit counter was added on 2026-11-25; the service enquiry form and support dialog on 2026-12-15; download accounts and third-party login on 2026-12-20.</p>`,
  },
};
