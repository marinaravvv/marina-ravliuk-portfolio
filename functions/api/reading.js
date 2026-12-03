// Writes only anonymous category counts. No identifier, IP address or full URL is stored.
import entries from '../../content/diary/index.json';
const slugs = new Set(entries.map(entry => entry.slug));
const langs = new Set(['uk', 'en', 'it', 'ru']);
const events = new Set(['open', 'half', 'end', 'support_click', 'share_click']);
const sources = new Set(['threads', 'instagram', 'linkedin', 'telegram', 'newsletter', 'google', 'direct', 'internal', 'other']);
export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin || request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, { status: 403 });
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return new Response(null, { status: 204 });
  const body = await request.text();
  if (body.length > 300) return new Response(null, { status: 413 });
  let data;
  try { data = JSON.parse(body); } catch { return new Response(null, { status: 400 }); }
  if (!data || !slugs.has(data.key) || !langs.has(data.lang) || !events.has(data.event) || !sources.has(data.source)) return new Response(null, { status: 400 });
  if (!env.READING_METRICS) return new Response(null, { status: 503 });
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Rome' });
  await env.READING_METRICS.prepare('INSERT INTO reading_counts(day,article,language,event,source,count) VALUES(?,?,?,?,?,1) ON CONFLICT(day,article,language,event,source) DO UPDATE SET count=count+1').bind(day, data.key, data.lang, data.event, data.source).run();
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
