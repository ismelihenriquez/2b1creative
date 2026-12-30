# Round 3: polish and smoothness

Owner's words (2026-12-30): "let's swap the star and then make your polishes. Make it smooth." After this Ismeli pulls the branch and runs her own audit, today.

Repo `/Users/dallionking/SSS Projects/personal/2b1creative`, branch `feature/experience-eoy-2026`. Same limits as `experience-landing-builder.md`: no merge, deploy, `main` or Stripe; no new dependencies or paid assets; no price, window or terms changes; do not edit `docs/gauntlet/experience-landing/BAR.md`.

Look first: recordings of the current page at `/Users/dallionking/SSS Projects/personal/sigma-software-solutions/proof-recordings/2b1-experience-walkthrough-desktop.mp4` and `-phone.mp4`. Seconds below are positions in them.

## 1. Swap the star
The one-stroke five-point star (path `M17 103 Q38 65 ...`) reads as a religious or occult sign. Remove it everywhere under `experience/`: loading screen, Questions, the sign in the close, and the onboarding and confirmation pages. Replace it with one new hand-drawn mark used in all those places, in the same pen style and colours, that still draws itself. It must not read as a star, a pentagram, a hexagram, a cross or any other known symbol or logo. Suggested: a loose double underline or a quick loop-and-flick. On the sign, an underline under the business name is likely strongest. It must never cover the typed name.

## 2. The six spots
1. Phone, close: the name box sits under the sign, so the visitor types and cannot see the sign change. The sign and the box must be visible together while typing, with the phone keyboard open (check at 390x844 with about 340 px taken by the keyboard, and at 375x667).
2. Phone, Day 3 to Day 4: a ghost "APPROVED" sits over "Your approval goes here" before any press. Nothing of the stamp shows, on any size, until the visitor presses the Day 4 button. Update the test that describes the old ghost.
3. Desktop, offer (about 72 s): "Three ways in. One price each." slides half under the menu while the three tiers are being read. At 1440x900 the heading, all three tiers and their buttons are readable together, and no heading is sliced by the menu. Check 1280x720 as well.
4. Desktop, gap into steps (about 52 s): a stray "$1,500" hangs over the Day 0 screen. It leaves with its own chapter.
5. Desktop, Questions (about 96 s): the mark is cut off at the top while the chapter leaves. It exits cleanly.
6. Phone, showroom (about 24 s): a scrap of the intro line shows under the menu bar. No sliced text behind the menu in any chapter, both sizes.

Also: pressing the Day 4 button and scrolling back to Day 3 still shows "Approved". Lift the stamp when Day 3 becomes current.

## 3. Make it smooth
Scroll-linked motion follows the raw wheel, so a notched mouse wheel makes the page step. Give the visuals a short, frame-rate-independent eased follow toward the scroll position. Native scrolling stays native: no scroll hijacking, no added page lag on touch, keyboard and menu jumps still land within 120 px, and reduced motion gets no easing at all. The loop stops when settled. Then look at every chapter hand-over for pops, late images and abrupt opacity cuts, and fix what you see.

Prove it with numbers, before and after, at both sizes: simulate wheel notches (100 px every 120 ms) through the whole page and report the largest single-frame jump of the main moving element per chapter, plus the worst frame gap (bar 250 ms desktop, 400 ms phone; it was 33 ms).

## Finish
- `node --test tests/*.test.cjs` passes; cover the star's absence, the hidden stamp and the Day 3 lift with tests of behaviour where you can.
- Click-through at 1440x900 and 390x844: no console errors, no failed requests, 8 of 8 menu links.
- Screenshots of each fixed spot in `docs/gauntlet/experience-landing/EVIDENCE/` named `r3-*`, and a short `REPORT-builder-r3.md`. Keep raw probe JSON out of commits; never bypass the secret scanner.
- Read your diff once to delete and shrink. Commit by path, push to the feature branch, and quote `git log origin/feature/experience-eoy-2026 --oneline -1`.

## 4. Launch spots (added 2026-12-30: "she want an anchor of 'slots' to get people to buy now as part of the promo")
The rule: **10 launch spots in total across the three tiers. The launch price ends when 10 are paid for or on January 31, 2027, whichever comes first.** Ten is Ismeli's own number (`docs/EXPERIENCE-HANDOFF.md` line 42). The spots are real, so the page may only show the real count.

- `experience/promo-config.json` gets `launchSpots: 10` and `launchSpotsSold: 0`. People edit the sold number by hand after matching a paid Stripe order. Leave `stripePaymentLink` and `stripeLinks` untouched.
- None sold: "10 launch spots. When they're gone, or on January 31, prices go up." Never "10 of 10 left"; it tells visitors nobody has bought. From the first sale: "7 of 10 launch spots left."
- Show it as designed, not as a banner: a row of ten ticket stubs in the offer heading area that tear off as spots sell, with the line in real text for screen readers. Repeat one short line in the hero price note, the phone bar if it fits, and the close.
- All ten sold: no launch price may be charged. The spots line says "All 10 launch spots are taken." and each button takes an email for the regular-price link in place of Stripe. No launch-price wording stays beside a button in that state.
- Config missing or invalid (not whole numbers, sold above total): show the January 31 line only, no count.
- No countdown clock, no "reserved for you", no fake activity, no timer reset. An email does not hold a spot: say so in the email box.
- Terms section 2 says the same rule in one or two plain sentences, including that a spot is taken by payment, not by email or by opening checkout. This is the one terms change allowed in this round.
- Update `docs/landing-page/LANDING-PAGE.md`, `experience/LAUNCH.md` (how to update the count, and what to do at ten) and `llms.txt`. The test that bans the words "spots left" becomes tests of the four states: none sold, some sold, sold out, bad config.
