# Owed after the run

| # | What | Why it is open | Who |
|---|---|---|---|
| 1 | A judge has not rechecked the last two fixes (Day 3 stamp, launch-price wording) | Judge cap of two rounds reached. Tests pass 31 of 31 after the fixes | any reviewer |
| 2 | Three Stripe links for Scene, Experience, Signature | Buttons take an email until `stripeLinks` in `experience/promo-config.json` is filled. Her account, a money action | Ismeli |
| 3 | Her yes on the February 1 price rise | It is on the page and in the terms as fact | Ismeli |
| 4 | Real phone, screen reader, real reduced-motion setting | Only emulated in a desktop browser | Dallion or Ismeli |
| 5 | Email form and intake form saving | Netlify forms only work on a deploy; no deploy was allowed | after her deploy |
| 6 | Analytics | Events go into `window.dataLayer`; nothing reads them. `purchase` is not wired | later |
| 7 | February 1 price change | Done by hand, steps in `experience/LAUNCH.md` | Ismeli |
| 8 | If the Day 4 button is pressed and the visitor scrolls back up, the sample card stays stamped | Small; the stamp is their own Day 4 action | builder, next pass |
| 9 | Phone offer order: Experience shows first, keyboard order starts with Scene | Small accessibility mismatch | builder, next pass |
| 10 | One ® left on the home page | Outside this page's brief; no registration on file | Ismeli |
| 11 | Judge raw evidence files (`critic-r1-*`, `critic-r2-*`) are not in git | The secret scanner flags harmless JSON keys in them; the guard was not bypassed | n/a |
| 12 | Sigma step receipts for steps 1, 1.5, 9 | The receipt tool would not register the files | coordinator |
