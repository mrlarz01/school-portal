# QA Report

Covers Milestone 1, part 1: foundation and sign-in. Date: 2026-12-22.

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
| Q-08 | Public | Five pages at eight viewports | No sideways scroll, no axe failures, no console errors | As expected | PASS | `pages.spec.ts` |
| Q-09 | Public | Drawer, accordion, form by keyboard | Fully operable; focus returns | As expected | PASS | `pages.spec.ts`, `sign-in.spec.ts` |
| Q-10 | Branch roles | Branch isolation, permissions | — | — | BLOCKED | No portal accounts |

**Do the tests catch mistakes?** 14 protections were removed one at a time. A test failed each time.

## Defects
| ID | Found by | Defect | Status |
|---|---|---|---|
| Q-D1 | PostgreSQL tests | Sign-in ran a query on a column that does not exist. SQLite had hidden it | Fixed |
| Q-D2 | Self-review | The 21st person to sign in from one school address was locked out | Fixed |
| Q-D3 | Screenshot review | Select arrow touched the field's edge | Fixed |

## Not tested
Safari, Firefox, screen readers, real email delivery, production hosting, and load.

## Release recommendation
Not ready for release. The public site and portal are not built.
