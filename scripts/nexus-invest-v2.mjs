// Invest Workspace page, design refresh approved by the owner on 30.11.2026
// (lab: .tmp/invest-site-design-lab in sitecreate). Static markup with RU/EN
// through data-nx-en; behaviour lives in assets/invest-v2/invest-v2.js and
// assets/invest-v2/film.js. Every number on the page is either from plans.json
// or a labelled synthetic example; the films run the new Invest interface on
// sample data inside invest-app/.
import { catalog, priceFor, freeAvailable } from './nexus-plans.mjs';

const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const tr = (ru, en) => `<span data-nx-en="${esc(en)}">${esc(ru)}</span>`;
const NB = ' ';
const rub = v => Math.round(v).toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';

const PATHS = {
  go: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  ext: '<path d="M7 17 17 7M7 7h10v10"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  chart: '<path d="M4 4v16h16M7 14l4-4 4 2 5-6"/>',
  candles: '<path d="M7 3v4m0 10v4M17 3v6m0 9v3M5 7h4v10H5zM15 9h4v9h-4z"/>',
  bell: '<path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4l-2 4Zm5 3h4"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z"/><path d="m3 7 9 5 9-5M12 12v10m-5-17 10 6"/>',
  diamond: '<path d="m7 3-5 6 10 13L22 9l-5-6H7Z"/><path d="M2 9h20M7 3l5 19L17 3M7 3l5 6 5-6"/>',
  crown: '<path d="m3 7 5 4 4-7 4 7 5-4-3 13H6L3 7Z"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.6-4M4 13a8 8 0 0 0 14.6 4M4 4v4h4M20 20v-4h-4"/>'
};
const ic = (name, cls = '') => `<svg class="iv-i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
const info = (ru, en) => `<button class="iv-info" type="button" aria-label="Подсказка" data-nx-aria-en="Details" data-tip="${esc(ru)}" data-tip-en="${esc(en)}">i</button>`;
const btn = (href, ru, en, kind = '', icon = 'go', attrs = '') => `<a class="iv-btn ${kind ? 'iv-btn-' + kind : ''}" href="${href}"${attrs}>${icon === 'download' ? ic('download') : ''}${tr(ru, en)}${icon === 'go' ? ic('go', 'iv-i-go') : ''}</a>`;
const demoBtn = (ru, en, kind = 'primary', screen = '') => `<a class="iv-btn iv-btn-${kind}" href="#demo" data-open-demo${screen ? `="${screen}"` : ''}>${kind === 'primary' ? '' : ic('play')}${tr(ru, en)}${kind === 'primary' ? ic('go', 'iv-i-go') : ''}</a>`;

const CUR = '<svg class="film-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.6L9.6 19z"/></svg><span class="film-ripple" aria-hidden="true"></span>';
const film = (key, cap = ['Учебные данные', 'Sample data'], min = '') =>
  `<div class="film" data-film="${key}"${min ? ` data-film-min="${min}"` : ''}><div class="film-vp"><div class="film-cam" style="width:1440px;height:900px"><div class="film-scr"></div>${CUR}</div><div class="film-cut on"></div><span class="film-cap">${tr(...cap)}</span></div></div>`;

// Broker list confirmed by the owner on 30.11.2026: T-Investments is available;
// the rest are in the test build ("Скоро"), QUIK brokers through the desktop terminal.
const BROKERS = [
  [['Т-Инвестиции', 'T-Investments'], 'Т', '#FFDD2D', '#1C1C1E', 'live'],
  [['Финам', 'Finam'], 'Ф', '#0A8F9C', '#fff', 'soon'],
  [['Bybit Global', 'Bybit Global'], 'B', '#17181E', '#F7A600', 'soon'],
  [['MEXC', 'MEXC'], 'M', '#1B57F5', '#fff', 'soon'],
  [['СберИнвестиции', 'SberInvestments'], 'С', '#21A038', '#fff', 'soon', 'QUIK'],
  [['Альфа-Инвестиции', 'Alfa Investments'], 'А', '#EF3124', '#fff', 'soon', 'QUIK'],
  [['ВТБ', 'VTB'], 'ВТБ', '#0A2973', '#fff', 'soon', 'QUIK'],
  [['БКС', 'BCS'], 'Б', '#15181F', '#5AA2FF', 'soon', 'QUIK'],
  [['Газпромбанк', 'Gazprombank'], 'ГПБ', '#004C99', '#fff', 'soon', 'QUIK'],
  [['ПСБ', 'PSB'], 'ПСБ', '#EA5B0C', '#fff', 'soon', 'QUIK'],
  [['Россельхозбанк', 'Rosselkhozbank'], 'Р', '#007A3D', '#FFD200', 'soon', 'QUIK'],
  [['АТОН', 'ATON'], 'А', '#0B2D59', '#fff', 'soon', 'QUIK']
];
const STATUS = {live: ['Подключено', 'Connected'], soon: ['Скоро', 'Coming soon']};
const mono = (m, bg, fg, size = '') => `<span class="iv-mono ${size} ${m.length >= 3 ? 'l3' : ''}" style="--b:${bg};--f:${fg}" aria-hidden="true">${esc(m)}</span>`;

function hero() {
  return `<section class="iv-hero" id="hero"><div class="iv-shell">
  <div class="iv-hero-text">
    <nav class="iv-crumb iv-rv" aria-label="Путь по сайту" data-nx-aria-en="Breadcrumb"><a href="index.html">Nexus</a><span aria-hidden="true">/</span><span aria-current="page">Invest Workspace</span></nav>
    <h1 class="iv-rv" style="--i:1">${tr('Портфель в деталях.', 'Every detail of your portfolio.')} <span class="iv-grad">${tr('Решения — в контексте.', 'Every decision in context.')}</span></h1>
    <p class="iv-lead iv-rv" style="--i:2">${tr('Что изменилось, из чего сложился результат и что держать в поле зрения. Ваши счета, аналитика и план — в Invest Workspace.', 'What changed, what drove your return, and what to keep in view. Your accounts, analytics and plans in Invest Workspace.')}</p>
    <div class="iv-actions iv-rv" style="--i:3">${demoBtn('Попробовать демо', 'Try the demo')}${btn('pricing.html', 'Выбрать тариф', 'View plans', '', 'none')}</div>
  </div>
  <div class="iv-trailer iv-rv" style="--i:4" id="demo">${film('tour', undefined, '0.1')}<button class="iv-trailer-open" type="button" data-open-demo><span class="iv-to-pill">${ic('play')}${tr('Открыть демо', 'Open the demo')}</span></button></div>
