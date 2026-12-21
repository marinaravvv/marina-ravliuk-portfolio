(() => {
  const copy = {
  "en": [
    "",
    "Mari in Milan",
    [
      "This is my personal diary from Milan: the stories, choices and everyday moments that shape who I am.",
      "I write about starting over, life in Italy, work, money and finding my professional identity.",
      "My next chapter is about learning, business, strategy and digital innovation. I want to share that journey as it unfolds."
    ],
    "Open the diary"
  ],
  "uk": [
    "",
    "Mari in Milan",
    [
      "Це мій особистий щоденник з Мілана: історії, рішення та щоденні моменти, які формують мене.",
      "Пишу про новий початок, життя в Італії, роботу, гроші та пошук професійної ідентичності.",
      "Мій наступний етап про навчання, бізнес, стратегію й цифрові інновації. Хочу ділитися цим шляхом поступово."
    ],
    "Відкрити щоденник"
  ],
  "it": [
    "",
    "Mari in Milan",
    [
      "Questo è il mio diario personale da Milano: storie, scelte e momenti quotidiani che mi definiscono.",
      "Scrivo di nuovi inizi, vita in Italia, lavoro, denaro e ricerca della mia identità professionale.",
      "Il mio prossimo capitolo riguarda lo studio, il business, la strategia e l’innovazione digitale. Voglio condividere questo percorso mentre prende forma."
    ],
    "Apri il diario"
  ],
  "ru": [
    "",
    "Mari in Milan",
    [
      "Это мой личный дневник из Милана: истории, решения и повседневные моменты, которые формируют меня.",
      "Пишу о новом начале, жизни в Италии, работе, деньгах и поиске профессиональной идентичности.",
      "Мой следующий этап о знаниях, бизнесе, стратегии и цифровых инновациях. Хочу делиться этим путём постепенно."
    ],
    "Открыть дневник"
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
