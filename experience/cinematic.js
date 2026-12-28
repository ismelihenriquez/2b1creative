(function () {
  'use strict';
  const scene = document.getElementById('world-scene');
  if (!scene || !window.ExperienceMotion) return;
  const { progress, ease, follow } = window.ExperienceMotion;
  const range = document.getElementById('dimension-control');
  const demo = document.getElementById('scene-demo');
  const toggle = document.getElementById('motion-toggle');
  const status = document.getElementById('scene-status');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, visible = true, frame = 0, previous = 0, started = null;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  const enabled = () => !paused && !preference.matches && !document.hidden && visible;
  const diagnostic = new URLSearchParams(location.search).has('motion-debug');
  let intervals = [];
  function setDepth(value) {
    range.value = Math.round(value * 100);
    range.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function finish(message) {
    started = null;
    demo.textContent = 'Replay the transformation';
    demo.setAttribute('aria-pressed', 'false');
    status.textContent = message;
    if (diagnostic) scene.dataset.frameIntervals = JSON.stringify(intervals);
  }
  function stop(message) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; previous = 0;
    if (started !== null) finish(message);
    x = y = targetX = targetY = 0;
    scene.style.setProperty('--pointer-x', '0deg');
    scene.style.setProperty('--pointer-y', '0deg');
  }
  function tick(now) {
    frame = 0;
    if (!enabled()) { stop('Motion paused. Adjust the slider to explore.'); return; }
    const elapsed = previous ? now - previous : 0;
    if (diagnostic && previous && started !== null) intervals.push(Number(elapsed.toFixed(2)));
    previous = now;
    x = follow(x, targetX, elapsed); y = follow(y, targetY, elapsed);
    scene.style.setProperty('--pointer-x', `${x.toFixed(3)}deg`);
    scene.style.setProperty('--pointer-y', `${y.toFixed(3)}deg`);
    if (started !== null) {
      const p = progress(now, started, 3200);
      setDepth(ease((p - .16) / .74));
      if (p === 1) finish('From a flat website to an immersive experience.');
    }
    if (started !== null || Math.abs(x - targetX) + Math.abs(y - targetY) > .015) frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  function wake() { if (!frame && enabled()) frame = requestAnimationFrame(tick); }
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !enabled()) return;
    const box = scene.getBoundingClientRect();
    targetX = ((event.clientX - box.left) / box.width - .5) * 9;
    targetY = -((event.clientY - box.top) / box.height - .5) * 7;
    wake();
  });
  scene.addEventListener('pointerleave', () => { targetX = targetY = 0; wake(); });
  demo.addEventListener('click', () => {
    if (started !== null) { stop('Transformation stopped. Adjust the slider to explore.'); return; }
    if (!enabled()) { setDepth(Number(range.value) < 50 ? 1 : 0); status.textContent = 'Perspective changed without animation.'; return; }
    intervals = []; previous = 0; started = performance.now(); setDepth(0);
    demo.textContent = 'Stop transformation'; demo.setAttribute('aria-pressed', 'true');
    status.textContent = 'Transforming a conventional browser into an immersive world.';
    wake();
  });
  range.addEventListener('pointerdown', () => { if (started !== null) stop('Explore at your own pace.'); });
  range.addEventListener('keydown', () => { if (started !== null) stop('Explore at your own pace.'); });
  document.querySelectorAll('[data-scene-level]').forEach(button => button.addEventListener('click', () => { if (started !== null) stop('Perspective selected.'); }));
  function syncPreference() {
    document.body.dataset.motion = paused || preference.matches ? 'paused' : 'enabled';
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume motion' : 'Pause motion';
    if (!enabled()) {
      stop('Motion paused. Adjust the slider to explore.');
      document.querySelectorAll('.feature-art,.stage-art,#gallery-poster').forEach(element => element.getAnimations().forEach(animation => animation.cancel()));
    }
  }
  toggle.addEventListener('click', () => { paused = !paused; syncPreference(); });
  preference.addEventListener('change', syncPreference);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop('Transformation stopped while the page was hidden.'); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (!visible) stop('Explore the transformation when you return.'); }).observe(scene);
    const accents = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting || !enabled()) return;
      const art = entry.target;
      art.animate([{ transform: 'translateY(14px) rotate(-3deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
      accents.unobserve(art);
    }), { threshold: .65 });
    document.querySelectorAll('.feature-art,.stage-art').forEach(art => accents.observe(art));
  }
  syncPreference();
})();
