/* =====================================================================
   Ролики Pastry Workspace для сайта (лаборатория дизайна, 30.11.2026).
   Внутри — настоящие витрина и кабинет из demo-confectionery/ на вымышленных
   данных: «камера» приближает и отъезжает, курсор сам кликает и печатает,
   приложение отвечает по-настоящему. Только transform/opacity. Играет ролик,
   который на экране; при prefers-reduced-motion — спокойный кадр без курсора.
   У роликов свой вымышленный магазин (?film), демо посетителя они не трогают.
   ===================================================================== */
window.PFILM = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BASE = 'demo-confectionery/';
  const KEY = 'nexus-confectionery-film-v2';
  const WELCOME = 'nexus-cx-welcome:00000000-0000-4000-8000-00000000c0de:demo-film';
  const off = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 1440, H = 900, GAP = 240;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const CUR = '<svg class="film-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.6L9.6 19z"/></svg><span class="film-ripple" aria-hidden="true"></span>';
  /* в ролике окна приложения не модальные: модальное окно забрало бы фокус и прокрутило страницу сайта */
  const INJECT = `*{scrollbar-width:none}*::-webkit-scrollbar{display:none}
    dialog[open]{position:fixed;inset:0;margin:auto;z-index:1000;box-shadow:0 0 0 100vmax rgba(42,26,14,.42),0 30px 90px rgba(42,26,14,.28)}
    .film-typing{outline:2px solid #E8792B!important;outline-offset:2px;box-shadow:0 0 0 4px rgba(232,121,43,.22)!important}`;

  /* ---------- камера и курсор ---------- */
  function engine(root, wait) {
    const vp = $('.film-vp', root), cam = $('.film-cam', root), cur = $('.film-cur', root), rip = $('.film-ripple', root);
    let cx = W / 2, cy = H / 2, z = 1, bound = {x: 0}, px = W * .82, py = H * .86;
    const apply = (ms = 900) => {
      if (bound && z >= 1) { const hw = W / 2 / z, hh = H / 2 / z; cx = clamp(cx, bound.x + hw, bound.x + W - hw); cy = clamp(cy, hh, H - hh); }
      const s = vp.clientWidth / W * z;
      cam.style.transition = ms ? `transform ${ms}ms cubic-bezier(.65,0,.35,1)` : 'none';
      cam.style.transform = `translate(${vp.clientWidth / 2 - cx * s}px, ${vp.clientHeight / 2 - cy * s}px) scale(${s})`;
    };
    /* координаты элемента в «мире» камеры: окно iframe + его место в мире */
    const world = el => {
      const fr = el.ownerDocument.defaultView.frameElement;
      if (!fr) { let x = 0, y = 0, n = el; while (n && n !== cam) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return {x, y, w: el.offsetWidth, h: el.offsetHeight}; }
      const r = el.getBoundingClientRect(); return {x: r.left + fr.offsetLeft, y: r.top + fr.offsetTop, w: r.width, h: r.height};
    };
    const ro = new ResizeObserver(() => apply(0)); ro.observe(vp);
    const e = {
      bound(x) { bound = x === null ? null : {x}; },
      view(x, y, zz, ms = 900) { cx = x; cy = y; z = zz; apply(ms); return wait(ms); },
      fit(ms = 900) { return e.view((bound ? bound.x : 0) + W / 2, H / 2, 1, ms); },
      focus(el, zz = 1.4, ms = 900, dx = 0, dy = 0) { if (!el) return wait(ms); const r = world(el); return e.view(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy, zz, ms); },
      /* позиция — свойством translate, «нажатие» — scale: нажатие не сдвигает курсор */
      curAt(x, y, ms = 0) { px = x; py = y; cur.style.transition = ms ? `translate ${ms}ms cubic-bezier(.65,0,.35,1), opacity .3s` : 'opacity .3s'; cur.style.translate = `${x}px ${y}px`; },
      async cur(el, ms = 800, fx = .5, fy = .55) { if (!el) return; const r = world(el); e.curAt(r.x + r.w * fx, r.y + r.h * fy, ms); await wait(ms + 120); },
      async click(el) {
        rip.style.translate = `${px}px ${py}px`; rip.classList.remove('on'); cur.classList.remove('press'); void rip.offsetWidth; rip.classList.add('on'); cur.classList.add('press');
        await wait(170); if (el) el.click(); await wait(220);
      },
      /* печать без фокуса: фокус не уводим со страницы сайта */
      async type(el, text, ms = 55) {
        if (!el) return; const win = el.ownerDocument.defaultView;
        el.classList.add('film-typing'); el.value = '';
        for (const ch of text) { el.value += ch; el.dispatchEvent(new win.Event('input', {bubbles: true})); await wait(ms + Math.random() * 35); }
        el.dispatchEvent(new win.Event('change', {bubbles: true}));
        el.classList.remove('film-typing');
      },
      hideCur() { cur.style.opacity = 0; },
      showCur() { cur.style.opacity = 1; },
      reset() { bound = {x: 0}; cx = W / 2; cy = H / 2; z = 1; apply(0); e.curAt(W * .82, H * .86); },
      stop() { ro.disconnect(); }
    };
    e.reset();
    return e;
  }

  /* ---------- помощники для сценариев ---------- */
  const byText = (list, text) => list.find(el => el.textContent.trim().includes(text));
  const ready = (frame, test, t) => new Promise((res, rej) => {
    let n = 0;
    const iv = setInterval(() => {
      if (t.dead) { clearInterval(iv); rej(new Error('stop')); return; }
      n++; const d = frame.contentDocument;
      if (d && test(d)) { clearInterval(iv); res(d); } else if (n > 150) { clearInterval(iv); rej(new Error('timeout')); }
    }, 80);
  });
  const shopReady = d => !$('#sfPage', d)?.hidden && $$('#sfCatalog .sf-card', d).length > 0;
  const cabReady = d => !$('#cxShell', d)?.hidden && $('#cxOverview', d)?.children.length > 0;
  const until = (frame, test, t, wait) => ready(frame, test, t).catch(() => null).then(() => wait(120));

  /* ---------- сценарии ---------- */
  const FILMS = {
    /* клиент оформляет заявку на витрине → заявка в кабинете */
    flow: {
      world: W * 2 + GAP, apps: [['storefront', 0]],
      async run(e, wait, f) {
        const phase = p => { (f.root.closest('.a2-how') || f.root).dataset.phase = p; };
        const S = f.doc('storefront'), win = f.win('storefront');
        phase('item'); e.bound(0); await e.fit(0); await wait(600);
        const cat = $('#sfCatalog', S); win.scrollTo({top: cat.getBoundingClientRect().top + win.scrollY - 120, behavior: 'smooth'}); await wait(1000);
        const card = byText($$('#sfCatalog .sf-card', S), 'Шоколадный с вишней') || $('#sfCatalog .sf-card', S);
        await Promise.all([e.focus(card, 1.45, 1000), e.cur($('.sf-card-body strong', card), 1000)]);
        await e.click($('.sf-card-open', card)); await wait(650);
        const dlg = $('#sfItemDialog', S);
        await e.focus($('.sf-dialog-inner', dlg) || dlg, 1.18, 900);
        const big = $('input[name="choice-size"][value="2 кг"]', S)?.closest('label');
        if (big) { await e.cur(big); await e.click(big); await wait(400); }
        const chooser = $('#sfChooseDate', S); await e.cur(chooser); await e.click(chooser);
        phase('date'); await until(f.frame('storefront'), d => $$('#sfCalendar .sf-day.available', d).length > 0, f.t, wait);
        const day = $('#sfCalendar .sf-day.available', S); await e.cur(day); await e.click(day); await wait(450);
        const next = $('#sfDateNext', S); if (next) { await e.cur(next, 700); await e.click(next); }
        await until(f.frame('storefront'), d => $('#sfOrderForm [name="customerName"]', d)?.offsetParent, f.t, wait);
        phase('form');
        const name = $('#sfOrderForm [name="customerName"]', S);
        await e.focus(name, 1.45, 800); await e.cur(name, 600, .2); await e.click(name); await e.type(name, 'Анна (пример)');
        const tg = $('input[name="contactMethod"][value="telegram"]', S)?.closest('label');
        if (tg) { await e.cur(tg, 600); await e.click(tg); }
        const ct = $('#sfContactValue', S); await e.cur(ct, 600, .2); await e.type(ct, '@anna_example');
        const consent = $('#sfOrderForm [name="consent"]', S); await e.cur(consent, 600); await e.click(consent);
        await e.focus($('.sf-dialog-inner', dlg) || dlg, 1.12, 700);
        const send = $('#sfSubmit', S); await e.cur(send); await e.click(send);
        await until(f.frame('storefront'), d => !$('#sfDone', d)?.hidden, f.t, wait); await wait(1400);
        /* камера отъезжает и переходит в кабинет: он открывается уже с новой заявкой */
        phase('cab'); e.bound(null); const loading = e.view(W + GAP / 2, H / 2, .5, 1300);
        await f.load('cabinet', W + GAP); await loading;
        const C = f.doc('cabinet');
        e.bound(W + GAP); await e.fit(1200);
        f.root.querySelector('.film-toast')?.classList.add('on'); await wait(900);
        const need = byText($$('.cx-ov-need', C), 'Анна (пример)') || $('.cx-ov-need', C);
        await Promise.all([e.focus(need, 1.55, 1000), e.cur(need, 1000, .3)]);
        await wait(2400);
      },
      still(e, f) { const S = f.doc('storefront'), win = f.win('storefront'), cat = $('#sfCatalog', S); if (cat) win.scrollTo(0, cat.getBoundingClientRect().top + win.scrollY - 120); }
    },
    /* заказы: раздел, заказ, статус, заметка для команды */
    orders: {
      world: W, apps: [['cabinet', 0]],
      async run(e, wait, f) {
        const C = f.doc('cabinet'); await e.fit(0); await wait(700);
        const nav = $('.cx-nav [data-section="orders"]', C);
        await Promise.all([e.focus(nav, 1.6, 900, 140, 120), e.cur(nav, 900)]); await e.click(nav);
        await until(f.frame('cabinet'), d => $$('#cxOrders .cx-order-open', d).length > 0, f.t, wait); await e.fit(900);
        const row = $$('#cxOrders .cx-order-open', C).find(b => /№41\b/.test(b.getAttribute('aria-label') || '')) || $('#cxOrders .cx-order-open', C);
        await Promise.all([e.focus(row, 1.35, 900), e.cur(row, 900, .35)]); await e.click(row);
        await until(f.frame('cabinet'), d => $('#cxOrderPanel .cx-status-actions', d), f.t, wait);
        const panel = $('#cxOrderPanel', C);
        await e.focus(panel, 1.15, 900);
        const confirm = byText($$('.cx-status-actions button', C), 'Подтверждена');
        if (confirm) { await e.cur(confirm, 900); await e.click(confirm); await until(f.frame('cabinet'), d => !byText($$('.cx-status-actions button', d), 'Подтверждена'), f.t, wait); }
        const note = $('#cxOrderNote', C);
        await Promise.all([e.focus(note, 1.55, 900), e.cur(note, 900, .12, .4)]); await e.click(note);
        await e.type(note, 'Заберёт сама в субботу в 18:00. Позвонить накануне.');
        const save = byText($$('#cxOrderPanel button', C), 'Сохранить заметку'); await e.cur(save, 700); await e.click(save); await wait(900);
        await e.fit(900); const close = $('#cxOrderPanel button[value="close"]', C); await e.cur(close, 700); await e.click(close); await wait(700);
        const again = $$('#cxOrders .cx-order-open', C).find(b => /№41\b/.test(b.getAttribute('aria-label') || '')) || $('#cxOrders .cx-order-open', C);
        await Promise.all([e.focus(again, 1.35, 900), e.cur($('.cx-status', again) || again, 900)]);
        await wait(2200);
      },
      hash: 'orders'
    },
    /* календарь: лимит 3 → 2, воскресенье — выходной */
    calendar: {
      world: W, apps: [['cabinet', 0]],
      async run(e, wait, f) {
        const C = f.doc('cabinet'); await e.fit(0); await wait(600);
        const nav = $('.cx-nav [data-section="calendar"]', C);
        await Promise.all([e.focus(nav, 1.6, 900, 140, 120), e.cur(nav, 900)]); await e.click(nav);
        await until(f.frame('cabinet'), d => $$('#cxCalendar .cx-day', d).length > 0 && $('#cxCalendarForm [name="dailyCapacity"]', d)?.value, f.t, wait); await e.fit(900);
        const cap = $('#cxCalendarForm [name="dailyCapacity"]', C), form = $('#cxCalendarForm', C);
        await Promise.all([e.focus(cap, 1.7, 1000, -60, 60), e.cur(cap, 1000, .3)]); await e.click(cap); await e.type(cap, '2', 140);
        const sun = $('#cxWeekdays input[name="workingDays"][value="7"]', C)?.closest('label');
        if (sun) { await e.cur(sun, 800); await e.click(sun); }
        const save = $('button[type="submit"]', form); await e.cur(save, 800); await e.click(save); await wait(1300);
        await Promise.all([e.focus($('#cxCalendar', C), 1.2, 1000), e.cur($$('#cxCalendar .cx-day', C)[10], 1000)]);
        await wait(2400); await e.fit(1000);
      },
      hash: 'calendar'
    },
    /* каталог: вид «Список», скрыть изделие с витрины */
    catalog: {
      world: W, apps: [['cabinet', 0]],
      async run(e, wait, f) {
        const C = f.doc('cabinet'); await e.fit(0); await wait(600);
        const nav = $('.cx-nav [data-section="catalog"]', C);
        await Promise.all([e.focus(nav, 1.6, 900, 140, 120), e.cur(nav, 900)]); await e.click(nav);
        await until(f.frame('cabinet'), d => $$('#cxCatalog .cx-item', d).length > 0, f.t, wait); await e.fit(900);
        const list = $('#cxCatalogLayout [data-layout="list"]', C);
        if (list) { await Promise.all([e.focus(list, 1.7, 1000, -120, 40), e.cur(list, 1000)]); await e.click(list); await wait(700); await e.fit(900); }
        const item = byText($$('#cxCatalog .cx-item', C), 'Эклеры') || $$('#cxCatalog .cx-item', C)[3];
        const toggle = $('.cx-item-switch input', item);
        await Promise.all([e.focus(item, 1.3, 900), e.cur(toggle, 900)]); await e.click(toggle);
        await until(f.frame('cabinet'), d => byText($$('#cxCatalog .cx-item', d), 'Эклеры')?.classList.contains('is-hidden'), f.t, wait); await wait(500); await e.fit(900);
        const again = byText($$('#cxCatalog .cx-item', C), 'Эклеры');
        await Promise.all([e.focus(again, 1.35, 900), e.cur(again, 900, .5, .5)]);
        await wait(2400);
      },
      hash: 'catalog'
    },
    /* витрина: телефон, режим правки, новый подзаголовок */
    storefront: {
      world: W, apps: [['cabinet', 0]],
      async run(e, wait, f) {
        const C = f.doc('cabinet'); await e.fit(0); await wait(600);
        const nav = $('.cx-nav [data-section="storefront"]', C);
        await Promise.all([e.focus(nav, 1.6, 900, 140, 120), e.cur(nav, 900)]); await e.click(nav); await wait(1800); await e.fit(900);
        const phone = $('[data-sf-device="phone"]', C);
        if (phone) { await Promise.all([e.focus(phone, 1.7, 1000, -60, 40), e.cur(phone, 1000)]); await e.click(phone); await wait(1400); await e.fit(900); }
        const field = $('#cxStorefrontForm [name="tagline"]', C);
        await Promise.all([e.focus(field, 1.55, 1000), e.cur(field, 1000, .2)]); await e.click(field);
        await e.type(field, 'Торты, капкейки и макарон на заказ', 50); await wait(500);
        await Promise.all([e.focus($('#cxSfStage', C) || field, 1.15, 1000), e.cur($('#cxSfStage', C), 1000)]); await wait(1500);
        const save = $('#cxStorefrontForm button[type="submit"]', C); await Promise.all([e.focus(save, 1.5, 900), e.cur(save, 900)]); await e.click(save);
        await wait(2200); await e.fit(900);
      },
      hash: 'storefront'
    },
    /* лист ожидания: пишем клиенту в Telegram, клиент отвечает → в кабинете «Связались» */
    waitlist: {
      world: W * 2 + GAP, apps: [],
      async run(e, wait, f) {
        const R = f.root, chat = $('.film-tg', R), input = $('.film-tg-input', R), state = $('.film-tg-state', R);
        const out = $('[data-tg="out"]', R), typing = $('[data-tg="typing"]', R), answer = $('[data-tg="in"]', R);
        const show = (el, on) => { el.hidden = !on; if (on) { el.classList.remove('in-on'); void el.offsetWidth; el.classList.add('in-on'); } };
        const text = document.documentElement.lang === 'en' && out.dataset.textEn ? out.dataset.textEn : out.dataset.text;
        [out, typing, answer].forEach(el => show(el, false)); input.value = ''; state.dataset.mode = 'on';
        e.bound(0); await e.fit(0); await wait(700);
        await Promise.all([e.focus(chat, 1.08, 1000), e.cur(input, 1000, .25)]); await e.click(input);
        await e.type(input, text, 34);
        const send = $('.film-tg-send', R); await e.cur(send, 600); await e.click(send);
        input.value = ''; show(out, true); await wait(900);
        state.dataset.mode = 'typing'; show(typing, true); await wait(1700);
        show(typing, false); state.dataset.mode = 'on'; show(answer, true); await wait(1900);
        /* камера отъезжает в кабинет: клиент ответил — отмечаем «Связались» */
        e.bound(null); const loading = e.view(W + GAP / 2, H / 2, .5, 1300);
        await f.load('cabinet', W + GAP); await loading;
        const C = f.doc('cabinet');
        e.bound(W + GAP); await e.fit(1100);
        const nav = $('.cx-nav [data-section="waitlist"]', C);
        await Promise.all([e.focus(nav, 1.6, 900, 140, 120), e.cur(nav, 900)]); await e.click(nav);
        await until(f.frame('cabinet'), d => $$('#cxWaitlist .cx-wait', d).length > 0, f.t, wait); await e.fit(900);
        const row = $('#cxWaitlist .cx-wait', C), done = byText($$('.cx-wait-actions button', row), 'Связались');
        await Promise.all([e.focus(row, 1.2, 1000), e.cur(done, 1000)]); await e.click(done);
        await wait(1300); const again = $('#cxWaitlist .cx-wait', C);
        await Promise.all([e.focus(again, 1.2, 900), e.cur($('.cx-status', again) || again, 900)]);
        await wait(2400);
      },
      still(e, f) { $$('.film-tg [data-tg]', f.root).forEach(el => { el.hidden = el.dataset.tg === 'typing'; }); }
    }
  };

  /* ---------- разметка и запуск ---------- */
  const html = (k, extra = '') => `<div class="film film-${k}" data-film="${k}"><div class="film-vp"><div class="film-cam" style="width:${FILMS[k].world}px;height:${H}px">${extra}${CUR}</div><div class="film-cut on" aria-hidden="true"></div></div></div>`;
  function mountOne(root) {
    const def = FILMS[root.dataset.film]; if (!def) return;
    const cam = $('.film-cam', root), cut = $('.film-cut', root);
    let tok = null, eng = null, near = false, seen = false;
    const frames = {};
    const kill = () => { if (tok) { tok.dead = true; tok.timers.forEach(clearTimeout); tok = null; } };
    const drop = () => { Object.values(frames).forEach(fr => fr.remove()); for (const k in frames) delete frames[k]; };
    const api = t => ({
      root, t,
      frame: name => frames[name], doc: name => frames[name]?.contentDocument, win: name => frames[name]?.contentWindow,
      load: (name, x) => new Promise((res, rej) => {
        let fr = frames[name];
        if (!fr) { fr = frames[name] = document.createElement('iframe'); fr.className = 'film-frame'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true'); fr.title = name === 'storefront' ? 'Ролик: витрина кондитерской' : 'Ролик: кабинет кондитерской'; cam.insertBefore(fr, cam.firstChild); }
        fr.style.left = `${x}px`; fr.style.width = `${W}px`; fr.style.height = `${H}px`;
        const onload = () => {
          fr.removeEventListener('load', onload);
          try {
            const w = fr.contentWindow, d = fr.contentDocument;
            w.HTMLElement.prototype.focus = function () {}; w.Element.prototype.scrollIntoView = function () {};
            w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
            const st = d.createElement('style'); st.textContent = INJECT; d.head.appendChild(st);
          } catch (err) { /* ок */ }
          ready(fr, name === 'storefront' ? shopReady : cabReady, t).then(res, rej);
        };
        fr.addEventListener('load', onload);
        fr.src = `${BASE}${name}.html?film=${root.dataset.film}&t=${Date.now()}`;
      })
    });
    /* каждый круг начинается с одного и того же вымышленного магазина */
    const fresh = () => { try { sessionStorage.removeItem(KEY); localStorage.setItem(WELCOME, '1'); } catch (err) { /* ок */ } };
    async function play() {
      kill(); const t = tok = {dead: false, timers: []};
      const wait = ms => new Promise((res, rej) => { t.timers.push(setTimeout(() => { if (t.dead) rej(new Error('stop')); else res(); }, ms)); });
      cut.classList.add('on'); root.querySelector('.film-toast')?.classList.remove('on');
      try {
        fresh(); drop();
        if (eng) eng.stop(); eng = engine(root, wait); eng.reset(); eng.showCur();
        const f = api(t);
        for (const [name, x] of def.apps) await f.load(name, x);
        await wait(500); cut.classList.remove('on');
        await def.run(eng, wait, f);
        await wait(900);
        if (!t.dead && near) play();
      } catch (err) { if (err.message !== 'stop') console.warn('Ролик', root.dataset.film, err); }
    }
    async function still() {
      const t = tok = {dead: false, timers: []};
      try {
        fresh(); drop(); if (eng) eng.stop(); eng = engine(root, () => Promise.resolve()); eng.hideCur();
        const f = api(t);
        for (const [name, x] of def.apps) await f.load(name, x);
        if (def.hash) { const w = f.win('cabinet'); if (w) w.location.hash = def.hash; }
        if (def.still) def.still(eng, f);
        setTimeout(() => cut.classList.remove('on'), 600);
      } catch (err) { /* ок */ }
    }
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && en.intersectionRatio >= .35) { near = true; if (off()) { if (!seen) { seen = true; still(); } } else if (!tok) play(); }
      else { near = false; kill(); }
    }, {threshold: [0, .35]}).observe(root);
    /* далеко за экраном — приложение выгружается */
    new IntersectionObserver(([en]) => { if (!en.isIntersecting) { kill(); drop(); seen = false; cut.classList.add('on'); } }, {rootMargin: '1400px 0px'}).observe(root);
  }
  const mount = (el = document) => $$('[data-film]', el).forEach(mountOne);
  return {html, mount, FILMS};
})();
document.addEventListener('DOMContentLoaded', () => window.PFILM.mount());
