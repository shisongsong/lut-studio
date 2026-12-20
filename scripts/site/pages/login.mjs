export default {
  slug: 'login',
  hub: null,
  kind: 'auth',
  noindex: true,
  robots: 'noindex, follow',
  priority: 0.1,
  updated: '2026-12-20',
  zh: {
    title: '登录 / 注册 — 下载 LUT',
    description: '用邮箱注册或登录 LUT ARCHIVE，登录后即可限时免费下载 64 款 LUT 的 .cube 完整包或单支文件；编辑器预览和套用 look 无需登录。',
    kicker: '免费账号',
    h1: '登录后下载 .cube',
    lede: '下载 64 款 LUT 完整包或单支 .cube 需要一个免费邮箱账号。编辑器、RAW 显影和 look 预览仍然不需要登录，照片只在本机处理。',
    body: `<div class="auth-wrap" data-auth-page>
<div class="auth-tabs" role="tablist" aria-label="登录或注册">
  <button type="button" class="auth-tab is-active" data-auth-tab="login" role="tab" aria-selected="true">登录</button>
  <button type="button" class="auth-tab" data-auth-tab="register" role="tab" aria-selected="false">注册</button>
</div>
<form class="auth-form" data-auth-form="login" novalidate>
  <div class="field"><label for="login-email">邮箱</label><input id="login-email" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="field"><label for="login-password">密码</label><input id="login-password" name="password" type="password" maxlength="128" minlength="8" required autocomplete="current-password" placeholder="至少 8 位"></div>
  <div class="hp" aria-hidden="true"><label for="login-website">Website</label><input id="login-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">登录</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<form class="auth-form" data-auth-form="register" novalidate hidden>
  <div class="field"><label for="register-email">邮箱</label><input id="register-email" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="field"><label for="register-password">设置密码</label><input id="register-password" name="password" type="password" maxlength="128" minlength="8" required autocomplete="new-password" placeholder="至少 8 位"></div>
  <label class="auth-check"><input type="checkbox" name="notify" value="1"><span>同时订阅新 look、新功能与收费前通知（可选，不勾选也能下载）</span></label>
  <div class="hp" aria-hidden="true"><label for="register-website">Website</label><input id="register-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">创建账号并下载</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<div class="auth-oauth" data-auth-oauth hidden>
<div class="auth-divider"><span>或使用第三方账号</span></div>
<div class="auth-oauth-buttons">
  <a class="btn ghost" data-oauth-provider="github" href="/api/auth/oauth/github">GitHub</a>
  <a class="btn ghost" data-oauth-provider="google" href="/api/auth/oauth/google">Google</a>
  <a class="btn ghost" data-oauth-provider="microsoft" href="/api/auth/oauth/microsoft">Microsoft</a>
  <a class="btn ghost" data-oauth-provider="apple" href="/api/auth/oauth/apple">Apple</a>
  <a class="btn ghost" data-oauth-provider="facebook" href="/api/auth/oauth/facebook">Facebook</a>
  <a class="btn ghost" data-oauth-provider="x" href="/api/auth/oauth/x">X</a>
  <a class="btn ghost" data-oauth-provider="tiktok" href="/api/auth/oauth/tiktok">TikTok</a>
</div>
</div>
<form class="auth-form" data-auth-form="oauth-email" novalidate hidden>
  <p class="hint" style="margin:0">第三方账号验证成功。为了记录下载者并在需要时联系你，请再填写一个邮箱完成注册。</p>
  <div class="field"><label for="oauth-email-input">邮箱</label><input id="oauth-email-input" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">完成并继续</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<p class="hint">账号只用于记录谁下载了 LUT、限制重复抓取，以及在你勾选时发送上新通知。我们只保存邮箱和加盐哈希后的密码，不保存明文密码；登录状态保存在 HttpOnly Cookie 中，30 天后过期。详见<a href="/privacy">隐私政策</a>。已有账号可直接登录；<a href="/download">返回下载页</a>。</p>
</div>`,
  },
  en: {
    title: 'Log in / sign up — download LUTs',
    description: 'Create a free email account or log in to download all 64 LUT .cube files or a single look; the editor and look previews work without an account.',
    kicker: 'FREE ACCOUNT',
    h1: 'Log in to download .cube files',
    lede: 'Downloading the 64-look pack or a single .cube needs a free email account. The editor, RAW developing and look previews still need no login, and photos never leave your device.',
    body: `<div class="auth-wrap" data-auth-page>
<div class="auth-tabs" role="tablist" aria-label="Log in or sign up">
  <button type="button" class="auth-tab is-active" data-auth-tab="login" role="tab" aria-selected="true">Log in</button>
  <button type="button" class="auth-tab" data-auth-tab="register" role="tab" aria-selected="false">Sign up</button>
</div>
<form class="auth-form" data-auth-form="login" novalidate>
  <div class="field"><label for="login-email">Email</label><input id="login-email" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" maxlength="128" minlength="8" required autocomplete="current-password" placeholder="At least 8 characters"></div>
  <div class="hp" aria-hidden="true"><label for="login-website">Website</label><input id="login-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">Log in</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<form class="auth-form" data-auth-form="register" novalidate hidden>
  <div class="field"><label for="register-email">Email</label><input id="register-email" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="field"><label for="register-password">Create a password</label><input id="register-password" name="password" type="password" maxlength="128" minlength="8" required autocomplete="new-password" placeholder="At least 8 characters"></div>
  <label class="auth-check"><input type="checkbox" name="notify" value="1"><span>Also send me updates on new looks, features and pricing (optional; not required to download)</span></label>
  <div class="hp" aria-hidden="true"><label for="register-website">Website</label><input id="register-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">Create account and download</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<div class="auth-oauth" data-auth-oauth hidden>
<div class="auth-divider"><span>or continue with</span></div>
<div class="auth-oauth-buttons">
  <a class="btn ghost" data-oauth-provider="github" href="/api/auth/oauth/github">GitHub</a>
  <a class="btn ghost" data-oauth-provider="google" href="/api/auth/oauth/google">Google</a>
  <a class="btn ghost" data-oauth-provider="microsoft" href="/api/auth/oauth/microsoft">Microsoft</a>
  <a class="btn ghost" data-oauth-provider="apple" href="/api/auth/oauth/apple">Apple</a>
  <a class="btn ghost" data-oauth-provider="facebook" href="/api/auth/oauth/facebook">Facebook</a>
  <a class="btn ghost" data-oauth-provider="x" href="/api/auth/oauth/x">X</a>
  <a class="btn ghost" data-oauth-provider="tiktok" href="/api/auth/oauth/tiktok">TikTok</a>
</div>
</div>
<form class="auth-form" data-auth-form="oauth-email" novalidate hidden>
  <p class="hint" style="margin:0">Your provider verified you. Add an email so we can keep a record of who downloaded the LUTs and reach you if needed.</p>
  <div class="field"><label for="oauth-email-input">Email</label><input id="oauth-email-input" name="email" type="email" maxlength="254" required autocomplete="email" placeholder="name@example.com"></div>
  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <button class="btn" type="submit">Finish and continue</button>
  <p class="form-status" data-form-status role="status" aria-live="polite"></p>
</form>
<p class="hint">The account is used to keep a record of who downloaded the LUTs, limit repeated scraping, and send update notices only if you opt in. We store your email and a salted password hash — never the plain password. The session lives in an HttpOnly cookie and expires after 30 days. See the <a href="/en/privacy">privacy policy</a>. Already registered? Log in above; <a href="/en/download">back to downloads</a>.</p>
</div>`,
  },
};
