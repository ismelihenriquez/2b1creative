# The Experience — Constitution
**Version:** 1.0.0 | **Date:** 2026-12-30 | **Status:** Ratified

## Purpose
Ratified principles that constrain every feature, PRD and implementation decision; they change only through an amendment (`sigma-artifacts.mjs amend`). When a PRD conflicts with the constitution, fix the PRD.

## Principles
1. The site owner approves every merge to `main`, every production deploy and every change to live payment settings.
2. Every claim on the page has a source we can show: no deadline, spot count, reference price, result or security claim that is not real.
3. Every site we show as our work was built by this team, and a concept is labelled a concept.
4. A buyer's files, contact details and payment details never enter the repository, a public URL or a client-side log.
5. The scope and the date are written on a direction card and approved by the buyer before production starts; work outside it is quoted and approved before it is done.
6. Every delivered site works on a phone at 390 pixels wide, honors reduced-motion, and has its mobile Lighthouse performance score recorded before launch; a score under 70 is fixed or shown to the buyer before they approve.

## What This Means in Practice
1. Violation: an agent merges PR #1 because the tests pass.
2. Violation: "comparable projects cost $4,000 to $10,000" with no source on file, or a countdown that resets.
3. Violation: the Solana concept shown as a client project.
4. Violation: a test intake with a real customer's email committed as a fixture.
5. Violation: a sixth page built because the buyer asked in an email, then billed.
6. Violation: a site launched with no recorded phone speed score, or one that freezes for 1.7 seconds on scroll.

## Amendment Process
Amendments go through `sigma-artifacts.mjs amend <id>`: the user's approval at a gate, a documented rationale, a version bump, and a sync-impact line listing the artifacts the change makes stale.

| Version | Date | Change | Approved By |
|---|---|---|---|
| 1.0.0 | 2026-12-30 | Initial ratification | Dallion King |

## Downstream Use
- Step 11: every PRD is checked against this document before acceptance.
- Step 12: synthesized into AGENTS.md as project constraints.

```sigma-decides
constitution.P.1: the site owner approves every merge, deploy and payment change @ ## Principles
constitution.P.2: every claim on the page has a source @ ## Principles
constitution.P.3: only our own work in the showroom, concepts labelled @ ## Principles
constitution.P.4: buyer data never enters the repository or a public place @ ## Principles
constitution.P.5: written direction card approved before production @ ## Principles
constitution.P.6: phone, reduced-motion and speed floor on every delivered site @ ## Principles
```

```sigma-consumes
north-star: north-star.boundaries, north-star.non-goal.1, north-star.non-goal.2, north-star.non-goal.3
```
