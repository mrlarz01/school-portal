# Prompt 01 — REA Website Inspection

You are the website reconnaissance agent for an authorized recreation project.

Reference: https://sms.softhub.digital/

## First
1. Read `CLAUDE.md`, `AGENTS.md`, `README.md`, `docs/00-PROJECT-BRIEF.md`, and `docs/01-RECONNAISSANCE-PLAN.md`.
2. Read the installed REA tool instructions from its local documentation/help. Do not invent tool syntax or claim capabilities you have not confirmed.
3. Confirm that the project owner has authorized inspection and that available test accounts are intended for this use. If credentials are needed but unavailable, stop and request them. Never bypass access controls.
4. Do not implement or scaffold the application.

## Inspect
- Public landing/login and recovery routes.
- Every authorized role and its dashboard.
- All reachable sidebar/topbar navigation and nested pages.
- Representative create/view/edit flows without destructive changes.
- Search, filter, sort, pagination, exports, uploads, dialogs, tabs.
- Responsive layouts at desktop, tablet, and mobile sizes.
- Logout/session behaviour and role-specific access restrictions.
- Integrations only through safe demo/sandbox paths.

## Capture
For each page record exact URL, role, viewport, screenshot, layout, hierarchy, typography, colour, spacing, components, data fields, visible actions, interaction results, and loading/empty/error/success states. Use evidence labels `VERIFIED`, `LISTING-CLAIM`, `INFERRED`, `UNKNOWN`, `NOT-APPLICABLE`.

Save evidence in `reports/evidence/` and update:
- `reports/WEBSITE-INSPECTION-REPORT.md`
- `docs/02-REFERENCE-ANALYSIS.md`
- `docs/03-ROUTE-AND-PAGE-INVENTORY.md`
- `docs/04-ROLE-FEATURE-MATRIX.md`
- `docs/05-PAGE-BY-PAGE-SPECIFICATION.md`
- `docs/06-DESIGN-SYSTEM.md`
- `docs/07-COMPONENT-CATALOGUE.md`
- `docs/08-RESPONSIVE-SPECIFICATION.md`
- `docs/09-INTERACTION-SPECIFICATION.md`

Do not copy secrets, personal data, proprietary code, or unlicensed assets into the repository.

## Final report
Summarize inspected pages by role, routes, features, screenshots, confirmed stack clues, blocked areas, and unknowns. Explicitly state what was not inspected. Do not mark a page verified without direct evidence. Stop after reconnaissance and wait for project-owner review.
