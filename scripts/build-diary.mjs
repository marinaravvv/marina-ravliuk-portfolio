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
    diary: 'Щоденник', story: 'Моя історія', notes: 'Нотатки', home: 'Головна', work: 'Працювати зі мною',
    prev: 'Попередня частина', next: 'Далі в історії', all: 'Усі тексти щоденника', author: 'Марина Равлюк',
    minutes: 'хв читання', untranslated: 'укр.', start: 'Почати з першої частини',
    title: 'Щоденник Марини Равлюк', kicker: 'Інтелектуальний щоденник',
    intro: 'Своєрідна інженерія власного життя. Не лише технологічних систем, а й самої себе.',
    storyIntro: 'Я давно хотіла познайомитися з вами ближче й поділитися історіями, з яких складається моє життя. Тут є не лише складні повороти, а й мрії, маленькі перемоги, відкриття і речі, яких я навчилася дорогою.',
    notesIntro: 'Тут я записую, як намагаюся зрозуміти й спроєктувати власне життя: що формує наші рішення, як змінюються бажання, чому гроші дають свободу вибору і як технології впливають на майбутнє.',
    support: 'Якщо мої тексти вам близькі, можете пригостити мене кавою.', supportCta: 'Пригостити кавою',
    contact: 'Написати мені', floatSupport: 'Пригостити кавою', pfKicker: 'Листівка', pfLine: 'З Мілана з любов’ю,', pfSign: 'ваша Марина', notesTitle: 'Інженерні нотатки на полях', chapters: 'розділів історії', notesCount: 'нотаток', signoff: 'З Мілана з любов’ю. Ваша Марина',
  },
  en: {
    diary: 'Diary', story: 'My story', notes: 'Notes', home: 'Home', work: 'Work with me',
    prev: 'Previous chapter', next: 'Next in the story', all: 'All diary entries', author: 'Marina Ravliuk',
    minutes: 'min read', untranslated: 'UA', start: 'Start from the first chapter',
    title: 'Marina Ravliuk’s Diary', kicker: 'The Intellectual Diary',
    intro: 'A kind of engineering of my own life. Not only of technological systems, but of myself.',
    storyIntro: 'I’ve wanted to let you get to know me a little better and share the stories that make up my life. There are difficult turns, of course, but also dreams, small wins, discoveries and the things I’ve learned along the way.',
    notesIntro: 'This is where I write about trying to understand and design my own life: what shapes our decisions, how our desires change, why money can mean freedom of choice and how technology is changing the future.',
    support: 'If my writing resonates with you, you can buy me a coffee.', supportCta: 'Buy me a coffee',
    contact: 'Write to me', floatSupport: 'Buy me a coffee', pfKicker: 'A postcard', pfLine: 'From Milan, with love,', pfSign: 'yours, Marina', notesTitle: 'Engineering notes from the margin', chapters: 'chapters', notesCount: 'notes', signoff: 'From Milan, with love. Marina',
  },
  it: {
    diary: 'Diario', story: 'La mia storia', notes: 'Appunti', home: 'Home', work: 'Lavora con me',
    prev: 'Capitolo precedente', next: 'Continua la storia', all: 'Tutti i testi del diario', author: 'Marina Ravliuk',
    minutes: 'min di lettura', untranslated: 'UA', start: 'Inizia dal primo capitolo',
    title: 'Il diario di Marina Ravliuk', kicker: 'Il diario intellettuale',
    intro: 'Una sorta di ingegneria della mia vita. Non solo dei sistemi tecnologici, ma anche di me stessa.',
    storyIntro: 'Da tempo volevo farmi conoscere un po’ meglio e condividere le storie che compongono la mia vita. Ci sono momenti difficili, certo, ma anche sogni, piccole vittorie, scoperte e tutto quello che ho imparato lungo la strada.',
    notesIntro: 'Qui scrivo di come cerco di capire e progettare la mia vita: che cosa guida le nostre decisioni, come cambiano i desideri, perché il denaro può dare libertà di scelta e in che modo la tecnologia cambia il futuro.',
    support: 'Se ti ritrovi in quello che scrivo, puoi offrirmi un caffè.', supportCta: 'Offrimi un caffè',
    contact: 'Scrivimi', floatSupport: 'Offrimi un caffè', pfKicker: 'Una cartolina', pfLine: 'Da Milano, con amore,', pfSign: 'la vostra Marina', notesTitle: 'Note di progetto a margine', chapters: 'capitoli', notesCount: 'appunti', signoff: 'Da Milano, con amore. Marina',
  },
  ru: {
    diary: 'Дневник', story: 'Моя история', notes: 'Заметки', home: 'Главная', work: 'Работать со мной',
    prev: 'Предыдущая часть', next: 'Дальше в истории', all: 'Все записи дневника', author: 'Марина Равлюк',
    minutes: 'мин чтения', untranslated: 'укр.', start: 'Начать с первой части',
    title: 'Дневник Марины Равлюк', kicker: 'Интеллектуальный дневник',
    intro: 'Своего рода инженерия собственной жизни. Не только технологических систем, но и самой себя.',
    storyIntro: 'Мне давно хотелось познакомиться с вами поближе и поделиться историями, из которых складывается моя жизнь. Здесь есть непростые повороты, но также мечты, маленькие победы, открытия и то, чему я научилась в пути.',
    notesIntro: 'Здесь я пишу о том, как пытаюсь понять и выстроить собственную жизнь: что влияет на наши решения, как меняются желания, почему деньги дают свободу выбора и как технологии меняют будущее.',
    support: 'Если вам близко то, о чём я пишу, можете угостить меня кофе.', supportCta: 'Угостить кофе',
    contact: 'Написать мне', floatSupport: 'Угостить кофе', pfKicker: 'Открытка', pfLine: 'Из Милана с любовью,', pfSign: 'ваша Марина', notesTitle: 'Инженерные заметки на полях', chapters: 'глав истории', notesCount: 'заметок', signoff: 'Из Милана с любовью. Ваша Марина',
  },
};


