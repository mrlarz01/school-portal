# 16 — Testing Strategy

## Test layers
1. Unit: business rules, formatters, validators, permissions.
2. Component: forms, tables, dialogs, navigation, states.
3. API integration: persistence, transactions, validation, authorization.
4. E2E: complete role-specific journeys.
5. Visual regression: matched viewport screenshots against approved references.
6. Responsive: representative pages across agreed viewport matrix.
7. Security: role escalation, branch isolation, IDOR, session, upload.
8. Performance: key route load and large-list interactions.

## Critical journeys to discover and test
- Each role signs in and reaches its correct landing page.
- Admin manages an approved school record lifecycle.
- Teacher completes an assigned academic/attendance workflow.
- Parent views only linked child information.
- Student views only their own permitted academic information.
- Financial actions preserve transaction integrity.
- Branch isolation holds across list, detail, search, export, and API paths.

Only include journeys that exist in the inspected product. Record test data setup, steps, expected/actual results, and evidence.
