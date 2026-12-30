// Runs experience/funnel.js itself: presses the real tier buttons and reads where the visitor ends up.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'experience');
const source = fs.readFileSync(path.join(root, 'funnel.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const live = fs.readFileSync(path.join(root, 'promo-config.json'), 'utf8');
const tiers = [...html.matchAll(/data-tier="([^"]+)"[^>]*>([^<]+)</g)].map(([, tier, label]) => ({ tier, label }));

const element = extra => ({
  on: {}, removed: [], addEventListener(type, run) { this.on[type] = run; }, removeAttribute(name) { this.removed.push(name); }, ...extra
});
// `body` is the text of promo-config.json, null for a failed request, undefined for one that never answers.
async function open(body) {
  const buttons = tiers.map(({ tier, label }) => element({ dataset: { tier }, textContent: label }));
  const notes = Object.fromEntries(tiers.map(({ tier }) => [tier, { hidden: false }]));
  const form = element({ elements: { tier: { value: '' } } }), name = {}, questions = [element({ open: true })];
  const dialog = { open: false, showModal() { this.open = true; }, querySelector: s => ({ form, '[data-tier-name]': name })[s] };
  const document = element({
    querySelector: s => s === '#checkout' ? dialog : s === '.tickets' ? {} : notes[s.match(/^\[data-soon="(.+)"\]$/)[1]],
    querySelectorAll: s => ({ '[data-tier]': buttons, '.folds details': questions })[s]
  });
  const page = { buttons, notes, form, name, dialog, document, questions, went: [], window: {}, see: null };
  vm.runInNewContext(source, {
    document, window: page.window, location: { assign: link => page.went.push(link) }, setTimeout: run => setImmediate(run),
    fetch: () => body === undefined ? new Promise(() => {}) : body === null ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve({ json: async () => JSON.parse(body) }),
    IntersectionObserver: class { constructor(run) { page.see = seen => run([{ isIntersecting: seen }], this); } observe() {} disconnect() {} }
  });
  await new Promise(setImmediate);
  page.press = tier => buttons.find(button => button.dataset.tier === tier).on.click();
  page.events = () => JSON.parse(JSON.stringify(page.window.dataLayer || []));
  return page;
}
const opensEmailForm = async (body, why) => {
  for (const { tier, label } of tiers) {
    const page = await open(body);
    await page.press(tier);
    assert.deepEqual([page.dialog.open, page.went, page.form.elements.tier.value, page.name.textContent, page.notes[tier].hidden],
      [true, [], tier, label.replace('Start with ', ''), false], `${tier}: ${why}`);
    assert.deepEqual(page.events(), [], 'opening the email form is not a checkout');
  }
};

test('a tier with a payment link goes to that link and drops the "opens soon" line', async () => {
  const stripeLinks = Object.fromEntries(tiers.map(({ tier }) => [tier, 'https://buy.stripe.com/test' + tier]));
  for (const { tier } of tiers) {
    const page = await open(JSON.stringify({ stripeLinks }));
    await page.press(tier);
    assert.deepEqual([page.went, page.dialog.open, page.notes[tier].hidden], [[stripeLinks[tier]], false, true]);
    assert.deepEqual(page.events(), [{ event: 'checkout_started', tier }]);
  }
});

test('a tier without a link opens the email form for that tier', () =>
  opensEmailForm('{"stripePaymentLink":"https://buy.stripe.com/old","stripeLinks":{"scene":"","experience":"","signature":""}}', 'empty links'));

test('the config in this repository sends each tier to its own link, or to the email form', async () => {
  const { stripeLinks } = JSON.parse(live);
  for (const { tier } of tiers) {
    const page = await open(live);
    await page.press(tier);
    assert.deepEqual([page.went, page.dialog.open], stripeLinks[tier] ? [[stripeLinks[tier]], false] : [[], true], tier);
  }
});

test('a missing or broken promo-config.json leaves every tier button working', async () => {
  for (const body of [null, undefined, '', '<!doctype html>', 'null', '[]', '{}', '{"stripeLinks":null}', '{"stripeLinks":{"scene":7,"experience":{},"signature":"https://example.com/pay"}}'])
    await opensEmailForm(body, String(body));
});

test('one bad link does not take the good one down', async () => {
  const page = await open('{"stripeLinks":{"scene":"javascript:alert(1)","signature":"https://buy.stripe.com/good1"}}');
  await page.press('scene');
  await page.press('signature');
  assert.deepEqual([page.dialog.open, page.went], [true, ['https://buy.stripe.com/good1']]);
});

test('email interest, showroom, call, question and offer events are separate and carry no personal data', async () => {
  const page = await open(live);
  const click = hits => page.document.on.click({ target: { closest: s => hits[s] || null } });
  const exhibit = { dataset: { category: 'games' } };
  page.see(false); page.see(true);
  click({ '[data-watch]': {}, '.exhibit': exhibit });
  click({ '[data-concept]': {}, '.exhibit': { dataset: { category: 'skincare' } } });
  click({ '.exhibit a': {}, '.exhibit': exhibit });
  click({ 'a[href*="calendly.com"]': {}, section: { id: 'how' } });
  click({});
  page.questions[0].on.toggle();
  await page.press('experience');
  page.form.elements.email = { value: 'someone@example.com' };
  page.form.on.submit();
  assert.deepEqual(page.events(), [
    { event: 'offer_view' }, { event: 'showroom_open', category: 'games', view: 'recording' }, { event: 'showroom_open', category: 'skincare', view: 'concept' },
    { event: 'live_site_open', category: 'games' }, { event: 'call_link_click', chapter: 'how' }, { event: 'faq_open', question: 1 },
    { event: 'email_interest', tier: 'experience' }]);
});
