import { writeFile } from 'node:fs/promises';
import { cases, nova } from '../content/cases.mjs';

const origin = 'https://marinaravliuk.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = {
  uk: {
    title: 'Кейси', path: '', homePath: '/ua/', diary: 'Щоденник', work: 'Працювати зі мною',
    intro: 'Я будую не окремі сайти, а робочі системи: розбираю процес, створюю рішення й супроводжую його після запуску. Спершу клієнтські проєкти, частину з яких я веду на Digital Care, а далі мої власні AI-агенти, на яких я перевіряю те, що пропоную клієнтам. Тут лише те, що реально зроблено й працює.',
    before: 'Що було', did: 'Що я зробила', after: 'Що змінилося', stack: 'Інструменти', open: 'Відкрити проєкт', site: 'Сайт', review: 'Ви клієнт? Залишити відгук', own: 'AI-агенти: спершу перевіряю на собі', clients: 'Клієнтські проєкти', next: 'Куди я рухаюся далі: від окремих систем до того, щоб разом із командами змінювати, як працює весь бізнес. Тому у 2027 році я повертаюся до університету вивчати управління інноваціями.', cta: 'Маєте схожу задачу? Розкажіть про неї', support: 'Підтримати авторку', desc: 'Кейси Марини Равлюк: AI-агенти, автоматизація, навчальні платформи й цифрові продукти.',
  },
  en: {
    title: 'Case studies', path: '/en', homePath: '/en/', diary: 'Diary', work: 'Work with me',
    intro: 'I don’t build standalone websites, I build working systems: I map the process, build the solution and look after it once it’s live. First come client projects, some of which I run on Digital Care, then my own AI agents, where I test what I later offer clients. Only what was actually built and runs.',
    before: 'Before', did: 'What I built', after: 'What changed', stack: 'Tools', open: 'Open the project', site: 'Website', review: 'Client? Leave a review', own: 'AI agents: tested on myself first', clients: 'Client projects', next: 'Where I’m heading next: from single systems to working with teams on how the whole business runs. That’s why in 2027 I’m going back to university to study innovation management.', cta: 'Got a similar problem? Tell me about it', support: 'Support the author', desc: 'Case studies by Marina Ravliuk: AI agents, automation, learning platforms and digital products.',
  },
  it: {
    title: 'Progetti', path: '/it', homePath: '/it/', diary: 'Diario', work: 'Lavora con me',
    intro: 'Non costruisco semplici siti, costruisco sistemi che lavorano: analizzo il processo, creo la soluzione e la seguo dopo il lancio. Prima i progetti per clienti, alcuni dei quali seguo in Digital Care, poi i miei agenti AI, su cui provo ciò che propongo ai clienti. Solo ciò che è stato davvero realizzato e funziona.',
    before: 'Prima', did: 'Cosa ho realizzato', after: 'Cosa è cambiato', stack: 'Strumenti', open: 'Apri il progetto', site: 'Sito', review: 'Sei un cliente? Lascia una recensione', own: 'Agenti AI: prima li provo su di me', clients: 'Progetti per clienti', next: 'Dove sto andando: dai singoli sistemi al lavoro con i team su come funziona l’intera azienda. Per questo nel 2027 torno all’università per studiare gestione dell’innovazione.', cta: 'Hai un problema simile? Raccontamelo', support: 'Sostieni l’autrice', desc: 'Progetti di Marina Ravliuk: agenti AI, automazione, piattaforme didattiche e prodotti digitali.',
  },
  ru: {
    title: 'Кейсы', path: '/ru', homePath: '/ru/', diary: 'Дневник', work: 'Работать со мной',
    intro: 'Я строю не отдельные сайты, а рабочие системы: разбираю процесс, создаю решение и сопровождаю его после запуска. Сначала клиентские проекты, часть из которых я веду на Digital Care, а дальше мои собственные AI-агенты, на которых я проверяю то, что предлагаю клиентам. Здесь только то, что реально сделано и работает.',
    before: 'Что было', did: 'Что я сделала', after: 'Что изменилось', stack: 'Инструменты', open: 'Открыть проект', site: 'Сайт', review: 'Вы клиент? Оставить отзыв', own: 'AI-агенты: сначала проверяю на себе', clients: 'Клиентские проекты', next: 'Куда я двигаюсь дальше: от отдельных систем к тому, чтобы вместе с командами менять то, как работает весь бизнес. Поэтому в 2027 году я возвращаюсь в университет изучать управление инновациями.', cta: 'Похожая задача? Расскажите о ней', support: 'Поддержать автора', desc: 'Кейсы Марины Равлюк: AI-агенты, автоматизация, учебные платформы и цифровые продукты.',
  },
};
Object.assign(pages.en, {"intro":"These projects show my practical experience with business processes, digital products and technology. Client projects and my own experiments are presented separately, with actual work and outcomes rather than hypothetical client results.","next":"My next chapter is business strategy and digital innovation. I am preparing to apply for a master’s programme in Milan and plan to publish independent business analyses, clearly distinguished from commissioned client work.","research":"Business research · learning in progress","researchText":"I plan to study how companies create value, improve the customer journey, manage operations and adopt technology. These will be independent exercises, not client engagements or claims of measured results."});
Object.assign(pages.uk, {"intro":"Ці проєкти показують мій практичний досвід роботи з бізнес-процесами, цифровими продуктами й технологіями. Клієнтські проєкти та власні експерименти подано окремо, з реальними роботами й результатами, а не гіпотетичними досягненнями клієнтів.","next":"Мій наступний етап — бізнес-стратегія та цифрові інновації. Готуюся до вступу на магістратуру в Мілані й планую публікувати самостійні бізнес-дослідження, чітко відокремлені від клієнтських проєктів.","research":"Бізнес-дослідження · навчання в процесі","researchText":"Планую досліджувати, як компанії створюють цінність, покращують шлях клієнта, управляють операціями та впроваджують технології. Це будуть самостійні навчальні роботи, а не клієнтські проєкти чи заяви про виміряні результати."});
Object.assign(pages.it, {"intro":"Questi progetti mostrano la mia esperienza pratica con processi aziendali, prodotti digitali e tecnologia. I progetti per clienti e i miei esperimenti sono presentati separatamente, con lavori e risultati reali.","next":"Il mio prossimo capitolo riguarda la strategia aziendale e l’innovazione digitale. Mi preparo a candidarmi a una laurea magistrale a Milano e intendo pubblicare analisi aziendali indipendenti, distinte dai progetti commissionati.","research":"Ricerca aziendale · percorso di studio","researchText":"Intendo studiare come le aziende creano valore, migliorano il percorso del cliente, gestiscono le operazioni e adottano tecnologie. Saranno esercizi indipendenti, non incarichi per clienti né affermazioni di risultati misurati."});
Object.assign(pages.ru, {"intro":"Эти проекты показывают мой практический опыт работы с бизнес-процессами, цифровыми продуктами и технологиями. Клиентские проекты и собственные эксперименты представлены отдельно, с реальными работами и результатами.","next":"Мой следующий этап — бизнес-стратегия и цифровые инновации. Готовлюсь к поступлению в магистратуру в Милане и планирую публиковать самостоятельные бизнес-исследования, отдельно от клиентских проектов.","research":"Бизнес-исследования · обучение в процессе","researchText":"Планирую изучать, как компании создают ценность, улучшают путь клиента, управляют операциями и внедряют технологии. Это будут самостоятельные учебные работы, а не клиентские проекты или заявления об измеренных результатах."});
pages.uk.title = "Проєкти та дослідження";
pages.en.title = "Projects & research";
pages.it.title = "Progetti e ricerca";
pages.ru.title = "Проекты и исследования";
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