</div></section>`;
}

const REELS = [
  ['overview', 'chart', ['Из чего сложился результат', 'What drove your return'], ['Отделяйте движение рынка от пополнений. Смотрите сделки, выплаты и комиссии за выбранный период.', 'Separate market moves from deposits. Review trades, payouts and fees for the period you choose.'],
    [['Неделя, месяц, год или свой период', 'Week, month, year or a custom period'], ['Стоимость — со ступеньками пополнений, результат — от нуля', 'Value shows deposit steps; return starts from zero'], ['ⓘ у каждой цифры: что это и как считается', 'An ⓘ next to every number: what it is and how it is calculated']]],
  ['terminal', 'candles', ['Терминал и несколько графиков', 'Terminal and multiple charts'], ['Свечи, списки инструментов и вкладки как в браузере: открывайте инструменты рядом и сравнивайте.', 'Candles, watchlists and browser-style tabs: open instruments side by side and compare them.'],
    [['Вкладки с ценой и изменением за день', 'Tabs with price and daily change'], ['Таймфреймы от минуты до дня', 'Timeframes from one minute to one day'], ['Один или два графика рядом', 'One chart or two side by side']], ['Plus и Pro', 'Plus and Pro', 'pro']],
  ['alerts', 'bell', ['Ценовые уведомления', 'Price alerts'], ['Задайте цену — уведомление придёт в Invest и в Telegram.', 'Set a price and get an alert in Invest and in Telegram.'],
    [['Выше, ниже или пересечение цены', 'Above, below or crossing a price'], ['Быстрые +1 %, +3 %, +5 % от текущей', 'Quick +1%, +3%, +5% from the current price'], ['История срабатываний рядом', 'Trigger history right next to it']]],
  ['events', 'cal', ['События и новости по вашим активам', 'Events and news for your holdings'], ['Важные даты по бумагам из портфеля, личные напоминания и лента новостей с чтением рядом.', 'Key dates for the securities you hold, personal reminders and a news feed with a reader alongside.'],
    [['Нажмите на дату — останется только она', 'Click a date to see only that day'], ['Новость открывается рядом, без переходов', 'News opens alongside, without leaving the page'], ['Свои напоминания в том же календаре', 'Your own reminders in the same calendar']], ['Календарь — с тарифа Обычный', 'Calendar from the Standard plan', 'pro']],
  ['ai', 'spark', ['Nexus AI видит ваш портфель', 'Nexus AI sees your portfolio'], ['Спросите, откуда просадка или какие выплаты ждать, — ответ строится по вашим операциям и календарю.', 'Ask where a drawdown came from or which payouts to expect; the answer is built from your transactions and calendar.'],
    [['Подсказки-вопросы в один клик', 'Suggested questions in one click'], ['Из ответа — сразу уведомление или график', 'Turn an answer into an alert or a chart'], ['История разговоров под рукой', 'Conversation history at hand']], ['Скоро · ещё не в приложении', 'Coming soon · not in the app yet', 'soon']]
];
function reels() {
  return `<section class="iv-sec iv-reels" id="inside"><div class="iv-shell">
  <div class="iv-reels-head">
    <span class="iv-kicker iv-rv">${tr('Invest в деле', 'Invest in action')}</span>
    <h2 class="iv-rv">${tr('Как это работает — на настоящем интерфейсе.', 'How it works, on the real interface.')}</h2>
    <p class="iv-lead iv-rv">${tr('Курсор сам проходит по разделам Invest. Без монтажа: это само приложение на учебных данных.', 'The cursor walks through Invest on its own. No editing: this is the app itself on sample data.')}</p>
    <div class="iv-actions iv-rv">${demoBtn('Попробовать самому', 'Try it yourself', 'glass')}</div>
    <p class="nx-demo-language iv-demo-lang" hidden>The demo interface is in Russian.</p>
  </div>
  ${REELS.map(([key, icon, h, p, items, badge], i) => `<div class="iv-reel ${i % 2 ? 'rev' : ''}">
    <div class="iv-reel-txt iv-rv"><span class="iv-reel-num">0${i + 1}</span><span class="iv-reel-ic">${ic(icon)}</span><h3>${tr(...h)}</h3><p>${tr(...p)}</p><ul>${items.map(x => `<li>${ic('check')}${tr(...x)}</li>`).join('')}</ul>${badge ? `<span class="iv-badge ${badge[2]}">${tr(badge[0], badge[1])}</span>` : ''}</div>
    <div class="iv-reel-stage iv-rv" style="--i:1"><div class="iv-reel-scene">${film(key)}</div></div>
  </div>`).join('')}
