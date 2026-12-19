(() => {
  const root = document.querySelector('[data-nf-guide]');
  if (!root) return;
  const toggle = root.querySelector('.nf-guide-toggle');
  const panel = root.querySelector('.nf-guide-panel');
  const close = root.querySelector('.nf-guide-close');
  const form = root.querySelector('form');
  const input = form.elements.question;
  const messages = root.querySelector('.nf-guide-messages');
  const suggestions = root.querySelector('.nf-guide-suggestions');
  const arabic = document.documentElement.lang.startsWith('ar');
  let busy = false;
  const history = [];
  let previousIds = [];
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus(); else toggle.focus();
  }
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  function bubble(text, user = false) {
    const p = document.createElement('p');
    p.className = 'nf-guide-bubble' + (user ? ' is-user' : '');
    p.textContent = text;
    messages.append(p);
    messages.scrollTop = messages.scrollHeight;
    return p;
  }
  function safeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try { const u = new URL(value, location.href); return u.origin === location.origin ? u.href : null; }
    catch { return null; }
  }
  function addLink(item, product) {
    const url = safeUrl(item.url);
    if (!url) return;
    const a = document.createElement('a');
    a.className = 'nf-guide-product'; a.href = url;
    const image = product && safeUrl(item.image);
    if (image) {
      const img = document.createElement('img'); img.src = image; img.alt = '';
      img.loading = 'lazy'; img.addEventListener('error', () => img.remove(), {once:true});
      a.append(img);
    }
    const info = document.createElement('span');
    info.textContent = item.name;
    if (product && (item.price || item.availability)) {
      const small = document.createElement('small');
      small.textContent = [item.price, item.availability].filter(Boolean).join(' · ');
      info.append(small);
    }
    a.append(info); messages.append(a);
  }
  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true; input.value = ''; suggestions.hidden = true;
    bubble(question, true);
    const pending = bubble(arabic ? 'لحظة من فضلك...' : 'One moment...');
    try {
      const data = new FormData(form);
      data.set('question', question);
      data.set('history', JSON.stringify(history.slice(-6)));
      data.set('previousIds', previousIds.join(','));
      const response = await fetch(root.dataset.endpoint, {method:'POST',body:data,credentials:'same-origin'});
      if (!response.ok) throw new Error('Request failed');
      const result = await response.json();
      pending.textContent = result.message;
      pending.style.whiteSpace = 'pre-line';
      if (result.products?.length) previousIds = result.products.map(p => p.id).filter(Boolean).slice(0, 4);
      history.push({role:'user',content:question}, {role:'assistant',content:result.message});
      if (history.length > 6) history.splice(0, history.length - 6);
      (result.products || []).forEach(p => addLink(p, true));
      (result.links || []).forEach(p => addLink(p, false));
    } catch { pending.textContent = root.dataset.error; }
    finally { busy = false; messages.scrollTop = messages.scrollHeight; }
  }
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
  suggestions.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) ask(button.textContent);
  });
})();
