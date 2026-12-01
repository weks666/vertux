/* Invest Workspace — поведение страницы (обновление дизайна 30.11.2026).
   Только transform/opacity в анимациях; prefers-reduced-motion выключает движение. */
(() => {
  'use strict';
  const root = document.querySelector('.iv2'); if (!root) return;
  root.classList.remove('no-js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const en = () => document.documentElement.lang === 'en';

  /* появление при прокрутке, полосы FUTOI дорастают */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add(e.target.classList.contains('iv-grow') ? 'grown' : 'in');
    io.unobserve(e.target);
  }), {rootMargin: '0px 0px -8% 0px'});
  $$('.iv-rv, .iv-grow', root).forEach(el => io.observe(el));

  /* ⓘ — подсказки */
  const tip = $('.iv-tip', root);
  let tipFor = null;
  function showTip(btn) {
    tipFor = btn; btn.setAttribute('aria-expanded', 'true');
    tip.innerHTML = en() ? btn.dataset.tipEn : btn.dataset.tip;
    tip.hidden = false;
    const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
    tip.style.maxWidth = w + 'px';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.min(Math.max(12, r.left + r.width / 2 - tw / 2), innerWidth - tw - 12);
    let y = r.top - th - 10; if (y < 70) y = r.bottom + 10;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    requestAnimationFrame(() => tip.classList.add('on'));
  }
  function hideTip() { if (tipFor) tipFor.setAttribute('aria-expanded', 'false'); tipFor = null; tip.classList.remove('on'); tip.hidden = true; }
  root.addEventListener('pointerover', e => { const b = e.target.closest('.iv-info'); if (b && b !== tipFor) showTip(b); });
  root.addEventListener('pointerout', e => { const b = e.target.closest('.iv-info'); if (b && !b.contains(e.relatedTarget)) hideTip(); });
  root.addEventListener('focusin', e => { const b = e.target.closest('.iv-info'); if (b) showTip(b); });
  root.addEventListener('focusout', e => { if (e.target.closest('.iv-info')) hideTip(); });
  root.addEventListener('click', e => { const b = e.target.closest('.iv-info'); if (b) { e.preventDefault(); tipFor === b ? hideTip() : showTip(b); } });
  addEventListener('scroll', () => { if (tipFor) hideTip(); }, {passive: true});

  /* срок подписки: ползунок ездит в обе стороны, цены переключаются без перерисовки */
  const seg = $('.iv-seg', root), grid = $('.iv-pgrid', root);
  function placeThumb() {
    if (!seg) return;
    const b = $('button[aria-checked="true"]', seg), th = $('.iv-thumb', seg);
    if (!b || !b.offsetWidth) return;
    th.style.width = b.offsetWidth + 'px'; th.style.transform = `translateX(${b.offsetLeft - 4}px)`;
  }
  if (seg) {
    seg.addEventListener('click', e => {
      const b = e.target.closest('button[data-term]'); if (!b) return;
      $$('button', seg).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      placeThumb();
      grid.dataset.term = b.dataset.term;
      $$('[data-plan-link]', grid).forEach(a => { const u = new URL(a.href); u.searchParams.set('months', b.dataset.months); a.href = u.href; });
    });
    seg.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const bs = $$('button', seg), i = bs.findIndex(x => x.getAttribute('aria-checked') === 'true');
      const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.click(); n.focus(); e.preventDefault();
    });
    requestAnimationFrame(placeThumb);
    addEventListener('resize', placeThumb);
    document.addEventListener('nexus:language-change', () => requestAnimationFrame(placeThumb));
    if (document.fonts) document.fonts.ready.then(placeThumb);
  }

  /* вопросы — открыт один */
  root.addEventListener('click', e => {
    const q = e.target.closest('.iv-acc-q'); if (!q) return;
    const item = q.parentElement, open = !item.classList.contains('open');
    $$('.iv-acc-item', root).forEach(x => { x.classList.remove('open'); $('.iv-acc-q', x).setAttribute('aria-expanded', 'false'); });
    if (open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
  });

  /* демо на весь экран (новый Invest на учебных данных) */
  const ov = $('#iv-demo'), host = ov && $('.iv-ov-host', ov);
  let last = null;
  function openDemo(screen) {
    if (!ov) return;
    last = document.activeElement;
    host.innerHTML = '';
    const f = document.createElement('iframe');
    f.src = 'invest-app/index.html'; f.title = en() ? 'Invest demo' : 'Демо Invest';
    f.addEventListener('load', () => {
      try {
        const d = f.contentDocument, st = d.createElement('style');
        st.textContent = '.lab,.note{display:none!important}*{scrollbar-width:thin;scrollbar-color:#34343c transparent}';
        d.head.appendChild(st);
        d.documentElement.dataset.btn = 'pill';
        f.contentWindow.dispatchEvent(new Event('resize'));
        if (screen) { let n = 0; const t = setInterval(() => { const L = f.contentWindow.LAB; if (L && L.current) { clearInterval(t); L.show(screen); } else if (++n > 80) clearInterval(t); }, 100); }
      } catch (err) { /* та же страница сайта; без доступа — просто демо */ }
    });
    host.appendChild(f);
    ov.hidden = false; document.documentElement.style.overflow = 'hidden';
    $('[data-close-demo]', ov).focus();
  }
  function closeDemo() {
    if (!ov || ov.hidden) return;
    ov.hidden = true; host.innerHTML = ''; document.documentElement.style.overflow = '';
    if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search);
    if (last && last.focus) last.focus();
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open-demo]');
    if (o) { e.preventDefault(); openDemo(o.dataset.openDemo || ''); return; }
    if (e.target.closest('[data-close-demo]')) closeDemo();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDemo(); hideTip(); } });
  if (location.hash === '#demo') setTimeout(() => openDemo(''), 300);

  /* ролики */
  if (window.FILM) window.FILM.mount(root);
})();
