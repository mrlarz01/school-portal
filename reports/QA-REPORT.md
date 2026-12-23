# QA Report

Covers Milestone 1 (public site, admission and sign-in) and the staff screens for admissions and accounts. Dates: 2026-12-22 and 2026-12-23.

## Environment
PHP 8.3, PostgreSQL 16, Node 22, Chromium. Synthetic data only. [CI run](https://github.com/mrlarz01/school-portal/actions/runs/51052725642).

## Test results
| Test ID | Role | Route/journey | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|---|
| Q-01 | Public | Sign in by email or phone, sign out | Lands on `/app`; session renewed, then destroyed | As expected | PASS | `LoginTest`, `sign-in.spec.ts` |
| Q-02 | Public | Wrong password, unknown account | Same message, account not revealed | As expected | PASS | `LoginTest` |
| Q-03 | Public | Forgot and reset password | Same answer for every email; bad links refused | As expected | PASS | `PasswordResetTest`, `sign-in.spec.ts` |
| Q-04 | Public | `/app` and any path below it | Sent to login | As expected | PASS | `AccessTest` |
| Q-05 | Public | Guessing passwords or links | Limited with 429 | As expected | PASS | `LoginTest`, `PasswordResetTest` |
| Q-06 | Public | 30 people sign in from one address | Nobody locked out | Failed first; fixed | PASS | `LoginTest` |
| Q-07 | Public | Settings in page data | Allow-listed fields only | As expected | PASS | `SchoolSettingsTest` |
| Q-08 | Public | Eleven pages at eight viewports | No sideways scroll, no axe failures, no console errors | As expected | PASS | `pages.spec.ts` |
| Q-09 | Public | Drawer, accordion, form by keyboard | Fully operable; focus returns | As expected | PASS | `pages.spec.ts`, `sign-in.spec.ts` |
| Q-11 | Public | Admission, complete | One `pending` application, a reference, no user account | As expected | PASS | `AdmissionTest`, `public.spec.ts` |
| Q-12 | Public | Admission, bad values and a class from another branch | Refused by the server, and the class also by the database | As expected | PASS | `AdmissionTest` |
| Q-13 | Public | Admission sent twice, or more than 10 times a minute | One record; then a message on the form | As expected | PASS | `AdmissionTest` |
| Q-14 | Public | Contact form | Field errors, then a prepared message. Nothing is sent | As expected | PASS | `public.spec.ts`, `lib.test.ts` |
| Q-15 | Public | Public pages with JavaScript off | Full text, title, description and address in the HTML | As expected | PASS | `public.spec.ts` |
| Q-16 | Public | Public pages with no content, or broken content, in settings | Pages open; broken entries are dropped | As expected | PASS | `PublicPagesTest` |
| Q-17 | Public | Production image on a read-only disk, checked from outside | Nine checks pass | Pages failed first; fixed | PASS | `image` job, [PR 2 checks](https://github.com/mrlarz01/school-portal/pull/2/checks) |
| Q-18 | — | Two copies start together on an empty database | One migrates, both start | As expected | PASS | Local rehearsal without Docker |
| Q-19 | — | Tests with a hosted database address set | Tests never use it | As expected | PASS | `HostingTest` |
| Q-20 | Public | [Live demo](https://school-portal-six-gilt.vercel.app), checked from outside | Nine checks pass | As expected | PASS | `docker/smoke.sh`, 2026-12-22 |
| Q-21 | Public | Admission on the live demo, with plain requests | Refused without the security token or with another branch's class; a good one is saved | As expected | PASS | One `ZZ-TEST` application, `ADM-VKO7OF45` |
| Q-22 | Public | Every live page in a browser, desktop and phone | No errors | The landing page opened. Vercel's bot check then stopped the automated browser | BLOCKED | The same code passes `npm run e2e` in CI. Needs a person to look |
| Q-23 | Public | Example images on `/` and `/about`, eight screen widths | Images load, have a description and name their maker; no sideways scroll | As expected | PASS | `public.spec.ts`, `pages.spec.ts`, `PublicPagesTest`; screenshots at 1440 and 390 px checked by eye |
| Q-24 | — | Start-up on an example site filled before the images existed | Only what is missing is added; a real school is left alone | As expected | PASS | `HostingTest`; rehearsed on a local database in the live site's state |
| Q-25 | Public | Example images on the [live demo](https://school-portal-six-gilt.vercel.app), with plain requests | Nine outside checks pass; both pages name their images and the maker; all five files arrive intact; the database gains two settings and loses nothing | As expected | PASS | `docker/smoke.sh`, page HTML, byte comparison and a read-only query, 2026-12-22. Not seen in a browser there (Q-22) |
| Q-26 | Public | Landing, About, Contact, Admission, sign-in, forgot password and privacy beside the reference at 1440 px, and the landing page also at 768 and 390 px | Same sections, order, shapes and sizes | As expected. Measured at 1440 px, equal to doc 06: hero title 47.5, page title 37.4, section title 34.6, top bar 48, header 68, fields 52, page margin 58 px, radii 12, 24 and 999, colour `#00420d`. Accepted differences are in `tasks/MILESTONE-1-PUBLIC-SITE.md` | PASS | `reports/evidence/public/`, `reports/evidence/local/` |
| Q-27 | Public | The rebuilt interface: eleven pages at eight widths, menu, scrolled header, quotes, questions, all forms | No sideways scroll, no axe failures, no console errors; everything still works | Three defects first; fixed (Q-D12 – Q-D14) | PASS | 40 browser, 32 component and logic, 180 backend tests |
| Q-28 | — | Start-up on an example site saved before entries had images and ratings | Unchanged entries gain them; changed entries stay as they are | As expected | PASS | `HostingTest` |
| Q-29 | Public | The new design on the [live demo](https://school-portal-six-gilt.vercel.app), with plain requests | Nine outside checks pass; six pages open in the green theme; all nine example images arrive intact; the database gains seven settings and loses nothing | As expected. Not seen in a browser there, see Q-22 | PASS | `docker/smoke.sh`, 2026-12-22 |
| Q-30 | Staff | A family applies; staff open it, accept, go back to pending, decline, sign out | Status, history with name and time; no message and no account; Back shows nothing after sign-out | As expected | PASS | `portal.spec.ts`, `AdmissionsTest` |
| Q-31 | Staff | Applications without sign-in, without permission, read-only, from another branch, and after access is removed | Login, 403, no decision, 404, 403 | As expected | PASS | `AdmissionsTest` |
| Q-32 | Staff | Two people decide at once; one person presses twice | The second person is told, nothing overwritten; one record | As expected | PASS | `portal.spec.ts`, `AdmissionsTest` |
| Q-33 | Staff | List and application at eight widths, by keyboard | No sideways scroll, no axe failures, no console errors; focus moves to the answer | Blank contact fields first (Q-D15); fixed | PASS | `portal.spec.ts`, `reports/evidence/local/` |
| Q-34 | — | First staff account at start-up: set, set wrongly, set twice, site with accounts | Made once; a mistake never stops the site or shows the values | As expected | PASS | `StaffAccessTest` |
| Q-35 | Public | The staff screen on the [live demo](https://school-portal-six-gilt.vercel.app), signed out, with plain requests | Nine outside checks pass; staff pages lead to sign-in and show no data; a decision without the security token is refused; the database gains its tables and six made-up applications and loses nothing | As expected | PASS | `docker/smoke.sh`, plain requests and a read-only query, 2026-12-22 |
| Q-36 | Staff | Signing in and deciding on the live demo | Same as Q-30 | — | NOT RUN | The live site has no accounts yet. The owner sets the first one |
| Q-37 | Manager | Add a colleague, copy the link; the colleague sets a password and signs in; remove all access | Link shown once and works once; the colleague gets only what was ticked, then nothing on the next click; history names the manager; no message sent | As expected | PASS | `staff-accounts.spec.ts`, `StaffTest` |
| Q-38 | Manager | Hand out more than they have; change or make a link for someone with more access, from another branch, or themselves | An error, 403, 404, 403. Nothing changes | As expected | PASS | `StaffTest` |
| Q-39 | Manager | Save from an older copy of the page; lose their own access while saving | Refused, nothing overwritten | Not refused at first (Q-D16); fixed | PASS | `staff-accounts.spec.ts`, `StaffTest` |
| Q-40 | Manager | List, new person, person, and own page at eight widths | No sideways scroll, no axe failures, no console errors | Q-D17 found; fixed | PASS | `staff-accounts.spec.ts`, `reports/evidence/local/` |
| Q-41 | Staff | Staff accounts without sign-in or without the permission | Login, 403. Nothing changes | As expected | PASS | `StaffTest` |
| Q-42 | Public | The staff accounts screen on the [live demo](https://school-portal-six-gilt.vercel.app), signed out, with plain requests | Nine outside checks pass; staff pages lead to sign-in and show no data; changes without the security token are refused; the database gains one table and loses nothing | As expected | PASS | `docker/smoke.sh`, plain requests and a read-only query, 2026-12-23 |
| Q-43 | Manager | Signing in and adding a colleague on the live demo | Same as Q-37 | — | NOT RUN | The live site has no accounts yet. The owner sets the first one |
| Q-44 | Staff | A family applies; staff accept, then create the student record by keyboard, and find the student by branch and class | Everything the family sent is on the record; it names who made it; no message, no account; Back shows nothing after sign-out | As expected | PASS | `students.spec.ts`, `StudentsTest` |
| Q-45 | Staff | Create a record twice, from an application that is not accepted, or with other details sent along | One record; an error; the extra details are ignored | As expected | PASS | `StudentsTest` |
| Q-46 | Staff | Decline from an older copy of the page after the record was made | Refused, with the reason and a link to the record | As expected | PASS | `students.spec.ts`, `StudentsTest` |
| Q-47 | Staff | Students without sign-in, without permission, from another branch; creating with only part of the access | Login, 403, 404, 403. Nothing is created | As expected | PASS | `StudentsTest` |
| Q-48 | Staff | List, student, and accepted application at eight widths | No sideways scroll, no axe failures, no console errors | As expected | PASS | `students.spec.ts`, `reports/evidence/local/` |
| Q-49 | — | Accounts from before this screen | Only those that could do everything get the new permissions | As expected | PASS | `StudentsTest` |
| Q-50 | Public | The students screen on the [live demo](https://school-portal-six-gilt.vercel.app), signed out, with plain requests | Nine outside checks pass; student pages lead to sign-in and show no data; creating a record without the security token is refused; the database gains one table and loses nothing | As expected | PASS | `docker/smoke.sh`, plain requests and a read-only query, 2026-12-23 |
| Q-51 | Staff | Signing in and creating a student record on the live demo | Same as Q-44 | — | NOT RUN | The live site has no accounts yet. The owner sets the first one |
| Q-10 | Branch roles | The reference's own branch isolation and permissions | — | — | BLOCKED | No portal accounts |

**Do the tests catch mistakes?** 25 protections were removed one at a time (14 for sign-in, 11 for the public site). A test failed each time. The same was done with ten protections of the admissions screen, 16 of the staff accounts screen and 16 of the students screen.

## Defects
| ID | Found by | Defect | Status |
|---|---|---|---|
| Q-D1 | PostgreSQL tests | Sign-in ran a query on a column that does not exist. SQLite had hidden it | Fixed |
| Q-D2 | Self-review | The 21st person to sign in from one school address was locked out | Fixed |
| Q-D3 | Screenshot review | Select arrow touched the field's edge | Fixed |
| Q-D4 | Self-review | After sending, Back and a second application for a brother or sister was silently lost | Fixed |
| Q-D5 | Self-review | A form sent before the page had loaded would put its answers in the address bar | Fixed |
| Q-D6 | Self-review | The page renderer accepted connections from any network | Fixed |
| Q-D7 | Browser tests | A phone number without an area code was accepted | Fixed |
| Q-D8 | Screenshot review | On phones the fixed header covered the heading of the next step | Fixed |
| Q-D9 | `image` job | On a read-only disk every page failed, because templates could not be saved | Fixed |
| Q-D10 | Live log | The web server logged every visited address, which would include password-reset tokens. None existed: the demo has no accounts and sends no email | Fixed |
| Q-D11 | Admission and contact forms | Answers typed before the page's script had loaded were erased without a word. Found when a browser test failed in CI | Fixed: fields stay locked until then. New test for both forms |
| Q-D12 | Browser tests | Screen readers could not read the contact details as a list of names and values | Fixed |
| Q-D13 | Screenshot review | The line between admission steps crossed the numbered circles | Fixed |
| Q-D14 | Screenshot review | Closed questions stretched to fill the height of the photo beside them | Fixed |
| Q-D15 | Screenshot review | On an application, a missing phone number or email showed as blank instead of "Not given" | Fixed, with a test |
| Q-D16 | Own review | Saving someone's access from a page opened earlier would have brought back access that a colleague had just removed | Fixed before release, with a test |
| Q-D17 | Browser tests | Screen readers read a checkbox's explanation as part of its name | Fixed before release |
| Q-D18 | `backend` job on main | Security advisory GHSA-p4fv-3wh4-fgcj in `spomky-labs/pki-framework` 1.6.4, published 16 minutes before the merge. It comes with the sign-in package for passkeys, which this site does not offer | Updated to 1.6.5 |

## Not tested
Safari, Firefox, screen readers, real email delivery, and load.

## Release recommendation
Not ready for release. Of the portal only the admissions and staff accounts screens are built, and the legal text needs a lawyer. The Vercel site is a demo with a made-up school.

The review was done by the author of the code, not by a second person.
