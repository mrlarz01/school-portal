# 17 — Architecture Decision Records

Use one record per consequential decision.

## ADR template
### ADR-XXX: [Decision title]
- Status: Proposed / Accepted / Superseded
- Date:
- Context:
- Constraints:
- Options considered:
- Decision:
- Rationale:
- Consequences:
- Security/privacy implications:
- Revisit trigger:
- Approver:

## Initial decisions requiring approval
- Frontend framework and build tool.
- Backend framework and API architecture.
- Database engine and tenant/branch model.
- Authentication/session strategy.
- UI component and styling approach.
- File storage and media processing.
- Queue, scheduler, and notification delivery.
- Payment/SMS/email/WhatsApp providers.
- Hosting, deployment, backups, and monitoring.

---

# Accepted records — 2026-12-22

ADR-001 to ADR-007 are **Accepted**. Approver: project owner, 2026-12-22.

### ADR-001: Laravel + Inertia + React in one application
- **Context:** permission-heavy records system, small team, public site needs SEO.
- **Options:** single app; API plus separate client; Next.js. Comparison in doc 11.
- **Decision:** single application.
- **Consequences:** one deployment. A mobile app would need an API added later.
- **Security:** no tokens in the browser; server decides access on every request.
- **Revisit if:** the mobile app enters the first release.

### ADR-002: PostgreSQL, one database, `branch_id` on every branch-owned record
- **Context:** the reference supports several branches (INFERRED).
- **Options:** one shared database; one database per school.
- **Decision:** shared database. Branch scope comes from the signed-in user, never from the request.
- **Consequences:** simple to run. Every branch-owned model needs an isolation test.
- **Revisit if:** the product is sold to unrelated schools who need hard separation.

### ADR-003: Server sessions with Laravel Fortify
- **Decision:** httpOnly secure cookies, session renewal at sign-in, rate-limited login and recovery.
- **As built:** one box accepts email or phone, like the reference. Changing a password signs out every other device. Passwords need 10 characters (reference: 8).
- **Limits per minute:** 5 tries per account and address; 20 failures per address; 120 sign-ins per address. Successful sign-ins do not use up the failure limit, because a whole school often shares one address.
- **Consequences:** no hand-written authentication code.
- **Revisit if:** single sign-on is required.

### ADR-004: Permission keys, with roles as bundles
- **Context:** the reference gates menus with `module.action` keys (INFERRED).
- **Decision:** code checks permissions, never role names. Roles are editable groups of permissions. Menus and server policies read the same keys.
- **Consequences:** new roles need no code. Permission names wait for portal evidence, so the permission package is not installed yet.

### ADR-005: Design tokens as CSS variables, theme from school settings
- **Decision:** components use tokens only. A school can change its brand colour; the system derives the shades and rejects colours that fail text contrast.
- **Consequences:** no hard-coded green.

### ADR-006: Public settings use an allow-list
- **Context:** the reference returns more configuration than its public pages need (doc 13).
- **Decision:** public responses contain named, approved fields only. Provider credentials live in environment variables.

### ADR-007: Admission does not create a login
- **Context:** the reference asks an applicant for a password before anyone has reviewed them.
- **Decision:** a submission creates an application marked `pending`. An account is created only when staff approve it.
- **Consequences:** **deliberate difference from the reference.** The password fields disappear from step 4.
- **Security:** no unreviewed accounts; less data collected about children.

### ADR-008: Database migrations only go forward
- **Status:** Accepted while building; the owner may reverse it.
- **Decision:** migrations have no undo step. A mistake is fixed by a new migration.
- **Rationale:** an undo that drops a table destroys student records.

### Not decided yet
File storage · payment, SMS, email and WhatsApp providers · hosting, backups, monitoring.
