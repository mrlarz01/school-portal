# 12 — Data Model and API

## Discovery status
Database schema and API endpoints are `UNKNOWN`. Do not guess exact tables, payloads, or endpoint paths.

## Built so far
Our own tables, not the reference's: `users` (with `permissions`), `branches`, `branch_user`, `classes`, `settings`, `admission_applications`, `admission_decisions`, `staff_changes`, `students`.

| Method and path | Who | Notes |
|---|---|---|
| GET `/app/admissions` | `admissions.view` | `status` (pending by default), `branch`, `page`. 20 per page. Own branches only |
| GET `/app/admissions/{reference}` | `admissions.view` | 404 for other branches |
| POST `/app/admissions/{reference}/decision` | also `admissions.decide` | `status`, `from`. An error if the status is no longer `from`, or if there is a student record |
| POST `/app/admissions/{reference}/student` | `admissions.view`, `students.view` and `students.edit` | No input. Accepted applications only. A second request leads to the record there is |
| GET `/app/students` | `students.view` | `branch`, `class` (a name), `page`. 20 per page, by name. Own branches only |
| GET `/app/students/{number}` | `students.view` | 404 for other branches |
| GET `/app/staff` | `staff.manage` | `page`. 20 per page. People who share a branch |
| GET `/app/staff/new`, POST `/app/staff` | `staff.manage` | `name`, `email`, `permissions[]`, `branches[]`. Only what the manager has |
| GET `/app/staff/{id}` | `staff.manage` | 404 for people who share no branch |
| PUT `/app/staff/{id}/access` | `staff.manage`, and at least their access | `permissions[]` (may be empty), `branches[]`, `seen`: the newest change on the page. An error if there is a newer one |
| POST `/app/staff/{id}/link` | the same | A new password link, shown once |

## Candidate domain entities (validate against observed workflows)
- School/organisation
- Branch/campus
- User, role, permission, profile
- Student, parent/guardian relationship
- Staff/teacher
- Academic session, term, class, class arm, subject
- Enrollment and class assignment
- Attendance record
- Assessment, exam, grade, result, report
- Timetable entry
- Assignment, submission, learning resource
- Fee structure, invoice, payment, receipt
- Announcement, message, notification
- Audit event and uploaded file

## Data rules
- Define primary keys, foreign keys, unique constraints, indexes, lifecycle states, and retention.
- Every tenant/branch-owned record must carry a trustworthy ownership relationship.
- Never trust a client-supplied branch ID; derive/validate scope from authenticated authorization.
- Enforce cross-branch isolation in backend queries and policies.
- Use transactions for financial and grade publication operations.
- Keep audit history for sensitive changes.

## API contract template
For each endpoint record method, path, actor, permission, request schema, response schema, validation, status codes, pagination, filtering, rate limits, and tests. Do not reverse engineer private APIs beyond authorized browser-visible behaviour and documented access.
