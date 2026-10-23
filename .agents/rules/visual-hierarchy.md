# Visual Hierarchy & Findability Rules

> **Exact colours live in [docs/DESIGN-SYSTEM.md](../../docs/DESIGN-SYSTEM.md)
> (v2 "Graphite/Paper" tokens, `src/index.css` `:root` + `.light`). This file
> defines hierarchy; that file defines colour values. Never hardcode hex
> (rule 03).**

> Users once reported: "everything looks the same, hard to find important
> information." Root cause was over-unification — every card, header, KPI, and
> CTA spoke in the same voice at the same size. This file is the contract that
> keeps hierarchy. In v2 the voice is Linear-grade: quiet graphite chrome, ink
> numbers, one indigo accent for actions.

## 1. The One-Hero Rule (mandatory per tab)

Every tab answers exactly ONE money question first. That answer is the **hero**:
render it with `.kpi-hero` / `.kpi-hero-sm` (Inter 700, tabular figures,
`--text-primary` ink), status-colored only when it IS a status (loss/profit —
then the semantic token applies to a small badge/delta beside it, and the number
itself stays ink). All other numbers on the tab step down to `text-xl` or smaller.

| Tab | Hero answer | Class |
| :--- | :--- | :--- |
| Services Matrix | Count below cost (+ ₹ leaking/mo) | `.kpi-hero-sm` + warning/danger badge |
| Overview | Menu health % + count needing fix | existing ring + `.h-kicker__count` |
| Daily Business | Today's profit kept | `.kpi-hero-sm` in `.anchor-card` panel |
| Fixer bar (Services) | Counts + dominant fix | `.anchor-card` + `.btn-dominant` |
| Menu / Grow / Expenses / Staff / Products / Tools | Header kicker + key count | `.h-kicker` |

## 2. Section Kickers (landmarks, not decoration)

Every scannable section opens with `.h-kicker`: brand-soft index chip
(`.h-kicker__index`, e.g. `01`), uppercase label, optional live count
(`.h-kicker__count`). Eyes jump kicker → kicker instead of crawling cards.
Never use a kicker without a label; never use two kickers adjacently.

## 3. Anchor Cards & Dominant CTA

The tab's primary card gets `.anchor-card` (brand-line top rule, stronger border).
Its money action gets `.btn-dominant` (52px, 14px, full-width on phones) and
sits adjacent to the hero — never below secondary buttons. Exactly ONE
dominant CTA per tab region (see action hierarchy in `src/index.css`).

## 4. Lead vs Supporting Values

Inside cards, the primary value uses `.stat-lead` (larger); context uses
`.stat-sub` (11px muted). Loss rows additionally get `.row-alert` (directional
tint), never color alone — status always pairs icon + word (Loss/Narrow/Healthy)
for color-blind safety.

## 5. Forbidden Regressions

- Restoring identical `text-lg font-black` headers on every tab.
- Same-size/same-border KPI boxes with no hero.
- Same-weight competing CTAs in one region.
- Color-only status (no icon + word).
- New hues outside the v2 token system (indigo brand + the green/amber/red
  semantic family + neutral greys).
- Brand-colored money numbers — hero figures are always ink (v2 DNA law #1).
