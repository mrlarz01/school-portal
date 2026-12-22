# 06 — Design System

Values are computed styles read from the public pages on 2026-12-22. **VERIFIED for the public site only.** Portal tokens (tables, sidebar, charts) exist in the stylesheet but were never seen rendered.

## 1. Colour

### Theme (set at runtime by school settings)
| Token | Value | Confidence |
|---|---|---|
| Primary | `#00420d` | High |
| Primary dark | `#002400` | High |
| Primary light | `#286a35` | High |
| Primary lighter | `#50925d` | High |
| Sidebar background / text | `#00420d` / `#ffffff` | Value high; use not seen |
| Sidebar active and hover | `#006614` | Value high; use not seen |
| Navbar background / text | `#ffffff` / `#006614` | Value high; use not seen |
| Stylesheet default primary (before settings load) | `#9b1b8e` | High |

### Neutrals and status
| Token | Value |
|---|---|
| Text primary | `#17161c` |
| Text muted | `#6b6a77` |
| Text faint | `#9c9ba8` |
| Surface | `#ffffff` |
| Alternate section | `#f4f3f9` |
| Border, soft / strong | `#ecebf3` / `#dedce8` |
| Rating star | `#f6b93b` |
| Error | `#ef4444` |
| Success / warning | UNKNOWN — not seen on public pages |

### Forms
| Token | Auth pages | Admission |
|---|---|---|
| Input fill | `#f1f3f7` | `#ffffff` (selects keep browser grey `#efefef`) |
| Input border | transparent | 2 px `#e2e8f0` |
| Label | `#9aa1ab` (floating) | `#475569` |
| Text | `#1f2733` | `#000000` |
| Heading | `#17161c` | `#0f172a` |

## 2. Typography

- **Public pages:** Plus Jakarta Sans, 400–800.
- **Forgot/reset and legal pages:** Inter.
- Both are open-licensed (SIL OFL) families. Confirm the licence of the exact files we ship.

| Role | Size / weight |
|---|---|
| Hero H1 (landing, about, contact) | 47.5 px / 800, line height 1.05 |
| Page H1 (login, admission) | 37.4 px / 800 |
| Admissions band H2 | 41.8 px |
| Section H2 | 34.6 px / 700, line height 1.14 |
| Sign-in H1 | 32 px / 800 |
| Form section H3 | 20 px / 700 |
| Card H3 | 17 px / 700 |
| FAQ question | 15 px / 600 |
| Buttons, nav | 14 px / 600, 14 px / 500 |
| Body | 13 px, line height 1.5 |
| Overline labels | 10.5–11.5 px, uppercase, tracked |

Two families is the reference state. Recommendation: use one across the public site and record it as a deliberate deviation if approved.

## 3. Shape, elevation, spacing

| Token | Value |
|---|---|
| Radius — pills and public buttons | 999 px |
| Radius — inputs, form buttons | 12 px |
| Radius — cards | 14, 16, 18, 20, 24 px (inconsistent on the reference) |
| Shadow — card | `0 1px 2px rgba(23,22,28,.04), 0 14px 38px rgba(23,22,28,.07)` |
| Shadow — primary button | `0 8px 22px rgba(0,66,13,.3)` |
| Shadow — admission button | `0 4px 15px rgba(0,66,13,.35)` |
| Gutter | 58 px at 1440 |
| Spacing scale | No strict scale found. Observed paddings: 5, 9, 12, 13, 14, 15, 17, 26, 27, 28, 32 px |

## 4. Buttons

| Variant | Spec |
|---|---|
| Primary pill | `#00420d`, white, 47 px high, padding 13/27, primary shadow |
| Outline pill | white, 1 px `#dedce8`, 47 px high |
| Header CTA | 37 px high, trailing arrow in a circle |
| Login submit | `rgb(0,46,9)`, 52 px high, radius 12, uppercase label |
| Wizard next/submit | gradient 135° `#00420d` → `#002400`, 51 px high, radius 12 |
| Wizard back | `#f1f5f9`, text `#475569` |

## 5. Icons
Material-style filled icons, white on a green tile or circle of roughly 46–50 px (estimated from screenshots). Use a licensed icon set.

## 6. States
| State | Status |
|---|---|
| Focus | VERIFIED — 2 px solid outline on links and buttons |
| Error | VERIFIED — red border and message below the field; pink field tint on auth pages |
| Selected nav / open FAQ | VERIFIED |
| Hover, active, disabled | Partly seen (faded reset button). Not measured |
| Dark mode | Not observed |

## 7. Portal tokens present in the stylesheet — INFERRED
Table styles are declared with border `#e8eaed`, header/body tint `#f4f5f7`, hover `#f0f4ff`, text `#1a1a2e`, muted `#6b7280`, radius 8 px. Confirm against a real table before use.

## Rules
- Do not invent reference tokens. Record confidence and source.
- Breakpoints are in `08-RESPONSIVE-SPECIFICATION.md`.
- Use only assets the project owner is authorized to reuse. Otherwise create original equivalents or use licensed assets. Do not hotlink reference assets.
