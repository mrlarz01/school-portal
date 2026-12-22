# 11 — Technology Stack Decision

## Decision status
**PROPOSED — pending REA inspection and repository constraints.**

A public product listing associated with the reference advertises Laravel 12 REST API + React 19 SPA, with a React Native/Expo mobile app. These are claims about the advertised product and may not describe the current deployed build. Verify before deciding whether matching that stack is useful.

## Recommended default for a new web recreation
- Frontend: React + TypeScript + Vite, unless server rendering/SEO needs justify Next.js.
- Styling: Tailwind CSS plus CSS variables/design tokens; use a component library only if it can be tuned to match the reference accurately.
- Backend: Laravel API if the project needs a robust relational business platform and the listing's architecture is confirmed; otherwise choose a stack the maintainer can reliably operate.
- Database: PostgreSQL or MySQL, chosen after schema and hosting review.
- Authentication: secure server-managed sessions or vetted token strategy; role and branch authorization enforced server-side.
- API contract: OpenAPI documentation where practical.
- Testing: unit + API integration + browser E2E (Playwright or equivalent).
- Deployment: choose after confirming hosting, queue, file storage, backups, email/SMS providers, and operational budget.

## Decision criteria
1. Reference behaviour and observed architecture.
2. Developer skill and maintainability.
3. Hosting and operational constraints.
4. Data integrity and transaction requirements.
5. Multi-tenant/branch isolation.
6. Security and auditability.
7. Testability and ecosystem support.
8. Cost and deployment complexity.

## Required ADR
Record final choice, alternatives considered, rationale, consequences, migration strategy, and date in `docs/17-ARCHITECTURE-DECISIONS.md`. Do not install dependencies or scaffold the app before approval.
