import { writeFile } from 'node:fs/promises';
import { renderFooter } from './shared-footer.mjs';

// "Now learning" page: what Marina is studying right now. Update `updated` and the lists once a month.
const origin = 'https://marinaravliuk.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };

const pages = {
  "en": {
    "path": "/en",
    "homePath": "/en/",
    "diary": "Journal",
    "work": "Work with me",
    "follow": "I write about how it is going in my journal",
    "whyTitle": "Why",
    "title": "2027: a year of learning & identity",
    "desc": "Marina Ravliuk’s preparation for management and digital innovation studies in Milan: business fundamentals, languages and independent research.",
    "intro": "After building and selling my own business, I want to understand the foundations behind business decisions. 2027 is a year of learning and finding my next professional direction.",
    "updated": "Updated 21 December 2026",
    "why": "I am preparing to apply for Management of Innovation and Entrepreneurship at the University of Milan. My intended specialisation is Digital Innovation. Admission is not yet confirmed. My goal is to connect business knowledge, technology and the ability to lead change.",
    "nowTitle": "My preparation plan",
    "now": [
      [
        "Financial accounting & economics",
        "Understand how a business earns, spends and creates value. Read financial statements and learn basic economic concepts."
      ],
      [
        "Management & strategy",
        "Learn how organisations work, make decisions, lead teams and compete."
      ],
      [
        "Marketing & statistics",
        "Understand customers, market research and how to interpret data rather than guess."
      ],
      [
        "Digital innovation & entrepreneurship",
        "Explore how companies adopt technology, develop products and test business ideas."
      ],
      [
        "Academic English & Italian",
        "Improve English from B1 toward B2 and build Italian from A1 toward A2. Practise business vocabulary, reading, writing and speaking."
      ]
    ],
    "roadTitle": "How I plan to learn",
    "road": [
      "Build the foundations, starting with financial accounting.",
      "Connect theory to real companies through independent business analysis.",
      "Practise explaining ideas in English and Italian.",
      "Prepare admission documents and verify the university’s requirements."
    ]
  },
  "uk": {
    "path": "",
    "homePath": "/ua/",
    "diary": "Щоденник",
    "work": "Працювати зі мною",
    "follow": "Як іде навчання, пишу в журналі",
    "whyTitle": "Навіщо",
    "title": "2027: рік навчання та ідентичності",
    "desc": "Підготовка Марини Равлюк до навчання з управління й цифрових інновацій у Мілані: основи бізнесу, мови та самостійні дослідження.",
    "intro": "Після створення та продажу власного бізнесу хочу розібратися у фундаменті бізнес-рішень. 2027 для мене є роком навчання та пошуку наступного професійного напряму.",
    "updated": "Оновлено 21 грудня 2026",
    "why": "Готуюся до вступу на Management of Innovation and Entrepreneurship у Міланському університеті. Бажана спеціалізація: Digital Innovation. Вступ ще не підтверджено. Моя мета — поєднати бізнес-знання, технології та здатність керувати змінами.",
    "nowTitle": "Мій план підготовки",
    "now": [
      [
        "Фінансовий облік та економіка",
        "Зрозуміти, як бізнес заробляє, витрачає кошти й створює цінність. Читати фінансові звіти та вивчити базові економічні поняття."
      ],
      [
        "Менеджмент і стратегія",
        "Зрозуміти, як організації працюють, ухвалюють рішення, керують командами й конкурують."
      ],
      [
        "Маркетинг і статистика",
        "Досліджувати клієнтів, ринок і вчитися інтерпретувати дані, а не здогадуватися."
      ],
      [
        "Цифрові інновації та підприємництво",
        "Дослідити, як компанії впроваджують технології, створюють продукти й перевіряють бізнес-ідеї."
      ],
      [
        "Академічна англійська та італійська",
        "Рухатися від B1 до B2 в англійській та від A1 до A2 в італійській. Практикувати бізнес-лексику, читання, письмо й усне мовлення."
      ]
    ],
    "roadTitle": "Як планую вчитися",
    "road": [
      "Побудувати фундамент, почавши з фінансового обліку.",
      "Поєднувати теорію з самостійним аналізом реальних компаній.",
      "Практикувати пояснення ідей англійською та італійською.",
      "Готувати документи та уточнювати вимоги університету."
    ]
  },
  "it": {
    "path": "/it",
    "homePath": "/it/",
    "diary": "Diario",
    "work": "Lavora con me",
    "follow": "Racconto come va nel mio journal",
    "whyTitle": "Perché",
    "title": "2027: un anno di studio e identità",
    "desc": "Il percorso di preparazione di Marina Ravliuk per studiare management e innovazione digitale a Milano: basi aziendali, lingue e ricerca indipendente.",
    "intro": "Dopo aver creato e venduto la mia attività, voglio capire le basi delle decisioni aziendali. Il 2027 è un anno di studio e di ricerca della mia prossima direzione professionale.",
    "updated": "Aggiornato il 21 dicembre 2026",
    "why": "Mi preparo a candidarmi al corso Management of Innovation and Entrepreneurship all’Università degli Studi di Milano. La specializzazione che desidero è Digital Innovation. L’ammissione non è ancora confermata. Voglio unire conoscenze aziendali, tecnologia e capacità di guidare il cambiamento.",
    "nowTitle": "Il mio piano di preparazione",
    "now": [
      [
        "Contabilità ed economia",
        "Capire come un’azienda guadagna, spende e crea valore. Leggere i bilanci e imparare le basi dell’economia."
      ],
      [
        "Management e strategia",
        "Capire come funzionano le organizzazioni, prendono decisioni, guidano i team e competono."
      ],
      [
        "Marketing e statistica",
        "Studiare i clienti, il mercato e imparare a interpretare i dati."
      ],
      [
        "Innovazione digitale e imprenditoria",
        "Esplorare come le aziende adottano tecnologie, sviluppano prodotti e verificano idee di business."
      ],
      [
        "Inglese accademico e italiano",
        "Migliorare l’inglese da B1 verso B2 e l’italiano da A1 verso A2. Praticare il lessico aziendale, la lettura, la scrittura e la conversazione."
      ]
    ],
    "roadTitle": "Come intendo studiare",
    "road": [
      "Costruire le basi, iniziando dalla contabilità.",
      "Collegare la teoria all’analisi indipendente di aziende reali.",
      "Esercitarmi a spiegare le idee in inglese e italiano.",
      "Preparare i documenti e verificare i requisiti dell’università."
    ]
  },
  "ru": {
    "path": "/ru",
    "homePath": "/ru/",
    "diary": "Дневник",
    "work": "Работать со мной",
    "follow": "О том, как идёт учёба, пишу в журнале",
    "whyTitle": "Зачем",
    "title": "2027: год учёбы и идентичности",
    "desc": "Подготовка Марины Равлюк к изучению управления и цифровых инноваций в Милане: основы бизнеса, языки и самостоятельные исследования.",
    "intro": "После создания и продажи собственного бизнеса хочу разобраться в основах бизнес-решений. 2027 для меня — год учёбы и поиска следующего профессионального направления.",
    "updated": "Обновлено 21 декабря 2026",
    "why": "Готовлюсь к поступлению на Management of Innovation and Entrepreneurship в Миланском университете. Желаемая специализация: Digital Innovation. Поступление пока не подтверждено. Моя цель — объединить знания о бизнесе, технологии и способность управлять изменениями.",
    "nowTitle": "Мой план подготовки",
    "now": [
      [
        "Финансовый учёт и экономика",
        "Понять, как бизнес зарабатывает, расходует деньги и создаёт ценность. Читать финансовую отчётность и изучать основы экономики."
      ],
      [
        "Менеджмент и стратегия",
        "Понять, как организации работают, принимают решения, руководят командами и конкурируют."
      ],
      [
        "Маркетинг и статистика",
        "Изучать клиентов, рынок и учиться интерпретировать данные."
      ],
      [
        "Цифровые инновации и предпринимательство",
        "Исследовать, как компании внедряют технологии, создают продукты и проверяют бизнес-идеи."
      ],
      [
        "Академический английский и итальянский",
        "Двигаться от B1 к B2 в английском и от A1 к A2 в итальянском. Практиковать бизнес-лексику, чтение, письмо и устную речь."
      ]
    ],
    "roadTitle": "Как планирую учиться",
    "road": [
      "Создать фундамент, начав с финансового учёта.",
      "Соединять теорию с самостоятельным анализом реальных компаний.",
      "Практиковаться объяснять идеи на английском и итальянском.",
      "Готовить документы и уточнять требования университета."
    ]
  }
};

