# Repository-wide Agent Rules

- Scope changes to the approved task.
- Read existing code before editing; preserve established patterns unless a documented decision says otherwise.
- Do not overwrite user work or delete files without explicit approval.
- Keep components small, typed, and testable.
- Validate all input on the server, even when client-side validation exists.
- Enforce tenant/branch and role authorization server-side on every protected request.
- Use parameterized queries / ORM-safe access; prevent injection, XSS, CSRF, IDOR, and mass assignment.
- Do not expose stack traces, secrets, or private records to clients.
- Add tests for success, validation failure, unauthenticated, unauthorized, cross-tenant, and edge cases.
- Run format, lint, typecheck, unit, integration, and end-to-end checks available for the changed area.
- If a tool, command, package, or endpoint is uncertain, inspect repository documentation rather than guessing.
- Do not add dependencies without explaining why and checking compatibility.