</div></section>`;
}

// FUTOI card: the board on the front, the net-position chart on the back (click flips).
// Example data only; the chart series is generated in invest-v2.js and labelled as such.
export function futoiCard() {
  const group = (ru, en, cls, long, short, net, counts) => `<div class="iv-pgroup iv-grow">
      <h4>${tr(ru, en)}<span class="iv-net ${cls}">${tr('нетто', 'net')} ${net}${info(`<b>Нетто-позиция</b>Лонг − шорт в контрактах.<br><code>${long} − ${short} = ${net}</code><br>Пример данных.`, `<b>Net position</b>Long − short, in contracts.<br><code>${long} − ${short} = ${net}</code><br>Illustrative data.`)}</span></h4>
      <div class="iv-pvals"><span>${long}</span><span>${short}</span></div>
      <div class="iv-pbar"><i style="flex:${long.replace(/\D/g, '')}"></i><i style="flex:${short.replace(/\D/g, '')}"></i></div>
      <div class="iv-pdl"><span>${tr('Участников в лонг / шорт', 'Participants, long / short')}</span><b>${counts}</b></div>
    </div>`;
  const flipBtn = (ru, en) => `<button class="iv-flip-btn" type="button" data-flip>${ic('sync')}${tr(ru, en)}</button>`;
  return `<div class="iv-flip iv-rv" data-flip-card>
  <div class="iv-flip-in">
    <figure class="iv-board iv-face iv-front" data-spot>
      <span class="iv-spot" aria-hidden="true"></span>
      <figcaption class="iv-board-head"><span><b>Si · USD / RUB</b><small>${tr('Пример данных FUTOI', 'Illustrative FUTOI data')}</small></span><span class="iv-badge pro">MOEX</span></figcaption>
      <div class="iv-pkey"><span>${tr('Лонг', 'Long')}</span><span>${tr('Шорт', 'Short')}</span></div>
      ${group('Физические лица', 'Individuals', 'pos', '128 460', '86 320', '+42 140', '24 182 / 16 904')}
      ${group('Юридические лица', 'Legal entities', 'neg', '92 180', '134 320', '−42 140', '842 / 1 106')}
      <div class="iv-interval"><strong>5<small>${tr('мин', 'min')}</small></strong><span>${tr('Шаг расчёта данных у Московской биржи', 'Moscow Exchange calculation interval')}<br><a class="iv-link" href="https://moexalgo.github.io/docs/method/futoi/" target="_blank" rel="noopener">${tr('Методология FUTOI', 'FUTOI methodology')}${ic('ext')}</a></span></div>
      ${flipBtn('График нетто-позиции', 'Net position chart')}
    </figure>
    <figure class="iv-board iv-face iv-back" data-spot aria-hidden="true">
      <span class="iv-spot" aria-hidden="true"></span>
      <figcaption class="iv-board-head"><span><b>${tr('Si · USD / RUB · нетто-позиция', 'Si · USD / RUB · net position')}</b><small>${tr('Пример данных FUTOI · не реальные значения', 'Illustrative FUTOI data · not real values')}</small></span><span class="iv-net-big"><strong data-futoi-now>+42 140</strong><small>${tr('на конец периода', 'at period end')}</small></span></figcaption>
      <div class="iv-seg iv-seg-sm" data-futoi-who role="radiogroup" aria-label="Группа участников" data-nx-aria-en="Participant group"><button type="button" role="radio" aria-checked="true" data-who="fiz">${tr('Физлица', 'Individuals')}</button><button type="button" role="radio" aria-checked="false" data-who="yur">${tr('Юрлица', 'Legal entities')}</button><span class="iv-thumb"></span></div>
      <div class="iv-chart" data-futoi-chart></div>
      <p class="iv-chart-note">${tr('История с задержкой 15 дней · шаг расчёта 5 минут', '15-day delayed history · 5-minute step')}</p>
      ${flipBtn('Доска позиций', 'Positions board')}
    </figure>
  </div>
