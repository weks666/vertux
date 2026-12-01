/* Invest · лаборатория дизайна — остальные разделы: уведомления, сделки, аналитика, риск, терминал, Nexus AI, словарь.
   Все цифры — учебные примеры. Использует помощники из index.html (window.LAB). */
(() => {
const L = window.LAB; if (!L) return;
const {$, $$, fnum, rub, delta, avatar, icon, countTo, toast, show, reveal, segHandlers, initSeg, placeAll, NOTES, NOW_IMGS, INFO, DRAWERS, openDrawer, openCompany, openAlertFor, SECTION_ITEMS, motion, prng, COS, NAMES, unit, TAPE_SETS, MINUS} = L;
const content = $('.content');
const info = k => `<button class="info" data-info="${k}" aria-label="Что это?">${icon('i-info')}</button>`;
const seedOf = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0;
const raf2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
const scr = name => $(`.screen[data-screen="${name}"]`);
function addScreen(name, html) {
  const s = document.createElement('section');
  s.className = 'screen'; s.dataset.screen = name; s.innerHTML = html;
  content.appendChild(s); $$('.seg', s).forEach(initSeg);
  return s;
}
function growAll(name) { raf2(() => $$('.card', scr(name)).forEach(c => c.classList.add('grown'))); }
function countAll(root) {
  $$('[data-count]', root).forEach(el => { el.dataset.v = 0; const d = +el.dataset.d || 0, pre = el.dataset.pre || '', suf = el.dataset.suffix || '', sg = el.dataset.signed === '1'; countTo(el, +el.dataset.count, v => pre + fnum(v, d, sg) + suf, 900); });
}
const allInstr = () => { const m = new Map(); [...TAPE_SETS.mine.items, ...TAPE_SETS.fav.items, ...TAPE_SETS.idx.items].forEach(x => { if (!m.has(x[0])) m.set(x[0], [...x]); }); return m; };

Object.assign(INFO, {
  twr: {t: 'Доходность (TWR)', d: 'Доходность портфеля без влияния пополнений и выводов — честно сравнивается с индексом и вкладом.', calc: 'Π (1 + дневная доходность) − 1', src: 'ежедневные оценки портфеля'},
  sharpe: {t: 'Коэффициент Шарпа', d: 'Сколько доходности приходится на единицу риска. Больше 1 — хорошо, меньше 0 — хуже безрисковой ставки.', calc: '(доходность − ключевая ставка) ÷ волатильность', src: 'годовые величины'},
  closed: {t: 'Закрытые позиции', d: 'Сколько позиций полностью закрыто за период и сколько из них в плюсе.', more: false},
  closedres: {t: 'Результат по закрытым', d: 'Итог по закрытым позициям с комиссиями. Открытые позиции сюда не входят.', calc: 'Σ (продажа − покупка) − комиссии · FIFO'},
  wf: {t: 'Откуда результат', d: 'Как стоимость дошла от начала периода до конца: что принесли пополнения, а что — рынок.', more: false},
  heat: {t: 'Доходность по месяцам', d: 'Каждая клетка — доходность месяца без влияния пополнений. Зелёный — плюс, красный — минус, насыщенность — сила.', more: false},
  uw: {t: 'Просадки', d: 'Насколько стоимость была ниже предыдущего максимума в каждый день. Ноль — новый максимум.', more: false},
  rr: {t: 'Риск / прибыль (R/R)', d: 'Во сколько раз потенциальная прибыль больше возможного убытка. Обычно ищут от 2 и выше.', calc: '|цель − вход| ÷ |вход − стоп|'},
  margin: {t: 'Обеспечение счёта', d: 'Сколько денег брокер держит как гарантию по фьючерсам и маржинальным позициям и сколько свободно.', more: false},
  treemap: {t: 'Карта рынка', d: 'Размер плитки — доля в портфеле, цвет — изменение за день. Нажмите — откроется анализ компании.', more: false},
  season: {t: 'Сезонность', d: 'Средняя доходность инструмента в каждом месяце за последние годы. Это статистика, а не прогноз.', more: false}
});

/* =====================================================================
   Колокольчик уведомлений (в верхней панели)
   ===================================================================== */
const BELL = [
  {type: 'price', ic: 'i-bell', t: 'LKOH пересёк 7 000,00 снизу вверх', s: 'Правило «пересечение» · отправлено в Telegram', tm: '11:42', day: 'Сегодня', unread: true, go: 'alerts'},
  {type: 'event', ic: 'i-cal', t: 'Завтра купон по ОФЗ 26238 — 35,40 ₽', s: 'Учебный ИИС · 160 облигаций', tm: '10:00', day: 'Сегодня', unread: true, go: 'events'},
  {type: 'sync', ic: 'i-refresh', t: 'Синхронизация: +33 новые операции', s: 'Основной учебный счёт', tm: '09:12', day: 'Сегодня', unread: true, go: 'sync'},
  {type: 'price', ic: 'i-bell', t: 'SBER поднялся выше 300,00', s: 'Доставлено в Telegram', tm: '16:05', day: 'Вчера', unread: false, go: 'alerts'},
  {type: 'news', ic: 'i-book', t: 'Яндекс: совет директоров рассмотрит дивиденды', s: 'Новость по вашей позиции', tm: '14:30', day: 'Вчера', unread: false, go: 'events'},
  {type: 'sys', ic: 'i-spark', t: 'Invest обновлён до 0.6.58', s: 'Новый график и уведомления', tm: '09:00', day: 'Вчера', unread: false, go: null}
];
const BELL_IC = {price: 'ic-price', event: 'ic-event', news: 'ic-news', sync: 'ic-sync', sys: 'ic-sys'};
const BELL_F = {all: () => true, price: n => n.type === 'price', event: n => n.type === 'event' || n.type === 'news', sys: n => n.type === 'sync' || n.type === 'sys'};
let bellFilter = 'all';
const bellPanel = $('#bell-panel');
function updateBadge(bump) {
  const n = BELL.filter(x => x.unread).length, b = $('#bell-badge');
  b.textContent = n; b.hidden = !n;
  if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
function bellList() {
  const items = BELL.map((n, i) => ({...n, i})).filter(BELL_F[bellFilter]);
  let day = '', h = '';
  items.forEach(n => {
    if (n.day !== day) { day = n.day; h += `<div class="bp-day">${day}</div>`; }
    h += `<button class="bp-item ${n.unread ? '' : 'read'}" data-bi="${n.i}"><span class="ic ${BELL_IC[n.type]}">${icon(n.ic)}</span><span><b>${n.t}</b><small>${n.s}</small></span><span class="tm">${n.tm}${n.unread ? '<i class="un"></i>' : ''}</span></button>`;
  });
  $('.bp-list', bellPanel).innerHTML = h || `<div class="empty-line" style="padding:20px 12px">${icon('i-check')}Здесь пусто.</div>`;
}
function renderBell() {
  bellPanel.innerHTML = `<div class="bp-head"><h3>Уведомления</h3><button class="btn btn-sm btn-ghost" id="bell-read">Прочитать все</button><button class="btn btn-icon btn-sm btn-ghost" data-drawer="settings" title="Настройки">${icon('i-gear')}</button></div>
    <div class="bp-filter"><div class="seg seg-sm seg-full" data-seg="bellf"><button data-v="all" ${bellFilter === 'all' ? 'aria-pressed="true"' : ''}>Все</button><button data-v="price" ${bellFilter === 'price' ? 'aria-pressed="true"' : ''}>Цены</button><button data-v="event" ${bellFilter === 'event' ? 'aria-pressed="true"' : ''}>События</button><button data-v="sys" ${bellFilter === 'sys' ? 'aria-pressed="true"' : ''}>Система</button><span class="thumb"></span></div></div>
    <div class="bp-list"></div>
    <div class="bp-foot"><span>Уведомления Windows</span><label class="switch"><input type="checkbox" checked><span></span></label></div>
    <div class="bp-foot" style="border-top:0;padding-top:0"><button class="btn btn-sm btn-block" data-bell-go="alerts">Все ценовые уведомления${icon('i-right', 'i i-sm')}</button></div>`;
  const seg = $('.seg', bellPanel); initSeg(seg); raf2(() => L.placeThumb(seg));
  bellList();
}
segHandlers.bellf = v => { bellFilter = v; bellList(); };
$('#bell-btn').addEventListener('click', e => {
  e.stopPropagation();
  const was = bellPanel.hidden; L.closeMenus(); L.hideInfo(); L.closeDrawer();
  bellPanel.hidden = !was;
  if (!bellPanel.hidden) renderBell();
});
document.addEventListener('click', e => { if (!bellPanel.hidden && !e.target.closest('#bell-panel') && !e.target.closest('#bell-btn')) bellPanel.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') bellPanel.hidden = true; });
bellPanel.addEventListener('click', e => {
  const it = e.target.closest('[data-bi]'), all = e.target.closest('#bell-read'), go = e.target.closest('[data-bell-go]');
  if (all) { BELL.forEach(n => n.unread = false); updateBadge(); bellList(); toast('Все уведомления прочитаны'); return; }
  if (go) { bellPanel.hidden = true; show(go.dataset.bellGo); return; }
  if (it) {
    const n = BELL[+it.dataset.bi]; n.unread = false; updateBadge(); bellPanel.hidden = true;
    if (n.go) show(n.go); else toast(n.t);
  }
});
updateBadge();
// одно «живое» уведомление через 25 секунд — показать, как колокольчик реагирует
setTimeout(() => {
  BELL.unshift({type: 'price', ic: 'i-bell', t: 'YDEX поднялся выше 4 100,00', s: 'Правило сработало · отправлено в Telegram', tm: 'сейчас', day: 'Сегодня', unread: true, go: 'alerts'});
  updateBadge(true);
  const b = $('#bell-btn'); b.classList.remove('ring'); void b.offsetWidth; if (motion()) b.classList.add('ring');
  if (!bellPanel.hidden) bellList();
}, 25000);

/* =====================================================================
   Период и даты в верхней панели — общие для всех разделов
   ===================================================================== */
const datePop = $('#date-pop');
const PRESETS = [['1W', 'Неделя'], ['1M', 'Месяц'], ['3M', '3 месяца'], ['YTD', 'С начала года'], ['1Y', 'Год'], ['ALL', 'Всё время']];
function renderDatePop() {
  datePop.innerHTML = `<h4>Быстрый выбор</h4><div class="chips" style="margin-bottom:12px">${PRESETS.map(([v, n]) => `<button class="chip" data-pp="${v}">${n}</button>`).join('')}</div>
    <h4>Свой период</h4><div class="dp-grid"><label>С<input type="date" id="dp-from" value="2026-10-28" max="2026-11-28"></label><label>По<input type="date" id="dp-to" value="2026-11-28" max="2026-11-28"></label></div>
    <div class="dp-acts"><button class="btn btn-sm btn-ghost" data-dp-close>Отмена</button><button class="btn btn-sm btn-primary" data-dp-apply>Применить</button></div>
    <p class="foot-note">${icon('i-info')}Период общий для всех разделов: обзора, аналитики, сделок и календаря.</p>`;
}
$('#date-btn').addEventListener('click', e => { e.stopPropagation(); const was = datePop.hidden; L.closeMenus(); bellPanel.hidden = true; datePop.hidden = !was; if (!datePop.hidden) renderDatePop(); });
datePop.addEventListener('click', e => {
  const p = e.target.closest('[data-pp]'), ap = e.target.closest('[data-dp-apply]'), cl = e.target.closest('[data-dp-close]');
  if (p) { const v = p.dataset.pp === 'YTD' ? '1Y' : p.dataset.pp; L.setSeg('period', v); segHandlers.period(v); datePop.hidden = true; if (p.dataset.pp === 'YTD') toast('С начала года (в демо — как «Год»)'); }
  if (ap) {
    const f = $('#dp-from').value, t = $('#dp-to').value;
    if (!f || !t || f > t) { toast('Проверьте даты: «С» должно быть раньше «По»'); return; }
    const fmt = s => s.split('-').reverse().join('.');
    $$('#topbar [data-seg="period"] button').forEach(b => b.setAttribute('aria-pressed', 'false')); L.placeThumb($('#topbar [data-seg="period"]'));
    $('#date-lbl').textContent = `${fmt(f)} — ${fmt(t)}`; $('#period-reset').hidden = false;
    datePop.hidden = true; toast(`Свой период: ${fmt(f)} — ${fmt(t)} (в демо цифры не пересчитываются)`);
  }
  if (cl) datePop.hidden = true;
});
document.addEventListener('click', e => { if (!datePop.hidden && !e.target.closest('#date-pop') && !e.target.closest('#date-btn')) datePop.hidden = true; });
$('#period-reset').addEventListener('click', () => { L.setSeg('period', '1M'); segHandlers.period('1M'); toast('Период: месяц'); });

/* =====================================================================
   Сделки и операции
   ===================================================================== */
const OPS = [
  {d: '2026-11-28', t: '16:05', tk: 'SBER', acc: 'Основной учебный счёт', op: 'buy', q: 200, px: 305.12, sum: -61024, fee: -18.31},
  {d: '2026-11-28', t: '11:40', tk: 'LKOH', acc: 'Основной учебный счёт', op: 'sell', q: 10, px: 7012.5, sum: 70125, fee: -21.04},
  {d: '2026-11-27', t: '02:33', name: 'Вывод средств', acc: 'Основной учебный счёт', op: 'out', sum: -10000, fee: 0},
  {d: '2026-11-26', t: '19:00', tk: 'SiZ6', acc: 'Основной учебный счёт', op: 'vm', name: 'Вариационная маржа', sum: 1840, fee: 0},
  {d: '2026-11-26', t: '02:33', tk: 'SiZ6', acc: 'Основной учебный счёт', op: 'buy', q: 2, px: 98450, u: ' п.', sum: 0, fee: -20},
  {d: '2026-11-25', t: '07:21', tk: 'GAZP', acc: 'Основной учебный счёт', op: 'buy', q: 2500, px: 144, sum: -360000, fee: -144},
  {d: '2026-11-24', t: '10:00', tk: 'ОФЗ 26238', acc: 'Учебный ИИС', op: 'coupon', name: 'Купон', sum: 5664, fee: 0},
  {d: '2026-11-20', t: '12:00', name: 'Пополнение', acc: 'Основной учебный счёт', op: 'in', sum: 150000, fee: 0},
  {d: '2026-11-18', t: '12:09', tk: 'LKOH', acc: 'Основной учебный счёт', op: 'sell', q: 100, px: 7155.46, sum: 715546, fee: -286},
  {d: '2026-11-18', t: '07:21', tk: 'YDEX', acc: 'Основной учебный счёт', op: 'sell', q: 20, px: 4225.02, sum: 84500.4, fee: -34},
  {d: '2026-11-14', t: '11:15', tk: 'SBER', acc: 'Долгосрочный портфель', op: 'buy', q: 1000, px: 288.1, sum: -288100, fee: -86.43},
  {d: '2026-11-10', t: '00:00', name: 'Обслуживание счёта', acc: 'Основной учебный счёт', op: 'fee', sum: -299, fee: 0}
];
const OPN = {buy: ['Покупка', 'op-buy'], sell: ['Продажа', 'op-sell'], in: ['Пополнение', 'op-cash'], out: ['Вывод', 'op-cash'], coupon: ['Купон', 'op-cash'], vm: ['Вар. маржа', 'op-vm'], fee: ['Комиссия', 'op-fee']};
const OPIC = {in: 'i-download', out: 'i-upload', fee: 'i-receipt', vm: 'i-swap', coupon: 'i-download'};
const OPF = {all: () => true, trade: o => o.op === 'buy' || o.op === 'sell', cash: o => o.op === 'in' || o.op === 'out', income: o => o.op === 'coupon' || o.op === 'vm', fee: o => o.op === 'fee' || (o.fee && o.fee < 0)};
const dLong = new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long'});
let opsFilter = 'all', opsQ = '', dealsTab = 'ops';
const CLOSED = [
  ['YDEX', 'Яндекс', 3, '02 окт → 18 нояб', 47, 3824.8, 4225.02, 8004.8, 4.6],
  ['SBER', 'Сбербанк', 2, '15 окт → 21 нояб', 37, 296.9, 299.74, 2838, 1.0],
  ['MOEX', 'Мосбиржа', 1, '03 нояб → 19 нояб', 16, 196.24, 197.89, 412, 0.8],
  ['GAZP', 'Газпром', 2, '20 окт → 12 нояб', 23, 142.1, 142.24, 287.76, 0.1],
  ['SiZ6', 'Фьючерс USD/RUB', 3, '06 нояб → 24 нояб', 18, 98120, 97914, -412, -0.4],
  ['LKOH', 'ЛУКОЙЛ', 1, '01 окт → 18 нояб', 48, 7942.33, 7155.46, -78687, -9.9]
];
addScreen('deals', `
  <header class="page-head">
    <div><h1>Сделки и операции</h1><p class="sub">Все движения по счетам и результаты закрытых позиций.</p></div>
    <div class="head-actions"><button class="btn" data-toast="Файл с операциями сохранён (демо)">${icon('i-download')}Выгрузить</button></div>
  </header>
  <div class="kpi3">
    <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-check')}</span><span class="kpi-label">Закрыто позиций</span>${info('closed')}</div>
      <div class="kpi-value" data-count="12">0</div>
      <div class="kpi-foot"><span class="delta up">${icon('i-up')}9 в плюсе</span><span class="delta down">${icon('i-down')}3 в минусе</span></div>
      <div class="split"><i style="--w:75%;background:var(--pos)"></i><i style="--w:25%;background:var(--neg)"></i></div></article>
    <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-trend')}</span><span class="kpi-label">Результат по закрытым</span>${info('closedres')}</div>
      <div class="kpi-value neg" data-count="-67556.44" data-d="2" data-signed="1" data-suffix=" ₽">0</div>
      <div class="kpi-foot">${delta(-1.13)}в среднем ${rub(-5629.7, 2, true)} на позицию</div></article>
    <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-receipt')}</span><span class="kpi-label">Комиссии</span>${info('fee')}</div>
      <div class="kpi-value" data-count="2741" data-suffix=" ₽">0</div>
      <div class="kpi-foot"><span class="delta flat">0,05%</span>от стоимости портфеля</div></article>
  </div>
  <article class="card" data-sk="list">
    <div class="tabs-line">
      <div class="seg" data-seg="dealtab"><button data-v="ops" aria-pressed="true">Операции</button><button data-v="closed">Закрытые позиции</button><span class="thumb"></span></div>
      <div class="filters" id="ops-filters">
        <label class="field">${icon('i-search', 'i dim')}<input id="ops-q" placeholder="Тикер, название или тип"></label>
        <div class="chips" id="ops-chips">
          <button class="chip" data-f="all" aria-pressed="true">Все</button><button class="chip" data-f="trade">Сделки</button><button class="chip" data-f="cash">Пополнения и выводы</button><button class="chip" data-f="income">Купоны и маржа</button><button class="chip" data-f="fee">Комиссии</button>
        </div>
      </div>
    </div>
    <div id="ops-view">
      <div class="ops-head"><span></span><span>Инструмент · счёт</span><span>Операция</span><span>Количество</span><span>Цена</span><span>Сумма</span><span>Комиссия</span><span></span></div>
      <div id="ops-list"></div>
    </div>
    <div id="closed-view" hidden>
      <div class="cl-head"><span></span><span>Инструмент</span><span>Период</span><span class="r">Держали</span><span class="r">Ср. покупка</span><span class="r">Ср. продажа</span><span>Результат</span><span class="r">%</span></div>
      <div id="closed-list"></div>
    </div>
  </article>`);
function opRow(o, i) {
  const [lbl, cls] = OPN[o.op], name = o.tk ? o.tk : o.name;
  const ic = o.tk ? avatar(o.tk.split(' ')[0] === 'ОФЗ' ? 'ОФЗ' : o.tk) : `<span class="ic-sq">${icon(OPIC[o.op])}</span>`;
  const sumCls = o.sum > 0 ? 'pos' : o.sum < 0 ? '' : 'dim';
  return `<button class="op-row" data-op="${i}">${ic}<span class="nm"><b>${name}</b><small>${o.tk && NAMES[o.tk] ? NAMES[o.tk] + ' · ' : ''}${o.acc}</small></span><span><span class="op-chip ${cls}">${lbl}</span></span><span class="q">${o.q ? fnum(o.q) + (o.u ? ' конт.' : ' шт.') : '—'}</span><span class="pr">${o.px ? fnum(o.px, 2) + (o.u || ' ₽') : '—'}</span><span class="sum ${sumCls}">${o.sum ? rub(o.sum, 2, true) : '0 ₽'}</span><span class="fee">${o.fee ? rub(o.fee, 2) : '—'}</span><span class="chev">${icon('i-right', 'i i-sm')}</span></button>`;
}
function renderOps() {
  const q = opsQ.trim().toLowerCase();
  const list = OPS.map((o, i) => ({...o, i})).filter(o => OPF[opsFilter](o) && (!q || `${o.tk || ''} ${o.name || ''} ${NAMES[o.tk] || ''} ${OPN[o.op][0]} ${o.acc}`.toLowerCase().includes(q)));
  let day = '', h = '';
  list.forEach(o => {
    if (o.d !== day) {
      day = o.d;
      const same = list.filter(x => x.d === day), tot = same.reduce((a, x) => a + x.sum, 0);
      const dd = new Date(day + 'T12:00'), lbl = day === '2026-11-28' ? 'Сегодня · ' + dLong.format(dd) : day === '2026-11-27' ? 'Вчера · ' + dLong.format(dd) : dLong.format(dd);
      h += `<div class="day-h"><span>${lbl}</span><span>${same.length} ${same.length === 1 ? 'операция' : same.length < 5 ? 'операции' : 'операций'} · ${rub(tot, 0, true)}</span></div>`;
    }
    h += opRow(o, o.i);
  });
  $('#ops-list').innerHTML = h || `<div class="empty-line">${icon('i-search')}Ничего не нашлось — смените фильтр.</div>`;
}
function renderClosed() {
  const mx = Math.max(...CLOSED.map(c => Math.abs(c[7])));
  $('#closed-list').innerHTML = CLOSED.map(([tk, nm, n, per, days, buy, sell, res, pc]) => `<div class="cl-row">${avatar(tk)}<span class="nm"><b class="tick">${tk}</b><small class="dim" style="display:block;font-size:11.5px">${nm} · ${n} ${n === 1 ? 'сделка' : 'сделки'}</small></span><span class="dim">${per}</span><span class="r dim">${days} дн.</span><span class="r">${fnum(buy, 2)}</span><span class="r">${fnum(sell, 2)}</span><span style="display:grid;grid-template-columns:minmax(60px,1fr) auto;gap:10px;align-items:center"><span class="dvg"><i class="${res >= 0 ? 'p' : 'n'}" style="--w:${Math.abs(res) / mx * 50}%"></i></span><b class="${res >= 0 ? 'pos' : 'neg'}" style="white-space:nowrap">${rub(res, 2, true)}</b></span><span class="r">${delta(pc, 1)}</span></div>`).join('') + `<div class="src-line"><span class="sp"></span>6 инструментов · 12 закрытых позиций · итог <b class="neg" style="margin-left:4px">${rub(-67556.44, 2, true)}</b></div>`;
}
segHandlers.dealtab = v => {
  dealsTab = v;
  $('#ops-view').hidden = v !== 'ops'; $('#closed-view').hidden = v !== 'closed'; $('#ops-filters').style.visibility = v === 'ops' ? '' : 'hidden';
  if (v === 'closed') { const c = $('#closed-view').closest('.card'); c.classList.remove('grown'); raf2(() => c.classList.add('grown')); }
};
$('#ops-chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; opsFilter = c.dataset.f; $$('#ops-chips .chip').forEach(x => x.setAttribute('aria-pressed', x === c ? 'true' : 'false')); renderOps(); });
$('#ops-q').addEventListener('input', e => { opsQ = e.target.value; renderOps(); });
$('#ops-list').addEventListener('click', e => {
  const r = e.target.closest('[data-op]'); if (!r) return;
  const o = OPS[+r.dataset.op], [lbl] = OPN[o.op], name = o.tk || o.name;
  const ex = o.q ? `<h4>Исполнения</h4>${(o.q >= 1000 ? [Math.round(o.q * .6), o.q - Math.round(o.q * .6)] : [o.q]).map((q, k) => `<div class="kv">${icon('i-ok')}<span>${o.t}:${String(k * 7 + 4).padStart(2, '0')} · ${fnum(q)} ${o.u ? 'конт.' : 'шт.'}</span><span>${fnum(o.px, 2)}${o.u || ' ₽'}</span></div>`).join('')}` : '';
  DRAWERS.op = [`${lbl} · ${name}`, `<div style="display:flex;align-items:center;gap:12px;margin:14px 0 6px">${o.tk ? avatar(o.tk.split(' ')[0] === 'ОФЗ' ? 'ОФЗ' : o.tk) : `<span class="ic-sq">${icon(OPIC[o.op])}</span>`}<div><b style="font-size:20px" class="${o.sum > 0 ? 'pos' : ''}">${o.sum ? rub(o.sum, 2, true) : '0 ₽'}</b><div class="dim" style="font-size:12px">${dLong.format(new Date(o.d + 'T12:00'))}, ${o.t} мск</div></div></div>
    <h4>Операция</h4>
    <div class="kv">${icon('i-wallet')}<span>Счёт</span><span>${o.acc}</span></div>
    <div class="kv">${icon('i-receipt')}<span>Тип</span><span>${lbl}</span></div>
    ${o.q ? `<div class="kv">${icon('i-layers')}<span>Количество</span><span>${fnum(o.q)} ${o.u ? 'конт.' : 'шт.'}</span></div><div class="kv">${icon('i-chart')}<span>Цена</span><span>${fnum(o.px, 2)}${o.u || ' ₽'}</span></div>` : ''}
    <div class="kv">${icon('i-minus')}<span>Комиссия</span><span>${o.fee ? rub(o.fee, 2) : 'нет'}</span></div>
    ${ex}
    <h4>Статус</h4><p><span class="status"><span class="dot ok"></span>Исполнено</span> · сверено с отчётом брокера</p>
    ${o.tk && COS[o.tk] ? `<button class="btn btn-block" data-drawer-co="${o.tk}">${icon('i-building')}Анализ компании ${o.tk}</button>` : ''}`];
  openDrawer('op');
});
document.addEventListener('click', e => { const b = e.target.closest('[data-drawer-co]'); if (b) { L.closeDrawer(); openCompany(b.dataset.drawerCo); } });
renderOps(); renderClosed();
reveal.deals = () => { countAll(scr('deals')); growAll('deals'); };

/* =====================================================================
   Аналитика
   ===================================================================== */
const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const HEAT = (() => { const r = prng(4242), o = {}; [2024, 2025, 2026].forEach(y => { o[y] = MONTHS.map((_, m) => (y === 2026 && m === 11) ? null : +((r() - .42) * 6).toFixed(1)); }); o[2026][10] = 0.1; return o; })();
const heatColor = v => v === null ? '' : `background:color-mix(in srgb,${v >= 0 ? 'var(--pos)' : 'var(--neg)'} ${Math.min(78, 14 + Math.abs(v) * 16)}%,#15151a)`;
const TRADES = CLOSED.map(([tk, nm, n, per, days, buy, sell, res, pc]) => ({tk, nm, n, days, res, pc, best: res > 0 ? res * .62 : res * .2, worst: res > 0 ? -Math.abs(res) * .08 : res * .8}));
let anaTab = 'perf', tradeSel = 0, instrSel = 'SBER';
addScreen('analytics', `
  <header class="page-head">
    <div><h1>Аналитика</h1><p class="sub">Доходность и риск портфеля, результаты сделок, инструменты и карта рынка.</p></div>
    <div class="seg" data-seg="anatab"><button data-v="perf" aria-pressed="true">Доходность и риск</button><button data-v="trades">Результаты сделок</button><button data-v="instr">Анализ инструмента</button><button data-v="map">Карта рынка</button><span class="thumb"></span></div>
  </header>
  <div data-ana="perf">
    <div class="kpi5">
      <article class="card kpi mini-kpi kpi-hero"><div class="kpi-top"><span class="ico">${icon('i-trend')}</span><span class="kpi-label">Доходность</span>${info('twr')}</div><div class="kpi-value pos" data-count="0.11" data-d="2" data-signed="1" data-suffix="%">0</div><div class="kpi-foot">${delta(0.04)}к индексу за месяц</div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-wallet')}</span><span class="kpi-label">Результат</span>${info('result')}</div><div class="kpi-value pos" data-count="6652.56" data-d="2" data-signed="1" data-suffix=" ₽">0</div><div class="kpi-foot">без пополнений</div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-activity')}</span><span class="kpi-label">Волатильность</span>${info('vol')}</div><div class="kpi-value" data-count="0.19" data-d="2" data-suffix="%">0</div><div class="kpi-foot"><span class="delta flat">низкая</span></div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-drop')}</span><span class="kpi-label">Макс. просадка</span>${info('dd')}</div><div class="kpi-value neg" data-count="-1.26" data-d="2" data-signed="1" data-suffix="%">0</div><div class="kpi-foot">восстановлена за 9 дней</div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-gauge')}</span><span class="kpi-label">Коэф. Шарпа</span>${info('sharpe')}</div><div class="kpi-value" data-count="0.84" data-d="2">0</div><div class="kpi-foot">${delta(0.12, 2, '')}к прошлому месяцу</div></article>
    </div>
    <div class="grid-main">
      <article class="card"><div class="card-head"><div><div class="ttl-row"><h3>Откуда результат</h3>${info('wf')}</div><div class="sub">29 окт. — 28 нояб. 2026 · все счета</div></div></div><div class="wf" id="wf"></div><div class="wf-axis" id="wf-axis"></div></article>
      <article class="card"><div class="card-head"><div><h3>Проверка данных</h3><div class="sub">насколько можно доверять цифрам</div></div></div>
        <div class="kv">${icon('i-ok')}<span>Оценка на начало периода</span><span>сохранена</span></div>
        <div class="kv">${icon('i-ok')}<span>Оценка на конец периода</span><span>сохранена</span></div>
        <div class="kv">${icon('i-ok')}<span>Пополнения и выводы</span><span>сверены</span></div>
        <div class="kv"><svg class="i" style="color:var(--warn)"><use href="#i-clock"/></svg><span>Денежная сверка с брокером</span><span>в работе</span></div>
        <div class="kv" style="border-bottom:0">${icon('i-ok')}<span>Не объяснено</span><span>0 ₽</span></div>
        <button class="btn btn-block" style="margin-top:10px" data-toast="Nexus AI готовит объяснение (демо)">${icon('i-spark')}Объяснить результат</button>
      </article>
    </div>
    <div class="grid-main" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)">
      <article class="card"><div class="card-head"><div><div class="ttl-row"><h3>Доходность по месяцам</h3>${info('heat')}</div><div class="sub">без влияния пополнений</div></div></div><div class="heat" id="heat"></div></article>
      <article class="card uw"><div class="card-head"><div><div class="ttl-row"><h3>Просадки</h3>${info('uw')}</div><div class="sub">ниже предыдущего максимума</div></div><span class="delta down">${icon('i-down')}макс. 1,26%</span></div><svg id="uw" viewBox="0 0 600 150" preserveAspectRatio="none"></svg><div class="x-labels" style="padding-right:0"><span>29 окт.</span><span>8 нояб.</span><span>18 нояб.</span><span>28 нояб.</span></div></article>
    </div>
  </div>
  <div data-ana="trades" hidden>
    <div class="kpi3">
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-receipt')}</span><span class="kpi-label">Итог по инструментам</span>${info('closedres')}</div><div class="kpi-value neg" data-count="-67556.44" data-d="2" data-signed="1" data-suffix=" ₽">0</div><div class="kpi-foot">6 инструментов · RUB</div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-up')}</span><span class="kpi-label">В плюсе</span></div><div class="kpi-value pos" data-count="11542.56" data-d="2" data-signed="1" data-suffix=" ₽">0</div><div class="kpi-foot">4 инструмента</div></article>
      <article class="card kpi mini-kpi"><div class="kpi-top"><span class="ico">${icon('i-down')}</span><span class="kpi-label">В минусе</span></div><div class="kpi-value neg" data-count="-79099" data-d="0" data-signed="1" data-suffix=" ₽">0</div><div class="kpi-foot">2 инструмента · больше всего LKOH</div></article>
    </div>
    <div class="grid-main">
      <article class="card"><div class="card-head"><div><h3>Результат по инструментам</h3><div class="sub">закрытые позиции и вариационная маржа · нажмите на строку</div></div></div><div class="ibars" id="ibars"></div></article>
      <article class="card" id="trade-detail"></article>
    </div>
  </div>
  <div data-ana="instr" hidden>
    <div class="tabs-line"><div class="seg" data-seg="instr"><button data-v="SBER" aria-pressed="true">SBER</button><button data-v="GAZP">GAZP</button><button data-v="LKOH">LKOH</button><button data-v="YDEX">YDEX</button><span class="thumb"></span></div><div class="head-actions"><button class="btn btn-sm" data-instr-act="co">${icon('i-building', 'i i-sm')}Анализ компании</button><button class="btn btn-sm" data-instr-act="alert">${icon('i-bell', 'i i-sm')}Уведомление</button></div></div>
    <div class="grid-main">
      <article class="card ichart"><div class="card-head"><div><h3 id="ic-title">Цена и объём</h3><div class="sub">последние 3 месяца, дневные данные</div></div><span id="ic-delta"></span></div><svg id="ic-svg" viewBox="0 0 700 220" preserveAspectRatio="none"></svg></article>
      <article class="card"><div class="card-head"><h3>За 3 месяца</h3></div><div id="ic-stats"></div></article>
    </div>
    <article class="card"><div class="card-head"><div><div class="ttl-row"><h3>Сезонность</h3>${info('season')}</div><div class="sub">средняя доходность по месяцам за 5 лет</div></div></div><div class="season" id="season"></div></article>
  </div>
  <div data-ana="map" hidden>
    <article class="card"><div class="card-head"><div><div class="ttl-row"><h3>Карта портфеля</h3>${info('treemap')}</div><div class="sub">размер — доля в портфеле, цвет — изменение за день</div></div><div class="legend2"><span><i style="background:color-mix(in srgb,var(--neg) 70%,#15151a)"></i>−2%</span><span><i style="background:#2a2a30"></i>0</span><span><i style="background:color-mix(in srgb,var(--pos) 70%,#15151a)"></i>+2%</span></div></div><div class="treemap" id="treemap"></div></article>
  </div>`);
function renderWF() {
  const steps = [['Стоимость в начале', 5842577.44, 'base'], ['Пополнения − выводы', 125000, 'flow'], ['Заработал рынок', 6652.56, 'mkt'], ['Стоимость в конце', 5974230, 'base']];
  const lo = 5780000, hi = 5995000, pct = v => (v - lo) / (hi - lo) * 100;
  let run = 0, h = '';
  steps.forEach(([lbl, v, t], k) => {
    let b, top;
    if (t === 'base') { b = 0; top = pct(v); run = v; } else { b = pct(run); top = pct(run + v); run += v; }
    const height = Math.max(1.6, top - b), col = t === 'base' ? 'linear-gradient(180deg,var(--vertux-soft),color-mix(in srgb,var(--vertux) 45%,transparent))' : t === 'flow' ? 'color-mix(in srgb,var(--info) 75%,transparent)' : 'var(--pos)';
    h += `<div class="col"><div class="bar-w" style="bottom:${b}%;height:${height}%;background:${col};--k:${k}"></div><div class="lbl-w" style="bottom:calc(${b + height}% + 6px)">${t === 'base' ? fnum(v, 0) : rub(v, 2, true)}</div></div>`;
  });
  $('#wf').innerHTML = h;
  $('#wf-axis').innerHTML = steps.map(s => `<span>${s[0]}</span>`).join('');
}
function renderHeat() {
  let h = `<span></span>${MONTHS.map(m => `<span class="hd">${m}</span>`).join('')}<span class="hd" style="text-align:right">Год</span>`, k = 0;
  Object.entries(HEAT).forEach(([y, vals]) => {
    const tot = vals.filter(v => v !== null).reduce((a, v) => a + v, 0);
    h += `<span class="yr">${y}</span>` + vals.map(v => `<span class="cell ${v === null ? 'empty' : ''}" style="${heatColor(v)};--k:${k++}" title="${v === null ? 'ещё не наступил' : fnum(v, 1, true) + '%'}">${v === null ? '—' : fnum(v, 1, true)}</span>`).join('') + `<span class="tot ${tot >= 0 ? 'pos' : 'neg'}">${fnum(tot, 1, true)}%</span>`;
  });
  $('#heat').innerHTML = h;
}
function renderUW() {
  const r = prng(77), n = 90; let v = 100, peak = 100; const dd = [];
  for (let i = 0; i < n; i++) { v *= 1 + (r() - .47) * .006; peak = Math.max(peak, v); dd.push((v / peak - 1) * 100); }
  const mn = Math.min(...dd), sc = 1.26 / -mn; const ys = dd.map(d => d * sc);
  const y = d => 8 + (-d / 1.4) * 134;
  const P = ys.map((d, i) => `${(i / (n - 1) * 600).toFixed(1)},${y(d).toFixed(1)}`).join(' ');
  $('#uw').innerHTML = `<defs><linearGradient id="uwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef7b76" stop-opacity=".05"/><stop offset="1" stop-color="#ef7b76" stop-opacity=".45"/></linearGradient></defs>
    ${[0, -0.5, -1].map(t => `<line x1="0" x2="600" y1="${y(t)}" y2="${y(t)}" stroke="#2e2f35" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}
    <polygon points="0,${y(0)} ${P} 600,${y(0)}" fill="url(#uwg)"/>
    <polyline points="${P}" fill="none" stroke="#ef7b76" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
}
function renderTrades() {
  const mx = Math.max(...TRADES.map(t => Math.abs(t.res)));
  $('#ibars').innerHTML = TRADES.map((t, i) => `<button class="ibar ${i === tradeSel ? 'sel' : ''}" data-ti="${i}">${avatar(t.tk)}<span><b class="tick">${t.tk}</b><small class="dim" style="display:block;font-size:11.5px">${t.nm}</small></span><span class="dvg"><i class="${t.res >= 0 ? 'p' : 'n'}" style="--w:${Math.abs(t.res) / mx * 50}%"></i></span><span class="r ${t.res >= 0 ? 'pos' : 'neg'}">${rub(t.res, 2, true)}</span><span class="pc">${fnum(t.pc, 1, true)}%</span></button>`).join('');
  const t = TRADES[tradeSel];
  $('#trade-detail').innerHTML = `<div class="card-head"><div style="display:flex;gap:12px;align-items:center">${avatar(t.tk)}<div><h3>${t.tk}</h3><div class="sub">${t.nm} · ${t.n} ${t.n === 1 ? 'сделка' : 'сделки'}</div></div></div>${COS[t.tk] ? `<button class="btn btn-sm" data-co-go="${t.tk}">${icon('i-building', 'i i-sm')}Анализ</button>` : ''}</div>
    <div style="font-size:30px;font-weight:800;letter-spacing:-.02em" class="${t.res >= 0 ? 'pos' : 'neg'}">${rub(t.res, 2, true)}</div>
    <div class="kpi-foot" style="margin:6px 0 10px">${delta(t.pc, 1)}к вложенному</div>
    <div class="kv2"><span>Лучшая сделка</span><b class="pos">${rub(Math.max(t.best, 0), 0, true)}</b></div>
    <div class="kv2"><span>Худшая сделка</span><b class="${t.worst < 0 ? 'neg' : ''}">${rub(Math.min(t.worst, 0), 0, true)}</b></div>
    <div class="kv2"><span>Средний срок</span><b>${Math.round(t.days / t.n)} дн.</b></div>
    <div class="kv2"><span>Доля в итоге</span><b>${fnum(Math.abs(t.res) / TRADES.reduce((a, x) => a + Math.abs(x.res), 0) * 100, 1)}%</b></div>`;
}
$('#ibars').addEventListener('click', e => { const b = e.target.closest('[data-ti]'); if (!b) return; tradeSel = +b.dataset.ti; renderTrades(); $('#ibars').closest('.card').classList.add('grown'); });
document.addEventListener('click', e => { const b = e.target.closest('[data-co-go]'); if (b) openCompany(b.dataset.coGo); });
function renderInstr() {
  const c = COS[instrSel], r = prng(seedOf(instrSel + 'ic')), n = 64;
  let p = c.price / (1 + c.ch * 4 / 100); const pts = [], vol = [];
  for (let i = 0; i < n; i++) { p *= 1 + (r() - .48) * .022; pts.push(p); vol.push(.35 + r()); }
  const k = c.price / pts[n - 1]; for (let i = 0; i < n; i++) pts[i] *= k;
  const mn = Math.min(...pts), mx = Math.max(...pts), y = v => 10 + (1 - (v - mn) / (mx - mn)) * 140, col = pts[n - 1] >= pts[0] ? '#5ed0a0' : '#ef7b76';
  const P = pts.map((v, i) => `${(i / (n - 1) * 700).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  $('#ic-svg').innerHTML = `<defs><linearGradient id="icg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    ${vol.map((v, i) => `<rect x="${(i / n * 700 + 2).toFixed(1)}" y="${(220 - v * 40).toFixed(1)}" width="${(700 / n - 4).toFixed(1)}" height="${(v * 40).toFixed(1)}" rx="1.5" fill="#2e2f35"/>`).join('')}
    <polygon points="0,160 ${P} 700,160" fill="url(#icg)"/><polyline points="${P}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  const ret = (pts[n - 1] / pts[0] - 1) * 100;
  $('#ic-title').textContent = `${instrSel} · ${c.nm} — цена и объём`;
  $('#ic-delta').innerHTML = delta(ret, 1);
  let peak = 0, dd = 0; pts.forEach(v => { peak = Math.max(peak, v); dd = Math.min(dd, v / peak - 1); });
  $('#ic-stats').innerHTML = `<div class="kv2" style="border-top:0"><span>Доходность</span><b class="${ret >= 0 ? 'pos' : 'neg'}">${fnum(ret, 1, true)}%</b></div><div class="kv2"><span>Волатильность (год.)</span><b>${fnum(18 + r() * 14, 1)}%</b></div><div class="kv2"><span>Макс. просадка</span><b class="neg">${fnum(dd * 100, 1, true)}%</b></div><div class="kv2"><span>Средний оборот за день</span><b>${fnum(1.2 + r() * 6, 1)} млрд ₽</b></div><div class="kv2"><span>Цена сейчас</span><b>${rub(c.price, 2)}</b></div>`;
  const sr = prng(seedOf(instrSel + 'season')), sv = MONTHS.map(() => +((sr() - .45) * 5).toFixed(1)), smx = Math.max(...sv.map(Math.abs));
  $('#season').innerHTML = sv.map((v, i) => `<div class="sc" title="${fnum(v, 1, true)}%"><small class="${v >= 0 ? 'pos' : 'neg'}" style="font-weight:700">${fnum(v, 1, true)}</small><i style="--h:${Math.max(4, Math.abs(v) / smx * 80)}%;--k:${i};background:${v >= 0 ? 'var(--pos)' : 'var(--neg)'};opacity:.85"></i><small>${MONTHS[i]}</small></div>`).join('');
}
segHandlers.instr = v => { instrSel = v; const s = scr('analytics'); $$('[data-ana="instr"] .card', s).forEach(c => c.classList.remove('grown')); renderInstr(); raf2(() => $$('[data-ana="instr"] .card', s).forEach(c => c.classList.add('grown'))); };
document.addEventListener('click', e => { const b = e.target.closest('[data-instr-act]'); if (!b) return; b.dataset.instrAct === 'co' ? openCompany(instrSel) : openAlertFor(instrSel); });
const TM = [['SBER', 'Сбербанк', 1.24, '1/6', '1/3', 366144], ['GAZP', 'Газпром', -0.85, '6/10', '1/3', 397200], ['LKOH', 'ЛУКОЙЛ', 0.42, '10/13', '1/3', 280500], ['YDEX', 'Яндекс', 2.10, '1/5', '3/5', 247200], ['SiZ6', 'USD/RUB фьюч.', -0.31, '5/8', '3/5', 196900], ['ОФЗ 26238', 'Облигации', 0.05, '8/10', '3/4', 98000], ['MOEX', 'Мосбиржа', 0.90, '10/12', '3/4', 39660], ['GLDRUB', 'Золото', 0.60, '12/13', '3/4', 25920]];
function renderMap() {
  $('#treemap').innerHTML = TM.map(([tk, nm, ch, gc, gr, v], k) => `<div class="tm ${gr === '3/4' ? 'sm' : ''}" data-tm="${tk}" style="grid-column:${gc};grid-row:${gr};--k:${k};background:color-mix(in srgb,${ch >= 0 ? 'var(--pos)' : 'var(--neg)'} ${Math.min(72, 22 + Math.abs(ch) * 22)}%,#15151a)"><span><b>${tk}</b><small style="display:block">${nm}</small></span><span><span class="ch">${fnum(ch, 2, true)}%</span> <small>${fnum(v / 1000, 0)} тыс. ₽</small></span></div>`).join('')
    + `<div class="tm" style="grid-column:8/13;grid-row:4/5;--k:9;background:#202026;color:var(--muted)"><span><b style="color:var(--text)">Деньги</b><small style="display:block">свободно на счетах</small></span><span><small>1 262 тыс. ₽</small></span></div>`;
}
$('#treemap').addEventListener('click', e => { const t = e.target.closest('[data-tm]'); if (!t) return; COS[t.dataset.tm] ? openCompany(t.dataset.tm) : toast(`${t.dataset.tm}: анализ компании недоступен`); });
segHandlers.anatab = v => {
  anaTab = v; const s = scr('analytics');
  $$('[data-ana]', s).forEach(d => d.hidden = d.dataset.ana !== v);
  $$('.card', s).forEach(c => c.classList.remove('grown'));
  countAll($(`[data-ana="${v}"]`, s)); placeAll(s);
  raf2(() => $$(`[data-ana="${v}"] .card`, s).forEach(c => c.classList.add('grown')));
};
renderWF(); renderHeat(); renderUW(); renderTrades(); renderInstr(); renderMap();
reveal.analytics = () => { countAll($(`[data-ana="${anaTab}"]`, scr('analytics'))); growAll('analytics'); };

/* =====================================================================
   Риск и план
   ===================================================================== */
const IDEAS = [
  {tk: 'SBER', nm: 'Сбербанк', side: 'long', share: 12, sum: 150900, stop: 294, entry: 301, target: 318, now: 305.12, hold: '3–7 торговых дней', st: 'Покупка', d: 2},
  {tk: 'SiZ6', nm: 'Фьючерс USD/RUB', side: 'short', share: 5, sum: 62875, stop: 100400, entry: 99600, target: 98200, now: 98450, hold: '1–2 торговых дня', st: 'Продажа', d: 0},
  {tk: 'YDEX', nm: 'Яндекс', side: 'long', share: 0, sum: 0, stop: 3950, entry: 4050, target: 4400, now: 4120, hold: 'до отчётности', st: 'Наблюдение', d: 0}
];
addScreen('risk', `
  <header class="page-head">
    <div><h1>Риск и план</h1><p class="sub">Идеи с уровнями, расчёт размера позиции и обеспечение у брокера.</p></div>
    <div class="seg" data-seg="risktab"><button data-v="ideas" aria-pressed="true">Журнал идей</button><button data-v="calc">Калькулятор позиции</button><button data-v="margin">Обеспечение счёта</button><span class="thumb"></span></div>
  </header>
  <div data-risk="ideas">
    <article class="card" data-sk="list">
      <div class="card-head"><div><h3>Мои идеи</h3><div class="sub">уровни входа, стопа и цели · хранятся на этом устройстве и ничего не исполняют</div></div>
        <div class="head-actions"><span class="chips"><span class="chip" style="pointer-events:none">Всего <span class="n">3</span></span><span class="chip" style="pointer-events:none">Покупка <span class="n">1</span></span><span class="chip" style="pointer-events:none">Продажа <span class="n">1</span></span><span class="chip" style="pointer-events:none">Наблюдение <span class="n">1</span></span></span>
        <button class="btn btn-icon" title="Архив идей" data-toast="Архив идей (демо)">${icon('i-archive')}</button><button class="btn btn-primary" data-toast="Новая идея (демо)">${icon('i-plus')}Новая идея</button></div></div>
      <div id="ideas"></div>
    </article>
  </div>
  <div data-risk="calc" hidden>
    <div class="calc-grid">
      <article class="card">
        <div class="card-head"><div><h3>Калькулятор позиции</h3><div class="sub">сколько купить, чтобы при стопе потерять не больше заданной суммы</div></div></div>
        <div class="form2">
          <div><div class="lbl">Капитал для расчёта</div><label class="field"><input data-calc="cap" value="1 000 000" inputmode="decimal"><span class="sfx">₽</span></label></div>
          <div><div class="lbl">Допустимый убыток на сделку</div><label class="field"><input data-calc="risk" value="10 000" inputmode="decimal"><span class="sfx">₽</span></label></div>
        </div>
        <div class="form2">
          <div><div class="lbl">Тип инструмента</div><div class="seg seg-full" data-seg="calctype"><button data-v="stock" aria-pressed="true">Акция</button><button data-v="fut">Фьючерс</button><span class="thumb"></span></div></div>
          <div><div class="lbl">Направление</div><div class="seg seg-full" data-seg="calcside"><button data-v="long" aria-pressed="true">Покупка (лонг)</button><button data-v="short">Продажа (шорт)</button><span class="thumb"></span></div></div>
        </div>
        <div class="form3">
          <div><div class="lbl">Цена входа</div><label class="field"><input data-calc="entry" value="301" inputmode="decimal"></label></div>
          <div><div class="lbl">Стоп</div><label class="field"><input data-calc="stop" value="294" inputmode="decimal"></label></div>
          <div><div class="lbl">Цель <span class="hint">необяз.</span></div><label class="field"><input data-calc="target" value="318" inputmode="decimal"></label></div>
        </div>
        <div class="form2">
          <div><div class="lbl">Единиц в одном лоте</div><label class="field"><input data-calc="lot" value="10" inputmode="decimal"><span class="sfx">шт.</span></label></div>
          <div style="display:flex;align-items:flex-end"><p class="foot-note" style="margin:0 0 8px">${icon('i-info')}Расчёт обновляется сам при каждом изменении.</p></div>
        </div>
      </article>
      <article class="card sticky" id="calc-res"></article>
    </div>
  </div>
  <div data-risk="margin" hidden>
    <div class="grid-main">
      <article class="card"><div class="card-head"><div><div class="ttl-row"><h3>Обеспечение счёта</h3>${info('margin')}</div><div class="sub">Основной учебный счёт · по данным брокера на 16:22</div></div><span class="status"><span class="dot ok"></span>Риск <b>низкий</b></span></div>
        <div style="display:flex;align-items:baseline;gap:12px"><span style="font-size:30px;font-weight:800">82%</span><span class="dim">запас до требования довнести деньги</span></div>
        <div class="margin-bar"><i style="--w:6.9%;background:var(--vertux)"></i><i style="--w:11.2%;background:var(--warn)"></i><i style="--w:81.9%;background:color-mix(in srgb,var(--pos) 55%,transparent)"></i></div>
        <div class="legend2"><span><i style="background:var(--vertux)"></i>Гарантийное обеспечение · 412 000 ₽</span><span><i style="background:var(--warn)"></i>Минимальная маржа · 668 000 ₽</span><span><i style="background:var(--pos)"></i>Свободно · 4 894 230 ₽</span></div>
      </article>
      <article class="card"><div class="card-head"><h3>По счетам</h3></div>
        <div class="kv2" style="border-top:0"><span>Основной учебный счёт</span><b>ГО 412 000 ₽</b></div>
        <div class="kv2"><span>Долгосрочный портфель</span><b>без плеча</b></div>
        <div class="kv2"><span>Резерв</span><b>без плеча</b></div>
        <div class="kv2"><span>Учебный ИИС</span><b>без плеча</b></div>
        <p class="foot-note">${icon('i-info')}Обеспечение считает брокер. Invest только показывает его и предупреждает, если запас меньше 30%.</p>
      </article>
    </div>
  </div>`);
function ideaRow(it) {
  const a = it.stop, b = it.target, pos = v => Math.max(0, Math.min(100, (v - a) / (b - a) * 100));
  const e = pos(it.entry), n = pos(it.now), rr = Math.abs(it.target - it.entry) / Math.abs(it.entry - it.stop);
  const stCls = it.st === 'Покупка' ? 'op-long' : it.st === 'Продажа' ? 'op-short' : 'op-fee';
  return `<div class="idea">${avatar(it.tk)}<span class="nm"><b>${it.tk} <span class="op-chip ${it.side === 'long' ? 'op-long' : 'op-short'}" style="margin-left:6px;height:20px;font-size:11px">${it.side === 'long' ? 'Лонг' : 'Шорт'}</span></b><small>${it.nm}${it.share ? ` · ${it.share}% · ${rub(it.sum)}` : ' · без позиции'}</small></span>
    <span><span class="op-chip ${stCls}">${it.st}</span></span>
    <div class="range" style="--e:${e}%"><div class="track"></div><span class="mk" style="left:0"></span><span class="mk" style="left:${e}%"></span><span class="mk" style="left:100%"></span><span class="now" data-now="${n}"></span><span class="tx" style="left:0;transform:none">стоп ${fnum(it.stop, it.d)}</span><span class="tx" style="left:${e}%">вход ${fnum(it.entry, it.d)}</span><span class="tx" style="left:100%;transform:translateX(-100%)">цель ${fnum(it.target, it.d)}</span></div>
    <span class="rr"><span>R/R ${info('rr')}</span><b>${fnum(rr, 2)}</b><span>${it.hold}</span></span>
    <button class="btn btn-icon btn-sm btn-ghost" title="Уведомление на уровни" data-idea-alert="${it.tk}">${icon('i-bell', 'i i-sm')}</button></div>`;
}
function renderIdeas() {
  $('#ideas').innerHTML = IDEAS.map(ideaRow).join('');
  raf2(() => $$('#ideas .now').forEach(el => el.style.left = el.dataset.now + '%'));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-idea-alert]'); if (b) openAlertFor(b.dataset.ideaAlert); });
let calcSide = 'long', calcType = 'stock';
const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.')) || 0;
function renderCalc(animate) {
  const g = k => num($(`[data-calc="${k}"]`).value);
  const cap = g('cap'), risk = g('risk'), entry = g('entry'), stop = g('stop'), target = g('target'), lot = Math.max(1, g('lot'));
  const per = calcSide === 'long' ? entry - stop : stop - entry, unitW = calcType === 'fut' ? ' п.' : ' ₽';
  const el = $('#calc-res');
  if (per <= 0 || !entry) {
    el.innerHTML = `<div class="card-head"><h3>Результат</h3></div><div class="empty-line" style="color:var(--warn)">${icon('i-info')}${calcSide === 'long' ? 'Для покупки стоп должен быть ниже цены входа.' : 'Для продажи стоп должен быть выше цены входа.'}</div>`;
    return;
  }
  const lots = Math.floor(risk / (per * lot)), units = lots * lot, posV = units * entry, riskV = units * per;
  const rew = target ? Math.abs(target - entry) * units : 0, rr = target ? Math.abs(target - entry) / per : 0;
  el.innerHTML = `<div class="card-head"><h3>Результат</h3><span class="status"><span class="dot ${posV > cap ? 'bad' : 'ok'}"></span>${posV > cap ? 'больше капитала' : 'укладывается'}</span></div>
    <div class="dim" style="font-size:12.5px;margin-bottom:6px">Можно ${calcSide === 'long' ? 'купить' : 'продать'}</div>
    <div class="res-big"><span id="calc-lots">${fnum(lots)}</span><small>лотов · ${fnum(units)} ${calcType === 'fut' ? 'конт.' : 'шт.'}</small></div>
    <div class="rrbar"><i class="rk" style="flex-grow:1"></i><i class="rw" style="flex-grow:${Math.max(.01, rr)}"></i></div>
    <div style="display:flex;justify-content:space-between;font-size:12px"><span class="neg">риск ${rub(riskV, 0)}</span><span class="pos">${target ? 'потенциал ' + rub(rew, 0) : 'цель не задана'}</span></div>
    <div class="kv2" style="margin-top:14px"><span>Стоимость позиции</span><b>${rub(posV, 0)} <span class="dim" style="font-weight:600">· ${fnum(cap ? posV / cap * 100 : 0, 1)}%</span></b></div>
    <div class="kv2"><span>Убыток при стопе</span><b class="neg">${rub(-riskV, 0, true)} <span class="dim" style="font-weight:600">· ${fnum(cap ? riskV / cap * 100 : 0, 2)}%</span></b></div>
    <div class="kv2"><span>Прибыль при цели</span><b class="pos">${target ? rub(rew, 0, true) : '—'}</b></div>
    <div class="kv2"><span>Риск / прибыль ${info('rr')}</span><b>${target ? '1 : ' + fnum(rr, 2) : '—'}</b></div>
    <div class="kv2"><span>Ход до стопа</span><b>${fnum(per, 2)}${unitW} · ${fnum(per / entry * 100, 2)}%</b></div>
    <button class="btn btn-primary btn-block" style="margin-top:12px" data-toast="Идея сохранена в журнал (демо)">${icon('i-plus')}Сохранить как идею</button>`;
  if (animate) { const l = $('#calc-lots'); l.dataset.v = 0; countTo(l, lots, v => fnum(v), 700); }
}
$$('[data-calc]').forEach(i => i.addEventListener('input', () => renderCalc(false)));
segHandlers.calcside = v => { calcSide = v; renderCalc(false); };
segHandlers.calctype = v => { calcType = v; renderCalc(false); };
segHandlers.risktab = v => {
  const s = scr('risk'); $$('[data-risk]', s).forEach(d => d.hidden = d.dataset.risk !== v);
  $$('.card', s).forEach(c => c.classList.remove('grown')); placeAll(s);
  if (v === 'calc') renderCalc(true);
  if (v === 'ideas') renderIdeas();
  raf2(() => $$(`[data-risk="${v}"] .card`, s).forEach(c => c.classList.add('grown')));
};
renderIdeas(); renderCalc(false);
reveal.risk = () => { renderIdeas(); renderCalc(true); growAll('risk'); };

/* =====================================================================
   Терминал
   ===================================================================== */
const INSTR = allInstr();
let tabs = ['SBER', 'GAZP', 'SiZ6'], activeTab = 'SBER', tf = 'Д', ctype = 'candles', layout = 1;
const fav = new Set(['SBER', 'YDEX', 'MOEX', 'GLDRUB']);
addScreen('terminal', `<div class="content-full"><div class="term">
  <div class="tabstrip" id="tabstrip"></div>
  <div class="ihead" id="ihead"></div>
  <div class="ttools">
    <button class="btn btn-sm btn-ghost">${icon('i-search', 'i i-sm')}<span id="tt-tk">SBER</span></button><span class="sep"></span>
    <div class="seg seg-sm" data-seg="tf"><button data-v="1м">1м</button><button data-v="30м">30м</button><button data-v="1ч">1ч</button><button data-v="Д" aria-pressed="true">Д</button><span class="thumb"></span></div><span class="sep"></span>
    <div class="seg seg-sm" data-seg="ctype"><button data-v="candles" aria-pressed="true" title="Свечи">${icon('i-candles', 'i i-sm')}</button><button data-v="line" title="Линия">${icon('i-chart', 'i i-sm')}</button><span class="thumb"></span></div><span class="sep"></span>
    <button class="btn btn-sm btn-ghost" data-toast="Индикаторы (демо)">${icon('i-activity', 'i i-sm')}Индикаторы</button>
    <button class="btn btn-sm btn-ghost" data-toast="Повтор истории (демо)">${icon('i-play', 'i i-sm')}Повтор</button>
    <span style="flex:1"></span>
    <div class="seg seg-sm" data-seg="layout"><button data-v="1" aria-pressed="true" title="Один график">1</button><button data-v="2" title="Два графика">2</button><span class="thumb"></span></div>
    <button class="btn btn-icon btn-sm btn-ghost" title="Снимок" data-toast="Снимок графика сохранён (демо)">${icon('i-camera', 'i i-sm')}</button>
    <button class="btn btn-icon btn-sm btn-ghost" title="Во весь экран">${icon('i-max', 'i i-sm')}</button>
  </div>
  <div class="tbody">
    <div class="dtools" id="dtools">${['i-cursor', 'i-line', 'i-ruler', 'i-text', 'i-target'].map((ic, k) => `<button class="btn btn-icon btn-ghost ${k === 0 ? 'on' : ''}" data-dt="${k}">${icon(ic)}</button>`).join('')}<span style="flex:1"></span><button class="btn btn-icon btn-ghost" data-toast="Рисунки очищены (демо)">${icon('i-x')}</button></div>
    <div class="charts" id="charts"></div>
    <aside class="wl"><div class="wl-head"><h3>Списки</h3><button class="btn btn-icon btn-sm btn-ghost" title="Добавить" data-toast="Добавить в список (демо)">${icon('i-plus', 'i i-sm')}</button></div><div class="wl-list" id="wl"></div></aside>
  </div>
</div></div>`);
function ohlc(tk, n) {
  const [, price, ch] = INSTR.get(tk) || [tk, 100, 0];
  const r = prng(seedOf(tk + tf)), v = {'1м': .0018, '30м': .0055, '1ч': .008, 'Д': .02}[tf];
  const closes = new Array(n); closes[n - 1] = price;
  for (let i = n - 2; i >= 0; i--) closes[i] = closes[i + 1] / (1 + (r() - .5) * v * 2 + (ch / 100) / n * 3);
  return closes.map((c, i) => {
    const o = i ? closes[i - 1] * (1 + (r() - .5) * v * .3) : c * (1 + (r() - .5) * v);
    return {o, c, h: Math.max(o, c) * (1 + r() * v * .7), l: Math.min(o, c) * (1 - r() * v * .7), v: (.35 + r()) * (1 + Math.abs(c - o) / o * 60)};
  });
}
function barLabel(i, n) {
  const back = n - 1 - i;
  if (tf === 'Д') { const d = new Date(2026, 10, 28 - Math.round(back * 7 / 5)); return new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'short'}).format(d); }
  const mins = {'1м': 1, '30м': 30, '1ч': 60}[tf] * back, t = new Date(2026, 10, 28, 16, 22 - mins);
  return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}
function drawPane(pane, tk) {
  const w = pane.clientWidth, h = pane.clientHeight; if (!w || !h) return;
  const axR = 70, axB = 24, top = 40, plotW = w - axR, volH = Math.max(30, (h - axB - top) * .18), priceH = h - axB - top - volH - 10;
  const n = Math.max(20, Math.min(160, Math.floor(plotW / 8))), bars = ohlc(tk, 160).slice(-n);
  let mn = Math.min(...bars.map(b => b.l)), mx = Math.max(...bars.map(b => b.h)); const pad = (mx - mn) * .07; mn -= pad; mx += pad;
  const y = v => top + (1 - (v - mn) / (mx - mn)) * priceH, bw = plotW / n, body = Math.max(1.5, bw * .62), maxV = Math.max(...bars.map(b => b.v));
  const [, , , d] = INSTR.get(tk) || [0, 0, 0, 2];
  let s = '';
  for (let k = 0; k <= 4; k++) { const v = mn + (mx - mn) * k / 4, yy = y(v); s += `<line x1="0" x2="${plotW}" y1="${yy}" y2="${yy}" stroke="#202026"/><text x="${plotW + 8}" y="${yy + 4}" fill="#80838b" font-size="11">${fnum(v, d)}</text>`; }
  for (let k = 0; k < 6; k++) { const i = Math.round(k * (n - 1) / 5), x = i * bw + bw / 2; s += `<line x1="${x}" x2="${x}" y1="${top - 6}" y2="${h - axB}" stroke="#18181d"/><text x="${Math.min(plotW - 30, Math.max(4, x - 18))}" y="${h - 7}" fill="#80838b" font-size="11">${barLabel(i, n)}</text>`; }
  bars.forEach((b, i) => { const x = i * bw + bw / 2, up = b.c >= b.o, vh = b.v / maxV * volH; s += `<rect x="${x - body / 2}" y="${h - axB - vh}" width="${body}" height="${vh}" fill="${up ? '#5ed0a0' : '#ef7b76'}" opacity=".22"/>`; });
  if (ctype === 'candles') {
    bars.forEach((b, i) => { const x = i * bw + bw / 2, up = b.c >= b.o, col = up ? '#5ed0a0' : '#ef7b76', y1 = y(Math.max(b.o, b.c)), hh = Math.max(1, Math.abs(y(b.o) - y(b.c))); s += `<line x1="${x}" x2="${x}" y1="${y(b.h)}" y2="${y(b.l)}" stroke="${col}" stroke-width="1"/><rect x="${x - body / 2}" y="${y1}" width="${body}" height="${hh}" fill="${col}" rx="1"/>`; });
  } else {
    const P = bars.map((b, i) => `${(i * bw + bw / 2).toFixed(1)},${y(b.c).toFixed(1)}`).join(' ');
    s += `<defs><linearGradient id="tlg-${pane.dataset.p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f75ff" stop-opacity=".28"/><stop offset="1" stop-color="#8f75ff" stop-opacity="0"/></linearGradient></defs><polygon points="${bw / 2},${top + priceH} ${P} ${(n - .5) * bw},${top + priceH}" fill="url(#tlg-${pane.dataset.p})"/><polyline points="${P}" fill="none" stroke="#8f75ff" stroke-width="2" stroke-linejoin="round"/>`;
  }
  const last = bars[n - 1], ly = y(last.c), lc = last.c >= last.o ? '#5ed0a0' : '#ef7b76';
  s += `<line x1="0" x2="${plotW}" y1="${ly}" y2="${ly}" stroke="${lc}" stroke-dasharray="3 3" opacity=".7"/><rect x="${plotW + 2}" y="${ly - 10}" width="${axR - 4}" height="20" rx="5" fill="${lc}"/><text x="${plotW + 8}" y="${ly + 4}" fill="#0b1410" font-size="11" font-weight="700">${fnum(last.c, d)}</text>`;
  s += `<line class="cx" x1="0" x2="0" y1="${top - 6}" y2="${h - axB}" stroke="#484a51" stroke-dasharray="3 4" opacity="0"/><line class="cy" x1="0" x2="${plotW}" y1="0" y2="0" stroke="#484a51" stroke-dasharray="3 4" opacity="0"/>`;
  pane.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${s}</svg><div class="legend-t"></div>`;
  pane._g = {bars, bw, plotW, tk, d, top, h, axB, y};
  setLegend(pane, n - 1);
}
function setLegend(pane, i) {
  const g = pane._g, b = g.bars[i], up = b.c >= b.o, ch = (b.c / b.o - 1) * 100, nm = NAMES[g.tk] || g.tk;
  $('.legend-t', pane).innerHTML = `<b>${g.tk}</b><span>${nm} · ${tf}</span><span>О <b class="${up ? 'up' : 'down'}">${fnum(b.o, g.d)}</b></span><span>М <b class="${up ? 'up' : 'down'}">${fnum(b.h, g.d)}</b></span><span>Н <b class="${up ? 'up' : 'down'}">${fnum(b.l, g.d)}</b></span><span>З <b class="${up ? 'up' : 'down'}">${fnum(b.c, g.d)}</b></span><span class="${up ? 'up' : 'down'}">${fnum(ch, 2, true)}%</span>`;
}
function bindPane(pane) {
  pane.addEventListener('mousemove', e => {
    const g = pane._g; if (!g) return;
    const r = pane.getBoundingClientRect(), x = e.clientX - r.left, yy = e.clientY - r.top;
    if (x > g.plotW) return;
    const i = Math.max(0, Math.min(g.bars.length - 1, Math.floor(x / g.bw)));
    const cx = $('.cx', pane), cy = $('.cy', pane);
    cx.setAttribute('x1', i * g.bw + g.bw / 2); cx.setAttribute('x2', i * g.bw + g.bw / 2); cx.setAttribute('opacity', 1);
    cy.setAttribute('y1', yy); cy.setAttribute('y2', yy); cy.setAttribute('opacity', 1);
    setLegend(pane, i);
  });
  pane.addEventListener('mouseleave', () => { if (!pane._g) return; $('.cx', pane)?.setAttribute('opacity', 0); $('.cy', pane)?.setAttribute('opacity', 0); setLegend(pane, pane._g.bars.length - 1); });
}
function renderCharts() {
  const box = $('#charts'), list = layout === 2 ? [activeTab, tabs.find(t => t !== activeTab) || 'IMOEX'] : [activeTab];
  box.classList.toggle('two', layout === 2);
  if (box.children.length !== list.length) { box.innerHTML = list.map((_, k) => `<div class="cpane" data-p="${k}"></div>`).join(''); $$('.cpane', box).forEach(bindPane); }
  $$('.cpane', box).forEach((p, k) => drawPane(p, list[k]));
  if (motion()) box.animate([{opacity: .35}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
}
function renderTabs(enter) {
  $('#tabstrip').innerHTML = tabs.map(tk => { const [, p, ch, d] = INSTR.get(tk); return `<button class="ttab ${tk === activeTab ? 'on' : ''} ${tk === enter ? 'enter' : ''}" data-tab="${tk}">${avatar(tk)}<span>${tk}</span><span class="px">${fnum(p, d)}</span><span class="c ${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '▲' : '▼'}${fnum(Math.abs(ch), 2)}%</span><span class="x" data-close="${tk}" title="Закрыть">${icon('i-x')}</span></button>`; }).join('')
    + `<button class="tab-add" id="tab-add" title="Новая вкладка">${icon('i-plus')}</button><div class="tab-right"><span class="status"><span class="dot warn"></span>Учебные данные</span></div>`;
}
function renderIHead() {
  const [, p, ch, d] = INSTR.get(activeTab), tk = activeTab;
  $('#ihead').innerHTML = `${avatar(tk)}<span class="nm"><b>${tk}</b><small>${NAMES[tk] || ''}</small></span><span class="px">${fnum(p, d)}${unit(tk)}${delta(ch)}</span>
    <span class="acts"><button class="btn btn-sm" data-ih="fav">${icon('i-star', 'i i-sm')}${fav.has(tk) ? 'В избранном' : 'В избранное'}</button><button class="btn btn-sm" data-ih="alert">${icon('i-bell', 'i i-sm')}Уведомление</button>${COS[tk] ? `<button class="btn btn-sm" data-ih="co">${icon('i-building', 'i i-sm')}Анализ компании</button>` : ''}<button class="btn btn-sm btn-ghost" data-ih="port">${icon('i-wallet', 'i i-sm')}К портфелю</button></span>`;
  $('#tt-tk').textContent = tk;
  const favBtn = $('[data-ih="fav"]'); if (fav.has(tk)) favBtn.style.color = 'var(--warn)';
}
function renderWL() {
  const sec = (title, list) => `<div class="wl-sec">${title}</div>` + list.map(([tk, p, ch, d]) => `<button class="wl-row ${tk === activeTab ? 'on' : ''}" data-wl="${tk}">${avatar(tk)}<span><b>${tk}</b><small>${NAMES[tk] || ''}</small></span><span class="r"><span>${fnum(p, d)}</span><span class="c ${ch >= 0 ? 'up' : 'down'}">${fnum(ch, 2, true)}%</span></span></button>`).join('');
  $('#wl').innerHTML = sec('Портфель', TAPE_SETS.mine.items) + sec('Избранное', [...fav].map(t => INSTR.get(t)).filter(Boolean)) + sec('Индексы и валюты', TAPE_SETS.idx.items);
}
function activate(tk, enter) {
  if (!tabs.includes(tk)) { tabs.push(tk); enter = tk; }
  activeTab = tk; renderTabs(enter); renderIHead(); renderWL(); renderCharts();
}
$('#tabstrip').addEventListener('click', e => {
  const x = e.target.closest('[data-close]');
  if (x) {
    e.stopPropagation(); const tk = x.dataset.close;
    if (tabs.length === 1) { toast('Последнюю вкладку не закрыть'); return; }
    const i = tabs.indexOf(tk); tabs.splice(i, 1);
    if (activeTab === tk) activeTab = tabs[Math.max(0, i - 1)];
    activate(activeTab); return;
  }
  const t = e.target.closest('[data-tab]'); if (t) { activate(t.dataset.tab); return; }
  const add = e.target.closest('#tab-add');
  if (add) {
    e.stopPropagation();
    let pick = $('#tab-pick');
    if (!pick) { pick = document.createElement('div'); pick.id = 'tab-pick'; pick.className = 'menu pop'; pick.style.cssText = 'right:auto;width:290px;max-height:380px;overflow:auto'; document.body.appendChild(pick); pick.addEventListener('click', ev => { const b = ev.target.closest('[data-pick]'); if (b) { pick.hidden = true; activate(b.dataset.pick); } }); }
    const free = [...INSTR.values()].filter(x => !tabs.includes(x[0]));
    pick.innerHTML = `<div class="grp">Открыть в новой вкладке</div>` + free.map(([tk, p, ch, d]) => `<button data-pick="${tk}" style="align-items:center">${avatar(tk, 'sm')}<span>${tk}<small>${NAMES[tk] || ''}</small></span><span class="${ch >= 0 ? 'pos' : 'neg'}" style="margin-left:auto;font-size:12px">${fnum(ch, 2, true)}%</span></button>`).join('');
    pick.hidden = false; L.placePop(pick, add);
  }
});
document.addEventListener('click', e => { const p = $('#tab-pick'); if (p && !p.hidden && !e.target.closest('#tab-pick') && !e.target.closest('#tab-add')) p.hidden = true; });
$('#wl').addEventListener('click', e => { const r = e.target.closest('[data-wl]'); if (r) activate(r.dataset.wl); });
$('#ihead').addEventListener('click', e => {
  const b = e.target.closest('[data-ih]'); if (!b) return;
  const a = b.dataset.ih, tk = activeTab;
  if (a === 'fav') { fav.has(tk) ? fav.delete(tk) : fav.add(tk); renderIHead(); renderWL(); toast(fav.has(tk) ? `${tk} добавлен в избранное` : `${tk} убран из избранного`); }
  if (a === 'alert') openAlertFor(tk);
  if (a === 'co') openCompany(tk);
  if (a === 'port') show('overview');
});
$('#dtools').addEventListener('click', e => { const b = e.target.closest('[data-dt]'); if (!b) return; $$('#dtools [data-dt]').forEach(x => x.classList.toggle('on', x === b)); });
segHandlers.tf = v => { tf = v; renderCharts(); };
segHandlers.ctype = v => { ctype = v; renderCharts(); };
segHandlers.layout = v => { layout = +v; $('#charts').innerHTML = ''; renderCharts(); };
renderTabs(); renderIHead(); renderWL();
let roT; new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => { if (L.current === 'terminal') { $$('#charts .cpane').length ? $$('#charts .cpane').forEach((p, k) => drawPane(p, layout === 2 ? [activeTab, tabs.find(t => t !== activeTab) || 'IMOEX'][k] : activeTab)) : renderCharts(); } }, 60); }).observe($('#charts'));
reveal.terminal = () => { renderCharts(); placeAll(scr('terminal')); };

/* =====================================================================
   Nexus AI
   ===================================================================== */
const AI_ANS = {
  dd: `<p>В ноябре максимальная просадка портфеля — <b>−1,26%</b>, её основной источник — позиция в <b>GAZP</b>.</p>
    <div class="pills"><div class="pill-m"><small>Вклад GAZP</small><b class="neg">−0,82 п.п.</b></div><div class="pill-m"><small>Вклад LKOH</small><b class="neg">−0,31 п.п.</b></div><div class="pill-m"><small>Восстановление</small><b>9 дней</b></div></div>
    <ul><li>25 ноября вы купили 2 500 GAZP по 144 ₽, к 27-му цена опустилась до 131 ₽.</li><li>Сбербанк и Яндекс частично компенсировали падение (+0,47 п.п.).</li><li>Пополнение на 150 000 ₽ 20 ноября на просадку не влияет — она считается без пополнений.</li></ul>
    <p>Если хотите ограничить риск по GAZP, можно поставить уведомление на 128 ₽ — там проходил локальный минимум октября.</p>`,
  div: `<p>В декабре по вашим позициям ожидаются <b>две выплаты</b>:</p>
    <div class="pills"><div class="pill-m"><small>ОФЗ 26238 · 1 дек.</small><b class="pos">+5 664 ₽</b></div><div class="pill-m"><small>LKOH · отсечка 17 дек.</small><b class="pos">≈ +20 560 ₽</b></div></div>
    <ul><li>Чтобы получить дивиденд ЛУКОЙЛа, акции нужно держать на конец дня 17 декабря.</li><li>Сумма LKOH — до налога 13%, по решению совета директоров.</li></ul>`,
  cmp: `<p>Сравнение <b>SBER</b> с медианой банковского сектора по учебному срезу:</p>
    <div class="pills"><div class="pill-m"><small>P/E</small><b>13,5× <span class="neg" style="font-size:12px">vs 9,8×</span></b></div><div class="pill-m"><small>ROE</small><b>18,2% <span class="pos" style="font-size:12px">vs 15,4%</span></b></div><div class="pill-m"><small>Дивдоходность</small><b>9,6% <span class="pos" style="font-size:12px">vs 8,1%</span></b></div></div>
    <p>Сбер дороже сектора по прибыли, но зарабатывает на капитал заметно больше и платит выше среднего. Это не рекомендация — проверьте свежую отчётность.</p>`,
  def: `<p>Коротко по портфелю за ноябрь: стоимость <b>5 974 230 ₽</b>, результат рынка <b class="pos">+6 652,56 ₽</b> (+0,11%).</p>
    <div class="pills"><div class="pill-m"><small>Лучшая позиция</small><b class="pos">YDEX +6,2%</b></div><div class="pill-m"><small>Худшая позиция</small><b class="neg">GAZP −6,2%</b></div><div class="pill-m"><small>Комиссии</small><b>2 741 ₽</b></div></div>
    <ul><li>Почти весь рост стоимости за месяц — пополнение 150 000 ₽, рынок добавил немного.</li><li>Доля самой крупной позиции (GAZP) — 6,6%, концентрация умеренная.</li></ul>`
};
const AI_SRC = `<div class="src">${icon('i-clock', 'i i-sm')}Источники: <span class="tag">операции брокера</span><span class="tag">оценки портфеля</span><span class="tag">учебный срез</span></div>`;
const AI_TK = {dd: 'GAZP', div: 'LKOH', cmp: 'SBER', def: 'SBER'};
const AI_ACTS = a => `<div class="acts"><button class="btn btn-sm" data-toast="Скопировано">${icon('i-copy', 'i i-sm')}Копировать</button><button class="btn btn-sm" data-ai-alert="${AI_TK[a]}">${icon('i-bell', 'i i-sm')}Уведомление ${AI_TK[a]}</button><button class="btn btn-sm" data-ai-go="terminal">${icon('i-chart', 'i i-sm')}Открыть график</button></div>`;
const CHATS = [
  {t: 'Почему просадка в ноябре?', q: 'Почему у меня просадка в ноябре?', a: 'dd'},
  {t: 'Дивиденды в декабре', q: 'Какие дивиденды и купоны жду в декабре?', a: 'div'},
  {t: 'SBER против сектора', q: 'Сравни SBER с сектором', a: 'cmp'},
  {t: 'Итоги октября', q: 'Подведи итоги портфеля за месяц', a: 'def'}
];
let chatSel = 0;
addScreen('ai', `
  <header class="page-head"><div><h1>Nexus AI</h1><p class="sub">Спросите о портфеле, сделках или компании — ответ со ссылками на ваши данные.</p></div></header>
  <div class="ai">
    <article class="card ai-hist"><button class="btn btn-primary btn-block" id="ai-new" style="margin-bottom:8px">${icon('i-plus')}Новый разговор</button><div class="h-sec">Недавние</div><div id="ai-hist"></div></article>
    <article class="card ai-main">
      <div class="ai-top"><h3>Разговор</h3><span class="ctx">${icon('i-wallet')}Портфель · все счета</span><span class="ctx">${icon('i-cal')}Ноябрь 2026</span><button class="btn btn-sm btn-ghost">${icon('i-plus', 'i i-sm')}Контекст</button></div>
      <div class="ai-chat" id="ai-chat"></div>
      <div class="ai-bottom">
        <div class="sugg" id="ai-sugg"><button class="chip" data-q="Разбери мой портфель за месяц">Разбери портфель</button><button class="chip" data-q="Какие дивиденды и купоны жду в декабре?">Дивиденды в декабре</button><button class="chip" data-q="Сравни SBER с сектором">SBER против сектора</button><button class="chip" data-q="Почему у меня просадка в ноябре?">Откуда просадка</button></div>
        <form class="composer" id="ai-form"><textarea id="ai-input" rows="1" placeholder="Спросите о портфеле, сделке или компании…"></textarea><button class="btn btn-primary send" title="Отправить">${icon('i-send')}</button></form>
        <div class="ai-note">Nexus AI может ошибаться — сверяйте цифры по источникам под ответом. Ответы в демо заготовлены заранее.</div>
      </div>
    </article>
  </div>`);
const msgMe = q => `<div class="msg me"><span class="av">${icon('i-user')}</span><div class="bubble">${q.replace(/</g, '&lt;')}</div></div>`;
const msgAi = a => `<div class="msg"><span class="av ai-av">${icon('i-spark')}</span><div class="bubble">${AI_ANS[a]}${AI_SRC}${AI_ACTS(a)}</div></div>`;
function renderHist() { $('#ai-hist').innerHTML = CHATS.map((c, i) => `<button class="h-item ${i === chatSel ? 'on' : ''}" data-chat="${i}">${c.t}</button>`).join(''); }
function loadChat(i) {
  chatSel = i; renderHist();
  const c = CHATS[i]; $('#ai-chat').innerHTML = c ? msgMe(c.q) + msgAi(c.a) : `<div class="ai-empty-st"><span class="orb"></span><h2>Чем помочь?</h2><p>Nexus AI видит ваш портфель, операции и календарь. Спросите что угодно — или выберите подсказку ниже.</p></div>`;
}
function pickAns(q) { q = q.toLowerCase(); return /просад|упал|минус/.test(q) ? 'dd' : /дивид|купон|выплат/.test(q) ? 'div' : /сравн|сектор|sber|сбер/.test(q) ? 'cmp' : 'def'; }
let aiBusy = false;
function ask(q) {
  if (!q.trim() || aiBusy) return; aiBusy = true;
  const chat = $('#ai-chat'); $('.ai-empty-st', chat)?.remove();
  chat.insertAdjacentHTML('beforeend', msgMe(q) + `<div class="msg" id="ai-typing"><span class="av ai-av">${icon('i-spark')}</span><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>`);
  chat.scrollTop = chat.scrollHeight;
  const a = pickAns(q);
  setTimeout(() => {
    $('#ai-typing').remove();
    chat.insertAdjacentHTML('beforeend', msgAi(a));
    const b = chat.lastElementChild.querySelector('.bubble');
    if (motion()) {
      const nodes = [...b.children]; nodes.forEach(n => n.style.opacity = 0);
      nodes.forEach((n, k) => setTimeout(() => { n.style.transition = 'opacity .35s'; n.style.opacity = 1; chat.scrollTop = chat.scrollHeight; }, 140 * k));
    }
    chat.scrollTop = chat.scrollHeight; aiBusy = false;
    if (chatSel < 0 || chatSel >= CHATS.length) { CHATS.unshift({t: q.length > 34 ? q.slice(0, 34) + '…' : q, q, a}); chatSel = 0; renderHist(); }
  }, motion() ? 1000 : 50);
}
$('#ai-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#ai-input'); ask(i.value); i.value = ''; i.style.height = ''; });
$('#ai-input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#ai-form').requestSubmit(); } });
$('#ai-input').addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(140, e.target.scrollHeight) + 'px'; });
$('#ai-sugg').addEventListener('click', e => { const c = e.target.closest('[data-q]'); if (c) ask(c.dataset.q); });
$('#ai-hist').addEventListener('click', e => { const b = e.target.closest('[data-chat]'); if (b) loadChat(+b.dataset.chat); });
$('#ai-new').addEventListener('click', () => { chatSel = -1; loadChat(-1); $('#ai-input').focus(); });
document.addEventListener('click', e => { const a = e.target.closest('[data-ai-alert]'), g = e.target.closest('[data-ai-go]'); if (a) openAlertFor(a.dataset.aiAlert); if (g) show(g.dataset.aiGo); });
renderHist(); loadChat(0);
reveal.ai = () => { growAll('ai'); };

