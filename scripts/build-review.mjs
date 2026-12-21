// Builds the client review page (/review, /en/review, /it/review, /ru/review).
// Not linked from navigation and not indexed: Marina sends the link to clients herself.
// Submissions go to /api/review and arrive by email; nothing is published automatically.
import { writeFile, mkdir } from 'node:fs/promises';

const langs = ['uk', 'en', 'it', 'ru'];
const prefix = { uk: '', en: '/en', it: '/it', ru: '/ru' };
const homePath = { uk: '/ua', en: '/en', it: '/it', ru: '/ru' };
const label = { uk: 'UA', en: 'EN', it: 'IT', ru: 'RU' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const t = {
  uk: {
    title: 'Відгук про нашу роботу', kicker: 'Для клієнтів',
    intro: 'Дякую, що знайшли кілька хвилин. Мені цікаво не «все супер», а як було насправді. Пишіть своїми словами, можна коротко.',
    name: 'Ваше ім’я', project: 'Проєкт або бізнес (необов’язково)', link: 'Посилання на ваш сайт чи сторінку (необов’язково)', email: 'Email (необов’язково, якщо захочу щось уточнити)',
    q: ['Як було до того, як ми почали? Що найбільше заважало або забирало час?', 'Що вас зупиняло чи хвилювало перед стартом?', 'Що змінилося після: у роботі, у часі, у спокої, з клієнтами?', 'Що б ви сказали людині, яка думає, чи працювати зі мною?'],
    consent: 'Як можна показати відгук на сайті?', cName: 'З моїм ім’ям і посиланням', cFirst: 'Лише з ім’ям', cAnon: 'Без імені',
    note: 'Перед публікацією я покажу вам готовий текст. Без вашого «так» нічого не з’явиться на сайті.',
    send: 'Надіслати відгук', ok: 'Дякую! Відгук у мене. Я напишу вам, коли підготую текст до публікації.', err: 'Не вдалося надіслати. Спробуйте ще раз або напишіть мені на info@marinaravliuk.com.', invalid: 'Вкажіть ім’я і дайте відповідь хоча б на одне питання.',
    home: 'На головну',
  },
  en: {
    title: 'A review of our work', kicker: 'For clients',
    intro: 'Thank you for taking a few minutes. I’m less interested in “all great” and more in how it really was. Use your own words, short is fine.',
    name: 'Your name', project: 'Project or business (optional)', link: 'Link to your website or page (optional)', email: 'Email (optional, in case I need to check something)',
    q: ['What was it like before we started? What got in the way or took the most time?', 'What held you back or worried you before we began?', 'What changed afterwards: in your work, your time, your peace of mind, your clients?', 'What would you tell someone who is wondering whether to work with me?'],
    consent: 'How may I show your review on the site?', cName: 'With my name and link', cFirst: 'With my first name only', cAnon: 'Without my name',
    note: 'Before anything is published, I’ll show you the final text. Nothing goes on the site without your yes.',
    send: 'Send review', ok: 'Thank you! I’ve received your review. I’ll write to you when the text is ready for your approval.', err: 'It didn’t send. Please try again or email me at info@marinaravliuk.com.', invalid: 'Please add your name and answer at least one question.',
    home: 'Home',
  },
  it: {
    title: 'Una recensione del nostro lavoro', kicker: 'Per i clienti',
    intro: 'Grazie per qualche minuto del tuo tempo. Più che un “tutto perfetto” mi interessa com’è andata davvero. Scrivi con parole tue, anche in breve.',
    name: 'Il tuo nome', project: 'Progetto o attività (facoltativo)', link: 'Link al tuo sito o profilo (facoltativo)', email: 'Email (facoltativa, se devo chiederti qualcosa)',
    q: ['Com’era prima di iniziare? Cosa ti ostacolava o ti portava via più tempo?', 'Cosa ti frenava o ti preoccupava prima di partire?', 'Cosa è cambiato dopo: nel lavoro, nel tempo, nella serenità, con i clienti?', 'Cosa diresti a chi sta pensando se lavorare con me?'],
    consent: 'Come posso mostrare la recensione sul sito?', cName: 'Con nome e link', cFirst: 'Solo con il nome', cAnon: 'Senza nome',
    note: 'Prima della pubblicazione ti mostrerò il testo finale. Senza il tuo sì non apparirà nulla sul sito.',
    send: 'Invia la recensione', ok: 'Grazie! Ho ricevuto la tua recensione. Ti scriverò quando il testo sarà pronto per la tua approvazione.', err: 'Invio non riuscito. Riprova o scrivimi a info@marinaravliuk.com.', invalid: 'Inserisci il nome e rispondi ad almeno una domanda.',
    home: 'Home',
  },
  ru: {
    title: 'Отзыв о нашей работе', kicker: 'Для клиентов',
    intro: 'Спасибо, что нашли несколько минут. Мне интересно не «всё супер», а как было на самом деле. Пишите своими словами, можно коротко.',
    name: 'Ваше имя', project: 'Проект или бизнес (необязательно)', link: 'Ссылка на ваш сайт или страницу (необязательно)', email: 'Email (необязательно, если захочу что-то уточнить)',
    q: ['Как было до того, как мы начали? Что больше всего мешало или отнимало время?', 'Что вас останавливало или волновало перед стартом?', 'Что изменилось после: в работе, во времени, в спокойствии, с клиентами?', 'Что бы вы сказали человеку, который думает, работать ли со мной?'],
    consent: 'Как можно показать отзыв на сайте?', cName: 'С моим именем и ссылкой', cFirst: 'Только с именем', cAnon: 'Без имени',
    note: 'Перед публикацией я покажу вам готовый текст. Без вашего «да» ничего не появится на сайте.',
    send: 'Отправить отзыв', ok: 'Спасибо! Отзыв у меня. Я напишу вам, когда подготовлю текст к публикации.', err: 'Не удалось отправить. Попробуйте ещё раз или напишите мне на info@marinaravliuk.com.', invalid: 'Укажите имя и ответьте хотя бы на один вопрос.',
    home: 'На главную',
  },
};

const css = `
.review{max-width:calc(720px + 2*var(--gutter,24px));margin:auto;padding:clamp(44px,7vw,88px) var(--gutter,24px) clamp(56px,8vw,96px)}
.review .kicker{margin:0;font:500 11px/1.4 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--blue-ink)}
.review h1{margin:10px 0 14px;font:800 clamp(36px,5.5vw,64px)/1.02 var(--display);letter-spacing:-.05em;color:var(--chocolate)}
.review .lead{margin:0 0 34px;font:italic 400 clamp(18px,2vw,22px)/1.5 var(--serif);color:var(--brown)}
.rv-form{display:grid;gap:22px}
.rv-form label,.rv-form legend{display:grid;gap:8px;font:600 14px/1.45 var(--sans);color:var(--chocolate)}
.rv-form .small{font:600 10px/1.4 var(--sans);letter-spacing:.14em;text-transform:uppercase}
.rv-form input[type=text],.rv-form input[type=email],.rv-form input[type=url],.rv-form textarea{font:400 16px/1.55 var(--sans);color:var(--chocolate);background:transparent;border:0;border-bottom:1px solid rgba(48,34,25,.45);padding:8px 0;outline:none;border-radius:0}
.rv-form textarea{resize:vertical;min-height:88px}
.rv-form input:focus,.rv-form textarea:focus{border-bottom-color:var(--chocolate)}
.rv-row{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.rv-q{padding-top:18px;border-top:1px solid var(--line)}
.rv-q .n{font:italic 400 15px/1 var(--serif);color:var(--caramel);margin-right:8px}
.rv-consent{margin:0;padding:18px 0 0;border:0;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px}
.rv-consent legend{margin-bottom:10px;width:100%}
.rv-pill{position:relative}
.rv-pill input{position:absolute;opacity:0;width:1px;height:1px}
.rv-pill span{display:inline-block;padding:9px 14px;border:1px solid rgba(48,34,25,.45);border-radius:999px;font:500 13px/1.2 var(--sans);cursor:pointer}
.rv-pill input:checked+span{background:var(--chocolate);border-color:var(--chocolate);color:var(--milk)}
.rv-pill input:focus-visible+span{outline:2px solid var(--chocolate);outline-offset:2px}
.rv-note{margin:0;font:400 14px/1.6 var(--sans);color:var(--brown)}
.rv-send{justify-self:start;border:0;cursor:pointer;padding:15px 22px;background:var(--chocolate);color:var(--milk);font:500 11px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase}
.rv-send[disabled]{opacity:.6}
.rv-status{margin:0;min-height:1em;font:500 15px/1.5 var(--sans);color:var(--chocolate)}
.rv-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
@media(max-width:620px){.rv-row{grid-template-columns:1fr}}
`;

for (const lang of langs) {
  const c = t[lang];
  const switches = langs.map((l) => l === lang
    ? `<a aria-current="page" lang="${l}" href="${prefix[l]}/review">${label[l]}</a>`
    : `<a lang="${l}" hreflang="${l}" href="${prefix[l]}/review">${label[l]}</a>`).join('');
  const qs = c.q.map((q, i) => `<label class="rv-q"><span><span class="n">0${i + 1}</span>${esc(q)}</span><textarea name="q${i + 1}" rows="3" maxlength="2000"></textarea></label>`).join('\n      ');
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(c.title)} · Mari in Milan</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<meta name="theme-color" content="#a9c5e2">
<link rel="stylesheet" href="/theme.css?v=1">
<link rel="stylesheet" href="/footer.css?v=13">
<link rel="stylesheet" href="/diary.css?v=18">
<style>${css}</style>
</head>
<body>
<header class="topbar">
  <a class="wordmark" href="${homePath[lang]}">MARI IN <span>MILAN</span></a>
  <nav class="topnav" aria-label="Site"><a href="${homePath[lang]}">${esc(c.home)}</a></nav>
  <nav class="langs" aria-label="Language">${switches}</nav>
</header>
<main class="review">
  <p class="kicker">${esc(c.kicker)}</p>
  <h1>${esc(c.title)}</h1>
  <p class="lead">${esc(c.intro)}</p>
  <form class="rv-form" data-review-form novalidate>
    <div class="rv-row">
      <label><span class="small">${esc(c.name)}</span><input type="text" name="name" autocomplete="name" maxlength="120" required></label>
      <label><span class="small">${esc(c.project)}</span><input type="text" name="project" maxlength="160"></label>
    </div>
    <div class="rv-row">
      <label><span class="small">${esc(c.link)}</span><input type="url" name="link" maxlength="300" inputmode="url"></label>
      <label><span class="small">${esc(c.email)}</span><input type="email" name="email" autocomplete="email" maxlength="200"></label>
    </div>
      ${qs}
    <fieldset class="rv-consent"><legend>${esc(c.consent)}</legend>
      <label class="rv-pill"><input type="radio" name="consent" value="name_link" checked><span>${esc(c.cName)}</span></label>
      <label class="rv-pill"><input type="radio" name="consent" value="first_name"><span>${esc(c.cFirst)}</span></label>
      <label class="rv-pill"><input type="radio" name="consent" value="anonymous"><span>${esc(c.cAnon)}</span></label>
    </fieldset>
    <input class="rv-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="rv-note">${esc(c.note)}</p>
    <button class="rv-send" type="submit">${esc(c.send)}</button>
    <p class="rv-status" role="status" aria-live="polite"></p>
  </form>
</main>
<footer class="mini-foot">
  <div class="mf-row">
    <p class="mf-sign"><a class="mf-mark" href="${homePath[lang]}">MARI IN <em>Milan</em></a></p>
  </div>
  <p class="mf-copy">© ${new Date().getFullYear()} Marina Ravliuk</p>
</footer>
<script>
(() => {
  const form = document.querySelector('[data-review-form]');
  const status = form.querySelector('.rv-status');
  const msg = ${JSON.stringify({ ok: c.ok, err: c.err, invalid: c.invalid })};
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const answered = ['q1', 'q2', 'q3', 'q4'].some((k) => (d[k] || '').trim());
    if (!(d.name || '').trim() || !answered || (d.email && !form.email.checkValidity())) { status.textContent = msg.invalid; return; }
    d.lang = ${JSON.stringify(lang)};
    const btn = form.querySelector('.rv-send'); btn.disabled = true;
    try {
      const r = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      const res = await r.json().catch(() => ({}));
      if (res.ok) { form.reset(); status.textContent = msg.ok; } else { status.textContent = msg.err; }
    } catch { status.textContent = msg.err; }
    btn.disabled = false;
  });
})();
</script>
<script>try{const v=new URLSearchParams(location.search).get('project');const f=document.querySelector('input[name=project]');if(v&&f&&!f.value)f.value=v.slice(0,160)}catch(e){}</script>
</body>
</html>
`;
  await mkdir(`dist${prefix[lang]}`, { recursive: true });
  await writeFile(`dist${prefix[lang]}/review.html`, html);
}
console.log('Review page: 4 languages');
