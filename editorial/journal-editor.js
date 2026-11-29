(() => {
  const key = "marina-diary-drafts-v1";
  const legacyKey = "marina-pysanyna-draft";
  const languages = ["uk", "en", "it", "ru"];
  const form = document.querySelector("#editor");
  const language = document.querySelector("#language");
  const drafts = document.querySelector("#drafts");
  const published = document.querySelector("#published");
  const loadArticle = document.querySelector("#load-article");
  const status = document.querySelector("#editor-status");
  const preview = document.querySelector("#preview");
  const draftStore = new Map();
  const articlePaths = new Map();
  const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const report = (message) => { status.textContent = message; };
  const emptyDraft = () => ({ id: crypto.randomUUID(), source: "", copies: {} });
  let current = emptyDraft();
  let activeLanguage = language.value;

  function validDraft(item) {
    return item && typeof item.id === "string" && typeof item.source === "string" &&
      (!item.source || validSlug.test(item.source)) && item.copies && typeof item.copies === "object" &&
      Object.entries(item.copies).every(([locale, text]) => languages.includes(locale) &&
        typeof text?.headline === "string" && typeof text?.body === "string");
  }

  function saveStore() {
    try {
      localStorage.setItem(key, JSON.stringify([...draftStore.values()]));
      return true;
    } catch {
      report("Сховище браузера недоступне. Завантаж резервну копію.");
      return false;
    }
  }

  function retainInputs() {
    current.copies[activeLanguage] = {
      headline: form.elements.headline.value,
      body: form.elements.body.value,
    };
  }

  function renderPreview() {
    const heading = document.createElement("h3");
    heading.textContent = form.elements.headline.value;
    const paragraphs = form.elements.body.value.trim().split(/\r?\n\s*\r?\n/).filter(Boolean).map((text) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      return paragraph;
    });
    preview.replaceChildren(heading, ...paragraphs);
  }

  function renderDraft() {
    const copy = current.copies[activeLanguage];
    form.elements.headline.value = copy?.headline ?? "";
    form.elements.body.value = copy?.body ?? "";
    renderPreview();
  }

  function renderDraftList() {
    drafts.replaceChildren(new Option("Нова стаття", ""));
    for (const entry of draftStore.values()) {
      const title = Object.values(entry.copies).find((copy) => copy.headline)?.headline ?? "Чернетка без назви";
      drafts.add(new Option(title, entry.id));
    }
    drafts.value = draftStore.has(current.id) ? current.id : "";
  }

  try {
    const records = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(records)) records.filter(validDraft).forEach((draft) => draftStore.set(draft.id, draft));
    if (!draftStore.size) {
      const draft = JSON.parse(localStorage.getItem(legacyKey) ?? "null");
      if (typeof draft?.headline === "string" && typeof draft?.body === "string") {
        current.copies.uk = draft;
        draftStore.set(current.id, current);
        saveStore();
      }
    }
    if (draftStore.size) current = structuredClone([...draftStore.values()].at(-1));
  } catch {
    report("Не вдалося прочитати чернетки з цього браузера.");
  }

  function preserveDraft() {
    retainInputs();
    if (Object.values(current.copies).some(({headline, body}) => headline.trim() || body.trim())) {
      draftStore.set(current.id, structuredClone(current));
      saveStore();
    }
  }

  drafts.addEventListener("change", () => {
    const selected = drafts.value;
    preserveDraft();
    current = draftStore.has(selected) ? structuredClone(draftStore.get(selected)) : emptyDraft();
    renderDraftList();
    renderDraft();
  });
  document.querySelector("#new-draft").addEventListener("click", () => {
    preserveDraft();
    current = emptyDraft();
    renderDraftList();
    renderDraft();
    form.elements.headline.focus();
  });
  language.addEventListener("change", () => {
    preserveDraft();
    activeLanguage = language.value;
    renderDraftList();
    renderDraft();
  });
  form.addEventListener("input", renderPreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    retainInputs();
    draftStore.set(current.id, structuredClone(current));
    if (saveStore()) report("Чернетку збережено в цьому браузері.");
    renderDraftList();
  });

  document.querySelector("#download").addEventListener("click", () => {
    preserveDraft();
    const blob = new Blob([JSON.stringify([...draftStore.values()], null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "marina-diary-drafts.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.querySelector("#restore").addEventListener("change", async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!Array.isArray(backup) || !backup.every(validDraft)) throw new Error();
      preserveDraft();
      for (const draft of backup) {
        const restored = {...draft, id: crypto.randomUUID()};
        draftStore.set(restored.id, restored);
      }
      if (saveStore()) report("Копії з файла додано до моїх чернеток.");
      renderDraftList();
    } catch {
      report("Файл не схожий на резервну копію цього редактора.");
    }
    event.target.value = "";
  });

  function loadVersion(slug, locale) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement("iframe");
      frame.hidden = true;
      const cleanup = () => { clearTimeout(timeout); frame.remove(); };
      const timeout = setTimeout(() => { cleanup(); reject(new Error()); }, 12000);
      frame.addEventListener("load", () => {
        try {
          const doc = frame.contentDocument;
          const headline = doc.querySelector("h1")?.textContent.trim();
          const paragraphs = [...doc.querySelectorAll("main > p:not(.essay-tag), main > h2")];
          if (!headline || !paragraphs.length || doc.documentElement.lang !== locale) throw new Error();
          resolve({ headline, body: paragraphs.map((p) => p.textContent.trim()).join("\n\n") });
        } catch {
          reject(new Error());
        } finally {
          cleanup();
        }
      }, { once: true });
      frame.src = slug + ".html?lang=" + locale;
      document.body.append(frame);
    });
  }
  loadArticle.addEventListener("click", async () => {
    const slug = published.value;
    if (!articlePaths.has(slug)) return;
    preserveDraft();
    const buttons = form.querySelectorAll("input, textarea, select, button");
    [...buttons, drafts, published, loadArticle, document.querySelector("#new-draft")].forEach((control) => { control.disabled = true; });
    report("Завантажую мовні версії…");
    try {
      const result = await Promise.all(languages.map(async (locale) => [locale, await loadVersion(slug, locale)]));
      current = { ...emptyDraft(), source: slug, copies: Object.fromEntries(result) };
      draftStore.set(current.id, structuredClone(current));
      if (saveStore()) report("Копію статті збережено. Можна редагувати кожну мовну версію.");
      renderDraftList();
      renderDraft();
    } catch {
      report("Не вдалося завантажити всі версії. Твоя чернетка на місці.");
    } finally {
      [...buttons, drafts, published, loadArticle, document.querySelector("#new-draft")].forEach((control) => { control.disabled = false; });
    }
  });
  fetch("journal.html").then((response) => {
    if (!response.ok) throw new Error();
    return response.text();
  }).then((html) => {
    const index = new DOMParser().parseFromString(html, "text/html");
    for (const link of index.querySelectorAll(".essay-index article a")) {
      const slug = link.getAttribute("href")?.replace(/\.html$/, "");
      if (!slug || !validSlug.test(slug)) continue;
      articlePaths.set(slug, true);
      published.add(new Option(link.textContent.trim(), slug));
    }
    published.disabled = false;
    published.addEventListener("change", () => { loadArticle.disabled = !articlePaths.has(published.value); });
  }).catch(() => report("Список статей доступний, коли редактор відкрито через вебсервер."));
  renderDraftList();
  renderDraft();
})();
