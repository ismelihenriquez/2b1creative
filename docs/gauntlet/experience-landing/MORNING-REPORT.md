# Morning report: The Experience one-page site

Overnight run, 2026-12-30. Branch `feature/experience-eoy-2026`. PR #1 is still open and unmerged.

## Verdict

**Built and pushed, ready for you to look at. Not cleared by the judge.** The final judge passed 11 of 12 checks and held it on two last findings. Both were fixed after that verdict and have not been re-judged. No tier can take a payment yet: the three Stripe links do not exist.

## What shipped

One page, eight chapters, each with its own motion: Intro, Showroom, The gap, How it works, The offer, The promise, Questions, Finale.

- Loading screen, gone by 2.76 seconds.
- Top menu with one link per chapter. Each click smooth-scrolls to its chapter.
- Showroom of our own work, each card labelled Live site, Recording or Concept.
- Day-by-day plan for Scene, with a sample direction card the visitor stamps on Day 4.
- Three tiers at launch prices, each showing the price it goes up to on February 1.
- A close where the visitor types their business name and sees it on the sign.
- Phone layout and a reduced-motion version.
- Terms, intake and confirmation pages updated to the agreed terms.

## Evidence

| Check | Result | Who measured |
|---|---|---|
| `node --test tests/*.test.cjs` on the final commit | `# tests 31` `# pass 31` `# fail 0` | coordinator |
| Bar file unchanged | `d931f423b234bfea3b67af23128eeb6cf7fc1387` | coordinator and judge |
| Round 1 findings B1 to B8 | 8 of 8 fixed | judge, round 2 |
| The 12 bar checks | 11 pass, 1 fail (truth check), at `887c421` | judge, round 2 |
| Menu links landing on their chapter | 8 of 8 at both sizes, worst miss 0.42 px | judge |
| Worst frame gap on a paced scroll | 33.4 ms desktop, 33.9 ms phone size (bar 250 and 400) | judge |
| Console errors and failed requests | 0 | judge |
| Tests weakened to pass | none found: 136 lines added, 3 removed | judge |

Before the rebuild the worst frame gap was 1,715 ms on desktop and 1,691 ms at phone size.

The one failed check was two findings. The sample card could be stamped "Approved" while Day 3 was on screen. The terms held the launch price past January 31 for anyone who left an email, which nobody approved. Both are fixed in `132bf5c`. The stamp fix is covered by a new test line. No judge has looked at that commit.

Pictures are in `EVIDENCE/`, named `44d80cd-<size>-<chapter>.png`. Judge reports: `EVIDENCE/REPORT-critic-r1.md`, `EVIDENCE/REPORT-critic-r2.md`. Builder reports: `EVIDENCE/REPORT-builder.md`, `EVIDENCE/REPORT-builder-r2.md`.

## Commits

| Commit | What |
|---|---|
| `6d8ca34`, `77fa977` | Round 1: the eight-chapter rebuild |
| `fac11ca`, `e86a624`, `89fe6fe`, `44d80cd` | Round 2: eight fixes and six upgrades |
| `887c421` | Round 2 evidence |
| `132bf5c` | The last two fixes |

## The final output: everything decided

### The offer

| Tier | What you get | Launch price, through Jan 31, 2027 | From Feb 1, 2027 | Live in |
|---|---|---|---|---|
| Scene | One immersive page, copy refined, 2 rounds of changes | $1,500 | $2,500 | 14 days |
| Experience | One immersive page plus up to 5 more pages, copy written, 2 rounds | $2,000 | $3,500 | 14 to 30 days |
| Signature | Two immersive scenes, up to 8 more pages, copy written, 3 rounds, 30 days of text and image changes | $3,000 | $5,000 | 30 to 45 days |

- The clock starts at payment. Days spent waiting on the buyer do not count.
- Full refund before work starts. None after. Work starts when the buyer approves the direction card.
- No call needed. A call is optional.
- First buyers: US local service businesses, such as home services and small law firms.
- One business. Dallion's agents build every site. Payment goes through Ismeli's account.
- The page says "goes up to", never "was", because no one has paid the regular price.

