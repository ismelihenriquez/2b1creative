# Status

## Rulings

| Step | Phase | Date | The answer, verbatim | Scope it governs |
|---|---|---|---|---|
| 1 | A | 2026-12-30 | "It is just one business." (Dallion) | One brand and one offer under 2B1 Creative |
| 1 | A | 2026-12-30 | "My agents will be doing the building of every site." (Dallion) | Delivery method |
| 1 | A | 2026-12-30 | "you can make it optional make the latter 14 days is fine. I like your first buyers" (Dallion) | Onboarding call optional; ladder $1,500 / $2,000 / $3,000; 14-day delivery; first buyers are local service businesses |
| 1 | B (gates 1 and 2) | 2026-12-30 | "Approve, run straight through (Recommended)"; on her terms: "You tell her yourself (Recommended)" (Dallion) | Idea, buyer, journey, track plan and research approved. Delegated: finish step 1 and step 1.5 without stopping, one final card. Nothing committed to the repo or changed in live terms until Dallion says Ismeli agreed |
| 1 | D | 2026-12-30 | "We don't really need 30 days. We can do everything in 14 days from day of payment." (Dallion) | The 14 days run from the day of payment to a live site |
| 1.5 | E (step 1 gates 3 and 4, step 1.5 gates 1 to 5) | 2026-12-30 | "start with live within 14 days, and then 14 to 45 days however that looks good on copy. The refund, there are no refunds once work has started. I like the day plan. she agreed whats next" (Dallion) | Brief, constitution, North Star and offer approved. Delivery: lead with 14 days, range 14 to 45 by size and buyer response, tooltip "subject to communication with customer". No refunds once work has started. Day plan approved. Ismeli agreed to the changed terms |

| 1.5 | amendment | 2026-12-30 | "Yeah, I like both of them." (Dallion, to: launch pricing through January 31, and regular prices $2,500 / $3,500 / $5,000) | Launch prices $1,500 / $2,000 / $3,000 through January 31, 2027; regular prices from February 1, 2027. Page says "goes up to", never "was" |
| 9 | after the overnight build | 2026-12-30 | "let's swap the star and then make your polishes Make it smooth [...] once it's done push to get hub. Let [Ismeli] pull it She can run her audit as she see fit. We're gonna use her stripe" (Dallion) | Star replaced; six polish spots and smoother scroll; Ismeli pulls the branch and audits it; payment on her Stripe account |
| 9 | launch spots | 2026-12-30 | "she want an anchor of "slots" to get people to buy now as part of the promo" (Dallion, for Ismeli) | 10 launch spots across the three tiers, her handoff number; launch price ends at 10 paid orders or January 31, 2027, whichever is first |

## Draft notes

Step 1 working notes. The approved versions are `docs/specs/MASTER_PRD.md` and `docs/specs/OFFER_ARCHITECTURE.md`; where these notes differ, those win.

### Journey

| Id | Moment | What they do | Where it hurts today | Evidence | Speaker |
|---|---|---|---|---|---|
| J-1 | Sees an immersive site in a post or ad and clicks | Lands on the 2B1 page | Their own site looks like every competitor's | assumed | founder |
| J-2 | Scrolls the page and opens the showroom | Looks for a business like theirs | Studios quote $11,000 and up; AI builders gave them a template | assumed | founder |
| J-3 | Picks a tier and pays | Stripe checkout | Most studios want a sales call first | assumed | founder |
| J-4 | Fills the intake | Short guided screens: brand, current site, offer, process documents, files | Long essay forms; being asked the same thing twice | observed (owner walkthrough, docs/EXPERIENCE-HANDOFF.md section 4) | founder |
| J-5 | Gets a one-page direction card and approves it | Reads the sitemap, style, copy approach and scope; approves in writing or books the optional call | Nothing is agreed in writing before work starts | assumed | founder |
| J-6 | **Peak:** opens the private preview of their own site | Scrolls it on their phone | Waiting 30 to 60 days | assumed | founder |
| J-7 | Sends up to two rounds of changes, approves, goes live, gets the code | Domain connected | Scattered feedback, no ownership | assumed | founder |

### Decision Lock Summary

| Decision | Answer | Source |
|---|---|---|
| Track plan | Packs product and gtm; scope feature. Step 2 later; steps 3, 4, 5 skipped (her handoff already specifies the intake flow); steps 1, 1.5 and 9 run | new |
| Journey | J-1 to J-7, peak at J-6 | new |
| Idea | Studio-grade interactive sites built by agents, sold at a fixed price with no required call | new |
| Problem | No one sells real interactive work between a $2,000 template shop and an $11,000 studio | new |
| Primary user | The owner of a US local service business (home services or a small law firm first) whose site looks like every competitor's and who has seen an immersive site and does not know how to get one | new (operator) |
| Desired outcome | Their own immersive site, live on their domain in 14 days, code handed over | new (operator) |
| First buyer and proof | That owner. Proof: one real business goes from payment to an approved live site in 14 days with no call. Where the first ten are found: unknown, asked at step 1.5 | new |
| Platform and constraints | Web. Static site on Netlify, Stripe on Ismeli's account. No merge or production deploy without Ismeli. No security-testing or guaranteed-result claims | inherited (docs/EXPERIENCE-HANDOFF.md sections 1–2) |
| Monetization | Yes: one-time $1,500 / $2,000 / $3,000 | new (operator) |

Evidence status: no buyer has been spoken to. Every user claim is the founders' view. First assumption to test: a local service owner will pay $1,500 or more for this without a call.

### Step 9 (draft, awaiting gate 3)

Page type: services sales page on `/experience/`. Primary action: pick a tier and pay. Traffic: social content (draft). Experiments: none, baseline first. Copy deck: `docs/landing-page/LANDING-PAGE.md`.
