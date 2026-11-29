import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
await cp('editorial', 'dist', { recursive: true });
const home = await readFile('dist/index.html', 'utf8');
const origin = 'https://marinaravliuk.com';
const pages = {
  ua: ['uk', 'Марина Равлюк | AI-агенти, автоматизація та цифрові системи', 'Марина Равлюк, незалежна розробниця з Мілана. Створюю AI-агентів, автоматизую бізнес-процеси й розробляю цифрові системи.'],
  en: ['en', 'Marina Ravliuk | AI Agents, Automation & Digital Systems', 'Marina Ravliuk builds AI agents, automates business workflows and develops digital systems. Independent developer based in Milan, Italy.'],
  it: ['it', 'Marina Ravliuk | Agenti AI, automazione e sistemi digitali', 'Marina Ravliuk, sviluppatrice indipendente a Milano. Sviluppo agenti AI e sistemi digitali e automatizzo i processi aziendali.'],
  ru: ['ru', 'Марина Равлюк | ИИ-агенты, автоматизация и цифровые системы', 'Марина Равлюк, независимая разработчица из Милана. Создаю ИИ-агентов и цифровые системы, автоматизирую бизнес-процессы.'],
};
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const alternates = Object.entries(pages).map(([route, [lang]]) =>
  '<link rel="alternate" hreflang="' + lang + '" href="' + origin + '/' + route + '">');
alternates.push('<link rel="alternate" hreflang="x-default" href="' + origin + '/">');
const mav8Descriptions = {
  uk: 'MAV8 об’єднує вісім навичок, які я застосовую, коли створюю цифрові рішення для клієнтів.',
  en: 'MAV8 brings together the eight skills I use to build digital solutions for clients.',
  it: 'MAV8 riunisce le otto competenze che uso per creare soluzioni digitali per i clienti.',
  ru: 'MAV8 объединяет восемь навыков, которые я применяю, когда создаю цифровые решения для клиентов.',
};

for (const route of ['', ...Object.keys(pages)]) {
  const [lang, title, description] = pages[route || 'en'];
  const url = origin + '/' + route;
  const metadata = [
    '<link rel="canonical" href="' + url + '">',
    ...alternates,
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:title" content="' + escape(title) + '">',
    '<meta property="og:description" content="' + escape(description) + '">',
    '<script type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url,
      inLanguage: lang,
      mainEntity: {
        '@type': 'Person',
        '@id': origin + '/#marina-ravliuk',
        name: lang === 'uk' || lang === 'ru' ? 'Марина Равлюк' : 'Marina Ravliuk',
        alternateName: ['Marina Rav', 'Marina Ravliuk', 'Марина Равлюк'],
        url: origin + '/',
        description,
      },
    }) + '</script>',
  ].join('\n    ');
  let localized = home.replace('<html lang="en">', '<html lang="' + lang + '">')
    .replace(/<title>[^<]+<\/title>/, '<title>' + escape(title) + '</title>')
    .replace(/<meta name="description" content="[^"]+" \/>/, '<meta name="description" content="' + escape(description) + '" />')
    .replace('<!-- localized-home-metadata -->', metadata)
    .replace(/(<p data-i18n="mav8About">)[^<]+/, (_, start) => start + escape(mav8Descriptions[lang]))
    .replace('value="en" selected', 'value="en"')
    .replace('value="' + lang + '"', 'value="' + lang + '" selected');
  if (route) {
    localized = localized.replace('<head>', '<head><base href="/">').replaceAll('href="#', 'href="/' + route + '/#');
    await mkdir('dist/' + route, { recursive: true });
  }
  await writeFile(route ? 'dist/' + route + '/index.html' : 'dist/index.html', localized);
}

