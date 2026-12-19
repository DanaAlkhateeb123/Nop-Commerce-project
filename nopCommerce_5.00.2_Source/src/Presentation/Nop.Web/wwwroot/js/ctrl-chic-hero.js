(() => {
  const hero = document.querySelector('.chic-hero');
  if (!hero) return;
  const track = hero.querySelector('.chic-hero-track');
  const cards = [...track.querySelectorAll('.chic-hero-card')];
  const pause = hero.querySelector('.chic-hero-pause');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, pitch = 0, offset = 0, velocity = 0;
  let paused = reduced.matches, focused = false, dragging = false;
  let pointer = null, startX = 0, lastX = 0, lastTime = 0, moved = false;
  let lastFrame = 0, target = null, frame = 0;
  const wrap = (value, size) => ((value + size / 2) % size + size) % size - size / 2;
  const updatePause = () => {
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Play carousel' : 'Pause carousel');
    pause.setAttribute('aria-pressed', String(paused));
  };
  const resize = () => {
    width = track.clientWidth;
    height = track.clientHeight;
    pitch = Math.min(230, Math.max(92, width / 7.3));
    draw();
  };
  const draw = () => {
    if (!width || !height) return;
    const total = pitch * cards.length;
    cards.forEach((card, index) => {
      const t = wrap((index - 5) * pitch + offset, total);
      const d = Math.min(1.55, Math.abs(t) / (width / 2));
      const x = width / 2 + t * (1 + .055 * d * d);
      const w = pitch * (.86 + .12 * d * d);
      const h = height * (.79 + .15 * d * d);
      const y = height / 2 - 7 * d * d;
      const tilt = Math.sign(t) * Math.min(3.5, d * d * 2.4);
      card.style.width = w + 'px';
      card.style.height = h + 'px';
      card.style.transform = 'translate3d(' + (x - w / 2) + 'px,' + (y - h / 2) + 'px,0) skewY(' + tilt + 'deg)';
      card.style.left = '0';
      card.style.top = '0';
      card.style.zIndex = String(20 - Math.round(d * 8));
      const visible = x + w / 2 > 0 && x - w / 2 < width;
      card.tabIndex = visible ? 0 : -1;
      card.setAttribute('aria-hidden', String(!visible));
    });
  };
  const tick = time => {
    const dt = lastFrame ? Math.min(40, time - lastFrame) : 0;
    lastFrame = time;
    if (!dragging) {
      if (target !== null) {
        const remaining = target - offset;
        offset += remaining * Math.min(1, dt / 110);
        if (Math.abs(remaining) < .5) { offset = target; target = null; }
      } else if (Math.abs(velocity) > .015) {
        offset += velocity * dt;
        velocity *= Math.pow(.05, dt / 1000);
      } else if (!paused && !focused) {
        velocity = 0;
        offset -= 0.034 * dt;
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
  };
  const step = direction => {
    velocity = 0;
    target = offset + direction * pitch;
    if (reduced.matches) { offset = target; target = null; draw(); }
  };
  track.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pointer = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = performance.now();
    velocity = 0; target = null; moved = false; dragging = true;
    event.target.setPointerCapture(pointer);
    track.classList.add('is-dragging');
  });
  track.addEventListener('pointermove', event => {
    if (!dragging || event.pointerId !== pointer) return;
    const now = performance.now(), dx = event.clientX - lastX;
    if (Math.abs(event.clientX - startX) > 5) moved = true;
    if (moved) {
      offset += dx;
      velocity = Math.max(-2.5, Math.min(2.5, dx / Math.max(8, now - lastTime)));
      draw();
    }
    lastX = event.clientX; lastTime = now;
  });
  const release = event => {
    if (event.pointerId !== pointer) return;
    if (!moved || performance.now() - lastTime > 100) velocity = 0;
    dragging = false; pointer = null;
    track.classList.remove('is-dragging');
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('lostpointercapture', release);
  track.addEventListener('click', event => {
    if (moved) { event.preventDefault(); moved = false; }
  }, true);
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? 1 : -1);
      track.focus();
    }
  });
  track.addEventListener('focusin', () => { focused = true; velocity = 0; });
  track.addEventListener('focusout', event => { focused = track.contains(event.relatedTarget); });
  hero.querySelector('.chic-hero-prev').addEventListener('click', () => step(1));
  hero.querySelector('.chic-hero-next').addEventListener('click', () => step(-1));
  pause.addEventListener('click', () => { paused = !paused; velocity = 0; updatePause(); });
  reduced.addEventListener('change', event => { paused = event.matches; velocity = 0; updatePause(); });
  new ResizeObserver(resize).observe(track);
  document.addEventListener('visibilitychange', () => { lastFrame = 0; });
  updatePause(); resize();
  frame = requestAnimationFrame(tick);
})();
