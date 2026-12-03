(() => {
  const copy = document.querySelector('.share-copy');
  const native = document.querySelector('.share-native');
  if (!copy) return;
  const url = copy.dataset.url;
  const status = document.querySelector('.share-status');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = copy.dataset.copied;
    } catch {
      const field = document.createElement('input');
      field.value = url;
      field.readOnly = true;
      field.setAttribute('aria-label', 'URL');
      field.style.cssText = 'width:100%;min-width:0;font:inherit';
      status.replaceChildren(field);
      field.focus();
      field.select();
    }
  });
  if (navigator.share && native) {
    native.hidden = false;
    native.addEventListener('click', async () => {
      try { await navigator.share({ title: document.querySelector('h1')?.textContent || document.title, url }); }
      catch (error) { if (error.name !== 'AbortError') copy.focus(); }
    });
  }
})();
