import { writeFile } from 'node:fs/promises';

const pages = {
  uk: {
    title: 'Кейси', home: 'До послуг', path: '', homePath: '/ua/',
    intro: 'Практичні кейси, демонстрації та перевірені результати роботи.',
    support: 'Підтримати авторку',
  },
  en: {
    title: 'Case studies', home: 'Back to services', path: '/en', homePath: '/en/',
    intro: 'Practical projects, demonstrations and verified results from my work.',
    support: 'Support the author',
  },
  it: {
    title: 'Progetti', home: 'Torna ai servizi', path: '/it', homePath: '/it/',
    intro: 'Progetti pratici, dimostrazioni e risultati verificati del mio lavoro.',
    support: 'Sostieni l’autrice',
  },
  ru: {
    title: 'Кейсы', home: 'К услугам', path: '/ru', homePath: '/ru/',
    intro: 'Практические проекты, демонстрации и проверенные результаты работы.',
    support: 'Поддержать автора',
  },
};

const leadDemo = {
  "uk": {
    "label": "ВЛАСНА ДЕМОНСТРАЦІЯ · AI AUTOMATION",
    "title": "AI Lead Qualification Agent",
    "lede": "Як перетворити вхідну заявку на кваліфікованого ліда без ручного сортування.",
    "problem": "Задача",
    "p": "Команди отримують заявки з різних каналів і витрачають час на первинну оцінку. Потрібна єдина логіка пріоритизації та запису в CRM.",
    "solution": "Що створила",
    "s": "POST Webhook приймає заявку. OpenAI аналізує потребу, бюджет і термін та повертає High / Medium / Low у JSON. Google Sheets зберігає результат, а Gmail створює чернетку сповіщення для перевірки.",
    "result": "Перевірені результати",
    "r": "На синтетичних даних перевірено три пріоритети, HTTP 200 із записом у таблиці та створенням чернетки Gmail. Неповну заявку відхилено без запису в CRM. Демо не активоване публічно; листи не надсилалися.",
    "video": "Візуальна демонстрація · 52 секунди",
    "caption": "Візуальне пояснення на основі фактичних тестів, не скриншот інтерфейсу.",
    "cta": "Обговорити автоматизацію для вашого бізнесу"
  },
  "en": {
    "label": "SELF-INITIATED DEMO · AI AUTOMATION",
    "title": "AI Lead Qualification Agent",
    "lede": "Turn an inbound inquiry into a prioritized sales lead without manual sorting.",
    "problem": "The challenge",
    "p": "Teams receive inquiries from multiple channels and spend time manually evaluating them. They need a consistent way to prioritize leads and capture them in a CRM.",
    "solution": "What I built",
    "s": "A POST webhook accepts a lead. OpenAI evaluates the need, budget and timeline and returns High / Medium / Low in structured JSON. Google Sheets records the result, and Gmail creates an unsent notification draft for human review.",
    "result": "Verified results",
    "r": "Using synthetic data, I verified three priority classes, an HTTP 200 response with a saved row and Gmail draft, and rejection of an incomplete lead without a CRM write. The demo is unpublished and no emails were sent.",
    "video": "Visual walkthrough · 52 seconds",
    "caption": "Visual explanation based on actual synthetic test results; not an interface screenshot.",
    "cta": "Discuss automation for your business"
  },
  "it": {
    "label": "DEMO INDIPENDENTE · AI AUTOMATION",
    "title": "AI Lead Qualification Agent",
    "lede": "Dalla richiesta in entrata al lead qualificato, senza classificazione manuale.",
    "problem": "La sfida",
    "p": "I team ricevono richieste da più canali e dedicano tempo alla valutazione iniziale. Serve un metodo coerente per stabilire le priorità e registrare i lead nel CRM.",
    "solution": "Cosa ho realizzato",
    "s": "Un webhook POST riceve la richiesta. OpenAI valuta esigenza, budget e tempi e restituisce High / Medium / Low in JSON strutturato. Google Sheets registra il risultato e Gmail prepara una bozza per la revisione umana.",
    "result": "Risultati verificati",
    "r": "Ho verificato tre livelli di priorità su dati sintetici, una risposta HTTP 200 con riga salvata e bozza Gmail, e il rifiuto di una richiesta incompleta senza scrittura nel CRM. Demo non pubblicata, nessuna email inviata.",
    "video": "Dimostrazione visiva · 52 secondi",
    "caption": "Spiegazione visiva basata su test effettivi con dati sintetici, non screenshot dell’interfaccia.",
    "cta": "Parliamo dell’automazione per la tua azienda"
  },
  "ru": {
    "label": "СОБСТВЕННАЯ ДЕМОНСТРАЦИЯ · AI AUTOMATION",
    "title": "AI Lead Qualification Agent",
    "lede": "От входящей заявки до приоритетного лида без ручной сортировки.",
    "problem": "Задача",
    "p": "Команды получают заявки из разных каналов и тратят время на первичную оценку. Нужен единый способ приоритизации и записи лидов в CRM.",
    "solution": "Что я создала",
    "s": "POST Webhook принимает заявку. OpenAI оценивает потребность, бюджет и сроки, возвращая High / Medium / Low в структурированном JSON. Google Sheets сохраняет результат, Gmail готовит черновик уведомления для проверки.",
    "result": "Проверенные результаты",
    "r": "На синтетических данных проверены три уровня приоритета, HTTP 200 с записью в таблице и черновиком Gmail, отклонение неполной заявки без записи в CRM. Демо не опубликовано, письма не отправлялись.",
    "video": "Визуальная демонстрация · 52 секунды",
    "caption": "Визуальное объяснение на основе реальных тестов, не скриншот интерфейса.",
    "cta": "Обсудить автоматизацию для вашего бизнеса"
  }
};

