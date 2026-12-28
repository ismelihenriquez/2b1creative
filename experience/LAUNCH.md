# The Experience — launch & owner controls

Owner review required before merging to production. The service/refund terms are a customer-facing draft based on the supplied business rules; approve them before launch. No production deployment or merge has been performed by this implementation.

## Pages and integration

- `/experience` — landing page, checkout acknowledgment, inline waitlist and accessible waitlist dialog.
- `/experience/onboarding` — six-step questionnaire; all conditional fields are present in the static HTML for Netlify detection.
- `/experience/confirmed` — questionnaire thank-you and mandatory consultation scheduling. `?type=waitlist` displays the waitlist response instead.
- `/experience/terms` — service, scope, refund and ownership terms.
- Existing homepage receives one navigation link. Its scripts and styles are unchanged.
- `_redirects` defines clean routes. `_headers` requires fresh promotion config and marks customer pages noindex.
- No framework, build command, payment API, database, webhook, customer storage or new dependency.

## Netlify — exact owner steps

1. Open the existing Netlify project connected to `ismelihenriquez/2b1creative`.
2. Under **Project configuration → Build & deploy → Continuous deployment**, keep the production branch `main`, base directory `/`, no build command, and publish directory `/`. Do not change the current production branch to this feature branch.
3. Under **Deploy Previews**, enable previews for pull requests against the production branch if not already enabled. Open the feature pull request and use the Netlify check's **Details** link for the actual preview URL. Never assume a preview exists just from its expected hostname.
4. Under **Forms**, select **Enable form detection** if needed. Then trigger a fresh feature-preview deploy. The deploy must include these static HTML files.
5. Confirm both forms are detected: `experience-onboarding` and `experience-waitlist`. Netlify's UI may expose form administration only for production forms; if the preview does not process Forms, complete this check immediately after the owner-approved production deploy before accepting sales. Do not treat a local browser POST as a verified Netlify submission.
6. In **Project configuration → Notifications → Form submission notifications**, add an **Email notification** for each form (or all forms), destination `hello@2b1creative.com`. If the interface puts this under Forms settings, use the form's notification settings. Confirm the recipient address and send one clearly labeled test submission from the deployed site. This implementation does not change account notification settings.
7. Verify the test submission appears in Forms, email notification arrives, and successful onboarding redirects to `/experience/confirmed`. Verify waitlist redirects to `/experience/confirmed?type=waitlist` and does not ask the waitlisted visitor to schedule a customer consultation.
8. Verify the four clean paths, including refresh and trailing slash, on the actual Netlify deploy. This is required because the local static preview does not reproduce Netlify's routing engine.
9. Review plan quotas/credits before triggering paid usage. No plan upgrade or paid service has been authorized.
10. After reviewing the preview and terms, the owner approves the merge to `main`. GitHub continuous deployment then publishes the update. The agent must not merge or publish production without approval.

Form setup reference: https://docs.netlify.com/manage/forms/setup/
Notification reference: https://docs.netlify.com/manage/forms/notifications/

## Stripe — exact owner steps

1. Open the existing Payment Link `https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00` in the Stripe Dashboard. Confirm the linked product/price is **$1,500 USD, one-time**, reference Price ID `price_1Ur8hcA3UBt3n9uguslSHUE4`. Do not create a new integration.
2. Edit the link's **After payment** behavior. Select redirect to your website (rather than Stripe's hosted confirmation), enter `https://2b1creative.com/experience/onboarding`, and save.
3. Verify the redirect setting in the Dashboard without making a live payment. Use a separate Stripe test-mode link only if the owner wants a full payment test; do not substitute it into production config.
4. Manually verify each successful payment in Stripe, match its email with the Netlify onboarding submission, then update `confirmedPurchases` below.
5. When capacity fills or the deadline arrives, manually deactivate the Payment Link in Stripe. The page disables its own checkout route, but someone holding the direct Stripe URL can still use it until the owner deactivates it.
6. If concurrent payments exceed capacity, contact affected buyers and resolve availability or refund before production. There is no atomic inventory or reservation system by design.

## Promotional controls — one file

Edit `experience/promo-config.json` on the reviewed branch and deploy the change:

