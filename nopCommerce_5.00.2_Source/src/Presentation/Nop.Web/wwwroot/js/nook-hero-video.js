(() => {
  const root = document.querySelector('.nf-hero-video');
  if (!root) return;
  const hero = root.closest('.nf-hero');
  function sizeHero() {
    if (!hero || window.innerWidth < 1024) return;
    const top = Math.max(0, hero.getBoundingClientRect().top + window.scrollY);
    hero.style.setProperty('--nf-hero-offset', Math.round(top) + 'px');
  }
  sizeHero();
  window.addEventListener('resize', sizeHero, {passive:true});
  window.addEventListener('load', sizeHero, {once:true});
  const video = root.querySelector('video');
  const button = root.querySelector('button');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let visible = true;
  let manuallyPlayed = false;
  video.muted = true;
  function update() {
    const paused = video.paused;
    button.classList.toggle('is-paused', paused);
    button.setAttribute('aria-label', paused ? button.dataset.play : button.dataset.pause);
    button.textContent = paused ? button.dataset.play : button.dataset.pause;
  }
  function sync() {
    if (visible && !document.hidden && !userPaused && (!reduced.matches || manuallyPlayed)) {
      video.play().catch(update);
    } else video.pause();
    update();
  }
  button.hidden = false;
  button.addEventListener('click', () => {
    if (video.paused) { userPaused = false; manuallyPlayed = true; }
    else { userPaused = true; manuallyPlayed = false; }
    sync();
  });
  video.addEventListener('play', update);
  video.addEventListener('pause', update);
  video.addEventListener('error', () => { button.hidden = true; });
  reduced.addEventListener('change', () => { manuallyPlayed = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }, {threshold: 0.05});
    observer.observe(root);
  }
  sync();
})();