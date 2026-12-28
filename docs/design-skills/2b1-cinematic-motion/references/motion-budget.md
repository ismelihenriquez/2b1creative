# Motion budgets and proof

- At 60Hz, 16.7ms is the whole frame budget, shared by application work, layout, paint and compositing. A library alone cannot guarantee that budget.
- A timestamp-driven tween should take the same duration on 30/60/120Hz schedules. Test the boundary and final values with synthetic timestamps; browser-test actual rendering separately.
- Prefer transform/opacity changes. Read geometry as a group, then write styles. Avoid repeated synchronous bounds reads in each animated node's loop.
- Idle: no animation frame should be scheduled after a finite tween settles. Offscreen/hidden and reduced-motion states should stop nonessential work. Cancel pending animation frames and clear transient layer hints.
- Optional debug sampling should be in memory only and opt-in, such as `?motion-debug=1`. Capture RAF intervals during an interaction; summarize count, average cadence, p95 interval and long-frame proportion. A remote/occluded automation browser can throttle callbacks, so label results and avoid claiming physical-device smoothness.
- Rendering targets: test one ordinary desktop and a phone-sized layout; physical low-end device and real-user data are separate validation, not implied by a viewport resize.
- Performance field targets: LCP ≤2.5s, INP ≤200ms and CLS ≤0.1 at p75. Do not label them achieved without actual measurement.

Primary references: [RAF](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [animation rendering](https://web.dev/articles/animations-guide), [Core Web Vitals](https://web.dev/articles/vitals).