</div>`;
}
export function futoiCopy({plansHref = '#plans'} = {}) {
  const pro = catalog.plans.find(p => p.id === 'pro');
  return `<div>
    <span class="iv-kicker iv-rv">${tr('Тариф Pro', 'Pro plan')}</span>
    <h2 class="iv-rv">${tr('Позиции участников.', 'Market participants.')} <span class="iv-accent">${tr('Больше контекста с Pro.', 'More context with Pro.')}</span></h2>
    <p class="iv-lead iv-rv">${tr('Смотрите, как распределены открытые позиции на Московской бирже: кто держит лонг, кто — шорт и как менялся баланс за выбранный исторический период.', 'See how open positions are distributed on the Moscow Exchange: long and short positions, and how the balance changed over a selected historical period.')}</p>
    <ul class="iv-ticks iv-rv">
      <li>${ic('check')}${tr('Физические и юридические лица — отдельно', 'Individuals and legal entities, separately')}</li>
      <li>${ic('check')}${tr('Контракты, число участников и изменение позиций', 'Contracts, participant counts and position changes')}</li>
      <li>${ic('check')}${tr('Статистика FUTOI рядом с графиком инструмента', 'FUTOI statistics next to the instrument chart')}</li>
    </ul>
    <div class="iv-pro-plate iv-rv"><span class="iv-pp-ic">${ic('check')}</span><b>${tr(`Входит в тариф ${pro.name}`, `Included in ${pro.en}`)}</b>${plansHref ? `<a class="iv-link" href="${plansHref}">${tr('Тарифы', 'Plans')}${ic('go')}</a>` : ''}</div>
    <p class="iv-note iv-rv">${tr('В Pro доступна история FUTOI с задержкой 15 дней. Пятиминутный шаг срезов описывает исторические данные; оперативный поток в подписку не входит.', 'Pro includes FUTOI history with a 15-day delay. Five-minute snapshots describe historical data; a live feed is not included.')}</p>
  </div>`;
}
export function futoiSection(opts) {
  return `<section class="iv-sec iv-futoi-sec" id="participants"><div class="iv-shell"><div class="iv-futoi">${futoiCopy(opts)}${futoiCard()}</div></div></section>`;
}
function futoi() { return futoiSection(); }

function steps() {
  const live = BROKERS.filter(b => b[4] === 'live');
  const t = live[0];
  const list = [
    [['Установите приложение', 'Install the app'], ['Скачайте Nexus для Windows и войдите в аккаунт.', 'Download Nexus for Windows and sign in.']],
    [live.length === 1 ? [`Подключите ${t[0][0]}`, `Connect ${t[0][1]}`] : ['Подключите брокера', 'Connect your broker'], ['Для просмотра портфеля достаточно ключа с правами на чтение.', 'A read-only key is enough to view your portfolio.'], true],
    [['Откройте свой Workspace', 'Open your Workspace'], ['После синхронизации появятся счета, позиции и история операций.', 'Your accounts, positions and transaction history appear after sync.']]
  ];
  const chips = `<div class="iv-chips"><span class="iv-bchip">${mono(t[1], t[2], t[3], 'sm')}${tr(...t[0])}${ic('check')}</span><a class="iv-bchip more" href="#brokers">${tr('Все подключения', 'All connections')}${ic('go')}</a></div>`;
  return `<section class="iv-sec" id="steps"><div class="iv-shell">
  <div class="iv-sec-head">
    <div><span class="iv-kicker iv-rv">${tr('Как начать', 'Getting started')}</span><h2 class="iv-rv">${tr('От установки к своему портфелю.', 'From installation to your portfolio.')}</h2></div>
    <p class="iv-rv">${tr('Подключение начинается в Nexus. Данные Invest остаются на вашем компьютере.', 'Start in Nexus. Your Invest data stays on your computer.')}</p>
  </div>
  <div class="iv-steps">
    <div><ol class="iv-slist">${list.map(([h, p, c], i) => `<li class="iv-sitem iv-rv" style="--i:${i}"><span class="iv-snum">${i + 1}</span><div><h3>${tr(...h)}</h3><p>${tr(...p)}</p>${c ? chips : ''}</div></li>`).join('')}</ol>
      <div class="iv-actions iv-rv">${btn('download.html', 'Установить Nexus', 'Install Nexus', 'primary', 'download')}</div></div>
    <div class="iv-reel-stage iv-steps-film iv-rv"><div class="iv-reel-scene">${film('connect', ['Подключение · макет на настоящем экране', 'Connection · mock-up on a real screen'])}</div></div>
  </div>
