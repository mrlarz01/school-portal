# Development Report

The public site, admission, sign-in, a staff admissions screen and a staff accounts screen are built. The rest of the portal is not.

## Session log
| Date | Task | Changes | Tests actually run | Result | Next step |
|---|---|---|---|---|---|
| 2026-12-22 | T-001 – T-007 reconnaissance | Docs 01–09, 13–15, 18; inspection report; evidence index; 106 captures. No application code | No automated tests exist. 24 browser interactions recorded in doc 09 | Public site documented. Portal BLOCKED: no accounts | Owner supplies role accounts, then T-003 |
| 2026-12-22 | T-009, T-010 planning drafts | Docs 11, 17; Milestone 1 plan. No application code | None. Package versions checked against registries | Drafts ready, not approved | Owner approves the stack, then M1-01 |
| 2026-12-22 | M1-01 – M1-04, M1-10 | Laravel and React app, settings, branches, classes, theme, base components, sign-in, recovery, CI | 96 backend, 10 component, 10 browser. Style and type checks. [CI run](https://github.com/mrlarz01/school-portal/actions/runs/51052725642) | All pass | M1-05 once SoftHub confirms permission; T-003 once accounts exist |
| 2026-12-22 | M1-05 – M1-09, M1-11, M1-12 | Public pages, admission, server rendering, metadata | 157 backend, 26 component and logic, 33 browser. Style and type checks | All pass. Five defects found and fixed (Q-D4 – Q-D8) | T-003 once accounts exist |
| 2026-12-22 | T-018a demo hosting | Production image, database update at start, Vercel project and settings, ADR-011 | 167 backend tests, style and type checks, nine outside checks on the image. [PR 2 checks](https://github.com/mrlarz01/school-portal/pull/2/checks) | All pass. [Live](https://school-portal-six-gilt.vercel.app): nine outside checks and the admission form pass. One defect found there and fixed (Q-D10) | T-003 once accounts exist |
| 2026-12-22 | T-018b example images | Five AI-made images, a credit line, and a start-up step that adds missing example content | 170 backend, 27 component and logic, 37 browser. Style and type checks | All pass, locally and in [PR 4 checks](https://github.com/mrlarz01/school-portal/pull/4/checks). Live since 19:08 UTC | T-003 once accounts exist |
| 2026-12-22 | T-018c match the reference's design | Design tokens, every component, header, footer and all public pages; four more AI-made images; ADR-012 | 180 backend, 32 component and logic, 40 browser. Style and type checks. Compared side by side with the reference | All pass, locally and in [PR 5 checks](https://github.com/mrlarz01/school-portal/pull/5/checks). Three defects found and fixed (Q-D12 – Q-D14). Live since 19:45 UTC | T-003 once accounts exist |
| 2026-12-22 | T-014a staff admissions screen | Permissions and branches per account, list, application page, decisions with history, first account at start-up, six made-up applications, ADR-013 | 221 backend, 33 component and logic, 43 browser. Style and type checks | All pass locally. One defect found and fixed (Q-D15). Live since 2026-12-22 (Q-35); signing in there is NOT RUN (Q-36) | Owner sets the first staff account; T-003 once accounts exist |
| 2026-12-23 | T-014b staff accounts screen | List, adding someone, changing or removing access, one-time password link, history, portal menu, ADR-014 | 258 backend, 33 component and logic, 45 browser. Style and type checks. 16 removed protections all caught | All pass locally. Two defects found and fixed (Q-D16, Q-D17). Live since 2026-12-23 (Q-42); signing in there is NOT RUN (Q-43). The review was by the author only | Owner sets the first staff account |

### Notes — 2026-12-22
- **Recaptured evidence:** the first compressed screenshots shifted colours, so all viewport stills were taken again in full colour. Two contact shots failed to load styles and were retaken. The final set was checked by eye.
- **REA limit:** bundle analysis parsed no scripts. Portal routes come from direct text extraction and are labelled INFERRED.
- **README:** the original one-line README was replaced by the documentation pack's version.
