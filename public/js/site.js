/**
 * Small behaviors for the generated static pages.
 *
 *  1. The support / donation dialog: opened from the footer or after a LUT
 *     archive download starts. The download is never blocked; the prompt is
 *     limited to once per 7 days per browser.
 *  2. The custom-service lead form: POSTs JSON to /api/lead (D1) instead of
 *     letting the page navigate.
 *
 * No cookies and no third-party requests. Everything else stays in beacon.js.
 */
(function () {
  'use strict';

  var PROMPT_KEY = 'lut.supportAt';
  var PROMPT_EVERY = 7 * 24 * 60 * 60 * 1000;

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

  // ---- download feedback + rapid-click guard ------------------------------
  var DL_CLICK_KEY = 'lut.dlClicks';
  var DL_WINDOW_MS = 60 * 60 * 1000;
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

  function downloadClicks() {
    try {
      var raw = localStorage.getItem(DL_CLICK_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) { return {}; }
  }

  function saveDownloadClick(map) {
    try { localStorage.setItem(DL_CLICK_KEY, JSON.stringify(map)); } catch (e) { /* ignore */ }
  }

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href^="/download/"]') : null;
    if (!link) return;
    var path;
    try { path = new URL(link.href, location.href).pathname; } catch (err) { return; }
    if (!/^\/download\/(?:cubes\/[a-z0-9-]+\.cube|lut-archive-\d+-luts\.zip)$/.test(path)) return;
    if (!link.hasAttribute('download')) return;
    var now = Date.now();
    var map = downloadClicks();
    var last = Number(map[path] || 0);
    if (last && now - last < DL_WINDOW_MS) {
      e.preventDefault();
      var mins = Math.max(1, Math.ceil((DL_WINDOW_MS - (now - last)) / 60000));
      showToast('这个文件刚刚已经成功触发过下载：同一链接每 60 分钟只能下载一次，所以这次不会开始。<b>请约 ' + mins + ' 分钟后再试</b>；如果刚才没下载成功，可能是网络、浏览器拦截或下载被取消，连续点击不会更快。', 9000);
      return;
    }
    map[path] = now;
    saveDownloadClick(map);
    showToast('已开始下载。如果几秒内没有看到下载/保存提示，可能是浏览器拦截或网络较慢：<b>请等待约 60 分钟后再试</b>，不要连续点击。', 7000);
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
    var packClicks = data.pack && Number(data.pack.clicks) || 0;
    var packEls = document.querySelectorAll('[data-stat-pack-count]');
    if (packClicks > 0) {
      var rounded = packClicks >= 100 ? Math.floor(packClicks / 100) * 100 : packClicks;
      var packLabel = formatCount(rounded) + (packClicks >= 100 ? '+' : '');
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
        lookEls[i].textContent = isZh() ? '已下载 ' + formatCount(n) + ' 次' : formatCount(n) + (n === 1 ? ' download' : ' downloads');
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
      cnt.textContent = isZh() ? '已下载 ' + formatCount(row.n) + ' 次' : formatCount(row.n) + (row.n === 1 ? ' download' : ' downloads');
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

  loadStats();
})();
