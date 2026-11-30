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
    title: 'Щоденник Марини Равлюк', kicker: 'The Intellectual Diary',
    intro: 'Своєрідна інженерія власного життя. Не лише технологічних систем, а й самої себе.',
    storyIntro: 'Я давно хотіла познайомитися з вами ближче й поділитися історіями, з яких складається моє життя. Тут є не лише складні повороти, а й мрії, маленькі перемоги, відкриття і речі, яких я навчилася дорогою.',
    notesIntro: 'Тут я записую, як намагаюся зрозуміти й спроєктувати власне життя: що формує наші рішення, як змінюються бажання, чому гроші дають свободу вибору і як технології впливають на майбутнє.',
    support: 'Якщо мої тексти вам близькі, ви можете підтримати їх разовими чайовими.', supportCta: 'Підтримати на Ko-fi',
    contact: 'Написати мені',
  },
  en: {
    diary: 'Diary', story: 'My story', notes: 'Notes', home: 'Home', work: 'Work with me',
    prev: 'Previous chapter', next: 'Next in the story', all: 'All diary entries', author: 'Marina Ravliuk',
    minutes: 'min read', untranslated: 'UA', start: 'Start from the first chapter',
    title: 'Marina Ravliuk’s Diary', kicker: 'The Intellectual Diary',
    intro: 'A kind of engineering of my own life. Not only of technological systems, but of myself.',
    storyIntro: 'I’ve wanted to let you get to know me a little better and share the stories that make up my life. There are difficult turns, of course, but also dreams, small wins, discoveries and the things I’ve learned along the way.',
    notesIntro: 'This is where I write about trying to understand and design my own life: what shapes our decisions, how our desires change, why money can mean freedom of choice and how technology is changing the future.',
    support: 'If my writing resonates with you, you can support it with a one-time tip.', supportCta: 'Support me on Ko-fi',
    contact: 'Write to me',
  },
  it: {
    diary: 'Diario', story: 'La mia storia', notes: 'Appunti', home: 'Home', work: 'Lavora con me',
    prev: 'Capitolo precedente', next: 'Continua la storia', all: 'Tutti i testi del diario', author: 'Marina Ravliuk',
    minutes: 'min di lettura', untranslated: 'UA', start: 'Inizia dal primo capitolo',
    title: 'Il diario di Marina Ravliuk', kicker: 'The Intellectual Diary',
    intro: 'Una sorta di ingegneria della mia vita. Non solo dei sistemi tecnologici, ma anche di me stessa.',
    storyIntro: 'Da tempo volevo farmi conoscere un po’ meglio e condividere le storie che compongono la mia vita. Ci sono momenti difficili, certo, ma anche sogni, piccole vittorie, scoperte e tutto quello che ho imparato lungo la strada.',
    notesIntro: 'Qui scrivo di come cerco di capire e progettare la mia vita: che cosa guida le nostre decisioni, come cambiano i desideri, perché il denaro può dare libertà di scelta e in che modo la tecnologia cambia il futuro.',
    support: 'Se ti ritrovi in quello che scrivo, puoi sostenere il mio lavoro con una mancia.', supportCta: 'Sostienimi su Ko-fi',
    contact: 'Scrivimi',
  },
  ru: {
    diary: 'Дневник', story: 'Моя история', notes: 'Заметки', home: 'Главная', work: 'Работать со мной',
    prev: 'Предыдущая часть', next: 'Дальше в истории', all: 'Все записи дневника', author: 'Марина Равлюк',
    minutes: 'мин чтения', untranslated: 'укр.', start: 'Начать с первой части',
    title: 'Дневник Марины Равлюк', kicker: 'The Intellectual Diary',
    intro: 'Своего рода инженерия собственной жизни. Не только технологических систем, но и самой себя.',
    storyIntro: 'Мне давно хотелось познакомиться с вами поближе и поделиться историями, из которых складывается моя жизнь. Здесь есть непростые повороты, но также мечты, маленькие победы, открытия и то, чему я научилась в пути.',
    notesIntro: 'Здесь я пишу о том, как пытаюсь понять и выстроить собственную жизнь: что влияет на наши решения, как меняются желания, почему деньги дают свободу выбора и как технологии меняют будущее.',
    support: 'Если вам близко то, о чём я пишу, можно поддержать мои тексты разовыми чаевыми.', supportCta: 'Поддержать на Ko-fi',
    contact: 'Написать мне',
  },
};

const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const exists = (p) => access(p).then(() => true, () => false);
const url = (lang, slug) => origin + prefix[lang] + '/' + slug;
const path = (lang, slug) => prefix[lang] + '/' + slug;

