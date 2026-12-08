// Authored product page for the confectionery Workspace template.
// Every interface fragment below is a labelled illustrative example.
const glyph = name => `<svg viewBox="0 0 24 24" aria-hidden="true" class="nx-icon">${({
  orders:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  catalog:'<path d="M4 10h16v10H4zM6 10V8a6 6 0 0 1 12 0v2M4 14h16"/>',
  store:'<path d="M3 9 5 4h14l2 5M3 9h18v11H3zM3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  wait:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
})[name]}</svg>`;

const CONTACT = 'https://t.me/VertuxManager';
// The owner makes the workspace in the Nexus account; it opens after the first payment.
const SIGNUP = 'https://nexus.vertux.online/account.html?product=pastry';
// What each tariff opens matches the Nexus template; guide prices come from confectionery.json.
const tierCopy = {
  base:{name:['Базовый', 'Basic'], tag:['Всё для заказов', 'Everything for orders'], items:[
    ['Витрина с каталогом и фото', 'Storefront with catalogue and photos'], ['Заявки, корзина и время получения', 'Requests, cart and pickup times'],
    ['Календарь: лимиты, отпуск, лист ожидания', 'Calendar: limits, holidays, waitlist'], ['Кабинет покупателя и скидки постоянным', 'Customer accounts and loyalty discounts'],
    ['Доступ для одного человека', 'Access for one person']]},
  extended:{name:['Расширенный', 'Extended'], tag:['Для мастерской', 'For a workshop'], items:[
    ['Всё из «Базового»', 'Everything in Basic'], ['Свой домен для витрины', 'Your own domain for the storefront'],
    ['Места в календаре для постоянных', 'Calendar places kept for regulars'], ['Доступ до 3 человек', 'Access for up to 3 people']]},
  individual:{name:['Индивидуальный', 'Custom'], tag:['По договорённости', 'By agreement'], items:[
    ['Всё из «Расширенного»', 'Everything in Extended'], ['Команда до 20 человек', 'A team of up to 20'],
    ['Перенос клиентов и настройка под ключ', 'Customer import and turnkey setup'], ['ИИ-консультант на витрине — обсуждаем отдельно', 'An AI assistant on the storefront — discussed separately']]},
};
export const confectioneryTierCard = tr => ({key, monthlyRubReference}, index) => {
  const copy = tierCopy[key], amount = monthlyRubReference == null ? null : Number(monthlyRubReference).toLocaleString('ru-RU');
  return `<article class="nx-cf-price-card${index === 0 ? ' is-main' : ''}"><p class="nx-cf-tag">${tr(...copy.tag)}</p><h3>${tr(...copy.name)}</h3>`
    + (amount ? `<strong>${tr(`${amount} ₽`, `${amount} RUB`)}<small>${tr('в месяц', 'per month')}</small></strong>` : `<strong class="is-text">${tr('по договорённости', 'by agreement')}</strong>`)
    + `<ul>${copy.items.map(([ru, en]) => `<li>${glyph('check')}${tr(ru, en)}</li>`).join('')}</ul>`
    + `<a class="nx-button ${index === 0 ? 'nx-button-primary' : 'nx-button-quiet'}" href="${amount ? SIGNUP : CONTACT}"${amount ? '' : ' target="_blank" rel="noopener noreferrer"'}>${tr(amount ? 'Перейти в Nexus' : 'Обсудить', amount ? 'Go to Nexus' : 'Discuss')}${glyph('arrow')}</a></article>`;
};

