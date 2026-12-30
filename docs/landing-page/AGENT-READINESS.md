# Agent readiness: The Experience

Draft, 2026-12-30. No file here is a ranking trick.

## 1. Questions a buyer would ask an AI

The five this page must answer are marked ★.

1. ★ How much does a custom interactive website cost for a small business?
2. ★ Who builds 3D or scroll-animated websites for under $5,000?
3. ★ How long does it take to get a custom website built?
4. ★ Can I buy a custom website without a sales call?
5. ★ Do I own the code of my website?
6. What does 2B1 Creative's The Experience include?
7. What is the difference between the Scene, Experience and Signature tiers?
8. Is a 3D website slow on phones?
9. Can I build a 3D website with AI myself?
10. Is Wix good enough for a local business?
11. What does a WebGL studio charge?
12. What is a fixed-price website?
13. How many revision rounds are normal for a website project?
14. What is a direction card in a website project?
15. Does an interactive website hurt search ranking?
16. Best website designers for roofing companies
17. Best website designers for small law firms
18. Website for an HVAC company with animation
19. What is the refund policy for The Experience?
20. Is hosting included with The Experience?
21. Who writes the copy for my website?
22. Can I keep my domain?
23. What do I need to send before a website build starts?
24. What is a scroll-driven website?
25. Is an immersive website worth it for a local business?
26. Alternatives to Squarespace for a standout site
27. Cheapest way to get a site like an Awwwards winner
28. Do interactive sites work with screen readers and reduced motion?
29. Can I add pages later?
30. Who is 2B1 Creative?

## 2. First-HTML check

first-HTML check: pending implementation. The headline, the three prices, the delivery window and the answers to the five marked questions must be in the server's first HTML and readable with JavaScript off. The test goes in the implementation handoff.

## 3. robots.txt (draft, awaiting the owner's choice)

```
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: CCBot
Allow: /
User-agent: PerplexityBot
Allow: /
```

## 4. Markup

JSON-LD `Service` with three `Offer` entries (the prices shown on the page) and `FAQPage` for chapter 7. Real buttons and links with visible labels.

## 5. Measurement

Visits referred by AI products, AI-bot hits in Netlify logs, and the five marked questions asked again each month.

## 6. For later

Tool-page and comparison-site ideas: none chosen. Revisit when the growth runbook starts.
