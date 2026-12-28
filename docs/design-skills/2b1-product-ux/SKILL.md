---
name: 2b1-product-ux
description: Design or improve app and website UX, user journeys, navigation, forms, accessible components and interaction states. Use for product interfaces and frontend UX reviews.
---

# 2B1 product UX

- Define the user's next meaningful action, entry point and successful outcome. Model the journey and its failure/recovery states before polishing screens.
- Follow the current platform, component library and design tokens. For an established codebase, preserve familiar navigation and interaction contracts unless the request changes them.
- Make controls semantic and operable by keyboard/touch; use explicit labels, visible focus, focus return and deliberate tab order. Dialogs need a named purpose, dismissal and focus containment. Tabs need selection state and appropriate keyboard navigation.
- Design default, hover, focus, selected, loading, empty, error, disabled and success states where they actually occur. Do not show success before the backend confirms it. For long forms, retain answers when moving between steps, validate relevant fields and show recovery guidance.
- Use hierarchy and progressive disclosure to reduce effort. Do not hide essential price, eligibility or irreversible consequences in decorative interactions.
- Adapt layout to content, touch input, long labels and narrow widths. Keep readable text and practical targets; never make hover the only route to information.
- Verify the user's real task in a browser. Include a narrow viewport, keyboard pass and at least one failure/recovery state. Reuse existing Storybook/component tests when available; introduce new infrastructure only when justified.

Source mapping: Radix informs accessible control composition; Storybook informs state-based review; Front-End Checklist informs launch/readability checks; Vercel's repository informs focused web/framework review. See `../2b1-design-router/references/repositories.md`. These are original workflow instructions, not upstream component code.
