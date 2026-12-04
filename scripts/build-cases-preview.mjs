import { writeFile } from 'node:fs/promises';
import { cases } from '../content/cases.mjs';

const origin = 'https://marinaravliuk.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = {
  uk: {
    title: 'Кейси', path: '', homePath: '/ua/', diary: 'Щоденник', work: 'Працювати зі мною',
    intro: 'П’ять проєктів, з якими я працювала й частину яких веду досі. Тут лише те, що реально зроблено й працює, без вигаданих цифр.',
    before: 'Що було', did: 'Що я зробила', after: 'Що змінилося', stack: 'Інструменти', open: 'Відкрити проєкт', cta: 'Маєте схожу задачу? Розкажіть про неї', support: 'Підтримати авторку', desc: 'Кейси Марини Равлюк: AI-агенти, автоматизація, навчальні платформи й цифрові продукти.',
  },
  en: {
    title: 'Case studies', path: '/en', homePath: '/en/', diary: 'Diary', work: 'Work with me',
    intro: 'Five projects I’ve worked on, some of which I still look after. Only what was actually built and runs, with no made-up numbers.',
    before: 'Before', did: 'What I built', after: 'What changed', stack: 'Tools', open: 'Open the project', cta: 'Got a similar problem? Tell me about it', support: 'Support the author', desc: 'Case studies by Marina Ravliuk: AI agents, automation, learning platforms and digital products.',
  },
  it: {
    title: 'Progetti', path: '/it', homePath: '/it/', diary: 'Diario', work: 'Lavora con me',
    intro: 'Cinque progetti a cui ho lavorato, alcuni dei quali seguo ancora. Solo ciò che è stato davvero realizzato e funziona, senza numeri inventati.',
    before: 'Prima', did: 'Cosa ho realizzato', after: 'Cosa è cambiato', stack: 'Strumenti', open: 'Apri il progetto', cta: 'Hai un problema simile? Raccontamelo', support: 'Sostieni l’autrice', desc: 'Progetti di Marina Ravliuk: agenti AI, automazione, piattaforme didattiche e prodotti digitali.',
  },
  ru: {
    title: 'Кейсы', path: '/ru', homePath: '/ru/', diary: 'Дневник', work: 'Работать со мной',
    intro: 'Пять проектов, с которыми я работала, а часть веду до сих пор. Здесь только то, что реально сделано и работает, без выдуманных цифр.',
    before: 'Что было', did: 'Что я сделала', after: 'Что изменилось', stack: 'Инструменты', open: 'Открыть проект', cta: 'Похожая задача? Расскажите о ней', support: 'Поддержать автора', desc: 'Кейсы Марины Равлюк: AI-агенты, автоматизация, учебные платформы и цифровые продукты.',
  },
};
const links = { 'pleasure-map': 'https://pleasuremap.pages.dev/online' };
const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const supportUrl = 'https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05';

const css = `
.cases-list{display:grid;gap:clamp(28px,4vw,44px);margin:0;padding:0;list-style:none}
.case{background:var(--milk);border:1px solid var(--line);padding:clamp(22px,4vw,44px)}
.case .kicker{display:block;font:500 12px/1.4 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--blue-ink)}
.case h2{margin:10px 0 6px;font:800 clamp(24px,3.2vw,36px)/1.1 var(--display);letter-spacing:-.03em;color:var(--chocolate)}
.case .client{margin:0 0 22px;font:italic 400 18px/1.45 var(--serif);color:var(--brown)}
.case h3{margin:22px 0 8px;font:800 13px/1 var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--caramel)}
.case p,.case li{font:400 17px/1.6 var(--sans);color:var(--chocolate)}
.case p{margin:0}
.case ul{margin:0;padding-left:1.1em}
.case li{margin:4px 0}
.case-foot{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;margin-top:26px;padding-top:18px;border-top:1px solid var(--line)}
.case-foot small{font:500 13px/1.4 var(--sans);color:var(--brown)}
.case-foot a{font:500 15px/1 var(--sans);color:var(--chocolate);text-decoration:underline;text-underline-offset:4px}
.cases-cta{display:inline-block;margin-top:clamp(36px,5vw,56px);padding:16px 22px;background:var(--chocolate);color:var(--milk);font:500 16px/1.2 var(--sans);text-decoration:none}
.cases-cta:hover{background:var(--brown)}
`;

for (const [lang, page] of Object.entries(pages)) {
  const languageLinks = Object.entries(pages).map(([code, target]) =>
    `<a href="${target.path}/cases" hreflang="${code}" lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${labels[code]}</a>`).join('');
  const alternates = Object.entries(pages).map(([code, target]) =>
    `<link rel="alternate" hreflang="${code === 'uk' ? 'uk' : code}" href="${origin}${target.path}/cases">`).join('\n');
  const items = cases.map((c) => {
    const t = c[lang];
    const link = c.link || links[c.id];
    return `<li class="case" id="${c.id}">
  <span class="kicker">${esc(t.kicker)}</span>
  <h2>${esc(t.title)}</h2>
  <p class="client">${esc(t.client)}</p>
  <h3>${esc(page.before)}</h3>
  <p>${esc(t.before)}</p>
  <h3>${esc(page.did)}</h3>
  <ul>${t.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
  <h3>${esc(page.after)}</h3>
  <p>${esc(t.after)}</p>
  <div class="case-foot"><small>${esc(page.stack)}: ${esc(c.stack)}</small>${link ? `<a href="${link}" target="_blank" rel="noopener">${esc(page.open)} ↗</a>` : ''}</div>
</li>`;
  }).join('\n');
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
<link rel="stylesheet" href="/diary.css?v=17">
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
  <a class="cases-cta" href="${page.homePath}#project-form">${esc(page.cta)} →</a>
</main>
<a class="float-support" href="${supportUrl}" target="_blank" rel="noopener noreferrer"><span>${esc(page.support)}</span></a>
</body>
</html>
`;
  await writeFile('dist' + page.path + '/cases.html', html);
}
console.log('Cases page: 4 languages, ' + cases.length + ' cases');
