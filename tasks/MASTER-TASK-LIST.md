# Master Task List

All tasks begin as `NOT RUN`. Only evidence-backed completion may be marked `PASS`.

| ID | Task | Dependency | Status | Evidence |
|---|---|---|---|---|
| T-001 | Confirm authorized REA inspection access | — | BLOCKED | Site access approved; owner confirmed synthetic data and test-record creation; logins not yet available to a session |
| T-002 | Inspect public routes and login | T-001 | PASS | E-001 – E-024 |
| T-003 | Inspect every authorized role | T-002 | BLOCKED | Needs one account per role |
| T-004 | Complete route/page inventory | T-003 | BLOCKED | Public done; 79 portal routes listed, none opened (doc 03) |
| T-005 | Complete role-feature matrix | T-003 | BLOCKED | Menu gates inferred only (doc 04) |
| T-006 | Document design system/components | T-003 | BLOCKED | Public done (docs 06, 07); portal not seen |
| T-007 | Document responsive behaviour/interactions | T-003 | BLOCKED | Public done (docs 08, 09); portal not seen |
| T-008 | Review reconnaissance with owner | T-004–T-007 | NOT RUN | — |
| T-009 | Approve technology/architecture | T-008 | PASS | Owner approved 2026-12-22, before T-008, for Milestone 1 |
| T-010 | Approve implementation backlog | T-009 | BLOCKED | Milestone 1 approved 2026-12-22. Portal backlog waits for T-003 |
| T-011 | Scaffold approved application | T-010 | PASS | [CI run](https://github.com/mrlarz01/school-portal/actions/runs/51052725642) |
| T-012 | Implement authentication/authorization | T-011 | BLOCKED | Sign-in done (M1-10). Permissions and branches enforced for admissions (T-014a) and staff accounts (T-014b). Roles wait for T-003 |
| T-011a | Build the public site (Milestone 1) | T-011 | PASS | `tasks/MILESTONE-1-PUBLIC-SITE.md`, `reports/QA-REPORT.md` |
| T-013 | Implement shared application shell | T-012 | NOT RUN | — |
| T-014 | Implement role dashboards and modules | T-013 | NOT RUN | — |
| T-014a | Staff admissions screen, in our own design | Owner approval 2026-12-22 | PASS | ADR-013, Q-30 – Q-36 in `reports/QA-REPORT.md`. Live, but no staff account there yet |
| T-014b | Staff accounts screen, in our own design | Owner approval 2026-12-23 | PASS | ADR-014, Q-37 – Q-43 in `reports/QA-REPORT.md`. Live, but no staff account there yet |
| T-014c | Students screen, in our own design | Owner approval 2026-12-23 | PASS | ADR-015, Q-44 – Q-51 in `reports/QA-REPORT.md`. Live, but no staff account there yet |
| T-015 | Implement integrations in sandbox | T-014 | NOT RUN | — |
| T-016 | Run functional/security/responsive QA | T-014 | NOT RUN | — |
| T-017 | Visual comparison and refinements | T-014 | NOT RUN | Public site done in T-018c. The portal is not built |
| T-018a | Host a demo of the public site | T-011a | PASS | [Live demo](https://school-portal-six-gilt.vercel.app), Q-17 – Q-21 in `reports/QA-REPORT.md` |
| T-018b | Add example images to the demo | T-018a | PASS | [Live](https://school-portal-six-gilt.vercel.app), Q-23 – Q-25 in `reports/QA-REPORT.md` |
| T-018c | Match the reference's design on the public site | T-018b | PASS | [Live](https://school-portal-six-gilt.vercel.app), Q-26 – Q-29 in `reports/QA-REPORT.md` |
| T-018 | Deployment readiness and release approval | T-015–T-017 | NOT RUN | — |
