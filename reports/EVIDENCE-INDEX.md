# Evidence Index

All evidence: role **Public (signed out)**, date **2026-12-22**, synthetic input only.

**File pattern:** `reports/evidence/public/<page>/<viewport>/<state>.jpg`. Files ending `-full.jpg` show the whole page.

**Viewports:** `desktop` 1440×900 · `tablet` 768×1024 · `mobile` 390×844 · `m360` 360×800 · `m430` 430×932 · `t1024` 1024×768 · `l1366` 1366×768 · `w1920` 1920×1080. "Core" = desktop, tablet, mobile. "All" = all eight.

**Reading colour:** use the values in `docs/06-DESIGN-SYSTEM.md`. JPEG pixels are close, not exact.

## Screenshots

| ID | Route | Folder / state | Viewports | Shows |
|---|---|---|---|---|
| E-001 | `/` | `landing/…/default.jpg` | All | Header, hero, statistics |
| E-002 | `/` | `landing/…/default-full.jpg` | Core | Whole landing page |
| E-003 | `/` | `landing/desktop/scrolled-header.jpg` | desktop | Floating header |
| E-004 | `/` | `landing/mobile/menu-open.jpg` | mobile | Navigation drawer |
| E-005 | `/login` | `login-portal/…/default.jpg`, `default-full.jpg` | All; full: Core | Sign-in card |
| E-006 | `/login` | `login-portal/…/validation-empty.jpg` | desktop, mobile | Empty-submit errors |
| E-007 | `/register` | `admission/…/step1.jpg` | Core | Student info |
| E-008 | `/register` | `admission/…/step1-errors.jpg` | Core | Required-field errors |
| E-009 | `/register` | `admission/…/step2.jpg` | Core | Documents and address |
| E-010 | `/register` | `admission/…/step3.jpg` | Core | Guardian info |
| E-011 | `/register` | `admission/…/step3-errors.jpg` | Core | Guardian errors |
| E-012 | `/register` | `admission/…/step4.jpg` | Core | Class and login, errors on arrival |
| E-013 | `/register` | `admission/…/default.jpg` | m360, m430, t1024, l1366, w1920 | Step 1 at other widths |
| E-014 | `/forgot-password` | `forgot-password/…/default.jpg` | All | Split card |
| E-015 | `/forgot-password` | `forgot-password/desktop/validation-empty.jpg` | desktop | Empty-submit error |
| E-016 | `/reset-password` | `reset-password/…/default.jpg` | Core | Invalid-link state |
| E-018 | `/about` | `about/…/default.jpg`, `default-full.jpg` | Core | Whole page |
| E-019 | `/contact` | `contact/…/default.jpg`, `default-full.jpg` | Core | Whole page. Map blank: blocked by our network |
| E-020 | `/contact` | `contact/desktop/validation-empty.jpg` | desktop | Shared error message |
| E-021 | `/privacy-policy` | `privacy-policy/…/default.jpg`, `default-full.jpg` | Core | Document layout |
| E-022 | `/terms-and-conditions` | `terms-conditions/…/default.jpg`, `default-full.jpg` | Core | Document layout |
| E-023 | unknown path | `unknown-route/…/default.jpg` | desktop, mobile | Landing page after redirect |

Each admission step also has a `-full.jpg` for the Core viewports.

## Our own build

`reports/evidence/local/`, taken 2026-12-22 and 2026-12-23 from the recreation, not the reference. L-01 – L-10 show the design of ADR-012; L-11 – L-18 are our own design (ADR-013 – ADR-015).

| ID | File | Shows |
|---|---|---|
| L-01 | `login-390.jpg`, `login-1440.jpg` | Sign in |
| L-02 | `forgot-password-390.jpg`, `forgot-password-1440.jpg` | Request a reset link |
| L-03 | `reset-password-390.jpg` | Set a new password |
| L-04 | `not-found-390.jpg` | 404 page |
| L-05 | `components-390.jpg`, `components-1440.jpg` | Every base component |
| L-06 | `home-390.jpg`, `home-768.jpg`, `home-1440.jpg` | Landing page |
| L-07 | `about-1440.jpg`, `contact-1440.jpg` | About, Contact |
| L-08 | `admission-390.jpg`, `admission-1440.jpg` | Admission, step 1 |
| L-09 | `privacy-1440.jpg`, `terms-1440.jpg` | Legal pages |
| L-10 | `menu-390.jpg`, `header-scrolled-1440.jpg` | Open menu; header after scrolling |
| L-11 | `applications-390.jpg`, `applications-1440.jpg` | Staff list of applications, made-up families |
| L-12 | `application-390.jpg`, `application-1440.jpg` | One application, before and after accepting |
| L-13 | `staff-390.jpg`, `staff-1440.jpg` | Staff list, made-up people |
| L-14 | `staff-new-1440.jpg` | Adding a person |
| L-15 | `staff-person-390.jpg`, `staff-person-1440.jpg` | Someone just added. The link in the picture is a dummy, put there for the picture |
| L-16 | `students-390.jpg`, `students-1440.jpg` | Students list, made-up children |
| L-17 | `student-1440.jpg` | A student record just created |
| L-18 | `student-create-1440.jpg`, `student-made-390.jpg` | An accepted application before and after creating the record |

## Reproducible notes (no screenshot)

| ID | Observation | How to reproduce |
|---|---|---|
| E-017 | Reset page: empty submit without a token shows no message | Open `/reset-password`, press the button |
| E-024 | `/app`, `/app/dashboard`, `/app/students`, `/app/my-fees`, `/app/system-settings` redirect to `/login` | Open each while signed out |
| E-029 | Load baseline and accessibility counts (doc 15) | Fresh browser, landing page |
| E-030 | Router and sidebar configuration in the public JavaScript bundle | Read the script the site serves. The bundle is not stored here: it is proprietary |
| E-031 | Contact form builds a WhatsApp link from the typed fields | Fill the form with synthetic data and intercept the link |
| E-032 | Scroll navigation, FAQ, carousel, news link, admission format checks, branch → class list | Perform the action listed in doc 09 |

## REA evidence

| ID | Operation | REA evidence ID |
|---|---|---|
| E-025 | `list_browser_targets` | `ev_6ec62e7bb1b028de31f83a9f093d1be4f1720af3753b37ef908b632200ff38ba` |
| E-026 | `inspect_web_page` (landing) | `ev_d4feb0923011cdf1f00d57ef4bca4d123b38f4f9cd1b6b961afeab167f2149d5` |
| E-027 | `analyze_web_bundle` (0 scripts parsed) | `ev_03ababd414de0ac2bfad9f6c6ae9939fefd96f9e9753e55458997ca6665da68e` |
| E-028 | Route view of E-027 (0 routes) | `ev_bfe297ec64fb5928abee965fe799c4f2d21b89c7f10cc3a4d4882aab12df5c9b` |

## Rule for portal evidence
This repository is public. Signed-in screenshots can show names, marks and fees. Save them under `reports/evidence/private/`, which git ignores, unless the owner confirms the data is synthetic.