</div></section>`;
}

function brokers() {
  const item = (b, hidden) => `<span class="iv-mq-item is-${b[4]}"${hidden ? ' aria-hidden="true"' : ''}>${mono(b[1], b[2], b[3])}<b>${tr(...b[0])}</b>${b[5] ? `<small>${tr('через ' + b[5], 'via ' + b[5])}</small>` : ''}<span class="iv-badge ${b[4]}">${tr(...STATUS[b[4]])}</span></span>`;
  const rows = [BROKERS.filter((_, i) => i % 2 === 0), BROKERS.filter((_, i) => i % 2 === 1)];
  return `<section class="iv-sec iv-brokers" id="brokers" aria-labelledby="iv-brokers-title"><div class="iv-shell">
  <div class="iv-mq-label"><span class="iv-kicker" id="iv-brokers-title">${tr('Наши подключения', 'Our connections')}</span></div>
  <div class="iv-mq">${rows.map((r, i) => `<div class="iv-mq-row ${i ? 'rev' : ''}"><div class="iv-mq-track" style="--mq:${r.length * 6}s">${r.map(b => item(b)).join('')}${r.map(b => item(b, true)).join('')}</div></div>`).join('')}</div>
</div></section>`;
}

function security() {
  return `<section class="iv-sec iv-security" id="security"><div class="iv-shell"><div class="iv-safe iv-rv">
  <span class="iv-safe-ic">${ic('shield')}</span>
  <div><h3>${tr('Личный портфель остаётся личным.', 'Your portfolio stays personal.')}</h3><p>${tr('Брокерский ключ и рабочая база Invest хранятся на вашем компьютере. Nexus управляет аккаунтом и доступом к продукту.', 'Your broker key and Invest database stay on your computer. Nexus manages your account and product access.')}</p></div>
  <a class="iv-link" href="security.html">${tr('Как устроена защита', 'How protection works')}${ic('go')}</a>
