/**
 * Shared shell for every crawlable page on lut.openanthropic.com.
 *
 * The app itself lives at `/` and is a canvas: search engines and answer
 * engines have nothing to read there. These pages are the readable surface —
 * plain static HTML, no client JS required, one shared head so titles,
 * canonicals, hreflang, Open Graph and JSON-LD cannot drift between pages.
 *
 * Copy is bilingual: Chinese canonical at `/path`, English at `/en/path`.
 * Each page module supplies both languages; this module only knows how to
 * render them and how to point them at each other.
 */
import { supportChannels, SUPPORT_FALLBACK } from './site/support.mjs';

export const SITE = {
  origin: 'https://lut.openanthropic.com',
  name: 'LUT ARCHIVE',
  repo: 'https://github.com/shisongsong/lut-studio',
  tagline: {
    zh: '浏览器里的 RAW 暗房',
    en: 'A RAW darkroom that runs in your browser',
  },
};

export const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** JSON-LD must not be able to close its own <script> element. */
export function jsonLdScript(content) {
  const body = JSON.stringify(content, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `<script type="application/ld+json">\n${body}\n</script>`;
}

/** zh paths live at the root, English mirrors under /en. `slug` is bare. */
export function pagePath(lang, slug) {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  const isHub = clean === 'guides' || clean === 'alternatives' || clean === 'raw';
  const suffix = isHub ? '/' : '';
  return lang === 'zh' ? `/${clean}${suffix}` : `/en/${clean}${suffix}`;
}

export const absolute = (path) => `${SITE.origin}${path}`;

const NAV = {
  zh: [
    ['/download', '下载 LUT'],
    ['/looks', 'LUT 目录'],
    ['/guides/', '指南'],
    ['/services', '定制服务'],
    ['/faq', '常见问题'],
  ],
  en: [
    ['/en/download', 'Download'],
    ['/en/looks', 'Look catalogue'],
    ['/en/guides/', 'Guides'],
    ['/en/services', 'Services'],
    ['/en/faq', 'FAQ'],
  ],
};

const FOOT = {
  zh: [
    ['/alternatives/lightroom-web', '对比 Lightroom'],
    ['/about', '关于与隐私'],
    ['/privacy', '隐私政策'],
    ['/get-luts', 'LUT 来源'],
    ['/llms.txt', 'llms.txt'],
  ],
  en: [
    ['/en/alternatives/lightroom-web', 'vs Lightroom'],
    ['/en/about', 'About & privacy'],
    ['/en/privacy', 'Privacy'],
    ['/en/get-luts', 'LUT sources'],
    ['/llms.txt', 'llms.txt'],
  ],
};

const CSS = `
:root{
  --bg:#0a0a0b; --ink:#f2f1ec; --muted:rgba(242,241,236,.58); --faint:rgba(242,241,236,.34);
  --line:rgba(242,241,236,.14); --accent:#d9c7a3;
  --sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",system-ui,sans-serif;
  --mono:ui-monospace,"SF Mono","JetBrains Mono",Menlo,monospace;
}
*{box-sizing:border-box}
html{background:var(--bg);color-scheme:dark}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased;line-height:1.7}
img{max-width:100%;height:auto;display:block;border:1px solid var(--line)}
a{color:var(--ink);text-decoration:none;border-bottom:1px solid rgba(242,241,236,.28)}
a:hover{border-color:var(--accent);color:var(--accent)}
.wrap{max-width:860px;margin:0 auto;padding:0 24px}
.wide{max-width:1180px}
header.site{position:sticky;top:0;z-index:10;background:rgba(10,10,11,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
header.site .bar{max-width:1180px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 24px}
.brand{display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:10px;letter-spacing:.18em;border:0;color:var(--ink)}
.brand .dot{width:6px;height:6px;border-radius:50%;background:var(--accent)}
.brand:hover{color:var(--ink)}
nav.site{display:flex;align-items:center;gap:18px;font-family:var(--mono);font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
nav.site a{border:0;color:rgba(242,241,236,.78);text-decoration:none}
nav.site a:hover{color:var(--accent)}
.lang{font-family:var(--mono);font-size:9px;letter-spacing:.1em;border:1px solid var(--line);padding:5px 9px;color:var(--ink)}
.lang:hover{border-color:var(--accent);color:var(--accent)}
main{display:block;padding:64px 0 40px}
.crumbs{font-family:var(--mono);font-size:8.5px;letter-spacing:.12em;color:var(--faint);text-transform:uppercase;margin:0 0 34px}
.crumbs a{border:0;color:var(--faint)}
.crumbs a:hover{color:var(--ink)}
.crumbs span{margin:0 7px}
.kicker{font-family:var(--mono);font-size:9px;letter-spacing:.18em;color:var(--accent);text-transform:uppercase;margin:0 0 14px}
h1{font-size:clamp(30px,4.4vw,48px);font-weight:300;letter-spacing:-.02em;line-height:1.07;margin:0 0 20px;max-width:22ch}
h2{font-size:clamp(20px,2.4vw,26px);font-weight:400;letter-spacing:-.01em;line-height:1.25;margin:52px 0 14px}
h3{font-size:16px;font-weight:500;margin:28px 0 8px}
p{margin:0 0 16px;color:rgba(242,241,236,.82);font-size:16px}
.lede{font-size:18px;line-height:1.65;color:var(--muted);max-width:64ch;margin:0 0 26px}
ul,ol{margin:0 0 18px;padding-left:22px}
li{margin:0 0 8px;color:rgba(242,241,236,.82)}
li strong,p strong{color:var(--ink);font-weight:500}
code{font-family:var(--mono);font-size:.86em;background:rgba(242,241,236,.07);border:1px solid var(--line);padding:1px 5px}
pre{background:rgba(242,241,236,.05);border:1px solid var(--line);padding:16px;overflow-x:auto}
pre code{background:0;border:0;padding:0;font-size:12px;line-height:1.6}
blockquote{margin:26px 0;padding:2px 0 2px 20px;border-left:2px solid var(--accent);color:var(--muted)}
hr{border:0;border-top:1px solid var(--line);margin:44px 0}
table{width:100%;border-collapse:collapse;margin:22px 0;font-size:14px}
th,td{text-align:left;padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-family:var(--mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:400}
td{color:rgba(242,241,236,.82)}
.figure{margin:30px 0}
.figure figcaption{font-family:var(--mono);font-size:9px;letter-spacing:.08em;color:var(--faint);padding-top:9px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);margin:26px 0}
.facts div{background:var(--bg);padding:16px}
.facts dt{font-family:var(--mono);font-size:8.5px;letter-spacing:.14em;color:var(--faint);text-transform:uppercase;margin:0 0 6px}
.facts dd{margin:0;font-size:15px;color:var(--ink)}
.cta{margin:56px 0 0;padding:30px;border:1px solid var(--line);background:
  radial-gradient(120% 160% at 0% 0%,rgba(217,199,163,.10),transparent 60%)}
.cta h2{margin:0 0 8px;font-size:20px}
.cta p{color:var(--muted);font-size:14px;margin:0 0 18px}
.btn{display:inline-block;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;background:var(--accent);color:#141414;border:1px solid var(--accent);padding:11px 18px;transition:.15s}
.btn:hover{background:#e7d7b6;border-color:#e7d7b6;color:#141414}
.btn.ghost{background:0;color:var(--ink);border-color:rgba(242,241,236,.4)}
.btn.ghost:hover{border-color:var(--accent);color:var(--accent);background:0}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin:26px 0 0;padding:0;list-style:none}
.card{border:1px solid var(--line);padding:20px;transition:border-color .15s,background .15s;display:block;border-bottom:1px solid var(--line)}
a.card:hover{border-color:rgba(217,199,163,.55);background:rgba(242,241,236,.03)}
.card h3{margin:0 0 8px;font-size:17px;color:var(--ink)}
.card p{margin:0;font-size:13px;color:var(--muted);line-height:1.6}
.card .tag{display:block;font-family:var(--mono);font-size:8px;letter-spacing:.16em;color:var(--accent);text-transform:uppercase;margin:0 0 10px}
footer.site{border-top:1px solid var(--line);margin-top:72px;padding:30px 0 60px}
footer.site .bar{max-width:1180px;margin:0 auto;padding:0 24px;display:flex;flex-wrap:wrap;gap:14px 22px;align-items:center;justify-content:space-between;font-family:var(--mono);font-size:9px;letter-spacing:.08em;color:var(--faint)}
footer.site a{border:0;color:var(--faint)}
footer.site a:hover{color:var(--ink)}
footer.site .links{display:flex;flex-wrap:wrap;gap:16px}
.lookgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:30px 0;padding:0;list-style:none}
.look{border:1px solid var(--line);padding:14px 16px}
.look b{display:block;font-weight:400;font-size:14px;color:var(--ink)}
.look span{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.1em;color:var(--faint);margin-top:5px;text-transform:uppercase}
.toc{border:1px solid var(--line);padding:18px 22px;margin:28px 0}
.toc p{margin:0 0 10px;font-family:var(--mono);font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
.toc ol{margin:0;padding-left:18px}
.toc li{margin:0 0 6px;font-size:14px}
.faq{margin:26px 0 0}
.faq details{border-bottom:1px solid var(--line);padding:18px 0}
.faq summary{cursor:pointer;font-size:16px;color:var(--ink);list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary::before{content:"+";font-family:var(--mono);color:var(--accent);margin-right:10px}
.faq details[open] summary::before{content:"−"}
.faq .a{padding:12px 0 2px 22px;font-size:15px;color:rgba(242,241,236,.78)}
.faq .a p{margin:0 0 10px}
.linkbtn{background:0;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.linkbtn:hover{color:var(--ink)}
.support-dialog{width:min(600px,calc(100vw - 32px));max-height:min(86vh,760px);overflow:auto;border:1px solid var(--line);background:#111112;color:var(--ink);padding:0;box-shadow:0 24px 80px rgba(0,0,0,.6)}
.support-dialog::backdrop{background:rgba(0,0,0,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.support-box{position:relative;padding:28px}
.support-box h2{margin:0 0 10px;font-size:22px}
.support-box>p{font-size:14px;color:var(--muted);margin:0 0 16px}
.support-close{position:absolute;top:10px;right:12px;background:0;border:0;color:var(--faint);font:inherit;font-size:20px;line-height:1;cursor:pointer;padding:4px 6px}
.support-close:hover{color:var(--ink)}
.support-groups{display:grid;gap:18px;margin:18px 0}
.support-group h3{font-family:var(--mono);font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--faint);margin:0 0 8px;font-weight:400}
.support-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px}
.support-link{display:block;border:1px solid var(--line);padding:12px;color:var(--ink);border-bottom:1px solid var(--line)}
a.support-link:hover{border-color:var(--accent);color:var(--ink);background:rgba(242,241,236,.03)}
.support-link b{display:block;font-weight:400;font-size:14px}
.support-link span{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.08em;color:var(--faint);margin-top:4px}
.support-link img{display:block;max-width:100%;max-height:300px;width:auto;height:auto;margin:0 auto 8px;background:#fff;border:0}
.support-link.with-image{display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px}
.support-note{font-size:13px;color:var(--faint);margin:0 0 14px}
.support-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:18px}
.lead-form{display:grid;gap:14px;margin:26px 0 0;padding:22px;border:1px solid var(--line);background:rgba(242,241,236,.02)}
.field{display:grid;gap:6px}
.field label{font-family:var(--mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.field input,.field select,.field textarea{width:100%;background:rgba(242,241,236,.04);color:var(--ink);border:1px solid var(--line);padding:10px 12px;font:inherit;font-size:15px;border-radius:0}
.field input:focus,.field select:focus,.field textarea:focus{outline:2px solid rgba(217,199,163,.45);outline-offset:1px;border-color:var(--accent)}
.field textarea{min-height:140px;resize:vertical}
.field .hint{font-size:12px;color:var(--faint);margin:0}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.form-status{margin:0;font-size:14px;color:var(--muted);min-height:1.4em}
.form-status.ok{color:#b8d8a8}
.form-status.err{color:#e2a0a0}
.btn[disabled]{opacity:.55;cursor:wait}
.cta-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.subscribe-form{margin:18px 0 0;padding-top:16px;border-top:1px solid var(--line)}
.subscribe-form label{display:block;font-family:var(--mono);font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
.subscribe-row{display:flex;flex-wrap:wrap;gap:8px}
.subscribe-row input{flex:1;min-width:180px;background:rgba(242,241,236,.04);color:var(--ink);border:1px solid var(--line);padding:9px 11px;font:inherit;font-size:14px;border-radius:0}
.subscribe-row input:focus{outline:2px solid rgba(217,199,163,.45);outline-offset:1px;border-color:var(--accent)}
.subscribe-form .form-status{margin:8px 0 0}
.subscribe-inline{margin:4px 0 20px;padding:14px 16px;border:1px solid var(--line);background:rgba(242,241,236,.02)}
.auth-wrap{max-width:460px;margin:10px 0 28px;padding:22px;border:1px solid var(--line);background:rgba(242,241,236,.02)}
.auth-tabs{display:flex;gap:0;margin:0 0 20px;border-bottom:1px solid var(--line)}
.auth-tab{background:0;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:8px 14px 10px;font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);cursor:pointer}
.auth-tab:hover{color:var(--ink)}
.auth-tab.is-active{color:var(--accent);border-bottom-color:var(--accent)}
.auth-form{display:grid;gap:14px}
.auth-form[hidden]{display:none}
.auth-check{display:flex;gap:9px;align-items:flex-start;font-size:13px;color:var(--muted);line-height:1.55}
.auth-check input{margin-top:3px;accent-color:var(--accent)}
.auth-wrap .hint{font-size:12.5px;color:var(--faint);margin:16px 0 0;line-height:1.65}
.auth-oauth{margin:20px 0 0;padding-top:18px;border-top:1px solid var(--line)}
.auth-oauth[hidden],.auth-oauth-buttons [hidden],.auth-tabs[hidden]{display:none}
.auth-divider{font-family:var(--mono);font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint);margin:0 0 12px}
.auth-oauth-buttons{display:flex;flex-wrap:wrap;gap:8px}
.auth-oauth-buttons .btn{flex:1 1 92px;text-align:center;padding:10px 10px;white-space:nowrap}
.maintenance-bar{background:#1c1810;border-bottom:1px solid rgba(217,199,163,.38);color:var(--ink);padding:9px 16px;text-align:center;font-size:13px;line-height:1.55}
.maintenance-bar b{color:var(--accent);font-weight:500}
.maintenance-bar span{display:block;margin:0 auto;max-width:1100px}
@media(max-width:640px){.maintenance-bar{font-size:12px;padding:8px 12px;text-align:left}}
.head-actions{display:flex;align-items:center;gap:10px;position:relative}
.account-menu{position:relative;display:flex;align-items:center}
.account-btn{width:29px;height:29px;display:grid;place-items:center;padding:0;border:1px solid var(--line);background:0;color:var(--ink);cursor:pointer;transition:border-color .15s,color .15s}
.account-btn:hover,.account-btn[aria-expanded="true"]{border-color:var(--accent);color:var(--accent)}
.account-btn[hidden],.account-login[hidden]{display:none}
.account-login{font-family:var(--mono);font-size:9px;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--line);padding:6px 9px;color:var(--ink);white-space:nowrap}
.account-login:hover{border-color:var(--accent);color:var(--accent)}
.account-btn svg{width:14px;height:14px;display:block}
.account-pop{position:absolute;right:0;top:calc(100% + 9px);width:min(270px,calc(100vw - 32px));padding:16px;border:1px solid rgba(242,241,236,.22);background:#111112;color:var(--ink);box-shadow:0 18px 50px rgba(0,0,0,.55);z-index:30;text-align:left}
.account-pop[hidden]{display:none}
.account-pop .account-kicker{font-family:var(--mono);font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:var(--faint);margin:0 0 8px}
.account-pop .account-email{font-size:13px;line-height:1.5;color:var(--ink);word-break:break-all;margin:0 0 14px}
.account-pop .account-note{font-size:12px;line-height:1.55;color:var(--muted);margin:0 0 14px}
.account-pop .account-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.account-pop .account-actions .btn{padding:8px 13px;font-size:9px}
.account-pop .account-logout{background:0;border:1px solid rgba(242,241,236,.35);color:var(--ink);font-family:var(--mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;padding:8px 13px;cursor:pointer}
.account-pop .account-logout:hover{border-color:var(--accent);color:var(--accent)}

/* Inline links in article prose must read as links at a glance, not as body text. */
article p a:not(.btn):not(.card):not(.look-dl):not(.rank-name):not(.support-link),
article li a:not(.btn):not(.card):not(.look-dl):not(.rank-name):not(.support-link),
article td a:not(.btn),article th a:not(.btn),
.lede a:not(.btn) {
  color:var(--accent);
  text-decoration:underline;
  text-decoration-color:rgba(217,199,163,.58);
  text-decoration-thickness:1px;
  text-underline-offset:3px;
  border-bottom:0;
  font-weight:500;
}
article p a:not(.btn):not(.card):not(.look-dl):not(.rank-name):not(.support-link):hover,
article li a:not(.btn):not(.card):not(.look-dl):not(.rank-name):not(.support-link):hover,
article td a:not(.btn):hover,article th a:not(.btn):hover,
.lede a:not(.btn):hover {
  color:#f4e8d0;
  text-decoration-color:currentColor;
}


.service-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px 20px;margin:18px 0;padding:16px 18px;border:1px solid rgba(217,199,163,.34);background:linear-gradient(120% 160% at 0% 0%,rgba(217,199,163,.11),rgba(217,199,163,.03) 60%)}
.service-strip-copy b{display:block;font-size:15px;font-weight:500;color:var(--ink);margin:0 0 3px}
.service-strip-copy p{font-size:12.5px;color:var(--muted);margin:0}
.dl-service-line{margin:-4px 0 24px;font-size:13px;color:var(--muted)}
.dl-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 22px;margin:28px 0 8px;padding:18px 20px;border:1px solid rgba(217,199,163,.32);background:linear-gradient(120% 160% at 0% 0%,rgba(217,199,163,.1),rgba(217,199,163,.03) 60%)}
.dl-box-copy{display:flex;flex-direction:column;gap:3px;min-width:0}
.dl-box-kicker{font-family:var(--mono);font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.dl-box-copy b{font-family:var(--mono);font-size:13px;font-weight:500;color:var(--ink);overflow-wrap:anywhere}
.dl-box-meta{font-family:var(--mono);font-size:9px;letter-spacing:.05em;color:var(--faint);text-transform:none}
.dl-box-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.dl-box .dl-count{margin-left:8px}
.dl-proof{display:inline-flex;align-items:center;gap:9px;margin:4px 0 18px;padding:8px 12px;border:1px solid rgba(217,199,163,.34);background:rgba(217,199,163,.08);font-family:var(--mono);font-size:10px;letter-spacing:.06em;color:var(--ink);text-transform:none}
.dl-proof b{color:var(--accent);font-weight:500;font-size:12px}
.dl-proof-dot{width:5px;height:5px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px rgba(217,199,163,.14)}
.dl-count{display:inline-block;margin:0 0 0 8px;padding:3px 8px;border:1px solid rgba(217,199,163,.4);background:rgba(217,199,163,.08);font-family:var(--mono);font-size:9px;letter-spacing:.06em;color:var(--accent);text-transform:none;vertical-align:1px}
.look .look-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:9px;border-top:1px solid var(--line);text-transform:none;letter-spacing:.04em}
.look .look-dl{display:inline-flex;align-items:center;font-family:var(--mono);font-size:8.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);border:1px solid rgba(217,199,163,.42);padding:5px 9px;text-decoration:none;background:rgba(217,199,163,.06);transition:.15s}
.look .look-dl:hover{background:rgba(217,199,163,.16);border-color:var(--accent);color:#f4e8d0}
.look .look-count{display:inline-block;margin:0;padding:0;font-family:var(--mono);font-size:8.5px;letter-spacing:.06em;color:var(--accent);text-transform:none}
.rank-panel{margin:34px 0 8px;border:1px solid var(--line);padding:22px 24px 12px;background:radial-gradient(120% 160% at 100% 0%,rgba(217,199,163,.07),transparent 55%)}
.rank-panel h2{margin:0 0 6px;font-size:20px}
.rank-panel .rank-note{font-size:12px;color:var(--faint);margin:0 0 14px}
.rank-empty{margin:0;padding:18px 0 8px;border-top:1px solid var(--line);font-size:13px;color:var(--muted)}
.rank-list{list-style:none;margin:0;padding:0}
.rank-list li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line);margin:0}
.rank-no{font-family:var(--mono);font-size:9px;color:var(--accent);width:22px;flex:none}
.rank-main{flex:1;min-width:0}
.rank-name{display:block;font-size:14px;color:var(--ink);border:0}
a.rank-name:hover{color:var(--accent)}
.rank-tag{display:block;font-size:11px;color:var(--faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rank-count{font-family:var(--mono);font-size:9px;letter-spacing:.08em;color:var(--muted);white-space:nowrap}
@media(max-width:720px){
  header.site .bar{flex-wrap:wrap;gap:10px;padding:12px 18px}
  nav.site{display:flex;order:3;width:100%;overflow-x:auto;gap:16px;padding:2px 0 4px;-webkit-overflow-scrolling:touch;scrollbar-width:none;font-size:9.5px}
  nav.site::-webkit-scrollbar{display:none}
  nav.site a{white-space:nowrap;padding:4px 0}
  main{padding:40px 0 24px}
  .wrap,.wide{padding:0 18px}
  .facts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
}
`;

function navHtml(lang, altHref) {
  const links = NAV[lang].map(([href, label]) => `<a href="${href}">${label}</a>`).join('');
  const langLabel = lang === 'zh' ? 'EN' : '中文';
  return `<header class="site"><div class="bar">
  <a class="brand" href="/"><span class="dot"></span>${SITE.name}</a>
  <nav class="site" aria-label="Primary">${links}<a href="${SITE.repo}" rel="noopener">GitHub</a></nav>
  <div class="head-actions">
    <div class="account-menu" data-auth-nav>
      <a class="account-login" data-auth-login href="${lang === 'zh' ? '/login' : '/en/login'}">${lang === 'zh' ? '登录 / 注册' : 'Log in / sign up'}</a>
      <button type="button" class="account-btn" data-auth-toggle aria-haspopup="true" aria-expanded="false" aria-label="${lang === 'zh' ? '账号' : 'Account'}" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.4"></circle><path d="M5 20c.7-3.6 3.4-5.5 7-5.5s6.3 1.9 7 5.5"></path></svg>
      </button>
      <div class="account-pop" data-auth-pop hidden></div>
    </div>
    <a class="lang" href="${altHref}" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}">${langLabel}</a>
  </div>
</div></header>`;
}

function footerHtml(lang) {
  const links = FOOT[lang]
    .map(([href, label]) => `<a href="${href}">${label}</a>`)
    .join('');
  return `<footer class="site"><div class="bar">
  <span>© ${new Date().getFullYear()} ${SITE.name}</span>
  <div class="links">${links}<button type="button" class="linkbtn" data-support-open>${lang === 'zh' ? '支持作者' : 'Support'}</button><a href="${SITE.repo}" rel="noopener">GitHub</a></div>
</div></footer>`;
}

export function breadcrumbLd(lang, trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export const orgLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.origin,
  logo: absolute('/favicon.svg'),
  sameAs: [SITE.repo],
});