const serviceNames = {
  uk: { label: 'Кроки', 1: '01 · Розбір процесу', 2: '02 · Створення системи', 3: '03 · Супровід Digital Care' },
  en: { label: 'Steps', 1: '01 · Process review', 2: '02 · Building the system', 3: '03 · Digital Care support' },
  it: { label: 'Passi', 1: '01 · Analisi del processo', 2: '02 · Realizzazione del sistema', 3: '03 · Assistenza Digital Care' },
  ru: { label: 'Шаги', 1: '01 · Разбор процесса', 2: '02 · Создание системы', 3: '03 · Сопровождение Digital Care' },
};
const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const supportUrl = 'https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05';

const css = `
.cases-list{display:grid;gap:clamp(28px,4vw,44px);margin:0;padding:0;list-style:none}
.case{background:var(--milk);border:1px solid var(--line);padding:clamp(22px,4vw,44px)}
.case .kicker{display:block;font:500 12px/1.4 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--blue-ink)}
.case-services{display:block;margin-top:6px;font:500 12px/1.4 var(--sans);letter-spacing:.04em;color:var(--brown)}
.case h2{margin:10px 0 6px;font:800 clamp(24px,3.2vw,36px)/1.1 var(--display);letter-spacing:-.03em;color:var(--chocolate)}
.case .client{margin:0 0 22px;font:italic 400 18px/1.45 var(--serif);color:var(--brown)}
.case h3{margin:22px 0 8px;font:800 13px/1 var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--caramel)}
.case p,.case li{font:400 17px/1.6 var(--sans);color:var(--chocolate)}
.case p{margin:0}
.case ul{margin:0;padding-left:1.1em}
.case li{margin:4px 0}
.case-foot{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;margin-top:26px;padding-top:18px;border-top:1px solid var(--line)}
.case-foot small{font:500 13px/1.4 var(--sans);color:var(--brown)}
.case-btns{display:flex;flex-wrap:wrap;gap:8px}
.case-btn{display:inline-block;padding:10px 14px;border:1px solid var(--chocolate);font:500 14px/1.2 var(--sans);color:var(--chocolate);text-decoration:none}
.case-btn:hover{background:var(--cream)}
.case-btn-review{background:var(--chocolate);color:var(--milk)}
.case-btn-review:hover{background:var(--brown)}
.cases-own{margin:clamp(48px,7vw,80px) 0 18px;font:800 clamp(26px,3.6vw,40px)/1.1 var(--display);letter-spacing:-.03em}
.cases-cta{display:inline-block;margin-top:clamp(36px,5vw,56px);padding:16px 22px;background:var(--chocolate);color:var(--milk);font:500 16px/1.2 var(--sans);text-decoration:none}
.cases-cta:hover{background:var(--brown)}
@keyframes rvup{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.js-motion .case,.js-motion .lead-case{opacity:0}
.js-motion .in{animation:rvup .9s cubic-bezier(.2,.7,.2,1) both}
.case-btn{transition:background .2s,transform .2s}.case-btn:hover{transform:translateY(-2px)}
@media(prefers-reduced-motion:reduce){.js-motion .case,.js-motion .lead-case{opacity:1}.js-motion .in{animation:none}}
`;

