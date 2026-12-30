/* What a visitor chooses: the tier buttons, the email form, and an anonymous count of both.
   Events go to window.dataLayer and nowhere else. Never put a name, an email or typed text in one. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = (event, detail) => (window.dataLayer = window.dataLayer || []).push({ event, ...detail });
const PAY = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/;

/* One payment link per tier, from promo-config.json. A tier without one says so and takes an email instead. */
const links = {}, dialog = $('#checkout'), form = $('form', dialog);
const config = fetch('/experience/promo-config.json').then(r => r.json()).then(({ stripeLinks }) => {
  for (const button of $$('[data-tier]')) {
    const { tier } = button.dataset, link = stripeLinks[tier];
    if (typeof link !== 'string' || !PAY.test(link)) continue;
    links[tier] = link;
    $(`[data-soon="${tier}"]`).hidden = true;
    button.removeAttribute('aria-describedby');
  }
}).catch(() => {});
$$('[data-tier]').forEach(button => button.addEventListener('click', async () => {
  const { tier } = button.dataset;
  await Promise.race([config, new Promise(done => setTimeout(done, 1500))]);
  if (links[tier]) { track('checkout_started', { tier }); return location.assign(links[tier]); }
  form.elements.tier.value = tier;
  $('[data-tier-name]', dialog).textContent = button.textContent.replace('Start with ', '');
  if (!dialog.open) dialog.showModal();
}));
form.addEventListener('submit', () => track('email_interest', { tier: form.elements.tier.value }));

document.addEventListener('click', e => {
  const hit = s => e.target.closest(s), category = () => e.target.closest('.exhibit').dataset.category;
  if (hit('[data-watch]')) track('showroom_open', { category: category(), view: 'recording' });
  else if (hit('[data-concept]')) track('showroom_open', { category: category(), view: 'concept' });
  else if (hit('.exhibit a')) track('live_site_open', { category: category() });
  else if (hit('a[href*="calendly.com"]')) track('call_link_click', { chapter: hit('section').id });
});
$$('.folds details').forEach((row, i) => row.addEventListener('toggle', () => { if (row.open) track('faq_open', { question: i + 1 }); }));
new IntersectionObserver(([entry], watcher) => {
  if (entry.isIntersecting) { watcher.disconnect(); track('offer_view', {}); }
}).observe($('.tickets'));
})();
