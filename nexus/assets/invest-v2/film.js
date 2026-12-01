/* =====================================================================
   Ролики Invest для сайта — по образцу роликов Pastry (30.11).
   Внутри — новый Invest на учебных данных (invest-app/): «камера»
   приближает и отъезжает, курсор сам кликает и печатает, приложение
   отвечает по-настоящему. Только transform/opacity. Играет один ролик —
   тот, что на экране; при prefers-reduced-motion — спокойный кадр без курсора.
   Ролик «Подключение» — макет окна подключения поверх настоящего экрана
   «Синхронизация» (решение владельца 30.11: оставить, пока окна нет в приложении).
   ===================================================================== */
window.FILM = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const APP = 'invest-app/index.html';
  const off = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 1440, H = 900;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const CUR = '<svg class="film-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.6L9.6 19z"/></svg><span class="film-ripple" aria-hidden="true"></span>';
  const INJECT = `.lab,.note{display:none!important}html,body{background:#0d0d11}*{scrollbar-width:none}*::-webkit-scrollbar{display:none}
    .film-typing{outline:2px solid #8f75ff!important;outline-offset:2px;box-shadow:0 0 0 4px rgba(124,92,255,.25)!important}`;

  /* ---------- камера и курсор ---------- */
  function engine(root, wait, frame) {
    const vp = $('.film-vp', root), cam = $('.film-cam', root), cur = $('.film-cur', root), rip = $('.film-ripple', root);
    let cx = W / 2, cy = H / 2, z = 1, px = W * .82, py = H * .86;
    const apply = (ms = 900) => {
      if (z >= 1) { const hw = W / 2 / z, hh = H / 2 / z; cx = clamp(cx, hw, W - hw); cy = clamp(cy, hh, H - hh); }
      const s = vp.clientWidth / W * z;
      cam.style.transition = ms ? `transform ${ms}ms cubic-bezier(.65,0,.35,1)` : 'none';
      cam.style.transform = `translate(${vp.clientWidth / 2 - cx * s}px, ${vp.clientHeight / 2 - cy * s}px) scale(${s})`;
    };
    /* координаты элемента приложения = координаты внутри окна iframe (он стоит в «мире» в точке 0,0) */
    const world = el => { const r = el.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height}; };
    const ro = new ResizeObserver(() => apply(0)); ro.observe(vp);
    const e = {
      q: s => frame.contentDocument && frame.contentDocument.querySelector(s),
      qa: s => frame.contentDocument ? [...frame.contentDocument.querySelectorAll(s)] : [],
      win: () => frame.contentWindow,
      view(x, y, zz, ms = 900) { cx = x; cy = y; z = zz; apply(ms); return wait(ms); },
      fit(ms = 900) { return e.view(W / 2, H / 2, 1, ms); },
      focus(el, zz = 1.4, ms = 900, dx = 0, dy = 0) { if (!el) return wait(ms); const r = world(el); return e.view(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy, zz, ms); },
      /* позиция — свойством translate, «нажатие» — scale: так нажатие не сдвигает курсор (урок Pastry) */
      curAt(x, y, ms = 0) { px = x; py = y; cur.style.transition = ms ? `translate ${ms}ms cubic-bezier(.65,0,.35,1), opacity .3s` : 'opacity .3s'; cur.style.translate = `${x}px ${y}px`; },
      async cur(el, ms = 800, fx = .5, fy = .55) { if (!el) return; const r = world(el); e.curAt(r.x + r.w * fx, r.y + r.h * fy, ms); await wait(ms + 120); },
      async click(el) {
        rip.style.translate = `${px}px ${py}px`; rip.classList.remove('on'); cur.classList.remove('press'); void rip.offsetWidth; rip.classList.add('on'); cur.classList.add('press');
        await wait(170); if (el) el.click(); await wait(220);
      },
      /* печать без фокуса: фокус не уводим со страницы сайта */
      async type(el, text, ms = 55) {
        if (!el) return; const W2 = frame.contentWindow;
        el.classList.add('film-typing'); el.value = '';
        for (const ch of text) { el.value += ch; el.dispatchEvent(new W2.Event('input', {bubbles: true})); await wait(ms + Math.random() * 35); }
        el.classList.remove('film-typing');
      },
      hover(el, on = true) { if (el) el.dispatchEvent(new frame.contentWindow.PointerEvent(on ? 'pointerover' : 'pointerout', {bubbles: true})); },
      hideCur() { cur.style.opacity = 0; },
      showCur() { cur.style.opacity = 1; },
      reset() { cx = W / 2; cy = H / 2; z = 1; apply(0); e.curAt(W * .82, H * .86); },
      stop() { ro.disconnect(); }
    };
    e.reset();
    return e;
  }

  /* ---------- окно подключения брокера (макет для ролика «Подключение») ---------- */
  const CX_CSS = `#cx{z-index:80}
    .cx-box{width:540px;padding:22px 22px 20px;overflow:hidden}
    .cx-top{display:flex;justify-content:space-between;gap:12px}.cx-top h3{font-size:18px}.cx-top .sub{font-size:12.5px;color:var(--dim);margin-top:3px}
    .cx-top .cx-x{width:30px;height:30px;display:grid;place-items:center;border-radius:8px;color:var(--dim)}
    .cx-steps{display:flex;gap:6px;margin:16px 0 18px}.cx-steps i{flex:1;height:4px;border-radius:4px;background:var(--line);transition:background .3s}
    .cx-box[data-step="1"] .cx-steps i:nth-child(1),.cx-box[data-step="2"] .cx-steps i:nth-child(-n+2),.cx-box[data-step="3"] .cx-steps i{background:var(--vertux)}
    .cx-s{display:none}.cx-box[data-step="1"] .cx-s[data-s="1"],.cx-box[data-step="2"] .cx-s[data-s="2"],.cx-box[data-step="3"] .cx-s[data-s="3"]{display:block;animation:cxIn .35s ease}
    @keyframes cxIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
    .cx-lbl{font-size:12px;font-weight:700;color:var(--muted);margin-bottom:9px}
    .cx-b{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--ink);text-align:left;margin-bottom:8px;transition:border-color .2s,box-shadow .2s}
    .cx-b b{display:block;font-size:14px}.cx-b small{display:block;font-size:12px;color:var(--dim);margin-top:2px}
    .cx-b .cx-tag{margin-left:auto;font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;background:var(--raised);color:var(--dim);white-space:nowrap}
    .cx-b .cx-tag.ok{background:color-mix(in srgb,var(--pos) 14%,transparent);color:var(--pos)}
    .cx-b.sel{border-color:var(--vertux);box-shadow:0 0 0 3px rgba(124,92,255,.22)}
    .cx-b.dis{opacity:.55}.cx-mono{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;background:var(--raised-2);color:var(--dim);font-weight:800}
    .cx-field{height:44px}.cx-field input{font-family:inherit;letter-spacing:.06em}
    .cx-note{display:flex;gap:9px;align-items:flex-start;margin-top:12px;font-size:12.5px;line-height:1.45;color:var(--muted)}.cx-note .i{color:var(--pos);flex:none;margin-top:1px}
    .cx-foot{display:flex;justify-content:flex-end;margin-top:18px}
    .cx-check{display:flex;align-items:center;gap:12px;padding:16px 4px;font-weight:700}
    .cx-spin{width:22px;height:22px;border-radius:50%;border:2.5px solid var(--line);border-top-color:var(--vertux);animation:cxSpin .8s linear infinite}@keyframes cxSpin{to{transform:rotate(360deg)}}
    .cx-found{display:none}.cx-box.found .cx-check{display:none}.cx-box.found .cx-found{display:block;animation:cxIn .35s ease}
    .cx-ok{display:flex;align-items:center;gap:10px;font-weight:800;margin-bottom:6px}.cx-ok .i{color:var(--pos)}
    .cx-acc{display:flex;align-items:center;gap:12px;padding:9px 2px;box-shadow:0 -1px 0 var(--line-soft);font-size:13.5px}.cx-acc .s{margin-left:auto;font-size:12px;color:var(--dim)}
    .cx-empty{display:flex;align-items:center;gap:14px;padding:16px 8px;color:var(--muted);font-size:13.5px}.cx-empty b{color:var(--text)}.cx-empty .s{font-size:12.5px;color:var(--dim);margin-top:2px}
    .cx-ghost{background:var(--raised-2)!important;color:var(--dim)!important}`;
  const ic = id => `<svg class="i"><use href="#${id}"/></svg>`;
  const CX_ACC = [['Основной учебный счёт', 'брокерский счёт'], ['Долгосрочный портфель', 'брокерский счёт'], ['Резерв', 'брокерский счёт'], ['Учебный ИИС', 'ИИС']];
  const CX_HTML = `<div class="modal-box cx-box" data-step="1">
    <div class="cx-top"><div><h3>Подключение брокера</h3><div class="sub">Доступ только для просмотра · данные остаются на этом компьютере</div></div><span class="cx-x">${ic('i-x')}</span></div>
    <div class="cx-steps"><i></i><i></i><i></i></div>
    <section class="cx-s" data-s="1"><div class="cx-lbl">Выберите брокера</div>
      <button class="cx-b" id="cx-tinv" type="button"><span class="tbank">Т</span><span><b>Т-Инвестиции</b><small>Счета, позиции, операции и котировки</small></span><span class="cx-tag ok">Доступно</span></button>
      <div class="cx-b dis"><span class="cx-mono">+</span><span><b>Другие брокеры</b><small>Расширение списка планируется, сроки пока не объявлены</small></span><span class="cx-tag">В планах</span></div></section>
    <section class="cx-s" data-s="2"><div class="cx-lbl">Брокерский ключ Т-Инвестиций</div>
      <label class="field cx-field">${ic('i-shield')}<input id="cx-key" placeholder="Вставьте ключ из приложения брокера"></label>
      <div class="cx-note">${ic('i-eye')}<span>Ключ с доступом только для просмотра. Он хранится на этом компьютере; Invest не отправляет торговые поручения.</span></div>
      <div class="cx-foot"><button class="btn btn-primary" id="cx-go" type="button">Проверить и подключить</button></div></section>
    <section class="cx-s" data-s="3"><div class="cx-check"><span class="cx-spin"></span>Проверяем ключ и ищем счета…</div>
      <div class="cx-found"><div class="cx-ok">${ic('i-ok')}Подключено · найдено 4 счёта</div>${CX_ACC.map(([n, t]) => `<div class="cx-acc"><span class="tbank">Т</span><span>${n}</span><span class="s">${t}</span></div>`).join('')}</div>
      <div class="cx-foot"><button class="btn btn-primary" id="cx-done" type="button">Готово</button></div></section>
  </div>`;

  /* ---------- сценарии (селекторы — из app/index.html и app/more.js) ---------- */
  const FILMS = {
    /* Трейлер для героя: обзор → терминал → события → Nexus AI (переходы — настоящим меню приложения) */
    tour: {
      screen: 'overview',
      async run(e, wait) {
        await wait(900);
        await e.focus(e.q('.kpis'), 1.22, 1100); await wait(1400);
        for (const [k, sel, zz] of [['terminal', '#charts', 1.08], ['events', '#cal', 1.3], ['ai', '#ai-chat', 1.15]]) {
          const b = e.q(`#nav button[data-go="${k}"]`);
          await Promise.all([e.focus(b, 1.5, 900, 260, 40), e.cur(b, 900)]); await e.click(b);
          await e.fit(800); await wait(500);
          await e.focus(e.q(sel), zz, 1100); await wait(1700);
        }
        await e.fit(1000); await wait(800);
      }
    },
    /* Обзор: период «Год» → цифры пересчитаны, график «Результат, ₽», ⓘ у результата */
    overview: {
      screen: 'overview',
      async run(e, wait) {
        await wait(700);
        const y = e.q('.seg[data-seg="period"] [data-v="1Y"]');
        await Promise.all([e.focus(y, 1.9, 1000, -40, 60), e.cur(y, 1000)]); await e.click(y);
        await e.focus(e.q('.kpis'), 1.22, 900); await wait(1500);
        const m = e.q('.seg[data-seg="mode"] [data-v="result"]');
        await Promise.all([e.focus(m, 1.8, 1000, -60, 70), e.cur(m, 1000)]); await e.click(m);
        await e.focus(m && m.closest('.card'), 1.15, 900); await wait(1700);
        const inf = e.q('[data-info="result"]');
        await Promise.all([e.focus(inf, 1.75, 1000, 70, 90), e.cur(inf, 1000)]); e.hover(inf); await wait(2600);
        e.hover(inf, false); await e.fit(1000); await wait(600);
      }
    },
    /* Терминал: инструмент из списка → новая вкладка, таймфрейм «1ч», два графика рядом */
    terminal: {
      screen: 'terminal',
      async run(e, wait) {
        await wait(800);
        const open = e.qa('#tabstrip [data-tab]').map(t => t.dataset.tab);
        const row = e.qa('#wl [data-wl]').find(b => !open.includes(b.dataset.wl)) || e.qa('#wl [data-wl]').find(b => !b.classList.contains('on'));
        await Promise.all([e.focus(row && row.closest('.wl'), 1.6, 1000), e.cur(row, 1000)]); await e.click(row);
        await wait(400);
        await e.focus(e.q('#tabstrip'), 1.7, 900, -120, 30); await wait(900);
        const h = e.q('.seg[data-seg="tf"] [data-v="1ч"]');
        await Promise.all([e.focus(h, 1.9, 900, 40, 50), e.cur(h, 900)]); await e.click(h);
        await e.focus(e.q('#charts'), 1.12, 900); await wait(1400);
        const two = e.q('.seg[data-seg="layout"] [data-v="2"]');
        await Promise.all([e.focus(two, 1.9, 900, -60, 50), e.cur(two, 900)]); await e.click(two);
        await e.fit(1000); await wait(2200);
      }
    },
    /* Уведомления: «+3 %» к цене → «Создать правило» → правило вверху списка */
    alerts: {
      screen: 'alerts',
      async run(e, wait) {
        await wait(800);
        const form = e.q('.form-card');
        await e.focus(form, 1.45, 1000, 0, -40);
        const q3 = e.q('#quick [data-q="3"]');
        await e.cur(q3, 900); await e.click(q3);
        const price = e.q('#alert-price'); if (price) { price.classList.add('film-typing'); await wait(900); price.classList.remove('film-typing'); }
        const btn = e.q('#create-rule');
        await Promise.all([e.focus(btn, 1.5, 900, 0, -80), e.cur(btn, 900, .5)]); await e.click(btn);
        await wait(400);
        const first = e.q('#rules .rule');
        await Promise.all([e.focus(first, 1.45, 1000, 120, 60), e.cur(first, 1000, .25)]); await wait(2400);
        await e.fit(1000); await wait(600);
      }
    },
    /* События: день с событиями → «Ближайшие даты» на этот день, новость → чтение рядом */
    events: {
      screen: 'events',
      async run(e, wait) {
        await wait(800);
        const all = e.qa('#cal button[data-k]'), ti = all.findIndex(b => b.classList.contains('today'));
        const day = all.find((b, i) => i > ti && b.querySelector('.dots')) || all.filter(b => b.querySelector('.dots')).pop();
        await Promise.all([e.focus(e.q('#cal'), 1.5, 1000), e.cur(day, 1000)]); await e.click(day);
        await e.focus(e.q('#agenda'), 1.5, 900); await wait(1600);
        const nw = e.qa('#news .nw')[1];
        /* прокручиваем только список внутри приложения: scrollIntoView в iframe двигал бы и страницу сайта */
        const list = e.q('#news');
        if (nw && list && list.scrollHeight > list.clientHeight) { list.scrollTop = Math.max(0, nw.offsetTop - list.offsetTop - 12); await wait(200); }
        await Promise.all([e.focus(nw, 1.55, 1000), e.cur(nw, 1000, .4)]); await e.click(nw);
        await e.focus(e.q('#reader'), 1.35, 1000); await wait(2600);
        await e.fit(1000); await wait(500);
      }
    },
    /* Nexus AI: новый разговор, вопрос печатается, ответ по портфелю */
    ai: {
      screen: 'ai',
      async run(e, wait) {
        await wait(800);
        const nb = e.q('#ai-new');
        await Promise.all([e.focus(nb, 1.7, 900, 120, 60), e.cur(nb, 900)]); await e.click(nb);
        const inp = e.q('#ai-input');
        await Promise.all([e.focus(inp, 1.55, 1000, 80, -140), e.cur(inp, 1000, .18)]); await e.click(null);
        await e.type(inp, 'Почему у меня просадка в ноябре?', 48);
        const send = e.q('#ai-form .send');
        await e.cur(send, 600); await e.click(send);
        await e.focus(e.q('#ai-chat'), 1.2, 1000); await wait(4200);
        await e.fit(1000); await wait(400);
      }
    },
    /* Подключение: МАКЕТ окна подключения поверх настоящего экрана «Синхронизация». В одобренном демо
       такого окна нет; шаги — по тексту сайта (брокерский ключ с доступом для просмотра хранится на
       компьютере). Перед боем сверить с настоящим мастером подключения в Nexus. */
    connect: {
      screen: 'sync',
      prep(e) {
        const d = e.win().document; if (!d || d.getElementById('cx')) return;
        const st = d.createElement('style'); st.textContent = CX_CSS; d.head.appendChild(st);
        const acc = e.q('#sync-acc'), card = acc && acc.closest('.card'), sub = card && card.querySelector('.card-head .sub');
        const ico = e.q('#hero-ico');
        e.cx = {acc: acc ? acc.innerHTML : '', sub: sub ? sub.textContent : '', ico: ico ? ico.innerHTML : ''};
        if (acc) acc.innerHTML = '<div class="cx-empty"><span class="tbank cx-ghost">Т</span><div><b>Брокер ещё не подключён</b><div class="s">Счета, позиции и операции появятся после подключения.</div></div></div>';
        if (sub) sub.textContent = 'нет подключённых счетов';
        if (ico) { ico.innerHTML = ic('i-plus'); ico.classList.add('cx-ghost'); }
        const ht = e.q('#hero-title'), hs = e.q('#hero-sub');
        if (ht) ht.textContent = 'Подключите брокера';
        if (hs) hs.textContent = 'Invest загрузит счета, позиции и историю операций';
        const m = d.createElement('div'); m.className = 'modal'; m.id = 'cx'; m.innerHTML = CX_HTML; d.body.appendChild(m);
      },
      async run(e, wait) {
        await wait(700);
        const acc = e.q('#sync-acc'), add = acc && acc.closest('.card').querySelector('.card-head .btn');
        await Promise.all([e.focus(acc && acc.closest('.card'), 1.4, 1000, 0, -30), e.cur(add, 1000)]); await e.click(null);
        const m = e.q('#cx'), box = m && m.querySelector('.cx-box'); if (!box) return;
        m.classList.add('on'); await e.focus(box, 2.3, 900, 0, 20);
        const tinv = e.q('#cx-tinv'); await e.cur(tinv, 800, .4); tinv.classList.add('sel'); await e.click(null); await wait(450);
        box.dataset.step = '2'; await wait(600);
        const key = e.q('#cx-key'); await e.cur(key, 700, .35); await e.click(null);
        await e.type(key, 't.' + '•'.repeat(30), 34);
        const go = e.q('#cx-go'); await e.cur(go, 700); await e.click(null);
        box.dataset.step = '3'; await e.focus(box, 2.3, 600, 0, 0); await wait(1500);
        box.classList.add('found'); await e.focus(box, 2.1, 700, 0, 10); await wait(2300);
        const done = e.q('#cx-done'); await e.cur(done, 700); await e.click(null);
        m.classList.remove('on');
        if (acc) acc.innerHTML = e.cx.acc;
        const sub = acc && acc.closest('.card').querySelector('.card-head .sub'); if (sub) sub.textContent = e.cx.sub;
        const ico = e.q('#hero-ico'); if (ico) { ico.innerHTML = e.cx.ico; ico.classList.remove('cx-ghost'); }
        await e.focus(acc && acc.closest('.card'), 1.35, 900, 0, -20); await wait(900);
        const b = e.q('#sync-now');
        await Promise.all([e.focus(b, 1.7, 900, -140, 60), e.cur(b, 900)]); await e.click(b);
        await e.focus(e.q('#hero-title') && e.q('#hero-title').closest('.card'), 1.3, 900); await wait(2400);
        await e.fit(1000); await wait(500);
      }
    },
    /* Синхронизация: «Синхронизировать» → «Всё синхронизировано · +2 операции» → журнал */
    sync: {
      screen: 'sync',
      async run(e, wait) {
        await wait(800);
        const b = e.q('#sync-now');
        await Promise.all([e.focus(b, 1.8, 1000, -120, 60), e.cur(b, 1000)]); await e.click(b);
        await e.focus(e.q('#hero-title') && e.q('#hero-title').closest('.card'), 1.3, 900); await wait(2300);
        const j = e.q('#journal');
        await Promise.all([e.focus(j, 1.5, 1000), e.cur(j && j.firstElementChild, 1000, .3)]); await wait(2200);
        await e.fit(1000); await wait(500);
      }
    }
  };

  /* ---------- разметка и запуск ---------- */
  const html = (k, cap = 'Настоящий интерфейс · учебные данные') => `<div class="film" data-film="${k}"><div class="film-vp"><div class="film-cam" style="width:${W}px;height:${H}px"><div class="film-scr"></div>${CUR}</div><div class="film-cut"></div><span class="film-cap">${cap}</span></div></div>`;

  function mountOne(root) {
    const def = FILMS[root.dataset.film]; if (!def || root._film) return; root._film = true;
    const scr = $('.film-scr', root), cut = $('.film-cut', root);
    let frame = null, tok = null, eng = null, near = false, seen = false;
    const kill = () => { if (tok) { tok.dead = true; tok.timers.forEach(clearTimeout); tok = null; } };
    const ready = (f, t) => new Promise((res, rej) => {
      let n = 0; const iv = setInterval(() => {
        if (t && t.dead) { clearInterval(iv); rej(new Error('stop')); return; }
        const w = f.contentWindow; n++;
        if (w && w.LAB && w.LAB.current) { clearInterval(iv); res(w); } else if (n > 120) { clearInterval(iv); rej(new Error('timeout')); }
      }, 80);
    });
    /* свежий запуск приложения — каждый круг ролика начинается с одинакового состояния */
    function load(t) {
      return new Promise((res, rej) => {
        if (!frame) { frame = document.createElement('iframe'); frame.className = 'film-frame'; frame.title = 'Ролик: новый Invest'; frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true'); scr.appendChild(frame); }
        const onload = () => {
          frame.removeEventListener('load', onload);
          try {
            /* ролик не интерактивный: фокус и scrollIntoView внутри iframe двигали бы страницу сайта и забирали клавиатуру */
            const W2 = frame.contentWindow; W2.HTMLElement.prototype.focus = function () {}; W2.Element.prototype.scrollIntoView = function () {};
            const d = frame.contentDocument, st = d.createElement('style'); st.textContent = INJECT; d.head.appendChild(st);
            d.documentElement.dataset.btn = 'pill';
            d.documentElement.dataset.motion = off() ? 'off' : 'on';
          } catch (err) { /* ок */ }
          ready(frame, t).then(w => { w.dispatchEvent(new Event('resize')); if (w.LAB.current !== def.screen) w.LAB.show(def.screen); res(w); }).catch(rej);
        };
        frame.addEventListener('load', onload);
        frame.src = APP + '?film=' + root.dataset.film + '&t=' + Date.now();
      });
    }
    async function play() {
      kill(); const t = tok = {dead: false, timers: []};
      const wait = ms => new Promise(res => { t.timers.push(setTimeout(() => { if (!t.dead) res(); }, ms)); });
      cut.classList.add('on');
      try {
        await load(t);
        if (eng) eng.stop(); eng = engine(root, wait, frame); eng.showCur();
        if (def.prep) { try { def.prep(eng); } catch (err) { /* ок */ } }
        await wait(650); if (t.dead) return;
        cut.classList.remove('on');
        await def.run(eng, wait);
        await wait(900);
        if (!t.dead && near) play();
      } catch (err) { if (err.message !== 'stop') console.warn('Ролик', root.dataset.film, err); }
    }
    async function still() {
      const t = tok = {dead: false, timers: []};
      cut.classList.add('on');
      try { await load(t); if (eng) eng.stop(); eng = engine(root, () => Promise.resolve(), frame); eng.hideCur(); setTimeout(() => cut.classList.remove('on'), 500); } catch (err) { /* ок */ }
    }
    /* играет, когда ролик заметно на экране; далеко за экраном — приложение выгружается.
       Трейлер в герое виден на первом экране лишь верхней частью — у него порог ниже (data-film-min) */
    const need = +(root.dataset.filmMin || .35);
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && en.intersectionRatio >= need) { near = true; if (off()) { if (!seen) { seen = true; still(); } } else if (!tok) play(); }
      else { near = false; kill(); }
    }, {threshold: [0, need]}).observe(root);
    new IntersectionObserver(([en]) => {
      if (!en.isIntersecting && frame) { kill(); frame.remove(); frame = null; seen = false; cut.classList.add('on'); }
    }, {rootMargin: '1400px 0px'}).observe(root);
    root._replay = () => { kill(); seen = false; if (near) { if (off()) { seen = true; still(); } else play(); } };
  }
  const mount = (el = document) => $$('[data-film]', el).forEach(mountOne);
  const replayAll = () => $$('[data-film]').forEach(r => r._replay && r._replay());
  return {html, mount, replayAll, FILMS};
})();
