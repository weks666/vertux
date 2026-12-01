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
  const seg = $('.iv-plans-top .iv-seg', root), grid = $('.iv-pgrid', root);
  function thumbOf(sg) {
    if (!sg) return;
    const b = $('button[aria-checked="true"]', sg), th = $('.iv-thumb', sg);
    if (!b || !b.offsetWidth || !th) return;
    const pad = parseFloat(getComputedStyle(sg).paddingLeft) || 4;
    th.style.width = b.offsetWidth + 'px'; th.style.transform = `translateX(${b.offsetLeft - pad}px)`;
  }
  const placeThumb = () => $$('.iv-seg', root).forEach(thumbOf);
  if (seg) {
    seg.addEventListener('click', e => {
      const b = e.target.closest('button[data-term]'); if (!b) return;
      $$('button', seg).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      thumbOf(seg);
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

  /* FUTOI: карточка переворачивается — доска позиций / график нетто-позиции (пример данных) */
  const flip = $('[data-flip-card]', root);
  if (flip) {
    const faces = $$('.iv-face', flip);
    const turn = () => {
      const on = flip.classList.toggle('on');
      faces[0].setAttribute('aria-hidden', String(on)); faces[1].setAttribute('aria-hidden', String(!on));
      if (on) { drawChart(); requestAnimationFrame(placeThumb); }
    };
    flip.addEventListener('click', e => {
      if (e.target.closest('[data-flip]')) { turn(); return; }
      if (e.target.closest('a, .iv-info, .iv-seg, .iv-chart, button')) return;
      turn();
    });
    const who = $('[data-futoi-who]', flip), host = $('[data-futoi-chart]', flip), now = $('[data-futoi-now]', flip);
    let side = 'fiz';
    who.addEventListener('click', e => {
      const b = e.target.closest('button[data-who]'); if (!b) return;
      $$('button', who).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      thumbOf(who); side = b.dataset.who; drawChart();
    });
    /* учебный ряд: 60 срезов, последний = +42 140 у физлиц (как на доске), юрлица — зеркально */
    let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const series = (() => { const a = []; let v = 18000; for (let i = 0; i < 60; i++) { v += (rnd() - 0.46) * 4200 + Math.sin(i / 7) * 900; a.push(v); } const k = 42140 / a[59]; return a.map(x => Math.round(x * k)); })();
    const fmt = v => Math.abs(v).toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
    const end = new Date(); end.setDate(end.getDate() - 15);
    function drawChart() {
      const data = series.map(v => side === 'fiz' ? v : -v), W = 600, H = 240, pl = 6, pr = 66, pt = 12, pb = 26;
      const max = Math.max(...data, 0), min = Math.min(...data, 0), span = (max - min) || 1;
      const x = i => pl + i * (W - pl - pr) / (data.length - 1), y = v => pt + (max - v) * (H - pt - pb) / span;
      const d = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
      const col = side === 'fiz' ? '#bba9ff' : '#f0a7c2';
      const lang = en() ? 'en-GB' : 'ru-RU';
      const date = i => { const t = new Date(end); t.setDate(t.getDate() - (data.length - 1 - i)); return t.toLocaleDateString(lang, {day: '2-digit', month: '2-digit'}); };
      host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${en() ? 'Net position, illustrative data' : 'Нетто-позиция, пример данных'}">
        <defs><linearGradient id="iv-fa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".3"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
        <line class="zero" x1="${pl}" x2="${W - pr}" y1="${y(0)}" y2="${y(0)}"/>
        <path d="${d} L${x(59)} ${y(0)} L${x(0)} ${y(0)} Z" fill="url(#iv-fa)"/>
        <path class="ln" d="${d}" stroke="${col}"/>
        <text class="lbl" x="${W - pr + 8}" y="${y(max) + 4}">${max > 0 ? '+' : ''}${fmt(max)}</text>
        <text class="lbl" x="${W - pr + 8}" y="${y(0) + 4}">0</text>
        <text class="lbl" x="${W - pr + 8}" y="${y(min) + 4}">${min < 0 ? '−' : ''}${fmt(min)}</text>
        ${[0, 20, 40, 59].map(i => `<text class="lbl" x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 59 ? 'end' : 'middle'}">${date(i)}</text>`).join('')}
        <line class="cursor" x1="0" x2="0" y1="${pt}" y2="${H - pb}" opacity="0"/><circle class="dot" r="4.5" fill="${col}" stroke="#0d0d11" stroke-width="2" opacity="0"/>
      </svg><div class="iv-chart-tip" hidden></div>`;
      const last = data[59];
      now.textContent = (last > 0 ? '+' : '−') + fmt(last); now.className = last > 0 ? 'pos' : 'neg';
      const svg = $('svg', host), cur = $('.cursor', host), dot = $('.dot', host), tp = $('.iv-chart-tip', host);
      const move = ev => {
        const r = svg.getBoundingClientRect(), px = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) / r.width * W;
        const i = Math.max(0, Math.min(59, Math.round((px - pl) / ((W - pl - pr) / 59))));
        cur.setAttribute('x1', x(i)); cur.setAttribute('x2', x(i)); cur.setAttribute('opacity', 1);
        dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(data[i])); dot.setAttribute('opacity', 1);
        tp.hidden = false; tp.innerHTML = `${date(i)} · ${en() ? 'net' : 'нетто'} <b>${data[i] > 0 ? '+' : '−'}${fmt(data[i])}</b>`;
        const tx = x(i) / W * r.width; tp.style.left = Math.min(Math.max(0, tx - tp.offsetWidth / 2), r.width - tp.offsetWidth) + 'px';
      };
      svg.addEventListener('pointermove', move); svg.addEventListener('touchmove', move, {passive: true});
      svg.addEventListener('pointerleave', () => { cur.setAttribute('opacity', 0); dot.setAttribute('opacity', 0); tp.hidden = true; });
    }
    document.addEventListener('nexus:language-change', () => { if (flip.classList.contains('on')) drawChart(); });
  }

  /* подсветка за курсором на карточках */
  root.addEventListener('pointermove', e => {
    const c = e.target.closest('[data-spot]'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, {passive: true});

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
