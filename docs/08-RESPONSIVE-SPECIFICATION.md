# 08 — Responsive Specification

Public pages only. Portal behaviour is BLOCKED.

## 1. Coverage — VERIFIED

| Viewport | Landing | Login | Admission | Forgot | About, Contact, Reset, Legal |
|---|---|---|---|---|---|
| 360×800, 430×932 | PASS | PASS | PASS | PASS | NOT RUN |
| 390×844, 768×1024, 1440×900 | PASS | PASS | PASS | PASS | PASS |
| 1024×768, 1366×768, 1920×1080 | PASS | PASS | PASS | PASS | NOT RUN |

`PASS` = captured. Horizontal overflow was measured on every captured page and **none was found**.

## 2. Behaviour by width

| Element | Phone (360–430) | Tablet (768) | 1024 and up |
|---|---|---|---|
| Top bar | Hidden | Phone, email, WhatsApp only | Full |
| Header | 68 px: logo, name, menu button | Adds Login Portal button; menu button stays | 116 px, full navigation |
| Navigation | Right drawer with dimmed backdrop, body scroll locked | Same drawer | Inline |
| Hero | Media above text, buttons wrap | Media above text | Text left, media behind/right |
| Statistics | Stacked rows | Stacked rows | Three columns |
| Contact cards | Stacked | Two columns | Four columns |
| Login card | Full width, overlaps hero | Fixed-width card | 560 px card |
| Forgot/reset card | Green panel on top (223 px), form below | Side by side | Side by side, 940×540 |
| Admission form | **Still two columns — fields clip (D-05)** | Two columns | Two columns |
| Footer | Stacked | Columns, some wrapped | Four columns |

## 3. Breakpoints
- Stylesheet uses Bootstrap widths 576 / 768 / 992 / 1200 / 1400.
- Header switches from menu button to inline navigation somewhere between 768 and 1024. The exact pixel was not measured.

## 4. Touch targets
Mobile menu button is 40×40. WCAG 2.2 AA asks for at least 24×24; our target should be 44×44.

## 5. Decision needed
D-05: stack admission fields in one column below 576 px. This deviates from the reference and is recommended.

## 6. For every portal page, record
Sidebar mode · header height and stickiness · content width and stacking · table behaviour · form columns · dialog sizing · chart scaling · touch target sizes. Do not assume mobile is a scaled desktop.