export const webAppLd = (lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE.name,
  url: absolute(lang === 'zh' ? '/' : '/?lang=en'),
  applicationCategory: 'PhotoApplication',
  applicationSubCategory: lang === 'zh' ? 'RAW 显影与 LUT 调色' : 'RAW development and LUT grading',
  operatingSystem: 'Any (WebGL2 browser: Chrome, Edge, Safari, Firefox)',
  browserRequirements: 'Requires WebGL2',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  inLanguage: ['zh-CN', 'en'],
  description:
    lang === 'zh'
      ? '在浏览器里打开 RAW、按暗房方式显影、套用 64 款 LUT 并导出全分辨率 JPEG。照片不上传，不需要账号。'
      : 'Open RAW files in the browser, develop them with a darkroom panel, stack 64 LUT looks and export full-resolution JPEGs. Photos never leave the device; no account needed.',
  screenshot: absolute('/photos/home-desktop.jpg'),
  featureList:
    lang === 'zh'
      ? ['浏览器内 RAW 解码（NEF/CR2/CR3/ARW/DNG/RAF 等）', '16 位场景线性管线', 'darktable sigmoid 显示变换', '64 款 LUT 与双 LUT 叠加', '.cube 导入与导出', '全分辨率 JPEG 导出', '本地处理，不上传']
      : ['In-browser RAW decoding (NEF/CR2/CR3/ARW/DNG/RAF and more)', '16-bit scene-linear pipeline', 'darktable sigmoid display transform', '64 bundled LUT looks and dual-LUT stacking', '.cube import and export', 'Full-resolution JPEG export', 'Local processing, no upload'],
});

