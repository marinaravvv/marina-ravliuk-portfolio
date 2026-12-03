(() => {
  const copy = {
  "uk": [
    "",
    "Щоденник",
    ["Іноді я пишу про те, що сталося багато років тому. Іноді про випадкову розмову, про яку думаю весь день.", "У щоденнику є моя історія від Сокирян до Мілана й окремі нотатки про гроші, звички та рішення, які мені давалися непросто.", "Часом пишу і про AI. Він уже є частиною моєї роботи, і мені цікаво, що від цього змінюється."],
    "Відкрити щоденник"
  ],
  "en": [
    "",
    "Diary",
    ["Sometimes I write about something that happened years ago. Sometimes it’s a conversation I didn’t expect to be thinking about all day.", "The diary follows my story from Sokyriany to Milan. There are also notes on money, habits and decisions I found hard to make.", "I write about AI sometimes, too. It’s already part of my work, and I’m curious what that changes."],
    "Open the diary"
  ],
  "it": [
    "",
    "Diario",
    ["A volte scrivo di una cosa successa molti anni fa. Altre volte di una conversazione casuale a cui continuo a pensare tutto il giorno.", "Nel diario racconto la mia storia, da Sokyriany a Milano. Ci sono anche appunti su soldi, abitudini e decisioni che mi sono costate fatica.", "Ogni tanto scrivo anche di AI. Fa già parte del mio lavoro e mi interessa capire che cosa cambia."],
    "Apri il diario"
  ],
  "ru": [
    "",
    "Дневник",
    ["Иногда я пишу о том, что случилось много лет назад. Иногда о случайном разговоре, о котором думаю весь день.", "В дневнике есть моя история от Сокирян до Милана и отдельные заметки о деньгах, привычках и решениях, которые дались мне непросто.", "Время от времени пишу и об ИИ. Он уже стал частью моей работы, и мне интересно, что от этого меняется."],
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
