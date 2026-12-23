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
- **Consequences:** new roles need no code. Permission names wait for portal evidence, so the permission package is not installed yet. Until then an account holds its own short list (ADR-013).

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

### ADR-009: Public pages use an original layout
- **Status:** Replaced by ADR-012 on 2026-12-22.
- **Context:** SoftHub has not confirmed in writing that its layout may be followed. The owner asked to continue with the rest.
- **Decision:** keep the reference's sections and behaviour. Layout, wording and visuals are our own.
- **Consequences:** nothing waits for permission. The public site does not look like the reference.
- **Revisit if:** permission arrives and a closer match is wanted.

### ADR-010: Public pages are rendered on the server
- **Decision:** a small Node process turns public pages into HTML. Sign-in, recovery and portal pages never go through it, so it never sees reset links or portal data.
- **Consequences:** production runs one more process. If it stops, pages still work but arrive without their text, which hurts search results only.
- **Security:** it listens on 127.0.0.1 only. The default is every network, with an open `/shutdown` address.

### ADR-011: One container on Vercel, with a Neon PostgreSQL database
- **Status:** Accepted while building; the owner may reverse it. The owner asked to deploy; the host was our choice because the owner's other projects are there.
- **Decision:** `Dockerfile.vercel` builds one image with Apache, PHP and the page renderer. Vercel runs it in London and stops it when idle. The database is a separate Neon project, never shared with another app.
- **Database updates:** each copy runs `app:release` when it starts. A database lock lets only one of them migrate. This needs Neon's direct address (`DATABASE_URL_UNPOOLED`), because the pooled one does not keep locks.
- **Consequences:** the first visit after a quiet spell is slower. Nothing written to disk survives, so uploads need file storage first. Requests over 4.5 MB are refused. Container support on Vercel is in beta.
- **Logs:** the web server keeps no list of visited addresses, because password-reset addresses contain a token. Vercel keeps its own short request log, which only the owner's team can read.
- **Not covered:** no queue worker or scheduler. Jobs run straight after the response, and emails are discarded.
- **Revisit if:** the portal needs scheduled jobs or uploads, or a real school uses it. Vercel's free plan is for non-commercial use only.

### ADR-012: The interface follows the reference's design
- **Status:** Accepted. The owner asked for it on 2026-12-22: the interface, the design system and the components should match the main sample.
- **Decision:** colours, type sizes, shapes, shadows, components, section order and layouts follow the measurements in docs 05, 06 and 08. Code, school name, text, photos and mark are our own. Icons come from the open Material set.
- **Consequences:** a school's brand colour still sets the whole theme. The glow in dark areas is limited so that white text stays readable for every accepted colour.
- **Open:** SoftHub has not confirmed in writing that its layout may be followed. The project brief calls the recreation authorized.

### ADR-013: A staff screen for applications, before the reference's is seen
- **Status:** Accepted. The owner approved building it in our own design on 2026-12-22.
- **Context:** the public form collects applications and nobody could read them. The reference has an Admissions page (INFERRED, R-027), but no account to see it with.
- **Decision:** one list and one page per application, at the address the reference uses. Staff can accept, decline, or go back to pending. Nothing else: no student record, account or message.
- **Access:** an account has a list of permissions and a list of branches, both empty at first. There is no "all branches". `admissions.view` is the reference's key; `admissions.decide` is ours. Every request checks both lists. An application from another branch is "not found".
- **History:** each decision adds a row with the person and the time. Rows are never changed, and are deleted only with their application. If a colleague decided first, the second person is told and nothing is overwritten.
- **Shared computers:** these pages are never stored by the browser, and what it keeps for the Back button is encrypted and becomes unreadable at sign-out.
- **First account:** hosts without a command line can set it in two environment variables. It is made only while the site has no accounts.
- **Not covered:** searching by name (it would put a child's name in the host's log of addresses), notes, and a record of who only looked.
- **Revisit if:** a test account shows the real page. Expect the look and the steps to change.

### ADR-014: A staff screen, before the reference's is seen
- **Status:** Accepted. The owner chose it on 2026-12-23: a list, adding someone, changing their access, and a one-time password link. No payroll, attendance or profiles.
- **Context:** accounts could only be made on a command line, which the host does not have. The reference has a Staff page (INFERRED, R-035, `staff.view`), but no account to see it with.
- **Permission:** one key of our own, `staff.manage`. `staff.view` stays unused until we know what it shows.
- **Limits:** a manager sees people who share a branch with them, and can hand out only permissions and branches they have themselves. They cannot change someone who has more access than they do, or make a link for them: that link would be a way to take over the account. Nobody can change their own access, so the last manager cannot lock everyone out.
- **Link:** shown once to the manager, who sends it. The site sends nothing. It works once, for one hour, and a newer link or a change of access cancels it. It is never in the address, the browser's history or a log of ours, and sessions are encrypted because it waits there between two requests. The host's own request log does show the address when someone opens the link.
- **Removing someone:** takes away all permissions but keeps the account and a branch, because decisions name the person and access may come back. It works on their next click.
- **Two managers at once:** a change made from an older copy of the page is refused, so it cannot bring back access that was just removed.
- **History:** who added someone, changed their access or made a link, and when. Not what the access was before. Changes from the command line are not recorded.
- **First account:** changes ADR-013. It is made while nobody can manage staff, not only while there are no accounts.
- **Not covered:** changing a name, email or phone number, deleting an account, searching the list. Someone who shares no branch with any manager needs the command line.
- **Revisit if:** a test account shows the real page, or the site starts sending email.

### ADR-015: A students screen, before the reference's is seen
- **Status:** Accepted. The owner chose it on 2026-12-23: turn an accepted application into a student record, with a list and a profile.
- **Context:** an accepted application led nowhere. The reference has a Students page and one page per student (INFERRED, R-029 and R-030), but no account to see them with.
- **Permissions:** the reference's keys, `students.view` and `students.edit`. Ours only decides who may create a record, and includes seeing applications and students. Accounts that could do everything before get both, because nobody can hand out a permission they do not have.
- **A copy:** the record copies the application, which stays as the family sent it. Nothing is typed in, so nothing can be slipped in. Identity and birth record numbers are encrypted.
- **One record per application:** the database refuses a second one. Pressing twice leads to the record there is.
- **The decision then stays:** an application with a record can no longer be declined or returned to pending, and cannot be deleted before its record.
- **Number:** random, like an application's, so it does not reveal how many students there are.
- **Guardian:** kept on each student's record. Brothers and sisters are not linked: matching them by email or phone would be a guess.
- **Not covered:** correcting or deleting a record, moving to another class or branch, leaving the school, adding a student without an application, photos, parent and student accounts, searching by name (see ADR-013).
- **Revisit if:** a test account shows the real page, or fees, results or attendance are built. They will hang on this record.

### Not decided yet
File storage · payment, SMS, email and WhatsApp providers · backups beyond Neon's own history · monitoring.
