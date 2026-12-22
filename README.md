# SoftHub School Management Portal — Recreation Project

**Reference:** https://sms.softhub.digital/  
**Project type:** Full website/platform recreation  
**Target:** High visual fidelity + functional recreation  
**Status:** Documentation and reconnaissance stage — implementation is prohibited until the inspection gate is signed off.

## Important project boundaries
This is an independently implemented recreation for authorized learning, evaluation, migration, or development purposes. Do not copy proprietary source code, private data, protected brand assets, or content without permission. Do not attempt to bypass authentication or access controls. Use only accounts and data the project owner is authorized to access. Use synthetic student, parent, teacher, and finance data.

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
