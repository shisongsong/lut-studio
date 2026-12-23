/**
 * Small behaviors for the generated static pages.
 *
 *  1. The support / donation dialog: opened from the footer or after a LUT
 *     archive download starts. The download is never blocked; the prompt is
 *     limited to once per 7 days per browser.
 *  2. The custom-service lead form: POSTs JSON to /api/lead (D1) instead of
 *     letting the page navigate.
 *  3. Email login / registration for download access, and gating download links.
 *
 * Accounts are handled by /api/auth/* with an HttpOnly session cookie for the
 * login-required .cube downloads; the editor itself still works signed out.
 * Everything else stays in beacon.js.
 */
(function () {
  'use strict';

  var PROMPT_KEY = 'lut.supportAt';
  var PROMPT_EVERY = 7 * 24 * 60 * 60 * 1000;
  var authState = { loaded: false, user: null, pending: null, providers: {} };
  var DOWNLOAD_PATH_RE = /^\/download\/(?:cubes\/[a-z0-9-]+\.cube|lut-archive-\d+-luts\.zip)$/;

  function track(name, meta) {
    try {
      if (typeof window.lutTrack === 'function') window.lutTrack(name, meta);
    } catch (e) { /* ignore */ }
  }

  function dialog() {
    return document.getElementById('support-dialog');
  }

  function isZh() {
    return String(document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  }

  function openSupport(source) {
    var el = dialog();
    if (!el) return;
    if (typeof el.showModal === 'function') {
      if (el.open) return;
      el.showModal();
    } else {
      el.setAttribute('open', '');
    }
    el.setAttribute('data-source', source || 'manual');
    track('support_prompt_seen', { s: source || 'manual' });
  }

  function closeSupport(tracked) {
    var el = dialog();
    if (!el) return;
    if (tracked) track('support_dismiss', { s: el.getAttribute('data-source') || 'manual' });
    if (typeof el.close === 'function') el.close();
    else el.removeAttribute('open');
  }

  function recentPrompt() {
    try {
      var last = Number(localStorage.getItem(PROMPT_KEY) || 0);
      return last > 0 && Date.now() - last < PROMPT_EVERY;
    } catch (e) {
      return false;
    }
  }

  function markPrompt() {
    try { localStorage.setItem(PROMPT_KEY, String(Date.now())); } catch (e) { /* storage blocked */ }
  }

  // Manual open (footer, inline button) always works.
  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-support-open]') : null;
    if (target) {
      e.preventDefault();
      openSupport('manual');
      return;
    }
    var close = e.target && e.target.closest ? e.target.closest('[data-support-close]') : null;
    if (close) {
      e.preventDefault();
      closeSupport(true);
      return;
    }
    var channel = e.target && e.target.closest ? e.target.closest('[data-support-channel]') : null;
    if (channel) {
      track('support_click', { c: String(channel.getAttribute('data-support-channel') || '').slice(0, 32) });
    }
  });

  // Clicking a LUT archive download starts the download as usual and shows the
  // optional support card afterwards (frequency capped).
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[data-download-pack]') : null;
    if (!link) return;
    if (!authState.loaded || !authState.user) return;
    if (recentPrompt()) return;
    markPrompt();
    // Defer so the anchor's default download action starts first.
    setTimeout(function () { openSupport('download'); }, 0);
  });

  var el = dialog();
  if (el) {
    el.addEventListener('click', function (e) {
      if (e.target === el) closeSupport(true);
    });
    el.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeSupport(true);
    });
  }

  // ---- custom-service lead form ------------------------------------------
  function statusNode(form) {
    return form.querySelector('[data-form-status]');
  }

  function setStatus(form, text, kind) {
    var node = statusNode(form);
    if (!node) return;
    node.textContent = text;
    node.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  function leadPayload(form) {
    var data = {};
    var fields = form.querySelectorAll('input, select, textarea');
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!field.name) continue;
      data[field.name] = field.value;
    }
    data.lang = isZh() ? 'zh-CN' : 'en';
    return data;
  }

  document.addEventListener('submit', function (e) {
    var form = e.target && e.target.closest ? e.target.closest('[data-lead-form]') : null;
    if (!form) return;
    e.preventDefault();

    if (form.querySelector('[name="website"]') && form.querySelector('[name="website"]').value) {
      setStatus(form, isZh() ? '已收到。' : 'Received.', 'ok');
      return;
    }
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(form, isZh() ? '正在发送…' : 'Sending…', '');

    var payload = leadPayload(form);
    fetch('/api/lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false }; }).then(function (data) {
          if (!res.ok || !data || !data.ok) throw new Error('lead failed');
          form.reset();
          setStatus(
            form,
            isZh()
              ? '已收到，会通过你留下的联系方式回复。'
              : 'Received. I will reply through the contact you left.',
            'ok'
          );
          track('lead_submit', { k: String(payload.kind || 'other').slice(0, 24) });
        });
      })
      .catch(function () {
        setStatus(
          form,
          isZh()
            ? '提交失败，请稍后再试，或到 GitHub 提 issue。'
            : 'Could not send it. Try again later, or open an issue on GitHub.',
          'err'
        );
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  });


  // ---- optional update-notification signup --------------------------------
  document.addEventListener('submit', function (e) {
    var form = e.target && e.target.closest ? e.target.closest('[data-subscribe-form]') : null;
    if (!form) return;
    e.preventDefault();

    var hp = form.querySelector('[name="website"]');
    if (hp && hp.value) {
      setStatus(form, isZh() ? '已记下。' : 'Saved.', 'ok');
      return;
    }
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var input = form.querySelector('[name="contact"]');
    var contact = input ? input.value.trim() : '';
    if (!contact) {
      if (input) input.focus();
      return;
    }
    var source = form.getAttribute('data-source') || 'unknown';
    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(form, isZh() ? '正在保存…' : 'Saving…', '');
    fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contact: contact, source: source, lang: isZh() ? 'zh-CN' : 'en' }),
      credentials: 'omit',
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false }; }).then(function (data) {
          if (!res.ok || !data || !data.ok) throw new Error('subscribe failed');
          form.reset();
          setStatus(
            form,
            isZh()
              ? '已记下，有相关更新时会通过这个联系方式通知你。'
              : 'Saved. I will use this contact only for relevant updates.',
            'ok'
          );
          track('subscribe_submit', { s: String(source).slice(0, 24) });
        });
      })
      .catch(function () {
        setStatus(
          form,
          isZh() ? '保存失败，请稍后再试。' : 'Could not save it. Try again later.',
          'err'
        );
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  });

  // ---- accounts, login redirect and download feedback ----------------------
  var toastTimer = 0;

  function showToast(html, duration) {
    var el = document.getElementById('dlToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dlToast';
      el.className = 'dl-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = html;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, duration || 7000);
  }

  function authLoginPath() {
    return isZh() ? '/login' : '/en/login';
  }

  function authDownloadPage() {
    return isZh() ? '/download' : '/en/download';
  }

  function safeNextPath(value) {
    if (typeof value !== 'string' || !value) return '';
    if (value.charAt(0) !== '/' || value.indexOf('//') === 0 || value.indexOf('\\') !== -1) return '';
    try {
      var url = new URL(value, location.origin);
      if (url.origin !== location.origin) return '';
      if (url.pathname === '/login' || url.pathname === '/en/login') return '';
      return url.pathname + url.search + url.hash;
    } catch (e) { return ''; }
  }

  function closeAccountPop() {
    var nav = document.querySelector('[data-auth-nav]');
    if (!nav) return;
    var pop = nav.querySelector('[data-auth-pop]');
    var toggle = nav.querySelector('[data-auth-toggle]');
    if (pop) pop.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function updateAuthNav() {
    var nav = document.querySelector('[data-auth-nav]');
    if (!nav) return;
    var pop = nav.querySelector('[data-auth-pop]');
    var toggle = nav.querySelector('[data-auth-toggle]');
    var loginLink = nav.querySelector('[data-auth-login]');
    if (!pop || !toggle) return;
    // Signed out: a plain Log in / sign up button. Signed in: the compact
    // account icon that opens the account popover.
    if (loginLink) loginLink.hidden = !!authState.user;
    toggle.hidden = !authState.user;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    pop.hidden = true;
    if (!authState.user) return;
    pop.textContent = '';
    var kicker = document.createElement('p');
    kicker.className = 'account-kicker';
    kicker.textContent = isZh() ? '账号' : 'ACCOUNT';
    pop.appendChild(kicker);
    if (authState.user) {
      var email = document.createElement('p');
      email.className = 'account-email';
      email.textContent = authState.user.email;
      email.title = authState.user.email;
      pop.appendChild(email);
      var note = document.createElement('p');
      note.className = 'account-note';
      note.textContent = isZh() ? '已登录，可下载全部 .cube 文件。' : 'Signed in — all .cube downloads are unlocked.';
      pop.appendChild(note);
      var actions = document.createElement('div');
      actions.className = 'account-actions';
      var out = document.createElement('button');
      out.type = 'button';
      out.className = 'account-logout';
      out.setAttribute('data-auth-logout', '');
      out.textContent = isZh() ? '退出登录' : 'Log out';
      actions.appendChild(out);
      pop.appendChild(actions);
      if (toggle) {
        toggle.setAttribute('aria-label', (isZh() ? '账号：' : 'Account: ') + authState.user.email);
      }
    } else {
      var guest = document.createElement('p');
      guest.className = 'account-email';
      guest.textContent = isZh() ? '未登录' : 'Not logged in';
      pop.appendChild(guest);
      var note2 = document.createElement('p');
      note2.className = 'account-note';
      note2.textContent = isZh() ? '登录后可下载 64 款 LUT 的 .cube 文件。' : 'Log in to download the .cube files.';
      pop.appendChild(note2);
      var actions2 = document.createElement('div');
      actions2.className = 'account-actions';
      var link = document.createElement('a');
      link.className = 'btn';
      link.href = authLoginPath();
      link.textContent = isZh() ? '登录 / 注册' : 'Log in / sign up';
      actions2.appendChild(link);
      pop.appendChild(actions2);
      if (toggle) toggle.setAttribute('aria-label', isZh() ? '登录' : 'Log in');
    }
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    pop.hidden = true;
  }

  function updateDownloadCtas() {
    var els = document.querySelectorAll('[data-download-cta]');
    for (var i = 0; i < els.length; i++) {
      var out = els[i].getAttribute('data-cta-out');
      var inn = els[i].getAttribute('data-cta-in');
      if (authState.user && inn) els[i].textContent = inn;
      else if (!authState.user && out) els[i].textContent = out;
    }
  }

  function updateOAuthUI() {
    var box = document.querySelector('[data-auth-oauth]');
    if (!box) return;
    var buttons = box.querySelectorAll('[data-oauth-provider]');
    var any = false;
    var params = new URLSearchParams(location.search);
    for (var i = 0; i < buttons.length; i++) {
      var provider = buttons[i].getAttribute('data-oauth-provider');
      var available = !!(authState.providers && authState.providers[provider]);
      buttons[i].hidden = !available;
      if (available) {
        any = true;
        var q = new URLSearchParams();
        var next = safeNextPath(params.get('next'));
        var ret = safeNextPath(params.get('return'));
        if (next) q.set('next', next);
        if (ret) q.set('return', ret);
        var qs = q.toString();
        buttons[i].href = '/api/auth/oauth/' + provider + (qs ? '?' + qs : '');
      }
    }
    box.hidden = !any;
  }

  function ensureAuth() {
    if (authState.loaded) return Promise.resolve(authState.user);
    if (!authState.pending) {
      authState.pending = fetch('/api/auth/me', { credentials: 'same-origin' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          authState.loaded = true;
          authState.user = data && data.ok && data.user ? data.user : null;
          authState.providers = data && data.ok && data.providers ? data.providers : {};
          authState.pending = null;
          updateAuthNav();
          updateOAuthUI();
          updateDownloadCtas();
          return authState.user;
        })
        .catch(function () {
          authState.loaded = true;
          authState.user = null;
          authState.pending = null;
          updateAuthNav();
          updateOAuthUI();
          updateDownloadCtas();
          return null;
        });
    }
    return authState.pending;
  }

  function initAuth() {
    ensureAuth().then(function (user) {
      updateOAuthUI();
      if (location.pathname !== '/login' && location.pathname !== '/en/login') return;
      var params = new URLSearchParams(location.search);
      if (params.get('oauth') === 'email') {
        var box = document.querySelector('[data-auth-oauth]');
        if (box) box.hidden = true;
        var tabs = document.querySelectorAll('.auth-tabs');
        for (var t = 0; t < tabs.length; t++) tabs[t].hidden = true;
        var forms = document.querySelectorAll('[data-auth-form]');
        var target = null;
        for (var fi = 0; fi < forms.length; fi++) {
          var isEmailForm = forms[fi].getAttribute('data-auth-form') === 'oauth-email';
          forms[fi].hidden = !isEmailForm;
          if (isEmailForm) target = forms[fi];
        }
        if (!params.get('token') && target) {
          setStatus(target, isZh() ? '登录会话已过期，请返回重试。' : 'This sign-in session expired — please try again.', 'err');
        } else if (target) {
          var em = target.querySelector('[name="email"]');
          if (em) em.focus();
        }
        return;
      }
      var err = params.get('error');
      if (err) {
        var form = document.querySelector('[data-auth-form="login"]');
        if (form) {
          var msg = err === 'oauth_unavailable'
            ? (isZh() ? '这个第三方登录方式还没有配置好，请先用邮箱登录。' : 'That sign-in provider is not configured yet — use email for now.')
            : (isZh() ? '第三方登录没有成功，请重试或改用邮箱登录。' : 'That sign-in did not work — try again or use email.');
          setStatus(form, msg, 'err');
        }
      }
      if (params.get('oauth') === '1') {
        if (user) finishAuth();
        return;
      }
      if (user && !params.get('error')) {
        var next = safeNextPath(params.get('next'));
        if (next && !DOWNLOAD_PATH_RE.test(next.split('?')[0])) location.replace(next);
        else location.replace(authDownloadPage());
      }
    });
  }

  function goToLogin(nextPath) {
    var ret = location.pathname === '/login' || location.pathname === '/en/login'
      ? authDownloadPage()
      : location.pathname + location.search;
    location.href = authLoginPath() + '?next=' + encodeURIComponent(nextPath) + '&return=' + encodeURIComponent(ret);
  }

  function startDownloadHref(href) {
    var a = document.createElement('a');
    a.href = href;
    a.download = '';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
  }

  function finishAuth() {
    var params = new URLSearchParams(location.search);
    var next = safeNextPath(params.get('next'));
    var ret = safeNextPath(params.get('return')) || authDownloadPage();
    if (next && DOWNLOAD_PATH_RE.test(next.split('?')[0])) {
      startDownloadHref(next);
      showToast(isZh()
        ? '登录成功，正在开始下载。如果几秒内没有看到下载提示，请回到下载页再点一次。'
        : 'Logged in — your download is starting. If nothing appears, return to the download page and try again.', 8000);
      setTimeout(function () { location.href = ret; }, 1600);
      return;
    }
    location.href = next || authDownloadPage();
  }

  function authErrorText(err) {
    var code = err && err.code ? err.code : '';
    var zh = isZh();
    if (err && err.status === 429) {
      return zh ? '操作太频繁，请稍等一会儿再试。' : 'Too many attempts — wait a few minutes and try again.';
    }
    if (code === 'exists') return zh ? '这个邮箱已经注册过了，请直接登录。' : 'That email is already registered — log in instead.';
    if (code === 'invalid' || code === 'missing') return zh ? '邮箱或密码不对，请再试一次。' : 'Email or password is incorrect.';
    if (code === 'token') return zh ? '这个第三方登录会话已过期，请返回登录页重试。' : 'This sign-in session expired — go back and try again.';
    if (code === 'email') return zh ? '请填写一个有效的邮箱地址。' : 'Enter a valid email address.';
    if (code === 'password') return zh ? '密码至少需要 8 位。' : 'Password must be at least 8 characters.';
    return zh ? '操作失败，请稍后再试。' : 'Something went wrong — try again later.';
  }

  document.addEventListener('click', function (e) {
    var toggle = e.target && e.target.closest ? e.target.closest('[data-auth-toggle]') : null;
    if (toggle) {
      e.preventDefault();
      var nav = toggle.closest('[data-auth-nav]');
      var pop = nav ? nav.querySelector('[data-auth-pop]') : null;
      if (pop) {
        var opening = pop.hidden;
        pop.hidden = !opening;
        toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
      }
      return;
    }
    if (!e.target || !e.target.closest || !e.target.closest('[data-auth-nav]')) closeAccountPop();
    var tab = e.target && e.target.closest ? e.target.closest('[data-auth-tab]') : null;
    if (tab) {
      var wrap = tab.closest('[data-auth-page]');
      if (!wrap) return;
      var mode = tab.getAttribute('data-auth-tab');
      var tabs = wrap.querySelectorAll('[data-auth-tab]');
      for (var i = 0; i < tabs.length; i++) {
        var active = tabs[i] === tab;
        tabs[i].classList.toggle('is-active', active);
        tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      var forms = wrap.querySelectorAll('[data-auth-form]');
      for (var f = 0; f < forms.length; f++) {
        forms[f].hidden = forms[f].getAttribute('data-auth-form') !== mode;
        var status = forms[f].querySelector('[data-form-status]');
        if (status) { status.textContent = ''; status.className = 'form-status'; }
      }
      return;
    }
    var logout = e.target && e.target.closest ? e.target.closest('[data-auth-logout]') : null;
    if (logout) {
      e.preventDefault();
      fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
        .then(function () {
          authState.loaded = true;
          authState.user = null;
          updateAuthNav();
          updateDownloadCtas();
          if (/^\/(?:en\/)?login$/.test(location.pathname)) location.reload();
        })
        .catch(function () {});
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAccountPop();
  });

  document.addEventListener('submit', function (e) {
    var form = e.target && e.target.closest ? e.target.closest('[data-auth-form]') : null;
    if (!form) return;
    e.preventDefault();
    var mode = form.getAttribute('data-auth-form');
    var hp = form.querySelector('[name="website"]');
    if (hp && hp.value) {
      setStatus(form, isZh() ? '已完成。' : 'Done.', 'ok');
      return;
    }
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var emailInput = form.querySelector('[name="email"]');
    var passwordInput = form.querySelector('[name="password"]');
    var oauthEmail = mode === 'oauth-email';
    var email = emailInput ? emailInput.value.trim() : '';
    var password = passwordInput ? passwordInput.value : '';
    if (!email) { if (emailInput) emailInput.focus(); return; }
    if (!oauthEmail && (password.length < 8 || password.length > 128)) {
      setStatus(form, isZh() ? '密码至少需要 8 位。' : 'Password must be at least 8 characters.', 'err');
      if (passwordInput) passwordInput.focus();
      return;
    }
    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(form, isZh() ? '正在处理…' : 'Working…', '');
    var payload = { email: email, password: password, lang: isZh() ? 'zh-CN' : 'en' };
    if (oauthEmail) {
      payload = { token: new URLSearchParams(location.search).get('token') || '', email: email };
    } else if (mode === 'register') {
      var notify = form.querySelector('[name="notify"]');
      payload.notify = !!(notify && notify.checked);
    }
    var authUrl = oauthEmail ? '/api/auth/oauth/complete' : (mode === 'register' ? '/api/auth/register' : '/api/auth/login');
    fetch(authUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'same-origin',
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false }; }).then(function (data) {
          if (!res.ok || !data || !data.ok) {
            var err = new Error('auth failed');
            err.code = data && data.error;
            err.status = res.status;
            throw err;
          }
          authState.loaded = true;
          authState.user = data.user;
          authState.pending = null;
          updateAuthNav();
          updateDownloadCtas();
          track(mode === 'register' ? 'account_register' : (oauthEmail ? 'account_oauth' : 'account_login'), {});
          setStatus(form, isZh()
            ? (mode === 'register' ? '账号已创建，正在继续…' : '登录成功，正在继续…')
            : (mode === 'register' ? 'Account created — continuing…' : 'Logged in — continuing…'), 'ok');
          finishAuth();
        });
      })
      .catch(function (err) {
        setStatus(form, authErrorText(err), 'err');
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  });

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href^="/download/"]') : null;
    if (!link) return;
    var path;
    try { path = new URL(link.href, location.href).pathname; } catch (err) { return; }
    if (!DOWNLOAD_PATH_RE.test(path)) return;
    // The download gate means most clicks end up on /login, so `download_pack`
    // (which fired when the file started) no longer sees the intent. Record the
    // click itself: click -> login page -> account -> successful download is the
    // funnel that replaced it.
    if (!authState.loaded) {
      e.preventDefault();
      track('download_click', { p: path.slice(0, 60) });
      ensureAuth().then(function (user) {
        if (user) location.href = link.href;
        else goToLogin(path);
      });
      return;
    }
    if (!authState.user) {
      e.preventDefault();
      track('download_click', { p: path.slice(0, 60) });
      goToLogin(path);
      return;
    }
    showToast(isZh()
      ? '已开始下载。如果没看到下载提示，可能是浏览器拦截或网络较慢，可以回到本页再试。'
      : 'Download started. If nothing appears, your browser may have blocked it or the network is slow — come back and try again.', 7000);
  });

  // ---- download counters and the look ranking -----------------------------
  function formatCount(n) {
    try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); }
  }

  var STATS_CACHE_KEY = 'lut.stats.v1';

  function readStatsCache() {
    try {
      var raw = localStorage.getItem(STATS_CACHE_KEY);
      if (!raw) return null;
      var saved = JSON.parse(raw);
      if (saved && saved.data && saved.data.ok) return saved.data;
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  function writeStatsCache(data) {
    try { localStorage.setItem(STATS_CACHE_KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) { /* ignore */ }
  }

  function finishRankLoading() {
    var loading = document.querySelector('[data-look-rank-loading]');
    if (loading) loading.hidden = true;
  }

  function applyStats(data) {
    if (!data || !data.ok) return;
    finishRankLoading();
    var counts = data.looks && typeof data.looks === 'object' ? data.looks : {};
    var packPeople = data.pack && Number(data.pack.people) || 0;
    var packEls = document.querySelectorAll('[data-stat-pack-count]');
    if (packPeople > 0) {
      var packLabel = formatCount(packPeople);
      for (var p = 0; p < packEls.length; p++) {
        packEls[p].textContent = packLabel;
        var box = packEls[p].closest ? packEls[p].closest('[data-pack-stat]') : null;
        if (box) {
          box.hidden = false;
          var proof = box.closest ? box.closest('.dl-proof') : null;
          var fallback = proof ? proof.querySelector('[data-pack-stat-fallback]') : null;
          if (fallback) fallback.hidden = true;
        }
      }
    }

    var lookEls = document.querySelectorAll('[data-look-count]');
    for (var i = 0; i < lookEls.length; i++) {
      var id = lookEls[i].getAttribute('data-look-count');
      var n = Number(counts[id] || 0) || 0;
      if (n > 0) {
        lookEls[i].textContent = isZh() ? formatCount(n) + ' 人下载' : formatCount(n) + (n === 1 ? ' person' : ' people');
        lookEls[i].hidden = false;
      }
    }

    var panel = document.querySelector('[data-look-rank]');
    var list = document.querySelector('[data-look-rank-list]');
    if (!panel || !list) return;
    var cards = document.querySelectorAll('.look[data-look-id]');
    var rows = [];
    for (var c = 0; c < cards.length; c++) {
      var cardId = cards[c].getAttribute('data-look-id');
      var count = Number(counts[cardId] || 0) || 0;
      if (count > 0) {
        rows.push({
          id: cardId,
          n: count,
          name: cards[c].getAttribute('data-look-name') || cardId,
          tag: cards[c].getAttribute('data-look-tag') || '',
          href: cards[c].getAttribute('data-look-href') || '',
        });
      }
    }
    rows.sort(function (a, b) {
      return b.n - a.n || a.name.localeCompare(b.name);
    });
    var empty = panel.querySelector('[data-look-rank-empty]');
    if (!rows.length) {
      if (empty) empty.hidden = false;
      list.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    list.hidden = false;
    list.textContent = '';
    rows.slice(0, 10).forEach(function (row, index) {
      var li = document.createElement('li');
      var no = document.createElement('span');
      no.className = 'rank-no';
      no.textContent = (index + 1 < 10 ? '0' : '') + (index + 1);
      var main = document.createElement('div');
      main.className = 'rank-main';
      var name;
      if (row.href) {
        name = document.createElement('a');
        name.className = 'rank-name';
        name.href = row.href;
      } else {
        name = document.createElement('span');
        name.className = 'rank-name';
      }
      name.textContent = row.name;
      main.appendChild(name);
      var tag = document.createElement('span');
      tag.className = 'rank-tag';
      tag.textContent = row.tag;
      main.appendChild(tag);
      var cnt = document.createElement('span');
      cnt.className = 'rank-count';
      cnt.textContent = isZh() ? formatCount(row.n) + ' 人下载' : formatCount(row.n) + (row.n === 1 ? ' person' : ' people');
      li.appendChild(no);
      li.appendChild(main);
      li.appendChild(cnt);
      list.appendChild(li);
    });
  }

  function loadStats() {
    if (!document.querySelector('[data-stat-pack-count], [data-look-count], [data-look-rank]')) return;
    var cached = readStatsCache();
    if (cached) applyStats(cached);
    fetch('/api/stats', { credentials: 'omit' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.ok) {
          writeStatsCache(data);
          applyStats(data);
        } else if (!cached) finishRankLoading();
      })
      .catch(function () { if (!cached) finishRankLoading(); });
  }

  initAuth();
  loadStats();
})();
