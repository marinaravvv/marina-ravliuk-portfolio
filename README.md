# Marina Ravliuk · Personal website

The source for [marinaravliuk.com](https://marinaravliuk.com), Marina Ravliuk’s personal website and home of **The Intellectual Diary**.

| Where | What belongs there |
| --- | --- |
| `editorial/index.html`, `editorial/main.js`, `editorial/styles.css` | Homepage, services, navigation and homepage translations |
| `editorial/journal.html`, `editorial/journal.css` | Diary landing page and shared article styling |
| `editorial/*.html` | Individual essays and the chronological personal story |
| `editorial/journal-language.js` and the essay translation scripts | Ukrainian, English, Italian and Russian diary copy |
| `editorial/assets/` | Images and fonts used by the site |
| `scripts/publish-editorial.mjs` | Builds the current site into `dist`, including `/ua/`, `/en/`, `/it/` and `/ru/` |

Install dependencies with `npm install`, run `npm run build` to generate the static site, then run `npm run preview` to open it locally. Cloudflare Pages uses `dist` as its output directory.
