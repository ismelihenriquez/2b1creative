# The Experience: preview handoff

Repository: https://github.com/ismelihenriquez/2b1creative

Review branch: `feature/experience-eoy-2026`

Pull request: https://github.com/ismelihenriquez/2b1creative/pull/1

Netlify Deploy Preview: https://deploy-preview-1--2b1creative.netlify.app/experience/

**Do not merge or publish production without the owner's approval.**

## Immersive studio prototype

The landing page now starts with a connected real-time architectural studio. Native scrolling controls a reversible camera route from the courtyard through sliding glass doors into a project gallery. Step inside/Back outside and the keyboard-accessible range provide alternatives. The pause and reduced-motion paths hold a static pose and allow explicit pose changes.

The Mazerance wall display opens a native dialog with the actual supplied desktop/mobile recordings. Only the selected video loads after Play; closing/switching unloads it. The existing three-project gallery remains below the studio.

- `experience/studio-path.js`: deterministic camera and door poses, also used by Node tests.
- `experience/studio-renderer.js`: geometry, materials, lighting, reflections and picking.
- `experience/studio.js`: native scrolling, controls, visibility suspension and project dialog.
- `experience/studio.css`: viewport composition, responsive controls and fallback.
- `experience/media/studio-*`: built-in Image Gen assets, converted to WebP without changing the artwork. The exterior still is the no-WebGL fallback; the olive tree is a transparent cutout used on 3D planes.
- `experience/vendor/`: pinned Three.js 0.188.0 and its MIT license. Core modules were minified with esbuild 0.27.2; helper imports use local paths.

This is a guided architectural prototype, not a freely navigable game or a finished photographic walkthrough. Geometry and camera continuity are real-time. Planting uses image planes. Physical-device performance and final art direction require owner acceptance before extending it.

## Existing offer and customer flows

Keep the $1,500 price, genuine $3,000–$5,000 reference range, Stripe Payment Link, manual confirmed-purchase counts, sold-out logic, promotion deadline, refund terms, waitlist, onboarding questionnaire and Calendly flow intact. Do not claim security testing or guaranteed business results. `experience/LAUNCH.md` documents the existing launch configuration.

The only shared customer-script adjustment in this patch lets the sticky CTA observer recognize the new studio hero. Checkout acknowledgment, payment configuration and customer pages are otherwise preserved.

## Local review and tests

Serve this repository as a static site, e.g. `python -m http.server 4174 --bind 127.0.0.1`, then open `http://127.0.0.1:4174/experience/`. Netlify supplies the clean customer-page routes in `_redirects`.

Run `node --test tests/experience.test.cjs tests/motion.test.cjs tests/studio.test.cjs`.

The optional `?studio-debug=1` query stores a local in-memory RAF interval sample in the studio element after a guided button transition. This is callback cadence in that browser, not proof of GPU frame presentation or a universal FPS claim. It sends no telemetry.

## Reusable skills

Original 2B1 workflows are backed up in `docs/design-skills/`: design router, product UX, cinematic motion and conversion UX. They are already installed in the owner's Codex environment. To use elsewhere, copy the four directories into that environment's supported skill directory and route user-facing design tasks through `2b1-design-router/SKILL.md`. Preserve local instructions and approval gates.

See `docs/github-ux-motion-review.md` for the curated repository analysis. The ten repositories are references, not ten required dependencies.
