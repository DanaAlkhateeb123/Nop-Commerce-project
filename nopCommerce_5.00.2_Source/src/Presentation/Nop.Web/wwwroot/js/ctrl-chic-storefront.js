(() => {
  const photoUrl = value => {
    if (!value) return null;
    let url;
    try { url = new URL(value, location.href); } catch { return null; }
    if (url.origin !== location.origin) return null;
    const match = url.pathname.match(/\/images\/thumbs\/(\d{7})_/);
    if (!match) return null;
    const id = Number(match[1]);
    if (id < 84 || id > 127) return null;
    return '/images/ctrl-chic/catalog/' + id + '.jpg?v=3';
  };
  const refresh = element => {
    if (element.tagName === 'IMG') {
      for (const attr of ['src', 'data-src']) {
        const replacement = photoUrl(element.getAttribute(attr));
        if (replacement) element.setAttribute(attr, replacement);
      }
    } else if (element.tagName === 'SOURCE') {
      for (const attr of ['srcset', 'data-srcset']) {
        const value = element.getAttribute(attr);
        if (!value) continue;
        const updated = value.split(',').map(part => {
          const [url, ...descriptor] = part.trim().split(/\s+/);
          return [photoUrl(url) || url, ...descriptor].join(' ');
        }).join(', ');
        if (updated !== value) element.setAttribute(attr, updated);
      }
    } else if (element.tagName === 'A') {
      const replacement = photoUrl(element.getAttribute('href'));
      if (replacement) element.setAttribute('href', replacement);
    }
  };
  const scan = root => {
    if (root.nodeType !== 1) return;
    refresh(root);
    root.querySelectorAll('img, source, a[href*="/images/thumbs/"]').forEach(refresh);
  };
  const start = () => {
    scan(document.documentElement);
    document.querySelectorAll('.menu-container .menu__link[href]').forEach(link => {
      const target = new URL(link.href, location.href);
      if (target.origin === location.origin &&
          target.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, ''))
        link.setAttribute('aria-current', 'page');
    });
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(scan)))
      .observe(document.documentElement, {childList:true, subtree:true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

