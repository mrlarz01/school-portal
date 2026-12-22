# Milestone 1 — Public Site and Sign-in

**Status: NOT RUN.** Starts when ADR-001 to ADR-007 are approved.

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

| ID | Task | Depends on | Done when | Status |
|---|---|---|---|---|
| M1-01 | Scaffold, linting, type checks, tests, CI, `.env.example` | Approval | A clean checkout installs and all checks pass in CI | NOT RUN |
| M1-02 | Tokens, typography, theme from settings | M1-01 | Changing one setting re-themes every page; low-contrast colours are rejected | NOT RUN |
| M1-03 | Base components: button, field, select, card, accordion, drawer, step indicator | M1-02 | Keyboard and error-state tests pass | NOT RUN |
| M1-04 | Settings, branches, classes: tables, seed data, public allow-list | M1-01 | A test proves unlisted settings never reach a public response | NOT RUN |
| M1-05 | Shared frame: top bar, header, mobile menu, footer | M1-03, M1-04 | Works at all eight viewports; Escape closes the menu and focus returns (fixes D-08) | NOT RUN |
| M1-06 | Landing | M1-05 | All sections render from settings; empty sections hide; missing media shows a fallback (fixes D-01, D-02) | NOT RUN |
| M1-07 | About, Contact | M1-05 | Enquiry form opens a pre-written WhatsApp or email message; each field has its own error | NOT RUN |
| M1-08 | Privacy, Terms, 404 | M1-05 | Fixed, stored revision date (fixes D-06); unknown paths return a real 404 | NOT RUN |
| M1-09 | Admission | M1-03, M1-04 | See rules below | NOT RUN |
| M1-10 | Login, forgot, reset, sign-out | M1-03 | See rules below | NOT RUN |
| M1-11 | Metadata, sitemap, robots, server rendering for public pages | M1-06 – M1-08 | Page text is present in the HTML with JavaScript off | NOT RUN |
| M1-12 | Visual and accessibility check | All | Eight-viewport comparison logged; no serious automated accessibility failures | NOT RUN |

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
