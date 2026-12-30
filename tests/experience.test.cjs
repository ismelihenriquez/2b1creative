const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../experience/promo-config.json');

test('official one-time links are mapped by tier with no legacy fallback', () => {
  assert.ok(!('stripePaymentLink' in config));
  assert.deepEqual(config.stripeLinks, {
    scene: 'https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00',
    experience:'https://buy.stripe.com/9B69ASeiLfZf3nN10j9AA01',
    signature:'https://buy.stripe.com/9B614m8Yr5kB0bB24n9AA02'
  });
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
