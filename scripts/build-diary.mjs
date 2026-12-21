// Builds static diary pages for every language from content/diary/<slug>/<lang>.md.
// Ukrainian lives at the site root (/journal, /<slug>); other languages under /en, /it, /ru.
// Markup in .md files: "# " title, "^ " lead, "> " quote, "! " strong line, "~ " aside, "## " subheading.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';

const origin = 'https://marinaravliuk.com';
const langs = ['uk', 'en', 'it', 'ru'];
const prefix = { uk: '', en: '/en', it: '/it', ru: '/ru' };
const homePath = { uk: '/ua', en: '/en', it: '/it', ru: '/ru' };
const switchLabel = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const ogLocale = { uk: 'uk_UA', en: 'en_US', it: 'it_IT', ru: 'ru_RU' };

const ui = {
  uk: {
    diary: 'Щоденник', story: 'Моя історія', notes: 'Колонка', home: 'Головна', work: 'Працювати зі мною',
    prev: 'Попередня частина', next: 'Далі в історії', all: 'Усі тексти щоденника', author: 'Марина Равлюк',
    untranslated: 'укр.', start: 'Почати з першої частини',
    title: 'Щоденник Марини Равлюк', kicker: 'Марина Равлюк',
    intro: 'Тут дві частини. Моя історія від Сокирян до Мілана і колонка, яку я пишу щочетверга: про роботу, гроші, людей і рішення, після яких життя вже не таке, як раніше.',
    storyIntro: 'Тринадцять розділів про дитинство, дорогу, яку обрали за мене, власну школу, лікування, переїзд і шлях до AI. Історія починається в Сокирянах.',
    support: 'Якщо мої тексти вам близькі, можете підтримати мене.', supportCta: 'Підтримати авторку',
    contact: 'Написати мені', floatSupport: 'Підтримати авторку', pfKicker: 'Листівка', pfLine: 'з Мілана з любов’ю,', pfSign: 'ваша Марина', notesTitle: 'Колонка', chapters: 'розділів історії', notesCount: 'нотаток', signoff: 'З Мілана з любов’ю. Ваша Марина',
  },
  en: {
    diary: 'Diary', story: 'My story', notes: 'Column', home: 'Home', work: 'Work with me',
    prev: 'Previous chapter', next: 'Next in the story', all: 'All diary entries', author: 'Marina Ravliuk',
    untranslated: 'UA', start: 'Start from the first chapter',
    title: 'Marina Ravliuk’s Diary', kicker: "Marina Ravliuk",
    intro: "There are two parts here. My story from Sokyriany to Milan, and a column I write every Thursday about work, money, people and the decisions after which life is never quite the same.",
    storyIntro: "Thirteen chapters about growing up, the road someone else chose for me, my own school, treatment, moving abroad and the path to AI. The story starts in Sokyriany.",
    support: 'If my writing resonates with you, you can support it.', supportCta: 'Support the author',
    contact: 'Write to me', floatSupport: 'Support the author', pfKicker: 'A postcard', pfLine: 'from Milan, with love,', pfSign: 'yours, Marina', notesTitle: "Column", chapters: 'chapters', notesCount: 'notes', signoff: 'From Milan, with love. Marina',
  },
  it: {
    diary: 'Diario', story: 'La mia storia', notes: 'Rubrica', home: 'Home', work: 'Lavora con me',
    prev: 'Capitolo precedente', next: 'Continua la storia', all: 'Tutti i testi del diario', author: 'Marina Ravliuk',
    untranslated: 'UA', start: 'Inizia dal primo capitolo',
    title: 'Il diario di Marina Ravliuk', kicker: "Marina Ravliuk",
    intro: "Qui ci sono due parti. La mia storia da Sokyriany a Milano e una rubrica che scrivo ogni giovedì su lavoro, soldi, persone e decisioni dopo le quali la vita non è più la stessa.",
    storyIntro: "Tredici capitoli sull’infanzia, la strada che altri hanno scelto per me, la mia scuola, le cure, il trasferimento e il percorso verso l’AI. La storia inizia a Sokyriany.",
    support: 'Se ti ritrovi in quello che scrivo, puoi sostenermi.', supportCta: 'Sostieni l’autrice',
    contact: 'Scrivimi', floatSupport: 'Sostieni l’autrice', pfKicker: 'Una cartolina', pfLine: 'da Milano, con amore,', pfSign: 'la vostra Marina', notesTitle: "Rubrica", chapters: 'capitoli', notesCount: 'appunti', signoff: 'Da Milano, con amore. Marina',
  },
  ru: {
    diary: 'Дневник', story: 'Моя история', notes: 'Колонка', home: 'Главная', work: 'Работать со мной',
    prev: 'Предыдущая часть', next: 'Дальше в истории', all: 'Все записи дневника', author: 'Марина Равлюк',
    untranslated: 'укр.', start: 'Начать с первой части',
    title: 'Дневник Марины Равлюк', kicker: "Марина Равлюк",
    intro: "Здесь две части. Моя история от Сокирян до Милана и колонка, которую я пишу каждый четверг: о работе, деньгах, людях и решениях, после которых жизнь уже не та, что прежде.",
    storyIntro: "Тринадцать глав о детстве, дороге, которую выбрали за меня, собственной школе, лечении, переезде и пути к AI. История начинается в Сокирянах.",
    support: 'Если вам близко то, о чём я пишу, можете поддержать меня.', supportCta: 'Поддержать автора',
    contact: 'Написать мне', floatSupport: 'Поддержать автора', pfKicker: 'Открытка', pfLine: 'из Милана с любовью,', pfSign: 'ваша Марина', notesTitle: "Колонка", chapters: 'глав истории', notesCount: 'заметок', signoff: 'Из Милана с любовью. Ваша Марина',
  },
};