/* =====================================================================
   Словарь терминов
   ===================================================================== */
const GCAT = {fut: ['Фьючерсы и маржа', 't-expiry'], perf: ['Доходность и риск', 't-report'], port: ['Метрики портфеля', 't-coupon'], deals: ['Сделки и FIFO', 't-div'], co: ['Компании', 't-reminder']};
const SEC = {overview: 'Обзор портфеля', analytics: 'Аналитика', deals: 'Сделки и операции', terminal: 'Терминал', risk: 'Риск и план', company: 'Анализ компании'};
const GLOSS = [
  {k: 'vm', t: 'Вариационная маржа', c: 'fut', d: 'Результат переоценки открытых фьючерсных позиций во время клиринга по расписанию биржи. Приходит или списывается деньгами каждый день.', f: 'VM = (P тек − P расч) ÷ S × C × N', v: [['P тек', 'текущая расчётная цена'], ['P расч', 'цена предыдущего клиринга'], ['S', 'минимальный шаг цены'], ['C', 'стоимость шага в рублях'], ['N', 'число контрактов, шорт — с минусом']], ex: [['Цена: было → стало', '3 200 → 3 250 п.'], ['Шаг / стоимость шага', '10 п. / 15 ₽'], ['Позиция', '2 контракта, лонг'], ['Расчёт', '(3 250 − 3 200) ÷ 10 × 15 × 2']], ans: '+150 ₽', w: ['terminal', 'deals']},
  {k: 'go', t: 'Гарантийное обеспечение (ГО)', c: 'fut', d: 'Залог, который биржа блокирует на счёте за каждый открытый фьючерсный контракт. Это не плата, деньги вернутся при закрытии.', f: 'ГО позиции = ГО контракта × N', v: [['ГО контракта', 'задаёт биржа, меняется'], ['N', 'число контрактов']], ex: [['ГО одного Si', '15 600 ₽'], ['Контрактов', '2'], ['Расчёт', '15 600 × 2']], ans: '31 200 ₽', w: ['risk', 'terminal']},
  {k: 'twr', t: 'Доходность (TWR)', c: 'perf', d: 'Доходность портфеля без влияния пополнений и выводов. Позволяет честно сравнить себя с индексом или вкладом.', f: 'TWR = Π (1 + rᵢ) − 1', v: [['rᵢ', 'доходность i-го дня без учёта внесённых денег']], ex: [['1-й день', '+1,0%'], ['2-й день', '−0,5%'], ['Расчёт', '1,010 × 0,995 − 1']], ans: '+0,50%', w: ['overview', 'analytics']},
  {k: 'dd', t: 'Максимальная просадка', c: 'perf', d: 'Самое глубокое падение стоимости от пика до следующего минимума за период. Показывает, насколько больно было бы держать портфель.', f: 'MDD = min (Vₜ ÷ max V до t − 1)', v: [['Vₜ', 'стоимость в день t'], ['max V', 'предыдущий максимум']], ex: [['Пик', '6 000 000 ₽'], ['Минимум после пика', '5 924 400 ₽'], ['Расчёт', '5 924 400 ÷ 6 000 000 − 1']], ans: '−1,26%', w: ['overview', 'analytics']},
  {k: 'vol', t: 'Волатильность', c: 'perf', d: 'Насколько сильно стоимость колеблется день ко дню. Чем выше, тем «нервнее» портфель и тем шире разброс исходов.', f: 'σ = √( Σ (rᵢ − r̄)² ÷ (n − 1) )', v: [['rᵢ', 'дневная доходность'], ['r̄', 'средняя дневная доходность'], ['n', 'число дней']], ex: [['Дней в выборке', '31'], ['Средняя доходность', '+0,004%'], ['Разброс', 'стандартное отклонение']], ans: '0,19%', w: ['overview', 'analytics']},
  {k: 'sharpe', t: 'Коэффициент Шарпа', c: 'perf', d: 'Сколько доходности приходится на единицу риска. Больше 1 — хорошо, около 0 — не лучше безрисковой ставки.', f: 'Sharpe = (R − R₀) ÷ σ', v: [['R', 'годовая доходность'], ['R₀', 'безрисковая ставка'], ['σ', 'годовая волатильность']], ex: [['Доходность', '24%'], ['Ставка', '16%'], ['Волатильность', '9,5%'], ['Расчёт', '(24 − 16) ÷ 9,5']], ans: '0,84', w: ['analytics']},
  {k: 'winrate', t: 'Доля прибыльных сделок', c: 'deals', d: 'Какая часть закрытых сделок принесла прибыль. Сама по себе мало говорит — важен ещё размер прибылей и убытков.', f: 'Winrate = прибыльные ÷ все закрытые', v: [], ex: [['Закрыто сделок', '12'], ['Из них в плюсе', '9'], ['Расчёт', '9 ÷ 12']], ans: '75%', w: ['overview', 'analytics']},
  {k: 'pf', t: 'Коэффициент прибыльности', c: 'deals', d: 'Во сколько раз сумма прибылей больше суммы убытков. Меньше 1 — убытки перевешивают, даже если прибыльных сделок больше.', f: 'PF = Σ прибылей ÷ Σ убытков', v: [], ex: [['Сумма прибылей', '11 542,56 ₽'], ['Сумма убытков', '79 099 ₽'], ['Расчёт', '11 542,56 ÷ 79 099']], ans: '0,15', w: ['overview', 'analytics']},
  {k: 'fifo', t: 'Метод FIFO', c: 'deals', d: '«Первым купил — первым продал»: при продаже сначала закрываются самые ранние покупки. Так брокер и налоговая считают результат.', f: 'результат = продажа − цена самых ранних покупок', v: [], ex: [['Купили', '10 шт. по 100 ₽, потом 10 шт. по 120 ₽'], ['Продали', '10 шт. по 130 ₽'], ['Расчёт', '(130 − 100) × 10']], ans: '+300 ₽', w: ['deals']},
  {k: 'realized', t: 'Реализованный результат', c: 'deals', d: 'Прибыль или убыток по уже закрытым сделкам с учётом комиссий. В отличие от «бумажного» результата, он зафиксирован.', f: 'Σ (продажа − покупка) × кол-во − комиссии', v: [], ex: [['Продали LKOH', '100 шт. по 7 155,46 ₽'], ['Купили раньше', 'по 7 942,33 ₽'], ['Комиссии', '286 ₽']], ans: '−78 973 ₽', w: ['overview', 'deals']},
  {k: 'rr', t: 'Риск / прибыль (R/R)', c: 'port', d: 'Во сколько раз потенциальная прибыль сделки больше возможного убытка до стопа. Обычно ищут от 2 и выше.', f: 'R/R = |цель − вход| ÷ |вход − стоп|', v: [], ex: [['Вход', '301 ₽'], ['Стоп', '294 ₽'], ['Цель', '318 ₽'], ['Расчёт', '17 ÷ 7']], ans: '2,43', w: ['risk']},
  {k: 'pe', t: 'P/E', c: 'co', d: 'За сколько лет прибыль компании окупит её текущую цену. Ниже — дешевле относительно прибыли, но смотреть стоит вместе с ростом и долгом.', f: 'P/E = капитализация ÷ чистая прибыль', v: [], ex: [['Капитализация', '250 млрд ₽'], ['Чистая прибыль', '18,5 млрд ₽'], ['Расчёт', '250 ÷ 18,5']], ans: '13,5×', w: ['company']},
  {k: 'roe', t: 'ROE', c: 'co', d: 'Сколько прибыли компания зарабатывает на каждый рубль собственного капитала акционеров.', f: 'ROE = чистая прибыль ÷ собственный капитал', v: [], ex: [['Чистая прибыль', '18,5 млрд ₽'], ['Капитал', '101,6 млрд ₽'], ['Расчёт', '18,5 ÷ 101,6']], ans: '18,2%', w: ['company']}
];
let gCat = 'all', gSel = 'vm', gQ = '';
addScreen('glossary', `
  <header class="page-head"><div><h1>Словарь терминов</h1><p class="sub">Понятные определения, формулы и примеры на цифрах.</p></div></header>
  <div class="tabs-line"><div class="chips" id="g-cats"><button class="chip" data-c="all" aria-pressed="true">Все термины</button>${Object.entries(GCAT).map(([k, [n]]) => `<button class="chip" data-c="${k}">${n}</button>`).join('')}</div><label class="field" style="height:34px;width:280px">${icon('i-search', 'i dim')}<input id="g-q" placeholder="Термин, формула или определение"></label></div>
  <div class="gl">
    <article class="card"><div class="card-head" style="margin-bottom:8px"><span class="dim" style="font-size:12px" id="g-count"></span><span class="dim" style="font-size:12px">А–Я</span></div><div class="gl-list" id="g-list"></div></article>
    <article class="card gl-detail" id="g-detail"></article>
  </div>`);