/** FAQPage from a [[question, answerHtml], ...] list. */
export const faqLd = (faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: stripTags(a) },
  })),
});

export const articleLd = ({ lang, title, description, path, image, updated, hub }) => ({
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: title,
  description,
  inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
  mainEntityOfPage: absolute(path),
  url: absolute(path),
  image: image ? absolute(image) : undefined,
  datePublished: updated,
  dateModified: updated,
  author: { '@type': 'Organization', name: SITE.name, url: SITE.origin },
  publisher: { '@type': 'Organization', name: SITE.name, url: SITE.origin },
  articleSection: hub,
});

export const howToLd = ({ lang, name, description, steps, image, totalTime }) => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name,
  description,
  image: image ? absolute(image) : undefined,
  totalTime,
  inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
  step: steps.map(([title, text], index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: title,
    text,
  })),
});

export const stripTags = (html) =>
  String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Render one page. `page` is the module for a page family: it carries the
 * per-language copy, JSON-LD extras and the relation to its hub. The shell
 * adds head metadata, breadcrumbs, the article header, the CTA and the footer.
 */
function supportDialogHtml(lang) {
  const channels = supportChannels();
  const groups = ['cn', 'intl']
    .map((region) => ({ region, items: channels.filter((channel) => channel.region === region) }))
    .filter((group) => group.items.length);
  const regionLabel = (region) =>
    region === 'cn'
      ? lang === 'zh' ? '国内' : 'China'
      : lang === 'zh' ? '海外 / 国际' : 'International';
  const channelsHtml = groups
    .map((group) => {
      const links = group.items
        .map((channel) => {
          const inner = `${
            channel.image
              ? `<img src="${esc(channel.image)}" alt="${esc((lang === 'en' && channel.labelEn) || channel.label)}" loading="lazy">`
              : ''
          }<b>${esc((lang === 'en' && channel.labelEn) || channel.label)}</b><span>${esc(channel.note?.[lang] || channel.note?.zh || '')}</span>`;
          if (!channel.href) return `<div class="support-link${channel.image ? ' with-image' : ''}" data-support-channel="${esc(channel.id)}">${inner}</div>`;
          const external = /^https?:/i.test(channel.href);
          return `<a class="support-link" href="${esc(channel.href)}" data-support-channel="${esc(channel.id)}"${
            external ? ' target="_blank" rel="noopener"' : ''
          }>${inner}</a>`;
        })
        .join('');
      return `<div class="support-group"><h3>${regionLabel(group.region)}</h3><div class="support-links">${links}</div></div>`;
    })
    .join('');
  const note = channels.length
    ? lang === 'zh'
      ? '完整 64 款 .cube 包目前限时免费下载。支持作者完全自愿，不影响任何功能。'
      : 'The complete 64-look .cube pack is free for a limited time. Supporting is optional and changes nothing about access.'
    : lang === 'zh'
      ? '在线收款渠道正在开通中。想先支持的话，可以到 GitHub 关注项目，或了解定制 LUT / 商业调色服务。'
      : 'Online payment channels are being set up. For now you can follow the project on GitHub or look at custom LUT / grading services.';
  const servicesHref = lang === 'zh' ? SUPPORT_FALLBACK.services.zh : SUPPORT_FALLBACK.services.en;
  return `<dialog class="support-dialog" id="support-dialog" aria-labelledby="support-title">
  <div class="support-box">
    <button type="button" class="support-close" data-support-close aria-label="${lang === 'zh' ? '关闭' : 'Close'}">×</button>
    <p class="kicker">${lang === 'zh' ? '支持' : 'SUPPORT'}</p>
    <h2 id="support-title">${lang === 'zh' ? '喜欢这个项目？' : 'Enjoying the project?'}</h2>
    <p>${note}</p>
    ${channelsHtml}
    <form class="subscribe-form" data-subscribe-form data-source="support">
      <label for="support-subscribe">${lang === 'zh' ? '想收到新 look 或定制服务通知？留个邮箱或微信（可选）' : 'Want updates on new looks or custom services? Leave an email or WeChat (optional)'}</label>
      <div class="subscribe-row"><input id="support-subscribe" name="contact" type="text" maxlength="160" placeholder="${lang === 'zh' ? 'name@example.com / 微信号' : 'name@example.com / WeChat ID'}" autocomplete="email"><button class="btn ghost" type="submit">${lang === 'zh' ? '关注更新' : 'Notify me'}</button></div>
      <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <p class="form-status" data-form-status role="status" aria-live="polite"></p>
    </form>
    <div class="support-actions">
      <a class="btn ghost" href="${SUPPORT_FALLBACK.github}" target="_blank" rel="noopener" data-support-channel="github-follow">${lang === 'zh' ? 'GitHub 关注项目' : 'Follow on GitHub'}</a>
      <a class="btn ghost" href="${servicesHref}" data-track="service_click">${lang === 'zh' ? '定制 LUT / 调色服务' : 'Custom LUT / grading'}</a>
    </div>
  </div>
</dialog>`;
}