</div></div></section>`;
}

function plans() {
  const terms = catalog.terms;
  // Saving against monthly payment, from the plans.json factors: 3 months ×2.7 → 10 %,
  // 12 months ×10 → ≈17 % (the owner chose to show the percentage on 30.11.2026).
  const saveOf = t => t.months > 1 ? Math.round((1 - t.factor / t.months) * 100) : 0;
  const tiers = [{...catalog.freePlan, monthlyRub: 0}, ...catalog.plans];
  const icons = {free: 'person', standard: 'cube', plus: 'diamond', pro: 'crown'};
  const valueLabel = (f, v) => ({
    one: ['Один брокерский счёт', 'One brokerage account'],
    multiple: ['Несколько брокерских счетов', 'Multiple brokerage accounts'],
    basic: [`${f.ru}: базовая`, `${f.en}: basic`],
    three: [`${f.ru}: до 3`, `${f.en}: up to 3`]
  }[v] || [f.ru, f.en]);
  const valueOf = (f, i) => i === 0 ? f.freeValue : f.values[i - 1];
  const features = i => {
    const out = [];
    if (i > 0) out.push([`Всё из тарифа ${tiers[i - 1].name}`, `Everything in ${tiers[i - 1].en}`]);
    for (const f of catalog.features) {
      const v = valueOf(f, i);
      if (v === 'no' || (i > 0 && v === valueOf(f, i - 1))) continue;
      out.push(valueLabel(f, v));
    }
    return out.map(x => `<li>${ic('check')}${tr(...x)}</li>`).join('');
  };
  const price = t => terms.map(term => {
    if (!t.monthlyRub) return `<div class="iv-price-t" data-t="${term.id}"><div class="iv-price"><strong>0${NB}₽</strong><small>${tr('без срока', 'no time limit')}</small></div><div class="iv-price-sub">${tr('Бесплатно, без оплаты', 'Free, no payment')}</div></div>`;
    const total = priceFor(t, term), per = total / term.months, approx = !Number.isInteger(per);
    const tip = info(`<b>Как считается</b>Сумма за срок = цена месяца × <code>${String(term.factor).replace('.', ',')}</code>. В месяц — сумма ÷ ${term.months}. Экономия ≈ ${saveOf(term)} % к оплате помесячно.<br>Из условий подписки, ревизия <code>${catalog.revision}</code>.`, `<b>How it is calculated</b>Total = monthly price × <code>${term.factor}</code>. Per month = total ÷ ${term.months}. About ${saveOf(term)}% less than paying monthly.<br>From the subscription terms, revision <code>${catalog.revision}</code>.`);
    return `<div class="iv-price-t" data-t="${term.id}"><div class="iv-price"><strong>${approx ? '≈' + NB : ''}${rub(per)}</strong><small>${tr('/ месяц', '/ month')}</small></div><div class="iv-price-sub">${term.months === 1 ? tr('при оплате за месяц', 'billed monthly') : `${tr(`${rub(total)} за ${term.label}`, `${rub(total)} for ${term.en}`)} ${tip}`}</div></div>`;
  }).join('');
  const cta = t => t.id === 'free'
    ? (freeAvailable ? btn('https://nexus.vertux.online/account.html?product=invest&register=1', 'Начать бесплатно', 'Start for free', 'glass', 'none') : demoBtn('Попробовать демо', 'Try the demo', 'glass'))
    : `<a class="iv-btn ${t.id === 'plus' ? 'iv-btn-primary' : 'iv-btn-glass'}" href="https://nexus.vertux.online/account.html?plan=invest-${t.id}&amp;months=1" data-plan-link="${t.id}">${tr('Оформить подписку', 'Choose this plan')}</a>`;
  const seg = `<div class="iv-seg" role="radiogroup" aria-label="Срок" data-nx-aria-en="Term">${terms.map((t, i) => `<button type="button" role="radio" data-term="${t.id}" data-months="${t.months}" aria-checked="${i === 0}">${tr(t.label, t.en)}${saveOf(t) ? ` <small>−${saveOf(t)}${NB}%</small>` : ''}</button>`).join('')}<span class="iv-thumb"></span></div>`;
  return `<section class="iv-sec" id="plans"><div class="iv-shell">
  <div class="iv-plans-top">
    <span class="iv-kicker iv-rv">${tr('Тарифы', 'Plans')}</span>
    <h2 class="iv-rv">${tr('Ваш набор возможностей.', 'Your set of features.')} <span class="iv-accent">${tr('Удобный вам срок.', 'A term that suits you.')}</span></h2>
    <p class="iv-lead iv-rv">${tr('Бесплатный, Обычный, Plus и Pro: сравните предлагаемые возможности и условия.', 'Free, Standard, Plus and Pro: compare the proposed features and terms.')}</p>
    <div class="iv-rv">${seg}</div>
  </div>
  <div class="iv-pgrid iv-rv" data-term="${terms[0].id}">${tiers.map(t => `<article class="iv-pcard ${t.id === 'plus' ? 'hl' : ''}" data-spot><span class="iv-spot" aria-hidden="true"></span>${t.id === 'plus' ? `<span class="iv-flag">${ic('spark')}${tr('Выгодный выбор', 'Best value')}</span>` : ''}
    <div class="iv-pname"><span class="iv-p-ic">${ic(icons[t.id])}</span><b>${tr(t.name, t.en)}</b></div>
    <p class="iv-pdesc">${tr(t.description, t.descriptionEn)}</p>
    <div>${price(t)}</div>
    <ul class="iv-pfeat">${features(tiers.indexOf(t))}</ul>
    ${cta(t)}
  </article>`).join('')}</div>
  <div class="iv-plans-foot iv-rv"><span>${tr('Один аккаунт Nexus — для всех продуктов. Доступность оплаты платных тарифов отображается в кабинете.', 'One Nexus account for every product. Payment availability for the paid plans is shown in your account.')}</span><a class="iv-link" href="offer.html">${tr('Условия подписки', 'Subscription terms')}${ic('ext')}</a><a class="iv-link" href="pricing.html">${tr('Полное сравнение', 'Full comparison')}${ic('go')}</a></div>
