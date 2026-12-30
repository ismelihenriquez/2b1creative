# BAR: The Experience one-page site

## Original ask (verbatim, immutable)

"I want you to think about the website, make the website. Opus 5.6 is the best designer at the website, but also use Astra to help and push the website, you know, you have to look at what we're trying to sell and then the website itself has to show that we can do it, if we could do it for ourselves, we could do it for you type of thing. You know, the website that we built for Booger Desk was a pretty intense website, we need to push it to that limit, make it interactive, make it compelling, prove our point, and also optimize for conversion, keep them in tune, have a nice loading screen as well to draw them into the website and make sure it's also optimized for mobile. Motion graphics, animations, I'm not a fan of still sections, every section needs to have a some type of if it's going to have a stop scroll and you know, things come in, fade in, fade out, slide in, slide out, whatever, to keep the user engaged, but the also top navigation or however we do the navigation will take people to that section of the page. And I kind of want to optimize for a one pager [...] make sure we have smooth scrolling when someone clicks on the navigation at the top [...] CTAs, you know, problem, solution, we already talked about the anchoring [...] Bring in the design team run step 9 and just build it push the limits be delusional"

## Reference standard

The Booger Desk website at `/Users/dallionking/SSS Projects/products/booger-desk/Booger Desk/Website` (read-only, for intensity of motion and interaction; no asset, copy or brand element is taken from it). The page must match it on: a loading screen, motion in every section, and scroll-linked staging. Nothing outside this list can fail the page against the reference.

## NS line

NS-1: "A local business owner gets a site their competitors do not have, live in as little as 14 days from payment ... at a fixed price, with no meeting required."

## Measured criteria

| # | What must be true | How it is checked |
|---|---|---|
| 1 | `/experience/` is one page with the 8 chapters of `docs/landing-page/LANDING-PAGE.md` in order, each a `<section>` with an id | `node --test tests/landing.test.cjs` |
| 2 | A top navigation links to each chapter and a click smooth-scrolls there; the nav works on a phone | Browser walk at 1440×900 and 390×844: click each link, read `scrollY` and the section's `getBoundingClientRect().top` (within 120 px of the top) |
| 3 | A loading screen shows before the hero, then leaves; it is skipped under reduced motion and never blocks longer than 4 s | Browser walk: screenshot at 200 ms and at 5 s; `prefers-reduced-motion` run |
| 4 | Every chapter moves: each has at least one enter animation and one scroll-linked or exit animation. No chapter is static | Test asserts every chapter declares its motion; browser walk samples computed transform or opacity of a marked element at three scroll positions per chapter and sees a change |
| 5 | Copy matches the copy deck: the 8 headlines, launch prices $1,500 / $2,000 / $3,000, regular prices $2,500 / $3,500 / $5,000, "goes up" wording, the tooltip, the refund line | `tests/landing.test.cjs` string checks |
| 6 | Nothing false: no countdown, no spot counter, no "was $", no testimonial, no client logo, no security or results claim; concepts labelled "Concept" | `tests/landing.test.cjs` negative string checks |
| 7 | Phone 390×844: no sideways scroll, "Start my site" on the first screen, every tap target at least 44×44, no text under 12 px | Browser walk with measurements |
| 8 | No long freeze: worst gap between frames during a scripted full-page scroll is under 250 ms on desktop and under 400 ms at phone size (baseline 1,715 ms and 1,691 ms) | Scripted scroll with `requestAnimationFrame` gap log, raw numbers in EVIDENCE |
| 9 | Zero console errors and zero failed requests on load and full scroll | Browser snapshot diagnostics |
| 10 | The headline, all six prices, the delivery windows and the FAQ answers are in the HTML with JavaScript off | `tests/landing.test.cjs` reads `experience/index.html` as text |
| 11 | Reduced motion: no scroll-jacking, no autoplay motion, all content readable | Browser run with `prefers-reduced-motion: reduce` |
| 12 | Every test file passes | `node --test tests/*.test.cjs` |

## What must stay intact

- The owner's cinematic, scrapbook, film-print identity and her 3D studio journey as the hero.
- `/experience/onboarding/`, `/experience/confirmed/` and `/experience/terms/` still load with zero console errors.
- The existing Stripe link in `experience/promo-config.json` is not opened, changed or charged.
- No merge of PR #1, no production deploy, no change outside this repository.
- No new paid asset or paid dependency.

## Judge

Builder family: Claude (Opus 5.6, effort high). Judge: `judge=gpt-6.3-astra effort=high` on `codex_lonesigma3`. Judge-round cap: 2, then the open gaps go to OWED.md and the morning report.

## Budget

Rounds 3 · wall-clock 8 h · max concurrent seats 1 writer (one checkout, no worktrees) · zero-movement limit 2.
