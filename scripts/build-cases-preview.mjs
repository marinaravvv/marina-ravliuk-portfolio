import { writeFile } from 'node:fs/promises';

const pages = {
  uk: {
    title: 'Кейси', home: 'До послуг', path: '', homePath: '/ua/',
    intro: 'Готую окремі розповіді про проєкти, над якими працювала.',
    support: 'Підтримати авторку',
  },
  en: {
    title: 'Case studies', home: 'Back to services', path: '/en', homePath: '/en/',
    intro: 'I’m putting together case studies about projects I’ve worked on.',
    support: 'Support the author',
  },
  it: {
    title: 'Progetti', home: 'Torna ai servizi', path: '/it', homePath: '/it/',
    intro: 'Sto preparando i racconti dei progetti a cui ho lavorato.',
    support: 'Sostieni l’autrice',
  },
  ru: {
    title: 'Кейсы', home: 'К услугам', path: '/ru', homePath: '/ru/',
    intro: 'Готовлю отдельные рассказы о проектах, над которыми работала.',
    support: 'Поддержать автора',
  },
};

const labels = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const supportUrl = 'https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05';

for (const [lang, page] of Object.entries(pages)) {
  const languageLinks = Object.entries(pages).map(([code, target]) =>
    '<a href="' + target.path + '/cases" hreflang="' + code + '"' +
    (lang === code ? ' aria-current="page"' : '') + '>' + labels[code] + '</a>'
  ).join('');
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
  <link rel="stylesheet" href="/diary.css?v=11">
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
  </main>
  <a class="float-support" href="${supportUrl}" target="_blank" rel="noopener noreferrer">${page.support}</a>
</body>
</html>
`;
  await writeFile('dist' + page.path + '/cases.html', html);
}

