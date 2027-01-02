// Only anonymous events. Payment and capacity are reconciled in Stripe by the team.
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = (event, detail) => (window.dataLayer = window.dataLayer || []).push({ event, ...detail });

const {packages, availability, remaining} = window.offer;
const dialog = $('#checkout'), pay = $('#agreement'), wait = $('#interest');
const buttons = $$('[data-tier]');
const preview = !['www.2b1creative.com','2b1creative.com'].includes(location.hostname);
const eastern = new Intl.DateTimeFormat('en-US', {
  timeZone:'America/New_York',month:'long',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'
});
const clocks = $$('.launch-time').map(el=>({el, digits:$$('b',el)}));
let config, selected, version = 0, busy = false, sync, timer;
const now = () => sync ? sync.server + performance.now() - sync.local : NaN;
function tick(deadline,time=now()) {
  if (time>=deadline) return paint();
  const values = remaining(deadline,time);
  for (const {digits} of clocks) digits.forEach((digit,i)=>{
    if (digit.textContent!==values[i]) digit.textContent=values[i];
  });
  timer=setTimeout(()=>tick(deadline), (deadline-time)%1000 || 1000);
}
function paint() {
  clearTimeout(timer);
  const time=now();
  const state = availability(config,time);
  const {status,total,deadline} = state;
  const active = status === 'active';
  const message = active ? 'Limited to ' + total + ' businesses' :
    status === 'sold' ? 'All places filled' : status === 'expired' ? 'Launch pricing ended' : 'Checkout unavailable';
  const cutoff=active ? eastern.format(deadline) : '';
  const copy = {hero:'2027 launch pricing · '+message, bar:message,
    offer:message+' across all packages. Ends '+cutoff+' or when all spots are filled, whichever comes first.',
    close:'Your business has evolved. It’s time your website did too.'};
  for (const el of $$('[data-spots]')) {
    el.textContent = active ? copy[el.dataset.spots] : message + (el.dataset.spots==='bar' ? '' : ' · Join the free waitlist');
  }
  $('[data-cutoff]').hidden=!active;
  if (active) $('[data-cutoff]').textContent='Ends '+cutoff+' or at sellout';
  for (const {el} of clocks) el.hidden=!active;
  if (active) tick(deadline,time);
  document.documentElement.classList.add("offer-ready");
  for (const b of buttons) {
    b.disabled = false;
    b.textContent = active ? 'Claim ' + packages[b.dataset.tier].name : 'Join free waitlist';
  }
  for (const a of $$('a.button[href="#offer"]')) a.textContent = active ? 'Claim My Spot' : 'Join waitlist';
  $('.bar b').textContent = active ? 'From $1,500' : 'Free waitlist';
  $('.sub').textContent = active ? 'Custom interactive websites from $1,500. One upfront payment.' : 'Custom interactive websites. Join the free waitlist for future availability.';
  if (selected) {
    const p = packages[selected];
    if (!active) pay.reset();
    wait.hidden = active;
    pay.hidden = !active;
    $('#checkout-title').textContent = active ? p.name + ' · ' + p.price : 'Join the waitlist';
    $('#checkout-copy').textContent = active ? p.scope + ' Estimated delivery in ' + p.estimate + ' from confirmed production start. One upfront payment in USD.' :
      message + '. Get an email if a spot opens. No charge, reservation or enrollment.';
    wait.elements.tier.value = selected;
    if (active && preview) {
      $('#checkout-copy').textContent += ' Preview only. Payments are disabled here.';
      $('button',pay).textContent = 'Preview only';
    }
  }
  return state;
}
async function refresh() {
  const id = ++version;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  let data, clock;
  try {
    const response = await fetch('/experience/promo-config.json', {cache:'no-store', signal:controller.signal});
    if (response.ok) {
      const server=Date.parse(response.headers.get('date'));
      const age=Number(response.headers.get('age') || 0);
      if (Number.isFinite(server) && Number.isFinite(age) && age>=0) {
        clock={server:server+age*1000,local:performance.now()};
        data=await response.json();
      }
    }
  } catch { /* unavailable is never permission to charge */ }
  finally { clearTimeout(timeout); }
  if (id !== version) return;
  config = data;
  sync = clock;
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
  if (preview) { dialog.close(); return; }
  track('checkout_started', {tier});
  location.assign(state.links[tier]);
});
wait.addEventListener('submit', () => track('waitlist', {tier:selected}));
refresh();
setInterval(() => { if (!document.hidden && !busy) refresh(); }, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else if (!busy) refresh();
});
window.addEventListener('pageshow', e=>{ if(e.persisted && !busy) refresh(); });
document.addEventListener('click', e => {
  const hit = s => e.target.closest(s), category = () => e.target.closest('.exhibit').dataset.category;
  if (hit('[data-watch]')) track('showroom_open', { category: category(), view: 'recording' });
  else if (hit('.exhibit a')) track('live_site_open', { category: category() });
});
$$('.folds details').forEach((row, i) => row.addEventListener('toggle', () => { if (row.open) track('faq_open', { question: i + 1 }); }));
new IntersectionObserver(([entry], watcher) => {
  if (entry.isIntersecting) { watcher.disconnect(); track('offer_view', {}); }
}).observe($('.tickets'));
})();
