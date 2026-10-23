# Rule 03 — Design System Law (Atelier Obsidian / Alabaster)

> Canonical spec: [docs/DESIGN-SYSTEM.md](../../docs/DESIGN-SYSTEM.md). Tokens live
> in `src/index.css` `:root` (+ `.light` override). Benchmark: world top-5 apps.

1. **Tokens only**: no hardcoded hex/rgba in components. Use `var(--…)` tokens or
   the Tailwind classes already mapped to the custom scale (`--color-*` in index.css).
   New colour needs = new token in index.css + DESIGN-SYSTEM.md entry, never inline hex.
2. **Brand**: gold `--brand: #e5b842` is THE accent (FC-10 corrected — rose is
   loss-semantics only, never decorative). Light mode uses `--brand: #d97706`.
3. **Status = icon + word** in success/warning/danger/info semantics; never colour
   alone (visual-hierarchy rule still applies, now token-backed).
4. **Interactive elements**: minimum 44px touch target (`--touch-target`); new
   buttons/links/inputs carry the `.focus-ring` utility (keyboard a11y).
5. **Numbers = money**: tabular figures via `.nums-tabular` on all price/cost/KPI
   columns so digits align (finance-app table stakes).
6. **Motion**: 150/200/300ms tokens, `--ease-snappy`; respect `prefers-reduced-motion`;
   no animation may block interaction (Linear-grade restraint).
7. **Surfaces follow the depth ladder**: canvas → card → panel → overlay
   (`--bg-canvas/-1/-2/-3/-overlay`). Elevation by shadow+light, not new hues.
8. **Charts** use the `--chart-1…5` ramp, never ad-hoc colours.
9. **Print**: `.no-print` rules must survive every change; rate-card printing is a
   paying feature.
10. Redesigns roll out in the phased track (DESIGN-SYSTEM §Rollout) — additive
    tokens first, component normalization second, per-tab polish third. Never a
    big-bang restyle in one PR.
