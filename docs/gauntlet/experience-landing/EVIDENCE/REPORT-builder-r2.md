# Builder report, round 2: The Experience landing page

Builder: Claude Opus 5.6, one writer, no subagents. Branch `feature/experience-eoy-2026`, from `deef45b`.
Site commits: `fac11ca` (the round), `e86a624` (tidy), `89fe6fe` (first loading print), `44d80cd` (preview clips, **final site commit**). All evidence below is from `44d80cd` unless a row says otherwise. This report does not grade itself.

**Bad news first**

- No tier can be paid for yet. The three Stripe links are empty, so each button opens the email dialog.
- Reduced motion was **emulated**, not switched on. T3's browser cannot set it. My harness forced the script preference and turned the page's own reduce CSS rule on.
- No real phone, no screen reader and no automated accessibility scan was used. "Phone" means a 390×844 window on a Mac.
- Frame gaps are worse than in round 1: worst 85.1 ms on desktop and 135.8 ms on the phone size (bars 250 and 400). An earlier phone run on `e86a624` had a worst gap of 45.1 ms. The Mac was busier later, but I did not prove that is the cause.
- I added a promise to the terms that the owner should read: see "Decisions", first row.

## The eight findings

| # | What changed | What shows it |
|---|---|---|
| B1 | Headline is "From payment to live in as little as 14 days." The "Checkout opens soon…" line sits under each tier button while its link is empty, and goes when a link is present. Deck, terms, waitlist page and tests match | Clicks, both sizes: 3 of 3 tiers open the dialog with the right tier, email field focused, line visible. `funnel.test.cjs` runs the click code both ways |
| B2 | "Sites we built. Step inside." Each card shows Live site, Recording or Concept, with a matching button. "08:58 to 23:00" and the other unproven claims are gone | `landing.test.cjs`; `44d80cd-1440x900-2-showroom.png`, `44d80cd-390x844-2-showroom.png` |
| B3 | Day 0 is "You pay and fill in your brief." with a real screenshot of step one of the onboarding form, one crop per size | `44d80cd-390x844-4-how-day0.png` |
| B4 | The close button stays inside the window | Phone size: 46×46, x 297.3 to 343.3, y 30 to 76 in a 375×844 window, for all three recordings, both corners clickable. The Solana concept: 46×46, also fully on screen |
| B5 | A category button brings its example into view at once and moves focus to it | Emulated reduce, 4 of 4 buttons at both sizes. Desktop: example inside 203 to 696 of 900. Phone: inside 159 to 684 of 844 |
| B6 | Previews are paused and reused; `src` is never stripped. They now use short clips that download whole | Paced scroll, about 1.3 s per showroom position: 0 failed requests, each clip requested once, one playing at a time. Phone: no video loads. Fast full scroll: 0 failed at both sizes |
| B7 | "This costs what the template shop does." with $1,500 at its true place on the ruler. New FAQ line, same in the JSON-LD. ® removed from the four `/experience` pages; no registration is on file in the repo | `landing.test.cjs`; `44d80cd-1440x900-3-gap.png` |
| B8 | The film fade and the phone bar slide only run when motion is allowed. A real `prefers-reduced-motion` rule is in `landing.css` | Emulated reduce, both sizes: 0 elements with a transition or animation, 0 animations during a scroll, 0 videos, no loader |
| Also | Day 3 print is unstamped. The timeline carries the label "Scene" | `landing.test.cjs`; `44d80cd-1440x900-4-how.png` |

B6 needed a second fix. The reused previews were clean when paced, but on `89fe6fe` a fast scroll still cut one 6 MB download short. The three clips are 1.27 to 1.38 MB each.

## The six upgrades

