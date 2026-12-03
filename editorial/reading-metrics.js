// Anonymous, per-document reading signals; no cookies, identifiers or full referrers.
(() => {
  const article = document.querySelector('.essay-body');
  const key = document.querySelector('main.essay')?.dataset.article;
  if (!article || !key || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  const lang = document.documentElement.lang;
  const campaign = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  const allowed = ['threads', 'instagram', 'linkedin', 'telegram', 'newsletter', 'google'];
  let source = allowed.includes(campaign) ? campaign : 'direct';
  if (source === 'direct' && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.toLowerCase();
      source = host === location.hostname ? 'internal' : ['threads', 'instagram', 'linkedin', 'telegram', 'google'].find(n => host.split('.').includes(n) || (n === 'telegram' && host === 't.me')) || 'other';
    } catch { source = 'other'; }
  }
  const sent = new Set();
  function record(event) {
    if (sent.has(event)) return;
    sent.add(event);
    fetch('/api/reading', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ key, lang, source, event }), credentials: 'omit', keepalive: true }).catch(() => {});
  }
  let active = 0, deepest = 0;
  function sample(increment) {
    if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
    active += increment;
    const box = article.getBoundingClientRect();
    deepest = Math.max(deepest, Math.min(1, Math.max(0, (innerHeight - box.top) / Math.max(box.height, 1))));
    record('open');
    if (active >= 20 && deepest >= .5) record('half');
    if (active >= 45 && deepest >= .9) record('end');
  }
  sample(0);
  setInterval(() => sample(5), 5000);
  addEventListener('scroll', () => sample(0), { passive: true });
  document.addEventListener('click', event => {
    if (event.target.closest('a.support-cta, a.float-support')) record('support_click');
    if (event.target.closest('.article-share button')) record('share_click');
  });
})();