// Product page, design approved in the Pastry lab on 30.11.2026 (variant «Сливки»):
// photos in an arch, the customer journey and the cabinet sections as films on the real
// storefront and cabinet (demo-confectionery, fictional data), formats as screens in perspective.
const ic = name => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic${name === 'arrow' ? ' arr' : ''}">${({
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  check:'<path d="m5 12 4 4L19 6"/>', arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  bag:'<path d="M4 10h16v10H4zM6 10V8a6 6 0 0 1 12 0v2M4 14h16"/>',
  store:'<path d="M3 9 5 4h14l2 5M3 9h18v11H3zM3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
})[name]}</svg>`;
const FILM_W = 1440, FILM_H = 900, FILM_GAP = 240;
const CURSOR = '<svg class="film-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.6L9.6 19z"/></svg><span class="film-ripple" aria-hidden="true"></span>';
const film = (key, width = FILM_W, extra = '') => `<div class="film film-${key}" data-film="${key}"><div class="film-vp"><div class="film-cam" style="width:${width}px;height:${FILM_H}px">${extra}${CURSOR}</div><div class="film-cut on" aria-hidden="true"></div></div></div>`;
const badge = (status, tr) => `<span class="badge st-${status}">${tr(...({new:['Новая', 'New'], ready:['Готова', 'Ready'], confirmed:['Подтверждена', 'Confirmed']})[status])}</span>`;

export function confectioneryPage({tr, plan}) {
  const price = Number(plan.monthlyRubReference).toLocaleString('ru-RU');
  const ctas = `<div class="s-ctas"><a class="b b-pri b-lg" href="${SIGNUP}">${tr('Перейти в Nexus', 'Go to Nexus')}${ic('arrow')}</a><a class="b b-lg" href="#demo">${tr('Попробовать демо', 'Try the demo')}${ic('arrow')}</a></div>`;

  /* фото в арке: четыре примера, заявка и статус даты меняются вместе с фото */
  const slides = [
    {file:'shokoladnyi', title:['Шоколадный с вишней', 'Chocolate cherry cake'], n:41, when:['пятница · 2 кг · надпись «С юбилеем, мама!»', 'Friday · 2 kg · “Happy anniversary, Mum!”'], status:'new', chip:['full', 'Пятница — занято, 3 из 3', 'Friday — booked, 3 of 3'], price:['от 3 200 ₽', 'from 3,200 RUB']},
    {file:'medovik', title:['Медовик', 'Honey cake'], n:36, when:['вторник · 1,5 кг · классический', 'Tuesday · 1.5 kg · classic'], status:'ready', chip:['free', 'Вторник — свободно', 'Tuesday — open'], price:['от 2 400 ₽', 'from 2,400 RUB']},
    {file:'kapkeiki', title:['Капкейки', 'Cupcakes'], n:40, when:['суббота · 12 шт. · солёная карамель', 'Saturday · 12 pcs · salted caramel'], status:'new', chip:['free', 'Суббота — свободно', 'Saturday — open'], price:['180 ₽ / шт.', '180 RUB / pc']},
    {file:'makaron', title:['Макарон, набор', 'Macaron box'], n:38, when:['четверг · 2 набора · предоплата получена', 'Thursday · 2 boxes · prepayment received'], status:'confirmed', chip:['free', 'Четверг — свободно', 'Thursday — open'], price:['1 300 ₽ / набор', '1,300 RUB / box']},
  ];
  const on = i => i === 0 ? ' on' : '';
  const hero = `<section class="a2-hero"><div class="wrap a2-hero-grid">
  <div class="a2-copy"><nav class="s-crumbs" aria-label="Путь по сайту" data-nx-aria-en="Breadcrumb"><a href="index.html">Nexus</a><i aria-hidden="true">/</i><span aria-current="page">Pastry Workspace</span></nav>
    <p class="a2-eyebrow" data-r>${ic('spark')}${tr('Pastry Workspace · для кондитерских', 'Pastry Workspace · for bakeries')}</p>
    <h1 data-r style="--d:1"><span>${tr('Ваши десерты.', 'Your desserts.')}</span> <em>${tr('Заказы — в\u00A0одном месте.', 'Orders in one place.')}</em></h1>
    <p class="s-lead" data-r style="--d:2">${tr('Витрина с каталогом, календарь свободных дат и заявки клиентов. Клиент выбирает торт и дату — вы видите заказ в кабинете и сами подтверждаете детали.', 'A storefront with your catalogue, a calendar of open dates and customer requests. Customers pick a cake and a date — you see the order in your workspace and confirm the details yourself.')}</p>
    <div data-r style="--d:3">${ctas}</div>
    <p class="s-small">${tr(`Подписка — от ${price} ₽ в месяц. Онлайн-оплата подписки пока недоступна.`, `Subscription from ${price} RUB per month. Online subscription payments are not available yet.`)}</p></div>
  <div class="a2-art" data-r="scale" style="--d:2" data-cf-arch>
    <div class="a2-tilt">
      <div class="a2-arch">${slides.map((s, i) => `<figure class="a2-slide${on(i)}"><img src="assets/pastry-v2/photos/${s.file}.webp" width="900" height="1125" alt="${s.title[0]}"${i ? ' loading="lazy"' : ''}></figure>`).join('')}</div>
      <div class="a2-chip a2-float" data-depth="40">${slides.map((s, i) => `<span class="a2-v${on(i)}"><i class="dot-${s.chip[0]}"></i>${tr(s.chip[1], s.chip[2])}</span>`).join('')}</div>
      <div class="a2-price a2-float" data-depth="60">${slides.map((s, i) => `<span class="a2-v${on(i)}">${tr(...s.price)}</span>`).join('')}</div>
      <div class="a2-ticket a2-float" data-depth="80">${slides.map((s, i) => `<span class="a2-v${on(i)}"><p>${tr(`Заявка №${s.n} · в кабинете`, `Request no. ${s.n} · in your workspace`)}</p><b>${tr(...s.title)}</b><span>${tr(...s.when)}</span>${badge(s.status, tr)}</span>`).join('')}</div>
    </div>
    <p class="a2-photo-note">${tr('Фото и заявки — примеры; на витрине будут ваши', 'Photos and requests are examples; your storefront shows yours')}</p>
  </div>
