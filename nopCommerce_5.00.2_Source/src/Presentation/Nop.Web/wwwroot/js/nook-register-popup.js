(() => {
  if (window.self !== window.top || !window.HTMLDialogElement?.prototype.showModal) return;
  let dialog, frame, previous, observer;
  const arabic = document.documentElement.lang.toLowerCase().startsWith('ar');
  function createDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'nf-register-dialog';
    dialog.setAttribute('aria-label', arabic ? 'إنشاء حساب' : 'Register');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'nf-register-dialog-close';
    close.textContent = '×';
    close.setAttribute('aria-label', arabic ? 'إغلاق' : 'Close');
    close.addEventListener('click', () => dialog.close());
    frame = document.createElement('iframe');
    frame.title = arabic ? 'إنشاء حساب' : 'Registration form';
    frame.addEventListener('load', () => {
      if (!dialog.open) return;
      try {
        const doc = frame.contentDocument;
        const form = doc?.querySelector('.nf-register-popup');
        if (!form) {
          const destination = frame.contentWindow.location;
          if (destination.origin === location.origin && destination.href !== 'about:blank')
            location.assign(destination.href);
          return;
        }
        const resize = () => {
          const height = Math.min(form.getBoundingClientRect().height + 4, window.innerHeight - 36);
          frame.style.height = Math.max(160, height) + 'px';
        };
        observer?.disconnect();
        resize();
        observer = new ResizeObserver(resize);
        observer.observe(form);
        doc.addEventListener('keydown', e => {
          if (e.key === 'Escape') { e.preventDefault(); dialog.close(); }
        });
      } catch (_) { /* Browser navigation remains available. */ }
    });
    dialog.append(close, frame);
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      observer?.disconnect();
      frame.removeAttribute('src');
      previous?.focus();
    });
    document.body.append(dialog);
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.target && link.target !== '_self') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/\/register\/?$/i.test(url.pathname)) return;
    e.preventDefault();
    previous = link;
    if (!dialog) createDialog();
    url.searchParams.set('popup', '1');
    frame.src = url.href;
    dialog.showModal();
  });
})();