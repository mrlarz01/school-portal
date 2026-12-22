# 03 — Route and Page Inventory

Inspected 2026-12-22. Status key: `NOT RUN` / `PASS` / `FAIL` / `BLOCKED` / `N/A`. Here `PASS` means *inspected with evidence*. It says nothing about our implementation, which does not exist yet.

## 1. Public routes — VERIFIED (opened and captured)

| ID | Route | Runtime page title | Access | Status | Evidence |
|---|---|---|---|---|---|
| R-001 | `/` | The School – Smart Education Platform \| Smart Education Platform | Public | PASS | E-001 – E-004 |
| R-002 | `/login` | Login — The School – Smart Education Platform | Public | PASS | E-005, E-006 |
| R-003 | `/register` (admission form, 4 steps) | Admission — The School – Smart Education Platform | Public | PASS; final submit NOT RUN on purpose | E-007 – E-013 |
| R-004 | `/forgot-password` | Stays "Login — …" when reached from login | Public | PASS; valid submit NOT RUN | E-014, E-015 |
| R-005 | `/reset-password` | RCC Portal (static HTML title, never updated) | Public, needs emailed link | PASS for the missing-token state only | E-016, E-017 |
| R-006 | `/about` | About Us — The School – Smart Education Platform | Public | PASS | E-018 |
| R-007 | `/contact` | Contact Us — The School – Smart Education Platform | Public | PASS | E-019, E-020 |
| R-008 | `/privacy-policy` | Landing title, unchanged | Public | PASS | E-021 |
| R-009 | `/terms-and-conditions` | Landing title, unchanged | Public | PASS | E-022 |
| R-010 | any undeclared path (tested: `/dashboard`, `/admin`, a random path) | — | Redirects to `/` | PASS | E-023 |

Header links that are **not** routes: "Facilities", "Testimonials" and "Admissions Open" scroll to sections of `/`. From another page they first navigate to `/`, then scroll. The URL never gains a hash.

## 2. Authentication boundary — VERIFIED

Opened while signed out: `/app`, `/app/dashboard`, `/app/students`, `/app/my-fees`, `/app/system-settings`. All five redirected to `/login`. (E-024, reproducible note)

This proves the client-side guard only. Server-side enforcement is UNKNOWN: no protected API was called.

## 3. Authenticated routes — INFERRED (declared, never opened)

Source: the router and sidebar configuration inside the JavaScript bundle that the site sends to every visitor. 77 child routes are declared under `/app`. **No page below has been seen.** A label proves neither content nor behaviour, and no page may be specified or built from this table alone.

- "Menu gate" is the condition the sidebar uses to show the item. It is not proof of a server-side permission.
- "Declared" says whether a router entry exists for that path.
- Every row is BLOCKED by the same thing: no authorized account.

