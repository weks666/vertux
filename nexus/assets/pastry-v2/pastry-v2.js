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

  /* тарифы: месяц, 3 месяца, год — белая подложка бежит под выбранным сроком, цифры цены прокручиваются (как в лаборатории) */
  const term = $('[data-cf-term]');
  if (term) {
    const thumb = document.createElement('span'); thumb.className = 'thumb'; thumb.setAttribute('aria-hidden', 'true'); term.append(thumb);
    const place = () => { const on = $('button[aria-pressed="true"]', term); if (!on || !term.offsetParent) return; thumb.style.width = on.offsetWidth + 'px'; thumb.style.transform = `translateX(${on.offsetLeft}px)`; };
    const digits = text => '<span class="roll">' + [...text].map(ch => /\d/.test(ch)
      ? `<span class="d" data-n="${ch}">${'0123456789'.split('').map(n => `<span>${n}</span>`).join('')}</span>`
      : `<span class="d"><span>${ch === ' ' || ch === '\u00a0' ? '&nbsp;' : ch}</span></span>`).join('') + '</span>';
    const settle = el => $$('.d[data-n]', el).forEach(d => { d.style.transform = `translateY(${-1.08 * +d.dataset.n}em)`; });
    const priceOf = (rub, factor) => Math.round(rub * factor).toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
    const roll = (el, factor, animate) => {
      const text = priceOf(+el.dataset.price, factor);
      el.setAttribute('aria-label', text); el.innerHTML = digits(text);
      if (!animate || still()) { el.classList.add('still'); settle(el); requestAnimationFrame(() => el.classList.remove('still')); return; }
      requestAnimationFrame(() => requestAnimationFrame(() => settle(el)));
    };
    $$('[data-price]').forEach(el => roll(el, 1, false));
    term.addEventListener('click', e => {
      const b = e.target.closest('button[data-term]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      $$('button', term).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      place();
      $$('[data-price]').forEach(el => roll(el, +b.dataset.factor, true));
      $$('[data-per]').forEach(s => { s.hidden = s.dataset.per !== b.dataset.term; });
    });
    place(); addEventListener('resize', place); document.fonts?.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(term);
  }
})();
