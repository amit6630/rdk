/* Heat System cookie consent.
   Google Analytics loads only after the visitor allows statistics cookies.
   The choice is kept in localStorage ("hs-consent") with the date it was given,
   and can be changed any time from the "הגדרות עוגיות" button in the footer. */
(() => {
  const KEY = 'hs-consent';
  const VERSION = 1;
  const GA_ID = 'G-971EFVL3QW';
  let analyticsLoaded = false;
  let box = null;

  const read = () => {
    try {
      const choice = JSON.parse(localStorage.getItem(KEY));
      return choice?.v === VERSION ? choice : null;
    } catch {
      return null;
    }
  };

  const clearAnalyticsCookies = () => {
    const host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach((part) => {
      const name = part.split('=')[0].trim();
      if (!/^(_ga(_.*)?|_gid|_gat)$/.test(name)) return;
      ['', `; domain=${host}`, `; domain=.${host}`].forEach((domain) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      });
    });
  };

  const loadAnalytics = () => {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(script);
  };

  const apply = (choice) => {
    const allowed = Boolean(choice?.analytics);
    window[`ga-disable-${GA_ID}`] = !allowed;
    if (allowed) loadAnalytics();
    else clearAnalyticsCookies();
  };

  const close = () => {
    box?.remove();
    box = null;
  };

  const save = (analytics) => {
    const choice = { v: VERSION, necessary: true, analytics, time: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch { /* private browsing: the choice holds for this page only */ }
    apply(choice);
    close();
  };

  const open = (moveFocus) => {
    close();
    box = document.createElement('div');
    box.className = 'cookie-box';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'הסכמה לשימוש בעוגיות');
    box.innerHTML = `
      <p>אנחנו משתמשים בעוגיות הכרחיות כדי שהאתר יעבוד. בהסכמתך נשתמש גם בעוגיות סטטיסטיקה של Google Analytics, כדי להבין איך גולשים באתר. <a href="privacy.html#cookies">פרטים במדיניות הפרטיות</a></p>
      <div class="cookie-options" hidden>
        <label><input type="checkbox" checked disabled> <span><strong>עוגיות הכרחיות</strong> שמירת הבחירה שלך ותפעול האתר. תמיד פעילות.</span></label>
        <label><input type="checkbox" class="cookie-analytics"> <span><strong>עוגיות סטטיסטיקה</strong> Google Analytics: אילו עמודים נצפו וכמה זמן, בלי לזהות אותך אישית.</span></label>
      </div>
      <div class="cookie-buttons">
        <button type="button" class="cookie-all filled">אישור הכל</button>
        <button type="button" class="cookie-necessary">הכרחיות בלבד</button>
        <button type="button" class="cookie-customize" aria-expanded="false">התאמה אישית</button>
        <button type="button" class="cookie-save filled" hidden>שמירת הבחירה</button>
      </div>`;
    document.body.append(box);

    const find = (selector) => box.querySelector(selector);
    const options = find('.cookie-options');
    const customize = find('.cookie-customize');
    const saveButton = find('.cookie-save');
    const analytics = find('.cookie-analytics');
    analytics.checked = Boolean(read()?.analytics);

    const showOptions = (show) => {
      options.hidden = !show;
      saveButton.hidden = !show;
      customize.hidden = show;
      customize.setAttribute('aria-expanded', String(show));
      (show ? analytics : customize).focus();
    };
    find('.cookie-all').addEventListener('click', () => save(true));
    find('.cookie-necessary').addEventListener('click', () => save(false));
    saveButton.addEventListener('click', () => save(analytics.checked));
    customize.addEventListener('click', () => showOptions(true));
    box.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !options.hidden) showOptions(false);
    });
    if (moveFocus) find('.cookie-all').focus();
  };

  const saved = read();
  apply(saved);
  document.querySelector('.consent-open').addEventListener('click', () => open(true));
  if (!saved) open(false);
})();
