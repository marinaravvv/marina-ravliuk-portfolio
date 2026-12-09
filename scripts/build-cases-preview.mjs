import { writeFile } from 'node:fs/promises';
import { cases, nova } from '../content/cases.mjs';

const origin = 'https://marinaravliuk.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = {
  uk: {
    title: 'Кейси', path: '', homePath: '/ua/', diary: 'Щоденник', work: 'Працювати зі мною',
    intro: 'П’ять клієнтських проєктів, частину яких веду досі, і мої власні системи. Тут лише те, що реально зроблено й працює, без вигаданих цифр.',
    before: 'Що було', did: 'Що я зробила', after: 'Що змінилося', stack: 'Інструменти', open: 'Відкрити проєкт', site: 'Сайт', review: 'Ви клієнт? Залишити відгук', own: 'Власні системи', cta: 'Маєте схожу задачу? Розкажіть про неї', support: 'Підтримати авторку', desc: 'Кейси Марини Равлюк: AI-агенти, автоматизація, навчальні платформи й цифрові продукти.',
  },
  en: {
    title: 'Case studies', path: '/en', homePath: '/en/', diary: 'Diary', work: 'Work with me',
    intro: 'Five client projects, some of which I still look after, plus systems of my own. Only what was actually built and runs, with no made-up numbers.',
    before: 'Before', did: 'What I built', after: 'What changed', stack: 'Tools', open: 'Open the project', site: 'Website', review: 'Client? Leave a review', own: 'My own systems', cta: 'Got a similar problem? Tell me about it', support: 'Support the author', desc: 'Case studies by Marina Ravliuk: AI agents, automation, learning platforms and digital products.',
  },
  it: {
    title: 'Progetti', path: '/it', homePath: '/it/', diary: 'Diario', work: 'Lavora con me',
    intro: 'Cinque progetti per clienti, alcuni dei quali seguo ancora, e i miei sistemi. Solo ciò che è stato davvero realizzato e funziona, senza numeri inventati.',
    before: 'Prima', did: 'Cosa ho realizzato', after: 'Cosa è cambiato', stack: 'Strumenti', open: 'Apri il progetto', site: 'Sito', review: 'Sei un cliente? Lascia una recensione', own: 'I miei sistemi', cta: 'Hai un problema simile? Raccontamelo', support: 'Sostieni l’autrice', desc: 'Progetti di Marina Ravliuk: agenti AI, automazione, piattaforme didattiche e prodotti digitali.',
  },
  ru: {
    title: 'Кейсы', path: '/ru', homePath: '/ru/', diary: 'Дневник', work: 'Работать со мной',
    intro: 'Пять клиентских проектов, часть из которых веду до сих пор, и мои собственные системы. Здесь только то, что реально сделано и работает, без выдуманных цифр.',
    before: 'Что было', did: 'Что я сделала', after: 'Что изменилось', stack: 'Инструменты', open: 'Открыть проект', site: 'Сайт', review: 'Вы клиент? Оставить отзыв', own: 'Собственные системы', cta: 'Похожая задача? Расскажите о ней', support: 'Поддержать автора', desc: 'Кейсы Марины Равлюк: AI-агенты, автоматизация, учебные платформы и цифровые продукты.',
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

const serviceNames = {
  uk: { label: 'Послуга', 1: '01 · AI-агенти', 2: '02 · Автоматизація та API', 3: '03 · AI-системи і платформи', 4: '04 · AI-стратегія і навчання' },
  en: { label: 'Service', 1: '01 · AI Agents', 2: '02 · Automation & APIs', 3: '03 · AI Systems & Platforms', 4: '04 · AI Strategy & Workshops' },
  it: { label: 'Servizio', 1: '01 · Agenti AI', 2: '02 · Automazione e API', 3: '03 · Sistemi AI e piattaforme', 4: '04 · Strategia AI e formazione' },
  ru: { label: 'Услуга', 1: '01 · AI-агенты', 2: '02 · Автоматизация и API', 3: '03 · AI-системы и платформы', 4: '04 · AI-стратегия и обучение' },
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
<title>${esc(page.title)} | Marina Ravliuk</title>
<meta name="description" content="${esc(page.desc)}">
<link rel="canonical" href="${canonical}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.title)} | Marina Ravliuk">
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
  <a class="wordmark" href="${page.homePath}">MARINA <span>RAVLIUK</span></a>
  <nav class="topnav"><a href="${page.path}/journal">${esc(page.diary)}</a><a href="${page.homePath}#services">${esc(page.work)}</a></nav>
  <nav class="langs" aria-label="Language">${languageLinks}</nav>
</header>
<main class="journal">
  <header class="journal-head">
    <h1>${esc(page.title)}</h1>
    <p class="intro">${esc(page.intro)}</p>
  </header>
  <ul class="cases-list">
${items}
  </ul>
  <h2 class="cases-own">${esc(page.own)}</h2>
  <ul class="cases-list">${novaHtml}</ul>
  <div style="margin-top:clamp(28px,4vw,44px)">${demoHtml}</div>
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