function renderGList() {
  const q = gQ.trim().toLowerCase();
  const list = GLOSS.filter(g => (gCat === 'all' || g.c === gCat) && (!q || `${g.t} ${g.d} ${g.f}`.toLowerCase().includes(q))).sort((a, b) => a.t.localeCompare(b.t, 'ru'));
  $('#g-count').textContent = `Найдено: ${list.length}`;
  $('#g-list').innerHTML = list.map(g => `<button class="gl-item ${g.k === gSel ? 'sel' : ''}" data-g="${g.k}"><span class="t1"><span>${g.t}</span><span class="type ${GCAT[g.c][1]}"><i></i>${GCAT[g.c][0].split(' ')[0]}</span></span><small>${g.d}</small></button>`).join('') || `<div class="empty-line">${icon('i-search')}Ничего не нашлось.</div>`;
}
function renderGDetail() {
  const g = GLOSS.find(x => x.k === gSel) || GLOSS[0], [cn, cc] = GCAT[g.c];
  const rel = GLOSS.filter(x => x.c === g.c && x.k !== g.k).slice(0, 4);
  const el = $('#g-detail');
  el.innerHTML = `<span class="type ${cc}"><i></i>${cn}</span><h2>${g.t}</h2><p class="lead">${g.d}</p>
    <div class="gl-cols">
      <div class="card" style="background:var(--surface)"><div class="card-head"><h3>Формула</h3></div><div class="formula">${g.f}</div>${g.v.length ? `<div class="vars">${g.v.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>` : ''}</div>
      <div class="card example" style="background:var(--surface)"><div class="card-head"><h3>Пример</h3></div>${g.ex.map(([a, b]) => `<div class="kv2"><span>${a}</span><b style="text-align:right">${b}</b></div>`).join('')}<div class="ans"><span class="muted">${g.t}</span><b class="${g.ans.startsWith('−') ? 'neg' : g.ans.startsWith('+') ? 'pos' : ''}">${g.ans}</b></div></div>
    </div>
    <div class="src-line" style="margin-top:16px"><span>Где в Invest:</span><span class="where">${g.w.map(s => `<button class="chip" data-g-go="${s}">${SEC[s]}${icon('i-right', 'i i-sm')}</button>`).join('')}</span></div>
    ${rel.length ? `<div class="src-line"><span>Похожие:</span><span class="where">${rel.map(r => `<button class="chip" data-g="${r.k}">${r.t}</button>`).join('')}</span></div>` : ''}`;
  if (motion()) el.animate([{opacity: 0, transform: 'translateX(6px)'}, {opacity: 1, transform: 'none'}], {duration: 260, easing: 'ease-out'});
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]'); if (g && g.closest('.screen[data-screen="glossary"]')) { gSel = g.dataset.g; renderGList(); renderGDetail(); return; }
  const go = e.target.closest('[data-g-go]'); if (go) show(go.dataset.gGo);
});
$('#g-cats').addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (!c) return; gCat = c.dataset.c; $$('#g-cats .chip').forEach(x => x.setAttribute('aria-pressed', x === c ? 'true' : 'false')); renderGList(); });
$('#g-q').addEventListener('input', e => { gQ = e.target.value; renderGList(); });
renderGList(); renderGDetail();
reveal.glossary = () => growAll('glossary');
// «Подробнее в словаре» из ⓘ ведёт в раздел словаря на нужный термин
const TERM_MAP = {dd: 'dd', vol: 'vol', pf: 'pf', win: 'winrate', pe: 'pe', roe: 'roe', result: 'twr', twr: 'twr', realized: 'realized', closedres: 'realized', sharpe: 'sharpe', rr: 'rr'};
L.termHook = k => { const g = TERM_MAP[k]; if (!g) return false; gSel = g; gCat = 'all'; gQ = ''; $('#g-q').value = ''; $$('#g-cats .chip').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === 'all' ? 'true' : 'false')); renderGList(); renderGDetail(); L.closeDrawer(); show('glossary'); return true; };

