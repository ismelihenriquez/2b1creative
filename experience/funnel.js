// Only anonymous events. Payment and capacity are reconciled in Stripe by the team.
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = (event, detail) => (window.dataLayer = window.dataLayer || []).push({ event, ...detail });

const {packages, availability} = window.offer;
const dialog = $('#checkout'), pay = $('#agreement'), wait = $('#interest');
const buttons = $$('[data-tier]');
let config, selected, version = 0, busy = false;
function paint() {
  const state = availability(config);
  const {status, total, left} = state;
  const active = status === 'active';
  const message = active ? left + ' out of ' + total + ' spots left' :
    status === 'sold' ? 'Sold out' : status === 'expired' ? 'Offer ended' : 'Checkout unavailable';
  for (const el of $$('[data-spots]')) {
    el.textContent = el.dataset.spots === 'bar' ? message :
      active ? 'Year-end offer · ' + message + ' · Ends Dec 31, 2026 at 11:59 pm ET or at sellout' :
      message + ' · Join the free waitlist';
  }
  $('.tear').replaceChildren(...Array.from({length:total || 0}, (_, i) => {
    const dot = document.createElement('i');
    if (i >= left) { dot.className = 'sold'; dot.style.setProperty('--n', total - i - 1); }
    return dot;
  }));
  for (const b of buttons) {
    b.disabled = false;
    b.textContent = active ? 'Claim ' + packages[b.dataset.tier].name : 'Join free waitlist';
  }
  for (const a of $$('a.button[href="#offer"]')) a.textContent = active ? 'Claim My Spot' : 'Join waitlist';
  $('.bar b').textContent = active ? 'From $1,500' : 'Free waitlist';
  $('.sub').textContent = active ? 'Custom interactive websites from $1,500. One upfront payment.' : 'Custom interactive websites. Join the free waitlist for future availability.';
  if (selected) {
    const p = packages[selected];
    wait.hidden = active;
    pay.hidden = !active;
    $('#checkout-title').textContent = active ? p.name + ' · ' + p.price : 'Join the waitlist';
    $('#checkout-copy').textContent = active ? p.scope + ' Estimated delivery in ' + p.estimate + ' from confirmed production start. One upfront payment in USD.' :
      message + '. Get an email if a spot opens. No charge, reservation or enrollment.';
    wait.elements.tier.value = selected;
  }
  return state;
}
async function refresh() {
  const id = ++version;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  let data;
  try {
    const response = await fetch('/experience/promo-config.json', {cache:'no-store', signal:controller.signal});
    if (response.ok) data = await response.json();
  } catch { /* unavailable is never permission to charge */ }
  finally { clearTimeout(timeout); }
  if (id !== version) return;
  config = data;
  return paint();
}
buttons.forEach(button => button.addEventListener('click', () => {
  selected = button.dataset.tier;
  pay.reset();
  paint();
  dialog.showModal();
}));
dialog.addEventListener('close', () => { selected = null; });
pay.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !selected || !pay.reportValidity()) return;
  busy = true;
  const tier = selected;
  const submit = $('button', pay);
  submit.disabled = true;
  const state = await refresh();
  busy = submit.disabled = false;
  if (!dialog.open || selected !== tier || state?.status !== 'active' || !pay.reportValidity()) return;
  track('checkout_started', {tier});
  location.assign(state.links[tier]);
});
wait.addEventListener('submit', () => track('waitlist', {tier:selected}));
refresh();
setInterval(() => { if (!document.hidden && !busy && !dialog.open) refresh(); }, 60000);
setInterval(() => {
  if (config && availability(config).status === 'expired' && buttons[0].textContent.startsWith("Claim")) paint();
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !busy && !dialog.open) refresh(); });
document.addEventListener('click', e => {
  const hit = s => e.target.closest(s), category = () => e.target.closest('.exhibit').dataset.category;
  if (hit('[data-watch]')) track('showroom_open', { category: category(), view: 'recording' });
  else if (hit('[data-concept]')) track('showroom_open', { category: category(), view: 'concept' });
  else if (hit('.exhibit a')) track('live_site_open', { category: category() });
});
$$('.folds details').forEach((row, i) => row.addEventListener('toggle', () => { if (row.open) track('faq_open', { question: i + 1 }); }));
new IntersectionObserver(([entry], watcher) => {
  if (entry.isIntersecting) { watcher.disconnect(); track('offer_view', {}); $('.tear').classList.add('torn'); }
}).observe($('.tickets'));
})();