| ID | Route | Menu label | Menu group | Menu gate | Declared | Status |
|---|---|---|---|---|---|---|
| R-011 | `/app/dashboard` | Dashboard | (top) | none (all signed-in users) | yes | BLOCKED |
| R-012 | `/app/branches` | Branches | SCHOOL SETUP | Super Admin only | yes | BLOCKED |
| R-013 | `/app/branches/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-014 | `/app/branch-settings` | Branch Settings | SCHOOL SETUP | Branch Admin only | yes | BLOCKED |
| R-015 | `/app/academic-sessions` | Academic Sessions | SCHOOL SETUP | `academic_sessions.view` | yes | BLOCKED |
| R-016 | `/app/academic-sessions/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-017 | `/app/classes` | Classes | SCHOOL SETUP | `classes.view` | yes | BLOCKED |
| R-018 | `/app/classes/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-019 | `/app/sections` | Sections | SCHOOL SETUP | `sections.view` | yes | BLOCKED |
| R-020 | `/app/sections/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-021 | `/app/subjects` | Subjects | SCHOOL SETUP | `subjects.view` | yes | BLOCKED |
| R-022 | `/app/subjects/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-023 | `/app/grading-policy` | Grading Policy | SCHOOL SETUP | `exams.view` | yes | BLOCKED |
| R-024 | `/app/timetable` | Timetable | SCHOOL SETUP | `timetables.view` | yes | BLOCKED |
| R-025 | `/app/syllabus` | Syllabus | SCHOOL SETUP | `syllabuses.view` | yes | BLOCKED |
| R-026 | `/app/pre-eleventh` | Pre Admissions | ADMISSIONS | `admissions.view` | yes | BLOCKED |
| R-027 | `/app/admissions` | Admissions | ADMISSIONS | `admissions.view` | yes | BLOCKED |
| R-028 | `/app/bulk-enrollment` | Bulk Enrollment | ADMISSIONS | `students.edit` | yes | BLOCKED |
| R-029 | `/app/students` | Students | PEOPLE; MY RECORDS | `students.view`; Parent only | yes | BLOCKED |
| R-030 | `/app/students/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-031 | `/app/parents` | Parents | PEOPLE | `parents.view` | yes | BLOCKED |
| R-032 | `/app/parents/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-033 | `/app/teachers` | Teachers | PEOPLE | `teachers.view` | yes | BLOCKED |
| R-034 | `/app/teachers/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-035 | `/app/staff` | Staff | PEOPLE | `staff.view` | yes | BLOCKED |
| R-036 | `/app/attendance-overview` | Daily Attendance | ATTENDANCE | `attendance.view` | yes | BLOCKED |
| R-037 | `/app/student-attendance` | Attendance Report | ATTENDANCE | `attendance.view` | yes | BLOCKED |
| R-038 | `/app/teacher-attendance` | Teacher Attendance | ATTENDANCE | `attendance.view` | yes | BLOCKED |
| R-039 | `/app/announcements` | Announcements | COMMUNICATION | `announcements.view` | yes | BLOCKED |
| R-040 | `/app/announcements/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-041 | `/app/announcements/new` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-042 | `/app/whatsapp-agent` | WhatsApp Assistant | COMMUNICATION | `users.view` | **no** | BLOCKED |
| R-043 | `/app/voice-calls` | Call Log | COMMUNICATION | `voice_calls.view` | yes | BLOCKED |
| R-044 | `/app/assignments` | Assignments | ACADEMICS | `assignments.view` | yes | BLOCKED |
| R-045 | `/app/study-materials` | Study Materials | ACADEMICS | `study_materials.view` | yes | BLOCKED |
| R-046 | `/app/exam-types` | Exam Types | ACADEMICS | `exams.view` | yes | BLOCKED |
| R-047 | `/app/exam-types/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-048 | `/app/exams` | Exams | ACADEMICS | `exams.view` | yes | BLOCKED |
| R-049 | `/app/exams/:id` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-050 | `/app/marks-entry` | Marks Entry | ACADEMICS | `exams.view` or `marks.entry` | yes | BLOCKED |
| R-051 | `/app/exam-results-overview` | Add Results | ACADEMICS | `exams.view` | yes | BLOCKED |
| R-052 | `/app/results-view` | Results & Reports; Results | ACADEMICS; MY RECORDS | `exams.view`; Parent only; Student only | yes | BLOCKED |
| R-053 | `/app/cumulative-results` | Cumulative Results | ACADEMICS | `exams.view` | yes | BLOCKED |
| R-054 | `/app/lectures` | Lectures | E-LEARNING | none (all signed-in users) | yes | BLOCKED |
| R-055 | `/app/lecture-playlists` | Playlists | E-LEARNING | none (all signed-in users) | yes | BLOCKED |
| R-056 | `/app/online-classes` | Online Classes | E-LEARNING | none (all signed-in users) | yes | BLOCKED |
| R-057 | `/app/student-progress` | Learning Progress | E-LEARNING | none (all signed-in users) | yes | BLOCKED |
| R-058 | `/app/quizzes` | Quizzes | E-LEARNING | `quizzes.view` | **no** | BLOCKED |
| R-059 | `/app/fee-heads` | Fee Heads | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-060 | `/app/fee-head-policy` | Fee Policies | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-061 | `/app/fee-discounts` | Fee Discounts | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-062 | `/app/fee-voucher-generate` | Generate Vouchers | FEES & FINANCE | `fees.create` | yes | BLOCKED |
| R-063 | `/app/fee-vouchers` | Fee Vouchers | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-064 | `/app/fee-voucher-print` | Print Voucher | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-065 | `/app/fee-payments` | Fee Payments | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-066 | `/app/fee-reports` | Fee Reports | FEES & FINANCE | `fees.view` | yes | BLOCKED |
| R-067 | `/app/accounts` | Accounts & Finance | FEES & FINANCE | `accounts.view` | yes | BLOCKED |
| R-068 | `/app/messages` | Messages | COMMUNICATION | `messages.view` | yes | BLOCKED |
| R-069 | `/app/events` | Events & Calendar; Events | COMMUNICATION; HR & ADMIN | `events.view`; Parent/Student only | yes | BLOCKED |
| R-070 | `/app/diaries` | Daily Diary | COMMUNICATION; HR & ADMIN | `diaries.view`; Parent/Student only | yes | BLOCKED |
| R-071 | `/app/leaves` | Leave Management; Leave | HR & ADMIN | `leaves.view`; Parent/Student only | yes | BLOCKED |
| R-072 | `/app/visitors` | Visitors | HR & ADMIN | `visitors.view` | yes | BLOCKED |
| R-073 | `/app/certificates` | Certificates | HR & ADMIN | `certificates.view` | yes | BLOCKED |
| R-074 | `/app/library` | Library | LIBRARY & RESOURCES | `library.view` | yes | BLOCKED |
| R-075 | `/app/inventory` | Inventory | LIBRARY & RESOURCES | `inventory.view` | yes | BLOCKED |
| R-076 | `/app/users` | All Users | ADMINISTRATION | `users.view` | yes | BLOCKED |
| R-077 | `/app/roles` | Roles & Permissions | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-078 | `/app/departments` | Departments | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-079 | `/app/themes` | Themes | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-080 | `/app/activity-logs` | Activity Logs | ADMINISTRATION | `activity_logs.view` | yes | BLOCKED |
| R-081 | `/app/system-settings` | System Settings | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-082 | `/app/whatsapp-templates` | WhatsApp Templates | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-083 | `/app/whatsapp-inbox` | WhatsApp Inbox | ADMINISTRATION | Super Admin only | yes | BLOCKED |
| R-084 | `/app/my-records` | My Records | MY RECORDS | Student only | yes | BLOCKED |
| R-085 | `/app/my-records/:mode` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |
| R-086 | `/app/my-attendance` | Attendance | MY RECORDS | Parent only; Student only | yes | BLOCKED |
| R-087 | `/app/my-fees` | Fees | MY RECORDS | Parent only; Student only | yes | BLOCKED |
| R-088 | `/app/profile` | My Profile | ACCOUNT | none (all signed-in users) | yes | BLOCKED |
| R-089 | `/app/exam-schedules` | — (no menu entry) | — | UNKNOWN | yes | BLOCKED |

