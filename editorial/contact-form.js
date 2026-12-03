(function () {
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;
  var status = form.querySelector('.cf-status');
  function t(key) {
    var lang = (document.documentElement.lang || 'en').slice(0, 2);
    if (lang === 'ua') lang = 'uk';
    var tr = window.__siteTranslations || {};
    return (tr[lang] && tr[lang][key]) || (tr.en && tr.en[key]) || '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = Object.fromEntries(new FormData(form));
    if (!d.name || !d.email || !(d.message || d.q_task) || !form.email.checkValidity()) { status.textContent = t('formInvalid'); return; }
    var btn = form.querySelector('button'); btn.disabled = true;
    d.lang = document.documentElement.lang || '';
    fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (res) {
        if (res.ok) { form.reset(); form.dispatchEvent(new Event('change')); status.textContent = t('formOk'); form.classList.add('is-sent'); }
        else { status.textContent = t('formErr'); }
      })
      .catch(function () { status.textContent = t('formErr'); })
      .finally(function () { btn.disabled = false; });
  });
})();