| # | State | Notes |
|---|---|---|
| 1 Close | Done | The typed name is set on the sign, live, with "Start my site" beside it on desktop and below it on a phone. Tested with "Marisol & Sons Roofing": it fits. localStorage, sessionStorage and cookies stayed empty |
| 2 Offer | Done | Stubs line up, all three buttons are in the first desktop view, and the clock, the delay rule and the optional call sit under them. The phone bar hides while a tier button is on screen |
| 3 How it works | Done | The visitor stamps the sample card on Day 4 and can lift the stamp. All six days are plain text under reduce and in the HTML. **JavaScript off was not walked again this round** |
| 4 Loader and hero | Done | First print in frame at the first reading: 217 ms desktop (100%), 330 ms phone (98%). Nothing was read at exactly 200 ms. First 100 px of scroll changes 47.4% of the film picture on desktop and 71.8% on the phone size. Scroll cue added. The print's angle carrying into the laptop was judged by eye |
| 5 Promise | Done | Shorter hold. Each promise shows one artifact: the approval line, the refund sentence quoted from the terms, the handoff checklist |
| 6 Events | Done, partly walked | In the browser: `offer_view`, `showroom_open`, `faq_open`. By test only: `checkout_started`, `email_interest`, `live_site_open`, `call_link_click`. No vendor script, no personal data |

No showroom demo was added for a business that was not built.

## Tests

| Command | Real output |
|---|---|
| `node --test tests/*.test.cjs` | `# tests 31` `# pass 31` `# fail 0` (`44d80cd-tests.txt`) |
| 33 deliberate breaks in a scratch copy | `33 of 33 deliberate breaks caught` (`44d80cd-mutations.txt`) |

`funnel.test.cjs` is new: it runs the tier click with a link, without one, and with a missing or malformed `promo-config.json`. `landing.test.cjs` now fails on every string removed above.

## The walk

| Check | 1440×900 | 390×844 |
|---|---|---|
| Full scroll, frames logged | 1,396 | 1,306 |
| Median / 99th percentile / worst gap | 6.1 / 33.1 / **85.1 ms** | 6.1 / 51.2 / **135.8 ms** |
| Errors / failed requests | 0 / 0 | 0 / 0 |
| Nav links that land on their chapter | 8 of 8, 0 px off | 8 of 8, 0 px off |
| Chapters with 3 different motion states of 3 | 8 of 8 | 8 of 8 |
| Sideways scroll | none | none |
| Targets under 44×44, text under 12 px | not measured | none, none |

Onboarding, both confirmation pages and terms: 0 errors, 0 failed, no sideways scroll at both sizes. 720×450 and 320×640 windows, close to 200% zoom: no sideways scroll. A quick accessibility read found 58 focus stops, none unnamed, and no missing alt text. That is not a compliance claim.

Raw numbers: `44d80cd-walks.txt`, `44d80cd-1440x900-frame-gaps.csv`, `44d80cd-390x844-frame-gaps.csv`.

## Decisions I made

| Decision | Why |
|---|---|
| **Terms now honour the launch price for anyone who leaves an email through January 31, 2027 while checkout is closed** | The new line under each button promises it. Without the clause the page and terms disagree. The owner should confirm it |
| ® removed on `/experience` pages only | The home page still has one ®. It was outside this brief |
| Click and event code moved to `experience/funnel.js` | The tests can run it on its own |
| Day 4 is its own step | Approval happens on Day 4, not Day 3 |
| Our mark at $3,000 on the ruler reads "for our largest" | One dot at $1,500 hid the top price |
| The concept opens in the same viewer as the recordings | One way to look at every example |
| Nine-second preview clips, cut from our own recordings | They download whole. No new paid asset. The Sigma OS clip starts at second 9 |
| "Change the look" button on the sign | One tap shows a second style |
| Close headline is smaller | It ran into the sign |

## Stubs, by name

- `stripeLinks.scene`, `stripeLinks.experience`, `stripeLinks.signature`: empty. The button opens the email dialog.
- `experience-waitlist`, `experience-onboarding`: Netlify forms. Capture never tested; it needs a deploy.
- `purchase` event: not wired.
- `window.dataLayer`: events go in, nothing reads them.

## Not done or not known

- Real reduced-motion setting, real phone, screen reader, automated accessibility scan, JavaScript-off walk.
- Stripe, the call link's page and the forms were not opened or submitted.
- The February 1 price change is by hand. The list is in `experience/LAUNCH.md`.
- On phones the offer shows Experience first, but keyboard order is still Scene, Experience, Signature.
- The showroom choice is not carried into the close.
- The desktop page is still about 24 screens long.
