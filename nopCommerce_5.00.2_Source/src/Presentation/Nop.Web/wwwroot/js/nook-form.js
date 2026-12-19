(() => {
  const init = () => {
    const toggle = document.querySelector('.nf-menu-toggle');
    const links = document.getElementById('nf-nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        links.classList.toggle('is-open', open);
      });
      links.addEventListener('click', e => {
        if (e.target.closest('a')) { toggle.setAttribute('aria-expanded','false'); links.classList.remove('is-open'); }
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          toggle.setAttribute('aria-expanded','false'); links.classList.remove('is-open'); toggle.focus();
        }
      });
    }
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('nf-visible'); observer.unobserve(entry.target); }
      }), {threshold:0.08});
      document.querySelectorAll('.nf-reveal').forEach(el => observer.observe(el));
    }
    const top = document.querySelector('.nf-footer .scrollToTop');
    if (top) top.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.scrollTo({top:0,behavior:'smooth'}); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
/* Update hearts only after nopCommerce confirms the wishlist request. */
(() => {
  const init = () => {
    if (!window.jQuery) return;
    let pendingId = null;
    document.addEventListener('click', e => {
      const button = e.target.closest('.nf-card-wishlist, .nf-gallery-wishlist .add-to-wishlist-button');
      if (button) pendingId = button.dataset.productid;
    }, true);
    jQuery(document).ajaxSuccess((event, xhr) => {
      if (!pendingId || xhr.responseJSON?.success !== true || !xhr.responseJSON?.updatetopwishlistsectionhtml) return;
      document.querySelectorAll('.nf-card-wishlist, .nf-gallery-wishlist .add-to-wishlist-button').forEach(button => {
        if (button.dataset.productid !== pendingId) return;
        button.classList.add('is-saved');
        button.closest('.nf-gallery-wishlist')?.classList.add('is-saved');
      });
      pendingId = null;
    });
    jQuery(document).ajaxComplete(() => { pendingId = null; });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