</div></section>`;

  const strip = `<section class="wrap a2-strip" aria-label="Что меняется" data-nx-aria-en="What changes">${[
    ['bag', 'Каталог вместо фото в переписке', 'A catalogue instead of photos in chats', 'Цены, начинки, размеры и сроки в одной карточке.', 'Prices, fillings, sizes and lead times on one card.'],
    ['cal', 'Календарь сам закрывает даты', 'The calendar closes dates for you', 'Выходные, лимит в день и срок предзаказа учитываются автоматически.', 'Days off, daily limits and lead times are applied automatically.'],
    ['receipt', 'Заявки не теряются', 'Requests don’t get lost', 'Каждая заявка получает номер и понятный статус.', 'Every request gets a number and a clear status.'],
  ].map(([icon, t, te, d, de], i) => `<div data-r style="--d:${i}">${ic(icon)}<span><b>${tr(t, te)}</b>${tr(d, de)}</span></div>`).join('')}</section>`;

  /* путь клиента: настоящая витрина → настоящий кабинет, одним роликом */
  const toast = `<div class="film-toast" style="left:${FILM_W + FILM_GAP + 520}px;top:24px">${ic('bell')}<span><b>${tr('Новая заявка', 'New request')}</b>${tr('Шоколадный с вишней · Анна (пример)', 'Chocolate cherry cake · Anna (example)')}</span></div>`;
  const how = `<section class="wrap a2-sec a2-how" data-phase="item"><div class="a2-head a2-head-c"><h2><span>${tr('Клиент оформляет заявку —', 'A customer sends a request —')}</span> <em>${tr('вы сразу видите её в кабинете.', 'you see it in your workspace at once.')}</em></h2><p>${tr('Так это выглядит на самом деле: витрина кондитерской и кабинет владельца, без монтажа. Данные вымышленные.', 'This is how it really works: the bakery storefront and the owner workspace, no editing. The data is fictional.')}</p></div>
  ${film('flow', FILM_W * 2 + FILM_GAP, toast)}
  <ol class="a2-how-steps">${[['item', 'Клиент выбирает торт и размер', 'The customer picks a cake and a size'], ['date', 'Отмечает свободную дату', 'Chooses an open date'], ['form', 'Оставляет имя и контакт', 'Leaves a name and a contact'], ['cab', 'Заявка уже у вас в кабинете', 'The request is already in your workspace']]
    .map(([p, ru, en], i) => `<li data-p="${p}"><span>${i + 1}</span>${tr(ru, en)}</li>`).join('')}</ol></section>`;

  /* живое демо — как сейчас: настоящие витрина и кабинет на вымышленных данных */
  const views = [['storefront', 'Витрина клиента', 'Customer storefront', 'Демо: витрина кондитерской', 'Demo: bakery storefront'],
    ['cabinet', 'Кабинет владельца', 'Owner workspace', 'Демо: кабинет владельца кондитерской', 'Demo: bakery owner workspace']];
  const demo = `<section class="nx-cf-live shell a2-sec" id="demo" aria-labelledby="cf-demo-title"><div class="nx-cf-live-head"><h2 id="cf-demo-title">${tr('Попробуйте в деле.', 'Try it yourself.')}</h2><p>${tr('Настоящая витрина и кабинет кондитерской на вымышленных данных. Оформите заявку на витрине — и откройте кабинет: она появится там.', 'The real bakery storefront and workspace with fictional data. Send a request from the storefront, then open the workspace to find it there.')}</p></div>
