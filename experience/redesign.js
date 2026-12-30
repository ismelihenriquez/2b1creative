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
  const animatedSections = $$('.site-study,.process-section');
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

  // Swap only the chosen print. Keep the preceding one visible until decoding finishes.
  const board = $('.proof-print');
  let ticket = 0;
  $$('.scope-list details').forEach(row => row.addEventListener('toggle', async () => {
    if (!row.open) return;
    const request = ++ticket;
    const photo = new Image();
    photo.alt = '';
    photo.src = '/experience/media/' + row.dataset.frame;
    try { await photo.decode(); } catch { return; }
    if (request !== ticket) return;
    $('img', board).replaceWith(photo);
    $('span', board).textContent = row.dataset.caption;
    const specimen = $('.specimen');
    specimen.dataset.brand = row.dataset.brand || 'Solana';
    $('i', specimen).textContent = specimen.dataset.brand;
  }));

  const sample = $('.sample-site');
  if (sample) {
    const pages = $$('button[data-page]', sample);
    $('.sample-action', sample).addEventListener('click', () => {
      const ritual = $('button[data-page="ritual"]', sample);
      ritual.click();
      ritual.focus({preventScroll:true});
    });
    pages.forEach(page => page.addEventListener('click', () => {
      sample.dataset.page = page.dataset.page;
      pages.forEach(other => other.setAttribute('aria-pressed', String(page === other)));
      $$('[data-view]', sample).forEach(view => view.hidden = view.dataset.view !== page.dataset.page);
      $('[data-page-caption]', sample).textContent = page.dataset.page === 'home'
        ? 'Immersive homepage' : 'Supporting page / ' + page.textContent;
    }));
  }

  const menu = $('.nav-menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      menu.click();
      menu.focus();
    }
  });

})();
