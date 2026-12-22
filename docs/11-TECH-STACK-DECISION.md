# 11 — Technology Stack Decision

**Status: PROPOSED 2026-12-22. Needs the owner's approval. Nothing is installed or scaffolded.**

## 1. What the project needs

Taken from the inspection, not from the product listing:

- A permission system with many keys, not five fixed roles (INFERRED, doc 04)
- Branch isolation on every query
- Forms, tables, printing and exports far more than real-time features
- Scheduled and queued work: fee vouchers, reminders, messages
- A public site that search engines can read. The reference fails at this (doc 15)
- School-controlled theme and content (doc 02 §3)
- One small team maintaining it

## 2. Options

| | A. Laravel + Inertia + React | B. Laravel API + separate React app | C. Next.js + PostgreSQL |
|---|---|---|---|
| Intent | One application, one deployment | Closest to the reference | One language throughout |
| Sign-in | Server sessions, secure cookies | Same, plus cross-app setup | Needs a chosen auth library |
| Permissions, queues, scheduler, mail | Built in or first-party | Built in or first-party | Assembled from several services |
| Public-page SEO | Server rendering available; needs Node on the server | Needs extra work | Built in |
| Mobile app later | Add an API when needed | API exists from day one | Add an API when needed |
| Code to maintain | Least | Most: every feature is built twice, as an endpoint and as a client call | Medium |
| Main weakness | Pages are tied to the server app | Slower for a small team | More parts to choose, secure and pay for |

## 3. Recommendation: Option A

It covers the hard parts of this product (permissions, branch rules, queues, transactions) with first-party tools, and it avoids building every feature twice. React and TypeScript still drive the whole interface, so visual fidelity is unaffected.

**When to choose B instead:** the mobile app is confirmed in scope for the first release.

**C is not recommended.** It suits content sites better than a permission-heavy records system.

## 4. Proposed versions

Checked against the package registries on 2026-12-22. Pin exact versions at setup.

| Layer | Choice | Current |
|---|---|---|
| Runtime | PHP 8.4 or newer, Node 22 or newer | Pest 5 needs PHP 8.4; Inertia server rendering needs Node 22 |
| Backend | Laravel | 13.48.0 |
| Bridge | Inertia (Laravel / React) | 3.8.0 / 3.12.0 |
| Frontend | React, TypeScript, Vite | 19.3.1, 7.1.2, 8.4.5 |
| Styling | Tailwind CSS with our own tokens as CSS variables | 4.3.5 |
| Sign-in | Laravel Fortify | 1.45.0 |
| Permissions | spatie/laravel-permission | 8.6.5 |
| Database | PostgreSQL | 16 or newer |
| Tests | Pest, Vitest, Playwright | 5.5.0, 5.1.2, 1.66.1 |

**Known gap:** the current workspace has PHP 8.3. Setup must install 8.4 or use an older Pest release. Compatibility of this exact set is unproven until the first install.

## 5. Hosting consequence
Option A needs a server that runs PHP, PostgreSQL, a queue worker, a scheduler and Node. That normally means a small VPS or a managed Laravel host. Basic shared hosting is unlikely to be enough. Budget and provider are the owner's decision and are not needed for the first milestone.
