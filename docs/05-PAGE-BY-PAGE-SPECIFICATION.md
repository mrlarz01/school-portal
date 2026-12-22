# 05 — Page-by-Page Specification

Covers every public page. **No authenticated page is specified: none has been seen.** Measurements are computed values at 1440×900 unless stated. All statements are VERIFIED unless labelled otherwise.

## Shared public frame

Used by landing, about, contact, login and admission.

| Region | Specification |
|---|---|
| Top bar | Green gradient. Phone, email, hours; right side: "Now enrolling · Session 2026–27" pill, FOLLOW, WhatsApp icon |
| Header | Sticky. Logo tile (about 38 px, estimated) + school name + tagline; five nav items (14 px / 500); "Admissions Open" outline pill; "Login Portal" solid pill with arrow. Top bar + header = 116 px |
| Header, scrolled | Becomes a floating rounded bar, 70 px, inset about 78 px each side, translucent white; tagline hidden |
| Active nav item | Pale green pill, primary text, short underline |
| Footer | Green gradient, 443 px. Four columns: brand + Login Portal, Quick Links, Programs, Contact Info. Bottom bar: copyright, legal links, "Powered by Softhub.digital", back-to-top |
| Content width | About 1325 px with 58 px gutters |

---

### P-001 Landing — `/`
- **Evidence:** E-001 – E-004
- **Goal:** convince parents; route them to admission or login.
- **Section order**
  1. Hero: pill badge, H1, paragraph, "Admissions Open" + "Login Portal", video panel with sound toggle
  2. Statistics strip: 1,500+ / 50+ / 100+
  3. World-Class Facilities: 5 icon items
  4. Admissions band: "Apply Now", "WhatsApp Us", Admissions Desk card, class chips
  5. Testimonials: rating summary, previous/next, one active card, name chips
  6. Latest News: 3 cards
  7. FAQ: 5 items, one open at a time, first open by default
  8. Footer
- **Actions:** see I-010 – I-019 in `09-INTERACTION-SPECIFICATION.md`.
- **States:** broken media shows an empty panel (D-01). No loading or empty state was observed.
- **Open question:** hero with working media. The files are gone from the reference, so its intended look is UNKNOWN.

### P-002 Login — `/login`
- **Evidence:** E-005, E-006
- **Layout:** green page hero ("Welcome back" + subtitle, breadcrumb) with a 560 px white card overlapping it.
- **Fields:** Email or Phone* (text) · Password* (SHOW/HIDE toggle) · Remember me. Inputs 474×52, floating labels, grey fill.
- **Actions:** LOGIN · Forgot Password? · Sign Up → `/register` · legal links.
- **Validation (empty submit):** "Email or phone number is required." / "Password is required."
- **UNKNOWN:** wrong-credential message, lockout or rate limit, success redirect, session length, effect of "Remember me".

### P-003 Admission — `/register`
- **Evidence:** E-007 – E-013
- **Layout:** green page hero, then a 1324 px card with a four-step progress indicator. Completed steps show a tick.
- **Navigation:** Next validates the current step. Back returns. Step 1 shows "← Back to Login" instead.

| Step | Fields (`*` required) | Error copy |
|---|---|---|
| 1 Student Info | Full Name*, Email*, Phone* (max 15), Date of Birth*, Gender* (Male/Female) | "Student name is required" · "Email is required" · "Invalid email format" · "Phone number is required" · "Date of birth is required" · "Gender is required" |
| 2 Documents | CNIC (max 13), Form-B Number (max 20), Recent School, Complete Address* | "Address is required" |
| 3 Guardian Info | Name*, Email*, Phone* (max 15), CNIC (max 13) | "Parent/Guardian name is required" · "Parent email is required" · "Parent phone is required" |
| 4 Class & Login | Branch*, Class* (locked until a branch is chosen), Password* (min 8), Confirm Password* | "Branch is required" · "Class is required" · "Password is required" |

- **UNKNOWN:** submission. "Submit Application" was not pressed, because it would create a real record on a live system. Success screen, duplicate handling, password mismatch copy and account activation are therefore not known.

### P-004 Forgot password — `/forgot-password`
- **Evidence:** E-014, E-015
- **Layout:** no site header or footer. Full-screen green background; 940×540 card split into a 423 px green panel with spheres and a 517 px form. Font is Inter, not Plus Jakarta Sans.
- **Field:** Email*. **Actions:** SEND RESET LINK · Back to Login.
- **Validation:** "Email address is required."
- **UNKNOWN:** response to a submitted email. Not sent, because it could trigger a real message.

### P-005 Reset password — `/reset-password`
- **Evidence:** E-016, E-017
- **Layout:** same split card.
- **State seen (no token):** red notice "This reset link is invalid or incomplete. Please request a new one."; New Password* and Confirm Password* with eye toggles; the button is faded and an empty submit shows no message.
- **UNKNOWN:** valid-token, expired-token and success states.

### P-006 About — `/about`
- **Evidence:** E-018
- **Section order:** page hero with statistics · Our Story with six ticked points and a "5+ years" badge · Proud Achievement card · Smart School Management System (four cards: Parent Portal, Online Attendance, Teacher Panel, Admin Dashboard) · Photo Gallery (2 images, both broken) · testimonials · admissions band · footer.
- **Note:** the four cards are marketing copy. They are LISTING-CLAIMs about the product, not proof of features.
- **Gallery click:** no lightbox.

### P-007 Contact — `/contact`
- **Evidence:** E-019, E-020, E-031
- **Section order:** page hero · four contact cards (call, WhatsApp, email, visit) · enquiry form · Google Maps embed · FAQ · footer.
- **Form:** Your name*, Phone*, Class of interest, Message. **It has no backend.** "Send on WhatsApp" opens a pre-written WhatsApp message. "Send by email" is described on the page as doing the same in the mail app; that button was not pressed.
- **Validation:** one shared message: "Please add your name and a phone number so we can reply."
- **Map:** blank in our captures because the inspection network blocks Google Maps. Not a reference defect.

### P-008 Privacy Policy — `/privacy-policy` · P-009 Terms — `/terms-and-conditions`
- **Evidence:** E-021, E-022
- **Layout:** own minimal green header (back button, logo, title); centred white document card; no site navigation.
- **Content:** 10 sections (privacy), 13 sections (terms). Write original legal text; do not copy.

### P-010 Unknown route
- **Evidence:** E-023. Redirects to `/` without a message. There is no 404 page.

---

## Authenticated pages
BLOCKED. 79 candidate routes are listed in `03-ROUTE-AND-PAGE-INVENTORY.md`. Each needs its own section here before it can be built.

## Page specification template
Evidence status · Route · Role · Viewport(s) · Screenshot(s) · User goal · Entry point · Layout · Hierarchy · Data · Components · Actions and outcomes · Validation and error copy · Loading/empty/success/failure states · Responsive behaviour · Keyboard and accessibility · Permission constraints · Open questions.

## Fidelity requirements
Record dimensions and alignment from screenshots where possible. Specify observable spacing, widths, heights, typography, colour values, border styles, and interaction behaviour. Mark estimates as estimates.
