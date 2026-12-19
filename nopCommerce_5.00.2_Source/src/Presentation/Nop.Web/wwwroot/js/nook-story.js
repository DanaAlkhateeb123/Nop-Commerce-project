(() => {
  const init = () => {
    const page = document.querySelector('.nf-story-page');
    if (!page || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const pending = Array.from(page.querySelectorAll('[data-story-reveal]'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('story-pending');
        entry.target.classList.add('story-revealed');
        observer.unobserve(entry.target);
      });
    }, {threshold:0.08});
    pending.forEach((el, index) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) return;
      if (el.classList.contains('nf-value')) {
        el.style.setProperty('--story-delay', (index % 3) * 70 + 'ms');
      }
      el.classList.add('story-pending');
      observer.observe(el);
    });
    const revealAll = () => {
      observer.disconnect();
      pending.forEach(el => el.classList.remove('story-pending'));
    };
    motion.addEventListener('change', event => { if (event.matches) revealAll(); });
    page.addEventListener('focusin', event => {
      const el = event.target.closest('.story-pending');
      if (el) { el.classList.remove('story-pending'); observer.unobserve(el); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();