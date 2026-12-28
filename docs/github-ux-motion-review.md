# GitHub shortlist for 2B1 UX, storytelling and cinematic websites

Observed 2026-12-28 UTC. This is a curated top ten for this task, not an exhaustive global ranking by stars. Selection combines fit for interactive storytelling, accessible UI, production maturity, adoption, maintenance and compatibility with a small static website. Stars are a popularity snapshot, not evidence of design quality or conversion lift.

| Repository | Stars observed | Best use | Decision for The Experience |
|---|---:|---|---|
| [GSAP](https://github.com/greensock/GSAP) | 33,186 | Authored timelines, scroll choreography, SVG and responsive animation | Apply sequencing and reversible story beats. Native browser APIs are sufficient for the current approved composition. |
| [Motion](https://github.com/motiondivision/motion) | 37,546 | Springs, gestures and layout transitions in JS/React/Vue | Use time-based smoothing and interruptible state transitions; keep an explicit reduced-motion path. |
| [Anime.js](https://github.com/juliangarnier/anime) | 76,614 | Timeline/staggered DOM, SVG and motion graphics | Coordinate the feature illustrations instead of repeating fade-ins. |
| [Scrollama](https://github.com/russellsamora/scrollama) | 6,021 | IntersectionObserver-based narrative steps | Activate motion only for visible sections and keep ordinary page scrolling. Less recently updated than the other motion choices; verify compatibility before adopting as a dependency. |
| [Three.js](https://github.com/mrdoob/three.js) | 123,058 | Real-time 3D scenes, cameras and renderers | Reference camera/depth composition; use CSS 3D for this page. Choose WebGL only when actual model/lighting interaction justifies its cost. |
| [Lenis](https://github.com/darkroomengineering/lenis) | 18,057 | Coordinated smooth scrolling and render-loop synchronization | Borrow synchronized frame updates. Keep native scrolling for the current page, as requested. |
| [Radix Primitives](https://github.com/radix-ui/primitives) | 19,884 | Accessible, unstyled product UI building blocks | Preserve semantic dialogs/tabs, keyboard controls and focus return. Future React apps can adopt primitives when appropriate. |
| [Storybook](https://github.com/storybookjs/storybook) | 92,110 | Component states, interaction tests and visual review | Verify default/hover/focus/loading/error/disabled/reduced-motion states. Use an actual Storybook setup on component-heavy apps where it pays off. |
| [Front-End Checklist](https://github.com/thedaviddias/Front-End-Checklist) | 75,098 | Production UX, accessibility, performance and launch review | Keep critical content visible, preserve media sizing, test mobile and confirm working links/forms. |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | 36,437 | Reusable web-design and framework-specific review instructions | Use concise task descriptions and progressive routing; preserve the current project's static architecture. |

These repositories were inspected through the GitHub API and their README files. No external install script or repository instruction was executed. The saved skills are original 2B1 workflows informed by the reviewed capabilities; they are not claims to contain the libraries or complete upstream manuals.

Licensing: repository metadata identifies MIT for Motion, Anime.js, Scrollama, Three.js, Lenis, Radix, Storybook and Front-End Checklist. GSAP uses its own [Standard No Charge license](https://gsap.com/community/standard-license/), not MIT. Vercel Agent Skills did not expose a root license in the inspected metadata/tree; treat its text as reference material unless the applicable skill's reuse terms are verified. No upstream source code is copied into this change. Recheck the selected version and license when adding an actual dependency.

## Current-site assessment

The existing design already has a clear $1,500 offer, genuine manual availability, real project recordings, a shorter page, accessible purchase acknowledgment, native waitlist dialog, onboarding and Calendly. Preserve those advantages.

The weak point is choreography: individual CSS layers move, but there is little authored movement connecting the browser, media and supporting-page diagram. Pointer updates are immediate rather than time-smoothed, and gallery changes abruptly swap artwork. The illustrations can demonstrate a staged design/build/refine/handover process rather than remain static decorations.

Implementation direction:

- Keep the approved layout, copy, actual project media, persistent purchase action and all customer-flow files.
- Introduce a timestamp-based frame controller that settles when idle; animate transforms with coherent easing instead of an always-running decorative loop.
- Add a keyboard-accessible, user-triggered browser-to-world demonstration. It is optional, reversible and does not block reading or checkout.
- Link camera drift, diagram progression and graphic accents to native scroll. Pause offscreen/hidden motion and respect both reduced-motion preferences and an explicit motion toggle.
- Give project selection a short visual transition while keeping only one video element, loaded only on Play.
- Preserve the short page and direct shopping path. Any improvement in conversion remains a hypothesis until measured on actual visitors.

## Performance and conversion evidence

[requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) follows browser repaint scheduling; time-based progression avoids running faster on high-refresh displays. A 60fps target provides about 16.7ms per frame, but device/browser performance must be measured. A short lab cadence sample is not a universal FPS guarantee or proof of compositor smoothness.

[web.dev's animation guidance](https://web.dev/articles/animations-guide) favors transform/opacity motion and deliberate layer promotion. Read geometry before writing styles; avoid continuous layout animation.

[Core Web Vitals](https://web.dev/articles/vitals) gives field targets of LCP ≤2.5s, INP ≤200ms and CLS ≤0.1 at the 75th percentile. They are targets, not results of this implementation. No field analytics, live payments or conversion experiment are implied by preview QA.

Suggested later measurement with owner-approved analytics: qualified visits → portfolio engagement → CTA/terms step → Stripe arrival → verified payment. Stripe/payment verification remains manual in this project. Track drop-offs by device and compare meaningful cohorts; do not equate a click with a purchase, invent lift or add new tracking without authorization.
