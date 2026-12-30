/* The Experience: one scroll clock, one function per chapter. The page reads in full without this file. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, live = root.classList.contains('live');
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ramp = (n, a, b) => clamp((n - a) / (b - a));
const soft = n => n * n * (3 - 2 * n);
const mix = (a, b, t) => a + (b - a) * t;
const small = matchMedia('(max-width: 760px)');
let phone = small.matches, vh = innerHeight, vw = root.clientWidth, y = scrollY;
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());

/* ---------- the clock ---------- */
const chapters = $$('.chapter').map(el => ({ el, id: el.id, top: 0, height: 0, on: false }));
const chapter = id => chapters.find(c => c.id === id);
const pageTop = el => el.getBoundingClientRect().top + scrollY;
const untransformed = el => { let top = 0; for (let n = el; n; n = n.offsetParent) top += n.offsetTop; return top; };
function stage(id, move, size) { Object.assign(chapter(id), { move, size }); }
let frame = 0, last = 0;
function measure() {
  vh = innerHeight; vw = root.clientWidth;
  if (phone !== small.matches) { phone = small.matches; $$('.chapter [style]').forEach(el => el.style.removeProperty('transform')); }
  for (const c of chapters) { c.top = pageTop(c.el); c.height = c.el.offsetHeight; if (live) c.size?.(); c.on = true; }
  wake();
}
function tick(now) {
  frame = 0;
  const dt = last && now - last < 120 ? now - last : 16, far = Math.abs(scrollY - y);
  last = now;
  y = far < .4 || far > vh * 1.6 || !live ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt / 75));
  if (live) for (const c of chapters) {
    const enter = (y + vh - c.top) / vh, leave = (y + vh - c.top - c.height) / vh, near = enter > -.15 && leave < 1.15;
    if (c.move && (near || c.on)) c.move({ enter: clamp(enter), hold: c.height > vh ? clamp((y - c.top) / (c.height - vh)) : 0, leave: clamp(leave) });
    c.on = near;
  }
  navigate();
  if (y !== scrollY) wake();
}
function wake() { if (!frame) frame = requestAnimationFrame(tick); }
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', measure, { passive: true });

/* ---------- navigation ---------- */
const nav = $('.nav'), menu = $('.nav-menu'), links = $$('#chapters a'), bar = $('.bar');
function navigate() {
  let here = chapters[0];
  for (const c of chapters) if (c.top <= scrollY + Math.min(200, vh * .3)) here = c;
  const under = chapters.findLast(c => c.top <= scrollY + 36) || here;
  if (nav.dataset.tone !== under.el.dataset.tone) nav.dataset.tone = under.el.dataset.tone;
  for (const a of links) {
    const current = a.hash === '#' + here.id;
    if (current !== a.hasAttribute('aria-current')) current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    if (current) a.style.setProperty('--read', clamp((scrollY - here.top + vh * .3) / here.height).toFixed(3));
  }
  bar.hidden = scrollY < vh * .7 || inView.size > 0;
}
// The phone bar steps aside while another action button is on screen.
const inView = new Set(), watcher = new IntersectionObserver(entries => {
  for (const e of entries) inView[e.isIntersecting ? 'add' : 'delete'](e.target);
  navigate();
}, { threshold: .5 });
$$('[data-tier],.hero-end .button,.showroom-foot .button,.close-copy .button').forEach(b => watcher.observe(b));
let glide = 0;
const halt = () => { cancelAnimationFrame(glide); glide = 0; };
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, halt, { passive: true });
function goTo(top, done) {
  halt();
  if (!live) { scrollTo({ top, behavior: 'instant' }); return done?.(); }
  const from = scrollY, way = top - from, ms = clamp(Math.abs(way) / vh * 170, 550, 1500);
  let begin = 0;
  const step = now => {
    begin ||= now;
    const t = clamp((now - begin) / ms);
    scrollTo(0, from + way * (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
    if (t < 1) glide = requestAnimationFrame(step); else { glide = 0; done?.(); }
  };
  glide = requestAnimationFrame(step);
}
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; root.classList.remove('menu-open'); }
menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') return closeMenu();
  menu.setAttribute('aria-expanded', 'true'); menu.textContent = 'Close'; root.classList.add('menu-open');
});
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { closeMenu(); menu.focus(); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), c = a && chapter(a.hash.slice(1));
  if (!c) return;
  e.preventDefault(); closeMenu();
  history.pushState(null, '', a.hash);
  goTo(pageTop(c.el), () => { c.el.tabIndex = -1; c.el.focus({ preventScroll: true }); });
});

