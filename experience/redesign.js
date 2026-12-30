(function () {
  'use strict';
  if (!document.body.classList.contains('experience-microsite')) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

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
    if (!reducedMotion.matches && document.body.dataset.motion !== 'paused') animatedSections.forEach(section => {
      const box = section.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) section.style.setProperty('--section-progress', Math.max(.15, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height * .25))).toFixed(3));
    });
    scrollFrame = 0;
  }
  addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }, { passive: true });
  addEventListener('resize', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }, { passive: true });
  updateScroll();

  const filters = $('.faq-filters');
  if (filters) {
    filters.hidden = false;
    $$('[data-topic]', filters).forEach(button => button.addEventListener('click', () => {
      const topic = button.dataset.topic;
      $$('[data-topic]', filters).forEach(b => b.setAttribute('aria-pressed', String(button === b)));
      $$('.faq-grid details').forEach(row => { row.hidden = topic !== 'all' && topic !== row.dataset.subject; });
      updateScroll();
    }));
  }
  if (location.hash === '#waitlist') $('#waitlist').open = true;

})();
