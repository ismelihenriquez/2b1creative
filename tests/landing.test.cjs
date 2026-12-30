// The one-page landing at /experience/, checked as plain text against the approved copy deck.
// Numbers in the test names are rows of docs/gauntlet/experience-landing/BAR.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('experience/index.html');
const deck = read('docs/landing-page/LANDING-PAGE.md').replaceAll('’', "'");
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = source => source.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replaceAll('&amp;', '&').replaceAll('’', "'").replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
const ids = ['hero', 'showroom', 'gap', 'how', 'offer', 'promise', 'questions', 'close'];
const sections = [...main.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)].map(([, tag, body]) =>
  ({ id: tag.match(/\bid="([^"]+)"/)?.[1], tag, body, text: text(body) }));
const chapter = id => sections.find(section => section.id === id);
const has = (id, copy) => assert.ok(chapter(id).text.includes(copy), `${id}: ${copy}`);

test('BAR 1: eight chapters in the approved order, each with a navigation link', () => {
  assert.deepEqual(sections.map(section => section.id), ids);
  const nav = html.match(/<nav id="chapters"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]), ids);
});

test('BAR 4: every chapter declares an entrance, a scroll move and one marked moving element', () => {
  const script = read('experience/landing.js');
  const devices = sections.map(section => {
    assert.match(section.tag, /data-enter="\w/, section.id);
    assert.equal(section.body.match(/\sdata-moves\b/g)?.length, 1, section.id);
    // Chapter 1 is driven by the film controller, the others by one stage each.
    if (section.id !== 'hero') assert.ok(script.includes(`stage('${section.id}'`), section.id);
    return section.tag.match(/data-scroll="([\w-]+)"/)[1];
  });
  assert.equal(new Set(devices).size, 8, 'each chapter has its own device');
});

test('BAR 5: headlines, prices, delivery windows, tooltip and refund line match the copy deck', () => {
  const headlines = [...deck.matchAll(/^- Headline: \*\*(.+?)\*\*/gm)].map(match => match[1]);
  assert.equal(headlines.length, 6);
  ['hero', 'showroom', 'gap', 'how', 'offer', 'close'].forEach((id, i) => has(id, headlines[i]));
  has('questions', 'Questions');
  const promise = deck.match(/### 6[\s\S]*?(?=\n### 7)/)[0];
  const statements = [...promise.matchAll(/^- \*\*(.+?)\*\* (.+)$/gm)];
  assert.equal(statements.length, 3);
  for (const [, statement, rest] of statements) { has('promise', statement); has('promise', rest); }
  const tickets = [...chapter('offer').body.matchAll(/<article class="ticket[\s\S]*?<\/article>/g)].map(match => text(match[0]));
  [['Scene', '$1,500', '$2,500', '14 days'], ['Experience', '$2,000', '$3,500', '14 to 30 days'], ['Signature', '$3,000', '$5,000', '30 to 45 days']]
    .forEach(([name, now, later, window], i) => {
      for (const copy of [name, now, `Goes up to ${later} February 1.`, `Live in ${window}`, `Start with ${name}`]) assert.ok(tickets[i].includes(copy), copy);
    });
  has('hero', 'New Year launch pricing. Prices go up February 1.');
  has('how', deck.match(/Tooltip: "([^"]+)"/)[1]);
  has('how', '14 to 45 days depending on the size of your site.');
});

test('BAR 6: nothing on the page is false', () => {
  const page = text(html);
  assert.doesNotMatch(page, /\bwas \$|\d+ (of \d+ )?(launch )?spots|reserved for you|countdown|testimonial|trusted by|most popular|guarantee|\bsecure\b|encrypted|\d+% (more|faster|increase)|\d+x\b/i);
  assert.doesNotMatch(html, /id="countdown|<blockquote|class="[^"]*(logo-wall|testimonial|countdown)/i);
  // Claims the round 1 judge could not verify, and the mark there is no registration on file for.
  assert.doesNotMatch(html, /pay today|open any of them|mostly taps|fifteen minutes|\b\d\d:\d\d\b|this sits between|months of meetings/i);
  for (const file of ['index.html', 'terms/index.html', 'onboarding/index.html', 'confirmed/index.html']) assert.doesNotMatch(read('experience/' + file), /®|&reg;|&#174;/, file);
  // Every site says what it is before it offers an action, and the action keeps that promise.
  const exhibits = [...main.matchAll(/<article class="exhibit" id="exhibit-([\w-]+)"[\s\S]*?<\/article>/g)].map(([body, name]) => [name, body]);
  assert.deepEqual(exhibits.map(([name, body]) => [name, ...body.match(/<b class="tell">([^<]+)<[\s\S]*?class="button small"[^>]*>([^<]+)</).slice(1).map(copy => copy.trim())]), [
    ['mazerance', 'Live site', 'Open the live site'], ['sigma-os', 'Recording', 'Watch the recording'],
    ['dataquant', 'Recording', 'Watch the recording'], ['solana', 'Concept', 'See the concept']]);
  // The day-by-day plan is the Scene plan, and its card is approved on Day 4, not before.
  assert.match(chapter('how').body, /<p class="plan"><b>Scene<\/b>/);
  const days = Object.fromEntries([...chapter('how').body.matchAll(/<li class="step" data-day="(\d+)">([\s\S]*?)<\/li>/g)].map(match => match.slice(1)));
  assert.match(text(days[0]), /You pay and fill in your brief\./);
  assert.match(days[3], /<b class="stamp" aria-hidden="true">Approved<\/b>/);
  assert.equal(text(days[3]).match(/approved/gi).length, 1, 'the only "Approved" on Day 3 is the stamp');
  assert.match(text(days[4]), /You approve it in writing\./);
  // Only the sites we built carry a live link or a recording.
  assert.deepEqual([...main.matchAll(/data-watch="([^"]+)"/g)].map(match => match[1]), ['mazerance', 'sigma-os', 'dataquant']);
});

test('the stamp shows only after the Day 4 button is pressed, and Day 3 lifts it', () => {
  // Hidden in the stylesheet, and one class alone can bring it back.
  const rules = [...read('experience/landing.css').matchAll(/([^{}]*\.stamp\b(?!ed)[^{}]*)\{([^}]*)\}/g)].map(([, selector, body]) => [selector.trim(), body.match(/opacity:([^;]+)/)?.[1]]);
  assert.deepEqual(rules.filter(([, opacity]) => opacity), [['.stamp', '0'], ['.approved .stamp', '1']]);
  // Runs the page's own code for the card.
  const script = read('experience/landing.js'), classes = new Set(), said = {};
  const code = script.slice(script.indexOf("const stamp = $('[data-stamp]')"), script.indexOf('const tip = '));
  const stamp = { addEventListener: (type, run) => { stamp[type] = run; } };
  const card = { classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name), contains: name => classes.has(name) } };
  const turn = vm.runInNewContext(`let shown = -1; ${code}; turn`, { $: s => s === '.stamped' ? said : stamp, card, buttons: [] });
  turn(1); turn(2);
  assert.equal(classes.size, 0, 'reaching Day 4 does not stamp the card');
  stamp.click();
  assert.ok(classes.has('approved'));
  turn(3); turn(2);
  assert.ok(classes.has('approved'), 'it stays while the visitor is on Day 4 or later');
  turn(1);
  assert.deepEqual([classes.size, stamp.textContent, said.textContent], [0, 'Stamp the sample card', '']);
});

test('one pen mark everywhere, and no star', () => {
  const files = fs.readdirSync(path.join(root, 'experience'), { recursive: true }).filter(file => /\.(html|css|js)$/.test(file) && !/^(vendor|lab)\//.test(file));
  assert.ok(files.length > 10);
  for (const file of files) assert.doesNotMatch(read('experience/' + file), /M17 103|Math\.PI\s*\*\s*\.8/, file);
  const marks = ['index.html', 'onboarding/index.html', 'confirmed/index.html', 'design-sequence.js'].flatMap(file => read('experience/' + file).match(/M6 21 C[\d C]+/g) || [file]);
  assert.equal(marks.length, 7, 'loader, Questions, sign, the brief, both confirmations and the film');
  assert.equal(new Set(marks).size, 1);
  // On the sign the mark comes after the name in the flow, so it cannot cover it.
  assert.match(html, /<div class="sign"[^>]*><b>Your name here<\/b><svg class="underline"/);
});

test('BAR 10: the FAQ, prices and calls to action are in the HTML without JavaScript', () => {
  const pairs = [...deck.match(/### 7[\s\S]*?(?=\n### 8)/)[0].matchAll(/^- \*\*(.+?)\*\* (.+)$/gm)];
  assert.equal(pairs.length, 7);
  for (const [, question, answer] of pairs) { has('questions', question); has('questions', answer); }
  for (const id of ['hero', 'showroom', 'close']) assert.match(chapter(id).body, /<a class="button" href="#offer">Start my site<\/a>/);
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));
  assert.deepEqual(data.find(item => item['@type'] === 'Service').offers.map(offer => offer.price), ['1500', '2000', '3000']);
  const straight = copy => copy.replaceAll('’', "'");
  assert.deepEqual(data.find(item => item['@type'] === 'FAQPage').mainEntity.map(item => [straight(item.name), straight(item.acceptedAnswer.text)]),
    pairs.map(([, question, answer]) => [question, answer]));
});

test('every tier opens its own payment link, or the email form while that link is empty', () => {
  const { stripeLinks } = JSON.parse(read('experience/promo-config.json'));
  assert.deepEqual([...main.matchAll(/data-tier="([^"]+)"/g)].map(match => match[1]), Object.keys(stripeLinks));
  for (const link of Object.values(stripeLinks)) assert.match(link, /^(https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+)?$/);
  const dialog = html.match(/<dialog id="checkout"[\s\S]*?<\/dialog>/)[0];
  assert.match(text(dialog), /Checkout opens soon/);
  assert.match(text(dialog), /An email does not hold a spot\./);
  for (const tier of Object.keys(stripeLinks)) {
    const soon = main.match(new RegExp(`<p class="soon" id="soon-${tier}" data-soon="${tier}"[^>]*>([^<]+)</p>`))[1];
    assert.equal(soon, 'Checkout opens soon. Leave your email and we send your payment link. Launch prices apply through January 31, while launch spots last.');
    assert.ok(deck.includes(soon));
  }
  assert.match(read('experience/terms/index.html'), /If you leave your email because checkout is not open yet, we send your payment link\./);
  assert.match(read('experience/terms/index.html'), /They end when 10 launch spots, counted across all three tiers, are paid for, or on January 31, 2027, whichever comes first\.[^<]*A spot is taken by payment, not by leaving an email or opening checkout\./);
  for (const attr of ['name="experience-waitlist"', 'method="POST"', 'data-netlify="true"', 'name="tier"', 'type="email"']) assert.ok(dialog.includes(attr), attr);
});

test('the promise quotes the terms word for word', () => {
  const quote = text(chapter('promise').body.match(/section 7<\/figcaption><p class="quote">([^<]+)</)[1]);
  assert.ok(text(read('experience/terms/index.html')).match(/7\. Refunds ([\s\S]*?) 8\. /)[1].includes(quote), quote);
});

test('reduced motion is a real CSS rule, and a preview is paused, never thrown away', () => {
  assert.match(read('experience/landing.css'), /@media\(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important;transition:none!important\}\}/);
  assert.doesNotMatch(read('experience/landing.js'), /removeAttribute\('src'\)|\.src = ''|\.load\(\)/);
  // Chrome cuts off a paused download that does not fit its buffer, so the previews stay small.
  const previews = [...main.matchAll(/data-media="([^"]+)"/g)].map(match => `experience/media/${match[1]}-preview.mp4`);
  assert.equal(previews.length, 3);
  for (const file of previews) assert.ok(fs.statSync(path.join(root, file)).size < 2.5e6, file);
});

test('every local file the page names exists, and crawlers are allowed', () => {
  const names = new Set([...(html + read('experience/landing.js') + read('experience/funnel.js')).matchAll(/["'(](?:https:\/\/2b1creative\.com)?(\/(?:experience|assets)\/[\w/.-]+\.\w+)/g)].map(match => match[1]));
  assert.ok(names.size > 20);
  for (const name of names) assert.ok(fs.existsSync(path.join(root, name)), name);
  assert.match(read('robots.txt'), /^User-agent: \*\nAllow: \/$/m);
  assert.equal(read('llms.txt'), read('docs/landing-page/llms.txt'));
});
