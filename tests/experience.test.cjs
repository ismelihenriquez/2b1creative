const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getPromotionState: state } = require('../experience/state.js');
const deployedConfig = require('../experience/promo-config.json');
// Fixed fixture keeps boundary checks useful after the owner updates live inventory.
const config = { ...deployedConfig, totalAvailableSpots: 10, confirmedPurchases: 0,
  promotionDeadline: '2027-01-01T00:00:00-05:00', promotionStatus: 'active', additionalSpotsReleased: false };
const before = Date.parse('2026-12-27T12:00:00Z');

test('initial promotion exposes ten manual spots and the approved Stripe link', () => {
  const result = state(config, before);
  assert.equal(result.remaining, 10);
  assert.equal(result.capacity, 10);
  assert.equal(result.canPurchase, true);
  assert.equal(config.stripePaymentLink, 'https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00');
});
test('deadline boundary is midnight Eastern, independent of visitor time zone', () => {
  assert.equal(state(config, Date.parse('2027-01-01T04:59:59.999Z')).canPurchase, true);
  assert.equal(state(config, Date.parse('2027-01-01T05:00:00Z')).status, 'ended');
  assert.equal(state(config, Date.parse('2027-01-02T00:00:00Z')).canPurchase, false);
});
test('capacity exhaustion and explicit sold-out status both close purchases', () => {
  assert.equal(state({ ...config, confirmedPurchases: 10 }, before).status, 'sold out');
  assert.equal(state({ ...config, promotionStatus: 'sold out' }, before).canPurchase, false);
  assert.equal(state({ ...config, confirmedPurchases: 11 }, before).remaining, 0);
});
test('waitlist is only for the possible five openings after all initial spots fill', () => {
  for (const confirmedPurchases of [0, 1, 9]) {
    assert.equal(state({ ...config, confirmedPurchases }, before).waitlistOpen, false);
  }
  const full = { ...config, confirmedPurchases: 10 };
  assert.equal(state(full, before).waitlistOpen, true);
  assert.equal(state({ ...full, promotionStatus: 'sold out' }, before).waitlistOpen, true);
  assert.equal(state({ ...config, promotionStatus: 'sold out' }, before).waitlistOpen, false);
  assert.equal(state(full, Date.parse(config.promotionDeadline)).waitlistOpen, false);
  assert.equal(state({ ...full, promotionStatus: 'ended' }, before).waitlistOpen, false);
  for (const confirmedPurchases of [10, 14, 15]) {
    assert.equal(state({ ...full, confirmedPurchases, additionalSpotsReleased: true }, before).waitlistOpen, false);
  }
});
test('owner release adds exactly five; it does not reset recorded purchases', () => {
  const released = { ...config, additionalSpotsReleased: true, confirmedPurchases: 10 };
  assert.equal(state(released, before).capacity, 15);
  assert.equal(state(released, before).remaining, 5);
  assert.equal(state({ ...released, confirmedPurchases: 15 }, before).status, 'sold out');
  assert.equal(released.confirmedPurchases, 10);
});
test('extension needs a future date and cannot override capacity exhaustion', () => {
  const extended = { ...config, promotionStatus: 'extended' };
  const january = Date.parse('2027-01-02T12:00:00Z');
  assert.equal(state(extended, january).canPurchase, false);
  const future = { ...extended, promotionDeadline: '2027-01-05T00:00:00-05:00' };
  assert.equal(state(future, january).canPurchase, true);
  assert.equal(state({ ...future, confirmedPurchases: 10 }, january).canPurchase, false);
  assert.equal(state({ ...future, promotionStatus: 'ended' }, before).canPurchase, false);
});
test('malformed owner config fails closed rather than allowing checkout', () => {
  for (const change of [
    { promotionStatus: 'unknown' }, { promotionDeadline: 'not-a-date' },
    { totalAvailableSpots: 0 }, { confirmedPurchases: -1 },
    { confirmedPurchases: 1.5 }, { additionalSpotsReleased: 'false' },
    { stripePaymentLink: 'https://example.com/payment' }
  ]) assert.throws(() => state({ ...config, ...change }, before));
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
