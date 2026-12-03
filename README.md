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

## Weekly column

Add a new `notes` item to `content/diary/index.json` with a unique `slug`, an existing `theme`, an `image` name, and `published` in `YYYY-MM-DD` format (the actual publication date). Supply `uk.md`, `en.md`, `it.md` and `ru.md` in `content/diary/<slug>/`. The newest dated piece automatically becomes the featured issue; earlier pieces remain in the archive. Leave historical entries undated unless the original dates can be verified. The build generates article metadata, sitemap entries and a separate RSS feed for each language (`/column.xml`, `/en/column.xml`, `/it/column.xml`, `/ru/column.xml`).

Reading signals: bind `READING_METRICS` to the Cloudflare D1 database `marina_reading` (use a separate `marina_reading_preview` database in preview). Create the schema in `scripts/reading-schema.sql`. The dashboard/query must remain inside the authenticated Cloudflare account. Events record a daily aggregate count by article slug, language, event name and broad source only. `half` requires 50% of the article and at least 20 seconds in the foreground; `end` requires 90% and at least 45 seconds. These are estimates, not verified reads or unique readers. Browser DNT/GPC signals are respected. Example weekly query: `SELECT article, language, event, source, SUM(count) AS events FROM reading_counts WHERE day >= date('now','-6 days') GROUP BY article, language, event, source ORDER BY events DESC`. The endpoint has no public data-read functionality.

## Newsletter

The production-only `/api/newsletter` endpoint uses the existing Resend sending key and a separate EU D1 database (binding `NEWSLETTER`, schema `scripts/newsletter-schema.sql`). Preview origins acknowledge a demo submission without storing an address or sending email. Confirmation requires the recipient to open an expiring token link and then actively confirm; opening or scanning the link alone does not subscribe anyone. Run `node scripts/test-newsletter.mjs` to exercise the lifecycle with an in-memory database and mocked email delivery.

The homepage's optional soundtrack is `editorial/assets/audio/marina-theme.mp3`, an original instrumental generated with Higgsfield on 2026-12-03 (job `0ff7573e-b077-48f2-9325-208c662476f1`). It is not an existing commercial song. Playback starts on a visitor's explicit click, pauses on a second click, and stops at the end; the audio is not preloaded. The diary remains quiet for reading.

For a weekly issue, prepare a localized subject and excerpt linked to its canonical article URL with `utm_source=newsletter&utm_medium=email`. Only send on Marina's explicit approval, only to rows where `confirmed_at IS NOT NULL` (review suppression/bounce status before delivery). Synchronize the exact confirmed language cohort to the dedicated Resend newsletter segment immediately before creating/sending each approved broadcast; remove nonmatching members from that segment (not from the general contact list), never override an existing Resend opt-out, and include `{{{RESEND_UNSUBSCRIBE_URL}}}` in every broadcast. Use the dedicated UA segment for Ukrainian and the reusable translation-batch segment for EN, IT and RU one at a time; wait until a broadcast has finished sending before changing its segment membership. Direct per-subscriber unsubscribe links are also supported at `https://marinaravliuk.com/api/newsletter?action=unsubscribe&lang=<language>&token=<subscriber_id>`; the opaque ID is a private unsubscribe credential. Never publish the list or link tokens. Keep the contact form and reader analytics independent of this database. Do not send reminders to unconfirmed addresses, or mail people merely because they submitted another site form. No bulk-send schedule is enabled by the signup form.
