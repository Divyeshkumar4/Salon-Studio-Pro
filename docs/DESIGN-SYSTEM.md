# Design System v2 — "Graphite" (dark) / "Paper" (light) · Linear-derived

> The official UI/UX law of Salon Studio Pro. Tokens live in `src/index.css`
> (`:root` + `.light`). Engineering rule: [`.agents/rules/03-design-system.md`](../.agents/rules/03-design-system.md).
> **Origin**: faithful translation of Linear's color system, picked by the founder
> (2026-10-24) after two comparison rounds — see [ADR-0007](./adr/0007-design-system-v2-linear.md).
> Supersedes v1 "Atelier Obsidian/Alabaster" (gold-on-dark).

---

## 0. The DNA (what makes it top-5 — non-negotiable)

1. **Quiet chrome, loud data.** Surfaces are near-neutral graphite/paper. Money and
   KPI numbers are set in `--text-primary` ink — **never in brand color**. The hero
   number on a screen is the loudest thing on it, by typography, not hue.
2. **One accent, for actions only.** Indigo `--brand` marks primary buttons, active
   states, links, and selection. It never means success, never decorates panels,
   never tints large areas.
3. **Semantics are a separate fixed family** (§3): green = healthy, amber = caution,
   red = loss/error — identical meaning in both modes, tuned per mode for contrast.
   Status is always **icon + word**, never color alone.
4. **Depth from layers, not color**: canvas → card → panel → raised → overlay, each
   one hairline border + subtle shadow apart. No new hues for hierarchy.
5. **Hairlines everywhere**: 1px `--border-subtle` on every card/row; `--border-strong`
   for dividers and hovered states. Crisp edges are the craft.
6. **Restraint in motion**: 150/200/300ms, snappy easing, nothing decorative moves
   more than once, `prefers-reduced-motion` respected.

---

## 1. Colour tokens — DARK "Graphite" (default, `:root`)

### Surfaces (depth ladder)
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#08090a` | App background (deepest) |
| `--bg-surface-1` | `#0f1011` | Cards |
| `--bg-surface-2` | `#16171a` | Panels, wells, table hover |
| `--bg-surface-3` | `#1f2023` | Raised controls, hover fills |
| `--bg-overlay` | `rgba(8,9,10,0.88)` | Modals, popovers (may add blur) |

### Text
| Token | Value | Role |
|---|---|---|
| `--text-primary` | `#f7f8f8` | Headlines, **all money figures** |
| `--text-secondary` | `#8a8f98` | Body, labels |
| `--text-muted` | `#62666d` | Captions, placeholders |

### Borders
| Token | Value |
|---|---|
| `--border-subtle` | `rgba(255,255,255,0.08)` |
| `--border-strong` | `rgba(255,255,255,0.13)` |
| `--brand-line` | `rgba(94,106,210,0.38)` |

### Brand — INDIGO (the only accent)
| Token | Value | Role |
|---|---|---|
| `--brand` | `#5e6ad2` | Primary buttons, active tab, links, selection |
| `--brand-hover` | `#6e79dd` | Hover lift |
| `--brand-deep` | `#4f58c7` | Pressed |
| `--brand-soft` | `rgba(94,106,210,0.16)` | Tinted fills (chips, selected rows) |
| `--brand-text` | `#8b94e8` | Accent-colored text on dark (readable link tone) |
| Ramp | `indigo-100 #eef0fb · 200 #d5d9f5 · 300 #aab2ea · 400 #6e79dd · 500 #5e6ad2 · 600 #4f58c7 · 700 #4349a8` | Charts, hover states |

### Semantics (icon + word always — never colour alone)
| Token | Fill/text | Soft bg | Meaning |
|---|---|---|---|
| `--success` | `#4cb782` | `rgba(76,183,130,0.14)` | Profit / healthy / synced |
| `--warning` | `#f2c94c` | `rgba(242,201,76,0.13)` | Thin margin / caution |
| `--danger` | `#eb5757` | `rgba(235,87,87,0.13)` | Loss / below cost / error |
| `--info` | `#8a8f98` | `rgba(138,143,152,0.12)` | Neutral information |

### Elevation & special
| Token | Value |
|---|---|
| `--shadow-card` | `0 1px 2px rgba(0,0,0,0.35), 0 8px 24px -12px rgba(0,0,0,0.6)` |
| `--shadow-brand-glow` | `0 0 24px -6px rgba(94,106,210,0.35)` (celebratory states only) |
| `--inner-highlight` | `inset 0 1px 0 0 rgba(255,255,255,0.045)` |
| `--focus-ring` | `0 0 0 2px var(--bg-canvas), 0 0 0 4px rgba(94,106,210,0.55)` |

### Charts ramp (data-viz)
`--chart-1 var(--brand)` · `--chart-2 #4cb782` · `--chart-3 #f2c94c` ·
`--chart-4 #eb5757` · `--chart-5 #4e9cf9` (sky)

