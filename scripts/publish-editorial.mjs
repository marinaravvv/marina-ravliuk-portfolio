import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
await cp('editorial', 'dist', { recursive: true });
const home = await readFile('dist/index.html', 'utf8');
const origin = 'https://marinaravliuk.com';
const pages = {
  en: ["en","Mari in Milan | Marina Ravliuk · Digital Innovation Manager","Mari in Milan by Marina Ravliuk: digital innovation management, business strategy, personal journal, projects and a learning journey in Italy."],
  ua: ["uk","Mari in Milan | Марина Равлюк · Digital Innovation Manager","Mari in Milan від Марини Равлюк: управління цифровими інноваціями, бізнес-стратегія, особистий щоденник, проєкти й навчання в Італії."],
  it: ["it","Mari in Milan | Marina Ravliuk · Digital Innovation Manager","Mari in Milan di Marina Ravliuk: gestione dell’innovazione digitale, strategia aziendale, diario personale, progetti e studio in Italia."],
  ru: ["ru","Mari in Milan | Марина Равлюк · Digital Innovation Manager","Mari in Milan от Марины Равлюк: управление цифровыми инновациями, бизнес-стратегия, личный дневник, проекты и учёба в Италии."],
};
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const alternates = Object.entries(pages).map(([route, [lang]]) =>
  '<link rel="alternate" hreflang="' + lang + '" href="' + origin + '/' + route + '">');
alternates.push('<link rel="alternate" hreflang="x-default" href="' + origin + '/">');
for (const route of ['', ...Object.keys(pages)]) {
  const [lang, title, description] = pages[route || 'en'];
  const url = origin + '/' + route;
  const metadata = [
    '<link rel="canonical" href="' + url + '">',
    ...alternates,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Mari in Milan">',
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
        alternateName: ['Mari in Milan', 'Marina Rav', 'Marina Ravliuk', 'Марина Равлюк'],
        url: origin + '/',
        sameAs: ['https://www.instagram.com/marinaravvv/', 'https://www.threads.com/@marinaravvv', 'https://www.linkedin.com/in/marina-rav-609504b9/'],
        knowsAbout: ['Entrepreneurship', 'Business Strategy', 'Digital Innovation', 'Business Automation'],
        description,
      },
    }) + '</script>',
  ].join('\n    ');
  let localized = home.replace('<html lang="en">', '<html lang="' + lang + '">')
    .replace(/<title>[^<]+<\/title>/, '<title>' + escape(title) + '</title>')
    .replace(/<meta name="description" content="[^"]+" \/>/, '<meta name="description" content="' + escape(description) + '" />')
    .replace('<!-- localized-home-metadata -->', metadata)
    .replace('value="en" selected', 'value="en"')
    .replace('value="' + lang + '"', 'value="' + lang + '" selected');
  if (route) {
    localized = localized.replace('<head>', '<head><base href="/">').replaceAll('href="#', 'href="/' + route + '/#');
    await mkdir('dist/' + route, { recursive: true });
  }
  await writeFile(route ? 'dist/' + route + '/index.html' : 'dist/index.html', localized);
}

await import('./build-cases-preview.mjs');
await import('./build-now.mjs');
