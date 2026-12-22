# 01 — REA Reconnaissance Plan

## Purpose
Use the installed REA tool in Claude Code to inspect the reference website systematically before implementation.

## Access rules
- Use only access explicitly authorized by the project owner.
- If demo accounts are supplied by the public product listing or project owner, verify they are intended for public testing before use. Do not place credentials in this repository.
- Do not bypass login, MFA, CAPTCHA, access restrictions, or role checks.
- Do not inspect or export real personal records. Use only synthetic/demo records.
- If access is unavailable, document the limitation and request authorized test access.

## Inspection matrix
For each role and each accessible page:
1. Record role and access method (never record secret values).
2. Record exact URL and route.
3. Capture screenshots at desktop 1440×900, tablet 768×1024, and mobile 390×844 where feasible.
4. Record page title, breadcrumbs, sidebar/topbar, cards, tables, filters, forms, modals, tabs, pagination, and footer.
5. Record typography, colours, spacing, border, radius, shadows, icons, image treatment, and grid.
6. Test visible controls and record action → result.
7. Record loading, empty, validation, error, success, and permission states where safely reproducible.
8. Record cross-role visibility and access restrictions.
9. Record browser console/network observations only where REA exposes them and doing so is authorized.
10. Save screenshots under `reports/evidence/<role>/<route-slug>/<viewport>/`.

## Roles to verify
- Super Admin: `INFERRED` (2026-12-22)
- Branch Admin: `INFERRED`
- Teacher: `LISTING-CLAIM`
- Parent: `INFERRED`
- Student: `INFERRED`
- Department-based staff: `INFERRED` (new)

None has been signed into. Basis: `04-ROLE-FEATURE-MATRIX.md`.

## Inspection sequence
A. Landing/login/forgot-password and any public pages.  
B. Each role dashboard.  
C. Every visible navigation item, submenu, tab, and detail page.  
D. Create/edit/view/delete workflows (do not permanently delete reference data).  
E. Search, filter, sort, pagination, export, print, upload, and download flows.  
F. Notifications, messaging, payment, and external integrations using safe demo paths only.  
G. Responsive navigation and representative pages at each viewport.  
H. Session expiry, logout, and role boundary checks.

## Deliverables
- `reports/WEBSITE-INSPECTION-REPORT.md`
- `docs/02-REFERENCE-ANALYSIS.md`
- `docs/03-ROUTE-AND-PAGE-INVENTORY.md`
- `docs/04-ROLE-FEATURE-MATRIX.md`
- `docs/05-PAGE-BY-PAGE-SPECIFICATION.md`
- `docs/06-DESIGN-SYSTEM.md`
- `docs/07-COMPONENT-CATALOGUE.md`
- `docs/08-RESPONSIVE-SPECIFICATION.md`
- `docs/09-INTERACTION-SPECIFICATION.md`
- Screenshots and evidence index

## Completion gate
Every reachable navigation item must be classified as inspected, inaccessible, broken, duplicate, or out of scope. Every important observation must carry an evidence label and screenshot or reproducible note. No implementation before this gate is reviewed.

## Progress — 2026-12-22

| Step | Status | Note |
|---|---|---|
| A. Public pages | PASS | Success states of login, reset and admission not run on purpose |
| B. Role dashboards | BLOCKED | No authorized accounts |
| C. Navigation items | BLOCKED | Public items inspected; 79 portal routes inaccessible |
| D. Create/edit workflows | BLOCKED | Same |
| E. Search, filter, export, upload | BLOCKED | Same |
| F. Notifications, payment, integrations | BLOCKED | Same |
| G. Responsive | PASS (public) / BLOCKED (portal) | Eight viewports for four key pages, three for the rest |
| H. Session and role boundaries | BLOCKED | Only the signed-out redirect was tested |

**The completion gate is not met.**

## Owner decisions for the portal inspection — 2026-12-22

| Question | Decision |
|---|---|
| Is the data behind the test accounts synthetic? | Yes, confirmed by the owner |
| May test records be created? | Yes |
| May one wrong-password attempt be made? | Not answered — do not do it |
| Is the mobile app in scope? | Not answered |

### Working rules
- Logins come from the `SMS_<ROLE>_LOGIN` and `SMS_<ROLE>_PASSWORD` environment variables (`SUPERADMIN`, `BRANCHADMIN`, `TEACHER`, `PARENT`, `STUDENT`). Never print, log, screenshot or save their values.
- Start every created record's name with `ZZ-TEST` and list it in the inspection report.
- Create only. Do not edit or delete records we did not create, and do not change settings, roles, permissions or themes.
- Do not trigger SMS, WhatsApp, email, voice calls or payments. If saving a record might send something, stop before saving and mark it NOT RUN.
- If anything looks like a real person's data, stop, do not capture it, and tell the owner.
- Save portal captures under `reports/evidence/private/` while the repository is public.