### Mismatches to check once signed in
- Menu entry without a declared route: `/app/whatsapp-agent`, `/app/quizzes`. By the declared rules these should fall through to the catch-all and land on `/`. INFERRED.
- Declared list route without a menu entry: `/app/exam-schedules`.
- `/app` itself redirects to `/app/dashboard`. INFERRED (signed in); it goes to `/login` when signed out. VERIFIED.

## 4. Public API requests seen — VERIFIED

Requests the public pages made on their own. Base path `/apis/public/api/v1`. No endpoint was guessed or probed.

| Method | Path | Result | Used by |
|---|---|---|---|
| GET | `/public/system-settings` | 200 | Every public page |
| GET | `/public/classes?paginate=false`, `?per_page=200` | 200 | Landing, contact, admission |
| GET | `/public/branches?paginate=false` | 200 | Admission |
| GET | `/system-settings/media/system/<file>` | 200 for the logo; 404 for six content files | Landing and others |

Envelope: `{ success, message, data }`. Write endpoints (login, admission submit, forgot, reset) are UNKNOWN because every write was blocked during inspection.

## Route discovery rules
- Record exact path, query parameters, and meaningful route state.
- Distinguish client-side route from API endpoint.
- Record redirect destination and access-denied behaviour.
- Identify duplicate routes and role-specific route variants.
- Never enumerate hidden endpoints through unauthorized probing.
- Include modal/drawer states as page states, not necessarily routes.