const css = `
.now-updated{margin:14px 0 0;font:500 13px/1.4 var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--brown)}
.now-block{margin-top:clamp(40px,6vw,64px)}
.now-block h2{margin:0 0 16px;font:800 clamp(24px,3.2vw,34px)/1.1 var(--display);letter-spacing:-.03em;color:var(--chocolate)}
.now-block p{margin:0;max-width:40em;font:400 18px/1.65 var(--sans);color:var(--chocolate)}
.now-list{display:grid;gap:clamp(16px,2.4vw,24px);margin:0;padding:0;list-style:none}
.now-item{background:var(--milk);border:1px solid var(--line);padding:clamp(20px,3vw,32px)}
.now-item h3{margin:0 0 8px;font:800 13px/1 var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--caramel)}
.now-item p{font-size:17px}
.now-road{margin:0;padding-left:1.4em;font:400 17px/1.9 var(--sans);color:var(--chocolate)}
.now-follow{display:inline-block;margin-top:clamp(40px,6vw,64px);padding:16px 22px;background:var(--chocolate);color:var(--milk);font:500 16px/1.2 var(--sans);text-decoration:none}
.now-follow:hover{background:var(--brown)}
`;

for (const [lang, page] of Object.entries(pages)) {
  const languageLinks = Object.entries(pages).map(([code, target]) =>
    `<a href="${target.path}/now" hreflang="${code}" lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${labels[code]}</a>`).join('');
  const alternates = Object.entries(pages).map(([code, target]) =>
    `<link rel="alternate" hreflang="${code}" href="${origin}${target.path}/now">`).join('\n');
  const canonical = `${origin}${page.path}/now`;
  const items = page.now.map(([h, p]) => `<li class="now-item"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('\n');
  const road = page.road.map((r) => `<li>${esc(r)}</li>`).join('');
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)} | Mari in Milan</title>
<meta name="description" content="${esc(page.desc)}">
<link rel="canonical" href="${canonical}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.title)} | Mari in Milan">
<meta property="og:description" content="${esc(page.desc)}">
<meta property="og:url" content="${canonical}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<link rel="stylesheet" href="/theme.css?v=1">
<link rel="stylesheet" href="/footer.css?v=14">
<link rel="stylesheet" href="/diary.css?v=18">
<style>${css}</style>
<script src="/web-analytics.js" defer></script>
</head>
<body>
<header class="topbar">
  <a class="wordmark" href="${page.homePath}">MARI IN <span>MILAN</span></a>
  <nav class="topnav"><a href="${page.path}/journal">${esc(page.diary)}</a><a href="${page.homePath}#services">${esc(page.work)}</a></nav>
  <nav class="langs" aria-label="Language">${languageLinks}</nav>
</header>
<main class="journal">
  <header class="journal-head">
    <h1>${esc(page.title)}</h1>
    <p class="intro">${esc(page.intro)}</p>
    <p class="now-updated">${esc(page.updated)}</p>
  </header>
  <section class="now-block"><h2>${esc(page.whyTitle)}</h2><p>${esc(page.why)}</p></section>
  <section class="now-block"><h2>${esc(page.nowTitle)}</h2><ul class="now-list">
${items}
  </ul></section>
  <section class="now-block"><h2>${esc(page.roadTitle)}</h2><ol class="now-road">${road}</ol></section>
  <a class="now-follow" href="${page.path}/journal">${esc(page.follow)} →</a>
</main>
${renderFooter(lang)}
</body>
</html>
`;
  await writeFile('dist' + page.path + '/now.html', html);
}
console.log('Now page: 4 languages');
