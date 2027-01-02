# January 2027 launch operations

This checklist supersedes the December capacity and release notes in the archived handoff. Start from current main. The email automation branch is separate.

- One owner reconciles all three official Stripe links against one private January ledger. Start with 15 new places. The two confirmed December projects stay in history.
- Match the business, paid amount, package and unique payment ID. Count one eligible business once. Ignore tests, duplicate notifications, failed, pending, abandoned and unpaid transactions. Reconcile refunds and package adjustments against the original entry before changing the count. Keep private information out of Git.
- Update only the top-level launchSpotsSold in experience/promo-config.json to the reconciled total and publish the reviewed change. Never increment from an email alone. No webhook updates this file. Check the live JSON and page after deploying. At 15 all three website choices must show the waitlist.
- Stop at the earlier of sellout or January 15, 2027 at 11:59 PM EST (January 16 at 04:59 UTC). Monitor Stripe around cutoff. Direct links and already-open sessions can bypass the site. Arrange for the authorized account owner to deactivate all three links at cutoff and review outstanding sessions. Do not change Stripe without approval. Review overlapping or late payments in payment order and promptly refund purchases that cannot be accommodated. Keep the existing customer onboarding routes available.
- The page uses the response Date and Age headers to display time and rechecks on checkout. This is not payment enforcement. Keep the public copy free of remaining-place counts.
- Run node --test tests/*.test.cjs after changes. Check public pricing, the acknowledgment, the free waitlist, the package hints on onboarding and the existing consent flow. Never run live payment tests.