Object.assign(ui.en, {"title":"Mari in Milan: Diary","intro":"A personal diary about starting over in Milan: my story from Sokyriany to Italy, reflections on identity, work and family, and a new chapter of learning about business, strategy and digital innovation.","storyIntro":"Thirteen chapters about growing up, education, entrepreneurship, difficult decisions and moving to Milan. They tell the story of how I arrived at this next chapter."});
Object.assign(ui.uk, {"title":"Mari in Milan: щоденник","intro":"Особистий щоденник про новий початок у Мілані: моя історія від Сокирян до Італії, роздуми про ідентичність, роботу й родину та новий етап навчання про бізнес, стратегію й цифрові інновації.","storyIntro":"Тринадцять розділів про дорослішання, освіту, підприємництво, складні рішення й переїзд до Мілана. Історія про те, як я прийшла до наступного етапу життя."});
Object.assign(ui.it, {"title":"Mari in Milan: diario","intro":"Un diario personale su un nuovo inizio a Milano: la mia storia da Sokyriany all’Italia, riflessioni su identità, lavoro e famiglia, e un nuovo capitolo di studio su business, strategia e innovazione digitale.","storyIntro":"Tredici capitoli sulla crescita, l’istruzione, l’imprenditoria, le decisioni difficili e il trasferimento a Milano. La storia di come sono arrivata al mio prossimo capitolo."});
Object.assign(ui.ru, {"title":"Mari in Milan: дневник","intro":"Личный дневник о новом начале в Милане: моя история от Сокирян до Италии, размышления об идентичности, работе и семье и новый этап учёбы о бизнесе, стратегии и цифровых инновациях.","storyIntro":"Тринадцать глав о взрослении, образовании, предпринимательстве, сложных решениях и переезде в Милан. История о том, как я пришла к следующему этапу жизни."});

