const siteLanguage = (() => {
  const key = "marina-site-language";
  const supported = new Set(["uk", "en", "it", "ru"]);
  function normalize(value) {
    const base = value?.toLowerCase().split(/[-_]/)[0];
    return base === "ua" ? "uk" : supported.has(base) ? base : null;
  }
  function remember(language) {
    if (!supported.has(language)) return;
    try { localStorage.setItem(key, language); } catch {}
  }
  function resolve() {
    const query = new URLSearchParams(location.search).get("lang");
    const path = location.pathname.match(/^\/(ua|uk|en|it|ru)(?:\/|$)/i)?.[1];
    const explicit = normalize(query) ?? normalize(path);
    if (explicit) return explicit;
    try {
      const saved = normalize(localStorage.getItem(key));
      if (saved) return saved;
    } catch {}
    for (const preferred of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const match = normalize(preferred);
      if (match) return match;
    }
    return "en";
  }
  return {remember, resolve};
})();
