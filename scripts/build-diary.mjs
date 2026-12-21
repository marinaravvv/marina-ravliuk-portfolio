// Builds static diary pages for every language from content/diary/<slug>/<lang>.md.
// Ukrainian lives at the site root (/journal, /<slug>); other languages under /en, /it, /ru.
// Markup in .md files: "# " title, "^ " lead, "> " quote, "! " strong line, "~ " aside, "## " subheading.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { renderFooter } from './shared-footer.mjs';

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
    support: 'Якщо мої тексти тобі близькі, можеш мене підтримати.', supportCta: 'Підтримати авторку',
    contact: 'Написати мені', floatSupport: 'Підтримати авторку', pfKicker: 'Листівка', pfLine: 'з Мілана з любов’ю,', pfSign: 'ваша Марина', notesTitle: 'Колонка', chapters: 'розділів історії', notesCount: 'нотаток', signoff: 'З Мілана з любов’ю. Ваша Марина',
  },
  en: {
    diary: 'Diary', story: 'My story', notes: 'Column', home: 'Home', work: 'Work with me',
    prev: 'Previous chapter', next: 'Next in the story', all: 'All diary entries', author: 'Marina Ravliuk',
    untranslated: 'UA', start: 'Start from the first chapter',
    title: 'Marina Ravliuk’s Diary', kicker: "Marina Ravliuk",
    support: 'If my writing resonates with you, you can support it.', supportCta: 'Support the author',
    contact: 'Write to me', floatSupport: 'Support the author', pfKicker: 'A postcard', pfLine: 'from Milan, with love,', pfSign: 'yours, Marina', notesTitle: "Column", chapters: 'chapters', notesCount: 'notes', signoff: 'From Milan, with love. Marina',
  },
  it: {
    diary: 'Diario', story: 'La mia storia', notes: 'Rubrica', home: 'Home', work: 'Lavora con me',
    prev: 'Capitolo precedente', next: 'Continua la storia', all: 'Tutti i testi del diario', author: 'Marina Ravliuk',
    untranslated: 'UA', start: 'Inizia dal primo capitolo',
    title: 'Il diario di Marina Ravliuk', kicker: "Marina Ravliuk",
    support: 'Se ti ritrovi in quello che scrivo, puoi sostenermi.', supportCta: 'Sostieni l’autrice',
    contact: 'Scrivimi', floatSupport: 'Sostieni l’autrice', pfKicker: 'Una cartolina', pfLine: 'da Milano, con amore,', pfSign: 'la vostra Marina', notesTitle: "Rubrica", chapters: 'capitoli', notesCount: 'appunti', signoff: 'Da Milano, con amore. Marina',
  },
  ru: {
    diary: 'Дневник', story: 'Моя история', notes: 'Колонка', home: 'Главная', work: 'Работать со мной',
    prev: 'Предыдущая часть', next: 'Дальше в истории', all: 'Все записи дневника', author: 'Марина Равлюк',
    untranslated: 'укр.', start: 'Начать с первой части',
    title: 'Дневник Марины Равлюк', kicker: "Марина Равлюк",
    support: 'Если тебе близко то, о чём я пишу, можешь меня поддержать.', supportCta: 'Поддержать автора',
    contact: 'Написать мне', floatSupport: 'Поддержать автора', pfKicker: 'Открытка', pfLine: 'из Милана с любовью,', pfSign: 'ваша Марина', notesTitle: "Колонка", chapters: 'глав истории', notesCount: 'заметок', signoff: 'Из Милана с любовью. Ваша Марина',
  },
};

