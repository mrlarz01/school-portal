# 02 — Reference Website Analysis

## Reference
https://sms.softhub.digital/ — inspected 2026-12-22, signed out.

## 1. Evidence register

| Item | Status | Evidence |
|---|---|---|
| Product is a school-management portal | VERIFIED | Landing, About, login and admission pages (E-001, E-005, E-018) |
| Portal login route exists at `/login` | VERIFIED | E-005 |
| Demo accounts are published | UNKNOWN | None on the login page. Web search did not find the product listing |
| Super Admin role | INFERRED | Flag checked by the public bundle's menu code (E-030) |
| Branch Admin, Parent, Student roles | INFERRED | User types in the same menu code (E-030) |
| Teacher role | LISTING-CLAIM | Marketing copy only ("Teacher Panel" on `/about`). No dedicated user type in the menu code |
| Department-based staff | INFERRED | Menu can be driven by department modules (E-030). New finding |
| Multi-branch operation | INFERRED | Public branches API, a branch selector in the admission form, a Branches menu item. Only one branch exists ("Main Campus"). Data isolation UNKNOWN |
| React 19 web SPA | VERIFIED | React 19.2.3 string in the bundle; one HTML shell serves every path |
| Laravel 12 REST API | INFERRED (Laravel) / UNKNOWN (version) | `/apis/public/api/v1` layout and response envelope fit Laravel. No version evidence |
| React Native / Expo app | UNKNOWN | About page mentions "a beautiful mobile app for parents". No store link or evidence |

## 2. Technical observations — VERIFIED

| Area | Observation |
|---|---|
| Delivery | Vite-style SPA on Hostinger. One JS file (4.05 MB, 1.51 MB transferred) and one CSS file (589 KB, 83 KB transferred). No route-level code splitting |
| Libraries present in bundle | React Router, Redux, MUI, Bootstrap 5.3-style CSS variables, Recharts, SheetJS 0.18.5, Axios, Day.js, Stripe. Presence is not proof of use |
| Caching | HTML sent with no-cache headers. No source maps published |
| Static title | "RCC Portal"; replaced at runtime by the configured school name on most pages |
| Unknown files | `/robots.txt` and `/sitemap.xml` return the HTML shell, so neither exists |

## 3. The public site is CMS-driven — VERIFIED (field names) / INFERRED (editing UI)

One settings request supplies the landing template, hero type and images, news, FAQs, testimonials, gallery, statistics, navigation links, footer links, theme colours, and sidebar and navbar colours. So the green theme is **tenant configuration**, not a fixed brand. The CSS default underneath is a different purple (`#9b1b8e`).

**Implication:** the recreation needs a theming layer and content settings. A hard-coded green landing page would be the wrong model.

## 4. Defects on the reference — VERIFIED

Log these. Do not reproduce them.

| ID | Defect | Where |
|---|---|---|
| D-01 | Six content files return 404: hero poster, hero video, three news images, FAQ image. Users see empty boxes | `/`; broken images also on `/about` and `/contact` |
| D-02 | "Read more" on news cards does nothing | `/` |
| D-03 | Step 4 of admission opens with three red errors before the user has typed anything | `/register` |
| D-04 | The CNIC placeholder shows a 15-character format (`XXXXX-XXXXXXX-X`) but the field stops at 13 | `/register` steps 2 and 3 |
| D-05 | Admission fields stay in two columns on phones, clipping placeholders and the Gender select | `/register` at 360–430 px |
| D-06 | "Last updated" on both legal pages is always today's date, generated on each visit | `/privacy-policy`, `/terms-and-conditions` |
| D-07 | Admission inputs have no programmatic label (5 of 5 on step 1) | `/register` |
| D-08 | Escape does not close the mobile menu, and focus stays on the button behind it | Mobile header |
| D-09 | A two-digit phone number is accepted in step 1 | `/register` |
| D-10 | The reset page keeps the static "RCC Portal" title; legal pages keep the landing title | `/reset-password`, legal pages |
| D-11 | Class lists disagree: chips and footer show 7, the admission form 13, the FAQ says "Playgroup to Intermediate" | `/`, `/register` |

## 5. Security observation
The public settings and branch endpoints return more integration configuration than the public pages need. No values were recorded. Field-level detail is deliberately left out because this repository is public; the owner has it separately. Our rule is in `13-SECURITY-PRIVACY.md`.

## 6. Analysis template
For every page document: page ID, name, route, role(s), evidence label, screenshot references, purpose, layout regions, navigation context, content hierarchy, components, data shown, actions, validation, loading/empty/error states, responsive changes, accessibility notes, open questions. Completed specifications are in `05-PAGE-BY-PAGE-SPECIFICATION.md`.
