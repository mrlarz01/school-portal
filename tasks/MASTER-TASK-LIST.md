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
| T-009 | Approve technology/architecture | T-008 | NOT RUN | Proposal ready: docs 11, 17. Waiting for owner |
| T-010 | Approve implementation backlog | T-009 | NOT RUN | Milestone 1 ready: `MILESTONE-1-PUBLIC-SITE.md`. Portal backlog waits for T-003 |
| T-011 | Scaffold approved application | T-010 | NOT RUN | — |
| T-012 | Implement authentication/authorization | T-011 | NOT RUN | — |
| T-013 | Implement shared application shell | T-012 | NOT RUN | — |
| T-014 | Implement role dashboards and modules | T-013 | NOT RUN | — |
| T-015 | Implement integrations in sandbox | T-014 | NOT RUN | — |
| T-016 | Run functional/security/responsive QA | T-014 | NOT RUN | — |
| T-017 | Visual comparison and refinements | T-014 | NOT RUN | — |
| T-018 | Deployment readiness and release approval | T-015–T-017 | NOT RUN | — |
