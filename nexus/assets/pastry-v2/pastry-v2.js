/* Pastry Workspace — страница по лаборатории дизайна (30.11.2026): появление блоков,
   фото в арке с подписями, срок подписки в тарифах. Только transform/opacity;
   при prefers-reduced-motion всё стоит на месте. */
(() => {
  const root = document.querySelector('.cf2'); if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* появление при прокрутке */
  if (!still() && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), {rootMargin: '0px 0px -8% 0px'});
    $$('[data-r]').forEach(el => io.observe(el));
  }

  /* фото в арке: смена каждые 5,2 с, пауза под курсором, лёгкий наклон за курсором */
  const art = $('[data-cf-arch]');
  if (art) {
    const slides = $$('.a2-slide', art), count = slides.length;
    let i = 0, timer = null, hover = false;
    const set = k => {
      i = (k + count) % count;
      slides.forEach((s, j) => s.classList.toggle('on', j === i));
      $$('.a2-float', art).forEach(f => [...f.children].forEach((v, j) => v.classList.toggle('on', j === i)));
    };
    const loop = () => { clearTimeout(timer); if (still()) return; timer = setTimeout(() => { if (!hover && !document.hidden) set(i + 1); loop(); }, 5200); };
    const tilt = $('.a2-tilt', art);
    art.addEventListener('pointerenter', () => { hover = true; });
    art.addEventListener('pointerleave', () => { hover = false; tilt.style.transform = ''; $$('.a2-float', art).forEach(f => { f.style.transform = ''; }); });
    art.addEventListener('pointermove', e => {
      if (still() || matchMedia('(max-width: 900px)').matches) return;
      const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
      $$('.a2-float', art).forEach(f => { const d = +f.dataset.depth; f.style.transform = `translate3d(${x * d * .3}px, ${y * d * .3}px, ${d}px)`; });
    });
    set(0); loop();
  }

  /* тарифы: месяц, 3 месяца, год */
  const term = $('[data-cf-term]');
  if (term) term.addEventListener('click', e => {
    const b = e.target.closest('button[data-term]'); if (!b) return;
    $$('button', term).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.s-price-v').forEach(v => v.classList.toggle('on', v.dataset.term === b.dataset.term));
  });
})();
