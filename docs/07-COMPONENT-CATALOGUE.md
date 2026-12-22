# 07 — UI Component Catalogue

## 1. Public components — VERIFIED

| ID | Component | Variants | States seen | Used on | Evidence |
|---|---|---|---|---|---|
| C-101 | Top contact bar | full; reduced on tablet; hidden on phones | default | Public frame | E-001 |
| C-102 | Site header | expanded 116 px; floating 70 px; mobile 68 px | default, scrolled, active item | Public frame | E-001, E-003 |
| C-103 | Mobile menu drawer | right side, about 342 px at 390 | open, closed | Public frame | E-004 |
| C-104 | Button | primary, outline, header CTA, form submit, gradient, back | default, focus, faded | All | E-001, E-005, E-012 |
| C-105 | Page hero | landing (media), page (image right), form (green) | default, broken media | All except legal and recovery | E-001, E-018 |
| C-106 | Statistics strip | 3 across; stacked on tablet and phone | default | `/`, `/about` | E-001 |
| C-107 | Icon feature item | centred circle; card with tile and ticked list | default | `/`, `/about` | E-018 |
| C-108 | Admissions band | with contact card and class chips | default | `/`, `/about` | E-018 |
| C-109 | Testimonial carousel | card + name chips + arrows | first, second slide | `/`, `/about` | E-032 |
| C-110 | News card | image, badge, text | default (images broken) | `/` | E-002 |
| C-111 | FAQ accordion | single-open | open, closed | `/`, `/contact` | E-019 |
| C-112 | Contact card | icon, label, value, action | default | `/contact` | E-019 |
| C-113 | Floating-label field | text, password (SHOW text), password (eye icon) | default, error | Login, forgot, reset | E-005, E-014 |
| C-114 | Outlined field | text, email, tel, date, select, textarea, password | default, error, locked select | Admission | E-007 – E-012 |
| C-115 | Step indicator | 4 steps | pending, current, done | Admission | E-012 |
| C-116 | Split auth card | side by side; stacked on phones | default, error notice | Forgot, reset | E-014, E-016 |
| C-117 | Legal document | header + document card | default | Privacy, terms | E-021 |
| C-118 | Site footer | 4 columns; fewer on tablet; stacked on phones | default | Public frame | E-018 |

## 2. Portal components — BLOCKED

No portal screen has been seen. Do not design these from memory.

| ID | Component | Status |
|---|---|---|
| C-001 | Application shell | BLOCKED |
| C-002 | Sidebar/navigation | BLOCKED. Colours and menu structure INFERRED (docs 04, 06) |
| C-003 | Topbar | BLOCKED. The bundle suggests a session selector and a dashboard date picker with "Today" (INFERRED) |
| C-004 | Stat card | BLOCKED |
| C-005 | Data table | BLOCKED. Style tokens INFERRED (doc 06 §7) |
| C-006 | Portal form field | BLOCKED |
| C-007 | Modal/drawer | BLOCKED |

For each component capture: anatomy, dimensions, variants, responsive behaviour, keyboard behaviour, data contract, loading/empty/error states, and screenshots. Build shared components only where visual/behavioural consistency is evidenced.
