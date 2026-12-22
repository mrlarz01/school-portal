# 09 — Interaction and State Specification

Method: Chromium, signed out, 2026-12-22. Every write request and every message hand-off was blocked, so nothing reached the reference server or a third party.

## 1. Public interactions — VERIFIED

`PASS` = the action was performed and the result recorded. It does not mean the behaviour is good.

| ID | Page | Action | Actual result | Status | Evidence |
|---|---|---|---|---|---|
| I-010 | `/` | Header "About", "Contact" | Opens `/about`, `/contact` | PASS | E-018, E-019 |
| I-011 | `/` | Header "Facilities", "Testimonials", "Admissions Open" | Scrolls within `/`; URL unchanged | PASS | E-032 |
| I-012 | `/about` | Header "Facilities", "Testimonials" | Goes to `/`, then scrolls | PASS | E-032 |
| I-013 | `/` | "Login Portal" / "Apply Now" | Opens `/login` / `/register` | PASS | E-005, E-007 |
| I-014 | `/` | Scroll down | Header becomes a floating bar | PASS | E-003 |
| I-015 | `/` | FAQ question | Opens it, closes the previous one | PASS | E-032 |
| I-016 | `/` | Testimonials "Next" | Moves to the next parent | PASS | E-032 |
| I-017 | `/` | News "Read more" | Nothing happens (D-02) | PASS | E-032 |
| I-018 | `/` | Sound toggle on hero video | Control responds; playback untestable because the video is missing (D-01) | BLOCKED | E-032 |
| I-019 | Mobile | Menu button, then Escape | Drawer opens, page scroll locks; Escape does not close it (D-08) | PASS | E-004 |
| I-020 | `/login` | Submit empty | Two inline errors | PASS | E-006 |
| I-021 | `/login` | SHOW / HIDE | Toggles password visibility | PASS | E-005 |
| I-022 | `/forgot-password` | Submit empty | "Email address is required." | PASS | E-015 |
| I-023 | `/reset-password` | Open without a token | Invalid-link notice | PASS | E-016 |
| I-024 | `/register` | Next with empty fields, steps 1–3 | Inline errors; step does not advance | PASS | E-008, E-011 |
| I-025 | `/register` | Invalid email format | "Invalid email format" | PASS | E-032 |
| I-026 | `/register` | Two-digit phone number | Accepted (D-09) | PASS | E-032 |
| I-027 | `/register` | Arrive at step 4 | Errors already showing (D-03) | PASS | E-012 |
| I-028 | `/register` | Choose a branch | Class list fills with 13 classes | PASS | E-032 |
| I-029 | `/contact` | Submit empty | One shared message | PASS | E-020 |
| I-030 | `/contact` | Fill and "Send on WhatsApp" | Builds a WhatsApp link with name, phone, class, message. Link intercepted, not sent | PASS | E-031 |
| I-031 | `/about` | Click a gallery image | Nothing happens | PASS | E-018 |
| I-032 | `/app/*` | Open while signed out | Redirects to `/login` | PASS | E-024 |
| I-033 | any | Open an unknown path | Redirects to `/` | PASS | E-023 |

## 2. Not run on purpose

| ID | Action | Status | Reason |
|---|---|---|---|
| I-040 | Submit a complete admission | NOT RUN | Would create a real record and account |
| I-041 | Request a reset link | NOT RUN | Could send a real email |
| I-042 | Sign in with wrong credentials | NOT RUN | Counts as a login attempt; needs owner approval |
| I-043 | Contact "Send by email" | NOT RUN | Not exercised |

## 3. Portal interactions — BLOCKED

Needs authorized accounts.

| ID | Action |
|---|---|
| I-001 | Sign in with valid credentials, per role |
| I-002 | Open every sidebar item, per role |
| I-050 | Sign out, session expiry, back-button after sign-out |
| I-051 | Create, view, edit flows on synthetic records |
| I-052 | Search, filter, sort, pagination |
| I-053 | Export, print, upload, download |
| I-054 | Dialogs, confirmations, toasts, inline errors |
| I-055 | Notifications and messaging, using safe demo paths only |
| I-056 | Payment, sandbox only |
| I-057 | Loading, empty, offline and forbidden states |
| I-058 | Role boundaries by direct URL |

For destructive actions, document confirmation and recovery behaviour. Do not execute them on reference data.
