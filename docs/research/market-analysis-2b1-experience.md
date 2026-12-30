# Market analysis: The Experience (2B1 Creative)

Draft, 30 December 2026. Not approved. All links checked 2026-12-30.

## 1. Problem landscape

A local service business (a roofer, a law firm) has a site that looks like every competitor's. A custom interactive site from a studio starts near $11,000. A DIY or AI builder gives a template or a rough scene. Nothing sits between.

## 2. Existing solutions

| Option | Price | What the buyer gets |
|---|---|---|
| Do nothing | $0 | The old site stays |
| Wix, Squarespace, Durable | $17–$49 a month | A template site, readable by search engines |
| Lovable, v0, Bolt | $25–$30 a month | A generated app or scene the owner must direct and fix |
| WebFX Pro | $499 / $999 / $2,499 | 3 / 7 / 15 plain pages, 7–21 days |
| Website Factory | $1,900 | 5 plain pages, 14 business days, 1 revision round |
| Vello | $1,999 | 5 plain pages, 7 days, no call |
| Lova | $2,500 | 7 plain pages, 10 business days, full repository |
| Clutch-listed US agencies | average $38,105 | Custom project, about 7 months |
| Dardo, Studio Null, Utsubo | from $11,000 / $13,000 / $20,000 | Real 3D and WebGL work |

Sources: [webfxpro.com](https://webfxpro.com/services/small-business-website-design), [websitefactory.shop](https://websitefactory.shop/), [withvello.com](https://withvello.com/), [lova.dev](https://lova.dev/fixed-price-web-design/), [clutch.co pricing](https://clutch.co/web-designers/pricing), [Dardo on Clutch](https://clutch.co/profile/dardo), [madebynull.com](https://www.madebynull.com/), [utsubo.com](https://www.utsubo.com/webgl-threejs-development).

## 3. User pain evidence

No customer of ours has been interviewed. Every line here is market evidence, not a buyer quote.

- 58% of 406 US small-business owners plan a redesign or refresh in the next 12 months; 53% plan speed work ([Clutch](https://clutch.co/resources/state-of-small-business-websites-2025), surveyed 2025-08-05).
- A month-long Framer AI test: a draft in 30 minutes, a week to reach a publishable site, output "like a template" ([eqlo review](https://www.eqlo.app/blog/framer-ai-review), 2026-10-26; written by a competitor, weak).
- A developer building 3D with an AI agent: scenes were "technically correct" but looked wrong, lagged, and needed a separate phone version ([andriishupta.dev](https://andriishupta.dev/blog/building-3d-web-experience-with-ai-agent), 2026-09-21).

## 4. Gaps in the market

- No seller found offers real 3D or scroll-driven work between $1,500 and $3,000. About 65 providers were looked at and 34 kept.
- The fixed-price shops in the band deliver in 7 to 21 days. A 14-day promise matches them.
- Five shops already sell at this price with online payment and no required call. None publishes sales figures, so the format is proven and the demand is not.

## 5. Risks to differentiation

- **AI can generate 3D.** A user built a Three.js scroll site entirely in Lovable ([LinkedIn](https://www.linkedin.com/posts/ideasrealized_i-built-this-entire-scroll-experience-in-activity-7430296582316654593-eQ4b), 2026-02-19). The claim "AI can't do 3D" is unsafe. The defensible gap is direction: camera path, phone version, polish.
- **Immersive sites are slow on phones.** Ten immersive portfolios had a median mobile Lighthouse score of 35.5 against 74.5 for plain ones ([muszarski.com](https://muszarski.com/en/blog/lighthouse-scores-of-16-developer-portfolios/), 2026-10-06; small sample).
- **Speed costs sales.** A 0.1 second mobile speed gain went with 8.4% more retail conversions across 37 brands ([Deloitte and Google](https://web.dev/case-studies/milliseconds-make-millions), 2020).
- **Scroll hijacking disorients.** "The majority of our study participants were at least mildly disoriented" ([NN/g](https://www.nngroup.com/articles/scrolljacking-101/), 2023-08-06).
- **No proof that 3D marketing sites convert better.** The only figure found is for product viewers in a store ([Shopify](https://www.shopify.com/blog/3d-models-video), 2020).
- **Most buyers of the best-known no-call shop still booked a call** before paying ([Indie Hackers](https://www.indiehackers.com/post/designjoy-crosses-70k-mrr-someone-pinch-me-18f17779fb), 2021). Keep the optional call visible.
- **If stronger AI models arrive:** a buyer still needs someone to direct, host, fix and own the result. What they pay for moves from "making it" to "making it good and fast". The ladder survives if delivery time keeps dropping.

## 6. The paid thing this replaces

A fixed-price 5-page site at $1,900–$2,500 (Website Factory, Vello, Lova). The gap this fills: the same price and speed, with one directed immersive scene those shops do not offer. No open dataset applies.

## 7. Evidence register

| Claim | Evidence type | Source | Date | Confidence | What it changed | Next test |
|---|---|---|---|---|---|---|
| 3D studio prices start near $11,000 | Market | Dardo, Studio Null, Utsubo pages | 2026-12-30 | Medium | The sell angle: studio look at a fraction of the price | None needed |
| $1,500–$3,000 is crowded with plain sites | Market | Five fixed-price shops | 2026-12-30 | High | The offer must lead with the scene, not the page count | None needed |
| 14 days matches the market | Market | Same five shops | 2026-12-30 | High | Delivery set to 14 days | One timed build from brief to preview |
| No-call checkout works at this price | Market | Five shops sell this way; no sales data | 2026-12-30 | Low | Call made optional, direction card added | First 10 buyers: count how many book the call |
| Local service owners want an immersive site | Inference | None | 2026-12-30 | Low | Buyer choice rests on the operator's call | Show the home-services and estate-law sites to 10 owners |
| A build fits the price with margin | Inference | None | 2026-12-30 | Low | Ladder is a draft | Record agent cost and hours on one build |
| 3D sites convert better | Source unreachable for marketing sites | Shopify figure is for product viewers | 2026-12-30 | None | Do not claim it | Measure on our own first sites |
| Phone speed can be kept high with 3D | Inference | Current build freezes 1.7 s once | 2026-12-30 | Low | Publish a speed target only after hitting it | Lighthouse run on each build |
| Q1 brings more website spending | Source unreachable | New-business filings peak in March or April, not January ([FRED](https://fred.stlouisfed.org/data/BABATOTALNSAUS)) | 2026-12-30 | None | "New year" is a hook, not a demand fact | None |

## 8. Decision

**Go.** The price gap between plain fixed-price sites and real 3D studios is real and sourced. The two things that could stop it are unknown, not negative: whether local service owners want this, and what a build costs. Both are tested by the first build and the first ten buyers.
