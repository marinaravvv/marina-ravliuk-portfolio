// 8PM block: days left to the preview / first episode, and "ON AIR" every evening 20:00–20:59 Milan time.
(() => {
  const root = document.getElementById('8pm');
  if (!root) return;
  const count = root.querySelector('[data-eight-count]');
  const state = root.querySelector('[data-eight-state]');
  const ch = root.querySelector('[data-eight-ch]');
  const PREVIEW = '2026-12-25', FIRST = '2027-01-01';
  const t = {
    uk: { preview: n => `ПРЕВ’Ю ЧЕРЕЗ ${n} ${pl(n, 'ДЕНЬ', 'ДНІ', 'ДНІВ')}`, first: n => `ПЕРШИЙ ВИПУСК ЧЕРЕЗ ${n} ${pl(n, 'ДЕНЬ', 'ДНІ', 'ДНІВ')}`, today: 'ПРЕВ’Ю СЬОГОДНІ', todayFirst: 'ПЕРШИЙ ВИПУСК СЬОГОДНІ', live: 'УЖЕ НА YOUTUBE' },
    ru: { preview: n => `ПРЕВЬЮ ЧЕРЕЗ ${n} ${pl(n, 'ДЕНЬ', 'ДНЯ', 'ДНЕЙ')}`, first: n => `ПЕРВЫЙ ВЫПУСК ЧЕРЕЗ ${n} ${pl(n, 'ДЕНЬ', 'ДНЯ', 'ДНЕЙ')}`, today: 'ПРЕВЬЮ СЕГОДНЯ', todayFirst: 'ПЕРВЫЙ ВЫПУСК СЕГОДНЯ', live: 'УЖЕ НА YOUTUBE' },
    en: { preview: n => `PREVIEW IN ${n} ${n === 1 ? 'DAY' : 'DAYS'}`, first: n => `FIRST EPISODE IN ${n} ${n === 1 ? 'DAY' : 'DAYS'}`, today: 'PREVIEW TODAY', todayFirst: 'FIRST EPISODE TODAY', live: 'NOW ON YOUTUBE' },
    it: { preview: n => `ANTEPRIMA TRA ${n} ${n === 1 ? 'GIORNO' : 'GIORNI'}`, first: n => `PRIMA PUNTATA TRA ${n} ${n === 1 ? 'GIORNO' : 'GIORNI'}`, today: 'ANTEPRIMA OGGI', todayFirst: 'PRIMA PUNTATA OGGI', live: 'ORA SU YOUTUBE' },
  };
  function pl(n, one, few, many) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  }
  const milan = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
  };
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  function render() {
    const lang = t[document.documentElement.lang] ? document.documentElement.lang : 'en';
    const l = t[lang];
    const now = milan();
    let text;
    if (now.day < PREVIEW) text = l.preview(days(now.day, PREVIEW));
    else if (now.day === PREVIEW) text = l.today;
    else if (now.day < FIRST) text = l.first(days(now.day, FIRST));
    else if (now.day === FIRST) text = l.todayFirst;
    else text = l.live;
    if (count) count.textContent = text;
    const onAir = now.hour === 20;
    root.classList.toggle('is-on-air', onAir);
    if (state) state.firstChild.textContent = onAir ? 'ON AIR ' : 'STANDBY ';
    if (ch) ch.textContent = onAir ? '● ON AIR' : 'CH 08';
  }
  render();
  setInterval(render, 30000);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
