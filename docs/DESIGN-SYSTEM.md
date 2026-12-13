# Interface guidelines

Paper is the light theme and Graphite is the dark theme. Both use the semantic variables defined in [index.css](../src/index.css). Keep the sidebar, navigation, cards and dialogs on the same surface palette. Use the canvas behind them and reserve the second surface for nested panels and controls.

**Version 2** · Supersedes v1.

Use the same meaning for colours in both themes. Pair a status colour with a label or icon. Reserve indigo for the selected item or a primary action. Give money columns tabular figures and a consistent alignment.

## 1. Colour tokens — DARK "Graphite" (`:root`)

### Surfaces (depth ladder)
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#08090a` | App background (deepest) |
| `--bg-surface-1` | `#151619` | Cards |
| `--bg-surface-2` | `#1e2024` | Panels, wells, table hover |
| `--bg-surface-3` | `#2a2d33` | Raised controls, hover fills |
| `--bg-overlay` | `rgba(4,5,7,0.65)` | Modals, popovers (may add blur) |

### Text
| Token | Value | Role |
|---|---|---|
| `--text-primary` | `#f7f8f8` | Headlines, **all money figures** |
| `--text-secondary` | `#b7bac3` | Body, labels |
| `--text-muted` | `#9a9fa9` | Captions, placeholders |

### Borders
| Token | Value |
|---|---|
| `--border-subtle` | `rgba(255,255,255,0.115)` |
| `--border-strong` | `rgba(255,255,255,0.21)` |
| `--brand-line` | `rgba(94,106,210,0.38)` |

### Brand — INDIGO (the only accent)
| Token | Value | Role |
|---|---|---|
| `--brand` | `#5e6ad2` | Selection and accents |
| `--brand-hover` | `#444db5` | Hover lift |
| `--brand-deep` | `#4f58c7` | Primary button fill |
| `--brand-soft` | `rgba(94,106,210,0.16)` | Tinted fills (chips, selected rows) |
| `--brand-text` | `#b2baff` | Accent-colored text on dark (readable link tone) |
| Ramp | `indigo-100 #eef0fb · 200 #d5d9f5 · 300 #aab2ea · 400 #6e79dd · 500 #5e6ad2 · 600 #4f58c7 · 700 #4349a8` | Charts, hover states |

### Semantics (icon + word always — never colour alone)
| Token | Fill/text | Soft bg | Meaning |
|---|---|---|---|
| `--success` | `#4cb782` | `rgba(76,183,130,0.14)` | Profit / healthy / synced |
| `--warning` | `#f2c94c` | `rgba(242,201,76,0.13)` | Thin margin / caution |
| `--danger` | `#ff9393` | `rgba(235,87,87,0.13)` | Loss / below cost / error |
| `--info` | `#b7bac3` | `rgba(138,143,152,0.12)` | Neutral information |

### Elevation & special
| Token | Value |
|---|---|
| `--shadow-card` | `0 2px 4px rgba(0,0,0,0.16)` |
| `--inner-highlight` | `inset 0 1px 0 0 rgba(255,255,255,0.045)` |
| `--focus-ring` | `0 0 0 2px var(--bg-canvas), 0 0 0 4px rgba(94,106,210,0.55)` |

### Charts ramp (data-viz)
`--chart-1 var(--brand)` · `--chart-2 #4cb782` · `--chart-3 #f2c94c` ·
`--chart-4 #eb5757` · `--chart-5 #4e9cf9` (sky)

---

## 2. Colour tokens — LIGHT "Paper" (`.light`)

| Group | Values |
|---|---|
| Surfaces | canvas `#f7f7f8` · card `#ffffff` · panel `#f1f1f4` · raised `#e7e7ec` · overlay `rgba(15,16,20,0.44)` |
| Text | `#16161a` / `#4e5058` / `#60636c` |
| Borders | subtle `rgba(17,17,24,0.12)` · strong `rgba(17,17,24,0.21)` |
| Brand | `#5e6ad2` (hover `#444db5`, deep `#4f58c7`, soft `rgba(94,106,210,0.11)`, text `#444ec0`) |
| Success | `#116842` (soft `rgba(36,136,87,0.12)`) |
| Warning | `#805702` (soft `rgba(154,109,4,0.11)`) |
| Danger | `#ac2637` (soft `rgba(204,54,54,0.10)`) |
| Info | `#4e5058` (soft `rgba(78,80,88,0.10)`) |
| Focus ring | `0 0 0 2px #ffffff, 0 0 0 4px rgba(94,106,210,0.55)` |