</div></section>`;
}

const FAQ = [
  ['Можно отправить заявку брокеру из Invest?', 'Can I submit orders to my broker from Invest?', 'Да. На Plus, Pro и во время пробного периода владелец портфеля может подключить торговый ключ Т-Банка. Вы подтверждаете каждую заявку в терминале, а исполняет её брокер. Заметки и планы сделок не создают заявок.', 'Yes. Portfolio owners on Plus, Pro or an active trial can connect a T-Bank trading key. You confirm each order in the terminal. Your broker handles execution. Notes and trading plans never place orders.'],
  ['Можно посмотреть без подключения счёта?', 'Can I explore without connecting an account?', 'Да. Демо выше работает на вымышленных данных и не запрашивает брокерский ключ.', 'Yes. The demo above uses synthetic data and never asks for a broker key.'],
  ['Где находится мой портфель?', 'Where is my portfolio stored?', 'Рабочая база Invest и брокерский ключ находятся на вашем Windows-компьютере. Сайт управляет аккаунтом и подпиской, но не заменяет локальное приложение.', 'The Invest database and broker key are stored on your Windows computer. The website manages your account and subscription; it does not replace the local application.'],
  ['Когда можно оформить подписку?', 'When can I subscribe?', 'Зарегистрироваться можно уже сейчас: после подтверждения почты аккаунт работает на бесплатном тарифе без срока, а 30 дней тарифа Pro включаются кнопкой в кабинете. Доступность оплаты платных тарифов отображается в кабинете. Текущие условия и стоимость опубликованы в оферте.', 'You can register now: after you verify your email, your account works on the free plan with no time limit, and 30 days of Pro start with one button in your account. Payment availability for the paid plans is shown in your account. Current terms and prices are published in the public offer.']
];
function faq() {
  return `<section class="iv-sec" id="faq"><div class="iv-shell"><div class="iv-faq">
  <h2 class="iv-rv">${tr('Перед первым запуском.', 'Before you get started.')}</h2>
  <div class="iv-acc iv-rv">${FAQ.map(([q, qe, a, ae], i) => `<div class="iv-acc-item ${i === 0 ? 'open' : ''}"><button class="iv-acc-q" type="button" aria-expanded="${i === 0}" aria-controls="iv-faq-${i}">${tr(q, qe)}<span class="iv-pm" aria-hidden="true"></span></button><div class="iv-acc-a" id="iv-faq-${i}"><p>${tr(a, ae)}</p></div></div>`).join('')}</div>
