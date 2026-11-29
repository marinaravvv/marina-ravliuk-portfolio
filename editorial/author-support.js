(() => {
  const labels = {
    uk: "Підтримати",
    en: "Support",
    it: "Sostieni",
    ru: "Поддержать автора",
  };
  const link = document.createElement("a");
  link.className = "author-support";
  link.href = "https://ko-fi.com/marinaravvv";
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "↗";
  const label = document.createElement("span");
  const update = () => { label.textContent = labels[document.documentElement.lang] ?? labels.en; };
  link.append(label, icon);
  update();
  document.body.append(link);
  new MutationObserver(update).observe(document.documentElement, {
    attributes: true, attributeFilter: ["lang"],
  });
})();