function parse(md) {
  const lines = md.split(/\r?\n\s*\r?\n/).map((l) => l.trim()).filter(Boolean);
  const title = lines.shift().replace(/^#\s+/, '');
  const kinds = [['## ', 'h2'], ['^ ', 'lead'], ['> ', 'quote'], ['! ', 'strong'], ['~ ', 'aside']];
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

const clip = (v, n = 158) => (v.length <= n ? v : v.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

function head({ lang, title, description, canonical, alternates, type }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`).join('\n')}
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2">
<meta name="theme-color" content="#a9c5e2">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Marina Ravliuk">
<meta property="og:locale" content="${ogLocale[lang]}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${origin}/assets/images/rav-cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/Manrope-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/diary.css?v=1">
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

function footer(lang) {
  const t = ui[lang];
  return `<footer class="sitefoot">
  <a class="wordmark" href="${homePath[lang]}">MARINA <span>RAV</span></a>
  <nav aria-label="Links">
    <a href="${path(lang, 'journal')}">${esc(t.diary)}</a>
    <a href="${homePath[lang]}#services">${esc(t.work)}</a>
    <a href="https://www.instagram.com/marinaravvv/" rel="noopener">Instagram</a>
    <a href="https://www.threads.com/@marinaravvv" rel="noopener">Threads</a>
    <a href="https://www.linkedin.com/in/marina-rav-609504b9/" rel="noopener">LinkedIn</a>
    <a href="mailto:info@marinaravliuk.com">${esc(t.contact)}</a>
  </nav>
  <p>© ${new Date().getFullYear()} Marina Ravliuk · Milano</p>
</footer>
</body>
</html>
`;
}

const supportBlock = (lang) => `<aside class="support">
  <p>${esc(ui[lang].support)}</p>
  <a class="support-cta" href="https://ko-fi.com/marinaravvv" rel="noopener">${esc(ui[lang].supportCta)} <span aria-hidden="true">↗</span></a>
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
      return { href: path(l, e.slug), title: e.versions[l].title };
    };
    const prev = entry.section === 'story' ? near(position - 1) : null;
    const next = entry.section === 'story' ? near(position + 1) : null;
    const lead = page.blocks.find((b) => b.kind === 'lead') ?? page.blocks[0];
    const alternates = entry.available.map((l) => [l, url(l, entry.slug)]);
    alternates.push(['x-default', url(entry.available.includes('en') ? 'en' : 'uk', entry.slug)]);
    const label = entry.section === 'story'
      ? `${t.story} · ${String(position + 1).padStart(2, '0')} / ${String(story.length).padStart(2, '0')}`
      : t.notes;
    const html = head({ lang, title: page.title + ' · Marina Ravliuk', description: clip(lead.text), canonical: url(lang, entry.slug), alternates, type: 'article' })
      + topbar(lang, languageLinks(lang, entry.available, entry.slug))
      + `
<main class="essay">
  <header class="essay-head">
    <p class="kicker"><a href="${path(lang, 'journal')}">${esc(t.diary)}</a> · ${esc(label)}</p>
    <h1>${esc(page.title)}</h1>
    <p class="byline">${esc(t.author)} · ${page.minutes} ${esc(t.minutes)}</p>
  </header>
  <article class="essay-body">
    ${page.blocks.map(renderBlock).join('\n    ')}
  </article>
  ${prev || next ? `<nav class="chapters" aria-label="${esc(t.story)}">
    ${prev ? `<a class="chapter-prev" href="${prev.href}"><small>← ${esc(t.prev)}</small><strong>${esc(prev.title)}</strong></a>` : '<span></span>'}
    ${next ? `<a class="chapter-next" href="${next.href}"><small>${esc(t.next)} →</small><strong>${esc(next.title)}</strong></a>` : '<span></span>'}
  </nav>` : ''}
  ${supportBlock(lang)}
  <p class="back"><a href="${path(lang, 'journal')}">← ${esc(t.all)}</a></p>
</main>
` + footer(lang);
    await writeFile(`dist${prefix[lang]}/${entry.slug}.html`, html);
    sitemap.push(url(lang, entry.slug));
  }

  const item = (e, i) => {
    const l = e.versions[lang] ? lang : 'uk';
    const badge = l === lang ? '' : ` <span class="badge" lang="uk">${esc(t.untranslated)}</span>`;
    const num = i === undefined ? '' : `<span class="num">${String(i + 1).padStart(2, '0')}</span>`;
    return `<li><a href="${path(l, e.slug)}">${num}<span class="t">${esc(e.versions[l].title)}${badge}</span><span class="m">${e.versions[l].minutes} ${esc(t.minutes)}</span></a></li>`;
  };
  const alternates = langs.map((l) => [l, url(l, 'journal')]);
  alternates.push(['x-default', url('en', 'journal')]);
  const journal = head({ lang, title: t.title, description: clip(t.intro + ' ' + t.storyIntro), canonical: url(lang, 'journal'), alternates, type: 'website' })
    + topbar(lang, languageLinks(lang, langs, 'journal'))
    + `
<main class="journal">
  <section class="journal-hero">
    <div>
      <p class="kicker">${esc(t.kicker)}</p>
      <h1>${esc(t.diary)}</h1>
      <p class="intro">${esc(t.intro)}</p>
    </div>
    <img src="/assets/images/rav-collage.jpg" alt="Marina Ravliuk" width="600" height="745">
  </section>
  <section class="journal-section" id="story">
    <div class="section-head"><h2>${esc(t.story)}</h2><p>${esc(t.storyIntro)}</p>
      <a class="start" href="${path(story[0].versions[lang] ? lang : 'uk', story[0].slug)}">${esc(t.start)} <span aria-hidden="true">→</span></a></div>
    <ol class="entries">${story.map((e, i) => item(e, i)).join('')}</ol>
  </section>
  <section class="journal-section" id="notes">
    <div class="section-head"><h2>${esc(t.notes)}</h2><p>${esc(t.notesIntro)}</p></div>
    <ul class="entries">${notes.map((e) => item(e)).join('')}</ul>
  </section>
  ${supportBlock(lang)}
</main>
` + footer(lang);
  await writeFile(`dist${prefix[lang]}/journal.html`, journal);
  sitemap.push(url(lang, 'journal'));
}

const xml = await readFile('dist/sitemap.xml', 'utf8');
await writeFile('dist/sitemap.xml', xml.replace('</urlset>', sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>'));
console.log(`Diary: ${sitemap.length} pages in ${langs.length} languages`);