for (const [lang, page] of Object.entries(pages)) {
  const languageLinks = Object.entries(pages).map(([code, target]) =>
    `<a href="${target.path}/cases" hreflang="${code}" lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${labels[code]}</a>`).join('');
  const alternates = Object.entries(pages).map(([code, target]) =>
    `<link rel="alternate" hreflang="${code === 'uk' ? 'uk' : code}" href="${origin}${target.path}/cases">`).join('\n');
  const render = (c) => {
    const t = c[lang];
    const btns = [
      c.link ? `<a class="case-btn" href="${c.link}" target="_blank" rel="noopener">${esc(page.site)} ↗</a>` : '',
      c.instagram ? `<a class="case-btn" href="https://www.instagram.com/${c.instagram}/" target="_blank" rel="noopener">Instagram ↗</a>` : '',
      c.project ? `<a class="case-btn case-btn-review" href="${page.path}/review?project=${encodeURIComponent(c.project)}">${esc(page.review)}</a>` : '',
    ].join('');
    return `<li class="case" id="${c.id}">
  <span class="kicker">${esc(t.kicker)}</span>
  ${c.services ? `<span class="case-services">${esc(serviceNames[lang].label)}: ${c.services.map((n) => esc(serviceNames[lang][n])).join(' + ')}</span>` : ''}
  <h2>${esc(t.title)}</h2>
  <p class="client">${esc(t.client)}</p>
  <h3>${esc(page.before)}</h3>
  <p>${esc(t.before)}</p>
  <h3>${esc(page.did)}</h3>
  <ul>${t.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
  <h3>${esc(page.after)}</h3>
  <p>${esc(t.after)}</p>
  <div class="case-foot"><small>${esc(page.stack)}: ${esc(c.stack)}</small>${btns ? `<div class="case-btns">${btns}</div>` : ''}</div>
</li>`;
  };
  const items = cases.map(render).join('\n');
  const novaHtml = render({ ...nova, id: 'nova' });
  const demo = leadDemo[lang];
  const demoHtml = `<article class="lead-case" id="ai-lead-qualification">
      <p class="kicker">${demo.label}</p>
      <h2>${demo.title}</h2><p class="lead-case-lede">${demo.lede}</p>
      <figure><img src="/assets/cases/lead/visual-01.png" alt="Webhook, OpenAI, JSON, Google Sheets and Gmail"><figcaption>${demo.caption}</figcaption></figure>
      <div class="lead-case-details"><section><h3>${demo.problem}</h3><p>${demo.p}</p></section><section><h3>${demo.solution}</h3><p>${demo.s}</p></section></div>
      <section><h3>${demo.result}</h3><p>${demo.r}</p>
      <figure><img src="/assets/cases/lead/visual-06.png" alt="HTTP 200, CRM record and Gmail draft verified"><figcaption>${demo.caption}</figcaption></figure></section>
      <h3>${demo.video}</h3><video controls playsinline preload="metadata" poster="/assets/cases/lead/visual-01.png" src="/assets/cases/lead/Demo.mp4"></video>
      <p><a class="lead-case-cta" href="${page.homePath}#project-form">${demo.cta} ↗</a></p>
    </article>`;
  const canonical = `${origin}${page.path}/cases`;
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
<link rel="stylesheet" href="/footer.css?v=13">
<link rel="stylesheet" href="/diary.css?v=18">
<link rel="stylesheet" href="/lead-case.css">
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
  </header>
  <h2 class="cases-own" style="margin-top:0">${esc(page.clients)}</h2>
  <ul class="cases-list">
${items}
  </ul>
  <h2 class="cases-own">${esc(page.own)}</h2>
  <ul class="cases-list">${novaHtml}</ul>
  <div style="margin-top:clamp(28px,4vw,44px)">${demoHtml}</div>
  <h2 class="cases-own">${esc(page.research)}</h2>
  <p class="intro">${esc(page.researchText)}</p>
  <p class="intro">${esc(page.next)}</p>
  <a class="cases-cta" href="${page.homePath}#project-form">${esc(page.cta)} →</a>
</main>
<a class="float-support" href="${supportUrl}" target="_blank" rel="noopener noreferrer"><span>${esc(page.support)}</span></a>
<script>(()=>{if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.classList.add('js-motion');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.06});document.querySelectorAll('.case,.lead-case').forEach(el=>io.observe(el))})();</script>
</body>
</html>
`;
  await writeFile('dist' + page.path + '/cases.html', html);
}
console.log('Cases page: 4 languages, ' + cases.length + ' cases');