### Payment: Stripe, not Whop

Stripe has a test mode an agent can drive from the command line. Whop's tools work on live money only, and new Whop accounts are capped at $2,500 per checkout link. Stripe's cut is 2.9% plus $0.30: $43.80, $58.30 and $87.30 on the three launch prices.

### What the market research found

- The $1,500 to $3,000 band is crowded with plain fixed-price sites delivered in 7 to 21 days.
- Nobody was found selling real 3D sites in that band. Studios that do start near $11,000.
- No evidence that 3D sites convert better. Do not claim it.
- Immersive sites are often slow on phones, so every site gets a recorded phone speed score.
- AI builders can make a 3D scene. The page does not say they cannot. It says the camera path, the phone version and the finish are the work.
- No proof of a first-quarter spending spike. The January deadline is our own launch price, which is real.

### The audit of the old page, and what happened to each finding

| # | Finding on the old page | Now |
|---|---|---|
| 1 | Three visual styles that felt like three sites | One style across all eight chapters |
| 2 | Game-like 3D with no selling job | Kept as the intro, rebuilt around the offer |
| 3 | A 1.7 second freeze while scrolling | Worst gap 33 ms |
| 4 | Thin proof | Showroom of four of our own sites, honestly labelled |
| 5 | Price anchor did not match the offer | Launch price next to the February price on every tier |
| 6 | "10 of 10 spots" counter | Removed |
| 7 | Hedging copy | Rewritten from the approved copy deck |
| 8 | One way in | Three tiers, an email fallback, an optional call |
| 9 | Flat, still sections | Every chapter enters, moves with scroll and leaves |
| 10 | Phone details | No sideways scroll, 44 px taps, close button 46 by 46 |

The audit file is at `personal/sigma-software-solutions/2B1-EXPERIENCE-AUDIT.md`. It has not been sent to Ismeli.

## The five asks

| # | Ask | State |
|---|---|---|
| 1 | Final output from the audit and everything decided | done: this report |
| 2 | Build the one-page site | partly: built and pushed; cannot take a payment until the Stripe links exist; not tried on a real phone |
| 3 | Astra helps and pushes it | done: two judge rounds, 6 of its 8 design ideas built |
| 4 | Step 9 with the design team | partly: copy, build and two checks done; last two fixes not re-judged; Sigma receipts owed |
| 5 | Morning report, push notification, thread rename | done |

## Decisions made while you slept

All 14 are in `DECISIONS.md` with reasons and how to undo each. The ones you may want to overrule:

1. **Tier windows.** 14 days, 14 to 30, 30 to 45. This is a reading of "14 to 45 days depending on size".
2. **Buttons do not charge.** With no Stripe link, each button takes an email and says checkout opens soon.
3. **The February 1 price rise is on the page and in the terms.** Ismeli has not confirmed it.
4. **The email price-hold promise was removed.** The builder had promised the launch price after February 1 to anyone who left an email. Nobody approved that, so the page now says launch prices apply to payments made through January 31, 2027.
5. **Copy softened after the first judge look.** "Pay today" and three other lines the page could not back up were replaced.
6. **Search and AI crawlers are allowed.**
7. **The last two fixes were made by the coordinator**, not a third builder round, because each was a few lines.

## What is left

The full list of 12 is in `OWED.md`. The ones that matter:

- A reviewer has not seen `132bf5c`.
- Not tried on a real phone or with a screen reader.
- The email form and intake form cannot be tested until the site is deployed.
- Nothing reads the visitor events yet, and `purchase` is not wired.
- The February 1 price change is a hand edit, listed in `experience/LAUNCH.md`.

## What needs you

1. **Look at the page** and say what to change.
2. **Ismeli: create three Stripe payment links**, one per tier. Until then nobody can pay.
3. **Ismeli: confirm the February 1 price rise.**
4. **Both of you: should an email left in January hold the launch price?** It helps conversion while checkout is closed. It also commits her to old prices. Off for now.
5. **Merge and deploy are hers.** PR #1 was not merged and nothing was deployed.
6. **Where the first ten buyers come from** is still open. The first-ten-customers runbook can start once someone can pay.
