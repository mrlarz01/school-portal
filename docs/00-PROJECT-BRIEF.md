# 00 — Project Brief

## Objective
Create an independently implemented, full-scope recreation of the SoftHub school-management portal, matching the reference's observed visual system and user experience while implementing the verified workflows as working software.

## Reference
- URL: https://sms.softhub.digital/
- Product identity shown in public search metadata: RCC Portal (verify on the live site).
- Project label used internally: SoftHub Portal Recreation.
- Initial state: live inspection required; no visual or route details are assumed verified.

## Scope
Full authorized platform, including all roles actually present in the reference. A public product listing describes Branch Admin, Teacher, Parent, and Student roles and multi-branch support. Treat this as `LISTING-CLAIM` pending direct verification. Discover whether a separate Super Admin role exists and how it differs.

## Outcomes
1. Complete route and page inventory.
2. Role/permission matrix.
3. Page-by-page visual specification.
4. Design tokens and component catalogue.
5. Responsive and interaction specifications.
6. Approved technology and architecture decision.
7. Working feature implementation for the approved scope.
8. Automated and manual test evidence.
9. Screenshot-based visual comparison and defect closure.

## Non-goals unless approved
- Reusing private source code.
- Accessing data or accounts without permission.
- Reproducing third-party mobile applications unless explicitly added to scope.
- Sending real messages or payments.
- Migrating production records.

## Constraints and unknowns
- Exact page count, route structure, design tokens, navigation, modules, integrations, and API behaviour: `UNKNOWN`.
- Public listing architecture claims: Laravel 12 REST API, React 19 SPA, React Native / Expo mobile app; verify before adopting.
- Hosting, database, payment gateway, SMS provider, email provider, WhatsApp integration, and file storage: `UNKNOWN`.

## Success definition
The recreation passes the acceptance criteria in `18-ACCEPTANCE-CRITERIA.md`, with no critical authorization or data-isolation defects and with documented visual comparison at matching viewports.
