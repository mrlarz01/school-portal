# 18 — Acceptance Criteria

## Reconnaissance gate
- [x] REA tool usage and capabilities documented. (Inspection report §3)
- [x] All authorized roles inspected or explicitly marked blocked. (All portal roles BLOCKED)
- [x] All reachable navigation items classified. (Public inspected; portal inaccessible)
- [ ] Route/page inventory complete.
- [ ] Page specifications and screenshot evidence complete.
- [ ] Design tokens and reusable components documented.
- [ ] Responsive behaviour documented.
- [ ] Important interactions and role boundaries documented.
- [ ] Unknowns and assumptions reviewed with project owner.

**Gate status 2026-12-22: NOT MET.** Unticked items are done for public pages only.

## Implementation gate
**2026-12-22:** the owner approved building the foundation and sign-in before the reconnaissance gate is met. Everything else still waits.
**Later that day** the owner approved one portal screen in our own design: staff admissions (ADR-013).
**2026-12-23:** the owner approved a second one: staff accounts (ADR-014).

**2026-12-23:** the owner approved a third one: students (ADR-015).

- [x] Approved stack and architecture recorded. (Docs 11, 17)
- [ ] Every P0/P1 requirement has acceptance tests.
- [ ] Role permissions enforced server-side.
- [ ] Branch isolation verified on UI and API.
- [ ] Critical journeys pass for each implemented role.
- [ ] Loading, empty, error, success, and forbidden states implemented.
- [ ] No secrets or real personal data in repository.
- [ ] No real outbound messages or charges in test mode.

## Visual fidelity gate
- [ ] Same viewport dimensions used for reference and recreation.
- [ ] Shell, navigation, spacing, typography, colour, and component dimensions compared.
- [ ] Every in-scope page has reference and local screenshots.
- [ ] Responsive screenshots compared.
- [ ] Visual differences logged, prioritized, and resolved or accepted.

## Release gate
- [ ] Lint, typecheck, unit, integration, and E2E tests pass.
- [ ] Security review has no unresolved critical/high findings.
- [ ] Backup/restore and environment configuration documented.
- [ ] Production secrets configured outside source control.
- [ ] Deployment and rollback steps tested.
- [ ] Final QA report approved.

## Status rule
`PASS` requires executed evidence. A planned test or written assertion is not a pass.
