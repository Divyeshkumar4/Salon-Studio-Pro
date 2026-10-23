# Design System — "Atelier Obsidian" (dark) / "Alabaster" (light)

> The official UI/UX law of Salon Studio Pro. Tokens live in `src/index.css`
> (`:root` + `.light`). Engineering rule: [`.agents/rules/03-design-system.md`](../.agents/rules/03-design-system.md).
> **Benchmark: world top-5 apps** (below). Brand heritage preserved per
> founder-choice FC-10 (corrected: gold accent, D-06).

---

## 1. Benchmark — what we take from the world's top 5

| # | App | What we take | Where it shows |
|---|-----|--------------|----------------|
| 1 | **Linear** | Dark surface depth-ladder, border craft, motion restraint, speed *feeling* | Canvas→card→panel→overlay tiers; 150–300ms easings; nothing decorative moves |
| 2 | **Stripe Dashboard** | Typographic data hierarchy, semantic colour discipline, generous whitespace | KPI heroes, right-aligned tabular money columns, one accent (gold) not five |
| 3 | **Apple (iOS HIG)** | 44px touch targets, tactile controls, focus/depth physics, SF-style numerals | `--touch-target: 44px`, `.focus-ring`, tabular figures, bottom-sheet mobile modals |
| 4 | **Notion** | Calm neutral canvas, content-first, chrome recedes | Obsidian canvas stays quiet; content owns the contrast; muted chrome tokens |
| 5 | **WhatsApp** | India-market familiarity: instant green confirmations, bottom sheets, friendly microcopy | Success toasts, mobile dock, plain-language finance copy |

**One-line identity**: a dark-luxury atelier where every rupee is typeset like
jewelry — calm surfaces, gold accents, numbers you can trust at a glance.

---

## 2. Colour tokens — DARK (default, `:root`)

### Surfaces (depth ladder — Linear)
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#07080c` | App background (deepest) |
| `--bg-surface-1` | `#0d0f16` | Cards |
| `--bg-surface-2` | `#12141d` | Panels, wells |
| `--bg-surface-3` | `#181b27` | Raised controls, hover fills |
| `--bg-overlay` | `rgba(11,13,19,0.92)` | Modals, popovers |

### Text
| Token | Value | Role |
|---|---|---|
| `--text-primary` | `#ffffff` | Headlines, money figures |
| `--text-secondary` | `#94a3b8` | Body, labels |
| `--text-muted` | `#64748b` | Captions, footnotes |

### Borders & lines
| Token | Value |
|---|---|
| `--border-subtle` | `rgba(255,255,255,0.07)` |
| `--border-strong` | `rgba(255,255,255,0.14)` |
| `--border-gold` | `rgba(229,184,66,0.35)` |

### Brand — GOLD (the only accent)
| Token | Value | Role |
|---|---|---|
| `--brand` | `#e5b842` | Primary actions, hero numbers, active states |
| `--brand-hover` | `#f0c355` | Hover lift |
| `--brand-deep` | `#8c6712` | Pressed, gradients |
| `--brand-soft` | `rgba(229,184,66,0.12)` | Tinted fills (chips, selected rows) |
| `--brand-line` | `rgba(229,184,66,0.35)` | Accent borders |
| Ramp | `gold-100 #fdf8eb · 200 #fbedc5 · 300 #f7db91 · 400 #f0c355 · 500 #e5b842 · 600 #bf9124 · 700 #8c6712` | Charts, hover states |

### Semantics (icon + word always — never colour alone)
| Token | Value | Meaning |
|---|---|---|
| `--success` | `#34d399` (emerald-400) | Profit / healthy / synced |
| `--warning` | `#fbbf24` (amber-400) | Thin margin / caution / overhead |
| `--danger` | `#fb7185` (rose-400) | Loss / below cost / error — **rose is semantic, never decorative** |
| `--info` | `#94a3b8` (slate-400) | Neutral information |
| `-*-soft` / `-*-line` | `color-mix()` tints (12%/32%) | Backgrounds & borders per severity |

### Elevation & special
| Token | Value |
|---|---|
| `--shadow-card` | `0 1px 2px rgba(0,0,0,0.4), 0 12px 32px -14px rgba(0,0,0,0.65)` |
| `--shadow-gold-glow` | `0 0 25px -4px rgba(229,184,66,0.28)` |
| `--inner-highlight` | `inset 0 1px 0 0 rgba(255,255,255,0.055)` |
| `--focus-ring` | `0 0 0 2px var(--bg-canvas), 0 0 0 4px 55% brand` (see index.css) |

