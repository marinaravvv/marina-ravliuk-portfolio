(() => {
  const copy = {
  "uk": [
    "інженерії власного життя",
    "Щоденник",
    ["Я люблю писати. Іноді про те, що сталося зі мною багато років тому. Іноді про якусь випадкову розмову, після якої не можу перестати думати.", "Тут є історії про бізнес, переїзди, гроші, помилки та рішення, які давалися непросто. А ще мої роздуми про AI, технології, психологію і майбутнє.", "Не кожен текст має висновок. Деякі питання мені просто цікаво досліджувати."],
    "Відкрити щоденник"
  ],
  "en": [
    "of engineering my own life",
    "Diary",
    "I’ve wanted to let you get to know me better and share the stories that make up my life: the difficult turns, the dreams, the small wins and discoveries. I also write about AI, psychology, philosophy, money and the ways we change.",
    "Open the diary"
  ],
  "it": [
    "per progettare la mia vita",
    "Diario",
    "Da tempo volevo farmi conoscere meglio e condividere le storie che compongono la mia vita: i momenti difficili, i sogni, le piccole vittorie e le scoperte. Scrivo anche di IA, psicologia, filosofia, denaro e di come cambiamo.",
    "Apri il diario"
  ],
  "ru": [
    "инженерии собственной жизни",
    "Дневник",
    "Мне давно хотелось познакомиться с вами поближе и поделиться историями своей жизни: непростыми поворотами, мечтами, маленькими победами и открытиями. Ещё я пишу об ИИ, психологии, философии, деньгах и о том, как мы меняемся.",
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
    title.replaceChildren(name + " ", em);
    if (Array.isArray(description)) {
      intro.replaceChildren(description[0]);
      for (const paragraph of description.slice(1)) {
        intro.append(document.createElement("br"), document.createElement("br"), paragraph);
      }
    } else {
      intro.textContent = description;
    }
    link.textContent = action + " →";
  }

  updateDiary();
  new MutationObserver(updateDiary).observe(document.documentElement, {
    attributes: true, attributeFilter: ["lang"],
  });
})();
