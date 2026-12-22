# Milestone 1 — Public Site and Sign-in

**Status: built and tested.** Approved 2026-12-22. The public pages follow the reference's design since 2026-12-22, at the owner's request (ADR-012).

## Why this first
It is the only part with VERIFIED evidence. It also builds what the portal depends on: tokens, form components, settings, sign-in, tests. Nothing here waits for SoftHub's accounts.

## In scope
Landing, About, Contact, Privacy, Terms, Admission (4 steps), Login, Forgot password, Reset password.

## Out of scope
Every `/app` page. A signed-in user sees a plain "Portal not available yet" page with a sign-out button. It is not a designed dashboard, because none has been seen.

## Ground rules
- Original name, logo, images, marketing copy and legal text. No reference assets. Placeholder school: **"Example School"**.
- Until SoftHub confirms permission in writing, treat layout as adjustable: a brand change must need only tokens and settings.
- Fix the reference's defects (doc 02 §4) instead of copying them.
- Emails go to the local log. No message leaves the machine.

## Tasks

| ID | Task | Depends on | Done when | Status | Evidence |
|---|---|---|---|---|---|
| M1-01 | Scaffold, linting, type checks, tests, CI, `.env.example` | Approval | A clean checkout installs and all checks pass in CI | PASS | [CI run](https://github.com/mrlarz01/school-portal/actions/runs/51052725642): clean checkout installs, all three jobs pass |
| M1-02 | Tokens, typography, theme from settings | M1-01 | Changing one setting re-themes every page; low-contrast colours are rejected | PASS | `ThemeTest`, `SchoolSettingsTest` |
| M1-03 | Base components: button, field, select, card, accordion, drawer, step indicator | M1-02 | Keyboard and error-state tests pass | PASS | `components.test.tsx` (10), `pages.spec.ts` (7), L-05 |
| M1-04 | Settings, branches, classes: tables, seed data, public allow-list | M1-01 | A test proves unlisted settings never reach a public response | PASS | `SchoolSettingsTest`, `BranchAndClassTest` |
| M1-05 | Shared frame: top bar, header, mobile menu, footer | M1-03, M1-04 | Works at all eight viewports; Escape closes the menu and focus returns (fixes D-08) | PASS | `pages.spec.ts`, `public.spec.ts`, L-06 |
| M1-06 | Landing | M1-05 | All sections render from settings; empty sections hide; missing media shows a fallback (fixes D-01, D-02) | PASS | `PublicPagesTest`, `public.spec.ts`, `components.test.tsx` (missing photo), L-06 |
| M1-07 | About, Contact | M1-05 | Enquiry form opens a pre-written WhatsApp or email message; each field has its own error | PASS | `lib.test.ts`, `public.spec.ts`, L-07 |
| M1-08 | Privacy, Terms, 404 | M1-05 | Fixed, stored revision date (fixes D-06); unknown paths return a real 404 | PASS | `PublicPagesTest`, `pages.spec.ts`, L-04, L-09. The legal text is a draft for a lawyer |
| M1-09 | Admission | M1-03, M1-04 | See rules below | PASS | `AdmissionTest`, `lib.test.ts`, `public.spec.ts`, L-08 |
| M1-10 | Login, forgot, reset, sign-out | M1-03 | See rules below | PASS | `LoginTest`, `PasswordResetTest`, `AccessTest`, `sign-in.spec.ts`, L-01 to L-04 |
| M1-11 | Metadata, sitemap, robots, server rendering for public pages | M1-06 – M1-08 | Page text is present in the HTML with JavaScript off | PASS | `public.spec.ts` (JavaScript off), `PublicPagesTest` |
| M1-12 | Visual and accessibility check | All | Eight-viewport comparison logged; no serious automated accessibility failures | PASS | `pages.spec.ts`: 11 pages, eight viewports, axe. Compared with the reference at 1440, 768 and 390 px: Q-26 in `reports/QA-REPORT.md` |

### Differences from the reference, on purpose
- Our own text, name, mark and photos. No hero video or sound button, and no "Powered by" line.
- A link to Google Maps replaces the embedded map, so visitors are not tracked by it.
- One font family on every page. The reference uses a second one on the recovery and legal pages.
- Muted text and the glow in dark areas are slightly darker, so that they can be read.
- Text in fields is 16 px, so phones do not zoom in. The admission form has one column on phones.
- Optional fields are marked, instead of an asterisk on the required ones.
- A rating is shown only if the school entered one.
- The student's email and phone are optional, because most applicants are young children. The guardian's are required.
- Identity numbers are optional and encrypted.

### Not included
Staff cannot read applications in the app yet. That screen belongs to the portal. Until then they are only in the `admission_applications` table.

### M1-09 rules
- Each step validates in the browser, and the whole submission validates again on the server.
- No errors before the user acts (fixes D-03). One column on phones (fixes D-05). Every input labelled (fixes D-07).
- Identity-number and phone formats are configurable by country. Input length matches the format shown (fixes D-04, D-09).
- A class must belong to the chosen branch, checked on the server.
- Saves one `pending` application. Submitting twice creates one record. Submissions are rate-limited.
- Creates no user account (ADR-007).

### M1-10 rules
- Wrong email and wrong password give the same message.
- Repeated failures are rate-limited. The session is renewed at sign-in and destroyed at sign-out.
- Forgot password gives the same answer whether or not the account exists.
- Signed-out visitors to `/app/*` are sent to login. This is tested on the server.

## Data for this milestone
`users` · `branches` · `classes` (belong to a branch) · `settings` · `admission_applications`. Portal tables are not designed here: their fields are UNKNOWN.

## Risks

| Risk | Handling |
|---|---|
| SoftHub refuses permission | Tokens, settings and original content keep the design replaceable. The code is ours either way |
| Portal reveals a different component style | Only base components are shared; the portal gets its own review |
| Proposed versions do not work together | M1-01 proves the set before anything is built on it |
