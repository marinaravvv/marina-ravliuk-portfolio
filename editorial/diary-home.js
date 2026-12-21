(() => {
  const copy = {
  "uk": [
    "",
    "Mari in Milan · Щоденник",
    "Я Марина. Живу в Мілані, багато вчуся, цікавлюся людьми, бізнесом і технологіями. Тут пишу про те, що зі мною відбувалося, і про те, над чим думаю зараз. З цікавістю, іноді з гумором і без готових відповідей на все.",
    "Читати щоденник"
  ],
  "en": [
    "",
    "Mari in Milan · Journal",
    "I'm Marina. I live in Milan, study a lot and am curious about people, business and technology. Here I write about things that have happened to me and the questions I'm thinking about now. With curiosity, sometimes with humour, and without claiming to have all the answers.",
    "Read the journal"
  ],
  "it": [
    "",
    "Mari in Milan · Diario",
    "Sono Marina. Vivo a Milano, studio molto e sono curiosa di capire le persone, il business e la tecnologia. Qui scrivo di quello che mi è successo e delle domande che mi pongo oggi. Con curiosità, a volte con ironia e senza pretendere di avere tutte le risposte.",
    "Leggi il diario"
  ],
  "ru": [
    "",
    "Mari in Milan · Дневник",
    "Я Марина. Живу в Милане, много учусь, интересуюсь людьми, бизнесом и технологиями. Здесь пишу о том, что со мной происходило, и о том, над чем думаю сейчас. С любопытством, иногда с юмором и без готовых ответов на всё.",
    "Читать дневник"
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