### Charts ramp (data-viz)
`--chart-1 var(--brand)` · `--chart-2 #38bdf8` (sky) · `--chart-3 #34d399` (emerald)
· `--chart-4 #a78bfa` (violet) · `--chart-5 #fb7185` (rose)

---

## 3. Colour tokens — LIGHT ("Alabaster", `.light`, Stripe/Linear snow)
Canvas `#f8fafc` · card `#ffffff` · panel `#f1f5f9` · raised `#e2e8f0` ·
overlay `rgba(255,255,255,0.98)` · text `#0f172a / #475569 / #64748b` ·
brand `#d97706` (hover `#b45309`, deep `#78350f`) · success `#047857` ·
warning `#b45309` · danger `#be123c`. Full set in `index.css` `.light` block.
Light mode is token-complete; component audit pass is a roadmap item.

## 4. Typography (Stripe discipline)
- **Sans (UI)**: Plus Jakarta Sans → Inter → system. **Display**: Fraunces (serif,
  luxury headings only). **Mono**: Inter Tight.
- Scale (`--text-*`): 2xs 11px · xs 12 · sm 14 · base 16 · lg 18 · xl 20 · 2xl 24 · 3xl 30.
- Money/KPI columns: `.nums-tabular` (tabular figures) — digits align; non-negotiable
  for finance tables. Headline tracking `--tracking-heading: -0.015em`.

## 5. Space, radius, depth, motion
- **Space**: 4px grid (`--space-1…8`: 4/8/12/16/24/32).
- **Radius**: card 14px (`--radius-card`), inner 10px (`--radius-inner`), pills full.
- **Motion**: fast 150ms · med 200ms · slow 300ms; `--ease-snappy cubic-bezier(0.16,1,0.3,1)`,
  `--ease-standard cubic-bezier(0.2,0.8,0.2,1)`. Respect `prefers-reduced-motion`.
  Nothing decorative ever animates more than once.
- **Z-index ladder**: `--z-nav 40 · --z-overlay 60 · --z-modal 80 · --z-toast 100`.
- **Touch**: `--touch-target: 44px` minimum on every interactive element (320px phones).

## 6. Component standards (what "done" looks like)
- **Buttons**: primary = brand fill (gold, ink text for contrast) · secondary =
  `--bg-surface-3` + border-subtle · ghost = text-only · destructive = danger fill.
  Sizes: sm 36px / md 40px / lg 44px. All carry `.focus-ring`.
- **Cards**: `--surface-card` + border-subtle + `--radius-card` + `--shadow-card`;
  ONE hero card per tab (visual-hierarchy rule).
- **Inputs**: label above, 44px height, focus ring on focus-visible, helper text in
  `--text-muted`; errors in danger + icon + words.
- **Tables**: header `--text-secondary` 12px uppercase tracking; rows hover
  `--bg-surface-2`; money right-aligned `.nums-tabular`; status = badge (icon+word).
- **Modals**: desktop centered `--bg-overlay`; mobile bottom-sheet (existing pattern).
- **Toasts**: max 4, icon + word + optional action (existing Toast.jsx is canonical).
- **Empty states**: icon + one-line plain meaning + ONE next-step CTA. Never blank.
- **Skeletons**: `TabLoadFallback` pulse pattern is canonical for any lazy load.
- **Charts**: 5-color ramp only; direct labels beat legends; tabular numbers.

## 7. Accessibility floor
WCAG AA: body text ≥4.5:1 (all text tokens pass on their surfaces), status always
icon+word, 44px targets, `.focus-ring` on every interactive, motion respects
`prefers-reduced-motion`, contrast checked in BOTH themes.

## 8. Rollout (additive — never a big-bang restyle)
- **Phase A (done)**: token completion in `:root` (focus ring, chart ramp, type/z
  scale, touch target) + utility classes `.focus-ring` / `.nums-tabular`.
- **Phase B (ROADMAP Phase 1 window)**: component normalization — buttons, inputs,
  badges, tables across tabs move fully onto tokens; no visual breakage, gates green.
- **Phase C (ROADMAP Phase 2 window)**: per-tab polish pass against §6 checklists +
  light-mode audit; visual QA screenshots attached to the release notes.
- **Guard**: no hardcoded hex in new components (rule 03); DESIGN-SYSTEM.md is the
  only place raw hex values are written down.
