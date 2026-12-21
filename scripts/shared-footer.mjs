const icons = {"instagram": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><circle cx=\"17.4\" cy=\"6.6\" r=\"1.1\" class=\"dot\"/></svg>", "threads": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.2 11.2c-.3-3-2.2-4.6-5.1-4.6-3.2 0-5.3 2.3-5.3 5.6 0 3.4 2.1 5.7 5.4 5.7 2.6 0 4.6-1.4 4.6-3.6 0-2-1.6-3.1-4-3.1-1.9 0-3.1.9-3.1 2.2 0 1.2 1 2 2.4 2 2.2 0 3.3-1.6 3.3-4.4\"/></svg>", "linkedin": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><path d=\"M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16\"/></svg>", "mail": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"m4 7 8 6 8-6\"/></svg>", "whatsapp": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4.5 19.5l1.1-3.9A8 8 0 1 1 8.6 18.6l-4.1.9Z\"/><path d=\"M9.2 8.6c.2-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3 0 .7-.5.9-.6.3-1.6.5-3.4-.4a9 9 0 0 1-3.6-3.6c-.9-1.8-.7-2.8-.4-3.3Z\"/></svg>"};
const labels = {"en":["Services","Projects","Journal","My story","Learning","Contact","Support the journal"],"uk":["Послуги","Проєкти","Щоденник","Моя історія","Навчання","Контакти","Підтримати щоденник"],"it":["Servizi","Progetti","Diario","La mia storia","Studio","Contatti","Sostieni il diario"],"ru":["Услуги","Проекты","Дневник","Моя история","Обучение","Контакты","Поддержать дневник"]};
const signs = {"en":"From Milan, with love, Marina","uk":"З Мілана, з любов’ю, Марина","it":"Da Milano, con amore, Marina","ru":"Из Милана, с любовью, Марина"};
const prefix = {uk:'',en:'/en',it:'/it',ru:'/ru'};
const home = {uk:'/ua/',en:'/en/',it:'/it/',ru:'/ru/'};
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function renderFooter(lang,{support=false}={}) {
  const links = [home[lang]+'#services',prefix[lang]+'/cases',prefix[lang]+'/journal',prefix[lang]+'/my-story',prefix[lang]+'/now',home[lang]+'#project-form'];
  const social = [
    ['Instagram','https://www.instagram.com/marinaravvv/',icons.instagram],
    ['Threads','https://www.threads.com/@marinaravvv',icons.threads],
    ['LinkedIn','https://www.linkedin.com/in/marina-rav-609504b9/',icons.linkedin],
    ['WhatsApp','https://wa.me/393514635461',icons.whatsapp],
    ['Email','mailto:info@marinaravliuk.com',icons.mail],
  ].map(([name,href,icon])=>'<a href="'+href+'" aria-label="'+name+'" title="'+name+'"'+(href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':'')+'>'+icon+'</a>').join('');
  return '<footer class="mini-foot"><div class="mf-row"><p class="mf-sign"><a class="mf-mark" href="'+home[lang]+'">MARI IN <em>Milan</em></a><span>'+escape(signs[lang])+'</span></p><nav class="mf-nav" aria-label="Site">'+links.map((href,i)=>'<a href="'+href+'">'+escape(labels[lang][i])+'</a>').join('')+'</nav><nav class="mf-social" aria-label="Social">'+social+'</nav>'+(support?'<a class="mf-support" href="https://buy.stripe.com/5kQaEXgE2fYv7Oy6Hg77O05" target="_blank" rel="noopener noreferrer">'+escape(labels[lang][6])+'</a>':'')+'</div><p class="mf-copy">© '+new Date().getFullYear()+' Marina Ravliuk</p></footer>';
}
