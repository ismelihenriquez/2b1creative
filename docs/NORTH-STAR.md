# The Experience North Star

STATUS: signed 2026-12-30 - amended: none

Drafted at the end of Step 1 from the approved discovery answers. After signing it changes only by ratified amendment (NS-8).

## NS-1 The promise

A local business owner gets a site their competitors do not have, live in as little as 14 days from payment, and 14 to 45 days depending on site size and how fast the buyer sends the intake and feedback, at a fixed price, with no meeting required. decided-by: operator "start with live within 14 days, and then 14 to 45 days"

## NS-2 Who it serves

The owner of a US local service business, home services or a small law firm first, whose site looks like every competitor's. decided-by: operator "I like your first buyers"

## NS-3 The first-week moment

They open the private preview of their own site on their phone (J-6). decided-by: proposal

## NS-4 Trust model

They trust us with their brand files, business details and contact information. We keep them out of the repository and out of public storage, and we contact no one they name without their permission. decided-by: evidence (docs/EXPERIENCE-HANDOFF.md sections 5 and 8)

## NS-5 The scoreboard

Every feature moves at least one line here; each line becomes a Step 15 event.

### NS-5.0 The North Star metric

Name: sites live inside their promised window.

Definition: count of buyer sites approved and live on the buyer's domain inside the window promised for their tier (Scene 14 days, Experience 30, Signature 45, counted from payment, less the days spent waiting on the buyer), per calendar quarter.

Value claim: each one is a buyer who got the promised site in the promised time.

Baseline: unmeasured.

Target: PROPOSAL, 8 in Q1 2027.

Review trigger: a tier window changes, or the first ten builds show the clock should start at a different point.

Event: filled at Step 15.

decided-by: operator "start with live within 14 days, and then 14 to 45 days"

### Inputs (3–5)

#### NS-5.1 Paid orders per month (successful Stripe payments). decided-by: proposal
#### NS-5.2 Intake completion: intakes submitted divided by payments, within 7 days of payment. decided-by: proposal
#### NS-5.3 Direction cards approved in writing with no call booked, divided by cards sent. decided-by: proposal

### Guardrails (1–2)

#### NS-5.g1 Mobile Lighthouse performance score of each delivered site stays at 70 or higher. decided-by: proposal

## NS-6 Non-goals

#### NS-6.1 We do not sell plain template sites; a buyer who needs one is told a builder at $17 a month is the right choice. decided-by: evidence (market analysis section 5)
#### NS-6.2 We do not require a sales call. decided-by: operator "you can make it optional"
#### NS-6.3 We do not build custom backends, stores or logins inside the fixed price. decided-by: evidence (docs/EXPERIENCE-HANDOFF.md section 2)

## NS-7 Boundaries

#### NS-7.1 Ismeli Henriquez owns the site, the brand and the Stripe account; nothing merges, deploys or changes in live payment settings without her approval. decided-by: evidence (docs/EXPERIENCE-HANDOFF.md section 1)
#### NS-7.2 No claims of security testing, guaranteed traffic, revenue or conversions, and no deadline or spot count that is not real. decided-by: evidence (docs/EXPERIENCE-HANDOFF.md section 2)

## NS-8 Governance

Changes only by ratified amendment: a dated file named NORTH-STAR-AMENDMENTS-PROPOSED-(date).md in docs/amendments/ with rows id, line it changes, effect, evidence, status. The owner ratifies it and it is renamed to RATIFIED with the date. A dropped line deletes its anchor and every citation of it in live documents in the same change.

```sigma-decides
north-star.promise: a site competitors lack, live in as little as 14 days and within 45, fixed price, no meeting required @ ## NS-1 The promise
north-star.audience: owner of a US local service business, home services or small law firm first @ ## NS-2 Who it serves
north-star.first-week: opens the private preview of their own site (J-6) @ ## NS-3 The first-week moment
north-star.trust: brand files and contact details stay private; no third-party contact without permission @ ## NS-4 Trust model
north-star.scoreboard.0: sites live inside their tier window; proposed 8 in Q1 2027 @ ### NS-5.0 The North Star metric
north-star.scoreboard.1: paid orders per month @ #### NS-5.1
north-star.scoreboard.2: intake completion within 7 days of payment @ #### NS-5.2
north-star.scoreboard.3: direction cards approved with no call @ #### NS-5.3
north-star.scoreboard.g1: mobile Lighthouse score 70 or higher @ #### NS-5.g1
north-star.non-goal.1: no plain template sites @ #### NS-6.1
north-star.non-goal.2: no required sales call @ #### NS-6.2
north-star.non-goal.3: no custom backends inside the fixed price @ #### NS-6.3
north-star.boundaries: the site owner approves every merge, deploy and payment change; no unreal claims or urgency @ ## NS-7 Boundaries
```
