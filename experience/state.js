/* Shared, deterministic promotion rules. No purchases are inferred or simulated. */
(function (root) {
  'use strict';
  function getPromotionState(config, now = Date.now()) {
    const statuses = ['active', 'sold out', 'extended', 'ended'];
    const deadline = Date.parse(config.promotionDeadline);
    if (!statuses.includes(config.promotionStatus) || !Number.isFinite(deadline) ||
        !Number.isInteger(config.totalAvailableSpots) || config.totalAvailableSpots < 1 ||
        !Number.isInteger(config.confirmedPurchases) || config.confirmedPurchases < 0 ||
        typeof config.additionalSpotsReleased !== 'boolean' ||
        !/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(config.stripePaymentLink)) {
      throw new Error('Invalid promotion configuration');
    }
    const capacity = config.totalAvailableSpots + (config.additionalSpotsReleased ? 5 : 0);
    const remaining = Math.max(0, capacity - config.confirmedPurchases);
    const status = config.promotionStatus === 'ended' || now >= deadline ? 'ended' :
      config.promotionStatus === 'sold out' || remaining === 0 ? 'sold out' : config.promotionStatus;
    // The waitlist is for the potential one-time release, never a second batch.
    const waitlistOpen = status === 'sold out' && remaining === 0 && !config.additionalSpotsReleased;
    return { status, capacity, remaining, deadline, waitlistOpen, canPurchase: status === 'active' || status === 'extended' };
  }
  root.getPromotionState = getPromotionState;
  if (typeof module !== 'undefined') module.exports = { getPromotionState };
})(typeof window !== 'undefined' ? window : globalThis);