const themes = {
  uk: { roots: 'Коріння', start: 'Перша справа', debt: 'Борги', choice: 'Вибір', health: 'Тіло', voice: 'Голос', team: 'Команда', burnout: 'Втома', move: 'Переїзд', home: 'Дім', letgo: 'Відпустити', next: 'Нове', strategy: 'Стратегія', money: 'Гроші', psychology: 'Психологія', philosophy: 'Філософія' },
  en: { roots: 'Roots', start: 'First venture', debt: 'Debt', choice: 'Choice', health: 'Body', voice: 'Voice', team: 'Team', burnout: 'Burnout', move: 'Moving', home: 'Home', letgo: 'Letting go', next: 'What’s next', strategy: 'Strategy', money: 'Money', psychology: 'Psychology', philosophy: 'Philosophy' },
  it: { roots: 'Radici', start: 'Il primo progetto', debt: 'Debiti', choice: 'Scelta', health: 'Corpo', voice: 'Voce', team: 'Team', burnout: 'Stanchezza', move: 'Trasferimento', home: 'Casa', letgo: 'Lasciare andare', next: 'Il nuovo', strategy: 'Strategia', money: 'Denaro', psychology: 'Psicologia', philosophy: 'Filosofia' },
  ru: { roots: 'Корни', start: 'Первое дело', debt: 'Долги', choice: 'Выбор', health: 'Тело', voice: 'Голос', team: 'Команда', burnout: 'Усталость', move: 'Переезд', home: 'Дом', letgo: 'Отпустить', next: 'Новое', strategy: 'Стратегия', money: 'Деньги', psychology: 'Психология', philosophy: 'Философия' },
};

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
  const words = blocks.reduce((n, b) => n + b.text.split(/\s+/).length, title.split(/\s+/).length);
  return { title, blocks, minutes: Math.max(1, Math.round(words / 200)) };
}

const renderBlock = ({ kind, text }) => kind === 'h2'
  ? '<h2>' + esc(text) + '</h2>'
  : '<p' + (kind === 'p' ? '' : ' class="essay-' + kind + '"') + '>' + esc(text) + '</p>';


function renderBody(blocks, lang) {
  const body = blocks.filter((b) => b.kind !== 'note').map(renderBlock).join('\n    ');
  const notes = blocks.filter((b) => b.kind === 'note');
  if (!notes.length) return body;
  return body + `
    <p class="ornament" aria-hidden="true">✳ ✳ ✳</p>
    <aside class="margin-notes" aria-label="${esc(ui[lang].notesTitle)}">
      <p class="mn-title"><span aria-hidden="true">✎</span> ${esc(ui[lang].notesTitle)}</p>
      <ol>${notes.map((n, i) => `<li><span class="mn-num">${String(i + 1).padStart(2, '0')}</span><span>${esc(n.text)}</span></li>`).join('')}</ol>
    </aside>`;
}

