(() => {
  const lamp = document.querySelector('.nf-scroll-lamp');
  if (!lamp) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  function update() {
    frame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    const length = Math.round(window.innerHeight * (0.06 + progress * 0.56));
    lamp.style.setProperty('--lamp-length', String(length));
    lamp.classList.toggle('is-visible', window.scrollY > 70 && !reduced.matches);
  }
  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reduced.addEventListener('change', schedule);
  schedule();
})();