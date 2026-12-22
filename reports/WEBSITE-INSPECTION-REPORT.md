# Website Inspection Report

**Status: BLOCKED — public site inspected; authenticated portal not inspected.**

## 1. Summary

| Area | Result |
|---|---|
| Public site | 9 pages opened and captured, plus unknown-route behaviour |
| Authenticated portal | 0 of 79 candidate routes opened |
| Roles signed into | 0 |
| Reference defects logged | 11 |
| Records created or messages sent on the reference | 0 |

The public site is documented well enough to specify. The portal, which is the actual product, is not. We have its route names and menu rules. We have no layouts, fields, tables, workflows or permissions. **Building it now would mean inventing it.**

## 2. Access and authorization

- **Inspector:** Claude Code, on the project owner's instruction
- **Date:** 2026-12-22
- **Roles used:** none (signed out)
- **Credentials:** none supplied, none shown on the login page, no public listing found
- **Network:** the owner approved access to `sms.softhub.digital` from the inspection environment
- **Safety:** all write requests were blocked in the browser. Form input was synthetic

## 3. Tools and their limits

| Tool | Used for | Result |
|---|---|---|
| REA 6.8.0 `list_browser_targets`, `inspect_web_page` | Page structure, storage, scripts, network | Worked. 632 accessibility nodes on the landing page; no browser storage while signed out |
| REA `capture_web_screenshot` | Reviewed as a capture method | Playwright used instead, for repeatable viewports and states |
| REA `analyze_web_bundle` | Static route recovery | Completed, but parsed 0 of 1 scripts and returned 0 routes. **This says nothing about the site** |
| Playwright + Chromium | Screenshots, computed styles, interactions | Worked. Used because REA does not evaluate page styles or drive these states directly |
| Text extraction from the public bundle | Router and menu configuration | Worked. Source of every INFERRED portal route |

## 4. Findings by role

| Role | Status | What is known |
|---|---|---|
| Public visitor | PASS | Fully documented in docs 03, 05–09 |
| Super Admin | BLOCKED | Exists as a flag in the menu code; sees all staff menus |
| Branch Admin | BLOCKED | User type exists; menu depends on account permissions |
| Teacher | BLOCKED | No dedicated user type found; probably permission-driven |
| Parent | BLOCKED | Own menu: Students, Attendance, Results, Fees, Leave, Diary, Events |
| Student | BLOCKED | Own menu: My Records, Attendance, Results, Fees, Leave, Diary, Events |
| Department-based staff | BLOCKED | Not in the brief; menu driven by department modules |

## 5. Route inventory

- 9 public pages: PASS
- 77 declared portal routes + 2 menu entries without a route = 79: BLOCKED
- Signed-out access to `/app/*` redirects to `/login` (5 paths tested)

Full list: `docs/03-ROUTE-AND-PAGE-INVENTORY.md`.

## 6. Visual system

- Deep green theme (`#00420d`) set by school settings, not hard-coded
- Plus Jakarta Sans on public pages; Inter on recovery and legal pages
- Pill buttons, large-radius white cards, soft wide shadows, green gradient bands
- Responsive from 360 to 1920 px with no horizontal overflow

Details: docs 06, 07, 08.

## 7. Interactions
Recorded in `docs/09-INTERACTION-SPECIFICATION.md`. Four actions were deliberately not run because they could create a record, send a message, or count as a login attempt.

## 8. Findings that change the plan

1. **The site is tenant-configurable.** Theme, landing content and menus come from settings. The recreation needs theming and content settings from the start.
2. **Permissions are data-driven.** About 30 `module.action` keys gate the menus. Access control has to be a permission system, not five hard-coded roles.
3. **The scope is larger than the brief.** The bundle also declares voice calls, WhatsApp inbox and templates, visitors, certificates, inventory, library, accounts, departments and themes.
4. **The reference has defects.** Eleven are logged in doc 02. The default is not to reproduce them.
5. **The logo belongs to someone else.** It carries a personal name. Do not reuse it.

## 9. Blocked areas and unknowns

| Unknown | What unblocks it |
|---|---|
| Every portal page, form, table, chart and workflow | One authorized account per role |
| Real permissions and branch isolation | Same, ideally with two branches |
| Login failure, lockout, session expiry | Approval to submit a wrong login |
| Admission success and reset email | Approval, or a demo tenant that can be reset |
| Server technology version | Owner information; will not be probed |
| Mobile app | Owner decision on scope |
| Brand and logo rights | Written confirmation from the owner |

## 10. Recommendation
Do not start implementation. Supply accounts, complete the role inspection, then review against `docs/18-ACCEPTANCE-CRITERIA.md`.

## 11. Evidence
`reports/EVIDENCE-INDEX.md` — 70 viewport stills and 36 full-page captures.
