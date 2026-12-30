# The Experience (2B1 Creative) - Product Requirements Document
**Version:** 1.0 | **Date:** 2026-12-30 | **Status:** Approved 2026-12-30

This extends the site already built on `feature/experience-eoy-2026`. Ismeli Henriquez owns the site and the brand. Her handoff (`docs/EXPERIENCE-HANDOFF.md`) stays the spec for the intake screens. She agreed on 2026-12-30 to the changes this document makes to her written terms (optional call, 14 to 45 days, three tiers, no counter).

## Executive Summary

The Experience sells a custom interactive website to the owner of a local service business at a fixed price of $1,500, $2,000 or $3,000. Coding agents build every site. The buyer pays online, fills an intake, approves a one-page direction card, and the site is live in as little as 14 days from payment. Larger sites take up to 45 days. A call is available and not required.

No one found sells real interactive or 3D work between a $2,000 fixed-price shop and an $11,000 studio (`docs/research/market-analysis-2b1-experience.md`, section 4). The site at `/experience/` is the storefront and the first proof.

### Lean Canvas

| Problem | Customer segments | Unique value | Solution | Channels | Revenue | Costs | Key metric | Unfair advantage |
|---|---|---|---|---|---|---|---|---|
| A local business site looks like every competitor's; studios start near $11,000 (Problem Statement) | Owners of US home-services firms and small law firms (Target Users) | A directed immersive site at a fixed-price-shop price, in as little as 14 days (Value Equation) | Pay, intake, direction card, preview, two revision rounds, launch (User Journey) | open | One-time $1,500 / $2,000 / $3,000 (Business Model) | open: agent cost and hours per build are not measured | Sites live inside their promised window (NS-5.0) | Agents that build interactive sites, with a growing set of live portfolio sites |

## Problem Statement

### The Problem
The owner of a local service business has a template site. A studio that makes interactive sites quotes $11,000 to $50,000 and takes months. Fixed-price shops at $1,900 to $2,500 deliver five to seven plain pages. AI builders produce a draft the owner then has to direct and fix. The owner who wants an immersive site has no option at a price a small business pays without a meeting.

### Why It Matters Now
58% of 406 US small-business owners plan a redesign or refresh in the next 12 months (Clutch, 2025). AI builders made a plain site cheap, so a plain site no longer sets a business apart. No Q1 spike in website spending was found; the new year is a hook, not a demand fact.

## Target Users

### Primary User
The owner of a US local service business, home services or a small law firm first. They decide alone or with one partner. Their site looks like every competitor's. They have seen an immersive site and do not know how to get one. They will not sit through a sales process for a $2,000 purchase.