const diaryCopy = {
  "uk": {
    "diary": "Щоденник",
    "title": "Mari in Milan · Щоденник",
    "intro": "Я Марина. Живу в Мілані, багато вчуся, цікавлюся людьми, бізнесом і технологіями. Тут пишу про те, що зі мною відбувалося, і про те, над чим думаю зараз. З цікавістю, іноді з гумором і без готових відповідей на все.",
    "storyIntro": "Від Сокирян до Мілана: про викладання, свою справу, людей, переїзд і життя, яке не завжди йде за планом.",
    "storyTitle": "Моя історія · Mari in Milan",
    "storyText": "Це історія про дівчинку із Сокирян, яка не знала, ким хоче стати, але дуже хотіла щось створювати. І про мене сьогодні. Між цими двома версіями Марини було чимало цікавого.",
    "all": "Розділи",
    "archived": "Цей текст більше не доступний.",
    "learning": "Що я вивчаю зараз",
    "work": "Робота зі мною",
    "startHere": "З чого почати",
    "labels": [
      "Моя історія",
      "Життя в Італії",
      "Колонка"
    ],
    "read": "Читати щоденник",
    "cols": "Колонки",
    "featured": "Вибрана колонка",
    "earlier": "Інші колонки",
    "management": "Люди",
    "strategy": "Плани",
    "money": "Гроші й час"
  },
  "en": {
    "diary": "Journal",
    "title": "Mari in Milan · Journal",
    "intro": "I'm Marina. I live in Milan, study a lot and am curious about people, business and technology. Here I write about things that have happened to me and the questions I'm thinking about now. With curiosity, sometimes with humour, and without claiming to have all the answers.",
    "storyIntro": "From Sokyriany to Milan: teaching, my own business, people, moving countries and a life that doesn't always go to plan.",
    "storyTitle": "My story · Mari in Milan",
    "storyText": "This is the story of a girl from Sokyriany who didn't know what she wanted to become but was eager to create something. And the story of me today. Quite a lot happened between those two versions of Marina.",
    "all": "Chapters",
    "archived": "This piece is no longer available.",
    "learning": "What I'm learning now",
    "work": "Work with me",
    "startHere": "Start here",
    "labels": [
      "My story",
      "Life in Italy",
      "Column"
    ],
    "read": "Read the journal",
    "cols": "Columns",
    "featured": "Featured column",
    "earlier": "More columns",
    "management": "People",
    "strategy": "Plans",
    "money": "Money & time"
  },
  "it": {
    "diary": "Diario",
    "title": "Mari in Milan · Diario",
    "intro": "Sono Marina. Vivo a Milano, studio molto e sono curiosa di capire le persone, il business e la tecnologia. Qui scrivo di quello che mi è successo e delle domande che mi pongo oggi. Con curiosità, a volte con ironia e senza pretendere di avere tutte le risposte.",
    "storyIntro": "Da Sokyriany a Milano: l'insegnamento, la mia attività, le persone, il trasferimento e una vita che non va sempre secondo i piani.",
    "storyTitle": "La mia storia · Mari in Milan",
    "storyText": "Questa è la storia di una bambina di Sokyriany che non sapeva cosa volesse diventare, ma desiderava creare qualcosa. Ed è la storia di chi sono oggi. Tra queste due versioni di Marina è successo parecchio.",
    "all": "Capitoli",
    "archived": "Questo testo non è più disponibile.",
    "learning": "Cosa sto studiando",
    "work": "Lavora con me",
    "startHere": "Da dove iniziare",
    "labels": [
      "La mia storia",
      "Vita in Italia",
      "Rubrica"
    ],
    "read": "Leggi il diario",
    "cols": "Rubriche",
    "featured": "Articolo in evidenza",
    "earlier": "Altri articoli",
    "management": "Persone",
    "strategy": "Progetti e piani",
    "money": "Soldi e tempo"
  },
  "ru": {
    "diary": "Дневник",
    "title": "Mari in Milan · Дневник",
    "intro": "Я Марина. Живу в Милане, много учусь, интересуюсь людьми, бизнесом и технологиями. Здесь пишу о том, что со мной происходило, и о том, над чем думаю сейчас. С любопытством, иногда с юмором и без готовых ответов на всё.",
    "storyIntro": "От Сокирян до Милана: преподавание, своё дело, люди, переезд и жизнь, которая не всегда идёт по плану.",
    "storyTitle": "Моя история · Mari in Milan",
    "storyText": "Это история о девочке из Сокирян, которая не знала, кем хочет стать, но очень хотела что-то создавать. И обо мне сегодняшней. Между этими двумя версиями Марины произошло немало интересного.",
    "all": "Главы",
    "archived": "Этот текст больше недоступен.",
    "learning": "Что я изучаю сейчас",
    "work": "Работа со мной",
    "startHere": "С чего начать",
    "labels": [
      "Моя история",
      "Жизнь в Италии",
      "Колонка"
    ],
    "read": "Читать дневник",
    "cols": "Колонки",
    "featured": "Избранная колонка",
    "earlier": "Другие колонки",
    "management": "Люди",
    "strategy": "Планы",
    "money": "Деньги и время"
  }
};
for (const lang of langs) {
  const {diary,title,intro,storyIntro,storyTitle,storyText,all,archived,learning,work} = diaryCopy[lang];
  Object.assign(ui[lang], {diary,title,intro,storyIntro,storyTitle,storyText,all,archived,learning,work});
}

