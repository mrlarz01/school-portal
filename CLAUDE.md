# Claude Code Project Instructions

## Mission
Recreate the authorized SoftHub school-management portal at https://sms.softhub.digital/ with high visual fidelity and working, independently implemented functionality across all authorized user roles.

## Mandatory first actions
1. Read `README.md`, `AGENTS.md`, and all relevant `docs/` files.
2. Check the repository state and available tooling.
3. Do not modify application source code during reconnaissance/documentation phases.
4. Use REA only according to its installed instructions and available capabilities. If its interface or commands are unknown, inspect its local help/documentation; never invent commands.
5. Record observations with evidence: URL/route, role, viewport, screenshot filename, action, expected result, actual result, and confidence.

## Hard gates
- No implementation until `docs/01-RECONNAISSANCE-PLAN.md` is completed and `docs/18-ACCEPTANCE-CRITERIA.md` has an approved baseline.
- Never infer a feature from a menu label alone. Open it and document the observed result.
- Never claim a page or interaction is complete without running it and recording evidence.
- Do not bypass authentication, authorization, rate limits, CAPTCHA, or other controls.
- Use only authorized test accounts. Never store passwords, API keys, tokens, cookies, or session data in Markdown, source control, screenshots, logs, or reports.
- Use synthetic personal, academic, and financial data. Do not copy real students' or staff members' personal information.
- Do not copy proprietary source code or assets. Reimplement observed behaviour and create original or licensed assets. Use the original brand only where explicitly authorized.
- Do not send real SMS, WhatsApp, email, payment, or voice messages during tests. Use mocks/sandbox providers.
- Preserve a clear separation between observed facts, listing claims, assumptions, and decisions.

## Implementation discipline
- Follow the approved architecture and feature backlog.
- Build one vertical slice at a time: route + UI + validation + authorization + data + tests.
- Reuse components and design tokens. Avoid duplicated page-specific styling.
- Prefer accessible semantic HTML and keyboard-operable controls.
- Validate loading, empty, error, success, and permission-denied states.
- Handle mobile, tablet, laptop, and large desktop layouts.
- Add migrations and seeders; do not edit production data directly.
- Never hardcode secrets. Use environment variables and provide `.env.example` with placeholders only.

## Verification and task status
Use only:
- `NOT RUN`
- `PASS`
- `FAIL`
- `BLOCKED`
- `N/A`

A task can be `PASS` only when the implementation exists, the relevant test was executed, and evidence is recorded. A screenshot alone is not proof of backend correctness. Documentation is not evidence of implementation.

## Reporting
At the end of each work session, update:
- `tasks/MASTER-TASK-LIST.md`
- `reports/DEVELOPMENT-REPORT.md`
- `CHANGELOG.md` when user-visible behaviour changes
- relevant architecture decision records when a decision changes

Report completed work, tests actually run, failures, blockers, and next task. Never describe planned work as completed.
