# 04 — Role and Feature Matrix

**Status: BLOCKED.** No role has been signed into, so no permission is confirmed. Everything here is INFERRED from the sidebar configuration in the public JavaScript bundle. It shows who would be *shown* a link. It does not show what they can read or change.

## 1. Roles

| Role | Label | Basis |
|---|---|---|
| Super Admin | INFERRED | The menu code checks an `is_super_admin` flag |
| Branch Admin | INFERRED | `branch_admin` user type |
| Parent | INFERRED | `parent` user type |
| Student | INFERRED | `student` user type |
| Teacher | LISTING-CLAIM | No teacher-specific menu rule exists; teachers would go through the permission list like other staff. The public About page advertises a "Teacher Panel" (marketing copy, not evidence) |
| Department-based staff | INFERRED | A second path gates the menu by the modules assigned to the user's department. Not in the original brief |

## 2. How the menu decides — INFERRED

1. **Super Admin** sees every item except Branch Admin, Parent and Student items.
2. **Super Admin-only items** are hidden from everyone else.
3. **Parent/Student items** show only for that user type.
4. **Everything else** needs a matching permission, taken from the user's department modules if they have a department, otherwise from the user's own permission list.
5. Items with no gate show for every signed-in user.
6. A section heading disappears when nothing beneath it is visible.

**Consequence:** Branch Admin and Teacher menus are data, not code. They cannot be known without signing in as each role.

## 3. Matrix

`MENU` = link would be shown · `BY PERMISSION` = depends on the account's permission list · `NOT IN MENU` = gated to another role · `UNKNOWN` = no evidence either way. All cells INFERRED. Scope values (`OWN_BRANCH`, `ASSIGNED_CLASSES`, `OWN_CHILDREN`, `OWN_RECORDS`) stay unassigned until observed.

| Feature area | Super Admin | Branch Admin | Teacher | Parent | Student |
|---|---|---|---|---|---|
| Platform configuration | MENU (settings, themes, roles) | MENU (Branch Settings only) | NOT IN MENU | NOT IN MENU | NOT IN MENU |
| Branch management | MENU | MENU (Branch Settings only) | NOT IN MENU | NOT IN MENU | NOT IN MENU |
| Student records | MENU | BY PERMISSION | BY PERMISSION | MENU ("Students") | MENU ("My Records") |
| Admissions | MENU | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |
| Staff/teacher records | MENU | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |
| Attendance | MENU | BY PERMISSION | BY PERMISSION | MENU (own page) | MENU (own page) |
| Exams/results/report cards | MENU | BY PERMISSION | BY PERMISSION | MENU (Results) | MENU (Results) |
| Timetable | MENU | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |
| Fees/payments | MENU | BY PERMISSION | BY PERMISSION | MENU (own page) | MENU (own page) |
| Assignments | MENU | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |
| E-learning (lectures, playlists, online classes, progress) | MENU | MENU (no gate) | MENU (no gate) | MENU (no gate) | MENU (no gate) |
| Messaging/notifications | MENU | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |
| Leave, diary, events | MENU | BY PERMISSION | BY PERMISSION | MENU | MENU |
| Reports/exports | MENU (Fee Reports; Results & Reports) | BY PERMISSION | BY PERMISSION | UNKNOWN | UNKNOWN |

## 4. Menu contents by gate — INFERRED

- **Super Admin only:** Branches, Roles & Permissions, Departments, Themes, System Settings, WhatsApp Templates, WhatsApp Inbox.
- **Branch Admin only:** Branch Settings.
- **Parent only or shared with Student:** Leave (`/app/leaves`), Daily Diary (`/app/diaries`), Events (`/app/events`), Students (`/app/students`), Attendance (`/app/my-attendance`), Results (`/app/results-view`), Fees (`/app/my-fees`).
- **Student only or shared with Parent:** Leave (`/app/leaves`), Daily Diary (`/app/diaries`), Events (`/app/events`), My Records (`/app/my-records`), Attendance (`/app/my-attendance`), Results (`/app/results-view`), Fees (`/app/my-fees`).
- **No gate:** Dashboard, Lectures, Playlists, Online Classes, Learning Progress, My Profile.

| Menu group | Items and permission key |
|---|---|
| (top) | Dashboard (no gate) |
| SCHOOL SETUP | Academic Sessions (`academic_sessions.view`); Classes (`classes.view`); Sections (`sections.view`); Subjects (`subjects.view`); Grading Policy (`exams.view`); Timetable (`timetables.view`); Syllabus (`syllabuses.view`) |
| ADMISSIONS | Pre Admissions (`admissions.view`); Admissions (`admissions.view`); Bulk Enrollment (`students.edit`) |
| PEOPLE | Students (`students.view`); Parents (`parents.view`); Teachers (`teachers.view`); Staff (`staff.view`) |
| ATTENDANCE | Daily Attendance (`attendance.view`); Attendance Report (`attendance.view`); Teacher Attendance (`attendance.view`) |
| COMMUNICATION | Announcements (`announcements.view`); WhatsApp Assistant (`users.view`); Call Log (`voice_calls.view`); Messages (`messages.view`); Events & Calendar (`events.view`); Daily Diary (`diaries.view`) |
| ACADEMICS | Assignments (`assignments.view`); Study Materials (`study_materials.view`); Exam Types (`exams.view`); Exams (`exams.view`); Marks Entry (`exams.view` or `marks.entry`); Add Results (`exams.view`); Results & Reports (`exams.view`); Cumulative Results (`exams.view`) |
| E-LEARNING | Lectures (no gate); Playlists (no gate); Online Classes (no gate); Learning Progress (no gate); Quizzes (`quizzes.view`) |
| FEES & FINANCE | Fee Heads (`fees.view`); Fee Policies (`fees.view`); Fee Discounts (`fees.view`); Generate Vouchers (`fees.create`); Fee Vouchers (`fees.view`); Print Voucher (`fees.view`); Fee Payments (`fees.view`); Fee Reports (`fees.view`); Accounts & Finance (`accounts.view`) |
| HR & ADMIN | Leave Management (`leaves.view`); Visitors (`visitors.view`); Certificates (`certificates.view`) |
| LIBRARY & RESOURCES | Library (`library.view`); Inventory (`inventory.view`) |
| ADMINISTRATION | All Users (`users.view`); Activity Logs (`activity_logs.view`) |
| ACCOUNT | My Profile (no gate) |

## 5. To verify once accounts exist
- Real menu and dashboard for each role.
- Direct URL access to a page the role's menu hides.
- Whether the server refuses what the menu hides. Use the role's own session only; never tamper with requests on the reference.
- Whether the ungated E-Learning links are meant to appear for parents and students.
- Whether the Teacher role is a user type or a permission bundle.