```json
{
  "totalAvailableSpots": 10,
  "confirmedPurchases": 0,
  "promotionDeadline": "2027-01-01T00:00:00-05:00",
  "stripePaymentLink": "https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00",
  "promotionStatus": "active",
  "additionalSpotsReleased": false
}
```

- `totalAvailableSpots` is **base capacity**, initially 10. `confirmedPurchases` is the number manually verified in Stripe. Never put customer names, emails or payment information in this file or the repository.
- When all initial spots are purchased, set confirmed purchases to 10. The computed sold-out state replaces purchase controls with waitlist controls even if status is still `active`. You may also set `promotionStatus` to `sold out` to close early.
- To release **exactly five** additional spots, leave `totalAvailableSpots` at 10, set `additionalSpotsReleased` to `true`, and set status to `active` (or `extended` with an explicitly approved future deadline). Effective capacity becomes 15. Do not also change base capacity to 15, which would count the extra five twice.
- Valid status values: `active`, `sold out`, `extended`, `ended`. Deadline expiry takes precedence over active/extended; capacity exhaustion takes precedence over active/extended.
- To extend, set `promotionStatus` to `extended` **and** change the deadline to the owner-approved ISO timestamp with explicit time zone offset. Label and countdown derive from this date.
- Deadline is January 1, 2027 at midnight **Eastern Standard Time** (05:00 UTC). It is fixed, never reset by refresh. Client clocks are used; this is not a payment-side enforcement mechanism.
- Config fetches bypass cache. Open pages refresh config every minute, on tab return and immediately before Stripe redirection. Invalid/unavailable config closes purchases and offers inquiry/waitlist access.
- `ended` explicitly closes checkout immediately. The remaining count may still be above zero; it reflects capacity rather than eligibility to buy.

## Portfolio replacement

Edit `experience/portfolio.json`. For each project, set `desktop.src` and `mobile.src` to an authorized local path such as `/experience/media/mazerance-desktop.mp4` or an HTTPS media URL. Put an optional poster path in each `poster` value and optional live website URL in `liveUrl`. Empty values retain honest placeholders. Keep media rights and customer permissions in mind.

Video uses controls, inline playback and `preload="none"`; source assignment is deferred until near the viewport. Device buttons swap the appropriate recording. No autoplay or third-party player is loaded. Supply edited, compressed desktop/mobile recordings with no unnecessary audio; if recordings contain meaningful audio, supply captions/transcripts as part of the media update before launch.

The supplied Mazerance, Sigma OS and DataQuant desktop/mobile recordings are integrated into a single selectable gallery. SigmaVue is excluded for now at the owner's request. Update the project tab names/thumbnails and initial no-JavaScript content in `experience/index.html` together with the corresponding JSON record when replacing a project. Phones initially select mobile recordings, and visitors can switch device versions. No video element or MP4 source is created until the visitor presses Play. Changing project/device pauses and unloads the previous recording. Only one player exists at a time. Leaving the gallery or hiding the tab pauses playback. Recordings start muted, with native playback and sound controls. Original source files remain unchanged in the local recordings folder. Published MP4 copies preserve the source codecs and have fast-start metadata for streaming; poster images are extracted directly from the supplied recordings. The owner explicitly approved public GitHub and preview publication of the original five recordings and the added DataQuant mobile recording.

## Manual customer email workflow

Automated customer emails are deferred. Team notifications are configured in Netlify, not in this repository.

1. Review the Netlify submission privately and match the checkout email to a successful Stripe payment.
2. Manually email a warm acknowledgment from the business account with the scheduling link: `https://calendly.com/hello2b1/website-development-eoy-sale`. Explain that the consultation is mandatory and lasts up to 30 minutes. Ask for any missing access-controlled asset links.
3. Confirm direction/scope and individual timing after discovery. Send a written notice when project production officially begins, since this affects the refund terms.
4. For waitlist submissions, acknowledge interest without promising a spot or requesting payment. Contact them only about this offer under their consent.
5. Keep customer data in Stripe, Netlify and approved private business systems; never commit submissions, exports or files to GitHub. No customer data is saved in browser localStorage by these pages.

## Remaining launch gates

