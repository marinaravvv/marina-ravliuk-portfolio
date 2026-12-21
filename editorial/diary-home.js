(() => {
  const copy = {
  "en": [
    "",
    "Mari in Milan · Journal",
    "Business, strategy and digital innovation, seen through the eyes of an entrepreneur in Milan. I explore real business cases, customer experience, management decisions and the value of technology. I distinguish observation from evidence and hypotheses from results.",
    "Read the journal"
  ],
  "uk": [
    "",
    "Mari in Milan · Журнал",
    "Бізнес, стратегія та цифрові інновації очима підприємниці в Мілані. Досліджую реальні бізнес-кейси, клієнтський досвід, управлінські рішення та цінність технологій. Відокремлюю спостереження від доказів, а гіпотези від результатів.",
    "Читати журнал"
  ],
  "it": [
    "",
    "Mari in Milan · Journal",
    "Business, strategia e innovazione digitale attraverso lo sguardo di un’imprenditrice a Milano. Esploro casi aziendali reali, esperienza del cliente, decisioni manageriali e valore della tecnologia. Distinguo osservazioni, evidenze, ipotesi e risultati.",
    "Leggi il journal"
  ],
  "ru": [
    "",
    "Mari in Milan · Журнал",
    "Бизнес, стратегия и цифровые инновации глазами предпринимательницы в Милане. Исследую реальные бизнес-кейсы, клиентский опыт, управленческие решения и ценность технологий. Различаю наблюдения, доказательства, гипотезы и результаты.",
    "Читать журнал"
  ]
};
  const title = document.querySelector("[data-diary-title]");
  const intro = document.querySelector("[data-diary-intro]");
  const link = document.querySelector("[data-diary-link]");
  if (!title || !intro || !link) return;

  function updateDiary() {
    const lang = document.documentElement.lang;
    const [accent, name, description, action] = copy[lang] ?? copy.en;
    const em = document.createElement("em");
    em.textContent = accent;
    title.replaceChildren(...(accent ? [name + " ", em] : [name]));
    if (Array.isArray(description)) {
      intro.replaceChildren(description[0]);
      for (const paragraph of description.slice(1)) {
        intro.append(document.createElement("br"), document.createElement("br"), paragraph);
      }
    } else {
      intro.textContent = description;
    }
    link.textContent = action + " →";
    const latest = document.querySelector('[data-latest-column]');
    const issue = window.latestColumn?.[lang];
    if (latest && issue) {
      latest.href = issue.href;
      latest.querySelector('[data-latest-label]').textContent = issue.label;
      latest.querySelector('[data-latest-title]').textContent = issue.title;
      latest.hidden = false;
    }
  }

  updateDiary();
  new MutationObserver(updateDiary).observe(document.documentElement, {
    attributes: true, attributeFilter: ["lang"],
  });
})();
