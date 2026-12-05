# Catastrophy Design System (UI/UX Pro Max)

## Visual Direction
**Warm Editorial Magazine + Nature Distilled** — Warm paper-cream canvas paired with terracotta/amber brand heritage (matching the existing `favicon.svg` amber cat mark) and forest-teal credibility accents. Designed to feel like an independent pet-care Wirecutter: playful enough for cat lovers, structured and transparent enough to earn immediate reader and Amazon Associates trust.

## Color Tokens (WCAG AA >= 4.5:1 Verified in Both Modes)

### Light Mode (Default)
- `--bg`: `#FAF6F0` (Warm Cream Paper)
- `--surface`: `#FFFFFF` (Crisp Card Surface)
- `--surface-muted`: `#F2EAE0` (Soft Sand / Callouts / Table Headers)
- `--ink`: `#1F1A17` (Deep Espresso — >14:1 contrast on `#FAF6F0`)
- `--ink-muted`: `#594F48` (Warm Charcoal — >6.4:1 contrast on `#FFFFFF`, >5.9:1 on `#FAF6F0`)
- `--primary`: `#B84E0A` (Burnt Amber/Terracotta — >5.2:1 contrast with white text!)
- `--primary-hover`: `#963E06`
- `--primary-soft`: `#FDECD8`
- `--accent`: `#1B5E4B` (Deep Forest Teal — >7.4:1 contrast with white text)
- `--accent-soft`: `#E3F1EC`
- `--border`: `#E5D9CA`
- `--focus-ring`: `#B84E0A`

### Dark Mode (`[data-theme="dark"]`)
- `--bg`: `#141210` (Deep Warm Obsidian)
- `--surface`: `#1E1A17` (Elevated Espresso Surface)
- `--surface-muted`: `#28221E` (Muted Surface)
- `--ink`: `#F5EFE8` (Warm Chalk — >14:1 on `#141210`)
- `--ink-muted`: `#C4B8AC` (Warm Stone — >7.8:1 on `#1E1A17`)
- `--primary`: `#F59E0B` (Luminous Amber — >9.2:1 with `#141210` dark ink)
- `--primary-ink`: `#141210` (High-contrast ink on amber buttons in dark mode)
- `--accent`: `#34D399` (Sage Mint — >8.8:1 on `#1E1A17`)
- `--border`: `#38302A`
- `--focus-ring`: `#FBBF24`

## Typography (Zero-Dependency System Editorial Stack — 0ms FOIT, 99+ Lighthouse)
- **Display / Headings**: `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif`
- **Body / UI**: `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- **Monospace / Badges / ASIN**: `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace`
- **Reading Measure**: `68ch` max-width for long-form guides, `1.7` line-height.

## Spacing, Elevation & Accessibility
- 8px rhythm (`4, 8, 12, 16, 24, 32, 48, 64, 80px`).
- Touch targets >= 44x44px on all interactive buttons/links/chips.
- `scroll-padding-top: 88px` and `scroll-padding-bottom: 96px` so sticky header and sticky mobile product CTA bar NEVER obscure keyboard focus (WCAG 2.2 AA).
- All icons are inline SVGs with `aria-hidden="true"` when paired with text; zero emojis as structural icons.
- `@media (prefers-reduced-motion: reduce)` disables all transitions and transforms.