const column = {
  uk: { name: 'Колонка', featured: 'Нова колонка', latest: 'Остання колонка', weekly: 'Новий текст щочетверга', read: 'Читати', archive: 'Усі колонки', earlier: 'Інші тексти', follow: 'Не пропустити новий текст', followText: 'Я планую писати щотижня. Стежте за новими текстами у Threads або у своїй RSS-стрічці.', share: 'Поділитися текстом', copy: 'Копіювати посилання', copied: 'Посилання скопійовано', related: 'Читати далі' },
  en: { name: 'Column', featured: 'New column', latest: 'Latest column', weekly: 'A new piece every Thursday', read: 'Read', archive: 'All columns', earlier: 'More columns', follow: 'Keep up with new writing', followText: 'I plan to write every week. Follow new pieces on Threads or in your RSS reader.', share: 'Share this piece', copy: 'Copy link', copied: 'Link copied', related: 'Read next' },
  it: { name: 'Rubrica', featured: 'Nuovo testo', latest: 'Ultimo testo', weekly: 'Un nuovo testo ogni giovedì', read: 'Leggi', archive: 'Tutti i testi della rubrica', earlier: 'Altri testi', follow: 'Non perdere i prossimi testi', followText: 'Ho intenzione di scrivere ogni settimana. Puoi seguire i nuovi testi su Threads o tramite RSS.', share: 'Condividi il testo', copy: 'Copia il link', copied: 'Link copiato', related: 'Continua a leggere' },
  ru: { name: 'Колонка', featured: 'Новая колонка', latest: 'Последняя колонка', weekly: 'Новый текст каждый четверг', read: 'Читать', archive: 'Все колонки', earlier: 'Другие тексты', follow: 'Не пропустить новый текст', followText: 'Я планирую писать каждую неделю. Следите за новыми текстами в Threads или через RSS.', share: 'Поделиться текстом', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована', related: 'Читать дальше' },
};
const metricsNotice = { uk: 'Для статистики читання рахую відкриття тексту, глибину прокручування та натискання кнопок без ідентифікаторів читачів чи cookies. Налаштування приватності браузера враховуються.', en: 'For reading statistics, I count article opens, scroll depth and button clicks without reader identifiers or cookies. Browser privacy signals are respected.', it: 'Per le statistiche di lettura conto le aperture dei testi, lo scorrimento e i clic sui pulsanti, senza identificativi dei lettori né cookie. Rispetto le impostazioni di privacy del browser.', ru: 'Для статистики чтения подсчитываю открытия текста, глубину прокрутки и нажатия кнопок без идентификаторов читателей и cookies. Настройки приватности браузера учитываются.' };
const newsletter = {
  uk: { title:'Нова колонка тобі на пошту', intro:'Залиш email, і раз на тиждень я надсилатиму посилання на новий текст.', email:'Ваша електронна адреса', consent:'Хочу отримувати нові тексти Марини Равлюк на email.', button:'Підписатися', sent:'Перевірте пошту, щоб підтвердити підписку, якщо ви ще не підписані.', error:'Не вдалося підписатися. Спробуйте трохи пізніше.', preview:'Це чернетка форми. Лист не надіслано.', privacy:'Про підписку й приватність', details:'Зберігаю email, мову і дату згоди для надсилання колонки через Resend. Непідтверджені адреси не використовуються для розсилки. Відписатися можна в кожному листі. З питань доступу або видалення даних пишіть на info@marinaravliuk.com.', threads:'Також можна стежити у Threads' },
  en: { title:'The new column in your inbox', intro:'Leave your email and I’ll send you a link to my new writing once a week.', email:'Your email address', consent:'I’d like to receive Marina Ravliuk’s new writing by email.', button:'Subscribe', sent:'If you’re not already subscribed, check your inbox to confirm.', error:'I couldn’t complete your subscription. Please try again later.', preview:'This is a preview. No email was sent.', privacy:'Subscription and privacy', details:'I store your email, language and consent date to deliver the column through Resend. Unconfirmed addresses are not used for newsletters. You can unsubscribe in every email. For access or deletion requests, contact info@marinaravliuk.com.', threads:'You can also follow on Threads' },
  it: { title:'I nuovi articoli nella tua posta', intro:'Lasciami la tua email: una volta a settimana ti manderò il link al mio nuovo testo.', email:'Il tuo indirizzo email', consent:'Desidero ricevere via email i nuovi articoli di Marina Ravliuk.', button:'Iscriviti', sent:'Se non sei già iscritta o iscritto, controlla la posta per confermare.', error:'Non è stato possibile completare l’iscrizione. Riprova più tardi.', preview:'Questa è un’anteprima. Nessuna email è stata inviata.', privacy:'Iscrizione e privacy', details:'Conservo il tuo indirizzo email, la lingua e la data del consenso per inviare la rubrica tramite Resend. Gli indirizzi non confermati non vengono usati per la newsletter. Puoi disiscriverti da ogni email. Per accedere ai tuoi dati o chiederne la cancellazione: info@marinaravliuk.com.', threads:'Puoi seguirmi anche su Threads' },
  ru: { title:'Новая колонка тебе на почту', intro:'Оставь email, и раз в неделю я буду присылать ссылку на новый текст.', email:'Ваш email', consent:'Хочу получать новые тексты Марины Равлюк по электронной почте.', button:'Подписаться', sent:'Если вы ещё не подписаны, проверьте почту и подтвердите подписку.', error:'Не удалось оформить подписку. Попробуйте чуть позже.', preview:'Это предварительная версия. Письмо не отправлено.', privacy:'О подписке и приватности', details:'Я храню email, язык и дату согласия, чтобы отправлять колонку через Resend. Неподтверждённые адреса не используются для рассылки. Отписаться можно в каждом письме. По вопросам доступа или удаления данных: info@marinaravliuk.com.', threads:'Также можно следить в Threads' },
};

const themes = {
  uk: { roots: 'Коріння', path: 'Шлях', start: 'Перша справа', debt: 'Борги', choice: 'Вибір', health: 'Тіло', voice: 'Голос', team: 'Команда', burnout: 'Втома', move: 'Переїзд', home: 'Дім', letgo: 'Відпустити', next: 'Нове', strategy: 'Стратегія', money: 'Гроші', psychology: 'Психологія', philosophy: 'Філософія' },
  en: { roots: 'Roots', path: 'The road', start: 'First venture', debt: 'Debt', choice: 'Choice', health: 'Body', voice: 'Voice', team: 'Team', burnout: 'Burnout', move: 'Moving', home: 'Home', letgo: 'Letting go', next: 'What’s next', strategy: 'Strategy', money: 'Money', psychology: 'Psychology', philosophy: 'Philosophy' },
  it: { roots: 'Radici', path: 'La strada', start: 'Il primo progetto', debt: 'Debiti', choice: 'Scelta', health: 'Corpo', voice: 'Voce', team: 'Team', burnout: 'Stanchezza', move: 'Trasferimento', home: 'Casa', letgo: 'Lasciare andare', next: 'Il nuovo', strategy: 'Strategia', money: 'Denaro', psychology: 'Psicologia', philosophy: 'Filosofia' },
  ru: { roots: 'Корни', path: 'Путь', start: 'Первое дело', debt: 'Долги', choice: 'Выбор', health: 'Тело', voice: 'Голос', team: 'Команда', burnout: 'Усталость', move: 'Переезд', home: 'Дом', letgo: 'Отпустить', next: 'Новое', strategy: 'Стратегия', money: 'Деньги', psychology: 'Психология', philosophy: 'Философия' },
};

for (const lang of langs) {
  const p = diaryCopy[lang];
  Object.assign(themes[lang], {management:p.management,strategy:p.strategy,money:p.money});
  Object.assign(column[lang], {name:p.cols,featured:p.featured,earlier:p.earlier,weekly:''});
}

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
<link rel="stylesheet" href="/footer.css?v=14">
<link rel="stylesheet" href="/diary.css?v=19">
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

function footer(lang,options) { return renderFooter(lang,options)+'\n</body>\n</html>\n'; }

const supportBlock = (lang) => '' && `<aside class="support">
  <p>${esc(ui[lang].support)}</p>
  <a class="support-cta" href="https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05" rel="noopener">${esc(ui[lang].supportCta)}</a>
</aside>`;

const formatDate = (lang, published) => new Intl.DateTimeFormat({ uk: 'uk-UA', en: 'en-GB', it: 'it-IT', ru: 'ru-RU' }[lang], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(published + 'T00:00:00Z'));
const dateMarkup = (lang, entry) => entry.published ? `<time datetime="${esc(entry.published)}">${esc(formatDate(lang, entry.published))}</time>` : '';

// Diary review (21.12): "Letters from Milan", postcard newsletter, no support button
for (const [l, v] of Object.entries({"uk": {"name": "Листи з Мілана", "featured": "Вибраний лист", "latest": "Свіжий лист", "earlier": "Інші листи", "archive": "Усі листи"}, "en": {"name": "Letters from Milan", "featured": "Featured letter", "latest": "Latest letter", "earlier": "More letters", "archive": "All letters"}, "it": {"name": "Lettere da Milano", "featured": "Lettera in evidenza", "latest": "Ultima lettera", "earlier": "Altre lettere", "archive": "Tutte le lettere"}, "ru": {"name": "Письма из Милана", "featured": "Избранное письмо", "latest": "Свежее письмо", "earlier": "Другие письма", "archive": "Все письма"}})) Object.assign(column[l], v);
for (const [l, v] of Object.entries({"uk": {"notes": "Листи з Мілана", "notesTitle": "Листи з Мілана", "storyIntro": "Дівчинка із Сокирян, яка не знала, ким хоче стати, але дуже хотіла щось створювати. І жінка з двома валізами в місті, якого не було в планах. Тут усе, що сталося між ними."}, "en": {"notes": "Letters from Milan", "notesTitle": "Letters from Milan", "storyIntro": "A girl from Sokyriany who didn’t know what she wanted to become but badly wanted to create something. And a woman with two suitcases in a city that wasn’t in the plan. This is everything that happened in between."}, "it": {"notes": "Lettere da Milano", "notesTitle": "Lettere da Milano", "storyIntro": "Una bambina di Sokyriany che non sapeva cosa voleva diventare, ma aveva una gran voglia di creare qualcosa. E una donna con due valigie in una città che non era nei piani. Qui c’è tutto quello che è successo in mezzo."}, "ru": {"notes": "Письма из Милана", "notesTitle": "Письма из Милана", "storyIntro": "Девочка из Сокирян, которая не знала, кем хочет стать, но очень хотела что-то создавать. И женщина с двумя чемоданами в городе, которого не было в планах. Здесь всё, что случилось между ними."}})) Object.assign(ui[l], v);
for (const [l, v] of Object.entries({"uk": {"stamp": "MILANO · GIOVEDÌ", "next": "Наступний лист", "title": "Лист з Мілана щочетверга", "intro": "Один лист на тиждень: новий текст, без спаму й без продажів.", "consent": "Так, надсилай мені листи.", "button": "Хочу листи"}, "en": {"stamp": "MILANO · GIOVEDÌ", "next": "Next letter", "title": "A letter from Milan every Thursday", "intro": "One email a week: a new piece, no spam and no selling.", "consent": "Yes, send me the letters.", "button": "I want the letters"}, "it": {"stamp": "MILANO · GIOVEDÌ", "next": "Prossima lettera", "title": "Una lettera da Milano ogni giovedì", "intro": "Una email a settimana: un nuovo testo, niente spam e niente vendite.", "consent": "Sì, mandami le lettere.", "button": "Voglio le lettere"}, "ru": {"stamp": "MILANO · GIOVEDÌ", "next": "Следующее письмо", "title": "Письмо из Милана каждый четверг", "intro": "Одно письмо в неделю: новый текст, без спама и без продаж.", "consent": "Да, присылай мне письма.", "button": "Хочу письма"}})) Object.assign(newsletter[l], v);
for (const l of langs) diaryCopy[l].labels[2] = column[l].name;
newsletter.uk.email = "Твій email"; newsletter.ru.email = "Твой email"; newsletter.en.email = "Your email"; newsletter.it.email = "La tua email";
const followBlock = (lang) => {const n = newsletter[lang];return `<aside class="column-follow postcard"><div class="pc-stamp" aria-hidden="true"><span>${esc(n.stamp)}</span><b data-next-thu></b></div><p class="pc-next">${esc(n.next)}: <span data-next-thu-text></span></p><h2>${esc(n.title)}</h2><p>${esc(n.intro)}</p><form class="newsletter-form" action="/api/newsletter" method="post" data-sent="${esc(n.sent)}" data-error="${esc(n.error)}" data-preview="${esc(n.preview)}"><label class="newsletter-email">${esc(n.email)}<input name="email" type="email" placeholder="you@example.com" required maxlength="254" autocomplete="email"></label><label class="newsletter-consent"><input type="checkbox" name="consent" required value="yes"><span>${esc(n.consent)}</span></label><input type="hidden" name="lang" value="${lang}"><input name="website" class="newsletter-trap" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">${esc(n.button)} <span aria-hidden="true">→</span></button><p class="newsletter-status" role="status" aria-live="polite"></p></form><details class="newsletter-privacy"><summary>${esc(n.privacy)}</summary><p>${esc(n.details)}</p></details></aside><script>(()=>{const d=new Date();d.setDate(d.getDate()+((4-d.getDay()+7)%7||7));const loc=document.documentElement.lang||"uk";document.querySelectorAll("[data-next-thu]").forEach(e=>e.textContent=String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0"));document.querySelectorAll("[data-next-thu-text]").forEach(e=>e.textContent=d.toLocaleDateString(loc,{weekday:"long",day:"numeric",month:"long"}))})();</script>`;};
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
      : c.name;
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
` + footer(lang,{support:false});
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
  <section class="column-section" id="story"><h2 class="shelf-title">${esc(t.story)}</h2><p class="shelf-intro">${esc(t.storyIntro)}</p><p><a class="column-action" href="${path(lang, 'my-story')}">${esc(t.story)} →</a></p></section>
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
    + `<main class="journal"><header class="journal-head"><h1>${esc(t.story)}</h1><p class="intro">${esc(t.storyText)}</p></header><section class="column-section"><h2 class="shelf-title">${esc(t.all)}</h2><ol class="timeline">${story.map(chapter).join('')}</ol></section><p class="back"><a href="${path(lang,'journal')}">← ${esc(t.diary)}</a></p></main>` + footer(lang,{support:true});
  await writeFile(`dist${prefix[lang]}/my-story.html`,storyPage);
  sitemap.push(url(lang,'my-story'));
  for (const slug of archivedSlugs) {
    await writeFile(`dist${prefix[lang]}/${slug}.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Mari in Milan</title><link rel="stylesheet" href="/diary.css?v=19"></head><body><main class="journal"><h1>${esc(t.archived)}</h1><p><a href="${path(lang,'journal')}">${esc(t.diary)} →</a></p></main></body></html>`);
  }
  const feed = [featuredNote, ...notes.filter(e => e !== featuredNote)].filter(e => e.versions[lang]);
  await writeFile(`dist${prefix[lang]}/column.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(c.name + ' · Mari in Milan')}</title><link>${url(lang, 'journal')}#notes</link><description>${esc(t.intro)}</description><language>${lang}</language><atom:link href="${origin}${prefix[lang]}/column.xml" rel="self" type="application/rss+xml"/>${feed.map(e => `<item><title>${esc(e.versions[lang].title)}</title><link>${url(lang, e.slug)}</link><guid isPermaLink="true">${url(lang, e.slug)}</guid><description>${esc(columnExcerpt(lang, e.slug, e.versions[lang].blocks[0].text))}</description>${e.published ? `<pubDate>${new Date(e.published + 'T00:00:00Z').toUTCString()}</pubDate>` : ''}</item>`).join('')}</channel></rss>\n`);
}

const xml = await readFile('dist/sitemap.xml', 'utf8');
await writeFile('dist/sitemap.xml', xml.replace('</urlset>', sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>'));
console.log(`Diary: ${sitemap.length} pages in ${langs.length} languages`);