Light is a **first-class mode** (not an override sheet): both modes are generated
from the same token names; no `html.light` substring-override rules may be added,
ever (see §7 migration).

The app starts in Paper and remembers the selected theme in this browser. Use `--danger-fill` (`#b42f3f`) with white text for destructive buttons in both themes.

---

## 3. Status colours

- Meaning is fixed: **green = good, amber = caution, red = error/loss, grey = info**.
  The brand indigo NEVER carries one of these meanings.
- Each mode uses its own tuned pair: dark fills `#4cb782/#f2c94c/#ff9393` on dark
  surfaces; light uses darkened text `#116842/#805702/#ac2637` on white. Check the actual foreground and background together.
- Status display = **soft tinted pill + darker same-hue text + icon + word**
  (e.g. `◆ Narrow`, `✓ Healthy`, `✕ Loss`). Never a raw color block, never color alone.
- Menu health mapping: healthy → success, narrow margin → warning, loss-making →
  danger. Money deltas: gains in success, declines in danger, with sign always.

## 4. Typography (Linear discipline)

- Use Inter with system fallbacks for the workspace, forms, controls and figures.
- Keep the existing Georgia display face for page headings and the salon name on the printed rate card.
- Scale (`--text-*`): 2xs 12px · xs 12 · sm 14 · base 16 · lg 18 · xl 20 · 2xl 24 · 3xl 30.
- Money/KPI columns: `.nums-tabular` (tabular figures) — non-negotiable for finance
  tables. Hero money numbers: `--text-primary`, weight 700, tracking `-0.02em`.

## 5. Space, radius, depth, motion
- **Space**: 4px grid (`--space-1…8`: 4/8/12/16/24/32).
- **Radius**: card 12px (`--radius-card` — crisper than v1's 14), inner 8px, pills full.
- **Motion**: fast 150ms · med 200ms · slow 300ms; `--ease-snappy cubic-bezier(0.16,1,0.3,1)`.
- **Z-index ladder**: `--z-nav 40 · --z-overlay 60 · --z-modal 80 · --z-toast 100`.
- **Touch**: `--touch-target: 44px` minimum on every interactive element (320px phones).

## 6. Components
- **Buttons**: primary = brand fill (white text) · secondary = `--bg-surface-1` +
  `--border-strong` · ghost = text-only · destructive = `--danger` fill.
  Sizes: sm 36 / md 40 / lg 44. All carry `.focus-ring`. ONE primary per view.
- **Cards**: `--bg-surface-1` + `--border-subtle` + `--radius-card` + `--shadow-card`;
  one hero card per tab.
- **Inputs**: label above, 44px, focus ring on focus-visible, helper text in
  `--text-muted`; errors in `--danger` + icon + words.
- **Tables**: header `--text-secondary` 12px uppercase tracking; rows hover
  `--bg-surface-2`; money right-aligned `.nums-tabular` in `--text-primary`;
  status = badge (icon+word, §3).
- **Modals**: desktop centered `--bg-overlay`; mobile bottom-sheet (existing pattern).
- **Toasts**: max 4, icon + word + optional action (Toast.jsx canonical).
- **Empty states**: icon + one-line plain meaning + ONE next-step CTA. Never blank.
- **Skeletons**: `TabLoadFallback` pulse pattern for any lazy load.
- **Charts**: 5-color ramp only; direct labels beat legends; tabular numbers;
  grid lines thin and neutral.
- **Print**: `.no-print` survives every change; print documents use their own
  fixed neutral palette from a shared template module.

## 7. Accessibility checks

Aim for a contrast ratio of at least 4.5:1 for body text in both themes. Give controls a visible focus ring, pair icons with text, check 44px touch targets and respect reduced motion. Test each new colour pair on the surface where it appears.

## 8. Checking a change

Run the [interface tests](VERIFICATION.md) and check the screen at a narrow width in both themes. Check keyboard focus, touch targets and the print preview where relevant. Changes to the token definitions should be reflected in this guide.