---

## 2. Colour tokens — LIGHT "Paper" (`.light`)

| Group | Values |
|---|---|
| Surfaces | canvas `#f7f7f8` · card `#ffffff` · panel `#ededef` · raised `#e6e6e9` · overlay `rgba(247,247,248,0.96)` |
| Text | `#1a1a1e` / `#5e5f65` / `#8a8a90` |
| Borders | subtle `rgba(0,0,0,0.08)` · strong `rgba(0,0,0,0.13)` |
| Brand | `#5e6ad2` (hover `#6e79dd`, deep `#4f58c7`, soft `rgba(94,106,210,0.10)`, text `#4f58c7`) |
| Success | `#2e9e68` (soft `rgba(46,158,104,0.12)`) |
| Warning | `#a77e0c` (soft `rgba(167,126,12,0.12)`) |
| Danger | `#d64545` (soft `rgba(214,69,69,0.11)`) |
| Info | `#5e5f65` (soft `rgba(94,95,101,0.10)`) |
| Focus ring | `0 0 0 2px #ffffff, 0 0 0 4px rgba(94,106,210,0.55)` |

Light is a **first-class mode** (not an override sheet): both modes are generated
from the same token names; no `html.light` substring-override rules may be added,
ever (see §7 migration).

**Default mode**: dark (founder's pick, continuity). One token flip changes the
default if design-partner daylight feedback demands it.

---

## 3. Semantic law (both modes)

- Meaning is fixed: **green = good, amber = caution, red = error/loss, grey = info**.
  The brand indigo NEVER carries one of these meanings.
- Each mode uses its own tuned pair: dark fills `#4cb782/#f2c94c/#eb5757` on dark
  surfaces; light uses darkened text `#2e9e68/#a77e0c/#d64545` on white so text
  passes AA. Same hue family, same meaning, adjusted for the surface.
- Status display = **soft tinted pill + darker same-hue text + icon + word**
  (e.g. `◆ Narrow`, `✓ Healthy`, `✕ Loss`). Never a raw color block, never color alone.
- Menu health mapping: healthy → success, narrow margin → warning, loss-making →
  danger. Money deltas: gains in success, declines in danger, with sign always.

## 4. Typography (Linear discipline)

- **Sans (everything)**: Inter → system stack. Display = same family at 650–700
  weight, `-0.015em` tracking. No serif display face in v2.
- Scale (`--text-*`): 2xs 11px · xs 12 · sm 14 · base 16 · lg 18 · xl 20 · 2xl 24 · 3xl 30.
- Money/KPI columns: `.nums-tabular` (tabular figures) — non-negotiable for finance
  tables. Hero money numbers: `--text-primary`, weight 700, tracking `-0.02em`.

## 5. Space, radius, depth, motion
- **Space**: 4px grid (`--space-1…8`: 4/8/12/16/24/32).
- **Radius**: card 12px (`--radius-card` — crisper than v1's 14), inner 8px, pills full.
- **Motion**: fast 150ms · med 200ms · slow 300ms; `--ease-snappy cubic-bezier(0.16,1,0.3,1)`.
- **Z-index ladder**: `--z-nav 40 · --z-overlay 60 · --z-modal 80 · --z-toast 100`.
- **Touch**: `--touch-target: 44px` minimum on every interactive element (320px phones).

## 6. Component standards (what "done" looks like)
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
  fixed neutral palette from a shared template module (migrated off inline
  `window.open` HTML strings — ROADMAP Phase 1 Epic 3).

## 7. Accessibility floor
WCAG AA in BOTH modes: body ≥4.5:1, status icon+word, 44px targets, `.focus-ring`
on every interactive, `prefers-reduced-motion` respected. All v2 token pairs are
pre-verified; any new token ships with its contrast note in this file.

## 8. Migration (v1 → v2, ROADMAP Phase 1 Epic 2) — additive, never big-bang
1. **Alias pass**: old token names (`--brand` gold, surfaces, semantics) re-pointed
   to v2 values in `index.css`; app is instantly re-skinned, zero JSX changes.
2. **Purge pass**: eliminate the ~494 hardcoded hex/rgba literals across 29 JSX
   files (top offenders: AddEditServiceModal 56, GrowTeamTab 51, SettingsModal 31,
   FormulasTab 31) onto tokens; confetti palettes + print-document strings move to
   shared modules. Guard test extended: **new hardcoded hex in JSX fails CI**.
3. **Light-mode rebuild**: delete the 412 `html.light` substring-override rules;
   `.light` becomes a clean token block (§2). Light-mode QA in every release note.
4. **Per-tab polish**: each tab gets a v2 pass against §6 with before/after
   screenshots in the release notes.
5. **Guard**: no hardcoded hex in components (rule 03); this file is the only place
   raw hex values are written down.