</div></div></section>`;
}

const SCREENS = [['overview', 'Обзор портфеля', 'Portfolio overview'], ['terminal', 'Терминал', 'Terminal'], ['events', 'События и новости', 'Events and news'], ['ai', 'Nexus AI', 'Nexus AI'], ['alerts', 'Ценовые уведомления', 'Price alerts'], ['company', 'Анализ компании', 'Company analysis'], ['analytics', 'Аналитика', 'Analytics'], ['sync', 'Синхронизация', 'Sync']];
function final() {
  const tile = ([k, ru, en], hidden) => `<button class="iv-wt" type="button" tabindex="-1" data-open-demo="${k}"${hidden ? ' aria-hidden="true"' : ''}><img src="assets/invest-v2/screens/${k}.jpg" alt="" width="787" height="492" loading="lazy" decoding="async"><span class="iv-wt-cap">${tr(ru, en)}</span></button>`;
  const rot = n => SCREENS.slice(n).concat(SCREENS.slice(0, n));
  return `<section class="iv-sec iv-final" id="try"><div class="iv-shell">
  <div class="iv-final-text">
    <span class="iv-kicker iv-rv">Invest Workspace</span>
    <h2 class="iv-rv">${tr('Попробуйте Invest сейчас.', 'Try Invest now.')}</h2>
    <p class="iv-lead iv-rv">${tr('Демо работает на учебных данных и не просит брокерский ключ. Когда будете готовы — установите Nexus и подключите брокера.', 'The demo runs on sample data and never asks for a broker key. When you are ready, install Nexus and connect your broker.')}</p>
    <div class="iv-actions iv-rv">${demoBtn('Попробовать демо', 'Try the demo')}${btn('download.html', 'Скачать Nexus', 'Download Nexus', 'glass', 'download')}</div>
  </div>
  <div class="iv-wall" aria-hidden="true"><div class="iv-wall-in">${[0, 3, 6].map((n, i) => `<div class="iv-wall-row ${i === 1 ? 'r2' : ''}"><div class="iv-wall-track">${rot(n).map(s => tile(s)).join('')}${rot(n).map(s => tile(s, true)).join('')}</div></div>`).join('')}</div></div>
</div></section>`;
}

function overlay() {
  return `<div class="iv-ov" id="iv-demo" role="dialog" aria-modal="true" aria-label="Демо Invest" data-nx-aria-en="Invest demo" hidden><div class="iv-ov-bar"><img src="assets/vertux-mark.png" alt="" width="20" height="20">Invest Workspace · ${tr('демо на учебных данных', 'demo on sample data')}<span class="nx-demo-language" hidden>· The demo interface is in Russian</span><span class="iv-sp"></span><button class="iv-btn iv-btn-glass iv-btn-sm" type="button" data-close-demo>${ic('x')}${tr('Закрыть', 'Close')}</button></div><div class="iv-ov-host"></div></div><div class="iv-tip" role="tooltip" hidden></div>`;
}

export function investV2() {
  return `<div class="iv2 no-js">${hero()}${reels()}${futoi()}${steps()}${brokers()}${security()}${plans()}${faq()}${final()}${overlay()}</div>`;
}
