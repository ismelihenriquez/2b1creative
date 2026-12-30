const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../experience/promo-config.json');

test('the owner’s existing Stripe link is unchanged and no button uses it', () => {
  assert.equal(config.stripePaymentLink, 'https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00');
  for (const file of ['landing.js', 'index.html']) {
    const source = fs.readFileSync(path.join(__dirname, '../experience', file), 'utf8');
    assert.doesNotMatch(source, /stripePaymentLink|9B614m8Yr8wNgazgZh9AA00/, file);
  }
});
test('four static pages and clean Netlify routes exist; customer pages are noindex', () => {
  const root = path.join(__dirname, '..');
  const redirects = fs.readFileSync(path.join(root, '_redirects'), 'utf8');
  for (const suffix of ['', '/onboarding', '/confirmed', '/terms']) {
    const route = `/experience${suffix}`;
    const html = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
    assert.match(html, /<html lang="en">/);
    assert.ok(redirects.includes(`${route} ${route}/index.html 200`));
    if (['/onboarding', '/confirmed'].includes(suffix)) assert.match(html, /noindex,nofollow/);
  }
});