### First buyer and proof
- Who buys first: that owner (operator's choice, 2026-12-30; assumption, no buyer interviewed).
- Proof: one real business goes from payment to an approved live site inside its tier window with no call (assumption until done).
- Where the first ten are found: open.

### Secondary Users / Stakeholders
- Ismeli Henriquez: owns the brand, the site, the Stripe account and the customer relationship.
- Dallion King: runs the agents that build each site.
- The buyer's own customers, who use the finished site on a phone.

## User Journey

| Id | Moment | What they do | Where it hurts today | Evidence | Speaker |
|---|---|---|---|---|---|
| J-1 | Sees an immersive site in a post or ad and clicks | Lands on the 2B1 page | Their own site looks like every competitor's | assumed | founder |
| J-2 | Scrolls the page and opens the showroom | Looks for a business like theirs | Studios quote $11,000 and up; AI builders gave them a template | assumed; prices are market evidence | founder |
| J-3 | Picks a tier and pays | Stripe checkout | Most studios want a sales call first | assumed | founder |
| J-4 | Fills the intake | Short guided screens: brand, current site, offer, process documents, files | Long essay forms; repeated questions | observed (owner walkthrough, handoff section 4) | founder |
| J-5 | Gets a one-page direction card and approves it | Reads sitemap, style, copy approach and scope; approves in writing or books the optional call | Nothing is agreed in writing before work starts | assumed | founder |
| J-6 | **Peak:** opens the private preview of their own site | Scrolls it on their phone | Waiting 30 to 60 days | assumed | founder |
| J-7 | Sends up to two rounds of changes, approves, goes live, gets the code | Domain connected | Scattered feedback, no ownership | assumed | founder |

## Jobs / Core Use Cases

| Job / Use Case | Journey Moment | Current Friction | Desired Outcome |
|---|---|---|---|
| Judge whether this studio can make my kind of site | J-2 | Portfolios show unrelated work | A live site for a business like mine |
| Buy without a meeting | J-3 | Quote calls and proposals | A price, a scope and a pay button |
| Tell them about my business once | J-4 | Essay forms, repeated questions | Mostly taps, my existing site and documents reused |
| Agree what I am getting before work starts | J-5 | Scope lives in someone's memory of a call | One written page I approve |
| See my site quickly | J-6 | Months of waiting | Live in as little as 14 days |
| Own what I paid for | J-7 | Platform lock-in | The code and my own accounts |

## Opportunity Map & Assumption Tests

All rows are hypotheses. No customer interviews exist.

| Desired Outcome | Opportunity | Candidate Solution | Assumption | Evidence Type | Next Test | Owner | Scope Decision if Disconfirmed |
|---|---|---|---|---|---|---|---|
| Buy without a call | Remove the meeting | Direction card approved in writing | Buyers at $1,500+ will pay with no call | Market (five shops sell this way, no sales data) | Count calls booked among the first 10 buyers | Dallion | Make the call the default step again |
| A site like no competitor's | Immersive scene | One directed scroll scene per site | Local service owners want this | Inference | Show the home-services and estate-law sites to 10 owners | Dallion | Lead with a different buyer |
| A site in 14 days | Agent build line | Intake feeds agents directly | A build fits in 14 days | Inference | Time one order from payment to live | Dallion | Lengthen the promise before selling it |
| Margin at $1,500 | Low delivery cost | Agents do the build | Cost per build leaves margin | Inference | Log agent cost and hours on one build | Dallion | Raise the floor or cut scope |
| Fast on a phone | Lightweight scene | Phone fallback and a speed budget | A 3D scene can stay fast on phones | Inference (the current build freezes 1.7 s once) | Lighthouse run on each build | Dallion | Fewer effects on phones |

## Value Equation Assessment

- **Dream Outcome:** a site their competitors do not have. Evidence: inference.
- **Perceived Likelihood:** weakest term. Three portfolio pieces today, all recordings of Dallion's own products. The four portfolio sites (lighting store, Miami real estate, estate law, home services) with live links raise it.
- **Time Delay:** 14 to 45 days from payment to a live site, by tier, against 7 to 21 days for plain fixed-price sites and about 7 months for agencies.
- **Effort & Sacrifice:** one intake and one approval. No call required.
- **Evidence and proof plan:** see the Opportunity Map. Nothing here is proven by a buyer yet.

## Evidence Register

The full register with sources is in `docs/research/market-analysis-2b1-experience.md`, section 7. Summary: prices and delivery times of competitors are market evidence with high or medium confidence. Demand among local service owners, build cost, no-call conversion and phone speed are untested.

## Product Scope

### In Scope (P0)
- Offer section on `/experience/` with the three tiers, each with its own checkout (J-3).
- Intake rebuilt to the screens in the owner's handoff sections 5 and 6, plus three additions: the buyer's offer, their process documents, and private links to files (J-4). Direct upload waits for private storage (Step 2).
- Direction card: one page sent to the buyer with sitemap, style, copy approach, scope and the launch date for their tier, with written approval recorded (J-5).
- Optional call link on the confirmation page and the direction card (J-5).
- Showroom that shows sites by business type, with live links where they exist (J-2).
- Fix the 1.7 second scroll freeze and the phone tap-size and contrast findings in the audit (J-1, J-2).

### In Scope (P1)
- Emailed copy of the brief to the buyer (J-4).
- Payment webhook that matches a payment to an intake without a person checking (J-3, J-4).
- The four portfolio sites added to the showroom as they finish (J-2).
- Home, `/work` and `/experience` in one visual style (J-1).

### Out of Scope
- Custom backends, databases, logins or stores for buyers' sites.
- Hosting, domain registration and ongoing maintenance as part of the one-time price.
- Logo or full brand identity design.
- Whop, or any second payment provider.

### Do NOT Build
- Do NOT add a countdown, a spot counter or any deadline that is not real.
- Do NOT claim security testing, guaranteed traffic, revenue or conversions.
- Do NOT say AI cannot make 3D sites.
- Do NOT show a project in the showroom that was not built by this team, or a concept as a client project.
- Do NOT merge PR #1, deploy to production or change live payment settings without Ismeli's approval.
- Do NOT put customer names, emails or payment details in the repository.

## Success Metrics

| Metric | Role | Definition | Baseline | Target | Source | Event | Time Horizon |
|---|---|---|---|---|---|---|---|
| Sites live inside their promised window | north-star | See NS-5.0 in `docs/NORTH-STAR.md` | unmeasured | proposed | proposed target | Step 15 | Q1 2027 |
| Paid orders | input | Successful Stripe payments per month | 0 (promo config, 2026-12-30) | proposed: 10 in Q1 2027 | proposed target | Step 15 | Q1 2027 |
| Intake completion | input | Intakes submitted divided by payments, within 7 days of payment | unmeasured | proposed: 90% | proposed target | Step 15 | Q1 2027 |
| Card approved without a call | input | Direction cards approved in writing with no call booked, divided by cards sent | unmeasured | proposed: 60% | proposed target | Step 15 | Q1 2027 |
| Phone speed | guardrail | Mobile Lighthouse performance score of each delivered site | unmeasured | proposed: 70 or higher | proposed target | Step 15 | every build |
| Refund rate | guardrail | Refunds divided by payments, per quarter | unmeasured | proposed: under 10% | proposed target | Step 15 | Q1 2027 |

## Business Model / Monetization Trigger

- **Monetization in scope:** yes.
- **Stream:** the business owner pays 2B1 Creative once per website. Billing unit: one site. Ismeli's Stripe account invoices. Main cost driver: agent usage and the hours a person spends directing and checking. Evidence of willingness to pay: competitor prices only. Cheapest test: the first paid order.
- **Locked at Step 1.5:** three one-time tiers, Scene $1,500, Experience $2,000, Signature $3,000 as launch prices through January 31, 2027, then $2,500, $3,500 and $5,000. Live in as little as 14 days, 14 to 45 by tier and buyer response time. Full refund before work starts; none after. Details in `docs/specs/OFFER_ARCHITECTURE.md`.

## Assumptions and Risks

| Assumption / Risk | Category | Evidence Type | Confidence | Rank | Owner | Next Test | Scope Decision if Disconfirmed |
|---|---|---|---|---|---|---|---|
| Local service owners will pay $1,500+ for an immersive site | desirability | Inference | Low | 1 | Dallion | First 10 buyers; show two portfolio sites to 10 owners | Change the first buyer |
| A build costs little enough and fits in 14 days | viability | Inference | Low | 2 | Dallion | One timed, costed build | Raise the price floor or lengthen the date |
| Buyers pay and approve without a call | desirability | Market | Low | 3 | Dallion | Calls booked among the first 10 | Call becomes the default |
| A 3D site can stay fast on phones | feasibility | Inference | Low | 5 | Dallion | Lighthouse on each build | Lighter phone version |
| Buyers supply usable assets in the intake | usability | Observed in the owner's walkthrough | Medium | 6 | Ismeli | First three intakes | Agents draft copy and source licensed images |
| Stronger AI builders close the gap | viability | Market | Medium | 7 | Dallion | Re-run the builder test each quarter | Sell direction and speed, drop the price floor |

Premortem. A year from now this failed because: no local owner wanted it (row 1), builds took a person a week each (row 2), buyers would not pay unseen (row 3).

## Open Questions

- Which reference price goes on the page? Hers says $4,000 to $10,000. The sourced figure is studio work from $11,000.
- Where are the first ten buyers found?
- What does one build cost in agent usage and hours?
- Who hosts the buyer's site after handoff, and who pays?

## Decision Table

| Decision | Status | Owner | Next Step |
|---|---|---|---|
| One business under 2B1 Creative | Decided | Dallion | none |
| Agents build every site | Decided | Dallion | none |
| Stripe on Ismeli's account | Decided | Dallion | Ismeli creates the links |
| Call optional, 14 to 45 days, three tiers, no counter | Decided; Ismeli agreed 2026-12-30 | Dallion and Ismeli | Update the terms page and Stripe |
| No refunds once work has started | Decided | Dallion | Update the terms page |
| First buyer: local service businesses | Decided | Dallion | First ten customers runbook |
| Reference price on the page | Open | Ismeli | Step 9 |

## Lightweight Feasibility Preview

| Entity | Purpose | Relationships | Complexity |
|---|---|---|---|
| Order | A paid tier | One per buyer, from Stripe | Standard |
| Intake | The buyer's answers and file references | One per order | Standard |
| Asset | An uploaded file or private link | Many per intake | Needs private storage |
| Direction card | The written scope and its approval | One per order | Standard |

| Service | Purpose | Required Now? | Risk |
|---|---|---|---|
| Netlify hosting and Forms | Site and intake capture | Yes, in place | Low; repeating fields and uploads may exceed Forms |
| Stripe Payment Links | Checkout for three tiers | Yes; one link exists | Low |
| Stripe webhook | Match payment to intake | Later | Medium; needs a server function |
| Private file storage | Buyer uploads | Later | Medium; personal data, access control |
| Email sender | Brief copy and direction card | Later | Low |
| Calendly | Optional call | Yes, in place | Low |

Delivery risks: buyer files and contact details are personal data and must stay out of the repository and out of public storage. Step 2 receives the rows above as constraints, not as settled choices.

## Step 1.5 Trigger Decision
- **Run Step 1.5 now?** Yes.
- **Why:** money changes hands and the tiers change what the page and the intake must do.

```sigma-decides
prd.problem: no real interactive site is sold between $2,000 template shops and $11,000 studios @ ## Problem Statement
prd.user: owner of a US local service business, home services or a small law firm first @ ## Target Users
prd.outcome: their own immersive site live in as little as 14 days and within 45 days of payment @ ## Value Equation Assessment
prd.scope: tiers and checkout, rebuilt intake, direction card, optional call, showroom, speed fixes @ ## Product Scope
prd.platform: web, static site on Netlify with Stripe Payment Links @ ## Lightweight Feasibility Preview
prd.monetization: one-time $1,500 / $2,000 / $3,000 per site on the owner's Stripe account @ ## Business Model / Monetization Trigger
prd.success-metrics: sites live inside their tier window, with paid orders, intake completion, no-call approval, phone speed and refund rate @ ## Success Metrics
journey.J-1: sees an immersive site and clicks @ ## User Journey
journey.J-2: scrolls the page and looks for a business like theirs in the showroom @ ## User Journey
journey.J-3: picks a tier and pays @ ## User Journey
journey.J-4: fills the intake @ ## User Journey
journey.J-5: approves the direction card in writing or books the optional call @ ## User Journey
journey.J-6: peak, opens the private preview of their own site @ ## User Journey
journey.J-7: two revision rounds, launch, code handoff @ ## User Journey
```

```sigma-consumes
north-star: north-star.promise, north-star.audience, north-star.first-week, north-star.scoreboard.0, north-star.scoreboard.1, north-star.scoreboard.2, north-star.scoreboard.3, north-star.scoreboard.g1, north-star.non-goal.1, north-star.non-goal.2, north-star.non-goal.3
```
