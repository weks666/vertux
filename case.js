// Each decision pairs a visible design choice with the visitor's task.
const cases = {
  norma: {
    name: 'Норма', nameEn: 'Norma', url: 'demo/norma/', accent: '#AEFF38',
    image: 'assets/shot-norma.webp', width: 1440, height: 900,
    ru: {
      lead: 'Как помочь юристу выбрать курс за один визит? Для вымышленной школы «Норма» мы придумали шесть программ и показали, чему студент научится, кто проверит его работу и сколько времени займёт обучение.',
      choices: [
        ['Показать людей, которые ведут занятия', 'На первом экране встречает преподаватель. Крупный заголовок сразу называет аудиторию, а яркая зелёная кнопка ведёт к программам. Тот же акцент помогает находить следующие действия на всей странице.'],
        ['Начать выбор с задачи или опыта', 'Юристу с конкретным запросом удобно сразу перейти к арбитражу или договорному праву. Тем, кто ещё выбирает специализацию, мы дали фильтр по уровню подготовки. На карточках сразу видны срок, цена и дата старта.'],
        ['Дать заглянуть в программу', 'Внутри курса можно раскрыть модули и посмотреть, какие документы предстоит подготовить. Из профиля преподавателя легко перейти к его курсу, а из расписания открыть тот же разбор программы.'],
        ['Сохранить выбор при записи', 'Когда студент переходит к заявке, выбранный курс уже указан. Для тех, кому нужен совет, есть отдельная форма консультации. Обе формы проверяют ввод и показывают подтверждение прямо в браузере.'],
      ],
      stack: ['React', 'TypeScript', 'Каталог с фильтрами', 'Расписание', 'Запись на курс'],
      result: 'В демо можно пройти весь путь от выбора направления до подтверждения заявки со смартфона или компьютера. Контактные данные остаются во вкладке. Отправка и оплата отключены.',
    },
    en: {
      lead: 'How can a lawyer choose a course in a single visit? We created six courses for Norma, a fictional law school, and showed what students learn, who reviews their work and how much time to set aside.',
      choices: [
        ['Meet the teachers', 'A teacher welcomes visitors on the first screen. The headline tells readers who the school is for. Bright green highlights the link to the courses and the next steps throughout the site.'],
        ['Choose by subject or experience', 'Lawyers can go straight to arbitration or contract law, or filter by level. Each card lists the duration, price and start date.'],
        ['Explore the syllabus', 'Students can open modules and preview practical assignments. Teacher profiles and the schedule lead to the same course details.'],
        ['Keep the selected course', 'The enrolment form remembers the course. A separate form lets visitors request advice. Both forms validate entries and show confirmation in the browser.']
      ],
      stack: ['React', 'TypeScript', 'Course filters', 'Schedule', 'Enrolment'],
      result: 'The demo covers the journey from course selection to confirmation on a phone or computer. Contact details stay in the browser tab. Submissions and payments are disabled.'
    }
  },
  kovrocity: {
    name: 'КовроСити', url: 'https://www.kovrocity.ru/', accent: '#2E7D5B', client: true,
    ru: {
      lead: 'Производитель грязезащитных покрытий работает с бизнес-центрами. Мы помогли закупщикам подобрать покрытие для входной группы и рассчитать стоимость до разговора с менеджером.',
      stack: ['B2B', 'Каталог', 'Калькулятор', 'Мессенджеры'],
      choices: [
        ['Характеристики на виду', 'Вынесли на страницу данные об износостойкости и применении покрытий. Сдержанная палитра и ровная сетка помогают сравнивать позиции.'],
        ['Подбор по месту установки', 'Организовали каталог по пути посетителя здания. Для улицы, тамбура и холла нужны разные покрытия.'],
        ['Расчёт по площади', 'В калькуляторе можно ввести параметры помещения и получить ориентир по стоимости. Так проще согласовать предварительный бюджет.'],
        ['Связь с менеджером', 'Рядом с расчётом разместили переход в мессенджеры, чтобы закупщик мог уточнить условия и передать размеры.']
      ],
      result: 'В одном месте можно выбрать покрытие, оценить расходы и перейти к обсуждению поставки.'
    },
    en: {
      lead: 'A commercial flooring manufacturer needed to help purchasing teams select entrance mats and estimate the cost before speaking to sales.',
      stack: ['B2B', 'Catalogue', 'Calculator', 'Messaging'],
      choices: [
        ['Specifications at a glance', 'A restrained palette and a clear grid help buyers compare wear ratings and suitable applications.'],
        ['Selection by location', 'We organised the catalogue around three areas with different requirements, from the pavement through the entrance to the lobby.'],
        ['Estimates by area', 'Buyers enter dimensions to get a preliminary estimate for budget approval.'],
        ['Direct enquiries', 'Messaging links next to the estimate let buyers share measurements and ask a manager about delivery.']
      ],
      result: 'Buyers can choose a covering, estimate the cost and discuss supply from a single website.'
    }
  },
  'sk-avangard': {
    name: 'СК Авангард', url: 'https://sk-avangard-spb.com', accent: '#2F55D4', client: true,
    ru: {
      lead: 'Застройщик продаёт готовые дома в Ленинградской области. На сайте мы показали, как выглядят построенные объекты и что входит в стоимость каждого дома.',
      stack: ['Готовые дома', 'Планировки', 'Семейная ипотека', 'Заявки с сайта'],
      choices: [
        ['Фотография на первом экране', 'Начали с вида на построенный дом. Белый фон и тонкие линии в остальных разделах напоминают архитектурный чертёж.'],
        ['Два пути к дому', 'Разделили предложения для тех, кто выбирает готовый дом, и тех, кто планирует строительство на своём участке.'],
        ['Планировка рядом с фотографиями', 'Покупатель может сопоставить комнаты на плане со снимками и представить, как разместится семья.'],
        ['Условия покупки', 'Собрали сведения о семейной ипотеке и добавили возможность задать вопрос по выбранному объекту.']
      ],
      result: 'Семья может сравнить дома по фотографиям и планировкам, изучить условия покупки и связаться с застройщиком.'
    },
    en: {
      lead: 'This developer sells move-in ready homes in the Leningrad region. We built a site showing completed properties and what each price includes.',
      stack: ['Completed homes', 'Floor plans', 'Family mortgages', 'Enquiries'],
      choices: [
        ['A completed home in view', 'A large photo opens the page. White space and fine lines further down recall an architectural drawing.'],
        ['Two paths', 'We separated move-in ready homes from construction on land the buyer already owns.'],
        ['Plans alongside photos', 'Buyers can match the rooms in the plan to the photographs and picture how their family would use the space.'],
        ['Financing options', 'Family mortgage information sits alongside a way to ask about a specific home.']
      ],
      result: 'Families can compare plans and photos, explore financing and contact the developer.'
    }
  },
  vforma: {
    name: 'V/FORMA', url: 'https://vladimir-fitness-nine.vercel.app', accent: '#C6FF3A',
    ru: {
      lead: 'Лендинг персонального тренера с коротким опросом перед первой тренировкой.',
      stack: ['Тёмная тема', 'Анимация', 'Квиз', 'До и после'],
      choices: [
        ['Ритм тренировки', 'Крупный набор и контрастный акцент на тёмном фоне задают энергичный ритм.'],
        ['Свет за курсором', 'Локальная подсветка реагирует на движение мыши, оставляя текст неподвижным.'],
        ['Примеры прогресса', 'В блоке «До и после» можно сопоставить фотографии и понять, над чем работал тренер.'],
        ['Знакомство по шагам', 'Сначала уточняем цель, затем опыт и удобный формат. Контакт нужен только в конце.']
      ],
      result: 'Вместе с заявкой тренер получает вводные для первой встречи.'
    },
    en: {
      lead: 'A personal trainer’s landing page with a short questionnaire before the first session.',
      stack: ['Dark UI', 'Motion', 'Quiz', 'Before and after'],
      choices: [
        ['A sense of pace', 'Large type and a bright accent on a dark background echo the energy of a workout.'],
        ['Cursor spotlight', 'A subtle light follows the pointer while the text stays still.'],
        ['Progress in pictures', 'Before and after photos illustrate the goals of each training programme.'],
        ['A short introduction', 'The quiz asks about goals, experience and preferred format before requesting contact details.']
      ],
      result: 'The enquiry gives the trainer context for the first session.'
    }
  },
  yadro: {
    name: 'ЯДРО', url: 'https://yadro-restaurant.vercel.app', accent: '#E0A458',
    ru: {
      lead: 'Сайт ресторана, где можно познакомиться с кухней и забронировать стол без звонка.',
      stack: ['Журнальная вёрстка', 'Фотоменю', 'Бронирование'],
      choices: [
        ['Знакомство с кухней', 'В основе страницы журнальная вёрстка с короткими текстами и крупными фотографиями.'],
        ['Блюда в одной сетке', 'Гость видит подачу нескольких блюд одновременно и может сравнить их на экране телефона.'],
        ['Тёплые оттенки', 'Палитру страницы выбрали по цветам сервировки и освещения в зале.'],
        ['Бронь со страницы меню', 'Виджет уточняет дату, время и количество гостей перед отправкой запроса в ресторан.']
      ],
      result: 'От просмотра блюд до запроса на бронь можно дойти на одной странице.'
    },
    en: {
      lead: 'A restaurant site where guests can explore the food and request a table without calling.',
      stack: ['Editorial layout', 'Photo menu', 'Reservations'],
      choices: [
        ['An introduction to the kitchen', 'The editorial layout combines short passages and generous food photography.'],
        ['A grid of dishes', 'Guests can compare the presentation of several dishes even on a phone.'],
        ['A warm palette', 'Table settings and dining room lighting informed the colours.'],
        ['Booking from the menu', 'The widget asks for a date, time and party size before sending a request.']
      ],
      result: 'Guests can go from browsing dishes to requesting a table on one page.'
    }
  },
  pulse: {
    name: 'PULSE', url: 'https://pulse-saas-ivory.vercel.app', accent: '#7C5CFF',
    ru: {
      lead: 'Двуязычная страница онлайн-сервиса с демонстрацией интерфейса и записью в лист ожидания.',
      stack: ['SaaS', 'Анимация', 'RU / EN', 'Чат'],
      choices: [
        ['Интерфейс в центре', 'На светлом фоне показываем рабочий экран сервиса, чтобы посетитель сразу увидел основные функции.'],
        ['Движение на фоне', 'Медленную анимацию вынесли за границы интерфейса, чтобы она не мешала рассматривать детали.'],
        ['Два языка', 'Переключатель в шапке позволяет прочитать описание на русском или английском языке.'],
        ['Ранний доступ', 'Чат уточняет задачу посетителя и предлагает записаться в лист ожидания.']
      ],
      result: 'Посетитель видит продукт в действии и может оставить запрос на ранний доступ.'
    },
    en: {
      lead: 'A bilingual software landing page with an interface demo and a waitlist.',
      stack: ['SaaS', 'Motion', 'RU / EN', 'Chat'],
      choices: [
        ['The product in focus', 'A working screen on a light background shows visitors the main features.'],
        ['Background movement', 'Slow motion stays outside the product interface so visitors can study the details.'],
        ['Two languages', 'A switch in the header changes the copy between Russian and English.'],
        ['Early access', 'The chat asks about the visitor’s goals and offers a place on the waitlist.']
      ],
      result: 'Visitors can explore the product and request early access.'
    }
  },
  slowpour: {
    name: 'SLOWPOUR', url: 'https://slowpour-zeta.vercel.app', accent: '#C19A6B',
    ru: {
      lead: 'Сайт небольшой кофейни с рассказом о ручном заваривании и предзаказом к выбранному времени.',
      stack: ['Тёплая палитра', 'Предзаказ', 'История кофейни'],
      choices: [
        ['Крупные планы', 'Чередуем фотографии зёрен и приготовления напитка с короткими подписями.'],
        ['Палитра обжарки', 'Оттенки кофе и молока связывают фотографии, меню и элементы управления.'],
        ['Люди за стойкой', 'Рядом с меню разместили историю кофейни и знакомство с командой.'],
        ['Заказ ко времени', 'Посетитель выбирает напиток и указывает, когда заглянет за ним.']
      ],
      result: 'Меню подходит и для первого знакомства, и для быстрого заказа по пути на работу.'
    },
    en: {
      lead: 'An independent coffee shop site introducing hand brewing and timed pickup.',
      stack: ['Warm colours', 'Pre-orders', 'Shop story'],
      choices: [
        ['Close-ups', 'Photos of the beans and brewing process alternate with short captions.'],
        ['Roast colours', 'Coffee and milk tones connect the photography, menu and controls.'],
        ['Behind the counter', 'The shop’s story and team sit alongside the menu.'],
        ['Timed pickup', 'Customers choose a drink and a pickup time.']
      ],
      result: 'The menu works for a first visit and for a quick order on the way to work.'
    }
  },
  'stroy-master': {
    name: 'STROY-MASTER', url: 'https://stroy-master-kohl.vercel.app', accent: '#FF6A13',
    ru: {
      lead: 'Сайт подрядчика по капитальному ремонту коммерческих помещений с предварительным расчётом сметы.',
      stack: ['B2B', 'Blueprint Steel', 'Калькулятор сметы'],
      choices: [
        ['Структура чертежа', 'Стальная палитра и тонкая сетка помогают отделить виды работ друг от друга.'],
        ['Условия работы', 'Вынесли на страницу вопросы о сроках и организации ремонта на коммерческом объекте.'],
        ['Расчёт бюджета', 'Предложили заказчику указать параметры объекта и получить предварительную смету.'],
        ['Запрос на уточнение', 'Рядом с результатом расчёта можно оставить заявку для обсуждения деталей.']
      ],
      result: 'К разговору с подрядчиком у заказчика есть ориентир по стоимости ремонта.'
    },
    en: {
      lead: 'A commercial renovation contractor’s website with a preliminary project estimator.',
      stack: ['B2B', 'Blueprint Steel', 'Cost estimator'],
      choices: [
        ['Drawing grid', 'A steel palette and fine grid separate different types of work.'],
        ['Site conditions', 'The page addresses scheduling and how to organise work on commercial premises.'],
        ['Project estimate', 'Customers enter property details to get a preliminary budget.'],
        ['Follow-up', 'An enquiry action sits beside the estimate for discussing project details.']
      ],
      result: 'Customers have a budget range before speaking with the contractor.'
    }
  },
  'ferro-laser': {
    name: 'ФЕРРО ЛАЗЕР', url: 'https://weks666.github.io/ferro-lazer/', accent: '#ff2b2b',
    ru: {
      lead: 'Страница производства с расчётом стоимости лазерной резки, маркировки и сварки металла.',
      stack: ['B2B', 'Tech-noir', 'Калькулятор'],
      choices: [
        ['Техническая графика', 'Красный акцент, маркировка и серийные номера отсылают к интерфейсам оборудования.'],
        ['Услуги по операциям', 'Разделили резку, маркировку и сварку, чтобы заказчик сразу нашёл нужный процесс.'],
        ['Демонстрация работы', 'На панели показали, как выглядит выбранная операция.'],
        ['Параметры заказа', 'Для расчёта заказчик задаёт материал, толщину и объём партии.']
      ],
      result: 'Заказчик может выбрать тип обработки и оценить стоимость партии до обращения.'
    },
    en: {
      lead: 'A metalworking website with estimates for laser cutting, marking and welding.',
      stack: ['B2B', 'Tech-noir', 'Cost calculator'],
      choices: [
        ['Technical graphics', 'Red accents, labels and serial numbers draw on equipment controls.'],
        ['Services by process', 'We separated cutting, marking and welding so buyers can go straight to the right operation.'],
        ['Process demonstration', 'A preview panel illustrates the selected process.'],
        ['Order parameters', 'The estimate uses material, thickness and batch size.']
      ],
      result: 'Buyers can pick a process and estimate the cost of a batch before getting in touch.'
    }
  },
  muza: {
    name: 'MUZA', url: 'https://muza-salon.vercel.app', accent: '#D4AF37',
    ru: {
      lead: 'Страница салона красоты с записью к мастеру и услугой «В четыре руки».',
      stack: ['Noir Couture', 'В четыре руки', 'Онлайн-запись'],
      choices: [
        ['Чёрный и золото', 'На тёмном фоне золотом выделили важные детали и действия.'],
        ['Два мастера за один визит', 'Отдельно объяснили, какие процедуры можно совместить и как устроен такой визит.'],
        ['Типографика', 'Крупные заголовки отделяют группы услуг, а спокойный набор помогает читать описания с телефона.'],
        ['Выбор мастера', 'В виджете можно выбрать специалиста и подходящее время.']
      ],
      result: 'Посетитель может спланировать несколько процедур и записаться к выбранному мастеру.'
    },
    en: {
      lead: 'A beauty salon site for booking a specialist or combining treatments in a single visit.',
      stack: ['Noir Couture', 'Two specialists', 'Online booking'],
      choices: [
        ['Black and gold', 'Gold against a dark background highlights key details and actions.'],
        ['Two specialists, one visit', 'A dedicated section explains which treatments can take place at the same time.'],
        ['Typography', 'Large headings separate service groups and clear body text keeps descriptions legible on phones.'],
        ['Choosing a specialist', 'The widget lets customers choose a specialist and a convenient time.']
      ],
      result: 'Visitors can plan multiple treatments and book with a specific specialist.'
    }
  }
};

