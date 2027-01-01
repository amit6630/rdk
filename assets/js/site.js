/* Heat System: header, menu, gallery, scroll reveal and the accessibility toolbar label. */
(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Compact header and "back to top" button
  const toTop = document.querySelector('.to-top');
  const onScroll = () => {
    root.classList.toggle('is-scrolled', scrollY > 60);
    toTop.hidden = scrollY < 600;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0 });
    document.getElementById('main').focus({ preventScroll: true });
  });

  // Phone menu
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const setMenu = (open) => toggle.setAttribute('aria-expanded', String(open));
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });

  // Photo gallery: native scrolling, the buttons move one photo and wrap around
  document.querySelectorAll('.gallery').forEach((gallery) => {
    const track = gallery.querySelector('.gallery-track');
    const slides = [...track.children];
    const current = () => {
      const middle = track.getBoundingClientRect().left + track.clientWidth / 2;
      const distance = (slide) => {
        const box = slide.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - middle);
      };
      return slides.reduce((best, slide, i) => (distance(slide) < distance(slides[best]) ? i : best), 0);
    };
    const move = (step) => {
      const target = slides[(current() + step + slides.length) % slides.length];
      const left = target.getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollBy({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    };
    gallery.querySelector('.gallery-prev').addEventListener('click', () => move(-1));
    gallery.querySelector('.gallery-next').addEventListener('click', () => move(1));
  });

  // Reveal on scroll
  if (!reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    });
    document.querySelectorAll('[data-reveal]').forEach((element) => {
      element.classList.add('will-reveal');
      observer.observe(element);
    });
  }

  // The enable.co.il toolbar button shows "ESC" but leaves it out of its accessible name (WCAG 2.5.3)
  const labelToolbar = () => {
    const button = document.getElementById('enable-toolbar-trigger');
    if (!button) return false;
    const fix = () => {
      const shortcut = button.querySelector('.keyboard-shorcut')?.textContent.trim();
      const label = button.getAttribute('aria-label') || '';
      if (shortcut && !label.includes(shortcut)) button.setAttribute('aria-label', `${label} ${shortcut}`.trim());
    };
    fix();
    new MutationObserver(fix).observe(button, { attributes: true, attributeFilter: ['aria-label'] });
    return true;
  };
  if (!labelToolbar()) {
    const waiting = new MutationObserver(() => {
      if (labelToolbar()) waiting.disconnect();
    });
    waiting.observe(document.body, { childList: true, subtree: true });
  }
})();
