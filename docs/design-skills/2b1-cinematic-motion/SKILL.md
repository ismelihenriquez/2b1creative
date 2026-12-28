---
name: 2b1-cinematic-motion
description: Build or review cinematic browser experiences, interactive storytelling, scroll-linked scenes, motion graphics and responsive animation. Use for web motion and frame-timing work, not rendered AI video production.
---

# 2B1 cinematic browser motion

1. Write the movement's story: starting state, transition, revealed meaning and useful next action. Use camera/depth, hierarchy, continuity and pacing to explain the product. Preserve the established visual composition unless a redesign is requested.
2. Choose the smallest suitable renderer. CSS transforms/Web Animations/RAF suit layered screens and vector diagrams; a complex authored timeline may justify GSAP or Anime.js; a real-time model/lighting scene may justify Three.js. React/Vue projects can use Motion where it fits. Verify versions and licenses. Do not install the full shortlist by default.
3. Use elapsed time or RAF timestamps, not increments tied to frame count. Coordinate related layers on one clock. Separate layout reads from writes, cache geometry when possible, settle when idle and pause offscreen/hidden work. Prefer transform/opacity over layout properties; promote layers only while they need it.
4. Use native scroll unless the brief explicitly chooses another model. Scroll-linked progress should be reversible and adapt after resize. Keep reading, anchors, focus, touch scrolling and purchase actions available throughout.
5. Provide a complete reduced-motion state and a clear pause/motion control for optional sustained effects. Respond when the preference changes. Stop timers/RAF and cancel Web Animations on teardown or pause; keep static content meaningful. A user-triggered demo should be short, replayable and nonblocking.
6. Load only selected/visible media. Reserve aspect ratios; stop and unload previous videos on selection changes. Preserve provided audio without adding music. Do not reconstruct copyrighted music.
7. Target smooth repaint-synchronized motion, often 60fps on a 60Hz display. Measure representative interaction cadence and explain the environment. Cadence is not GPU frame-presentation proof; do not promise a universal frame rate from a desktop sample. Use the saved `scripts/motion_audit.py` to summarize a captured debug sample when applicable.
8. Browser-test start/intermediate/end/reverse/pause states, narrow screens and a real keyboard path. Content must remain readable without animation. Report visual differences from the approved concept and concrete evidence.

Repository mapping: GSAP/Anime.js for sequencing, Motion for springs, Scrollama for narrative step activation, Three.js for camera/depth composition and Lenis for render/scroll coordination. See `../2b1-design-router/references/repositories.md` and [references/motion-budget.md](references/motion-budget.md).
