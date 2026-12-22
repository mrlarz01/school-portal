# 12 — Data Model and API

## Discovery status
Database schema and API endpoints are `UNKNOWN`. Do not guess exact tables, payloads, or endpoint paths.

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
