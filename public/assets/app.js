(() => {
  const root = document.documentElement;
  const curtain = document.querySelector('.page-curtain');
  const intro = document.querySelector('.intro');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = root.classList.contains('intro-seen');

  if (seen) {
    curtain?.classList.add('is-entering');
    setTimeout(() => curtain?.classList.add('is-idle'), reduceMotion ? 60 : 800);
  } else {
    setTimeout(() => {
      try { sessionStorage.setItem('ab-intro-seen', '1'); } catch (_) {}
      root.classList.add('intro-ending');
      setTimeout(() => {
        root.classList.add('intro-seen');
        root.classList.remove('intro-ending');
        curtain?.classList.add('is-idle');
        intro?.remove();
      }, reduceMotion ? 60 : 730);
    }, 5000);
  }

  let leaving = false;
  document.querySelectorAll('a[data-transition]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || leaving) return;
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || target.pathname === location.pathname) return;
      event.preventDefault();
      leaving = true;
      const menu = document.querySelector('.main-nav');
      menu?.classList.remove('is-open');
      curtain?.classList.remove('is-idle', 'is-entering');
      curtain?.classList.add('is-closing');
      // 700 ms to join the two halves, then the complete mark holds for 2 seconds.
      setTimeout(() => { location.href = target.href; }, reduceMotion ? 60 : 2700);
    });
  });

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  toggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(Boolean(open)));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  addEventListener('resize', () => {
    if (innerWidth > 850 && nav?.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    }
  });

  const sections = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    sections.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px 60px 0px' });
    sections.forEach(el => observer.observe(el));
  }
})();