const editorialScope = {
  "en": {
    "diary": "Journal",
    "title": "Mari in Milan · Journal",
    "intro": "Business, strategy and digital innovation, seen through the eyes of an entrepreneur in Milan. I explore real business cases, customer experience, management decisions and the value of technology. I distinguish observation from evidence and hypotheses from results.",
    "storyIntro": "Selected chapters about education, entrepreneurship, moving to Milan and finding a new professional direction.",
    "storyTitle": "My story · Mari in Milan",
    "storyText": "From Sokyriany to Milan, from teaching to entrepreneurship, and now towards digital innovation management. These are selected chapters of my personal and professional journey.",
    "topics": [
      "Business & strategy",
      "Digital innovation",
      "Marketing & customer experience",
      "Management & leadership",
      "Business through my eyes"
    ],
    "topicTitle": "What I write about",
    "caseLabel": "Entrepreneurial experience",
    "all": "All chapters",
    "learning": "Follow my learning journey",
    "archived": "This article is no longer published."
  },
  "uk": {
    "diary": "Журнал",
    "title": "Mari in Milan · Журнал",
    "intro": "Бізнес, стратегія та цифрові інновації очима підприємниці в Мілані. Досліджую реальні бізнес-кейси, клієнтський досвід, управлінські рішення та цінність технологій. Відокремлюю спостереження від доказів, а гіпотези від результатів.",
    "storyIntro": "Вибрані розділи про освіту, підприємництво, переїзд до Мілана та пошук нового професійного напряму.",
    "storyTitle": "Моя історія · Mari in Milan",
    "storyText": "Від Сокирян до Мілана, від викладання до підприємництва, а тепер до управління цифровими інноваціями. Це вибрані розділи мого особистого та професійного шляху.",
    "topics": [
      "Бізнес і стратегія",
      "Цифрові інновації",
      "Маркетинг і клієнтський досвід",
      "Менеджмент і лідерство",
      "Бізнес моїми очима"
    ],
    "topicTitle": "Про що я пишу",
    "caseLabel": "Підприємницький досвід",
    "all": "Усі розділи",
    "learning": "Мій шлях навчання",
    "archived": "Цей текст більше не публікується."
  },
  "it": {
    "diary": "Journal",
    "title": "Mari in Milan · Journal",
    "intro": "Business, strategia e innovazione digitale attraverso lo sguardo di un’imprenditrice a Milano. Esploro casi aziendali reali, esperienza del cliente, decisioni manageriali e valore della tecnologia. Distinguo osservazioni, evidenze, ipotesi e risultati.",
    "storyIntro": "Capitoli selezionati su istruzione, imprenditoria, trasferimento a Milano e una nuova direzione professionale.",
    "storyTitle": "La mia storia · Mari in Milan",
    "storyText": "Da Sokyriany a Milano, dall’insegnamento all’imprenditoria e ora verso la gestione dell’innovazione digitale. Alcuni capitoli del mio percorso personale e professionale.",
    "topics": [
      "Business e strategia",
      "Innovazione digitale",
      "Marketing ed esperienza del cliente",
      "Management e leadership",
      "Il business con i miei occhi"
    ],
    "topicTitle": "Di cosa scrivo",
    "caseLabel": "Esperienza imprenditoriale",
    "all": "Tutti i capitoli",
    "learning": "Il mio percorso di studio",
    "archived": "Questo articolo non è più pubblicato."
  },
  "ru": {
    "diary": "Журнал",
    "title": "Mari in Milan · Журнал",
    "intro": "Бизнес, стратегия и цифровые инновации глазами предпринимательницы в Милане. Исследую реальные бизнес-кейсы, клиентский опыт, управленческие решения и ценность технологий. Различаю наблюдения, доказательства, гипотезы и результаты.",
    "storyIntro": "Избранные главы об образовании, предпринимательстве, переезде в Милан и новом профессиональном направлении.",
    "storyTitle": "Моя история · Mari in Milan",
    "storyText": "От Сокирян до Милана, от преподавания к предпринимательству, а теперь к управлению цифровыми инновациями. Избранные главы моего личного и профессионального пути.",
    "topics": [
      "Бизнес и стратегия",
      "Цифровые инновации",
      "Маркетинг и клиентский опыт",
      "Менеджмент и лидерство",
      "Бизнес моими глазами"
    ],
    "topicTitle": "О чём я пишу",
    "caseLabel": "Предпринимательский опыт",
    "all": "Все главы",
    "learning": "Мой путь обучения",
    "archived": "Этот текст больше не публикуется."
  }
};
for (const lang of langs) Object.assign(ui[lang], editorialScope[lang]);
const column = {
  uk: { name: 'Колонка', featured: 'Нова колонка', latest: 'Остання колонка', weekly: 'Новий текст щочетверга', read: 'Читати', archive: 'Усі колонки', earlier: 'Інші тексти', follow: 'Не пропустити новий текст', followText: 'Я планую писати щотижня. Стежте за новими текстами у Threads або у своїй RSS-стрічці.', share: 'Поділитися текстом', copy: 'Копіювати посилання', copied: 'Посилання скопійовано', related: 'Читати далі' },
  en: { name: 'Column', featured: 'New column', latest: 'Latest column', weekly: 'A new piece every Thursday', read: 'Read', archive: 'All columns', earlier: 'More columns', follow: 'Keep up with new writing', followText: 'I plan to write every week. Follow new pieces on Threads or in your RSS reader.', share: 'Share this piece', copy: 'Copy link', copied: 'Link copied', related: 'Read next' },
  it: { name: 'Rubrica', featured: 'Nuovo testo', latest: 'Ultimo testo', weekly: 'Un nuovo testo ogni giovedì', read: 'Leggi', archive: 'Tutti i testi della rubrica', earlier: 'Altri testi', follow: 'Non perdere i prossimi testi', followText: 'Ho intenzione di scrivere ogni settimana. Puoi seguire i nuovi testi su Threads o tramite RSS.', share: 'Condividi il testo', copy: 'Copia il link', copied: 'Link copiato', related: 'Continua a leggere' },
  ru: { name: 'Колонка', featured: 'Новая колонка', latest: 'Последняя колонка', weekly: 'Новый текст каждый четверг', read: 'Читать', archive: 'Все колонки', earlier: 'Другие тексты', follow: 'Не пропустить новый текст', followText: 'Я планирую писать каждую неделю. Следите за новыми текстами в Threads или через RSS.', share: 'Поделиться текстом', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована', related: 'Читать дальше' },
};
const metricsNotice = { uk: 'Для статистики читання рахую відкриття тексту, глибину прокручування та натискання кнопок без ідентифікаторів читачів чи cookies. Налаштування приватності браузера враховуються.', en: 'For reading statistics, I count article opens, scroll depth and button clicks without reader identifiers or cookies. Browser privacy signals are respected.', it: 'Per le statistiche di lettura conto le aperture dei testi, lo scorrimento e i clic sui pulsanti, senza identificativi dei lettori né cookie. Rispetto le impostazioni di privacy del browser.', ru: 'Для статистики чтения подсчитываю открытия текста, глубину прокрутки и нажатия кнопок без идентификаторов читателей и cookies. Настройки приватности браузера учитываются.' };
const newsletter = {
  uk: { title:'Нова колонка у вашій пошті', intro:'Залиште email, і я надсилатиму вам посилання на нові тексти раз на тиждень.', email:'Ваша електронна адреса', consent:'Хочу отримувати нові тексти Марини Равлюк на email.', button:'Підписатися', sent:'Перевірте пошту, щоб підтвердити підписку, якщо ви ще не підписані.', error:'Не вдалося підписатися. Спробуйте трохи пізніше.', preview:'Це чернетка форми. Лист не надіслано.', privacy:'Про підписку й приватність', details:'Зберігаю email, мову і дату згоди для надсилання колонки через Resend. Непідтверджені адреси не використовуються для розсилки. Відписатися можна в кожному листі. З питань доступу або видалення даних пишіть на info@marinaravliuk.com.', threads:'Також можна стежити у Threads' },
  en: { title:'The new column in your inbox', intro:'Leave your email and I’ll send you a link to my new writing once a week.', email:'Your email address', consent:'I’d like to receive Marina Ravliuk’s new writing by email.', button:'Subscribe', sent:'If you’re not already subscribed, check your inbox to confirm.', error:'I couldn’t complete your subscription. Please try again later.', preview:'This is a preview. No email was sent.', privacy:'Subscription and privacy', details:'I store your email, language and consent date to deliver the column through Resend. Unconfirmed addresses are not used for newsletters. You can unsubscribe in every email. For access or deletion requests, contact info@marinaravliuk.com.', threads:'You can also follow on Threads' },
  it: { title:'I nuovi articoli nella tua posta', intro:'Lasciami la tua email: una volta a settimana ti manderò il link al mio nuovo testo.', email:'Il tuo indirizzo email', consent:'Desidero ricevere via email i nuovi articoli di Marina Ravliuk.', button:'Iscriviti', sent:'Se non sei già iscritta o iscritto, controlla la posta per confermare.', error:'Non è stato possibile completare l’iscrizione. Riprova più tardi.', preview:'Questa è un’anteprima. Nessuna email è stata inviata.', privacy:'Iscrizione e privacy', details:'Conservo il tuo indirizzo email, la lingua e la data del consenso per inviare la rubrica tramite Resend. Gli indirizzi non confermati non vengono usati per la newsletter. Puoi disiscriverti da ogni email. Per accedere ai tuoi dati o chiederne la cancellazione: info@marinaravliuk.com.', threads:'Puoi seguirmi anche su Threads' },
  ru: { title:'Новая колонка на вашу почту', intro:'Оставьте email, и я буду раз в неделю присылать вам ссылку на новый текст.', email:'Ваш email', consent:'Хочу получать новые тексты Марины Равлюк по электронной почте.', button:'Подписаться', sent:'Если вы ещё не подписаны, проверьте почту и подтвердите подписку.', error:'Не удалось оформить подписку. Попробуйте чуть позже.', preview:'Это предварительная версия. Письмо не отправлено.', privacy:'О подписке и приватности', details:'Я храню email, язык и дату согласия, чтобы отправлять колонку через Resend. Неподтверждённые адреса не используются для рассылки. Отписаться можно в каждом письме. По вопросам доступа или удаления данных: info@marinaravliuk.com.', threads:'Также можно следить в Threads' },
};

const professional = {
  "en": {
    "title": "Business & innovation in practice",
    "intro": "Start with the stories behind my work: building an education business, redesigning its operations and creating new products.",
    "projects": "Explore my completed projects",
    "contact": "Discuss a business challenge",
    "labels": [
      "Testing demand before launching",
      "Managing two locations and digitising operations",
      "Product thinking and building a community"
    ]
  },
  "uk": {
    "title": "Бізнес та інновації на практиці",
    "intro": "Почніть з історій про мій реальний досвід: створення освітнього бізнесу, зміни операційних процесів і запуск нових продуктів.",
    "projects": "Переглянути реалізовані проєкти",
    "contact": "Обговорити бізнес-задачу",
    "labels": [
      "Перевірка попиту перед запуском",
      "Управління двома локаціями та цифровізація процесів",
      "Продуктове мислення й розвиток спільноти"
    ]
  },
  "it": {
    "title": "Business e innovazione nella pratica",
    "intro": "Parti dalle storie dietro il mio lavoro: costruire un’attività educativa, ripensare i processi e creare nuovi prodotti.",
    "projects": "Scopri i progetti realizzati",
    "contact": "Parliamo di una sfida aziendale",
    "labels": [
      "Verificare la domanda prima del lancio",
      "Gestire due sedi e digitalizzare i processi",
      "Product thinking e crescita di una comunità"
    ]
  },
  "ru": {
    "title": "Бизнес и инновации на практике",
    "intro": "Начните с историй о моём реальном опыте: создание образовательного бизнеса, изменение процессов и запуск новых продуктов.",
    "projects": "Посмотреть реализованные проекты",
    "contact": "Обсудить бизнес-задачу",
    "labels": [
      "Проверка спроса перед запуском",
      "Управление двумя локациями и цифровизация процессов",
      "Продуктовое мышление и развитие сообщества"
    ]
  }
};
const professionalSlugs = ['moya-istoriia','dvi-shkoly','vid-podorozhei-do-ai'];
const professionalArticleSlugs = new Set([...professionalSlugs,'tsina-moho-chasu','hraty-v-dovhu','shcho-iak-vona-vtomylasia']);
const professionalLinks = (lang) => '<p><a href="' + prefix[lang] + '/cases">' + esc(professional[lang].projects) + ' →</a> · <a href="' + homePath[lang] + '/#project-form">' + esc(professional[lang].contact) + ' →</a></p>';

const themes = {
  uk: { roots: 'Коріння', path: 'Шлях', start: 'Перша справа', debt: 'Борги', choice: 'Вибір', health: 'Тіло', voice: 'Голос', team: 'Команда', burnout: 'Втома', move: 'Переїзд', home: 'Дім', letgo: 'Відпустити', next: 'Нове', strategy: 'Стратегія', money: 'Гроші', psychology: 'Психологія', philosophy: 'Філософія' },
  en: { roots: 'Roots', path: 'The road', start: 'First venture', debt: 'Debt', choice: 'Choice', health: 'Body', voice: 'Voice', team: 'Team', burnout: 'Burnout', move: 'Moving', home: 'Home', letgo: 'Letting go', next: 'What’s next', strategy: 'Strategy', money: 'Money', psychology: 'Psychology', philosophy: 'Philosophy' },
  it: { roots: 'Radici', path: 'La strada', start: 'Il primo progetto', debt: 'Debiti', choice: 'Scelta', health: 'Corpo', voice: 'Voce', team: 'Team', burnout: 'Stanchezza', move: 'Trasferimento', home: 'Casa', letgo: 'Lasciare andare', next: 'Il nuovo', strategy: 'Strategia', money: 'Denaro', psychology: 'Psicologia', philosophy: 'Filosofia' },
  ru: { roots: 'Корни', path: 'Путь', start: 'Первое дело', debt: 'Долги', choice: 'Выбор', health: 'Тело', voice: 'Голос', team: 'Команда', burnout: 'Усталость', move: 'Переезд', home: 'Дом', letgo: 'Отпустить', next: 'Новое', strategy: 'Стратегия', money: 'Деньги', psychology: 'Психология', philosophy: 'Философия' },
};

Object.assign(ui.uk,{"intro": "Я пишу про бізнес, людей і рішення, які змінюють те, як ми працюємо. Історії з мого підприємницького досвіду, спостереження з Мілана й питання про цифрові інновації, на які я шукаю відповіді.", "storyIntro": "П’ять особистих розділів: від Сокирян і першої професії до Мілана та нового етапу навчання.", "storyText": "Я Марина Равлюк. Тут п’ять невеликих розділів про те, як змінювалися мої плани, робота й уявлення про себе."});
Object.assign(professional.uk,{"title": "Історії з бізнесу", "intro": "Три історії про мої власні проєкти: як я починала, розвивала справу та вирішувала, що робити далі."});
Object.assign(themes.uk,{"management": "Управління людьми", "money": "Бізнес і ціна"});
Object.assign(column.uk,{"name": "Авторські колонки", "featured": "Вибрана колонка", "weekly": ""});
Object.assign(ui.en,{"intro": "I write about business, people and decisions that change the way we work. Stories from my own entrepreneurial experience, observations from Milan and questions about digital innovation I am still exploring.", "storyIntro": "Five personal chapters: from Sokyriany and my first profession to Milan and a new chapter of learning.", "storyText": "I’m Marina Ravliuk. These five short chapters tell the story of how my plans, work and sense of identity have changed."});
Object.assign(professional.en,{"title": "Stories from business", "intro": "Three stories from my own projects: starting out, growing a business and deciding what to do next."});
Object.assign(themes.en,{"management": "People management", "money": "Business & pricing"});
Object.assign(column.en,{"name": "Personal columns", "featured": "Featured column", "weekly": ""});
Object.assign(ui.it,{"intro": "Scrivo di business, persone e decisioni che cambiano il nostro modo di lavorare. Storie della mia esperienza imprenditoriale, osservazioni da Milano e domande sull’innovazione digitale che sto ancora esplorando.", "storyIntro": "Cinque capitoli personali: da Sokyriany e dalla mia prima professione a Milano e a un nuovo percorso di studio.", "storyText": "Sono Marina Ravliuk. Questi cinque brevi capitoli raccontano come sono cambiati i miei progetti, il mio lavoro e la mia identità."});
Object.assign(professional.it,{"title": "Storie di business", "intro": "Tre storie dei miei progetti: come ho iniziato, fatto crescere un’attività e deciso cosa fare dopo."});
Object.assign(themes.it,{"management": "Gestione delle persone", "money": "Business e prezzi"});
Object.assign(column.it,{"name": "Rubriche d’autrice", "featured": "Articolo in evidenza", "weekly": ""});
Object.assign(ui.ru,{"intro": "Пишу о бизнесе, людях и решениях, которые меняют наш способ работать. Истории из моего предпринимательского опыта, наблюдения из Милана и вопросы о цифровых инновациях, на которые ищу ответы.", "storyIntro": "Пять личных глав: от Сокирян и первой профессии до Милана и нового этапа учёбы.", "storyText": "Я Марина Равлюк. Здесь пять небольших глав о том, как менялись мои планы, работа и представление о себе."});
Object.assign(professional.ru,{"title": "Истории из бизнеса", "intro": "Три истории о моих проектах: как я начинала, развивала дело и решала, что делать дальше."});
Object.assign(themes.ru,{"management": "Управление людьми", "money": "Бизнес и цена"});
Object.assign(column.ru,{"name": "Авторские колонки", "featured": "Избранная колонка", "weekly": ""});

const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const exists = (p) => access(p).then(() => true, () => false);
const url = (lang, slug) => origin + prefix[lang] + '/' + slug;
const path = (lang, slug) => prefix[lang] + '/' + slug;

function parse(md) {
  const lines = md.split(/\r?\n\s*\r?\n/).map((l) => l.trim()).filter(Boolean);
  const title = lines.shift().replace(/^#\s+/, '');
  const kinds = [['## ', 'h2'], ['^ ', 'lead'], ['> ', 'quote'], ['! ', 'strong'], ['~ ', 'aside'], ['+ ', 'note']];
  const blocks = lines.map((line) => {
    const hit = kinds.find(([m]) => line.startsWith(m));
    return hit ? { kind: hit[1], text: line.slice(hit[0].length).trim() } : { kind: 'p', text: line };
  });
  return { title, blocks };
}

const renderBlock = ({ kind, text }) => kind === 'h2'
  ? '<h2>' + esc(text) + '</h2>'
  : '<p' + (kind === 'p' ? '' : ' class="essay-' + kind + '"') + '>' + esc(text) + '</p>';


function renderBody(blocks, lang) {
  const body = blocks.filter((b) => b.kind !== 'note').map(renderBlock).join('\n    ');
  const notes = blocks.filter((b) => b.kind === 'note');
  if (!notes.length) return body;
  return body + `
    <aside class="margin-notes" aria-label="${esc(ui[lang].notesTitle)}">
      <p class="mn-title"><span aria-hidden="true">✎</span> ${esc(ui[lang].notesTitle)}</p>
      <ol>${notes.map((n, i) => `<li><span class="mn-num">${String(i + 1).padStart(2, '0')}</span><span>${esc(n.text)}</span></li>`).join('')}</ol>
    </aside>`;
}

// Whole sentences selected from the entries for the column index.
const excerpts = {
  'tsina-moho-chasu': {
    uk: 'Я назвала ціну за свою роботу й почула: «Ого, дорого».',
    en: 'I named my price and heard: “Wow, that’s expensive.”',
    it: 'Ho detto quanto chiedevo per il mio lavoro e mi sono sentita rispondere: «Caspita, è caro».',
    ru: 'Я назвала цену за свою работу и услышала: «Ого, дорого».',
  },
};
const columnExcerpt = (lang, slug, lead) => clip(lead, 180);

const clip = (v, n = 158) => (v.length <= n ? v : v.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

function head({ lang, title, description, canonical, alternates, type, image = origin + '/assets/images/rav-cover.jpg', published }) {
  const c = column[lang];
  const articleMeta = type === 'article' ? `<meta property="article:author" content="${origin}/#marina-ravliuk">${published ? `\n<meta property="article:published_time" content="${published}">` : ''}\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title.replace(' · Mari in Milan', ''), description, image, inLanguage: lang, mainEntityOfPage: canonical, author: { '@type': 'Person', name: ui[lang].author, url: origin }, ...(published ? { datePublished: published } : {}) }).replaceAll('<', '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" type="application/rss+xml" title="${esc(c.name)} · Mari in Milan" href="${origin}${prefix[lang]}/column.xml">
${alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`).join('\n')}
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<meta name="theme-color" content="#a9c5e2">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Mari in Milan">
<meta property="og:locale" content="${ogLocale[lang]}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
${articleMeta}
<link rel="preload" href="/assets/fonts/Manrope-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/theme.css?v=1">
<link rel="stylesheet" href="/footer.css?v=13">
<link rel="stylesheet" href="/diary.css?v=18">
<script src="/web-analytics.js" defer></script>
<script src="/newsletter.js" defer></script>
</head>
<body>`;
}

function topbar(lang, switches) {
  const t = ui[lang];
  return `<header class="topbar">
  <a class="wordmark" href="${homePath[lang]}">MARI IN <span>MILAN</span></a>
  <nav class="topnav" aria-label="${esc(t.diary)}">
    <a href="${path(lang, 'journal')}">${esc(t.diary)}</a>
    <a href="${homePath[lang]}#services">${esc(t.work)}</a>
  </nav>
  <nav class="langs" aria-label="Language">${switches}</nav>
</header>`;
}

const languageLinks = (current, available, slug) => langs
  .filter((l) => available.includes(l))
  .map((l) => l === current
    ? `<a aria-current="page" lang="${l}" href="${path(l, slug)}">${switchLabel[l]}</a>`
    : `<a lang="${l}" hreflang="${l}" href="${path(l, slug)}">${switchLabel[l]}</a>`)
  .join('');

const icons = {"instagram": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><circle cx=\"17.4\" cy=\"6.6\" r=\"1.1\" class=\"dot\"/></svg>", "threads": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.2 11.2c-.3-3-2.2-4.6-5.1-4.6-3.2 0-5.3 2.3-5.3 5.6 0 3.4 2.1 5.7 5.4 5.7 2.6 0 4.6-1.4 4.6-3.6 0-2-1.6-3.1-4-3.1-1.9 0-3.1.9-3.1 2.2 0 1.2 1 2 2.4 2 2.2 0 3.3-1.6 3.3-4.4\"/></svg>", "linkedin": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><path d=\"M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16\"/></svg>", "mail": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"m4 7 8 6 8-6\"/></svg>", "whatsapp": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4.5 19.5l1.1-3.9A8 8 0 1 1 8.6 18.6l-4.1.9Z\"/><path d=\"M9.2 8.6c.2-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3 0 .7-.5.9-.6.3-1.6.5-3.4-.4a9 9 0 0 1-3.6-3.6c-.9-1.8-.7-2.8-.4-3.3Z\"/></svg>"};
function footer(lang) {
  const t = ui[lang];
  const social = [
    ['Instagram', 'https://www.instagram.com/marinaravvv/', icons.instagram],
    ['Threads', 'https://www.threads.com/@marinaravvv', icons.threads],
    ['LinkedIn', 'https://www.linkedin.com/in/marina-rav-609504b9/', icons.linkedin],
    ['WhatsApp', 'https://wa.me/393514635461', icons.whatsapp],
    ['Email', 'mailto:info@marinaravliuk.com', icons.mail],
  ].map(([name, href, svg]) => `<a href="${href}" aria-label="${name}" title="${name}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${svg}</a>`).join('');
  return `<a class="float-support" href="https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05" target="_blank" rel="noopener noreferrer"><span>${esc(t.floatSupport)}</span></a>
<footer class="mini-foot">
  <div class="mf-row">
    <p class="mf-sign"><a class="mf-mark" href="${homePath[lang]}">MARI IN <em>Milan</em></a><span>${esc(t.pfLine)} ${esc(t.pfSign)}</span></p>
    <nav class="mf-nav" aria-label="Site"><a href="${path(lang, 'journal')}">${esc(t.diary)}</a><a href="${homePath[lang]}#services">${esc(t.work)}</a></nav>
    <nav class="mf-social" aria-label="Social">${social}</nav>
  </div>
  <p class="mf-copy">© ${new Date().getFullYear()} Marina Ravliuk</p>
</footer>
</body>
</html>
`;
}

const supportBlock = (lang) => `<aside class="support">
  <p>${esc(ui[lang].support)}</p>
  <a class="support-cta" href="https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05" rel="noopener">${esc(ui[lang].supportCta)}</a>
</aside>`;

const formatDate = (lang, published) => new Intl.DateTimeFormat({ uk: 'uk-UA', en: 'en-GB', it: 'it-IT', ru: 'ru-RU' }[lang], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(published + 'T00:00:00Z'));
const dateMarkup = (lang, entry) => entry.published ? `<time datetime="${esc(entry.published)}">${esc(formatDate(lang, entry.published))}</time>` : '';
const followBlock = (lang) => {const n = newsletter[lang];return `<aside class="column-follow"><h2>${esc(n.title)}</h2><p>${esc(n.intro)}</p><form class="newsletter-form" action="/api/newsletter" method="post" data-sent="${esc(n.sent)}" data-error="${esc(n.error)}" data-preview="${esc(n.preview)}"><label class="newsletter-email">${esc(n.email)}<input name="email" type="email" placeholder="you@example.com" required maxlength="254" autocomplete="email"></label><label class="newsletter-consent"><input type="checkbox" name="consent" required value="yes"><span>${esc(n.consent)}</span></label><input type="hidden" name="lang" value="${lang}"><input name="website" class="newsletter-trap" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">${esc(n.button)} <span aria-hidden="true">→</span></button><p class="newsletter-status" role="status" aria-live="polite"></p></form><details class="newsletter-privacy"><summary>${esc(n.privacy)}</summary><p>${esc(n.details)}</p></details><a class="newsletter-threads" href="https://www.threads.com/@marinaravvv" rel="noopener">${esc(n.threads)} ↗</a></aside>`;};
const shareBlock = (lang, canonical) => `<section class="article-share" aria-label="${esc(column[lang].share)}"><button type="button" class="share-native" hidden>${esc(column[lang].share)}</button><button type="button" class="share-copy" data-url="${esc(canonical)}" data-copied="${esc(column[lang].copied)}">${esc(column[lang].copy)}</button><span role="status" class="share-status"></span><script src="/article-share.js" defer></script></section>`;

const index = JSON.parse(await readFile('content/diary/index.json', 'utf8'));
const entries = [];
for (const item of index) {
  const versions = {};
  for (const lang of langs) {
    const file = `content/diary/${item.slug}/${lang}.md`;
    if (await exists(file)) versions[lang] = parse(await readFile(file, 'utf8'));
  }
  entries.push({ ...item, versions, available: Object.keys(versions) });
}
const story = entries.filter((e) => e.section === 'story');
const cases = entries.filter((e) => e.section === 'case');
const archivedSlugs = ["avtobus-proikhav-povz", "mriia-v-kredyt", "rik-koly-vse-zminylosia", "rozluchennia-i-viina", "sim-dniv", "perestaty-movchaty", "zminy-bazhan"];
const notes = entries.filter((e) => e.section === 'notes').sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));
for (const entry of notes) if (entry.published && (!/^\d{4}-\d{2}-\d{2}$/.test(entry.published) || !Number.isFinite(Date.parse(entry.published)))) throw new Error(`Invalid publication date: ${entry.slug}`);
for (const entry of notes) if (entry.published && entry.available.length !== langs.length) throw new Error(`Dated column requires all four translations: ${entry.slug}`);
const featuredNote = notes.find((entry) => entry.published) ?? notes.find((entry) => entry.slug === 'tsina-moho-chasu') ?? notes[0];
await writeFile('dist/column-latest.js', `window.latestColumn = ${JSON.stringify(Object.fromEntries(langs.filter(l => featuredNote.versions[l]).map(l => [l, { title: featuredNote.versions[l].title, href: path(l, featuredNote.slug), label: featuredNote.published ? column[l].latest + ' · ' + formatDate(l, featuredNote.published) : column[l].featured }])))};\n`);
const sitemap = [];

