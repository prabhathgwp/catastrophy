# Catastrophy Brand Design System — Magazine & Cat Store

## Brand Personality
Playful, friendly, curious, warm, trustworthy, and modern — a recognizable cat lifestyle magazine first, with a calm, clearly separated Cat Store.

## Official Color Tokens
| Token | Light Mode | Dark Mode | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#FFF9F0` | `#1A1512` | Primary warm cream canvas |
| `--bg-secondary` | `#F5EBDD` | `#261F1A` | Secondary cream band / tinted surfaces |
| `--accent-primary` | `#F28B45` | `#F28B45` | Brand apricot-orange highlight |
| `--accent-strong` | `#C25614` | `#F7A163` | Accessible CTA / link orange (WCAG AA >= 4.5:1) |
| `--accent-secondary` | `#E9A18B` | `#E9A18B` | Warm terracotta-blush editorial accent |
| `--ink` | `#302820` | `#FFF9F0` | Primary espresso text |
| `--ink-secondary` | `#665D53` | `#C7BBB0` | Secondary readable body caption text (AA >= 5:1) |
| `--ink-muted` | `#80766B` | `#A99D90` | Subtle metadata & borders |
| `--card` | `#FFFFFF` | `#231D18` | Elevated card background |
| `--border` | `#E9DED0` | `#3B312A` | Soft warm border |

## Typography
- **Headings**: `'Baloo 2', 'Nunito', ui-rounded, 'SF Pro Rounded', system-ui, sans-serif` (friendly, rounded editorial personality)
- **Body**: `'DM Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (crisp, airy magazine readability)
- **Monospace**: `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace`

## Layout & Accessibility Rules
- 8px spacing scale, rounded cards (`18px–24px`), subtle warm shadows, restrained hover elevation (`<= 220ms`).
- Touch targets >= 44px height; `scroll-padding-top` & `scroll-padding-bottom` keep keyboard focus clear of sticky UI.
- Strict `@media (prefers-reduced-motion: reduce)` support.
- Real Pexels cat photography with `width`/`height` aspect ratios, `loading="lazy"` below the fold, `fetchpriority="high"` on hero LCP image, and transparent photographer attribution.
