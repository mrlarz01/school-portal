# QA Report

Covers Milestone 1: public site, admission and sign-in. Date: 2026-12-22.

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
| Q-10 | Branch roles | Branch isolation, permissions | — | — | BLOCKED | No portal accounts |

**Do the tests catch mistakes?** 25 protections were removed one at a time (14 for sign-in, 11 for the public site). A test failed each time.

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

## Not tested
Safari, Firefox, screen readers, real email delivery, production hosting, and load.

## Release recommendation
Not ready for release. The portal is not built, staff cannot view applications, the legal text needs a lawyer, and hosting is not chosen.

The review was done by the author of the code, not by a second person.
