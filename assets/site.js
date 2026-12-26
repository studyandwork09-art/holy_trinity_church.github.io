(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    nav.classList.remove('is-open');
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    if (open) closeMenu();
    else {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Закрыть меню');
      nav.classList.add('is-open');
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);
  // Only one FAQ answer remains open; native details provides keyboard support.
  const answers = [...document.querySelectorAll('.faq-list details')];
  answers.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) answers.forEach(other => { if (other !== d) other.open = false; });
  }));
  // Planned sections retain their intended URLs for future WordPress migration.
  const dialog = document.getElementById('future-dialog');
  document.querySelectorAll('[data-future]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    document.getElementById('future-title').textContent = a.dataset.future;
    dialog.showModal();
  }));
  dialog.querySelectorAll('button').forEach(b => b.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
  // Soft entrance effects run once, respect reduced motion, and never hide content fully.
  const header = document.querySelector('.site-header');
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, {passive: true});
  updateHeader();
  if (!reduce && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(records => records.forEach(record => {
      if (!record.isIntersecting) return;
      record.target.classList.replace('reveal-pending', 'reveal-visible');
      reveal.unobserve(record.target);
    }), {threshold: 0.08, rootMargin: '0px 0px -12px 0px'});
    document.querySelectorAll('.stats, .about h2, .about-story, .identity, .visit-copy, .church-gallery, .route-card, .faq h2, .faq-list, .faq-more, .online-inner, .contact-directions-copy, .contact-address-card, .donation-card, .life-photo, .life-heading, .life-beliefs > h2, .life-more').forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight - 12) return;
      element.classList.add('reveal-pending');
      reveal.observe(element);
    });
  }
  // Counters retain final values when JavaScript or motion is disabled.
  if (!reduce && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(records => records.forEach(record => {
      if (!record.isIntersecting) return;
      const element = record.target, max = Number(element.dataset.count), suffix = element.dataset.suffix || '';
      observer.unobserve(element);
      const start = performance.now();
      const tick = now => {
        const progress = Math.min(1, (now - start) / 850);
        element.textContent = Math.round(max * (1 - (1 - progress)**3)) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), {threshold: .6});
    document.querySelectorAll('[data-count]').forEach(n => observer.observe(n));
  }
  const gallery = document.querySelector('.church-gallery');
  if (!gallery) return;
  const slides = [...gallery.querySelectorAll('.gallery-slide')];
  const dots = [...gallery.querySelectorAll('.gallery-dots i')];
  const pause = gallery.querySelector('.gallery-pause');
  let active = 0, paused = reduce, hovering = false, focusWithin = false, timer;
  function show(n){
    active = (n + slides.length) % slides.length;
    slides.forEach((s,i) => { s.classList.toggle('is-active', i === active); s.setAttribute('aria-hidden', String(i !== active)); });
    dots.forEach((d,i)=> d.classList.toggle('selected',i === active));
    gallery.querySelector('.gallery-dots').setAttribute('aria-label', 'Фотография '+(active+1)+' из '+slides.length);
  }
  function schedule(){
    clearInterval(timer);
    if(!paused && !hovering && !focusWithin && !document.hidden) timer = setInterval(()=>show(active+1),7000);
  }
  function updatePause(){
    pause.setAttribute('aria-pressed',String(paused));
    pause.setAttribute('aria-label',paused?'Возобновить автоматическую смену':'Приостановить автоматическую смену');
    pause.firstElementChild.textContent = paused?'▶':'Ⅱ';
  }
  gallery.querySelector('.gallery-prev').addEventListener('click',()=>{show(active-1);schedule()});
  gallery.querySelector('.gallery-next').addEventListener('click',()=>{show(active+1);schedule()});
  pause.addEventListener('click',()=>{paused=!paused;updatePause();schedule()});
  gallery.addEventListener('mouseenter',()=>{hovering=true;schedule()});
  gallery.addEventListener('mouseleave',()=>{hovering=false;schedule()});
  gallery.addEventListener('focusin',()=>{focusWithin=true;schedule()});
  gallery.addEventListener('focusout',e=>{focusWithin=gallery.contains(e.relatedTarget);schedule()});
  document.addEventListener('visibilitychange',schedule);
  updatePause();schedule();
})();
