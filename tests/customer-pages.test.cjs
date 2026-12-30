const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'experience');
const page = route => fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
const brief = page('onboarding');
const confirmation = page('confirmed');

test('the six-step brief keeps the Netlify POST, honeypot and required fields', () => {
  const form = brief.match(/<form\b[^>]*>/)[0];
  for (const attr of ['name="experience-onboarding"', 'method="POST"', 'action="/experience/confirmed"',
    'data-netlify="true"', 'netlify-honeypot="bot-field"']) assert.ok(form.includes(attr), attr);
  assert.match(brief, /name="form-name" value="experience-onboarding"/);
  assert.match(brief, /name="bot-field" tabindex="-1"/);
  const steps = [...brief.matchAll(/<fieldset\b[^>]*>([\s\S]*?)<\/fieldset>/g)];
  assert.equal(steps.length, 6);
  assert.match(brief, /<progress [^>]*max="6"/);
  const required = [...brief.matchAll(/<(?:input|select|textarea)\b[^>]*name="([^"]+)"[^>]*\brequired\b/g)];
  assert.deepEqual(required.map(match => match[1]), [
    'full-name', 'business-name', 'checkout-email', 'phone', 'industry', 'business-description',
    'products-services', 'target-audience', 'website-objectives', 'desired-actions', 'creative-freedom',
    'creative-vision', 'desired-pages', 'required-functionality', 'needs-commerce', 'copy-approach',
    'scope-acknowledgment', 'information-consent'
  ]);
  assert.match(steps[5][1], /id="brief-review"/);
});

test('every conditional question can be reached through an existing select option', () => {
  const selects = new Map([...brief.matchAll(/<select name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)]
    .map(([, key, options]) => [key, [...options.matchAll(/value="([^"]+)"/g)].map(match => match[1])]));
  const branches = [...brief.matchAll(/data-when="([^"]+)" data-values="([^"]+)"/g)];
  assert.equal(branches.length, 11);
  for (const [, key, values] of branches) {
    for (const value of values.split('|')) assert.ok(selects.get(key)?.includes(value), key + ' → ' + value);
  }
});

test('customer and payment-link confirmations have separate next steps', () => {
  const [customer, rest] = confirmation.split('id="waitlist-confirmation"');
  const waitlist = rest.split('id="confirmation-help"')[0];
  assert.ok(customer.includes('https://calendly.com/hello2b1/website-development-eoy-sale'));
  assert.match(customer, /up to 30 minutes is optional/);
  assert.match(waitlist, /email you the payment link/);
  assert.doesNotMatch(waitlist, /calendly\.com|buy\.stripe\.com/i);
  assert.match(page(''), /action="\/experience\/confirmed\/\?type=waitlist"/);
});

test('the customer pages carry the agreed terms and none of the old ones', () => {
  const terms = page('terms');
  for (const copy of [/as little as 14 days/, /30 to 45 days/, /It is optional\./, /Once work has started there are no refunds\./,
    /Work starts when you approve your direction card\./, /or on January 31, 2027, whichever comes first/]) assert.match(terms, copy);
  for (const html of [terms, brief, confirmation])
    assert.doesNotMatch(html, /mandatory|required private|30–60|January 4, 2027|project spot|December 31, 2026/i);
});

test('step and confirmation artwork resolves to lightweight local frames', () => {
  const prints = [...brief.matchAll(/data-print="([^"]+)"/g)].map(match => match[1] + '.webp');
  assert.equal(prints.length, 6);
  for (const [, src] of confirmation.matchAll(/src="\/experience\/media\/([^"]+)"/g)) prints.push(src);
  for (const name of prints) {
    const frame = fs.readFileSync(path.join(root, 'media', name));
    assert.equal(frame.toString('ascii', 8, 12), 'WEBP');
    assert.ok(frame.length < 150 * 1024, name);
  }
});
