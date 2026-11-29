import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
await cp('editorial', 'dist', { recursive: true });
const home = await readFile('dist/index.html', 'utf8');
for (const [route, lang] of Object.entries({ua:'uk',ru:'ru',en:'en',it:'it'})) {
  const localized = home.replace('<html lang="en">', '<html lang="' + lang + '">')
    .replace('<head>', '<head><base href="/">')
    .replace('value="en" selected', 'value="en"')
    .replace('value="' + lang + '"', 'value="' + lang + '" selected')
    .replaceAll('href="#', 'href="/' + route + '/#');
  await mkdir('dist/' + route, { recursive: true });
  await writeFile('dist/' + route + '/index.html', localized);
}