export function renderPage(page, lang, { trail, children, prevNext } = {}) {
  const copy = page[lang];
  const path = pagePath(lang, page.slug);
  const isHub = page.kind === 'hub';
  const title = copy.title;
  const description = copy.description;
  const canonical = absolute(path);
  const altPath = pagePath(lang === 'zh' ? 'en' : 'zh', page.slug);
  const altUrl = absolute(altPath);

  const ld = [];
  ld.push(breadcrumbLd(lang, trail));
  if (page.jsonLd) ld.push(...page.jsonLd(lang, path));
  if (copy.faq?.length) ld.push(faqLd(copy.faq));

  const headJsonLd = ld.map(jsonLdScript).join('\n');
  const hreflang = [
    `<link rel="alternate" hreflang="zh-CN" href="${absolute(pagePath('zh', page.slug))}">`,
    `<link rel="alternate" hreflang="en" href="${absolute(pagePath('en', page.slug))}">`,
    `<link rel="alternate" hreflang="x-default" href="${absolute(pagePath('en', page.slug))}">`,
  ].join('\n');

  const metaLine = [
    page.updated ? `<span>${lang === 'zh' ? '更新' : 'Updated'} ${page.updated}</span>` : '',
    page.readMinutes ? `<span>${page.readMinutes} ${lang === 'zh' ? '分钟' : 'min read'}</span>` : '',
  ]
    .filter(Boolean)
    .join('');

  const breadcrumbs = trail
    .slice(0, -1)
    .map((item) => `<a href="${item.path}">${item.name}</a><span>/</span>`)
    .join('') + trail[trail.length - 1].name;

  const header = `<div class="wrap">
  <p class="crumbs">${breadcrumbs}</p>${
    copy.kicker ? `<p class="kicker">${copy.kicker}</p>` : ''
  }
  <h1>${copy.h1 || copy.title}</h1>
  ${copy.lede ? `<p class="lede">${copy.lede}</p>` : ''}
  ${metaLine ? `<p class="crumbs">${metaLine}</p>` : ''}
</div>`;

  const article = `<article class="wrap">
${header}
${copy.body}
${prevNext || ''}
<div class="cta">
  <h2>${lang === 'zh' ? '在浏览器里试一次' : 'Try it in the browser'}</h2>
  <p>${
    lang === 'zh'
      ? '打开 RAW、调色、套 LUT、导出 JPEG —— 全程在本机完成，不上传，也不需要账号。'
      : 'Open a RAW, grade it, stack a look, export a JPEG — all on your machine, with no upload and no account.'
  }</p>
  <div class="cta-actions">
    <a class="btn" href="/">${lang === 'zh' ? '打开编辑器' : 'Open the editor'}</a>${
      ['privacy', 'about', 'services'].includes(page.slug)
        ? ''
        : `
    <a class="btn ghost" href="/services" data-track="service_click">${lang === 'zh' ? '定制 LUT / 商业调色' : 'Custom LUT / grading'}</a>`
    }
  </div>
</div>
</article>`;

  const hubChildren = isHub && children?.length
    ? `<ul class="cards">${children
        .map(
          (child) => `<li><a class="card" href="${pagePath(lang, child.slug)}">
  <span class="tag">${child[lang].kicker || (lang === 'zh' ? '指南' : 'Guide')}</span>
  <h3>${child[lang].h1 || child[lang].title}</h3>
  <p>${child[lang].lede || child[lang].description}</p>
</a></li>`
        )
        .join('')}</ul>`
    : '';

  const mainContent = isHub
    ? `${header}<div class="wrap">${copy.body}${hubChildren}</div>`
    : page.kind === 'auth'
      ? `<div class="wrap">${header}<div class="wrap" style="padding:0">${copy.body}</div></div>`
      : article;

  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a0a0b">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${hreflang}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
${page.robots ? `<meta name="robots" content="${page.robots}">` : ''}
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${absolute(page.image || '/og.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}">
<meta property="og:locale:alternate" content="${lang === 'zh' ? 'en_US' : 'zh_CN'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${absolute(page.image || '/og.png')}">
${headJsonLd}
<style>${CSS}.dl-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:max(22px,env(safe-area-inset-bottom));z-index:9999;max-width:min(92vw,560px);padding:12px 16px;border:1px solid rgba(242,241,236,.28);background:#141416;color:var(--ink);font-size:13px;line-height:1.65;box-shadow:0 12px 40px rgba(0,0,0,.55)}.dl-toast b{color:var(--accent);font-weight:500}
</style>
<script src="/js/beacon.js" defer></script>
<script src="/js/site.js" defer></script>
</head>
<body>
<div class="maintenance-bar" role="status"><span>${
  lang === 'zh'
    ? '<b>网站升级维护中：</b>登录、注册、下载等功能暂时不可用，预计北京时间 <b>2026 年 12 月 21 日 08:00</b> 恢复。'
    : '<b>Maintenance in progress:</b> login, signup and downloads are temporarily unavailable. Expected back by <b>08:00 Beijing time (00:00 UTC), 21 Dec 2026</b>.'
}</span></div>
${navHtml(lang, altUrl)}
${mainContent}
${footerHtml(lang)}
${supportDialogHtml(lang)}
</body>
</html>
`;
}
