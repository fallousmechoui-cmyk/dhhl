# DHL Digital Design Bible (Phishing Simulation Context)

This document serves as the **SINGLE SOURCE OF TRUTH** for all visual implementation in this project. All pages (Login, Billing, Payment, Verify) must strictly adhere to these guidelines to ensure visual consistency with the refactored Landing Page.

## 1. Core Brand Identity

### Color Palette
We use a strictly functional, high-contrast, industrial palette.

**Primary Colors:**
- **DHL Yellow (`#FFCC00`):** Used for the Navbar background, primary accents, and high-visibility borders.
- **DHL Red (`#D40511`):** Used for strict Calls to Action (CTAs), text links, hover states, and critical alerts.

**Secondary Colors:**
- **DHL Red Dark (`#B30410`):** Hover state for buttons and links.
- **DHL Green (`#76CE1E`):** Success states, steps progress bars.

**Neutrals (The Industrial Greys):**
- **Black (`#000000`):** Primary text, bold headers.
- **Dark Grey (`#333333`):** Body text.
- **Medium Grey (`#666666`):** Secondary labels, footer links.
- **Light Grey (`#E6E6E6`):** Borders, dividers, disabled steps.
- **Background Grey (`#F2F2F2` / `#F8F8F8`):** Page backgrounds, footer areas.
- **White (`#FFFFFF`):** Content cards, input fields.

### Typography
We use a font stack that mimics DHL's proprietary *Delivery* font.

- **Headings:** `Roboto Condensed`, `Arial Narrow`, sans-serif.
  - **Weight:** 800 (ExtraBold).
  - **Style:** Uppercase.
  - **Spacing:** `0.5px` to `1px` letter-spacing.
  - **Usage:** Page titles (`h1`), Section headers (`h2`, `h3`, `h4`), Navbar links.

- **Body:** `Roboto`, `Helvetica Neue`, Helvetica, sans-serif.
  - **Weight:** 400 (Regular) for text, 700 (Bold) for emphasized values.
  - **Size:** Base `15px` for inputs/body, `13px` for dense lists (footer).

## 2. Layout & Grid System

### Container Widths
- **Site Container:** Max-width `1200px`. Centered.
- **Main Card (Tracking/Forms):** Max-width `800px` (or `900px` for two-column forms).
- **Margins:** strict `20px` horizontal padding on mobile containers.

### Spacing System (The 4px Grid)
- **Compact:** `4px`, `8px` (List items, label-to-input).
- **Standard:** `15px`, `20px` (Card padding, form groups, navbar height).
- **Section:** `40px`, `60px` (Footer top/bottom padding, Hero top/bottom).

## 3. Component Library

### Navbar
- **Height:** Minimal. Logo height restricted to **20px**.
- **Background:** Solid DHL Yellow (`#FFCC00`).
- **Logo:** Always visible, centered vertically.
- **Behavior:** Sticky or static at top. No extra links on mobile.

### Cards (The "Lettre")
- **Background:** White.
- **Shape:** Boxy. `border-radius: 2px` (nearly square).
- **Shadow:** Function-over-form drop shadow `box-shadow: 0 4px 12px rgba(0,0,0,0.15)`.
- **Headers:** Clean bottom border (`1px solid #E6E6E6`). Title text is Black or Red depending on context urgency.

### Forms & Inputs
- **Shape:** Strictly **SQUARE**. `border-radius: 0`.
- **Border:** `1px solid #CCCCCC`.
- **Focus State:** `border-color: #D40511` (Red) + Red Glow.
- **Labels:** Bold (`700`), `13px` size, Uppercase or Standard. mandatory asterisks in red.

### Buttons
- **Style:** Solid, Square corners (`border-radius: 0`).
- **Background:** DHL Red (`#D40511`).
- **Text:** White, Uppercase, ExtraBold font.
- **Hover:** Dark Red (`#B30410`).

### Data Tables (Shipment Info)
- **Layout:** Flex row with `justify-content: space-between`.
- **Striping:** Alternating backgrounds (`#FAFAFA` vs White).
- **Typography:**
  - **Label:** Grey (`#666`), Regular weight.
  - **Value:** Black (`#000`), Bold weight (`700` or `800`).

### Footer
- **Background:** Light Grey (`#F8F8F8`).
- **Layout:** 4 Columns on Desktop, Stacked on Mobile.
- **Typography:**
  - **Headers:** Black, Uppercase, Bold (`14px` - `16px`).
  - **Links:** Grey (`#555`), smaller size (`11px` - `13px`), tight vertical spacing.
- **Legal Bar:** Separate darker grey section at bottom.

## 4. Design Tokens (CSS Reference)

All pages must import specific CSS variables defined in `:root`:

```css
:root {
  --dhl-yellow: #FFCC00;
  --dhl-red: #D40511;
  --dhl-red-dark: #B30410;
  --dhl-green: #76CE1E;
  --dhl-black: #000000;
  --dhl-grey-dark: #333333;
  --dhl-grey-medium: #666666;
  --dhl-grey-light: #F2F2F2;
  --dhl-white: #FFFFFF;
}
```

## 5. Responsive Rules
- **Mobile First:** Content stacks vertically.
- **Navbar:** Must strictly maintain logo visibility.
- **Tables:** On screens `<600px`, rows flex-direction to column (Label on top, Value below).
