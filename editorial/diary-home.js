(() => {
  const copy = {
  "uk": [
    "Щоденник",
    "Я хотіла познайомитися з вами ближче й поділитися історіями свого життя. Тут є і складні повороти, і мрії, перемоги та відкриття. А ще я пишу про AI, психологію, філософію, гроші й те, як ми змінюємося.",
    "Познайомитися ближче"
  ],
  "en": [
    "Diary",
    "I’ve wanted to let you get to know me better and share the stories that make up my life: the difficult turns, the dreams, the small wins and discoveries. I also write about AI, psychology, philosophy, money and the ways we change.",
    "Get to know me"
  ],
  "it": [
    "Diario",
    "Da tempo volevo farmi conoscere meglio e condividere le storie che compongono la mia vita: i momenti difficili, i sogni, le piccole vittorie e le scoperte. Scrivo anche di IA, psicologia, filosofia, denaro e di come cambiamo.",
    "Conosciamoci meglio"
  ],
  "ru": [
    "Дневник",
    "Мне давно хотелось познакомиться с вами поближе и поделиться историями своей жизни: непростыми поворотами, мечтами, маленькими победами и открытиями. Ещё я пишу об ИИ, психологии, философии, деньгах и о том, как мы меняемся.",
    "Познакомиться ближе"
  ]
};
  const title = document.querySelector("[data-diary-title]");
  const intro = document.querySelector("[data-diary-intro]");
  const link = document.querySelector("[data-diary-link]");
  if (!title || !intro || !link) return;

  function updateDiary() {
    const lang = document.documentElement.lang;
    const [name, description, action] = copy[lang] ?? copy.en;
    title.textContent = name;
    intro.textContent = description;
    link.textContent = action + " ↗";
  }

  updateDiary();
  new MutationObserver(updateDiary).observe(document.documentElement, {
    attributes: true, attributeFilter: ["lang"],
  });
})();
