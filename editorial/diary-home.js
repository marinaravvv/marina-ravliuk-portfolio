(() => {
  const copy = {
  "en": [
    "",
    "Mari in Milan · Journal",
    "I write about business, people and decisions that change the way we work. Stories from my own entrepreneurial experience, observations from Milan and questions about digital innovation I am still exploring.",
    "Read the journal"
  ],
  "uk": [
    "",
    "Mari in Milan · Журнал",
    "Я пишу про бізнес, людей і рішення, які змінюють те, як ми працюємо. Історії з мого підприємницького досвіду, спостереження з Мілана й питання про цифрові інновації, на які я шукаю відповіді.",
    "Читати журнал"
  ],
  "it": [
    "",
    "Mari in Milan · Journal",
    "Scrivo di business, persone e decisioni che cambiano il nostro modo di lavorare. Storie della mia esperienza imprenditoriale, osservazioni da Milano e domande sull’innovazione digitale che sto ancora esplorando.",
    "Leggi il journal"
  ],
  "ru": [
    "",
    "Mari in Milan · Журнал",
    "Пишу о бизнесе, людях и решениях, которые меняют наш способ работать. Истории из моего предпринимательского опыта, наблюдения из Милана и вопросы о цифровых инновациях, на которые ищу ответы.",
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
