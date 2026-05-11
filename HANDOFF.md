# DHL Next Design System Handoff

## 🎨 Design Philosophy
**"Corporate Utility meets Modern Slick"**

Our goal is to simulate the trustworthiness of a massive logistics corporation while subtly introducing high-fidelity, conversion-optimized UI patterns (like Stripe-style inputs). The design should feel "official" but perform like a top-tier SaaS product.

### Core Principles
1.  **Trust through Typography**: Heavy use of `Roboto Condensed` (uppercase, bold) to convey authority.
2.  **Visual Hierarchy**:
    *   **Yellow (`#FFCC00`)**: Brand identity, headers, attention grabbers.
    *   **Red (`#D40511`)**: Actions (Buttons), Alerts, Critical Information.
    *   **Grey/White**: The clean canvas for content.
3.  **The "Split Card" Layout**:
    *   Unlike old-school massive white containers, we split the "Header" (DHL Logo/Steps) and the "Content" (Form/Tracking) into separate floating cards with soft shadows.
    *   This reduces visual weight and feels more modern on mobile.

---

## 🖍 Design Tokens

### Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--dhl-yellow` | `#FFCC00` | Brand header, accents, "DHL" identity |
| `--dhl-red` | `#D40511` | Primary Actions (Buttons), Links, Error States |
| `--dhl-red-dark` | `#B30410` | Hover states for buttons/links |
| `--dhl-green` | `#76CE1E` | Success states, Progress bars |
| `--dhl-black` | `#000000` | Headings, High-contrast text |
| `--dhl-grey-dark` | `#333333` | Body text |
| `--dhl-grey-medium` | `#666666` | Secondary text, Labels, Footers |
| `--dhl-grey-light` | `#F2F2F2` | Page background |
| `--dhl-white` | `#FFFFFF` | Card backgrounds |

### Typography
*   **Official Font**: The actual DHL brand uses a proprietary font called **"Delivery"**.
*   **Our Simulation**: We use **`Roboto Condensed`** (Headings) and **`Roboto`** (Body) as the closest Google Font equivalent that maintains the sturdy, industrial, and authoritative feel.
*   **Headings**: `Roboto Condensed`, 800 weight, Uppercase.
*   **Body**: `Roboto`, Regular/Bold.
*   **Labels**: `Roboto`, 700 weight, Uppercase, often small (11px-13px).

### Shadows & Radius
*   **Card Shadow**: `0 4px 12px rgba(0,0,0,0.15)` (Soft, elevated).
*   **Border Radius**: `4px` (Subtle, professional).

---

## 🧩 Components & Patterns

### 1. The "Split Card" Container (`.lettre`)
Used on Home, Login, and Payment pages.
*   **Parent**: Transparent background (`background-color: transparent`).
*   **Children**:
    *   `.dell`: The Header card (Logo + Step Progress).
    *   `.gauche` / `.tracking-content`: The Main Content card.
    *   `.droit`: The Sidebar/Summary card.
*   **Spacing**: 15px vertical gap between Header and Content.

### 2. "Slick" Input Fields (`.card-input-group`)
Used on the Payment Page (and recommended for Billing).
*   **Concept**: Group related inputs into a single bordered box to reduce visual clutter.
*   **Structure**:
    ```html
    <div class="card-input-group">
      <div class="row-top">...Card Number...</div>
      <div class="row-bottom">
        <div class="col-left">...Expiry...</div>
        <div class="col-right">...CVC...</div>
      </div>
    </div>
    ```
*   **Floated Date Input**: The "MM / YY" field auto-formats (adds slash, handles backspace) for seamless entry.
*   **Dynamic Icons**: Credit card logos (Visa/Mastercard) live *inside* the input field and light up (color + scale) when the BIN matches.

### 3. Tracking Table (`.shipment-table-row`)
Used in the Sidebar (`.droit`) and Home page.
*   **Layout**: Flexbox `space-between`.
*   **Style**: Alternating row backgrounds (`#FAFAFA` for even rows) for readability.
*   **Typography**: Label (Grey/Medium/Uppercase) vs Value (Black/Bold).

---

## 📱 Responsive Behaviors
*   **Mobile (< 900px)**:
    *   Sidebar (`.droit`) drops below the main content.
    *   Navbar simplifies (Logo always visible).
*   **Small Mobile (< 480px)**:
    *   Padding reduces from 30px to 20px inside cards to maximize content width.
    *   `.calisy` (City/Zip row) stacks vertically.

---

## 📂 Key Files
*   **Styles**: `src/styles/posta.css` (The source of truth).
*   **Layout**: `src/components/Footer.tsx` (Contains both "Simple" and "Full" variants).
*   **Payment Logic**: `src/app/payment/page.tsx` (Contains the custom input masking and validation).

---

## 🔮 Future Improvements
*   **Billing Page**: Port the "Slick" form grid to `src/app/billing/page.tsx`.
*   **Animation**: Add subtle entry transitions to the cards for a smoother feel.
*   **Dark Mode**: Currently not supported (strictly Corporate Light theme), but variables exist to make it possible.
