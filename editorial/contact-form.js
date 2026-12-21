(function () {
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;
  var status = form.querySelector('.cf-status');
  var btn = form.querySelector('button[type="submit"]');
  function t(key) {
    var lang = (document.documentElement.lang || 'en').slice(0, 2);
    if (lang === 'ua') lang = 'uk';
    var tr = window.__siteTranslations || {};
    return (tr[lang] && tr[lang][key]) || (tr.en && tr.en[key]) || '';
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    var d = Object.fromEntries(new FormData(form));
    for (var key of ['name','email','message']) d[key] = String(d[key] || '').trim();
    var invalid = !d.name ? 'name' : !d.email || !form.elements.email.checkValidity() ? 'email' : !d.message ? 'message' : '';
    if (invalid) {
      status.textContent = t('formInvalid');
      form.elements[invalid].focus();
      return;
    }
    btn.disabled = true;
    form.classList.remove('is-sent');
    status.textContent = t('formPending');
    d.lang = document.documentElement.lang || '';
    try {
      var response = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      var result = await response.json();
      if (response.ok && result.ok) {
        form.reset();
        status.textContent = t('formOk');
        form.classList.add('is-sent');
      } else {
        status.textContent = t('formErr');
      }
    } catch { status.textContent = t('formErr'); }
    finally { btn.disabled = false; }
  });
})();
