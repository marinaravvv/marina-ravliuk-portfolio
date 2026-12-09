import { writeFile } from 'node:fs/promises';

// "Now learning" page: what Marina is studying right now. Update `updated` and the lists once a month.
const origin = 'https://marinaravliuk.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };

const pages = {
  uk: {
    path: '', homePath: '/ua/', diary: 'Щоденник', work: 'Працювати зі мною',
    title: 'Зараз вчуся',
    desc: '2027 рік навчання Марини Равлюк: технічні основи AI-систем, італійська і повернення до університету в Мілані.',
    intro: '10 років я ростила доньку і будувала бізнес. 2027 я оголошую своїм роком навчання і повернення до себе. Тут видно, що я вчу зараз. Сторінка оновлюється раз на місяць.',
    updated: 'Оновлено 9 грудня 2026',
    whyTitle: 'Навіщо',
    why: 'Я завжди була перекладачкою: спершу між мовами, потім між знаннями й людьми, тепер між бізнесом і AI. Я вже будую AI-агентів для бізнесу. Тепер хочу глибоко розуміти, як вони влаштовані всередині, і навчитися вести команди, які їх створюють.',
    nowTitle: 'Цього сезону',
    now: [
      ['Технічні основи', 'Як працюють API, ключі та вебхуки. Python двічі на тиждень. Правило: не запускаю код, який не можу пояснити.'],
      ['Італійська', 'Тричі на тиждень, з фокусом на роботу.'],
      ['Університет', 'Готуюся повернутися до університету в Мілані. Подробиці розповім, коли подам документи.'],
    ],
    roadTitle: 'Технічний маршрут на рік',
    road: ['Python + Git/GitHub', 'SQL + Supabase', 'LangGraph + MCP', 'Langfuse', 'Azure/Foundry + Copilot Studio'],
    follow: 'Як іде навчання, пишу в щоденнику',
  },
  en: {
    path: '/en', homePath: '/en/', diary: 'Diary', work: 'Work with me',
    title: 'Now learning',
    desc: '2027 is Marina Ravliuk’s year of learning: the technical foundations of AI systems, Italian, and going back to university in Milan.',
    intro: 'For ten years I raised my daughter and built a business. 2027 is my year of learning, and of coming back to myself. This page shows what I am studying right now. It is updated once a month.',
    updated: 'Updated 9 December 2026',
    whyTitle: 'Why',
    why: 'I’ve always been a translator: first between languages, then between knowledge and people, now between business and AI. I already build AI agents for businesses. Now I want to understand how they work inside, and learn to lead the teams that build them.',
    nowTitle: 'This season',
    now: [
      ['Technical foundations', 'How APIs, keys and webhooks work. Python twice a week. My rule: I don’t run code I can’t explain.'],
      ['Italian', 'Three times a week, with a focus on work.'],
      ['University', 'I’m preparing to go back to university in Milan. I’ll share the details once my application is in.'],
    ],
    roadTitle: 'Technical route for the year',
    road: ['Python + Git/GitHub', 'SQL + Supabase', 'LangGraph + MCP', 'Langfuse', 'Azure/Foundry + Copilot Studio'],
    follow: 'I write about how it is going in my diary',
  },
  it: {
    path: '/it', homePath: '/it/', diary: 'Diario', work: 'Lavora con me',
    title: 'Cosa sto studiando',
    desc: 'Il 2027 è l’anno di studio di Marina Ravliuk: le basi tecniche dei sistemi AI, l’italiano e il ritorno all’università a Milano.',
    intro: 'Per dieci anni ho cresciuto mia figlia e costruito un’attività. Il 2027 è il mio anno di studio e di ritorno a me stessa. Qui si vede cosa sto studiando adesso. La pagina si aggiorna una volta al mese.',
    updated: 'Aggiornato il 9 dicembre 2026',
    whyTitle: 'Perché',
    why: 'Sono sempre stata una traduttrice: prima tra le lingue, poi tra il sapere e le persone, oggi tra il business e l’AI. Creo già agenti AI per le aziende. Ora voglio capire a fondo come funzionano dentro e imparare a guidare i team che li costruiscono.',
    nowTitle: 'In questa stagione',
    now: [
      ['Basi tecniche', 'Come funzionano API, chiavi e webhook. Python due volte a settimana. La mia regola: non eseguo codice che non so spiegare.'],
      ['Italiano', 'Tre volte a settimana, con un focus sul lavoro.'],
      ['Università', 'Mi preparo a tornare all’università a Milano. Racconterò i dettagli quando avrò presentato la domanda.'],
    ],
    roadTitle: 'Il percorso tecnico dell’anno',
    road: ['Python + Git/GitHub', 'SQL + Supabase', 'LangGraph + MCP', 'Langfuse', 'Azure/Foundry + Copilot Studio'],
    follow: 'Racconto come va nel mio diario',
  },
  ru: {
    path: '/ru', homePath: '/ru/', diary: 'Дневник', work: 'Работать со мной',
    title: 'Сейчас учусь',
    desc: '2027 год учёбы Марины Равлюк: технические основы AI-систем, итальянский и возвращение в университет в Милане.',
    intro: '10 лет я растила дочь и строила бизнес. 2027 я объявляю своим годом учёбы и возвращения к себе. Здесь видно, что я изучаю сейчас. Страница обновляется раз в месяц.',
    updated: 'Обновлено 9 декабря 2026',
    whyTitle: 'Зачем',
    why: 'Я всегда была переводчицей: сначала между языками, потом между знаниями и людьми, теперь между бизнесом и AI. Я уже создаю AI-агентов для бизнеса. Теперь хочу глубоко понимать, как они устроены внутри, и научиться вести команды, которые их создают.',
    nowTitle: 'В этом сезоне',
    now: [
      ['Технические основы', 'Как работают API, ключи и вебхуки. Python два раза в неделю. Правило: не запускаю код, который не могу объяснить.'],
      ['Итальянский', 'Три раза в неделю, с фокусом на работу.'],
      ['Университет', 'Готовлюсь вернуться в университет в Милане. Подробности расскажу, когда подам документы.'],
    ],
    roadTitle: 'Технический маршрут на год',
    road: ['Python + Git/GitHub', 'SQL + Supabase', 'LangGraph + MCP', 'Langfuse', 'Azure/Foundry + Copilot Studio'],
    follow: 'О том, как идёт учёба, пишу в дневнике',
  },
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
    <p class="now-updated">${esc(page.updated)}</p>
  </header>
  <section class="now-block"><h2>${esc(page.whyTitle)}</h2><p>${esc(page.why)}</p></section>
  <section class="now-block"><h2>${esc(page.nowTitle)}</h2><ul class="now-list">
${items}
  </ul></section>
  <section class="now-block"><h2>${esc(page.roadTitle)}</h2><ol class="now-road">${road}</ol></section>
  <a class="now-follow" href="${page.path}/journal">${esc(page.follow)} →</a>
</main>
</body>
</html>
`;
  await writeFile('dist' + page.path + '/now.html', html);
}
console.log('Now page: 4 languages');
