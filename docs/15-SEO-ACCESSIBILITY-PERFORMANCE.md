# 15 — SEO, Accessibility, and Performance

## SEO
Inspect whether the authenticated portal is intentionally indexable. Keep private dashboard routes out of search indexing. If public pages exist, document title, description, canonical, metadata, sitemap, and structured data needs.

## Accessibility
- Semantic landmarks and heading hierarchy.
- Keyboard navigation and visible focus.
- Labels and accessible names for controls.
- Contrast and non-colour status cues.
- Dialog focus management and escape behaviour.
- Accessible tables, validation messages, and chart summaries.
- Reduced-motion support.
- Screen-reader testing on critical workflows.

## Performance
- Establish baseline load and interaction measurements.
- Optimize route-level bundles and large tables.
- Use pagination/server filtering for large datasets.
- Lazy-load noncritical modules and media.
- Avoid unnecessary requests and layout shifts.
- Test on constrained mobile networks and modest devices.
- Record measurable targets after baseline inspection; do not invent a reference score.

## Reference baseline — 2026-12-22 (VERIFIED, public pages)

One run from a cloud server, landing page, desktop, no throttling. Use it for scale, not as a target.

| Measure | Value |
|---|---|
| Requests | 16 |
| JavaScript | 1.51 MB transferred, 4.05 MB unpacked, one file |
| CSS | 83 KB transferred, 589 KB unpacked |
| Time to first byte | 0.5 s |
| Largest contentful paint | 2.6 s |
| Layout shift | 0.001 |

| SEO and accessibility | Observation |
|---|---|
| Rendering | Client-side only |
| Meta description | Landing only |
| Canonical, Open Graph, structured data | None |
| robots.txt, sitemap | None |
| `lang`, image alt attributes | Present |
| `<main>` landmark, skip link | No `<main>` on any page checked; no skip link among the first tab stops |
| Form labels | Missing on admission; present on login and contact |
| Headings | Login and admission each have two H1s |
| Keyboard | Visible focus outline; Escape does not close the mobile menu |

**For our build:** split code by route, add per-page metadata, keep `/app/*` out of search indexing, and set numeric targets when the stack is approved.