const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const supportUrl = 'https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05';

for (const [lang, page] of Object.entries(pages)) {
  const languageLinks = Object.entries(pages).map(([code, target]) =>
    '<a href="' + target.path + '/cases" hreflang="' + code + '"' +
    (lang === code ? ' aria-current="page"' : '') + '>' + labels[code] + '</a>'
  ).join('');
  const demo = leadDemo[lang];
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${page.title} | Marina Ravliuk</title>
  <link rel="icon" href="/favicon.svg?v=3">
  <link rel="stylesheet" href="/theme.css?v=1">
  <link rel="stylesheet" href="/footer.css?v=12">
  <link rel="stylesheet" href="/diary.css?v=12">
  <link rel="stylesheet" href="/lead-case.css">
</head>
<body>
  <header class="topbar">
    <a class="wordmark" href="${page.homePath}">MARINA <span>RAVLIUK</span></a>
    <nav class="topnav"><a href="${page.homePath}#services">${page.home}</a></nav>
    <nav class="langs">${languageLinks}</nav>
  </header>
  <main class="journal">
    <header class="journal-head">
      <h1>${page.title}</h1>
      <p class="intro">${page.intro}</p>
    </header>
    <article class="lead-case" id="ai-lead-qualification">
      <p class="kicker">${demo.label}</p>
      <h2>${demo.title}</h2><p class="lead-case-lede">${demo.lede}</p>
      <figure><img src="/assets/cases/lead/visual-01.png" alt="Webhook, OpenAI, JSON, Google Sheets and Gmail"><figcaption>${demo.caption}</figcaption></figure>
      <div class="lead-case-details"><section><h3>${demo.problem}</h3><p>${demo.p}</p></section><section><h3>${demo.solution}</h3><p>${demo.s}</p></section></div>
      <section><h3>${demo.result}</h3><p>${demo.r}</p>
      <figure><img src="/assets/cases/lead/visual-06.png" alt="HTTP 200, CRM record and Gmail draft verified"><figcaption>${demo.caption}</figcaption></figure></section>
      <h3>${demo.video}</h3><video controls playsinline preload="metadata" poster="/assets/cases/lead/visual-01.png" src="/assets/cases/lead/Demo.mp4"></video>
      <p><a class="lead-case-cta" href="${page.homePath}#project-form">${demo.cta} ↗</a></p>
    </article>
  </main>
  <a class="float-support" href="${supportUrl}" target="_blank" rel="noopener noreferrer">${page.support}</a>
</body>
</html>
`;
  await writeFile('dist' + page.path + '/cases.html', html);
}
