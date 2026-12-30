# Builder report, round 3

All six spots, the new mark, the smoother scroll and the launch spots are built and checked in a browser at 1440x900 and 390x844.

## Smoothness

Largest jump of any moving element in a single frame, in px. Wheel notches of 100 px every 120 ms, whole page. Lower is smoother.

| Chapter | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| Intro | 26.4 | 21.2 | 26.8 | 17.4 |
| Showroom | 103.0 | 73.4 | 6.8 | 5.0 |
| The gap | 127.5 | 79.9 | 12.0 | 10.7 |
| How it works | 120.8 | 46.9 | 13.7 | 10.2 |
| The offer | 34.4 | 19.1 | 19.4 | 10.5 |
| The promise | 234.2 | 53.5 | 259.8 | 30.6 |
| Questions | 6.9 | 2.4 | 2.0 | 1.2 |
| Finale | 33.7 | 24.0 | 18.6 | 12.3 |
| Worst frame gap | 13.6 ms | 12.6 ms | 15.9 ms | 12.3 ms |

The bar for the worst frame gap is 250 ms on desktop and 400 ms on a phone. Earlier runs of the same build had worst gaps up to 30.2 ms on desktop and 18.7 ms on a phone.

## Spots

| # | Spot | Result | Picture |
|---|---|---|---|
| 0 | The star | One new mark, an underline that doubles back, everywhere | `r3-0-loader-new-mark.jpg` |
| 1 | Phone sign while typing | Sign and box both stay above the keyboard line. The mark sits under the name | `r3-1-phone-sign-while-typing-390.jpg`, `-375.jpg` |
| 2 | Stamp | Hidden until the Day 4 press. Lifts again on Day 3 | `r3-2-desktop-stamp-only-after-press.jpg`, `r3-2-phone-…` |
| 3 | Desktop offer | Heading, three tiers and buttons on one screen | `r3-3-desktop-offer-1440.jpg`, `-1280x720.jpg` |
| 4 | Stray $1,500 | Fades with its own chapter | `r3-4-desktop-price-left-with-its-chapter.jpg` |
| 5 | Questions mark | Wipes itself away before the menu reaches it | `r3-5-desktop-questions-mark-exits.jpg` |
| 6 | Text behind the phone menu | Solid ground under the menu; headings fade before it | `r3-6-phone-showroom-menu-clean.jpg` |

## Launch spots

Picture of all four: `r3-7-launch-spots-four-states.jpg`.

| State | What the page shows |
|---|---|
| 0 sold | "10 launch spots", ten whole tickets |
| 3 sold | "7 of 10 launch spots left", three torn |
| 10 sold | "All 10 launch spots are taken.", $2,500 / $3,500 / $5,000, no button opens a checkout |
| Missing or impossible number | No count at all, the January 31 line stays |

## Checks

- `node --test tests/*.test.cjs`: 37 tests, 37 pass, 0 fail.
- Menu: 8 of 8 links land on their chapter at both sizes.
- No failed requests and no console errors from the site at both sizes. The tab logged two errors, both from the test script.
- Reduced motion: nothing hidden, no easing, all text readable.

## Decisions

- The hero line is shortened to "Launch pricing: 10 spots, through January 31." so it fits one line on a phone.
- BAR row 6 says no spot counter. The owners' later ruling replaces it. `BAR.md` is not edited.
- `experience/lab/idea-star` and `assets/custom/idea-star.glb` are an unlinked study, not the live mark. Left alone.
- The notebook in the pre-rendered stills still shows the old mark as a smudge about 25 px wide. Left.
- The page is about 1,900 px longer on desktop, which gives the held scenes room to move slowly.

## Not done

- No real phone. The keyboard was simulated by measuring positions, and reduced motion was forced by the test server.
- Search-engine prices and the page description stay at launch prices until edited by hand. See `experience/LAUNCH.md`.
- The owners have not decided whether a refund gives a spot back.
- On phones, "Email the team" sits tight above the small heading on the thank-you pages. Seen in the last check, outside this round.
