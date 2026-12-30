# Decisions made while the owner was away (2026-12-30)

| # | Decision | Reason | Undo |
|---|---|---|---|
| 1 | The step 9 copy card is approved as drafted, under the owner's "decide and proceed without asking" | He had the card and asked to build; no line was objected to | Edit `docs/landing-page/LANDING-PAGE.md` and rebuild the strings |
| 2 | Tier windows stay Scene 14 days, Experience 14 to 30, Signature 30 to 45 | His words: 14 days first, up to 45 for the eight-page site | One string per tier |
| 3 | "Booger Desk" is the reference at `products/booger-desk/Booger Desk/Website`, read-only | The folder exists under that exact name | n/a |
| 4 | The three tier buttons do not charge. With no Stripe link for a tier, the button opens a "checkout opens soon" dialog that captures an email through the existing waitlist form | Only one Stripe link exists and it charges $1,500 for the package now priced $2,000. Creating links is Ismeli's account and a money action | Add three links to `experience/promo-config.json` |
| 5 | The existing hero 3D journey is kept and rebuilt around, not replaced | Her handoff: "a continuation, not a rebuild"; it is her work | n/a |
| 6 | The terms page is updated to the agreed terms (optional call, 14 to 45 days, no refunds once work has started, launch pricing) | She agreed to the first three. The February 1 price rise is the operator's ruling and she has not confirmed it: flagged in the report | Revert the terms file |
| 7 | Crawlers: search bots and AI training bots allowed | Draft default on the copy card; a marketing page gains from being found | `robots.txt` |
| 8 | Builder Opus 5.6 high on `claude_sigmaalgo`; judge Astra high on `codex_lonesigma3`; one writer at a time | His words name both models; one checkout and no worktrees | n/a |
| 9 | Work is committed and pushed to `feature/experience-eoy-2026` only | Her handoff step 6; no merge, no deploy | `git revert` |
| 10 | Copy changes after the judge's first look: "Pay today. Live in as little as 14 days." becomes "From payment to live in as little as 14 days."; Day 0 drops "Mostly taps, about fifteen minutes"; "This sits between" becomes a direct price comparison; "Studios charge for months of meetings" is removed; the showroom heading stops promising every card is a live site | Each was a claim the page could not back (constitution rule 2). No checkout exists yet, the intake is mostly typing, $1,500 is below the $2,000 reference, and no source says studios bill for meetings | Restore the strings in the copy deck and page |
| 11 | Judge suggestions taken into the fix round: type-your-business-name close, aligned offer with the next step visible, Scene-labelled timeline with an approve stamp, faster loader, promise artifacts, anonymous event hooks. Not taken: a new local-service demo in the showroom | The first group uses what exists. The demo needs a portfolio site that is not built yet | n/a |
