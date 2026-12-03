document.querySelectorAll('.newsletter-form').forEach(form => {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector('button');
    const status = form.querySelector('.newsletter-status');
    button.disabled = true;
    status.textContent = '';
    try {
      const response = await fetch(form.action, { method:'POST', headers:{Accept:'application/json'}, body:new URLSearchParams(new FormData(form)) });
      const result = await response.json();
      if (!response.ok) throw new Error('subscription');
      status.textContent = result.preview ? form.dataset.preview : form.dataset.sent;
      form.reset();
    } catch {
      status.textContent = form.dataset.error;
    } finally { button.disabled = false; }
  });
});
