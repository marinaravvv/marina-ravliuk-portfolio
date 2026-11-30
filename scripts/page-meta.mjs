// Adds search and social-preview metadata to diary pages and rebuilds the sitemap.
import { readdir, readFile, writeFile } from 'node:fs/promises';

const origin = 'https://marinaravliuk.com';
const image = origin + '/assets/images/rav-cover.jpg';
const skip = new Set(['index.html', 'journal-editor.html']);
const escape = (v) => v.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const clip = (v, n = 160) => (v.length <= n ? v : v.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

const pages = (await readdir('dist')).filter((f) => f.endsWith('.html') && !skip.has(f));
const urls = [];
for (const file of pages) {
  let html = await readFile('dist/' + file, 'utf8');
  if (html.includes('<!-- page-meta -->')) continue;
  const title = text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? 'Marina Ravliuk');
  const lead = html.match(/<p class="essay-lead">([\s\S]*?)<\/p>/)?.[1]
    ?? html.match(/<header>[\s\S]*?<h1>[\s\S]*?<\/h1>\s*<p>([\s\S]*?)<\/p>/)?.[1]
    ?? html.match(/<main[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
  const description = clip(text(lead));
  const url = origin + '/' + (file === 'journal.html' ? 'journal' : file.replace(/\.html$/, ''));
  const type = file === 'journal.html' ? 'website' : 'article';
  const meta = [
    '<!-- page-meta -->',
    '<meta name="description" content="' + escape(description) + '">',
    '<link rel="canonical" href="' + url + '">',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2">',
    '<meta name="theme-color" content="#a9c5e2">',
    '<meta property="og:type" content="' + type + '">',
    '<meta property="og:site_name" content="Marina Ravliuk">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:title" content="' + escape(title) + '">',
    '<meta property="og:description" content="' + escape(description) + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n');
  html = html.replace(/(<title>[\s\S]*?<\/title>)/, '$1\n' + meta);
  await writeFile('dist/' + file, html);
  urls.push(url);
}

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const extra = urls.sort().map((u) => '  <url><loc>' + u + '</loc></url>').join('\n');
await writeFile('dist/sitemap.xml', sitemap.replace('</urlset>', extra + '\n</urlset>'));
console.log('Page metadata added to ' + urls.length + ' diary pages');
