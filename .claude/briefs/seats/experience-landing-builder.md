# Builder brief: The Experience one-page site

You are the designer and builder. Repo: `/Users/dallionking/SSS Projects/personal/2b1creative`, branch `feature/experience-eoy-2026`. Work in this checkout, no worktrees. Commit by path and push to this branch as you go. Never merge PR #1, never deploy, never touch `main`, never open or change the Stripe link.

## What this is
2B1 Creative sells custom interactive websites to local service businesses. This page is the storefront and the proof: if we can build this for ourselves, we can build it for the buyer. The owner (Dallion) wants it pushed to the level of the Booger Desk site, and he wants no still sections.

## Read first, in this order
1. `docs/gauntlet/experience-landing/BAR.md`: the twelve criteria you are judged on, and what must stay intact. Do not edit it.
2. `docs/landing-page/LANDING-PAGE.md`: the approved chapters and every word of copy. Use the words as written.
3. `docs/specs/OFFER_ARCHITECTURE.md`: tiers, prices, launch pricing, refund rule, delivery windows.
4. `docs/specs/constitution.md`: six rules. Every claim on the page needs a source; nothing fake.
5. `docs/EXPERIENCE-HANDOFF.md` section 3: the owner's creative direction (colorful, editorial, cinematic, scrapbook, film-print artwork). Keep her identity. Her 3D studio journey stays as the hero; build around it.
6. `/Users/dallionking/SSS Projects/personal/sigma-software-solutions/2B1-EXPERIENCE-AUDIT.md`: ten findings to fix (the 1.7 s scroll freeze, the cream nav on dark scenes, small tap targets and text, flat sections after the 3D opening).
7. Reference for intensity only, read-only: `/Users/dallionking/SSS Projects/products/booger-desk/Booger Desk/Website/src`. Take no asset, copy or brand element from it.

Load these skills before designing: `design-taste`, `motion-landing-design`, `gsap-scrolltrigger`, `threejs`, `cinematic-scroll`, `web-design-guidelines`, `be-delusional`. Before closing: `scroll-audit`, `accessibility-audit`.

## Build
One page at `/experience/`, eight chapters in the copy deck's order, each a `<section id>`:
1. Hero: her 3D journey, the kept headline, the launch-pricing line, two buttons.
2. Showroom: live sites and recordings by business type, concepts labelled "Concept". Use what is in `experience/portfolio.json` and `experience/media`; add nothing we did not build.
3. The gap: one animated price line (template shop, us, studio).
4. How it works: a day-0-to-day-14 timeline that fills as you scroll, with the "14 to 45 days" line and its tooltip.
5. The offer: three tiers, launch price and February 1 price, a button each.
6. The promise: three statements staged one at a time.
7. Questions: accordion.
8. Close: a held final frame from the journey and one button.

Requirements the owner named:
- A loading screen that draws people in, then gets out of the way. Never longer than 4 seconds, skipped under reduced motion.
- Top navigation with a link per chapter; a click smooth-scrolls there. It must read on dark and light scenes and collapse properly on a phone.
- Every chapter moves. Each needs an entrance and a scroll-linked or exit move (pin and stage, fade, slide, reveal). Give each chapter its own device; two neighbours never share one. Motion serves the message; text stays readable while it moves.
- Phone is a first-class version: its own composition per chapter at 390×844, "Start my site" on the first screen, 44 px tap targets, no text under 12 px, no sideways scroll.
- Conversion: one primary action, "Start my site", in the hero, after the showroom, in the offer, in the close and in a sticky bar on phones. The optional call is a text link only.
- Fast: fix the freeze. Worst frame gap under 250 ms on a full scripted scroll. Lazy-load the recordings; never load them all at once.
- Reduced motion: everything readable, nothing hijacks the scroll.
- All copy, all six prices and the FAQ answers are in the HTML itself, readable with JavaScript off.

Checkout: read a link per tier from `experience/promo-config.json` (`stripeLinks.scene`, `.experience`, `.signature`). They are empty. With an empty link, the tier button opens a dialog titled "Checkout opens soon" that takes an email through the existing waitlist Netlify form and says we will send the link. Leave the existing `stripePaymentLink` value untouched and unused by the new buttons. Remove the spot counter and the countdown from the page.

Also update `experience/terms/index.html` to the agreed terms: optional call, live in as little as 14 days and 14 to 45 by tier and buyer response time, full refund before work starts and no refunds once work has started (work starts when the buyer approves the direction card), launch pricing through January 31, 2027. Add `robots.txt` at the repo root allowing all, and copy `docs/landing-page/llms.txt` to the root.

Keep `/experience/onboarding/`, `/experience/confirmed/` and `/experience/terms/` working. You may delete page code that the new page no longer uses; delete it, do not leave it dead.

## Prove it
- Write `tests/landing.test.cjs` for BAR criteria 1, 4 (declared motion), 5, 6 and 10. See each new check fail once before it passes. Update existing tests the plan makes wrong, and say which and why. `node --test tests/*.test.cjs` must pass.
- Serve with `python3 -m http.server 4174 --bind 127.0.0.1` from the repo root and walk the page yourself in a browser at 1440×900 and 390×844: click every nav link, scroll top to bottom, open the tier dialog, read the console. Stop the server when done. Kill only processes you started.
- Save screenshots of each chapter at both sizes to `docs/gauntlet/experience-landing/EVIDENCE/` with the commit hash in the file name, and the raw frame-gap numbers.

## Report
Write `docs/gauntlet/experience-landing/EVIDENCE/REPORT-builder.md`: per BAR row, the command or walk and its real output, or "not checked" with the reason. List every stub by name. List anything you could not do. Do not grade yourself; a different model judges this.

Rules: no secrets in files; delete with `trash`; no customer data in the repo; no new paid asset or dependency; smallest set of files that does the job. End your commit messages with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