for (const lang of langs) {
  await mkdir('dist' + prefix[lang], { recursive: true });
  const t = ui[lang];
  const c = column[lang];

  for (const entry of entries) {
    const page = entry.versions[lang];
    if (!page) continue;
    const list = entry.section === 'story' ? story : entry.section === 'case' ? cases : notes;
    const position = list.indexOf(entry);
    const near = (i) => {
      const e = list[i];
      if (!e) return null;
      const l = e.versions[lang] ? lang : 'uk';
      return { href: path(l, e.slug), title: e.versions[l].title, num: String(i + 1).padStart(2, '0'), theme: themes[lang][e.theme] };
    };
    const prev = entry.section === 'story' ? near(position - 1) : null;
    const next = entry.section === 'story' ? near(position + 1) : null;
    const lead = page.blocks.find((b) => b.kind === 'lead') ?? page.blocks[0];
    const alternates = entry.available.map((l) => [l, url(l, entry.slug)]);
    alternates.push(['x-default', url(entry.available.includes('en') ? 'en' : 'uk', entry.slug)]);
    const label = entry.section === 'story'
      ? `${t.story} · ${String(position + 1).padStart(2, '0')} / ${String(story.length).padStart(2, '0')}`
      : entry.section === 'case' ? t.caseLabel : c.name;
    const html = head({ lang, title: page.title + ' · Mari in Milan', description: clip(lead.text), canonical: url(lang, entry.slug), alternates, type: 'article', image: `${origin}/assets/images/diary/${entry.image}-og.jpg`, published: entry.published })
      + topbar(lang, languageLinks(lang, entry.available, entry.slug))
      + `
<div class="progress" aria-hidden="true"><span></span></div>
<main class="essay essay--${entry.section}" data-article="${esc(entry.slug)}">
  <header class="essay-head">
    <p class="kicker"><a href="${path(lang, 'journal')}">${esc(t.diary)}</a> · ${esc(label)}</p>
    <p class="theme">${esc(themes[lang][entry.theme])}</p>
    <h1>${esc(page.title)}</h1>
    <p class="byline">${esc(t.author)}${entry.published ? ' · ' + dateMarkup(lang, entry) : ''}</p>
  </header>
  <article class="essay-body">
    ${renderBody(page.blocks, lang)}
  </article>
  ${entry.section === 'case' ? `<p class="back"><a href="${path(lang, 'cases')}">${esc(professional[lang].projects)} →</a></p>` : ''}
  ${shareBlock(lang, url(lang, entry.slug))}
  ${prev || next ? `<nav class="chapters" aria-label="${esc(t.story)}">
    ${prev ? `<a class="chapter-prev" href="${prev.href}"><small>← ${esc(t.prev)} · ${prev.num}</small><em>${esc(prev.theme)}</em><strong>${esc(prev.title)}</strong></a>` : '<span></span>'}
    ${next ? `<a class="chapter-next" href="${next.href}"><small>${next.num} · ${esc(t.next)} →</small><em>${esc(next.theme)}</em><strong>${esc(next.title)}</strong></a>` : '<span></span>'}
  </nav>` : ''}
  ${entry.section === 'notes' ? `<nav class="read-next" aria-label="${esc(c.related)}"><h2>${esc(c.related)}</h2><ul>${notes.filter(e => e !== entry && e.versions[lang]).slice(0, 2).map(e => `<li><a href="${path(lang, e.slug)}">${esc(e.versions[lang].title)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul></nav>${followBlock(lang)}` : ''}
  ${entry.section === 'notes' ? supportBlock(lang) : ''}
  <p class="back"><a href="${path(lang, entry.section === 'story' ? 'my-story' : 'journal')}${entry.section === 'notes' ? '#notes' : ''}">← ${esc(entry.section === 'notes' ? c.archive : entry.section === 'story' ? t.all : t.diary)}</a></p>
  <p class="reading-notice">${esc(metricsNotice[lang])}</p>
</main>
<script src="/reading-metrics.js" defer></script>
<script>addEventListener('scroll',()=>{const d=document.documentElement;document.querySelector('.progress span').style.transform='scaleX('+Math.min(1,d.scrollTop/((d.scrollHeight-d.clientHeight)||1))+')'},{passive:true})</script>
` + footer(lang);
    await writeFile(`dist${prefix[lang]}/${entry.slug}.html`, html);
    sitemap.push(url(lang, entry.slug));
  }

  const pick = (e) => (e.versions[lang] ? lang : 'uk');
  const badge = (e) => (pick(e) === lang ? '' : ` <span class="badge" lang="uk">${esc(t.untranslated)}</span>`);
  const chapter = (e, i) => {
    const l = pick(e); const v = e.versions[l];
    const lead = (v.blocks.find((b) => b.kind === 'lead') ?? v.blocks[0]).text;
    return `<li><a href="${path(l, e.slug)}"><span class="ch-num">${String(i + 1).padStart(2, '0')}</span><span class="ch-body"><span class="ch-theme">${esc(themes[lang][e.theme])}</span><span class="t">${esc(v.title)}${badge(e)}</span><span class="ch-lead">${esc(clip(lead, 120))}</span></span></a></li>`;
  };
  const card = (e) => {
    const l = pick(e); const v = e.versions[l];
    const lead = (v.blocks.find((b) => b.kind === 'lead') ?? v.blocks[0]).text;
    return `<li><a href="${path(l, e.slug)}">${dateMarkup(lang, e)}<span class="ch-theme">${esc(themes[lang][e.theme])}</span><span class="t">${esc(v.title)}${badge(e)}</span><span class="ch-lead">${esc(columnExcerpt(l, e.slug, lead))}</span><span class="m">→</span></a></li>`;
  };
  const featured = featuredNote.versions[pick(featuredNote)];
  const featuredLead = featured.blocks.find((block) => block.kind === 'lead') ?? featured.blocks[0];
  const featuredPath = path(pick(featuredNote), featuredNote.slug);
  const alternates = langs.map((l) => [l, url(l, 'journal')]);
  alternates.push(['x-default', url('en', 'journal')]);
  const journal = head({ lang, title: t.title, description: clip(t.intro), canonical: url(lang, 'journal'), alternates, type: 'website' })
    + topbar(lang, languageLinks(lang, langs, 'journal'))
    + `
<main class="journal">
  <header class="journal-head">
    <p class="kicker">${esc(t.kicker)}</p>
    <h1>${esc(t.title)}</h1>
    <p class="intro">${esc(t.intro)}</p>
  </header>
  <section class="column-section" aria-labelledby="professional-title"><div class="column-heading"><h2 class="shelf-title" id="professional-title">${esc(professional[lang].title)}</h2></div><p class="shelf-intro">${esc(professional[lang].intro)}</p><ul class="cards column-cards">${professionalSlugs.map((slug, i) => {const e=cases.find(item=>item.slug===slug);return `<li><a href="${path(lang,slug)}"><span class="t">${esc(e.versions[lang].title)}</span><span class="ch-lead">${esc(professional[lang].labels[i])}</span><span class="m">→</span></a></li>`;}).join('')}</ul>${professionalLinks(lang)}</section>
  <section class="column-section" id="notes" aria-labelledby="column-title">
    <div class="column-heading">
      <h2 class="shelf-title" id="column-title">${esc(c.name)}</h2>
    </div>
    <a class="column-feature" href="${featuredPath}">
      <span class="kicker">${esc(featuredNote.published ? c.latest : c.featured)}${featuredNote.published ? ' · ' + dateMarkup(lang, featuredNote) : ''} · ${esc(themes[lang][featuredNote.theme])}</span>
      <h3>${esc(featured.title)}</h3>
      <p>${esc(columnExcerpt(pick(featuredNote), featuredNote.slug, featuredLead.text))}</p>
      <span class="column-action">${esc(c.read)} <span aria-hidden="true">→</span></span>
    </a>
    <h3 class="column-archive-heading">${esc(c.earlier)}</h3>
    <ul class="cards column-cards">${notes.filter((entry) => entry !== featuredNote).map(card).join('')}</ul>
  </section>
  <section class="column-section" id="story"><h2 class="shelf-title">${esc(t.story)}</h2><p class="shelf-intro">${esc(t.storyIntro)}</p><p><a class="column-action" href="${path(lang, 'my-story')}">${esc(t.story)} →</a></p><p><a href="${path(lang, 'now')}">${esc(t.learning)} →</a></p></section>
  ${followBlock(lang)}
  ${supportBlock(lang)}
</main>
` + footer(lang);
  await writeFile(`dist${prefix[lang]}/journal.html`, journal);
  sitemap.push(url(lang, 'journal'));
  const storyAlternates = langs.map(l => [l, url(l, 'my-story')]);
  storyAlternates.push(['x-default', url('en','my-story')]);
  const storyPage = head({lang,title:t.storyTitle,description:t.storyText,canonical:url(lang,'my-story'),alternates:storyAlternates,type:'website'})
    + topbar(lang,languageLinks(lang,langs,'my-story'))
    + `<main class="journal"><header class="journal-head"><h1>${esc(t.story)}</h1><p class="intro">${esc(t.storyText)}</p></header><section class="column-section"><h2 class="shelf-title">${esc(t.all)}</h2><ol class="timeline">${story.map(chapter).join('')}</ol></section><p class="back"><a href="${path(lang,'journal')}">← ${esc(t.diary)}</a> · <a href="${path(lang,'now')}">${esc(t.learning)} →</a></p></main>` + footer(lang);
  await writeFile(`dist${prefix[lang]}/my-story.html`,storyPage);
  sitemap.push(url(lang,'my-story'));
  for (const slug of archivedSlugs) {
    await writeFile(`dist${prefix[lang]}/${slug}.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Mari in Milan</title><link rel="stylesheet" href="/diary.css?v=18"></head><body><main class="journal"><h1>${esc(t.archived)}</h1><p><a href="${path(lang,'journal')}">${esc(t.diary)} →</a></p></main></body></html>`);
  }
  const feed = [featuredNote, ...notes.filter(e => e !== featuredNote)].filter(e => e.versions[lang]);
  await writeFile(`dist${prefix[lang]}/column.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(c.name + ' · Mari in Milan')}</title><link>${url(lang, 'journal')}#notes</link><description>${esc(t.intro)}</description><language>${lang}</language><atom:link href="${origin}${prefix[lang]}/column.xml" rel="self" type="application/rss+xml"/>${feed.map(e => `<item><title>${esc(e.versions[lang].title)}</title><link>${url(lang, e.slug)}</link><guid isPermaLink="true">${url(lang, e.slug)}</guid><description>${esc(columnExcerpt(lang, e.slug, e.versions[lang].blocks[0].text))}</description>${e.published ? `<pubDate>${new Date(e.published + 'T00:00:00Z').toUTCString()}</pubDate>` : ''}</item>`).join('')}</channel></rss>\n`);
}

const xml = await readFile('dist/sitemap.xml', 'utf8');
await writeFile('dist/sitemap.xml', xml.replace('</urlset>', sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>'));
console.log(`Diary: ${sitemap.length} pages in ${langs.length} languages`);