- Owner reviews and approves draft service/refund terms and the deploy preview.
- Stripe redirect and link status verified by owner.
- Netlify form detection, notifications and end-to-end deployed submissions verified.
- Mazerance, Sigma OS and DataQuant desktop/mobile recordings are integrated. SigmaVue is intentionally excluded for now.
- Owner approval before merge/publishing. No live Stripe payment is part of QA.

## Changed files

- `index.html` — one link in the existing navigation.
- `_redirects`, `_headers` — clean routes, config caching and customer-page indexing controls.
- `experience/index.html`, `experience/onboarding/index.html`, `experience/confirmed/index.html`, `experience/terms/index.html` — four requested pages.
- `experience/experience.css`, `experience/experience.js`, `experience/state.js` — scoped styling, interactions and deterministic promotion rules.
- `experience/promo-config.json`, `experience/portfolio.json` — owner controls and replaceable media sources.
- `tests/experience.test.cjs` — seven dependency-free automated checks; run `node --test tests/experience.test.cjs` from the repository root.
- `experience/LAUNCH.md` — this handoff.

## Verification performed

- Seven automated checks pass: initial state, exact Eastern deadline boundary, exhausted/manual sold-out state, five-spot release, extension behavior, invalid-config rejection and static clean-route declarations.
- In-app browser checked at desktop 1280×720, mobile 390×844 and small phone 320×740. No horizontal overflow on the inspected landing and questionnaire views.
- Browser interaction checks: required-field blocking, six onboarding steps, industry follow-up, creative-freedom follow-up, copywriting follow-up, terms checkbox blocking unchecked checkout, waitlist dialog opening/closing and restoration of the inline form, mobile menu closing after selection, mobile recording placeholder switching, sold-out CTA replacement, five-spot release and expired zero countdown.
- Questionnaire and waitlist confirmation views and the exact Calendly link verified. Relevant browser console error/warning logs were empty on inspected pages.
- No live Stripe payment or production form submission was made. A local Python server checks browser behavior, not Netlify's server-side form acceptance or routing. Those remain deployed-site launch gates above.

## Microsite redesign

- `experience/redesign.css` scopes the new visual system to the landing page; shared questionnaire, terms and confirmation styling stays intact.
- `experience/redesign.js` owns the keyboard-accessible dimensional hero, section navigation highlighting and single-player project gallery. Existing `experience.js` continues to own checkout, promotion state, waitlist and onboarding behavior.
- The landing navigation now targets Our Work, What's Included, Our Process, Pricing and FAQ. Its persistent purchase button replaces the redundant floating footer control so content and video controls stay unobstructed.
- Portfolio follows the hero. Six inclusion cards disclose full scope on expansion. The hybrid-site diagram, ownership/qualification disclosure and four stages replace the long repeated sections. All 16 existing FAQ entries remain.
- Full waitlist form is static for Netlify detection, inside an expandable inline fallback, and is moved into a native accessible dialog on request. No form fields, names, actions or consent requirements changed.
- Visual concepting used the built-in Image Gen tool after the owner approved generation credits: coordinated hero, gallery, inclusions/hybrid, ownership/process, pricing and FAQ concepts. Production uses actual project posters and native CSS diagrams, rather than invented project artwork from the concepts. Generated concepts remain local, outside the public site.
- At the 1440px desktop comparison viewport, page height changed from 14,129px to approximately 7,100px (about 50% shorter); at 390px mobile, from 16,336px to approximately 9,200px (about 44% shorter). These measurements use the default collapsed disclosures.
- Motion is limited to the cursor-responsive CSS scene, small hover transforms, section-progress accents and smooth native anchors. Content never relies on fade-in visibility; reduced-motion preferences suppress nonessential motion. No scroll interception, intro sequence, rendering framework or 3D engine was added.
- Redesign regression read-back confirms the original checkout acknowledgment dialog and full waitlist form are unchanged, and the promotion config/state, terms, questionnaire and confirmation files are unchanged. Browser QA covers the ordinary/immersive controls, keyboard range control, keyboard project tabs, all six recording variants, one-video unloading, mobile menu, active anchors, waitlist modal/inline fallback, required onboarding validation and unchanged Calendly link. Manual sold-out UI was checked locally and the original active config restored before commit.
