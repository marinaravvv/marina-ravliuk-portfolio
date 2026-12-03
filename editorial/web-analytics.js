// The beacon token is public, not an API credential. Do not count preview visits.
(() => {
  if (!['marinaravliuk.com', 'www.marinaravliuk.com'].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  if (document.querySelector('script[data-cf-beacon], script[src*="cloudflareinsights.com/beacon"]')) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: 'd1b0ebc32cc44c1e86d0e5abab1bc468' }));
  document.head.appendChild(script);
})();