<div class="nx-cf-window" data-cf-live><div class="nx-cf-window-bar"><span class="nx-cf-window-mark"><img src="assets/vertux-mark.png" width="22" height="22" alt="">${tr('Pastry Workspace', 'Pastry Workspace')}</span><div class="nx-cf-switch" role="tablist" aria-label="Что показать" data-nx-aria-en="Choose a view">${views.map(([id, ru, en], index) => `<button type="button" role="tab" id="cf-live-tab-${id}" aria-controls="cf-live-${id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${tr(ru, en)}</button>`).join('')}</div><span class="nx-cf-window-tag">${tr('Демо', 'Demo')}</span></div>
<div class="nx-cf-frames">${views.map(([id, , , title, titleEn], index) => `<iframe id="cf-live-${id}" role="tabpanel" aria-labelledby="cf-live-tab-${id}" ${index === 0 ? `src="demo-confectionery/${id}.html" loading="lazy"` : `data-src="demo-confectionery/${id}.html" hidden`} title="${title}" data-nx-title-en="${titleEn}" referrerpolicy="no-referrer"></iframe>`).join('')}</div></div>
<div class="nx-cf-live-foot"><p>${tr('Вымышленные данные. Заявки и изменения хранятся только в этой вкладке браузера и никуда не отправляются.', 'Fictional data. Requests and edits stay in this browser tab and are never sent anywhere.')}</p><span><a class="nx-cf-text-link" href="demo-confectionery/storefront.html" target="_blank" rel="noopener">${tr('Витрина на весь экран', 'Storefront full screen')}${ic('arrow')}</a><a class="nx-cf-text-link" href="demo-confectionery/cabinet.html" target="_blank" rel="noopener">${tr('Кабинет на весь экран', 'Workspace full screen')}${ic('arrow')}</a></span></div></section>`;

  /* кабинет владельца: ряды «текст + ролик на настоящем кабинете» */
  const rows = [
    ['orders', 'receipt', ['Заказы', 'Orders'], ['Список заявок, подробности, история статусов и заметки для команды.', 'Requests, details, status history and team notes.'],
      [['Новые заявки — с отметкой «Нужно связаться»', 'New requests are marked “Get in touch”'], ['У каждой заявки номер и понятный статус', 'Every request has a number and a clear status'], ['Заметки для команды и история статусов', 'Team notes and status history']]],
    ['calendar', 'cal', ['Календарь', 'Calendar'], ['Рабочие дни, выходные, лимит заказов и занятые даты.', 'Working days, days off, daily limits and booked dates.'],
      [['Выходные дни и отпуск закрываются сами', 'Days off and holidays close by themselves'], ['Лимит в день; большой торт может занимать несколько слотов', 'A daily limit; a large cake can take several slots'], ['Клиент видит только статус даты', 'Customers see only a date’s status']]],
    ['catalog', 'bag', ['Каталог', 'Catalogue'], ['Фото, описание, состав, размеры, начинки, цены и цена «от».', 'Photos, descriptions, ingredients, sizes, fillings and “from” prices.'],
      [['Цена «от», размеры, начинки и состав', '“From” prices, sizes, fillings and ingredients'], ['Скрытые изделия остаются в кабинете', 'Hidden items stay in your workspace'], ['Плитка или список — как вам удобнее', 'Grid or list — whichever suits you']]],
    ['storefront', 'store', ['Витрина и домен', 'Storefront and domain'], ['Витрина прямо в кабинете: нажмите на блок, чтобы изменить его, перетащите торты, чтобы поменять порядок. Четыре темы — от светлых «Сливок» до тёмного «Шоколада» — и свой цвет, на «Расширенном» — свой домен.', 'The storefront right in your workspace: click a block to edit it, drag cakes to reorder them. Four themes, from the light «Cream» to the dark «Chocolate», and your own colour, plus your own domain on Extended.'],
      [['Своя ссылка для клиентов и соцсетей', 'Your own link for customers and social profiles'], ['Предпросмотр на компьютере и телефоне', 'Preview on desktop and phone'], ['Свой домен — на «Расширенном»', 'Your own domain on Extended']]],
    ['waitlist', 'clock', ['Лист ожидания', 'Waitlist'], ['Клиенты на занятые даты. Освободилась дата — сразу видно, кому написать.', 'Customers waiting for booked dates. When a date frees up, you see who to contact.'],
      [['Клиенты на занятые даты', 'Customers for booked dates'], ['Освободилась дата — сразу видно, кому написать', 'A date frees up — you see who to contact'], ['Написали клиенту — отметьте «Связались»', 'Messaged the customer — mark it “Contacted”']]],
  ];
  /* лист ожидания: сначала переписка в Telegram (вымышленная), потом «Связались» в кабинете.
     Текст, который «печатает» ролик, лежит в атрибутах на обоих языках: tr() даёт разметку, а не строку. */
  const attr = value => String(value).replace(/&/gu, '&amp;').replace(/"/gu, '&quot;').replace(/</gu, '&lt;');
  const tgOut = ['Татьяна, добрый день! На вашу дату освободилось место — испечём Медовик. Подтверждаете?', 'Hi Tatiana! A slot has opened up on your date, so we can bake the honey cake. Shall we confirm?'];
  const tgChat = `<div class="film-tg" style="left:${(FILM_W - 900) / 2}px;top:56px" aria-hidden="true">
    <div class="film-tg-head"><span class="film-tg-av">${tr('Т', 'T')}</span><span><b>${tr('Татьяна (пример)', 'Tatiana (example)')}</b><small class="film-tg-state"><span class="film-tg-on">${tr('в сети', 'online')}</span><span class="film-tg-typing">${tr('печатает…', 'typing…')}</span></small></span><em>Telegram</em></div>
    <div class="film-tg-body">
      <span class="film-tg-day">${tr('Вчера', 'Yesterday')}</span>
      <p class="film-tg-msg in">${tr('Здравствуйте! Хотела Медовик, но моя дата уже занята. Записалась в лист ожидания — напишите, если место освободится.', 'Hello! I wanted the honey cake, but my date is already booked. I joined the waitlist — please message me if a slot opens up.')}<time>18:42</time></p>
      <span class="film-tg-day">${tr('Сегодня', 'Today')}</span>
      <p class="film-tg-msg out" data-tg="out" data-text="${attr(tgOut[0])}" data-text-en="${attr(tgOut[1])}" hidden>${tr(...tgOut)}<time>10:15</time></p>
      <p class="film-tg-msg in film-tg-dots" data-tg="typing" hidden><i></i><i></i><i></i></p>
      <p class="film-tg-msg in" data-tg="in" hidden>${tr('Да, подтверждаю! Заберу после 16:00. Спасибо, что написали!', 'Yes, please confirm! I’ll pick it up after 4 pm. Thanks for letting me know!')}<time>10:16</time></p>
    </div>
    <div class="film-tg-bar"><input class="film-tg-input" tabindex="-1" readonly><button class="film-tg-send" type="button" tabindex="-1"><svg viewBox="0 0 24 24"><path d="M4 12 20 4l-4 16-4-6.5zM12 13.5 20 4"/></svg></button></div>
  </div>`;
  const feats = `<section class="wrap a2-sec a2-feats"><div class="a2-head"><h2><span>${tr('Кабинет владельца.', 'Your workspace.')}</span> <em>${tr('Всё, что нужно для заказов.', 'Everything an order needs.')}</em></h2><p>${tr('Без лишней CRM: только каталог, заявки, даты и клиенты, которые ждут. Ниже — настоящий кабинет на вымышленных данных, каждый раздел в деле.', 'No bloated CRM: just your catalogue, requests, dates and waiting customers. Below is the real workspace with fictional data, each section in action.')}</p></div>
  ${rows.map(([key, icon, title, text, facts], i) => `<div class="a2-row${i % 2 ? ' rev' : ''}">
    <div class="a2-txt" data-r><span class="a2-num">${String(i + 1).padStart(2, '0')}</span><span class="a2-ic">${ic(icon)}</span><h3>${tr(...title)}</h3><p>${tr(...text)}</p>
      <ul>${facts.map(([ru, en]) => `<li>${ic('check')}${tr(ru, en)}</li>`).join('')}</ul></div>
    <div class="a2-stage" data-r="scale">${key === 'waitlist' ? film(key, FILM_W * 2 + FILM_GAP, tgChat) : film(key)}</div></div>`).join('')}
  <div class="a2-row a2-row-dev">
    <div class="a2-txt" data-r><span class="a2-num">06</span><span class="a2-ic">${ic('phone')}</span><h3>${tr('С телефона и компьютера', 'On phone and desktop')}</h3><p>${tr('Кабинет и витрина работают в браузере — установка не нужна.', 'Both the workspace and the storefront run in the browser — nothing to install.')}</p>
      <ul><li>${ic('check')}${tr('Кабинет — с компьютера и телефона', 'The workspace — on desktop and phone')}</li><li>${ic('check')}${tr('Витрина — у клиента в браузере, по ссылке', 'The storefront — in the customer’s browser, by link')}</li></ul></div>
    <div class="a2-devs" data-r="scale"><div class="dev-lap2"><div class="dev-scr"><img src="assets/pastry-v2/screens/cabinet-overview.webp" width="1440" height="900" alt="Кабинет: раздел «Обзор»" loading="lazy"></div><span class="dev-base"></span></div>
      <div class="dev-ph2"><div class="dev-scr"><img src="assets/pastry-v2/screens/storefront-phone.webp" width="390" height="844" alt="Витрина на телефоне" loading="lazy"></div></div></div>
  </div></section>`;

  /* форматы — экраны настоящей витрины и кабинета в перспективе */
  const formats = `<section class="a2-sec a2-formats"><div class="wrap"><div class="a2-head a2-head-c"><h2>${tr('Один шаблон — разные форматы.', 'One template, different formats.')}</h2><p>${tr('Название, тексты, фото, изделия и цены — ваши. Интерфейс подстраивается под формат.', 'Name, texts, photos, products and prices are yours. The interface adapts to your format.')}</p></div></div>
  <div class="a2-fan" data-r>${[
    ['format-order', 'Кондитер на заказ', 'Home baker', 'Торты к датам, начинки и надписи, лимит заказов в день.', 'Celebration cakes, fillings and inscriptions, a daily order limit.', 'Надпись и дата — в заявке', 'Inscription and date in the request'],
    ['format-workshop', 'Мастерская', 'Bakery workshop', 'Несколько кондитеров, роли в команде, производственные слоты.', 'Several pastry chefs, team roles, production slots.', 'Лимит и слоты на каждый день', 'Limits and slots for every day'],
    ['format-shop', 'Магазин десертов', 'Dessert shop', 'Предзаказ наборов и штучных десертов к удобной дате.', 'Pre-orders of boxes and single desserts for a chosen date.', 'Предзаказ к дате', 'Pre-order for a date'],
  ].map(([shot, t, te, d, de, tag, tage], i) => `<figure class="a2-fcard f-${i}"><div class="a2-dev"><img src="assets/pastry-v2/screens/${shot}.webp" width="1440" height="900" alt="" loading="lazy"><span class="f-tag">${tr(tag, tage)}</span></div><figcaption><b>${tr(t, te)}</b><span>${tr(d, de)}</span></figcaption></figure>`).join('')}</div>
