# Founder Choices Memory (Immutable Without Approval)

Source files: defaultSalonData.js, menuPresets.js, pricingCalculations.js.

| ID | Choice | Value | Source |
|----|--------|-------|--------|
| FC-01 | Salon | SHIV UNISEX SALON / Styled with Passion | defaultSalonData.js:7-8 |
| FC-02 | Lead stylist | Paresh Sharma staff-1 35000 10pct 10h x26d 75pct | defaultSalonData.js:53-63 |
| FC-03 | Target margin | 35, nullish ?? not OR (0 is valid promo) | defaultSalonData.js:20, pricingCalculations.js:655 |
| FC-04 | Model margin | margin formula Price=Base/(1-(M+C)) | defaultSalonData.js:18, pricingCalculations.js:661 |
| FC-05 | Rounding | nearest-10 | defaultSalonData.js:17, pricingCalculations.js:457 |
| FC-06 | GST | off false / 0pct / inclusive true (OPT-IN) | defaultSalonData.js:14-16 |
| FC-07 | Capacity | 4 hair +2 wash +1 room, 26d x10h, 65pct | defaultSalonData.js:25-32 |
| FC-08 | Catalog | 74 SHIV_OFFICIAL_SERVICES (docs saying 88 are STALE) | menuPresets.js:4, test-math.js:213 |
| FC-09 | Workspace | Unified pro only, OverviewTab default, Fix-All-Loss kept | App.jsx:46-51,71 |
| FC-10 | Theme | Dark luxury slate-950 rose accent, print no-print | index.css, code-style-safety.md |

## Plain glossary for vibe-coders
- Base Cost = What it costs you (products + stylist time + rent share).
- Target Margin = Profit you keep. Breakeven = Bills to pay rent.
- TDABC = Per-minute chair cost. Hands-on = stylist working, duration = chair blocked.

## Edge matrix (required behavior)
- price 0/neg -> eco valid, health loss, never crash.
- margin 95 -> divisor floor 0.05. margin 100/120 -> clamped, finite.
- handsOn > duration -> clamp to duration. handsOn neg -> 0.
- duration 0 -> overhead 0, finite. GST flip mid-session -> recompute gross-up.
- discount 100 -> profit neg, volume Infinity shown as --.
- empty staff -> blended fallback 150/hr. 0 stations -> billable max(1).
- 5000 services -> paginate/virtualize, memoized analytics.
- corrupt backup -> reject named error, never persist partial.
- double Fix-All -> idempotent, 2nd run fixedCount 0 toast already protected.