const clip = (v, n = 158) => (v.length <= n ? v : v.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

function head({ lang, title, description, canonical, alternates, type, image = origin + '/assets/images/rav-cover.jpg' }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`).join('\n')}
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<meta name="theme-color" content="#a9c5e2">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Marina Ravliuk">
<meta property="og:locale" content="${ogLocale[lang]}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/Manrope-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/footer.css?v=8">
<link rel="stylesheet" href="/diary.css?v=8">
</head>
<body>`;
}

function topbar(lang, switches) {
  const t = ui[lang];
  return `<header class="topbar">
  <a class="wordmark" href="${homePath[lang]}">MARINA <span>RAVLIUK</span></a>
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
  return `<a class="float-support" href="https://ko-fi.com/marinaravvv" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.6.8.6 1.6 0 2.5M12 3.5c-.6.8.6 1.6 0 2.5"/></svg><span>${esc(t.floatSupport)}</span></a>
<footer class="mini-foot">
  <div class="mf-row">
    <p class="mf-sign"><a class="mf-mark" href="${homePath[lang]}">MARINA <em>Rav</em></a><span>${esc(t.pfLine)} ${esc(t.pfSign)}</span></p>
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
  <a class="support-cta" href="https://ko-fi.com/marinaravvv" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.6.8.6 1.6 0 2.5M12 3.5c-.6.8.6 1.6 0 2.5"/></svg>${esc(ui[lang].supportCta)}</a>
</aside>`;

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
const notes = entries.filter((e) => e.section === 'notes');
const sitemap = [];

for (const lang of langs) {
  await mkdir('dist' + prefix[lang], { recursive: true });
  const t = ui[lang];

  for (const entry of entries) {
    const page = entry.versions[lang];
    if (!page) continue;
    const list = entry.section === 'story' ? story : notes;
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
      : t.notes;
    const html = head({ lang, title: page.title + ' · Marina Ravliuk', description: clip(lead.text), canonical: url(lang, entry.slug), alternates, type: 'article', image: `${origin}/assets/images/diary/${entry.image}-og.jpg` })
      + topbar(lang, languageLinks(lang, entry.available, entry.slug))
      + `
<div class="progress" aria-hidden="true"><span></span></div>
<main class="essay essay--${entry.section}">
  <header class="essay-head">
    <p class="kicker"><a href="${path(lang, 'journal')}">${esc(t.diary)}</a> · ${esc(label)}</p>
    <p class="theme">${esc(themes[lang][entry.theme])}</p>
    <h1>${esc(page.title)}</h1>
    <p class="byline">${esc(t.author)}</p>
  </header>
  <article class="essay-body">
    ${renderBody(page.blocks, lang)}
  </article>
  ${prev || next ? `<nav class="chapters" aria-label="${esc(t.story)}">
    ${prev ? `<a class="chapter-prev" href="${prev.href}"><small>← ${esc(t.prev)} · ${prev.num}</small><em>${esc(prev.theme)}</em><strong>${esc(prev.title)}</strong></a>` : '<span></span>'}
    ${next ? `<a class="chapter-next" href="${next.href}"><small>${next.num} · ${esc(t.next)} →</small><em>${esc(next.theme)}</em><strong>${esc(next.title)}</strong></a>` : '<span></span>'}
  </nav>` : ''}
  ${supportBlock(lang)}
  <p class="back"><a href="${path(lang, 'journal')}">← ${esc(t.all)}</a></p>
</main>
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
    return `<li><a href="${path(l, e.slug)}"><span class="tag">${esc(themes[lang][e.theme])}</span><span class="t">${esc(v.title)}${badge(e)}</span><span class="ch-lead">${esc(clip(lead, 140))}</span><span class="m">→</span></a></li>`;
  };
  const alternates = langs.map((l) => [l, url(l, 'journal')]);
  alternates.push(['x-default', url('en', 'journal')]);
  const journal = head({ lang, title: t.title, description: clip(t.intro + ' ' + t.storyIntro), canonical: url(lang, 'journal'), alternates, type: 'website' })
    + topbar(lang, languageLinks(lang, langs, 'journal'))
    + `
<main class="journal">
  <header class="journal-head">
    <p class="kicker">${esc(t.kicker)}</p>
    <h1>${esc(t.diary)}</h1>
    <p class="intro">${esc(t.intro)}</p>
  </header>
  <details class="shelf" id="story">
    <summary><span class="shelf-title">${esc(t.story)}</span><span class="shelf-count">${story.length} ${esc(t.chapters)}</span><span class="shelf-icon" aria-hidden="true"></span></summary>
    <div class="shelf-body">
      <p class="shelf-intro">${esc(t.storyIntro)}</p>
      <ol class="timeline">${story.map(chapter).join('')}</ol>
    </div>
  </details>
  <details class="shelf" id="notes">
    <summary><span class="shelf-title">${esc(t.notes)}</span><span class="shelf-count">${notes.length} ${esc(t.notesCount)}</span><span class="shelf-icon" aria-hidden="true"></span></summary>
    <div class="shelf-body">
      <p class="shelf-intro">${esc(t.notesIntro)}</p>
      <ul class="cards">${notes.map(card).join('')}</ul>
    </div>
  </details>
<script>if(location.hash){const d=document.querySelector(location.hash);if(d&&d.tagName==='DETAILS')d.open=true}</script>
  ${supportBlock(lang)}
</main>
` + footer(lang);
  await writeFile(`dist${prefix[lang]}/journal.html`, journal);
  sitemap.push(url(lang, 'journal'));
}

const xml = await readFile('dist/sitemap.xml', 'utf8');
await writeFile('dist/sitemap.xml', xml.replace('</urlset>', sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>'));
console.log(`Diary: ${sitemap.length} pages in ${langs.length} languages`);