</section>`;

  const trust = `<section class="wrap s-trust a2-sec-tight" data-r><span class="tr-ic">${ic('lock')}</span><div><h2>${tr('Ваши клиенты — только ваши.', 'Your customers stay yours.')}</h2><p>${tr('У каждой кондитерской отдельная рабочая база. Доступ в кабинет — по аккаунту Nexus и роли в команде. Данные клиентов из заявок обрабатываете вы: на витрине можно указать ссылку на свою политику обработки данных.', 'Every bakery has its own workspace database. Access requires a Nexus account and a team role. You handle the customer data from requests, and you can link your own privacy policy on the storefront.')}</p></div><a class="b b-sm b-ghost" href="confectionery-security.html">${tr('Как устроена защита', 'How security works')}${ic('arrow')}</a></section>`;

  /* тарифы: месяц, 3 месяца (−10 %, ×2,7), год по цене десяти месяцев (×10) — правило confectionery.json */
  const terms = [['month', 1, 'Месяц', 'Month', 'в месяц', 'per month', ''], ['quarter', 2.7, '3 месяца', '3 months', 'за 3 месяца', 'for 3 months', '−10 %'], ['year', 10, 'Год', 'Year', 'за год', 'per year', '10 мес.']];
  const sum = (rub, factor) => Math.round(rub * factor).toLocaleString('ru-RU');
  const cards = plan.tiers.map(({key, monthlyRubReference}, index) => {
    const copy = tierCopy[key], rub = monthlyRubReference == null ? null : Number(monthlyRubReference);
    return `<article class="s-plan${index === 0 ? ' is-main' : ''}" data-r style="--d:${index}">${index === 0 ? `<span class="s-plan-flag">${tr('Начните с него', 'Start here')}</span>` : ''}<p class="s-plan-tag">${tr(...copy.tag)}</p><h3>${tr(...copy.name)}</h3>`
      /* цена прокручивается цифрами при смене срока (pastry-v2.js), без JS видна цена за месяц */
      + (rub ? `<div class="s-price"><strong data-price="${rub}" aria-label="${sum(rub, 1)}">${sum(rub, 1)}</strong><span>₽</span>${terms.map(([id, , , , per, perEn], j) => `<small data-per="${id}"${j ? ' hidden' : ''}>${tr(per, perEn)}</small>`).join('')}</div>` : `<div class="s-price is-text"><strong>${tr('по договорённости', 'by agreement')}</strong></div>`)
      + `<ul>${copy.items.map(([ru, en]) => `<li>${ic('check')}<span>${tr(ru, en)}</span></li>`).join('')}</ul>`
      + `<a class="b ${index === 0 ? 'b-pri' : ''} b-block" href="${rub ? SIGNUP : CONTACT}"${rub ? '' : ' target="_blank" rel="noopener noreferrer"'}>${tr(rub ? 'Перейти в Nexus' : 'Обсудить', rub ? 'Go to Nexus' : 'Discuss')}${ic('arrow')}</a></article>`;
  }).join('');
  const pricing = `<section class="wrap a2-sec" id="pricing"><div class="s-sec-head s-sec-head-c"><h2><span>${tr('Три тарифа.', 'Three plans.')}</span> <em>${tr('Начните с базового.', 'Start with Basic.')}</em></h2><p>${tr('В личном кабинете Nexus можно зарегистрироваться и посмотреть тарифы. Онлайн-оплата подписки пока недоступна.', 'You can create a Nexus account and browse plans. Online subscription payments are not available yet.')}</p>
  <div class="pseg s-term" role="group" aria-label="Срок подписки" data-nx-aria-en="Subscription term" data-cf-term>${terms.map(([id, factor, ru, en, , , tag], i) => `<button type="button" data-term="${id}" data-factor="${factor}" aria-pressed="${i === 0}">${tr(ru, en)}${tag ? `<span class="tag">${tag}</span>` : ''}</button>`).join('')}</div></div>
  <div class="s-plans">${cards}</div>
  <p class="s-price-note">${tr('Цены указаны за месяц; за три месяца −10 %, год — по цене десяти месяцев. Подписка оплачивается за выбранный срок, без автоматического продления.', 'Prices are per month; three months are 10% off and a year costs ten months. The subscription covers the selected term, with no automatic renewal.')} <a href="confectionery-plans.html">${tr('Сравнить тарифы', 'Compare plans')}</a></p></section>`;

  /* вопросы — как на живом сайте; ответ про оплату — по состоянию продукта (онлайн-оплата пока не подключается) */
  const questions = [
    ['Нужен ли свой сайт?', 'Do I need my own website?', 'Нет. Витрина получает свою ссылку — её можно отправлять клиентам и ставить в профили соцсетей.', 'No. The storefront has its own link to share with customers and add to social profiles.'],
    ['Как я узнаю о новой заявке?', 'How will I know about a new request?', 'Заявка появляется в кабинете с отметкой «Нужно связаться», а владелец и администраторы получают письмо. В письме нет имени и контактов покупателя: они остаются в кабинете.', 'The request appears in your workspace marked “Get in touch”, and the owner and administrators get an email. The email carries no customer name or contacts: they stay in the workspace.'],
    ['Принимает ли витрина оплату?', 'Does the storefront take payments?', 'Пока нет: заявка ничего не списывает, стоимость и оплату вы согласуете с клиентом напрямую. Онлайн-оплату заказов через свой магазин Робокассы включим позже.', 'Not yet: a request never charges anything, and you agree the price and payment with the customer directly. Online order payment through your own Robokassa shop will come later.'],
    ['Можно ли работать командой?', 'Can a team use it?', 'Да, на «Расширенном» — до 3 человек, на «Индивидуальном» — до 20. Используются роли Nexus: владелец и администратор настраивают витрину, менеджер ведёт заказы, наблюдатель только смотрит. На «Базовом» доступ у одного человека.', 'Yes: up to 3 people on Extended and up to 20 on Custom. It uses Nexus roles: owners and admins set up the storefront, managers handle orders, viewers can only look. Basic gives access to one person.'],
  ];
  const faq = `<section class="wrap a2-sec"><div class="a2-faq"><h2>${tr('Частые вопросы.', 'Questions.')}</h2><div>${questions.map(([q, qe, a, ae]) => `<details><summary>${tr(q, qe)}<span aria-hidden="true">+</span></summary><p>${tr(a, ae)}</p></details>`).join('')}</div></div></section>`;

  const final = `<section class="wrap a2-final" data-r><h2><span>${tr('Покажите десерты.', 'Show your desserts.')}</span> <em>${tr('Заявки придут сами.', 'Requests will follow.')}</em></h2><p>${tr('Посмотрите, как устроены витрина, каталог и календарь. Демо можно открыть бесплатно, без подписки.', 'See how the storefront, catalogue and calendar work. The demo is free and does not require a subscription.')}</p><a class="b b-pri b-lg" href="#demo">${tr('Открыть демо', 'Open the demo')}${ic('arrow')}</a></section>`;

  return `<div class="cf2">${hero}${strip}${how}${demo}${feats}${formats}${trust}${pricing}${faq}${final}</div>`;
}
