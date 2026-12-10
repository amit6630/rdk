/* Heat System cookie consent.
   Google Analytics loads only after the visitor allows statistics cookies.
   The choice is kept in localStorage ("hs-consent") with the date it was given,
   and can be changed any time from the "הגדרות עוגיות" link in the footer. */
(function () {
  var KEY = 'hs-consent';
  var VERSION = 1;
  var GA_ID = 'G-BNVZGT0VKE';
  var gaLoaded = false;
  var box = null;

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      return c && c.v === VERSION ? c : null;
    } catch (e) { return null; }
  }

  function save(analytics) {
    var c = { v: VERSION, necessary: true, analytics: !!analytics, time: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    apply(c);
  }

  function clearGaCookies() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (part) {
      var name = part.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name === '_gat') {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function loadGa() {
    window['ga-disable-' + GA_ID] = false;
    if (gaLoaded) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function apply(c) {
    if (c && c.analytics) {
      loadGa();
    } else {
      window['ga-disable-' + GA_ID] = true;
      clearGaCookies();
    }
  }

  function close() {
    if (box) { box.remove(); box = null; }
  }

  function open(focus) {
    close();
    var c = read();
    box = document.createElement('div');
    box.className = 'hs-cc';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'הסכמה לשימוש בעוגיות');
    box.innerHTML =
      '<p class="hs-cc-text" id="hs-cc-text">אנחנו משתמשים בעוגיות הכרחיות כדי שהאתר יעבוד. ' +
      'בהסכמתך נשתמש גם בעוגיות סטטיסטיקה של Google Analytics, כדי להבין איך גולשים באתר. ' +
      '<a href="privacy.html#cookies">פרטים במדיניות הפרטיות</a></p>' +
      '<div class="hs-cc-prefs" hidden>' +
        '<label class="hs-cc-opt"><input type="checkbox" checked disabled> <span><b>עוגיות הכרחיות</b> שמירת הבחירה שלך ותפעול האתר. תמיד פעילות.</span></label>' +
        '<label class="hs-cc-opt"><input type="checkbox" class="hs-cc-analytics"' + (c && c.analytics ? ' checked' : '') + '> <span><b>עוגיות סטטיסטיקה</b> Google Analytics: אילו עמודים נצפו וכמה זמן, בלי לזהות אותך אישית.</span></label>' +
      '</div>' +
      '<div class="hs-cc-btns">' +
        '<button type="button" class="hs-cc-btn hs-cc-all">אישור הכל</button>' +
        '<button type="button" class="hs-cc-btn hs-cc-min">הכרחיות בלבד</button>' +
        '<button type="button" class="hs-cc-btn hs-cc-custom" aria-expanded="false">התאמה אישית</button>' +
        '<button type="button" class="hs-cc-btn hs-cc-save" hidden>שמירת הבחירה</button>' +
      '</div>';
    document.body.appendChild(box);

    var prefs = box.querySelector('.hs-cc-prefs');
    var custom = box.querySelector('.hs-cc-custom');
    var saveBtn = box.querySelector('.hs-cc-save');
    box.querySelector('.hs-cc-all').addEventListener('click', function () { save(true); close(); });
    box.querySelector('.hs-cc-min').addEventListener('click', function () { save(false); close(); });
    custom.addEventListener('click', function () {
      prefs.hidden = false;
      saveBtn.hidden = false;
      custom.hidden = true;
      custom.setAttribute('aria-expanded', 'true');
      box.querySelector('.hs-cc-analytics').focus();
    });
    saveBtn.addEventListener('click', function () {
      save(box.querySelector('.hs-cc-analytics').checked);
      close();
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !prefs.hidden) {
        prefs.hidden = true;
        saveBtn.hidden = true;
        custom.hidden = false;
        custom.setAttribute('aria-expanded', 'false');
        custom.focus();
      }
    });
    if (focus) box.querySelector('.hs-cc-all').focus();
  }

  function addFooterLink() {
    var host = document.querySelector('.cid-uQQL57Ukol .container-fluid') || document.querySelector('.cid-uQQL57Ukol');
    if (!host || document.querySelector('.hs-cc-link')) return;
    var p = document.createElement('p');
    p.className = 'hs-cc-footer';
    var a = document.createElement('a');
    a.href = '#';
    a.className = 'hs-cc-link';
    a.textContent = 'הגדרות עוגיות';
    a.addEventListener('click', function (e) { e.preventDefault(); open(true); });
    p.appendChild(a);
    host.appendChild(p);
  }

  var css = document.createElement('style');
  css.textContent =
    '.hs-cc{position:fixed;inset-inline:12px;bottom:12px;z-index:99990;max-width:640px;margin-inline:auto;background:#fff;color:#1d1d1d;border:1px solid #d9d2d3;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:14px 16px;direction:rtl;text-align:right;font-size:15px;line-height:1.5}' +
    '.hs-cc-text{margin:0 0 10px}.hs-cc a{color:#7f1924;text-decoration:underline;text-underline-offset:3px}' +
    '.hs-cc-prefs{margin:0 0 10px;display:grid;gap:8px}.hs-cc-prefs[hidden]{display:none}.hs-cc-opt{display:flex;gap:8px;align-items:flex-start;margin:0;cursor:pointer}.hs-cc-opt input{margin-top:5px;width:18px;height:18px;flex:none;accent-color:#7f1924}.hs-cc-opt b{display:block}' +
    '.hs-cc-btns{display:flex;flex-wrap:wrap;gap:8px}.hs-cc-btn{flex:1 1 auto;min-height:44px;padding:8px 14px;border-radius:6px;border:2px solid #7f1924;background:#fff;color:#7f1924;font:inherit;font-weight:700;cursor:pointer}.hs-cc-btn[hidden]{display:none}' +
    '.hs-cc-all,.hs-cc-save{background:#7f1924;color:#fff}.hs-cc-btn:hover{filter:brightness(.92)}' +
    '@media (max-width:600px){.hs-cc{bottom:84px;font-size:14px}}.hs-cc,.hs-cc *{animation:none!important}.hs-cc-footer{margin:6px 0 0;padding-bottom:8px;text-align:center}.hs-cc-footer a{color:#fff!important;display:inline-block;padding:4px 8px;text-decoration:underline;text-underline-offset:3px}';
  document.head.appendChild(css);

  var current = read();
  apply(current);

  function start() {
    addFooterLink();
    if (!current) open(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
