# CLAUDE.md

## Project Overview

**Ice Station Zebra (isz.one)** is a static HTML/CSS marketing website for Ice Station Zebra LLC, a challenge coin manufacturing and security consulting business based in Pittsburgh, PA. The site showcases coin products, explains the ordering process, and provides company/founder information.

## Repository Structure

```
isz.one/
├── assets/
│   └── css/
│       └── style.css           # Single minified CSS file (all styles)
├── index.html                  # Homepage (hero, featured coins, CTA)
├── gallery.html                # Coin image gallery (Squarespace CDN images)
├── process.html                # 5-step ordering process, specs table, FAQ
├── about.html                  # Company info, founder bio (Timothy E. Reed, CPP)
├── custom-order.html           # Custom order form (Google Forms integration)
└── CLAUDE.md                   # This file
```

## Technology Stack

- **HTML5** - Semantic markup, no templating engine
- **CSS3** - Custom properties, Grid, Flexbox, animations, responsive design
- **Minimal JavaScript** - Static pages. `assets/js/` holds three.js (gallery showroom), `hero-motion.js` (homepage particle field) and `whats-new.js` (homepage strip). Pages must work with JS off.
- **No build system** - No package.json, bundler, or compilation step
- **No backend** - Static files only; forms use Google Forms externally

## Development Workflow

### Running Locally

Open any HTML file directly in a browser, or use any static file server:

```bash
python3 -m http.server 8000
# Then visit http://localhost:8000
```

No build, install, or compilation steps are required.

### Deployment

The site can be deployed to any static hosting platform (GitHub Pages, Netlify, Vercel, etc.) by serving the repository root directory as-is.

## Design System & CSS

All styles live in `assets/css/style.css` (minified, single line).

### Color Palette (CSS Custom Properties)

Arctic-hybrid palette: cold midnight base + Electric Fade cyan as the dominant accent, with gold retained as the premium/coin accent layer. Aligns to the official ISZ Brand Guidelines (Midnight Signal Blue, Signal White, Electric Fade) while keeping gold for the storefront's coin-metal feel.

| Variable           | Value     | Usage                                         |
|--------------------|-----------|-----------------------------------------------|
| `--primary-navy`   | `#0A3D5C` | Deep arctic blue (button/gradient base)       |
| `--bright-blue`    | `#00A4CC` | Electric Fade — headings, links, primary accent |
| `--dark-bg`        | `#0B1F33` | Midnight Signal Blue — page background         |
| `--card-bg`        | `#13283F` | Raised midnight — card/section backgrounds     |
| `--accent-gold`    | `#D4AF37` | Gold accent — taglines, coin titles, trim      |
| `--text-light`     | `#F6F7F8` | Signal White — primary text color              |
| `--text-muted`     | `#A9B1B7` | Static Grey — secondary/muted text             |
| `--border-color`   | `#27415C` | Arctic borders and dividers                    |

Deep anchor `#081826` (navbar/footer) sits outside the variable system and is intentional. The security assessment tool was removed on 2026-11-07. Security tools belong to The Reed Group, not ISZ.

### Key CSS Components

- `.navbar` - Sticky top nav with gradient background and blur backdrop
- `.hero` - Full-width hero sections with gradient backgrounds
- `.btn` / `.btn-primary` / `.btn-secondary` / `.btn-outline` / `.btn-large` - Button system
- `.coin-grid` / `.coin-card` - Grid layout for coin cards
- `.gallery-grid` / `.gallery-item` - Image gallery with hover overlays
- `.process-timeline` / `.process-step` / `.process-number` - Numbered process steps
- `.footer` / `.footer-content` / `.footer-section` - Grid-based footer
- `.container` - Max-width 1200px centered wrapper

### Responsive Breakpoint

Single breakpoint at `768px` for mobile. Below this width:
- Navigation gaps reduce, font size shrinks
- Hero grid collapses to single column
- Buttons become full-width
- Gallery grid uses smaller minimums
- Process steps stack vertically

## Page Structure Conventions

Each HTML page follows this structure:
1. `<!DOCTYPE html>` declaration
2. `<head>` with charset, viewport, title, stylesheet link
3. `<nav class="navbar">` - Consistent navigation across all pages (active page marked with `class="nav-link active"`)
4. `<section class="hero">` - Page header/hero
5. Content sections (page-specific)
6. `<section class="cta-section">` - Call-to-action before footer
7. `<footer class="footer">` - Consistent footer with company info, quick links, shop links

### Navigation Links (5 pages)

| Label        | File              | Description                  |
|--------------|-------------------|------------------------------|
| Home         | `index.html`      | Landing page                 |
| Gallery      | `gallery.html`    | Coin image showcase          |
| How It Works | `process.html`    | Ordering process & specs     |
| About        | `about.html`      | Company & founder details    |
| Custom Order | `custom-order.html` | Order form (CTA-styled link) |

## What's New strip

`index.html` shows the newest Shopify product and newest ISZ Dispatch issue, read from `assets/data/whats-new.json`. The `whats-new` GitHub Action refreshes that file every 6 hours (`.github/scripts/update-whats-new.mjs`). Shopify needs no setup. The Dispatch item needs a `BEEHIIV_API_KEY` repo secret or a `BEEHIIV_RSS_URL` repo variable, otherwise the last saved issue stays. If the file fails to load, static links in the HTML remain.

## External Services

- **Shopify Store**: `https://shop.isz.one/` - E-commerce storefront
- **Google Forms**: Used for custom order submissions (form ID placeholder: `YOUR_FORM_ID_HERE`)
- **Squarespace CDN**: Gallery images hosted externally (`images.squarespace-cdn.com`)
- **LinkedIn**: Company page at `linkedin.com/company/ice-station-zebra-llc`
- **Portfolio**: `icestationzebra.myportfolio.com` - Full portfolio gallery

## Known Issues & Notes

- **Missing local assets**: `assets/images/logo.png` and `assets/images/favicon.png` are referenced in HTML but not present in the repository. Images are served from external CDN.
- **Google Form placeholder**: `custom-order.html` contains `YOUR_FORM_ID_HERE` as a placeholder form URL that needs to be replaced with the actual Google Form ID.
- **Mixed formatting**: `index.html` and `gallery.html` have indented/formatted HTML. `about.html`, `process.html`, and `custom-order.html` are minified (single-line HTML).
- **No `.gitignore`**: The repository has no `.gitignore` file.

## Git Conventions

Commit messages follow the pattern: `Add <thing> with <description>` or `Create <thing>`.

Examples from history:
- `Create index.html`
- `Add initial CSS styles for the application`
- `Add initial gallery.html with complete structure`
- `Add about.html with company information and details`

## Coding Conventions

- **Font stack**: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter Tight', sans-serif`
- **Border radius**: `4px` consistently (no rounded corners)
- **Transitions**: Use `var(--transition)` (`all 0.3s ease`)
- **Gradients**: `linear-gradient(135deg, ...)` used throughout for backgrounds
- **Inline styles**: Some pages use inline `style` attributes for one-off layout adjustments (padding, margins, grid definitions)
- **External links**: Always use `target="_blank"` for links to external sites
- **Contact email**: `sales@isz.one` (used site-wide)