/* ---------- opening: the last print on the table becomes the film ---------- */
if (root.classList.contains('opening')) {
  const loader = $('#loader');
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    root.classList.add('opened');
    setTimeout(() => { root.classList.remove('opening', 'opened'); loader.remove(); }, 720);
  };
  const at = ms => new Promise(r => setTimeout(r, Math.max(0, ms - performance.now())));
  document.addEventListener('studio:warm', e => loader.style.setProperty('--drawn', e.detail));
  const ready = new Promise(r => document.addEventListener('studio:ready', r, { once: true }));
  Promise.race([Promise.all([ready, at(2000)]), at(3000)]).then(open);
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, open, { once: true, passive: true });
} else $('#loader').remove();

/* ---------- 2. showroom: walk the camera from site to site ---------- */
{
  const room = $('.room'), shows = $$('.exhibit'), kinds = $$('.kinds button'), cards = $$('.placard'), depth = 1900, last = shows.length - 1, pace = last + .45;
  const posts = [];
  if (live) for (let i = 0; i < 8; i++) {
    const p = document.createElement('div');
    p.className = 'portal'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<i></i><i></i><i></i>';
    room.prepend(p); posts.push(p);
  }
  let current = 0, rolling = null, timer = 0, near = false;
  const saver = navigator.connection?.saveData;
  // One element per recording, kept for the whole visit. Pausing never cancels a download.
  const films = new Map();
  function reel(name, options) {
    if (!films.has(name)) films.set(name, Object.assign(document.createElement('video'), { muted: true, playsInline: true, poster: `/experience/media/${name}.jpg`, src: `/experience/media/${name}.mp4` }));
    return Object.assign(films.get(name), options);
  }
  function cut() {
    clearTimeout(timer); timer = 0;
    if (!rolling) return;
    const { film, button } = rolling; rolling = null;
    film.pause(); film.classList.remove('on'); button.hidden = true;
  }
  function roll(show) {
    const slug = show.dataset.media;
    if (!slug || document.body.dataset.motion === 'paused') return;
    const film = reel(slug + '-desktop', { loop: true, controls: false, tabIndex: -1 }), button = $('[data-roll]', show);
    film.setAttribute('aria-hidden', 'true');
    film.addEventListener('playing', () => { if (rolling?.film === film) film.classList.add('on'); }, { once: true });
    rolling = { film, button, show }; button.hidden = false; button.textContent = 'Pause';
    if (film.parentNode !== $('.screen', show)) $('.screen', show).append(film);
    film.play().catch(() => { if (rolling?.film === film) cut(); });
  }
  $$('[data-roll]').forEach(b => b.addEventListener('click', () => {
    const film = rolling?.film; if (!film) return;
    if (film.paused) film.play(); else film.pause();
    b.textContent = film.paused ? 'Play' : 'Pause';
  }));
  function pick(i) {
    if (i === current) return;
    current = i; kinds.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  }
  const walkTo = i => {
    if (!live) { shows[i].tabIndex = -1; shows[i].focus({ preventScroll: true }); return shows[i].scrollIntoView({ block: 'center', behavior: 'instant' }); }
    if (phone) return room.scrollTo({ left: shows[i].offsetLeft - (room.clientWidth - shows[i].offsetWidth) / 2, behavior: 'smooth' });
    const c = chapter('showroom');
    goTo(c.top + (c.height - vh) * Math.min(1, (i + .14) / pace));
  };
  kinds.forEach((b, i) => b.addEventListener('click', () => { walkTo(i); if (phone || !live) pick(i); }));
  shows.forEach((s, i) => {
    s.addEventListener('focusin', e => { if (live && !phone && i !== current && e.target.matches(':focus-visible')) walkTo(i); });
    s.addEventListener('click', () => { if (live && !phone && i !== current) walkTo(i); });
  });
  const lean = () => shows.forEach((s, i) => {
    const off = clamp((s.offsetLeft + s.offsetWidth / 2 - room.scrollLeft - room.clientWidth / 2) / room.clientWidth, -1, 1);
    if (live) $('.set', s).style.transform = `perspective(900px) rotateY(${(-off * 32).toFixed(2)}deg) scale(${(1 - Math.abs(off) * .1).toFixed(3)})`;
    if (Math.abs(off) < .35) pick(i);
  });
  room.addEventListener('scroll', () => { if (phone) lean(); }, { passive: true });
  stage('showroom', ({ enter, hold, leave }) => {
    if (phone) {
      cut();
      shows.forEach((show, n) => { show.style.transform = `translateX(${((1 - soft(ramp(enter, .1 + n * .1, .8 + n * .1))) * 60 - leave * 18 * (n + 1)).toFixed(2)}vw)`; });
      return;
    }
    const s = Math.min(last, hold * pace), i = Math.floor(s), q = i + soft(ramp(s - i, .3, 1));
    const back = (1 - soft(ramp(enter, .2, 1))) * .55 - leave * .25;
    shows.forEach((show, n) => {
      const d = n - q + back, side = n % 2 ? 1 : -1, ahead = Math.max(0, d), past = Math.max(0, -d);
      show.style.transform = `translate3d(${(side * (Math.min(1, ahead) * .4 - past * .55) * vw).toFixed(1)}px,${(-ahead * 26).toFixed(1)}px,${(past * 1050 - ahead * depth).toFixed(1)}px) rotateY(${(-side * (Math.min(1, ahead) * 30 + past * 40)).toFixed(2)}deg)`;
      show.style.opacity = clamp(1 - ramp(past, .2, .55) - ramp(ahead, .55, .92)).toFixed(3);
      cards[n].style.opacity = (1 - ramp(Math.abs(d), .05, .2)).toFixed(3);
      show.style.pointerEvents = past > .3 || ahead > .8 ? 'none' : '';
      show.classList.toggle('away', Math.abs(d) > .12);
    });
    const travel = (q - back) * depth;
    posts.forEach((p, n) => {
      const z = ((n * 800 + travel) % 6400) - 5600;
      p.style.transform = `translate3d(0,0,${z.toFixed(1)}px)`;
      p.style.opacity = (ramp(z, -5600, -3400) * (1 - ramp(z, 100, 700))).toFixed(3);
    });
    pick(Math.round(q));
    near = enter > .9 && leave < .3 && Math.abs(q - Math.round(q)) < .03;
    if (rolling && (!near || rolling.show !== shows[current])) cut();
    if (near && !rolling && !timer && !saver) timer = setTimeout(() => { timer = 0; if (near && !rolling) roll(shows[current]); }, 420);
  });
  // The full recording, on a computer or a phone, or the concept at full size. One at a time, only when asked.
  const viewer = $('#viewer'), slot = $('.reel-slot'), sizes = $$('[data-size]'), sample = $('.sample'), home = sample.parentNode;
  let slug = '';
  const empty = () => { $('video', slot)?.pause(); if (slot.contains(sample)) home.append(sample); slot.replaceChildren(); };
  function open(button) {
    cut(); empty(); $('#viewer-name').textContent = button.dataset.name;
    sizes[0].parentNode.hidden = 'concept' in button.dataset; viewer.showModal();
  }
  function show(size) {
    empty();
    sizes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
    const film = reel(slug + '-' + size, { controls: true, loop: false, tabIndex: 0 });
    film.removeAttribute('aria-hidden'); film.setAttribute('aria-label', $('#viewer-name').textContent + ' recording');
    slot.dataset.size = size; slot.append(film); if (live) film.play().catch(() => {});
  }
  $$('[data-watch]').forEach(b => b.addEventListener('click', () => { slug = b.dataset.watch; open(b); show(phone ? 'mobile' : 'desktop'); }));
  $('[data-concept]').addEventListener('click', e => { open(e.currentTarget); slot.dataset.size = 'concept'; slot.append(sample); });
  sizes.forEach(b => b.addEventListener('click', () => show(b.dataset.size)));
  viewer.addEventListener('close', () => { empty(); measure(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cut(); else wake(); });
  // Solana, the concept: a small working site.
  const pages = $$('button[data-page]', sample);
  pages.forEach(b => b.addEventListener('click', () => {
    sample.dataset.page = b.dataset.page;
    pages.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    $$('[data-view]', sample).forEach(v => { v.hidden = v.dataset.view !== b.dataset.page; });
  }));
}

/* ---------- 3. the gap: the scroll distance is the money, to scale ---------- */
{
  const ruler = $('.ruler'), canvas = $('canvas', ruler), pen = canvas.getContext('2d'), reading = $('.reading'), fill = $('.fill', ruler);
  const tags = $$('.tag', ruler).map(el => ({ el, price: +el.dataset.price })), lines = $$('.gap-line span');
  const money = n => '$' + Math.round(n).toLocaleString('en-US'), top = 11000;
  let w = 0, h = 0, from = 0, length = 1;
  function say(name) { lines.forEach(l => l.classList.toggle('said', l.dataset.from === name)); }
  stage('gap', ({ enter, hold, leave }) => {
    if (phone) {
      const at = clamp((y + vh * .56 - from) / length) * 11600;
      fill.style.transform = `scaleY(${(at / 11600).toFixed(4)})`;
      reading.textContent = money(Math.min(top, at));
      reading.style.transform = `scale(${(1 + ramp(at, 3000, 6200) * 1.5 * (1 - ramp(at, 8400, 10000))).toFixed(3)})`;
      for (const { el, price } of tags) {
        const t = soft(ramp(at, price - 1300, price - 100));
        el.style.transform = `translateX(${((1 - t) * 70 - ramp(at, price + 200, price + 5000) * 40).toFixed(1)}px) rotate(${((1 - t) * 5).toFixed(2)}deg)`;
        el.style.opacity = mix(.25, 1, t).toFixed(3);
      }
      return say(at > 10200 ? 'studio' : at > 1850 && at < 3200 ? 'shop' : 'us');
    }
    // $0 to our price, on to the template shop, the long empty run, then the whole line at once.
    const at = 1500 * soft(ramp(hold, .02, .18)) + 500 * soft(ramp(hold, .25, .33)) + 9000 * soft(ramp(hold, .4, .74));
    const out = soft(ramp(hold, .78, .94)), wide = w / 4000, fit = w * .76 / top, scale = wide * (fit / wide) ** out;
    const anchor = mix(w * .3 + (top - at) * wide, w * .92, out), x = d => anchor - (top - d) * scale;
    pen.clearRect(0, 0, w, h);
    const base = 26;
    pen.fillStyle = '#1254b8'; pen.fillRect(x(1500), base - 7, 1500 * scale, 14);
    for (const d of [1500, 2000, 3000]) pen.fillRect(x(d) - 2, base - 15, 4, 30); // the three launch prices
    pen.fillStyle = '#101010'; pen.fillRect(Math.max(0, x(0)), base - 1.5, Math.min(w, x(top)) - Math.max(0, x(0)), 3);
    pen.font = '500 15px Inter, sans-serif'; pen.textAlign = 'center';
    const each = scale * 100 > 7 ? 100 : 500;
    for (let d = 0; d <= top; d += each) {
      const p = x(d); if (p < -60 || p > w + 60) continue;
      const big = d % 1000 === 0;
      pen.fillRect(p - (big ? 1.25 : .5), base, big ? 2.5 : 1, big ? 26 : d % 500 === 0 ? 18 : 10);
      if (big && (d % 2000 === 1000 || scale * 1000 > 74)) pen.fillText(money(d), p, base + 46);
    }
    for (const { el, price } of tags) {
      const near = out || soft(1 - ramp(Math.abs(at - price), 400, 2600));
      el.style.transform = `translate3d(${x(price).toFixed(1)}px,${((1 - soft(ramp(enter, .5, 1))) * -120).toFixed(1)}px,0) scale(${mix(.86, 1, near).toFixed(3)}) rotate(${((1 - near) * (price === 2000 ? 4 : -4)).toFixed(2)}deg)`;
    }
    // The big number ends where our price does: under the blue stretch of the line.
    const ours = out > .5;
    reading.classList.toggle('ours', ours); reading.textContent = money(ours ? 1500 : at);
    reading.style.transform = `translate3d(${(ours ? x(1500) : w * .3).toFixed(1)}px,${(-leave * 60).toFixed(1)}px,0)`;
    reading.style.opacity = (1 - ramp(out, 0, .3) + ramp(out, .7, 1)).toFixed(3);
    say(out > .5 ? 'us' : at > 6000 ? 'studio' : at > 1750 ? 'shop' : 'us');
  }, () => {
    w = ruler.clientWidth; h = 90;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (!phone) { canvas.width = w * dpr; canvas.height = h * dpr; pen.setTransform(dpr, 0, 0, dpr, 0, 0); }
    from = untransformed(ruler); length = ruler.offsetHeight;
  });
}

/* ---------- 4. how it works: prints land on the pile, days fill the track ---------- */
{
  const list = $('.steps'), steps = $$('.step').map(el => ({ el, print: $('.step-print', el), text: $('.step-text', el), top: 0 }));
  const days = [0, 3, 4, 9, 13, 14], ends = days.length - 1, track = $('.ticks b'), stops = $('.stops'), buttons = $$('.stops button');
  const tilt = [-4, 3, 0, -2, 4, -1.5], card = $('.card'), marks = $$('.marked path');
  let listTop = 0, listHeight = 1, shown = -1;
  stops.hidden = !live;
  const toStep = i => { const c = chapter('how'); goTo(c.top + (c.height - vh) * (i + .4) / days.length); };
  buttons.forEach((b, i) => b.addEventListener('click', () => toStep(i)));
  steps.forEach(({ el }, i) => el.addEventListener('focusin', () => { if (live && !phone && i !== shown) toStep(i); }));
  const near = t => card.style.setProperty('--near', t.toFixed(3));
  const sketch = t => marks.forEach((m, i) => { m.style.strokeDashoffset = (1 - ramp(t, i * .5, i * .5 + .5)).toFixed(3); });
  stage('how', ({ enter, hold, leave }) => {
    if (phone) {
      list.style.setProperty('--fill', clamp((y + vh * .62 - listTop) / listHeight).toFixed(4));
      steps.forEach(({ print, top }, i) => {
        const seen = (y + vh - top) / vh, t = soft(ramp(seen, .02, .5));
        if (!print) return near(ramp(seen, .05, .4));
        print.style.transform = `translate3d(${((1 - t) * (i % 2 ? 30 : -30)).toFixed(1)}vw,${((1 - t) * 50 - ramp(seen, .7, 1.5) * 22).toFixed(1)}px,0) rotate(${mix(i % 2 ? 14 : -14, tilt[i] * .6, t).toFixed(2)}deg)`;
        if (i === 4) sketch(ramp(seen, .4, .8));
      });
      return;
    }
    const s = hold * days.length, now = Math.min(ends, Math.floor(s + .06));
    steps.forEach(({ print, text, el }, i) => {
      const land = i ? soft(ramp(s, i - .28, i + .12)) : soft(ramp(enter, .35, .95));
      if (print) {
        print.style.transform = `translate3d(${((1 - land) * (i % 2 ? 46 : -46)).toFixed(2)}vw,${((1 - land) * -70 - leave * (i + 1) * 5).toFixed(2)}vh,0) rotate(${mix(i % 2 ? 26 : -26, tilt[i], land).toFixed(2)}deg)`;
        print.style.opacity = ramp(land, 0, .1).toFixed(3);
      }
      const come = i ? ramp(s, i - .02, i + .12) : 1, go = i < ends ? ramp(s, i + .84, i + .98) : 0;
      text.style.opacity = (come * (1 - go)).toFixed(3);
      text.style.transform = `translate3d(0,${((1 - come) * 46 - go * 46).toFixed(1)}px,0)`;
      el.classList.toggle('here', i === now);
    });
    const leg = Math.min(ends, Math.floor(s + .3)), day = s < .7 ? 0 : mix(days[Math.max(0, leg - 1)], days[leg], soft(ramp(s, leg - .3, leg + .1)));
    track.style.transform = `scaleX(${(day / 14).toFixed(4)})`;
    near(ramp(s, 1.9, 2.2)); sketch(ramp(s, 4.12, 4.7));
    if (now !== shown) { shown = now; buttons.forEach((b, i) => i === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  }, () => { listTop = untransformed(list); listHeight = list.offsetHeight; steps.forEach(s => { s.top = untransformed(s.el); }); });
  // The visitor plays the approval: a click on the button, or straight on the card.
  const stamp = $('[data-stamp]'), said = $('.stamped');
  const press = () => {
    const on = card.classList.toggle('approved');
    stamp.textContent = on ? 'Lift the stamp' : 'Stamp the sample card';
    said.textContent = on ? 'Approved. Work starts here, and refunds end here.' : '';
  };
  stamp.addEventListener('click', press);
  $('.approve').addEventListener('click', () => { if (!live || phone || shown === 1 || shown === 2) press(); });
  const tip = $('.tip'), ask = $('button', tip);
  const tell = open => { ask.setAttribute('aria-expanded', String(open)); };
  ask.addEventListener('click', () => tell(ask.getAttribute('aria-expanded') !== 'true'));
  ask.addEventListener('blur', () => tell(false));
  tip.addEventListener('keydown', e => { if (e.key === 'Escape') tell(false); });
}

/* ---------- 5. the offer: three tickets dealt from one stack ---------- */
{
  const tickets = $$('.ticket').map(el => ({ el, x: 0, top: 0 }));
  stage('offer', ({ enter, leave }) => tickets.forEach(({ el, x, top }, i) => {
    if (phone) {
      const seen = (y + vh - top) / vh, t = soft(ramp(seen, 0, .45)), side = i % 2 ? -1 : 1;
      el.style.transform = `translate3d(${((1 - t) * side * 26).toFixed(2)}vw,${(-ramp(seen, 1, 2) * 26).toFixed(1)}px,0) rotate(${((1 - t) * side * 9).toFixed(2)}deg)`;
      return;
    }
    const t = soft(ramp(enter, .2, .92)), turn = [-10, 2, 12][i];
    el.style.transform = `translate3d(${((1 - t) * x).toFixed(1)}px,${((1 - t) * 150 - leave * [70, 170, 20][i]).toFixed(1)}px,0) rotate(${((1 - t) * turn + leave * [-3, 0, 3][i]).toFixed(2)}deg)`;
  }), () => {
    const box = $('.tickets'), middle = box.offsetWidth / 2;
    tickets.forEach(t => { t.x = middle - t.el.offsetLeft - t.el.offsetWidth / 2; t.top = untransformed(t.el); });
  });
  $$('dialog').forEach(d => {
    $$('[data-shut]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });
}

/* ---------- 6. the promise: one statement in the light at a time ---------- */
{
  const beam = $('.beam'), lean = [2.5, -3, -2], vows = $$('.vow').map((el, i) => {
    const h = $('h3', el), words = h.textContent.split(' '), slip = $('.slip', el);
    if (!live) return { el, words: [] };
    el.addEventListener('focusin', () => { const c = chapter('promise'); if (el.style.pointerEvents) goTo(c.top + (c.height - vh) * (i + .5) / 3); });
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = words.map(w => `<span aria-hidden="true">${w}</span>`).join(' ');
    return { el, slip, words: $$('span', h), rest: $('p', el) };
  });
  stage('promise', ({ enter, hold, leave }) => {
    const s = hold * 3;
    vows.forEach(({ el, slip, words, rest }, i) => {
      const come = i ? ramp(s, i - .08, i + .24) : ramp(enter, .35, .95), go = i < 2 ? soft(ramp(s, i + .78, i + .93)) : leave * .6;
      words.forEach((w, n) => {
        const t = soft(ramp(come * (words.length + 3), n, n + 3));
        w.style.opacity = t.toFixed(3); w.style.transform = `translate3d(0,${((1 - t) * 38).toFixed(1)}px,0)`;
      });
      rest.style.opacity = ramp(come, .7, 1).toFixed(3);
      // The paper that backs the promise slides down the beam, then its lines are ticked.
      const t = soft(ramp(come, .3, .9));
      slip.style.transform = `translate3d(0,${((1 - t) * -70).toFixed(1)}vh,0) rotate(${(lean[i] + (1 - t) * lean[i] * 9).toFixed(2)}deg) scale(${mix(.4, 1, t).toFixed(3)})`;
      slip.style.setProperty('--drawn', ramp(i < 2 ? s : s + leave, i + .2, i + .6).toFixed(3));
      el.style.pointerEvents = come > .5 && go < .5 ? '' : 'none';
      el.style.opacity = (come > 0 ? 1 - go : 0).toFixed(3);
      el.style.transform = `translate3d(0,${(-go * 60).toFixed(1)}px,0) scale(${(1 + go * .16).toFixed(3)})`;
    });
    beam.style.transform = `rotate(${mix(-22, 22, (enter + s + leave) / 5).toFixed(2)}deg)`;
    beam.dataset.reel = Math.min(2, Math.floor(s + .1));
  });
}

/* ---------- 7. questions: rows unfold, the star draws itself ---------- */
{
  const rows = $$('.folds details').map(el => ({ el, top: 0 })), star = $('.scribble');
  stage('questions', ({ enter, leave }) => {
    rows.forEach(({ el, top }) => {
      const t = soft(ramp((y + vh - top) / vh, 0, .24));
      el.style.transform = `perspective(900px) rotateX(${((1 - t) * -70).toFixed(2)}deg)`; el.style.opacity = mix(.15, 1, t).toFixed(3);
    });
    star.style.setProperty('--drawn', ramp(enter, .4, 1).toFixed(3));
    star.style.transform = `rotate(${(enter * 26 + leave * 70 - 20).toFixed(2)}deg)`;
  }, () => rows.forEach(r => { r.top = untransformed(r.el); }));
}

/* ---------- 8. close: one print grows into the last frame, with the visitor's name on the sign ---------- */
{
  const sign = $('.sign'), name = $('b', sign), field = $('#sign-name'), looks = 4;
  function fit() {
    let size = sign.clientHeight * .56;
    do name.style.fontSize = (size *= .94) + 'px'; while (size > 9 && (name.scrollWidth > name.clientWidth + 1 || name.offsetHeight > sign.clientHeight * .6));
  }
  field.addEventListener('input', () => { name.textContent = field.value.trim() || 'Your name here'; fit(); });
  field.addEventListener('keydown', e => { if (e.key === 'Enter') field.blur(); });
  $('[data-restyle]').addEventListener('click', () => { sign.dataset.look = (+sign.dataset.look + 1) % looks; fit(); });
  addEventListener('resize', fit, { passive: true }); document.fonts?.ready.then(fit); fit();
  const still = $('.last-frame'), prints = $$('.contact-prints img'), copy = $('.close-copy');
  stage('close', ({ enter, hold }) => {
    const t = soft(ramp(enter, .42, .97));
    still.style.transform = `rotate(${((1 - t) * -6).toFixed(2)}deg) scale(${(mix(phone ? .46 : .32, 1, t) + hold * .07).toFixed(4)})`;
    prints.forEach((p, i) => {
      const x = [-1, 1, -1, 1][i], v = [-1, -1, 1, 1][i];
      p.style.transform = `translate3d(${(x * t * 46).toFixed(2)}vw,${(v * t * 40).toFixed(2)}vh,0) rotate(${(x * (6 + t * 22)).toFixed(2)}deg)`;
    });
    sign.style.setProperty('--lit', ramp(enter, .55, .9).toFixed(3));
    const c = ramp(enter, .82, 1);
    copy.style.opacity = c.toFixed(3); copy.style.transform = `translate3d(0,${((1 - c) * 40 - hold * 18).toFixed(1)}px,0)`;
  });
}

measure();
document.fonts?.ready.then(measure);
new ResizeObserver(measure).observe($('#main'));
})();
