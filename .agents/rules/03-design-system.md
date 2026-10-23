# Rule 03 — Design System Law (v2 "Graphite/Paper", Linear-derived)

> Canonical spec: [docs/DESIGN-SYSTEM.md](../../docs/DESIGN-SYSTEM.md). Tokens live
> in `src/index.css` `:root` (dark, default) + `.light` (light). Origin and law:
> [ADR-0007](../../docs/adr/0007-design-system-v2-linear.md), FC-17.

1. **Tokens only**: no hardcoded hex/rgba in components. Use `var(--…)` tokens or
   Tailwind classes mapped to the custom scale. New colour need = new token in
   index.css + DESIGN-SYSTEM.md entry, never inline hex. The guard suite fails CI
   on NEW hardcoded hex in JSX (added in Phase 1 Epic 2).
2. **Brand**: indigo `--brand: #5e6ad2` is THE accent — actions, active states,
   links, selection only. It never means success and never colors money numbers.
   **Money/KPI numbers are ink** (`--text-primary`), always.
3. **Status = icon + word** in success/warning/danger/info semantics; never colour
   alone. Semantics are a separate family from brand (§3 of the spec), tuned per
   mode (`--success/--warning/--danger/--info` + `-*-soft`).
4. **Interactive elements**: minimum 44px touch target (`--touch-target`); new
   buttons/links/inputs carry `.focus-ring`.
5. **Numbers = money**: `.nums-tabular` on all price/cost/KPI columns.
6. **Motion**: 150/200/300ms tokens, `--ease-snappy`; respect
   `prefers-reduced-motion`; no animation blocks interaction.
7. **Surfaces follow the depth ladder**: canvas → card → panel → raised → overlay
   with hairline borders (`--border-subtle/strong`). Elevation by shadow+borders,
   never by new hues.
8. **Charts** use `--chart-1…5` only, never ad-hoc colours.
9. **Print**: `.no-print` rules must survive every change; print documents use the
   shared neutral print template module (no inline HTML-string palettes).
10. **Light mode is first-class**: both modes generated from the same token names;
    adding `html.light` substring-override CSS rules is forbidden (v1's 412-rule
    override layer is being deleted — don't rebuild it).
11. Redesigns roll out per DESIGN-SYSTEM §8 (alias → purge → light rebuild →
    per-tab polish), never a big-bang restyle in one PR.
