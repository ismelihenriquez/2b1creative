# Builder report: The Experience landing page

Builder: Claude Opus 5.6, one writer, no subagents. Branch `feature/experience-eoy-2026`.
Site commits: `6d8ca34` (the rebuild), `77fa977` (two redundant preloads removed). All evidence below is from `77fa977` unless a row says otherwise. This report does not grade itself.

**Bad news first**

- No tier can be paid for yet. The three Stripe links are empty, so each button opens an email dialog.
- Reduced motion was not re-run on the final commit. T3's browser cannot switch it on, and test Chrome was banned during the night.
- No real phone, no screen reader and no automated accessibility scan was used.
- One desktop scroll run on `6d8ca34` had a single 200.2 ms gap. The bar is 250. The six other full-scroll runs, at both sizes, stayed under 24 ms. The cause was not found.

## How it was checked

T3's built-in browser, private profile, pages served from this folder on `127.0.0.1:4174`. "Phone" means a 390×844 window on a Mac, not a phone. The tab was in the background; it runs at full speed only while a check is running.

An earlier part of the night used headless Chrome, before the rule against it. Those results are marked **earlier run**. They were taken on uncommitted work that later got small layout fixes.

## BAR rows

| # | What was run | Real output |
|---|---|---|
| 1 | `node --test tests/*.test.cjs` | `# tests 23` `# pass 23` `# fail 0`, in `77fa977-tests.txt` |
| 2 | Clicked all 8 nav links at both sizes and read the section top | 0 px for all 8, at both sizes, right link marked current. On the phone size the menu was opened for each click. `77fa977-walks.json` → `nav_landing_px` |
| 3 | Loaded the page fresh in a frame, read the loader every 50 ms | Desktop: up at the first reading (138 ms), opens at 2004 ms, gone by 2736 ms. Phone: 179, 2031, 2728 ms. Hard limit in code: 3 s. Stills at 200, 1200 and 5000 ms. Skipped under reduced motion: **earlier run** only |
| 4 | Read one marked element per chapter at three scroll positions | 3 different states out of 3 in all 8 chapters, both sizes. `motion_three_positions`. The test also checks that each chapter declares an enter and a scroll motion |
| 5 | `tests/landing.test.cjs` | Pass |
| 6 | `tests/landing.test.cjs` | Pass |
| 7 | Measured at 390×844 | Page width 375 in a 375 window. Hero button at 714 to 768 px of 844. Targets under 44×44: none. Text under 12 px: none. `phone_rules` |
| 8 | Full-page scroll in 11.5 s, every frame logged | Desktop: worst **23.1 ms**, median 6.1, 1,874 frames. Phone size: worst **17.8 ms**, median 6.1, 1,884 frames. Raw: `77fa977-*-frame-gaps.csv` |
| 9 | Error listeners during the scroll, plus the browser's own console and network log | 0 errors, 0 failed requests, both sizes. The listeners attach after load; the browser's log on `6d8ca34` covers load. That log holds two `offsetWidth` errors, which my own loader probe caused by emptying the page around it. They do not happen on the site |
| 10 | `tests/landing.test.cjs` reads the HTML as text | Pass |
| 11 | Reduced motion | **Not checked on the final commit.** Earlier run: loader skipped, nav works, nothing moves, all text readable |
| 12 | `node --test tests/*.test.cjs` | 23 of 23 |

The tests were tested too: 19 deliberate breaks in a scratch copy, `19 of 19 deliberate breaks caught` (`77fa977-mutations.txt`).

**Must stay intact.** Onboarding, confirmation (both versions) and terms loaded at 1440 and 390 with no errors, no failed requests and no sideways scroll. The onboarding form was walked through all six steps with sample text and **not** submitted. `stripePaymentLink` is the same value as before and no button uses it. No merge, no deploy, no new asset or package.

## Other checks

| Check | Result |
|---|---|
| Keyboard, 1440×900 | 52 of 52 stops visible, uncovered and ringed. Real Tab key for the first four, scripted focus for the rest. One stop was hidden under the top bar; fixed |
| Email dialog | Opens with Enter, focus lands in the email field, right tier recorded, Escape closes it and returns focus |
| Recording viewer | Plays, Escape closes it, returns focus, unloads the video |
| Tooltip | Opens and closes by tap on the phone size; opens on hover on desktop (earlier run) |
| Contrast, computed from the colours | Lowest text pair 6.43:1, lowest focus ring 3.86:1. Text over the 3D film was judged by eye |
| Short laptop 1280×640, tablet 1024×768 | Both had overlaps; fixed and looked at again |
| JavaScript off | Earlier run: all text visible |
| WebGL off | Earlier run, partial: page loads, loader does not stick |

**Scroll audit.** No score is given, because a real phone and load timing are missing. The page uses native scrolling and pinned chapters, never traps the wheel, runs the same backwards, and the film can be paused. Watch point: the desktop page is about 24 screens long, and the film is the longest part.

**Accessibility audit.** Machine pass not run. Screen reader walk not run; only the accessibility tree was read. 200% text zoom not checked. Do not call the page compliant.

## Stubs, by name

- `stripeLinks.scene`, `stripeLinks.experience`, `stripeLinks.signature` in `experience/promo-config.json`: empty. The button opens "Checkout opens soon".
- `experience-waitlist`: Netlify form. Capture never tested; it needs a deploy.
- `experience-onboarding`: Netlify form. Same.

## Not done or not known

- The February 1 price change is by hand. The list of places is in `experience/LAUNCH.md`.
- Ismeli has not confirmed the February 1 rise (`DECISIONS.md` 6). The page and the terms state it as fact.
- "Mostly taps, about fifteen minutes" is the copy deck's line. The onboarding form is mostly typing. Change one of them.
- No analytics are wired, so conversion cannot be measured.
- Stripe, Calendly and the redirect after a form were not opened or tested.

## Decisions I made

| Decision | Why |
|---|---|
| Native scroll and a small script of our own | No new dependency; less to break |
| Hero film kept, its scroll cut from 810 to 540 screen-percent (470 on phones) | Visitors reach the work and the price sooner |
| Only Mazerance has "Open the live site" | It was the only live site that matched our recording. Sigma OS and DataQuant open as recordings. Solana is labelled Concept |
| The price line in "The gap" is drawn to scale | The empty stretch to $11,000 makes the point honestly |
| Phone layouts are their own: swipe row, vertical price tape, stacked prints | Shrunk desktop scenes were unreadable |
| Tier buttons accept only `https://buy.stripe.com/` links | A typo cannot send a buyer elsewhere |
| Film caption is now "Your changes. Your approval before launch." | It matches the agreed process |
| Confirmation, onboarding and terms corrected | They still said a call was required, 30 to 60 days, January 4 and five spots |
| Old page code, styles, pictures and `portfolio.json` removed | Nothing used them. All of it is in git |
| `robots.txt` and `llms.txt` added | `DECISIONS.md` 7 |

## Tests changed

- `landing.test.cjs`: new, covers rows 1, 4, 5, 6 and 10.
- `experience.test.cjs`: rewritten. It pinned the old page's structure. It still pins the Stripe link.
- `customer-pages.test.cjs`: updated to the new confirmation wording, plus a check on the agreed terms.
- `visual-assets.test.cjs`: no longer visits a removed file.
- `studio.test.cjs`, `motion.test.cjs`: removed with the modules they tested.