function renderCase() {
  const id = new URLSearchParams(location.search).get('id');
  const root = byId('case');
  if (!Object.hasOwn(cases, id)) {
    document.title = copy('Проект не найден','Project not found') + ' · Vertux';
    root.innerHTML = `<div class="container case-404">
      <h1>${copy('Проект не найден','Project not found')}</h1>
      <a href="index.html#examples" class="btn btn-primary">${copy('← Все работы','← All work')}</a>
    </div>`;
    return;
  }
  const item = cases[id];
  const project = item[lang];
  const name = copy(item.name, item.nameEn || item.name);
  const kind = item.client ? copy('Клиентский проект','Client project') : copy('Концепт','Concept');
  const action = item.client ? copy('Открыть сайт','Visit website') : copy('Открыть концепт','Visit concept');
  const screen = (item.client ? '' : 'shot-') + id;
  document.title = name + ' · ' + kind + ' · Vertux';
  document.documentElement.style.setProperty('--case-accent', item.accent);
  root.innerHTML = `
    <section class="case-hero">
      <div class="container case-grid">
        <div>
          <p class="eyebrow">${kind}</p>
          <h1 class="case-name">${name}</h1>
          <p class="case-lead">${project.lead}</p>
          <div class="case-stack">${project.stack.map(s => `<span class="wtag">${s}</span>`).join('')}</div>
          <div class="actions">
            <a href="${item.url}" target="_blank" rel="noopener" class="btn btn-primary">${action} ↗</a>
            <a href="index.html#contact" class="line-link">${copy('Обсудить проект','Discuss a project')} →</a>
          </div>
        </div>
        <a class="work-shot" href="${item.url}" target="_blank" rel="noopener">
          <img src="${item.image || 'assets/' + screen + '.jpg?v=2'}" alt="${name}" width="${item.width || 1280}" height="${item.height || 874}">
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
    <section class="case-body container">
      <h2>${copy('Решения студии','Design decisions')}</h2>
      <ol class="case-steps">${project.choices.map(([title, text], i) => `
        <li class="case-step">
          <span aria-hidden="true">0${i + 1}</span>
          <div><h3>${title}</h3><p>${text}</p></div>
        </li>`).join('')}
      </ol>
      <p class="case-result">${project.result}</p>
      <div class="actions">
        <a href="index.html#contact" class="btn btn-primary">${copy('Обсудить проект','Discuss a project')} ↗</a>
        <a href="index.html#${item.client ? 'examples' : 'concepts'}" class="line-link">${copy('Все работы','All work')} →</a>
      </div>
    </section>`;
}
document.addEventListener('studio-language', renderCase);
renderCase();
