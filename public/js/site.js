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
    var link = e.target && e.target.closest ? e.target.closest('a[data-track="download_pack"]') : null;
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
})();
