# SoftHub School Management Portal — Recreation Project

**Reference:** https://sms.softhub.digital/  
**Project type:** Full website/platform recreation  
**Target:** High visual fidelity + functional recreation  
**Status:** The public site, online admission and sign-in are built. They follow the reference's design, with our own code, text and images. Staff can read applications and accept or decline them, and manage each other's accounts, on screens of our own design. The rest of the signed-in portal waits for test accounts.

## Important project boundaries
This is an independently implemented recreation for authorized learning, evaluation, migration, or development purposes. Do not copy proprietary source code, private data, protected brand assets, or content without permission. Do not attempt to bypass authentication or access controls. Use only accounts and data the project owner is authorized to access. Use synthetic student, parent, teacher, and finance data.

## Run it locally
Needs PHP 8.3+, Composer, Node 22+ and PostgreSQL 16+.

1. Create a PostgreSQL role `school_portal` and two databases it owns: `school_portal` and `school_portal_test`. The tests wipe the second one.
2. Copy `.env.example` to `.env` and set `DB_PASSWORD`.
3. Install and start:

```bash
composer setup
php artisan migrate --seed
php artisan user:create "Ada Example" ada@example.com
php artisan user:access ada@example.com --permission=admissions.view --permission=admissions.decide --permission=students.view --permission=students.edit --permission=staff.manage --branch="Main Branch" --branch="Lakeside Branch"
php artisan serve
```

`user:create` prints a one-time link for setting the password. The account can open nothing until `user:access` says what and in which branches. `user:access` replaces what was there, so with only an email it removes all access. Someone with `staff.manage` can do both on the Staff screen instead, for their own branches. Emails are written to `storage/logs`, never sent. Password-reset emails are queued, so run `php artisan queue:work` to see them.

| Check | Command |
|---|---|
| PHP style, types, tests | `composer lint`, `composer types`, `composer test` |
| Frontend style, types, tests | `npm run lint`, `npm run types`, `npm test` |
| Browser tests (after `npm run build`) | `npm run e2e` |

`/_components` shows every base component. It does not exist in production.

**Page renderer:** public pages are turned into HTML by a small Node process, for search engines. Without it the site still works. Start it after `npm run build`:

```bash
php artisan inertia:start-ssr
```

**Before a real school uses it:** replace the example content (`database/seeders/DatabaseSeeder.php`) and images (`public/images/example/`, licensed for personal use only), and have a lawyer review the privacy policy and terms.

**Production must have:** `APP_ENV=production`, the correct `APP_URL`, the page renderer above, `APP_DEBUG=false`, HTTPS, a running queue worker, a real mail provider, and trusted-proxy settings if a proxy sits in front. Without the last one every visitor appears to share one address and the sign-in limits misfire.

### Hosting
The demo is set up for Vercel (ADR-011). `Dockerfile.vercel` builds the image; `docker/start.sh` updates the database, then starts the site.

| Setting | Value on Vercel |
|---|---|
| `PORT` | `8080` |
| `APP_KEY` | Secret. Keep a private copy: without it, stored identity numbers cannot be read |
| `DATABASE_URL_UNPOOLED` | Added by Vercel when the Neon database is connected |
| `TRUSTED_PROXIES` | `*`, because Vercel is the only way in |
| `QUEUE_CONNECTION`, `MAIL_MAILER` | `deferred`, `array`: no worker runs and no email is sent |
| `EXAMPLE_CONTENT` | `1` fills an empty site with the made-up school and six made-up applications, and later adds what that school lacks. It changes nothing already saved. Remove it for a real one |
| `FIRST_STAFF_EMAIL`, `FIRST_STAFF_PASSWORD` | Secret. Makes the first staff account, with access to everything in every branch, while nobody can manage staff. If the email already has an account, that account gets the access and keeps its password. 10 to 72 characters. Remove both after signing in |

`vercel.json` tells search engines not to list the site. Remove that header for a real school.

Check a running copy from outside with `docker/smoke.sh <address>`.

## Start here
1. Read `CLAUDE.md` and `AGENTS.md`.
2. Read `docs/00-PROJECT-BRIEF.md` and `docs/01-RECONNAISSANCE-PLAN.md`.
3. Run the REA inspection workflow in `prompts/01-REA-INSPECTION-PROMPT.md`.
4. Complete all inspection reports and mark evidence status.
5. Review `docs/02-REFERENCE-ANALYSIS.md` through `docs/18-ACCEPTANCE-CRITERIA.md`.
6. Agree the recommended architecture in `docs/11-TECH-STACK-DECISION.md`.
7. Only then create the implementation plan and begin coding.

## Evidence labels
- `VERIFIED`: directly observed in the reference using REA or reliable first-party evidence.
- `LISTING-CLAIM`: stated in a public product listing but not yet verified in the live portal.
- `INFERRED`: reasonable hypothesis; must not be treated as fact.
- `UNKNOWN`: not inspected or not enough evidence.
- `NOT-APPLICABLE`: confirmed not relevant.

## Initial public product listing notes
A public listing associated with the demo describes a Laravel 12 REST API, React 19 web SPA, React Native / Expo mobile app, and multi-branch operation. It lists role-based access for Branch Admin, Teacher, Parent, and Student. Treat these as `LISTING-CLAIM`, not confirmed implementation facts. Verify versions, framework, route behaviour, modules, and role permissions during inspection. The listing also exposes demo account details; do not commit credentials to this repository. Obtain and use approved demo access through a secure, non-committed channel.

## Project completion definition
A complete project includes the inspected page and route inventory, role-based feature matrix, visual design specification, responsive and interaction specification, architecture decision, implementation backlog, test evidence, and final visual comparison report.
