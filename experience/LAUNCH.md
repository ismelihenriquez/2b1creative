# The Experience — launch & owner controls

Owner review is required before merging to production. The terms page follows the rules agreed on December 30, 2026. Nothing here has been merged or deployed.

## Pages

- `/experience/` is the landing page: one page, eight chapters, a menu link for each.
- `/experience/onboarding` is the six-step questionnaire. All fields are in the static HTML so Netlify can find the form.
- `/experience/confirmed` is the thank-you page after the questionnaire. `?type=waitlist` shows the "Checkout opens soon" reply instead.
- `/experience/terms` holds the service and refund terms.
- `robots.txt` lets search engines and AI crawlers in. `llms.txt` is a copy of `docs/landing-page/llms.txt`.
- `_redirects` defines clean routes. `_headers` keeps `promo-config.json` fresh and marks customer pages noindex.
- There is no framework, build command, payment API, database or new dependency.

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

## Stripe: turning checkout on

The three tier buttons do not charge anyone yet. While a tier has no payment link, the line "Checkout opens soon. Leave your email and we send your payment link. Launch prices apply through January 31, while launch spots last." shows under its button, and the button takes an email through the `experience-waitlist` form, with the tier in a hidden field. Pasting a link in step 3 removes the line and sends the button to Stripe. No other edit is needed. If `promo-config.json` is missing or broken, the buttons keep taking emails.

The launch price applies to the first 10 payments, through January 31, 2027. An email left while checkout is closed holds neither a spot nor the price; that would be a new promise and needs the owner to approve it first.

1. In the Stripe Dashboard, create one payment link per tier: Scene $1,500, Experience $2,000, Signature $3,000, each one-time in USD.
2. On each link, set **After payment** to redirect to `https://2b1creative.com/experience/onboarding`.
3. Paste the links into `experience/promo-config.json`. Only `https://buy.stripe.com/...` addresses are accepted. A tier left empty keeps the email form.

```json
{
  "launchSpots": 10,
  "launchSpotsSold": 0,
  "stripePaymentLink": "https://buy.stripe.com/9B614m8Yr8wNgazgZh9AA00",
  "stripeLinks": { "scene": "", "experience": "", "signature": "" }
}
```

`stripePaymentLink` is the old single link. It charges $1,500 and no button uses it. Deactivate it in Stripe when the new links are live.

## Launch spots: keeping the count true

There are 10 launch spots across the three tiers. The page shows what `experience/promo-config.json` says, so the count is only as true as this file.

1. After each paid launch order, find the payment in Stripe first. An email, a form or an opened checkout is not a sale.
2. Raise `launchSpotsSold` by one, commit and deploy. Whether a refund frees its spot again is not decided: ask the owners before lowering the number.
3. Leave `launchSpots` at 10. Raising it would make the page and section 2 of the terms untrue.

Both must be whole numbers, and sold can never be above 10. Otherwise the page shows no count, only the January 31 line, and the launch prices stay up.

**When the tenth is paid:** deactivate the three launch links in Stripe right away, because an open Stripe page can still charge the launch price. Then set `launchSpotsSold` to `10`. The page changes by itself: "All 10 launch spots are taken.", regular prices, and every button takes an email for the regular-price link, with `regular` in the form's hidden `price` field. It ignores the payment links in this state. The page description and the `application/ld+json` block still name the launch prices, so make the edits in the next section soon after, and create regular-price links to open checkout again.

## February 1, 2027, or the tenth sale: prices go up

On February 1 the page does not change by itself. Edit `experience/index.html` by hand: the launch line in the hero, the three prices and "Goes up to" lines, the row of launch spots and its lines (`data-spots`, `.tear`, and the two spot fields in `promo-config.json`), the `data-then` texts, "Launch pricing ends January 31.", "from $1,500" and "$3,000 for our largest" on the price line, "From $1,500" on the phone bar, the launch sentence under each tier button and in the email box, the page title and description, and the prices in the `application/ld+json` block. Then update section 2 of the terms, `llms.txt`, the Stripe links and `tests/landing.test.cjs`.

## Showroom

The four exhibits live in `experience/index.html`. Each recording has five files in `experience/media/`: `<name>-desktop.mp4`, `<name>-desktop.jpg`, `<name>-mobile.mp4`, `<name>-mobile.jpg`, and `<name>-preview.mp4`, nine seconds of the desktop recording without sound, under 2.5 MB. The preview loads when its exhibit is on screen, the full recording only when someone opens it. Show only sites we built, and keep the "Concept" label on anything we made up. Mazerance links to its live site. Sigma OS and DataQuant open as recordings because we found no public address that matches them.

## Counting visits

The page writes these events to `window.dataLayer` and sends them nowhere. No analytics tool is connected yet. To use one, add its tag and read them from there.

| Event | When | Detail |
|---|---|---|
| `offer_view` | The three tiers come on screen, once per visit | |
| `checkout_started` | A tier button leaves for Stripe | `tier` |
| `email_interest` | The email form is sent | `tier` |
| `showroom_open` | A recording or the concept is opened | `category`, `view` |
| `live_site_open` | The live site is opened | `category` |
| `call_link_click` | A booking link is clicked | `chapter` |
| `faq_open` | A question is opened | `question`, its number |

None of them carries a name, an email address or typed text. A paid order is not counted here: Stripe is the record of that.

## Manual customer email workflow

Automated customer emails are deferred. Team notifications are configured in Netlify, not in this repository.

1. Review the Netlify submission privately and match the checkout email to a successful Stripe payment.
2. Manually email a warm acknowledgment from the business account with the scheduling link: `https://calendly.com/hello2b1/website-development-eoy-sale`. Explain that the call is optional and lasts up to 30 minutes. Ask for any missing access-controlled asset links.
3. Send the direction card and keep the written approval. Work starts at that approval, and refunds end there.
4. For `experience-waitlist` submissions, send the payment link for the tier named in the form once it exists. Contact them only about this offer.
5. Keep customer data in Stripe, Netlify and approved private business systems; never commit submissions, exports or files to GitHub. No customer data is saved in browser localStorage by these pages.

## Before going live

- Owner reviews the terms, the February 1 price rise and the deploy preview.
- Three Stripe links exist and redirect to the questionnaire.
- Netlify finds both forms, notifications arrive, and one test submission of each works on the deployed site.
- The deployed page is opened on a real phone.
- Run `node --test tests/*.test.cjs` from the repository root. Browser evidence is in `docs/gauntlet/experience-landing/EVIDENCE/`.