/* =====================================================================
   Подписи, поиск, сравнение
   ===================================================================== */
Object.assign(NOTES, {
  terminal: '<b>Было:</b> плоские вкладки с одним тикером. <b>Стало:</b> вкладки как в браузере — логотип, цена и изменение за день, закрытие по ×, «+» открывает выбор инструмента; справа списки (портфель, избранное, индексы), шапка инструмента с действиями. Попробуй: переключи вкладки, «Д → 1ч», свечи/линия, раскладку «2».',
  ai: '<b>Новое:</b> полноценный чат Nexus AI — история разговоров слева, контекст (портфель, период) сверху, ответы с цифрами-плашками, источниками и действиями. Нажми подсказку или напиши вопрос — ответы в демо заготовлены.',
  deals: '<b>Было:</b> высокие строки, у каждой кнопка «Детали операции», служебные пояснения над таблицей. <b>Стало:</b> операции сгруппированы по дням с итогом дня, компактные строки с цветным типом, детали — по клику в боковой панели, фильтры-чипы и поиск. Вкладка «Закрытые позиции» — с полосой результата.',
  analytics: '<b>Было:</b> много блоков «Нет данных» и длинных пояснений. <b>Стало:</b> пять ключевых цифр, «Откуда результат» (пополнения против рынка), проверка данных списком, доходность по месяцам, просадки; вкладки «Результаты сделок», «Анализ инструмента» с сезонностью и «Карта рынка».',
  risk: '<b>Было:</b> пустые счётчики и таблица сценариев. <b>Стало:</b> идеи с наглядной шкалой «стоп — вход — цель» и текущей ценой, R/R; калькулятор считает сам при вводе и показывает риск против потенциала; обеспечение — одной полосой.',
  glossary: '<b>Стало:</b> тот же словарь, но чище: категории-чипы, поиск, крупная формула и пример на цифрах, ссылки «Где в Invest» и похожие термины. Ссылка «Подробнее в словаре» в каждой ⓘ ведёт сюда.'
});
Object.assign(NOW_IMGS, {terminal: ['terminal'], ai: [], deals: ['deals'], analytics: ['analytics', 'analytics-deals'], risk: ['risk', 'risk-calc'], glossary: ['glossary']});
$('#compare').addEventListener('click', e => { if (L.current === 'ai') { e.stopImmediatePropagation(); toast('В текущем Invest этого экрана нет — в учебном режиме Nexus AI выключен'); } }, true);
SECTION_ITEMS.push(
  ['terminal', 'Терминал', 'Графики, вкладки инструментов, списки', 'i-terminal'],
  ['ai', 'Nexus AI', 'Вопросы о портфеле, сделках и компаниях', 'i-spark'],
  ['deals', 'Сделки и операции', 'Операции по дням, закрытые позиции', 'i-receipt'],
  ['analytics', 'Аналитика', 'Доходность, просадки, результаты сделок, карта', 'i-chart'],
  ['risk', 'Риск и план', 'Идеи, калькулятор позиции, обеспечение', 'i-shield'],
  ['glossary', 'Словарь терминов', 'Определения, формулы и примеры', 'i-book']
);
})();
