(function () {
  'use strict';
  if (!document.body.classList.contains('experience-microsite')) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // A real layered browser composition: range, buttons and keyboard all control the depth.
  const scene = $('#world-scene');
  const dimension = $('#dimension-control');
  function setDimension(value) {
    const level = Math.max(0, Math.min(100, Number(value)));
    dimension.value = level;
    scene.style.setProperty('--depth', level / 100);
    dimension.setAttribute('aria-valuetext', level === 0 ? 'Ordinary flat website' : level === 100 ? 'Fully immersive experience' : `${level}% dimensional`);
    $$('[data-scene-level]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.sceneLevel) === level)));
  }
  dimension.addEventListener('input', () => setDimension(dimension.value));
  $$('[data-scene-level]').forEach(button => button.addEventListener('click', () => setDimension(button.dataset.sceneLevel)));
  setDimension(dimension.value);
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const box = scene.getBoundingClientRect();
    pointerX = ((event.clientX - box.left) / box.width - .5) * 9;
    pointerY = -((event.clientY - box.top) / box.height - .5) * 7;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      scene.style.setProperty('--pointer-x', `${pointerX.toFixed(2)}deg`);
      scene.style.setProperty('--pointer-y', `${pointerY.toFixed(2)}deg`);
      pointerFrame = 0;
    });
  });
  function resetPointer() {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    scene.style.setProperty('--pointer-x', '0deg');
    scene.style.setProperty('--pointer-y', '0deg');
  }
  scene.addEventListener('pointerleave', resetPointer);
  reducedMotion.addEventListener('change', resetPointer);

  // Every section remains visible. Scroll only drives small layout accents and navigation.
  const navigation = $$('[data-section-link]');
  function activateSection(id) {
    navigation.forEach(link => {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  navigation.forEach(link => link.addEventListener('click', () => activateSection(link.hash.slice(1))));
  const watchedSections = ['work', 'included', 'process', 'pricing', 'faq'].map(id => document.getElementById(id));
  const animatedSections = $$('.hybrid-section,.process-section');
  let scrollFrame = 0;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('.nav').style.setProperty('--page-progress', max > 0 ? Math.min(1, scrollY / max) : 0);
    let current = '';
    for (const section of watchedSections) {
      if (section.getBoundingClientRect().top <= Math.max(140, innerHeight * .35)) current = section.id;
    }
    activateSection(current);
    if (!reducedMotion.matches) animatedSections.forEach(section => {
      const box = section.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) section.style.setProperty('--section-progress', Math.max(.15, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height * .25))).toFixed(3));
    });
    scrollFrame = 0;
  }
  addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }, { passive: true });
  addEventListener('resize', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }, { passive: true });
  updateScroll();
  if (location.hash === '#waitlist') $('#waitlist').open = true;

  function safeUrl(value) {
    if (!value) return '';
    try { const url = new URL(value, location.origin); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
    catch (_) { return ''; }
  }
  const tabs = $$('[data-gallery-project]');
  const deviceButtons = $$('[data-gallery-device]');
  const slot = $('#gallery-video-slot');
  const poster = $('#gallery-poster');
  const play = $('#gallery-play');
  const error = $('#gallery-error');
  const panel = $('#gallery-panel');
  const stage = $('.gallery-stage');
  let items = [];
  let project = 0;
  const phoneLayout = matchMedia('(max-width: 760px)');
  let device = phoneLayout.matches ? 'mobile' : 'desktop';
  let mediaGeneration = 0;
  play.disabled = true;
  function updateGalleryOrientation() {
    $('.project-rail').setAttribute('aria-orientation', phoneLayout.matches ? 'horizontal' : 'vertical');
  }
  updateGalleryOrientation();
  phoneLayout.addEventListener('change', updateGalleryOrientation);

  function unloadVideo() {
    mediaGeneration++;
    const video = $('video', slot);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
  }
  function renderSelection() {
    const item = items[project];
    if (!item) return;
    unloadVideo();
    if (!safeUrl(item[device]?.src)) device = safeUrl(item.desktop?.src) ? 'desktop' : 'mobile';
    const source = item[device] || {};
    const available = Boolean(safeUrl(source.src));
    tabs.forEach((tab, index) => {
      tab.setAttribute('aria-selected', String(index === project));
      tab.tabIndex = index === project ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[project].id);
    deviceButtons.forEach(button => {
      const present = Boolean(safeUrl(item[button.dataset.galleryDevice]?.src));
      button.disabled = !present;
      button.setAttribute('aria-pressed', String(button.dataset.galleryDevice === device));
    });
    $('#gallery-name').textContent = item.name;
    $('#gallery-description').textContent = item.description;
    $('#gallery-format').textContent = `Explore the ${device} experience`;
    stage.dataset.device = device;
    poster.hidden = !safeUrl(source.poster);
    if (safeUrl(source.poster)) poster.src = safeUrl(source.poster);
    poster.alt = `${item.name} ${device} website preview`;
    play.hidden = !available;
    play.disabled = !available;
    play.setAttribute('aria-label', `Play ${item.name} ${device} recording`);
    error.hidden = available;
    error.textContent = available ? '' : 'This recording has not been supplied yet.';
    const liveUrl = safeUrl(item.liveUrl);
    $('#gallery-live').hidden = !liveUrl;
    if (liveUrl) $('#gallery-live').href = liveUrl;
    else $('#gallery-live').removeAttribute('href');
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { project = index; renderSelection(); });
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key) || !items.length) return;
      event.preventDefault();
      project = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
        (index + (['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1) + tabs.length) % tabs.length;
      tabs[project].focus();
      renderSelection();
    });
  });
  deviceButtons.forEach(button => button.addEventListener('click', () => {
    device = button.dataset.galleryDevice;
    renderSelection();
  }));
  play.addEventListener('click', async () => {
    const item = items[project];
    const source = item?.[device];
    const src = safeUrl(source?.src);
    if (!src) return;
    unloadVideo();
    const generation = mediaGeneration;
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.muted = true;
    video.defaultMuted = true;
    video.preload = 'none';
    video.poster = safeUrl(source.poster);
    video.setAttribute('aria-label', `${item.name} ${device} website recording`);
    video.src = src;
    video.addEventListener('error', () => {
      if (generation !== mediaGeneration) return;
      error.hidden = false;
      error.textContent = 'This recording could not load. Try again or choose another project.';
      play.hidden = false;
      video.hidden = true;
      poster.hidden = false;
    });
    slot.append(video);
    play.hidden = true;
    poster.hidden = true;
    error.hidden = true;
    try { await video.play(); }
    catch (_) {
      if (generation !== mediaGeneration) return;
      play.hidden = false;
      poster.hidden = false;
      error.hidden = false;
      error.textContent = 'Press play to start the recording.';
    }
  });
  fetch('/experience/portfolio.json').then(response => {
    if (!response.ok) throw new Error('Portfolio unavailable');
    return response.json();
  }).then(data => {
    if (!Array.isArray(data) || data.length !== tabs.length) throw new Error('Portfolio configuration mismatch');
    items = data;
    renderSelection();
  }).catch(() => {
    error.hidden = false;
    error.textContent = 'The video gallery is temporarily unavailable. Please reload or contact hello@2b1creative.com.';
    play.hidden = true;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) $('video', slot)?.pause(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) $('video', slot)?.pause();
    });
    observer.observe($('#work'));
  }
})();
