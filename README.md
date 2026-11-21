# Marina Ravliuk — AI Agents & Automation

Personal website for Marina Ravliuk, an independent AI Agents & Automation Developer based in Milan.

## Languages

- Ukrainian: `/ua`
- Russian: `/ru`
- English: `/en`
- Italian: `/it`

Visitors can also switch language with the selector in the header.

## Development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Stack and deployment

The site uses Vite, TypeScript and React for the build pipeline and Cloudflare Pages for hosting.

- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/`

## Website content

- `index.html`, `styles.css`, `main.js`: the service presentation and language switcher.
- `assets/fonts/`: locally hosted typefaces used by the page.
- `src/content.ts`, `src/App.tsx`, `src/styles.css`: the earlier interactive portfolio source retained in the repository.
- `scripts/create-localized-pages.mjs`: creates localized static entry points for search engines.

The public homepage presents three services: AI agents, business automation and API integrations, and AI systems development and care. It does not display unverified case studies, testimonials or outcome metrics.