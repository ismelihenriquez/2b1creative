# Builder brief, round 2: fix the judge's findings, then push

Same repo, branch, limits and rules as `.claude/briefs/seats/experience-landing-builder.md`. Read `docs/gauntlet/experience-landing/EVIDENCE/REPORT-critic-r1.md` lines 1 to 120 first (the rest is raw output). An independent judge held the page on eight blocking findings. Fix all eight in this one round, then take the upgrades below. `BAR.md` stays untouched.

## Blocking, all eight
- **B1 No checkout, but the page says "Pay today".** Payments stay off. Change the chapter 4 headline to "From payment to live in as little as 14 days." While a tier's link is empty, say so before the click: under each tier button, one line, "Checkout opens soon. Leave your email and we send your link at the launch price." The button label stays "Start with <tier>". When a link is present that line is not shown. Update the copy deck, the tests and the terms together.
- **B2 Showroom promise.** Heading becomes "Sites we built. Step inside." Each card carries one visible label before its action: "Live site", "Recording" or "Concept", and its button says what it does ("Open the live site", "Watch the recording", "See the concept"). Remove the "08:58 to 23:00" interval and any other precise claim a recording does not show.
- **B3 Intake effort.** Day 0 copy becomes "You pay and fill in your brief." Replace the illustration with a real screenshot of the actual onboarding form.
- **B4 Phone recording viewer.** The close button must be fully on screen and at least 44×44 at 390×844 for all three recordings.
- **B5 Reduced-motion showroom category buttons.** Tapping one must bring the chosen example into view.
- **B6 Two aborted video requests on a paced scroll.** Pause and reuse the current preview; do not strip `src` and reload. Zero failed requests on a paced full scroll.
- **B7 Unsupported comparison.** Replace "This sits between." with "This costs what the template shop does." and keep the ruler honest about where $1,500 sits. In Questions, replace "Studios charge for months of meetings. We don't hold them." with "Studio projects run for months. Ours is a written scope and a fast build." Update the JSON-LD to match. Remove the ® after the brand name unless a registration is on file in the repo.
- **B8 Reduced motion.** No unrequested transition at all under the reduce preference: gate the studio canvas fade and the phone bar slide. Add a real `prefers-reduced-motion` CSS query.
- Also: the Day 3 print must not say "Approved" (approval is Day 4), and the 14-day timeline is labelled "Scene".

## Then push it (the owner asked for more, and dislikes still sections)
1. **Close.** The blank gallery screen becomes a personal preview: the visitor types their business name and sees it typeset on the sign, live, with "Start my site" beside it. Nothing is stored or sent.
2. **Offer.** Align the ticket stubs, get all three buttons into the first desktop view of the chapter, and put the payment clock, the delay rule and the optional call beside the decision. On a phone, one persistent action; hide the sticky bar when a tier button is on screen.
3. **How it works.** The visitor can stamp the sample direction card on Day 4. Keep a full text version for reduced motion and no-JS.
4. **Loader and hero.** A print is in frame from the first 200 ms; its angle carries into the kitchen monitor; add a short scroll cue. The first scroll gesture visibly moves the camera.
5. **Promise.** Shorten the pinned hold; each of the three promises reveals one real artifact (the approval line, the refund sentence from the terms, the handoff checklist).
6. **Events.** Push anonymous events to `window.dataLayer` only, no vendor script and no personal data: `checkout_started`, `showroom_open`, `live_site_open`, `offer_view`, `call_link_click`, `faq_open`, with the tier or category. Distinguish an email-interest submit from a checkout.

Do not add a showroom demo for a business we have not built.

## Tests
The judge found coverage narrowed when modules were deleted. Add behaviour tests for the new flow: a tier with a link goes to that link and a tier without one opens the email dialog (execute the click logic, not just read the markup); the "nothing false" test must fail on the strings removed above; a malformed or missing `promo-config.json` leaves the page usable. See each new check fail once before it passes.

## Prove and report
Same walk as round 1 at 1440×900 and 390×844, plus one paced scroll (hold about a second in each showroom position) and one reduced-motion run, on the final commit. Screenshots and raw numbers into `EVIDENCE/` with the commit hash in the name. Write `EVIDENCE/REPORT-builder-r2.md`: per finding B1 to B8, what changed and the command or walk that shows it; per upgrade, done or not and why. Commit by path and push. Last message: head commit, the test output line, each stub by name, anything not done.
