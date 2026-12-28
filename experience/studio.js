(function () {
  'use strict';
  const section = document.getElementById('studio-journey');
  if (!section || !window.StudioJourney) return;
  const { clamp, sample } = window.StudioJourney;
  const $ = selector => document.querySelector(selector);
  const canvas = $('#studio-canvas');
  const range = $('#studio-position');
  const enter = $('#studio-enter');
  const motion = $('#studio-motion');
  const intro = $('.studio-intro');
  const project = $('#studio-project');
  const location = $('#studio-location');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width:760px)');
  let engine, frame = 0, lastTime = 0, target = 0, current = 0, paused = false, visible = true, failed = false, controlTravel = false;
  let start = 0, distance = 1, x = 0, y = 0, aimX = 0, aimY = 0, lastChapter = '';
  const debug = new URLSearchParams(window.location.search).has('studio-debug');
  let intervals = [];
  const active = () => !document.hidden && visible && !failed;
  const animated = () => !paused && !preference.matches;
  function measure() {
    const nav = $('.nav').getBoundingClientRect().height;
    start = section.getBoundingClientRect().top + scrollY - nav;
    distance = Math.max(1, section.offsetHeight - $('.studio-viewport').offsetHeight);
  }
  function updateInterface(pose) {
    section.style.setProperty('--intro-opacity', pose.intro.toFixed(3));
    intro.inert = pose.intro < .2;
    intro.setAttribute('aria-hidden', String(pose.intro < .2));
    project.hidden = !pose.inside;
    range.value = Math.round(pose.progress * 100);
    range.setAttribute('aria-valuetext', pose.chapter);
    enter.textContent = pose.inside ? 'Restart journey' : 'Continue the story';
    section.dataset.position = pose.progress.toFixed(3);
    section.dataset.chapter = pose.chapterIndex;
    document.getElementById('story-caption').textContent = pose.chapter;
    document.getElementById('story-detail').textContent = ['A notebook. A sketch. A possibility.','Illustrative purchase only. No payment is taken.','Your business, audience and creative preferences.','Your idea travels into 2B1.','A discovery session aligns the vision.','Layouts, typography and interactions take shape.','Your private first draft is ready.','Two consolidated revision rounds, then approval.','It started with an idea. What will yours become?'][pose.chapterIndex];
    const boundary = Math.min(Math.abs(pose.progress-1/3),Math.abs(pose.progress-2/3));
    section.style.setProperty('--portal',Math.max(0,1-boundary/.018));
    if (lastChapter !== pose.chapter) { location.textContent = pose.chapter; lastChapter = pose.chapter; }
  }
  function tick(now) {
    frame = 0;
    if (!active()) { lastTime = 0; return; }
    const rawDelta = lastTime ? now - lastTime : 0;
    const delta = rawDelta ? Math.min(70, rawDelta) : 16.7; lastTime = now;
    if (debug && controlTravel && rawDelta) intervals.push(Number(rawDelta.toFixed(2)));
    const amount = animated() ? 1 - Math.exp(-delta / (controlTravel ? 330 : 65)) : 1;
    current += (target - current) * amount;
    x += (aimX - x) * amount; y += (aimY - y) * amount;
    if (Math.abs(target - current) < .0005) current = target;
    const pose = sample(current, phone.matches);
    updateInterface(pose); engine?.render(pose, animated() ? [x, y] : [0, 0]);
    if (Math.abs(target - current) > .0005 || Math.abs(x - aimX) + Math.abs(y - aimY) > .003) frame = requestAnimationFrame(tick);
    else {
      lastTime = 0; controlTravel = false;
      if (debug && intervals.length) section.dataset.frameCadence = JSON.stringify(intervals);
    }
  }
  function wake() { if (!frame && active()) frame = requestAnimationFrame(tick); }
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
  function fail() {
    failed = true; stop(); engine?.dispose(); section.dataset.failed = 'true';
    section.dataset.ready = 'false'; enter.textContent = 'Explore our work â†˜';
    location.textContent = 'Explore the projects below'; intro.inert = false; intro.removeAttribute('aria-hidden');
    section.style.setProperty('--intro-opacity', '1'); project.hidden = true;
  }
  function scrollProgress() {
    if (animated()) target = clamp((scrollY - start) / distance);
    wake();
  }
  function go(value) {
    if (failed) { $('#work').scrollIntoView({ behavior: 'auto' }); return; }
    const p = clamp(value);
    if (animated()) { intervals = []; controlTravel = true; target = p; scrollTo({ top: start + p * distance, behavior: 'instant' }); wake(); }
    else { target = current = p; scrollTo({ top: start, behavior: 'instant' }); wake(); }
  }
  enter.addEventListener('click', () => go(current > .94 ? 0 : Math.min(1,(Math.floor(current*9)+1.15)/9)));
  range.addEventListener('input', () => {
    const p = Number(range.value) / 100; controlTravel = false;
    target = current = p;
    if (animated()) scrollTo({ top: start + p * distance, behavior: 'instant' });
    wake();
  });
  function syncMotion() {
    section.dataset.motion = animated() ? 'enabled' : 'paused';
    document.body.dataset.motion = section.dataset.motion;
    motion.setAttribute('aria-pressed', String(paused)); motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    if (!animated()) { target = current; x = y = aimX = aimY = 0; }
    measure(); wake();
  }
  motion.addEventListener('click', () => { paused = !paused; syncMotion(); });
  preference.addEventListener('change', syncMotion);
  addEventListener('scroll', scrollProgress, { passive: true });
  addEventListener('wheel', () => { controlTravel = false; }, { passive: true });
  addEventListener('touchstart', () => { controlTravel = false; }, { passive: true });
  addEventListener('resize', () => { measure(); scrollProgress(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else wake(); });
  $('.studio-viewport').addEventListener('pointermove', event => {
    canvas.style.cursor = current >= .83 && engine?.hitDisplay(event.clientX, event.clientY) ? 'pointer' : '';
    if (!animated() || event.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    aimX = (event.clientX - rect.left) / rect.width - .5;
    aimY = -((event.clientY - rect.top) / rect.height - .5); wake();
  });
  $('.studio-viewport').addEventListener('pointerleave', () => { aimX = aimY = 0; wake(); });
  canvas.addEventListener('click', event => {
    if (current >= .83 && engine?.hitDisplay(event.clientX, event.clientY)) $('#studio-open').click();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; if (visible) wake(); else stop();
  }).observe(section);
  measure(); syncMotion(); scrollProgress();
  // Defer the renderer until ordinary HTML has painted. Failure never blocks the offer.
  requestAnimationFrame(() => import('./studio-renderer.js?v=idea1').then(module => {
    engine = module.createStudio(canvas, wake, fail); section.dataset.ready = 'true'; wake();
  }).catch(fail));

  const dialog = $('#studio-dialog');
  const slot = $('#studio-video-slot');
  const poster = $('#studio-poster');
  const play = $('#studio-play');
  const error = $('#studio-media-error');
  const formats = [...document.querySelectorAll('[data-studio-device]')];
  let device = phone.matches ? 'mobile' : 'desktop', generation = 0;
  function unload() {
    generation++;
    const video = slot.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); video.remove(); }
  }
  function selectDevice(value) {
    unload(); device = value;
    formats.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.studioDevice === device)));
    poster.src = `/experience/media/mazerance-${device}.jpg`;
    poster.alt = `Mazerance ${device} project preview`;
    poster.hidden = false; play.hidden = false; error.hidden = true;
    play.setAttribute('aria-label', `Play Mazerance ${device} in the studio`);
  }
  $('#studio-open').addEventListener('click', () => {
    document.dispatchEvent(new Event('experience:stop-media'));
    selectDevice(device); dialog.showModal();
  });
  $('#studio-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  } });
  dialog.addEventListener('close', () => { unload(); $('#studio-open').focus({ preventScroll: true }); });
  formats.forEach(button => button.addEventListener('click', () => selectDevice(button.dataset.studioDevice)));
  play.addEventListener('click', async () => {
    unload(); const token = generation;
    const video = document.createElement('video');
    video.controls = true; video.playsInline = true; video.muted = true; video.defaultMuted = true; video.preload = 'none';
    video.src = `/experience/media/mazerance-${device}.mp4`; video.poster = poster.src;
    video.setAttribute('aria-label', `Mazerance ${device} website recording`);
    video.addEventListener('error', () => {
      if (token !== generation) return;
      unload(); poster.hidden = false; play.hidden = false; error.hidden = false;
      error.textContent = 'The recording could not load. Try again, or explore the project gallery below.';
    });
    slot.append(video); poster.hidden = true; play.hidden = true; error.hidden = true;
    try { await video.play(); }
    catch (_) { if (token === generation) { play.hidden = false; } }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) slot.querySelector('video')?.pause(); });
  document.addEventListener('experience:stop-studio-media', unload);
})();
