import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { siteMeta } from './site-meta.mjs';
await cp('editorial', 'dist', { recursive: true });
const home = await readFile('dist/index.html', 'utf8');
const origin = 'https://marinaravliuk.com';
const pages = Object.fromEntries([['en','en'],['ua','uk'],['it','it'],['ru','ru']].map(([route,lang]) => [route,[lang,siteMeta[lang].title,siteMeta[lang].description]]));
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
    '<meta property="og:image" content="' + origin + '/assets/images/rav-cover.jpg">',
    '<meta property="og:locale" content="' + ({en:'en_US',uk:'uk_UA',it:'it_IT',ru:'ru_RU'}[lang]) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + escape(title) + '">',
    '<meta name="twitter:description" content="' + escape(description) + '">',
    '<meta name="twitter:image" content="' + origin + '/assets/images/rav-cover.jpg">',
    '<script type="application/json" id="home-meta">' + JSON.stringify(siteMeta).replaceAll('<','\\u003c') + '</script>',
    '<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Mari in Milan',alternateName:'Marina Ravliuk',url:origin+'/'}) + '</script>',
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
        jobTitle: 'Digital Innovation Manager',
        knowsAbout: ['Entrepreneurship', 'Business Strategy', 'Digital Innovation', 'Digital Products', 'Business Automation'],
        description,
      },
    }) + '</script>',
  ].join('\n    ');
  let localized = home.replace(/© \d{4} Marina Ravliuk/, '© '+new Date().getFullYear()+' Marina Ravliuk').replace('<html lang="en">', '<html lang="' + lang + '">')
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

// Include public portfolio and learning pages in the sitemap alongside the home and editorial pages.
const sitemap = await readFile('dist/sitemap.xml','utf8');
const mainRoutes = ['', '/en', '/it', '/ru'].flatMap(prefix => ['cases','now'].map(slug => origin + prefix + '/' + slug));
await writeFile('dist/sitemap.xml',sitemap.replace('</urlset>',mainRoutes.filter(url => !sitemap.includes('<loc>'+url+'</loc>')).map(url => '  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>'));
