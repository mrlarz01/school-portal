# 13 — Security and Privacy Requirements

School platforms process sensitive information about minors, families, employees, finances, and academic performance. Security is a core acceptance criterion.

- Authentication with secure password hashing and safe recovery.
- Server-side RBAC and branch/tenant isolation on every request.
- Prevent IDOR, privilege escalation, mass assignment, SQL injection, XSS, CSRF, SSRF, and insecure file upload.
- Secure cookies, HTTPS, session rotation, expiry, and logout invalidation.
- Rate-limit authentication and sensitive endpoints.
- Validate and authorize every file upload/download.
- Avoid leaking personal information in logs, analytics, URLs, and error messages.
- Encrypt secrets at rest and in transit; use environment/secret management.
- Audit sensitive changes and administrative actions.
- Backups, restore drills, retention, and deletion policy.
- Use synthetic data for development and test environments.
- Do not send real messages or charge real payment methods in test runs.
- Establish applicable privacy and child-data obligations with the project owner and qualified counsel before production use.

## Mandatory security tests
- Unauthenticated access denied.
- Wrong-role access denied.
- User A cannot access User B's records.
- Branch A cannot access Branch B data.
- Client cannot elevate role/branch through request tampering.
- Sensitive values absent from client bundle, logs, and repository.

## Lessons from the reference — 2026-12-22
- The reference returns more integration configuration from its public endpoints than its public pages need (VERIFIED; details held by the owner). **Rule for our build:** public endpoints use an explicit allow-list of fields. Never return a settings table wholesale.
- The reference decides menu visibility in the browser (INFERRED). Server-side enforcement is UNKNOWN. **Rule for our build:** hiding a link is never the access control.
- The public class endpoint returns full records with related data. **Rule for our build:** return only `id` and `name` for form options.
- Admission creates a login password on a public form. Rate-limit it, verify the contact, and keep the account inactive until approved. This is our proposal; the reference behaviour is UNKNOWN.
