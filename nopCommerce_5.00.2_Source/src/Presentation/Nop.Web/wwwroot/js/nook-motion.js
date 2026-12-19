(() => {
  const init = () => {
    const root = document.querySelector('.master-wrapper-content');
    if (!root) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if ('IntersectionObserver' in window && !motion.matches) {
      const home = root.querySelector('.nf-home');
      const targets = [...root.querySelectorAll('.nf-section-heading,.nf-category-card,.nf-product-grid > .item-box,.nf-editorial-image,.nf-editorial-copy,.nf-story-copy,.nf-promo,.nf-shop-heading')]
        .filter(el => !home || !home.contains(el) || !el.matches('.nf-section-heading,.nf-editorial-copy,.nf-story-copy'));
      if (home) {
        home.querySelectorAll('h2,h3,p,.nf-text-link,.nf-editorial-copy .nf-button,.nf-story-copy .nf-button').forEach(el => {
          if (el.closest('.nf-category-card,.nf-product-grid,.nf-hero-copy')) return;
          targets.push(el);
        });
      }
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('nf-motion-pending');
        entry.target.classList.add('nf-motion-in');
        observer.unobserve(entry.target);
      }), {threshold:0.08});
      targets.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        if (el.matches('.nf-category-card,.nf-product-grid > .item-box')) {
          el.style.setProperty('--nf-motion-delay', (Array.from(el.parentElement.children).indexOf(el) % 4) * 55 + 'ms');
        }
        if (home && home.contains(el) && el.matches('h2,h3,p,.nf-text-link,.nf-button')) {
          const siblings = [...el.parentElement.children].filter(node => node.matches('h2,h3,p,.nf-text-link,.nf-button'));
          el.style.setProperty('--nf-motion-delay', Math.max(0, siblings.indexOf(el)) * 75 + 'ms');
        }
        el.classList.add('nf-motion-pending');
        observer.observe(el);
      });
      const reveal = el => {el.classList.remove('nf-motion-pending');observer.unobserve(el);};
      root.addEventListener('focusin', event => {
        const el = event.target.closest('.nf-motion-pending');
        if (el) reveal(el);
      });
      motion.addEventListener('change', event => {
        if (!event.matches) return;
        observer.disconnect();
        targets.forEach(el => el.classList.remove('nf-motion-pending'));
      });
    }
    if (window.jQuery) {
      window.jQuery(document).on('ajaxSuccess.nookMotion', (event, xhr) => {
        const response = xhr.responseJSON;
        if (motion.matches || !response || response.success !== true) return;
        const selector = response.updatetopwishlistsectionhtml ? '.nf-header .wishlist-qty' :
          response.updatetopcartsectionhtml ? '.nf-header .cart-qty' : null;
        if (!selector) return;
        document.querySelectorAll(selector).forEach(el => {
          el.classList.remove('nf-motion-confirm');
          void el.offsetWidth;
          el.classList.add('nf-motion-confirm');
          el.addEventListener('animationend', () => el.classList.remove('nf-motion-confirm'), {once:true});
        });
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();