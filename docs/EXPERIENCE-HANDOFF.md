# The Experience — developer handoff & onboarding specification

**2B1 Creative | Prepared for Dallion and his coding agent | December 30, 2026**  
Owner: Ismeli Henriquez. Status: **owner-review draft; implementation not yet authorized for production**.

This is a continuation of the existing Experience microsite, not a rebuild. It consolidates the prior project handoff, the committed December 30 implementation, and Ismeli's subsequent six-section questionnaire walkthrough. Where earlier notes conflict, the current commit and newer explicit owner feedback take precedence. Do not confuse this with Sendtheori onboarding.

## 1. Start here

| Reference | Location |
|---|---|
| GitHub repository | https://github.com/ismelihenriquez/2b1creative |
| Development branch | `feature/experience-eoy-2026` |
| Audited baseline | [23c2e34 — Bring the cinematic identity to onboarding, editable brief review and confirmations](https://github.com/ismelihenriquez/2b1creative/commit/23c2e3428e5c5ecb42c4b71e9e99c976688bf3e7) |
| Existing pull request | [PR #1 — Build The Experience immersive studio microsite and customer onboarding](https://github.com/ismelihenriquez/2b1creative/pull/1) |
| Preview landing page | https://deploy-preview-1--2b1creative.netlify.app/experience/ |
| Preview onboarding | https://deploy-preview-1--2b1creative.netlify.app/experience/onboarding/ |
| Preview customer confirmation | https://deploy-preview-1--2b1creative.netlify.app/experience/confirmed/ |
| Preview waitlist confirmation | https://deploy-preview-1--2b1creative.netlify.app/experience/confirmed/?type=waitlist |
| Preview service terms | https://deploy-preview-1--2b1creative.netlify.app/experience/terms/ |
| Production landing route (do not deploy) | https://2b1creative.com/experience/ |
| Calendar | https://calendly.com/hello2b1/website-development-eoy-sale |
| Team contact | hello@2b1creative.com |

The owner confirmed locally with Git that the remote feature branch contained the audited commit. GitHub showed PR #1 open and a successful Netlify deploy-preview status for this commit. Preview paths above follow the committed routes; their live rendering, form submission and Stripe configuration have not been independently tested in this handoff. The earlier agent reported all 26 tests passing; rerun them rather than treating that as current evidence. The older PR description reports 16 checks and an earlier 3D iteration, so it is not an up-to-date onboarding spec.

Dallion's GitHub collaboration invitation is pending as last reported by Ismeli. Accept before working. Read AGENTS.md and any nested instructions, inspect the working tree and current branch, then fetch safely. Never discard existing uncommitted work. If the branch advanced since the baseline, review differences before editing.

**Do not merge PR #1, deploy production, modify live payment settings, change promotional availability, or make real customer submissions during review.** Use a preview and test data. The handoff is documentation only; no website changes have been made in preparing it.

## 2. Commercial offer and boundaries

Verified against the baseline landing page and service terms:

- The Experience: $1,500 USD, one upfront payment through the existing Stripe Payment Link. High-quality custom interactive website design and development, not a generic website template or automatic AI generator.
- One primary immersive/highly interactive experience plus **up to five standard supporting pages** (not five pages total). Homepage is generally the immersive experience; supporting pages are intentionally usable and conventional where appropriate.
- Custom design, creative direction and front-end development; AI-assisted 3D assets and suitable cinematic animation within scope; copywriting (use, refine, or create from supplied information); mobile/performance optimization and basic on-page SEO.
- Private onboarding, mandatory call of up to 30 minutes, agreed scope and direction before design, private preview, two consolidated revision rounds, final approval, domain connection, deployment and custom source-code handoff (subject to third-party licenses).
- Official production opens January 4, 2027. Individual project start must be confirmed and communicated after onboarding, payment verification, scope/direction approval and scheduling. Estimated final delivery: **30–60 days from the start of that customer's production**, depending on complexity, assets, access and customer responsiveness; 60 days generally for more complex work. Earlier delivery is possible, not guaranteed. Earlier historical 1–3-day build / 3–4-week promises are superseded by current terms.
- Custom backend, databases, custom integrations, advanced SEO, extra pages/immersive environments or content beyond scope, domain registration, hosting fees, licensing fees and ongoing maintenance excluded. Domain connection/deployment included; no ongoing hosting payment or mandatory subscription implied. Customer can maintain their own code, retain another developer or request support.
- Current terms: full refund if production hasn't begun; after production begins requests are evaluated under terms, completed work and applicable law. Do not invent refund rules.
- Current promotion: 10 initial slots; optional one-time release of five more only at owner's discretion. Ends December 31, 2026, 11:59 PM ET unless explicitly extended. Manual confirmed-purchase count may lag; opening checkout does not reserve a spot. Do not manufacture urgency or reset dates.
- Waitlist is free, not payment, reservation or enrollment; no onboarding call for waitlist customers. No guarantees on traffic, revenue or conversions. No security audit or penetration-testing claims.
- The current landing copy says comparable projects typically cost $4,000–$10,000; prior planning mentioned $3,000–$5,000. **Owner should verify the substantiation and approved comparison before launch.** Do not silently pick a different reference price.
- No additional work or charges without customer approval. A defect in an agreed deliverable is distinct from a new paid request; do not imply every correction consumes a paid add-on.

Read the actual [terms](https://github.com/ismelihenriquez/2b1creative/blob/23c2e34/experience/terms/index.html) and [landing source](https://github.com/ismelihenriquez/2b1creative/blob/23c2e34/experience/index.html) before making customer-facing promises. Owner to confirm hosting arrangement, responsibility for fees and any maintenance policies. This brief is not a replacement for the terms.

## 3. Creative direction and existing experience

The site itself is a proof of 2B1's abilities. Keep it colorful, expressive, editorial, cinematic, scrapbook-inspired and grounded in realistic storytelling, blended with modern tech. Avoid generic SaaS layouts, sterile repeated desk shots, excessive copy, decorative clutter, repetitive camera angles and unnecessary animation. Use deliberately composed typography, recognizable brand motifs, film-print artwork and changing camera angles. Preserve accessible navigation, FAQ, portfolio, clear CTA and mobile equivalents. Rich interaction should serve the story, not make the offer hard to find.

Narrative: customer discovers the offer at home → purchase → questionnaire → agency receives project → video discovery meeting → design and development → private preview/feedback → delivery and website reveal. Show meaningful variations in framing (wide, medium, over-the-shoulder, details). The customer journey does not require a new 3D engine; prior experiments included real-time 3D and still/film imagery. Inspect the **active** renderer at the current head before editing; old PR descriptions and earlier preview footage are historical, not proof of active implementation. Preserve approved artwork and license documentation.

Current landing HTML references `redesign.js`, `motion-core.js`, `studio-path.js`, `cinematic-path.js`, `cinematic-controller.js`, `paired-portfolio.js` plus shared offer scripts. It provides portfolio/showroom access to supplied Mazerance, Sigma OS and DataQuant desktop/mobile recordings; preserve aspect ratio, playback controls, sound off by default, and avoid loading all recordings simultaneously. Do not present unsupplied SigmaVue work as a real project. The hybrid-site demo uses the Solana concept and must remain clearly labeled. Earlier 3D asset documentation includes `docs/FREE-ASSET-VISUAL-UPGRADE.md`, `docs/ASSET-LICENSES.json` and `docs/asset-production/ORIGINAL-3D-PIPELINE.md` (references from PR; check actual tree). Do not add paid assets/dependencies without owner approval.

Current onboarding and confirmation already use matching cinematic print photos, a simple project navigation and responsive layouts; **retain that visual language**. The focus of the next iteration is the questionnaire and customer journey, not another full landing redesign.

## 4. Current questionnaire code audit (baseline, static review)

Relevant sources: [onboarding HTML](https://github.com/ismelihenriquez/2b1creative/blob/23c2e34/experience/onboarding/index.html), [shared JS](https://github.com/ismelihenriquez/2b1creative/blob/23c2e34/experience/experience.js), `experience/project.css`, `experience/confirmed/index.html`, `experience/state.js`, `experience/promo-config.json`, existing Node tests. No root package.json or netlify.toml was found at the audited ref through direct lookup; inspect repo for actual build/test/deploy instructions.

| Existing section | Finding | Revised direction |
|---|---|---|
| 1. You & your business | Eight fields, required business description/products even for customers with existing sites; dropdown mixes lifecycle, model and industry; URL optional with no true website branch. | Split contact, additional contacts, business type/industry, and website-specific paths. |
| 2. Audience & objectives | Three mandatory open text fields; five optional industry-specific branches, none for services/personal brand/Other; objectives/actions overlap. | Guided audience and goal/action choices; prioritize primary action. |
| 3. Creative direction | Three freedom paths but everybody must write a creative vision; broad combined prompts confuse customers wanting guidance. | Progressive style cards, personality, boundaries, optional references and independent color/type freedom. |
| 4. Pages & functionality | Customers mistake platform for URL and don't understand pages/backend; shopping repeats visitor actions. | Remove standalone section; move actions up and technical/sitemap decisions to call. |
| 5. Copy & brand assets | Links only, repeated input; no direct uploads; copy decision before professional assessment. | Remove standalone section; reuse assets, team reviews copy before call; original copywriting entitlement remains. |
| 6. Review | Accordion supports edits; current terms and consent mandatory. No drafts; mentions Netlify and Stripe. | Expand to reflect new paths and contacts, optional support and notes; clear onboarding call acknowledgement and completion page. |

Implementation details verified from JS:
- All questions exist in static HTML for Netlify detection/no-JS. Form is named `experience-onboarding`, native POST to `/experience/confirmed`, honeypot `bot-field`. Waitlist uses separate path/query. The page explicitly states drafts aren't saved. There are 11 conditional blocks triggered by four single-select controls (industry, creative-freedom, needs-commerce, copy-approach).
- `updateConditionals()` checks one controller's scalar `value` against a pipe-separated allowed list, hides blocks and disables nested controls. Disabled controls are normally omitted by native POST, so do **not** claim stale hidden values are currently submitted. Values remain in DOM and can reappear if re-enabled; new implementation must manage stale/reused dependent state deliberately.
- `renderReview()` renders only the first input/select/textarea in each `.field` for the first five steps, skipping disabled/blank inputs; uses safe `textContent`. It won't support multi-select, repeating contacts, upload metadata or nested fields correctly without adaptation.
- Editing jumps back to review after validation; there is a special case for industry changes returning customer to audience step. Generalize dependency-based revisit for the revised flow.
- Wizard uses native constraint validation, required confirmations and explicit error state; all visible controls validated before final POST. Update progress, accessible focus, field-specific error messages and keyboard handling alongside new branching.
- No-JS users see all original optional follow-ups. For the new form, provide a usable simpler fallback or clearly explain alternatives; do not require irrelevant fields on a fallback path.
- Customer and waitlist panels are selected using query string; the default customer confirmation can be visited directly. It is not proof of payment or submission. Maintain a neutral fallback for direct access and don't claim successful receipt unless verified by the actual submit flow.
- Existing JS reloads promo state from JSON, checks before Stripe redirect, handles failure and does not reserve slots. Preserve that behavior. Manual count is not an atomic checkout cap: reconcile possible excess payments and configure Stripe separately if owner requests stronger capacity enforcement.
- Chat walkthrough froze once; that was the chat simulator, **not a verified live website bug**. No runtime tests were executed for this review. No customer data from the simulation is needed for implementation; use synthetic records.

## 5. Revised questionnaire: implementation-ready content and logic

**Owner direction:** small guided screens, adaptive responses, minimal typing, examples, no one-size-fits-all essays. Additional pages are not inherently bad if each is easy. The sections below are logical groups, not a mandated fixed eight-step wizard. Use short screens, clear progress, Back/Continue, plain-English labels, optional markers and an editable review. Avoid redundant questions; don't ask for facts already supplied by an authorized website/document or existing answer. If a customer doesn't know something, give them a meaningful way to defer it to the call.

Legend: **Required** = necessary for launch brief; **Optional** = safe to skip; **Conditional** = only show when relevant; proposed exact wording/choices below operationalize owner feedback and should be reviewed, not treated as verbatim prior approvals. Keep branching deterministic and simple; AI is not inherently required.

### A. Contact information (short first screen)

Heading: *Let's get to know you.*

| Question | Control | Requirement |
|---|---|---|
| Full name | Text, autocomplete | Required |
| Business name | Text, organization autocomplete | Required |
| Email used during checkout | Email | Required |
| Phone number (include country code) | Tel, internationally friendly | Required |

Helper: “Use the email you entered at checkout so we can match your purchase.” No Stripe or Netlify jargon necessary. Do not ask for card details. Verify payment separately.

### B. Additional project contacts

Q: “Is there anyone else we should communicate with during your website project?” (Required choice, details optional until Yes.)
- No, I'll be your primary contact.
- Yes, I'd like to introduce someone else.
- I'll provide their information during our call.

If Yes, allow one or more contact cards, with remove/add another:
- Full name (required for added contact).
- Email (required and valid).
- Role or relationship to business (required; e.g. marketing manager, designer, developer, business partner).
- “How should we communicate with this person?” (required): contact them directly about the project / contact me first / only contact for specific needs.
- If specific needs: “What should we contact them about?” (required; e.g. backend access, domain, data, brand assets, revisions).
- Ask for permission to share their contact information; don't automatically email third parties at submission. Confirm who has final approval and can provide consolidated revisions at the call. No credential collection.

### C. Business classification

Q: “What type of business do you operate?” Required, searchable multi-select with custom entry and a plain fallback. Allow hybrid models without forcing a single category.

Suggested normalized types: e-commerce/online store; service-based; software/SaaS/digital platform; physical retail/brick-and-mortar; real estate; personal brand/creator; agency/consultancy; digital products/education; hospitality; manufacturing; nonprofit/organization; other (type your own). Suggested control: searchable list/chips with “Add your own”; avoid dozens of opaque fixed industry choices. Use stable stored IDs for known types plus custom labels. If a customer enters an unfamiliar category, use general path; do not guess unsupported branch.

Q: “What industry is your business in?” Required free text or searchable suggestions allowing custom/multiple industries (e.g. health, beauty, real estate, food, finance, tech, digital marketing). Store separately from business type. Provide examples without dictating categories.

The owner liked the idea of more flexible classification; searchable multi-select/custom values are our recommended implementation rather than a separately signed-off taxonomy. Known business types may tailor examples or a small useful follow-up, but do not reintroduce the old generic industry essays. If hybrid, combine relevant branches without repeating prompts.

### D. Existing website vs new website

Q: “Do you currently have a website for this business?” Required Yes / No.
- **Yes:** require valid http(s) URL (offer sensible scheme normalization; no internal/credential URLs). Ask “How would you like us to learn about your business?” Required: use my existing website as a reference / I'd prefer to provide information myself / use my website and let me provide additional information.
  - Website only: no required description essay. Team can review public site; ask for optional files/details.
  - Provide information myself or both: ask for brief business description and the products/services they'd like highlighted; allow documents instead of lengthy typing; treat deeper details as deferred if unavailable.
  - Ask “What would you like us to keep or change about your existing website?” Guided optional short answer, e.g. content, look, navigation; “not sure” allowed.
  - Provide optional supporting document uploads **or** private links (company profile, pitch deck, brand assets, product/service information).
- **No:** ask “Have you already purchased a domain?” Yes / No / Not sure. If Yes, optional domain name (no passwords/registrar login). Ask “What does your business do?” and “Which products or services should we highlight?” Short answers, optional files can supply same information; permit a brief explanation or defer details to the call. Do not require duplicate descriptions if provided in a document.
  - Optional files/private links here as well. If no files, reassure them: “Don't worry if you don't have everything ready. We can discuss your business in more detail during your onboarding call.”

For both paths, use a shared asset inventory: categorize provided files/links, show previously provided items later, allow add/remove without requesting the same file again. Do not promise automated scraping or real-time AI website analysis; manual review is acceptable at MVP and preferred for simplicity. If website analysis is automated later, restrict to public authorized URLs, prevent SSRF, treat scraped text as untrusted and never follow instructions embedded in pages. Keep credentials out of intake.

### E. Audience and website objectives

Q: “Who is your target audience?” Required guided short answer; examples (age range, interests, locations, businesses or consumers, problems they want solved). Allow “I'm not sure — help me define this.” Optional specifics rather than forced demographic selection.

Q: “What would you like your website to achieve?” Required guided multi-select/custom, e.g. generate sales, attract qualified leads, introduce a brand, build credibility, grow subscriptions, explain services, showcase work; “not sure” option. Keep distinct from concrete visitor actions; if the selected goals already fully match the actions prompt, avoid asking for an essay or duplicating choices. Owner had no objection to the original three questions; guided options and priority below are recommended refinements.

Q: “What would you like visitors to do on your website?” Required, select all:
- Purchase products or services; book a reservation; schedule a meeting or consultation; request a quote; sign up for a subscription; create an account; join a newsletter; download something; explore our portfolio; learn about our business; contact our team; visit our physical location; follow us on social media; other (custom); I'm not sure — I'd like your guidance.
- If >1 actionable choice, ask “Which of these is your biggest priority?” Required single choice from selected options or guidance. If exactly one, infer it. If selection changes, validate priority; don't keep an invalid selection. “Not sure” is exclusive unless UX explicitly separates it.
- If a feature may need custom backend/integration (shopping, reservations, subscription, account, etc.), display brief contextual scope note: “We'll discuss how your selected features can work during your onboarding call. Custom integrations or backend work outside your package may be quoted separately.” Do not promise every selected feature is included.
- Don't ask standalone online-shopping, platform, required functionality or pages questions. Flag requirements internally for the call; e.g. checkout provider or shopping platform is a call topic, not another required field.

### F. Guided creative direction (owner approved the redesign suggestions)

One or two questions per screen. Preserve freedom selection but don't require a creative vision essay for undecided customers.

1. **“How involved would you like to be in the creative direction?”** Required:
   - I have a vision. (I know what I want and would like you to bring it to life.)
   - Let's create something together. (I have some ideas but would love your creative input.)
   - Surprise me! (I trust your expertise.)
   - For specific vision: ask for optional brief vision/must-haves, plus ability to attach a mood board; encourage concrete preferences, no mandatory essay. For collaborative: ask optionally where they'd like input. For full freedom: guide with next selections; no broad “describe your vision/personality/boundaries” essay.
2. **“What visual styles are you drawn to?”** Multi-select visual reference cards: Minimalist; Modern & futuristic; Bold & edgy; Luxury & elegant; Playful & colorful; Gamified & immersive; Editorial & artistic; Organic & natural; Retro & nostalgic; Other (custom); “I'm not sure — help me decide.” Style preferences are not commitments. Use consistent original illustrative examples, accessible labels and tap targets; don't recreate proprietary UI or use unlicensed images. If specific vision chosen, references can still be offered but skippable.
3. **“If your brand were a person, how would they communicate?”** Multi-select tone (separate from look): Professional, Friendly, Witty, Sarcastic, Sophisticated, Playful, Bold, Rebellious, Inspirational, Educational, Conversational, Mysterious, Provocative, Raunchy, Empathetic, Authoritative, Quirky, Straightforward; custom; open to recommendations. A minimalist visual site can have a witty tone; do not infer tone from style.
4. **“How far can we push the creative boundaries?”** Guided preference: yes / within reason / no / not sure or skip, for slang/informal language, sarcasm/edgy humor, profanity/strong language, provocative/suggestive humor, unconventional layouts, bold animation/interaction. Tailor the humor questions to tones selected (e.g. edgy/witty/sarcastic/raunchy); don't unnecessarily ask every provocative question from a customer selecting professional only, and don't infer consent if skipped. Always allow explicit constraints. Optional “Anything we should absolutely avoid?” (words, colors, imagery, themes). Exact branching matrix and choice labels are recommended; validate with owner. Defaults must not imply permission.
5. **“Is there anything that inspires you?”** Entirely optional. Merge design references and inspiration: brand names, website links, Pinterest boards, film/product/other inspiration; short “What do you like about them?” plus optional screenshots, color palettes, mood boards or images. No need to hunt for examples. Reuse earlier documents without duplication. No exact copying of another proprietary brand or site.
6. **“How should we approach your brand colors and typography?”** Required choice:
   - Follow my existing brand guidelines → let customer reuse/upload/link brand files, colors and typography, note non-negotiables.
   - Build upon my existing branding → reuse/upload/link current assets, ask what must stay and where we can explore.
   - You have full creative freedom → optional colors they love/dislike, typography preference if any.
   - Clarify that choosing website colors/typography does not mean full brand identity or logo design is included. If branding files are unavailable, allow discussing during call.

### G. Future website support (optional interest, not upsell at checkout)

Q: “Would you be interested in ongoing website support after your website launches?” Optional (single choice or multi-select if desired):
- I'd like to learn about monthly maintenance.
- I may need occasional updates for promotions, holidays or business changes.
- I plan to manage my website independently.
- I'm not sure yet.

Proposed helper: “Your website purchase does not include ongoing maintenance, future promotional landing pages, additional pages beyond the agreed scope or new functionality. These services are available separately and can be quoted whenever you need them. Your answer doesn't commit you to purchasing additional services.”

Allow on-demand seasonal updates, optional monthly support, expansion or extra pages quoted at request. Do not publish new prices until approved. Distinguish launch fixes from extra work. Discuss needs during call; no charges without approval.

### H. Review, consent and acknowledgment

Optional “Anything else we should know?” (deadlines, preferences, concerns, unanswered questions). Show full, accessible review by logical section including selected multiple options, relevant contacts, file names/links (not sensitive content), additional notes, and visible answer choices. Edit buttons return to relevant screen; changed answers recompute dependent paths and trigger review of new required fields. Do not include hidden branches or stale answers in review/submission. Clear explanation of what will happen after submit, with detailed next-steps journey on the confirmation page instead of overwhelming this screen.

Proposed review copy:

> **One last step before we get creative.**  
> Your private onboarding call is an essential part of The Experience. During this call of up to 30 minutes, we'll review the information you've shared, ask any additional questions, explore your vision and expectations, share our proposed creative direction and confirm the project scope with you before beginning your first website draft. This helps us create the website you envision while avoiding unnecessary revisions and delays.
>
> When you submit, you'll be redirected to schedule your mandatory onboarding call. Please book as soon as possible. Production cannot begin until your call is completed, your purchase is confirmed and we've agreed on your project's scope and direction.
>
> **Your website delivery timeline:** Estimated final delivery is 30–60 days from the start of your project's production, with the longer timeline generally reserved for more complex websites. Once the agreed website is approved following your two included consolidated revision rounds, we connect your domain, deploy your site and hand over the custom source code. Required access, assets and timely feedback can affect the schedule. Hosting fees and domain registration are separate.

Required checkbox (unchecked initially): “I understand that completing my onboarding call is mandatory before production begins, and acknowledge the estimated delivery window, two included consolidated revision rounds and [service & refund terms](/experience/terms/).”

Required information consent (unchecked initially): “I agree to 2B1 Creative collecting and using the information I provide to manage my website project and communicate with me.” Link the approved privacy notice. Preserve accurate provider/data disclosures in the appropriate policy; simplifying customer-facing language is not hiding data processors. No marketing opt-in bundled with service consent. Don't ask for passwords, financial information or sensitive customer data. If the terms are edited, version them and record the acknowledged version.

CTA: **Send my brief**. Prevent accidental double submit; only redirect on successful submission. On error keep entries, show recovery and retry. No post-submission customer edits required; team can note corrections separately during call. Customer should receive an emailed copy of their brief (see technical requirements).

## 6. Confirmation and operational workflow

Use current branded customer confirmation design, distinct waitlist page. On verified successful submission, thank the customer and make the booking CTA immediately visible: **Schedule my onboarding call** → existing Calendly link (new tab or clear return path). No new payment claim.

“What happens next?”:
1. Schedule mandatory up-to-30-minute onboarding call promptly.
2. We'll prepare by reviewing your brief, authorized website and supplied materials.
3. We'll align on vision, recommendations, pages, copy, functionality and scope together, and obtain your approval to proceed.
4. We'll notify you when your individual production begins; design and share a private preview.
5. Two consolidated revision rounds, final approval, domain connection, deployment and code handoff.

If visiting confirmation directly, show neutral guidance rather than claiming receipt or enrollment. Keep waitlist confirmation free of Calendly, checkout links and false guaranteed spots. Customer copy email should include the booking link and relevant next steps, never include credentials or other unrelated customers' data.

## 7. Internal discovery-call checklist — not part of customer form

**Before the call**
- Match confirmed Stripe payment to checkout email; reconcile genuine project capacity. If payment cannot be matched, do not begin production.
- Review questionnaire, shared docs and public website **according to customer's preference**. Note contradictions, gaps, links requiring permission and asset availability. Record what was supplied versus inferred; don't guess business facts or testimonials.
- Review existing site: what works/doesn't, content, navigation, UX, mobile, visual polish, brand and audience fit.
- Review existing copy and prepare specific recommendations to use/refine/rewrite or mix. Copywriting within scope remains included even though intake section is removed.
- Prepare a candidate sitemap (one primary immersive experience plus up to five standard supporting pages), suggested creative concept(s), audience/primary conversion objective and appropriate motion/3D direction.
- Evaluate required functionality, data/booking/checkout/platform, access, CMS needs, existing host/registrar, analytics/basic SEO, mobile accessibility and any extra-scope work.
- Prepare only missing/high-value questions; don't make customers repeat the brief.

**During the call**
- Confirm business, objectives, priority visitor action, vision, style, tone, constraints, existing site and branding.
- Present copy and sitemap recommendations; agree on copy approach (keep, revise, create, or hybrid), page count, specific deliverable structure and technical requirements. Explain scope plainly. Quote out-of-scope work separately with approval before starting.
- Confirm contact permissions, one decision-maker and consolidated feedback process; identify technical access owners.
- Confirm asset readiness/rights, domain and hosting arrangement, third-party costs and content needs. Collect access via approved secure invitation method, not passwords in the form/email.
- Discuss maintenance, holiday updates, landing pages and enhancements only if relevant.
- Agree on direction, scope, individual start schedule and expected final delivery; get explicit approval before first draft. Confirm two consolidated revision rounds and final approval before launch. Record decisions and who approved.
- Notify when actual production begins, then preview → revisions → approval → deployment/domain connection → source-code handoff.

## 8. Technical implementation decisions and priorities

**P0: core intake redesign and safe working submission**
- Refactor step/field definitions into a maintainable conditional data model or equivalent static-HTML progressive enhancement. Keep existing Netlify detection where needed; if dynamic repeating fields require different ingestion, test supported form serialization or use an approved server-side handler. Never silently lose fields. Map old and new submissions with versioned schema; preserve old forms/records.
- Stable normalized field IDs, enumerated choices with custom input, array values, repeated contacts and asset references. Store workflow version, submission ID and terms version. Calculate visibility/required status centrally and serialize only active answers. If switching branches, clear irrelevant saved state or safely preserve for reversible navigation but omit it from submission until explicitly relevant again. Recompute after edit/back/resume.
- Browser + server handling must validate submitted relevant fields, allowed values, email/URL and size limits, sanitize/escape untrusted content, apply spam protection (preserve honeypot, add CAPTCHA/rate limiting only if justified), handle errors, ensure no secrets or personal data in client logs, public JSON, preview URLs or repo. Prevent duplicate entries via idempotent logic where feasible.
- Keep original brand style and cinematic stills, responsive layout, real progress for dynamic screens, keyboard accessibility, labels, focus, contrast, reduced-motion preference, mobile scroll behavior. No extra animation burden. Make file selections and repeat cards accessible.

**P0/P1: secure asset sharing and email copy**
- Owner asked for file uploads as well as links, including documents, images/screenshots, mood boards and branding. Current links-only form cannot satisfy direct upload. Research a low-complexity secure approach compatible with current site. Use private authenticated/access-controlled storage; validate actual MIME/type, size/count and filenames, prevent executable content, apply scanning or safe handling, restrict team access, expire/retain per approved policy, return only secure asset references. Do not make private customer uploads public or attach them to a public repository. Support Google Drive/Dropbox/Figma links with permission instructions; if upload implementation would delay launch, explicitly agree with Ismeli on a temporary links-only fallback rather than falsely representing the feature as done.
- Customer emailed copy is requested. Send from an approved backend/automation after **successful stored submission**, not from browser with exposed API credentials. Escape values, avoid public URLs, include brief summary/all relevant answers and booking link. Consider third-party contact info minimization and file names instead of reusable private links. Use verified checkout/contact email routing to avoid leaking records, test delivery/failure/retry, and prevent replay/duplicate email. Team also needs intake delivery/notifications and a method to track receipts. Failure to send the email should not erase the brief; retry or follow up manually. Email provider choice and configuration require Dallion/owner review.

**Optional: draft save/resume**
- Owner wants it only if low effort; skip if it delays launch. If using browser-local draft, clearly disclose same-browser nature, expiration and delete-on-submit/clear action; avoid storing sensitive details, contact data or file blobs without appropriate protections. Never use public storage. Consider secure draft service only if needed; revalidate conditional state on resume. No self-service editing after submission.
- Don't add an AI backend just to classify business type or ask follow-ups. Manual research and pre-call prep acceptable for launch.

## 9. Acceptance criteria / regression checklist

Before coding: check current branch, instructions, files, deployment config, actual scripts and existing tests (prior Node checks; locate them). Run baseline tests and record command/output, then add tests for new logic. Keep PR reviewable and preserve unrelated routes; use preview only. Confirm form capture with synthetic data in an authorized isolated/test environment, not production.

| Test scenario | Expected result |
|---|---|
| Existing service business, website reference only | URL + research permission; no required company essay, shopping/platform/pages duplicates. |
| Existing site + manual or both | Allow short business details/files; keep/change answer; no duplicate asset requests. |
| New brand, no domain | No URL required, domain answer stored, easy brief or supplied material / call deferral. |
| New brand, owns domain | Domain follow-up (no secrets); not confused with website URL. |
| Hybrid software + service or retail + online | Multiple known/custom types work; industry stored separately; no redundant branches. |
| Custom/Other business | General path works without forcing wrong taxonomy. |
| Restaurant/retail/creator with different objectives | Relevant examples and primary action; no unnecessary or duplicate shopping prompt. |
| Multiple visitor actions, then remove priority | Primary reset/reselected; contextual extra-scope note if needed. |
| No design direction | Guided choices, “not sure” and skip optional inspiration; no mandatory creative vision essay. |
| Specific vision or collaboration | Relevant follow-up; colors/type control independent of tone; uploads/link reuse. |
| Edgy/witty vs formal tone | Appropriate boundary prompts, explicit limits; never imply permission from skipped answer. |
| Additional contacts No/Later/Yes and two contacts | Only valid active contact fields stored; remove contact/permission change clears obsolete data. |
| Support declined or unspecified | No upsell obligation, no new charge, correct helper. |
| Edit previous answer during review | Recompute branches, revisit newly required fields, no hidden answers in UI/payload; proper display for multi-select & repeated contacts. |
| Invalid URL/email, missing required consent | Clear validation + focus, no submit. Keyboard/mobility and no-JS fallback usable. |
| File upload/link error, invalid type, too large or unavailable | Clear retry/skip when optional; private file remains protected and no silent loss. |
| Submit network failure / double click | Preserve entries where safe, no duplicate records/emails; no premature confirmation. |
| Successful test submission | Correct fields captured, consent/terms version, receipt email issued, onboarding confirmation and Calendly correct. |
| Direct customer confirmation / waitlist confirmation | Neutral direct access; waitlist never implies payment or requires booking. |
| Draft (only if implemented) | Resume on supported device/browser, hidden-state validation, expiration/clear, no sensitive data leakage. |
| Promo active, exhausted, additional release, ended, config failure | Same truthful availability, original payment link + acknowledgment, no fabricated countdown, proper waitlist, no production change. |
| Desktop/mobile at representative sizes incl. 390px; Safari/Chrome; reduced motion | No clipping/freeze/scroll trap; accessible navigation and wizard; artwork loads. Preserve existing portfolio and offer behavior. |

Do one more owner walkthrough with the **revised preview** before launch. Include at least a service/SaaS hybrid, new business without branding, and established e-commerce brand; then cover hospitality, personal brand/creator, real estate, and unusual/custom business as branch checks. The first walkthrough was of original sections and captured feedback, not an end-to-end live approval. Do not share its example contact details.

## 10. Deliverables, open decisions and handoff sequence

**Owner-approved direction:** short separate contact screen; flexible business classification; website/no website branch, website research preference and keep/change prompt, optional supporting assets; guided creative redesign (styles vs personality, examples, boundaries, optional inspirations, color/type freedom, no duplicate uploads); remove broad pages/functionality and copy/asset standalone sections, handle strategically on call; add other contacts with communication permissions; disclose optional future support; clearer mandatory call and 30–60-day production timeline; email copy; optional draft saving only if easy; no post-submit edits; next steps on confirmation. No new maintenance charges/prices, backend scope or hosting fees implied.

**Review/implementation choices:** exact screen count/order and labels; searchable custom taxonomy; guided audience goals and primary-action control; exact tone/style/boundaries matrix; whether support interest merits separate screen or helper in review; exact consent/privacy language, upload storage and email provider; verification model for confirmations. These can be adjusted with owner rather than inventing requirements. Owner requested “up to 30–60 days”; use estimated 30–60 days from individual production start rather than guaranteed deadline. Confirm hosting fee responsibility as terms currently exclude fees, and verify reference price/actual marketing deadline, capacity, Stripe amount, terms consistency before launch.

**Recommended execution order:**
1. Dallion accepts invitation; checkout feature branch and read repo instructions.
2. Review this brief with Ismeli; resolve commercial and technical decisions that affect launch. Prioritize simpler safe intake over infrastructure changes. Take baseline screenshots and test results.
3. Implement revised form/branching, review, contacts and consent. Preserve styling and current customer/waitlist paths.
4. Implement protected sharing/receipt email; optional drafts only if low-risk. Test in preview, with test data and no live payment. Prepare internal prep checklist.
5. Send Ismeli review link and a concise change log, test results, known limitations, outstanding decisions and any provider setup required. Conduct revised walkthrough and obtain approval.
6. Commit only intended source/docs/tests to the development branch; use existing PR #1. Update PR description to accurately reflect current implementation. Never merge or deploy production until explicitly approved. Verify deploy preview matches head.

**AI coding agent starter prompt**

> Read this file and the repository's AGENTS.md/README/instructions. Inspect the current feature/experience-eoy-2026 branch before editing. Preserve The Experience's existing cinematic identity and working offer, checkout and waitlist. Compare current onboarding HTML/JS with sections 4–9 above, make a short implementation plan, identify any decision that blocks safe file uploads/email copies or launch scope, and implement the approved improvements incrementally. Use no new paid services or backend architecture without approval. Run existing and new tests, test preview with synthetic data, and report what is working and what is not verified. Do not merge PR #1 or change production.

### Evidence and review status

- Current code references above pinned to 23c2e3428e5c5ecb42c4b71e9e99c976688bf3e7; landing, terms and JS reviewed through GitHub. PR #1 and deploy-preview success verified via GitHub on preparation date; actual checkout amount, current Netlify rendered pages, Netlify submission/email delivery, and connected Stripe/Calendly account configuration not verified.
- Historical prior handoff: 2B1-Experience-Project-Handoff.md (Dec 29); updated timeline and scope in code supersede earlier estimates.
- Product feedback: Ismeli's Dec 30 six-section walkthrough and subsequent requested/approved changes. Exact representative question wording and architecture above are design recommendations for implementation, not a claim of deployed functionality.
- This is a standalone review copy. Proposed repository location after owner approval: `docs/EXPERIENCE-HANDOFF.md`. No commit, email or production deployment made in preparing this document.
