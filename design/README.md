# imgpxlai — Google Stitch Design System & Screen Exports

## 1. Purpose
This directory contains the original, unmodified **Google Stitch** design exports for **imgpxlai** ("Transform Your Images. Powered by AI."). It serves as the **single source of truth for visual appearance, layout, and UI/UX** during frontend development.

- **Export Source:** `stitch_imgpxlai_saas_design_system.zip`
- **Total Files Imported:** 15 original files (1 design system Markdown + 14 HTML screen exports)
- **Documentation Added:** `README.md`, `DESIGN_MAPPING.md`

---

## 2. Design System Reference
The primary visual design system specification is [imgpxlai_design_system.md](./imgpxlai_design_system.md).

### Key Visual Tokens
- **Theme:** Dark-first (`#09090B` base canvas, `#111113` sidebars/chrome, `#18181B` cards/panels, `#202024` elevated surfaces)
- **Borders:** Crisp `1px` hairline borders (`#27272A`, `#3F3F46` on hover)
- **Brand Accents:** Primary Purple (`#8B5CF6`), Secondary Indigo (`#6366F1`), Accessible Primary (`#6D3BD7`), Accent Cyan (`#22D3EE`)
- **Semantic Status:** Success (`#22C55E`), Warning (`#F59E0B`), Error (`#EF4444`)
- **Typography:** `Space Grotesk` (headings/display) and `Inter` (body/UI), with `tabular-nums` for credits, dimensions, file sizes, and prices.

---

## 3. Complete Imported File Inventory

| # | Folder / File | Screen / Purpose | Lines |
|---|---|---|---|
| 0 | `imgpxlai_design_system.md` | Core Design System specification | 237 |
| 1 | `landing_page/code.html` | Public Landing Page | 863 |
| 2 | `login_and_registration/code.html` | Google OAuth Sign In / Registration | 249 |
| 3 | `user_dashboard/code.html` | Protected User Dashboard | 560 |
| 4 | `unified_image_editor_workspace/code.html` | Unified Image Editor Workspace | 375 |
| 5 | `ai_background_remover/code.html` | AI Background Remover Tool | 331 |
| 6 | `image_resizer/code.html` | Image Resizer Tool | 301 |
| 7 | `image_compressor/code.html` | Image Compressor Tool | 311 |
| 8 | `image_filters_and_adjustments/code.html` | Image Filters & Adjustments Tool | 313 |
| 9 | `image_format_converter/code.html` | Image Format Converter Tool | 303 |
| 10 | `my_images_and_history/code.html` | My Images & Processing History | 385 |
| 11 | `pricing_and_buy_credits/code.html` | Pricing & Buy Credits | 339 |
| 12 | `payment_history/code.html` | Payment History | 284 |
| 13 | `profile_and_settings/code.html` | Profile & Settings | 324 |
| 14 | `application_states_and_dialogs/code.html` | Shared UI States, Skeletons & Dialogs | 340 |

---

## 4. External Dependencies & Assets Found in Exports

All 14 HTML files are standalone prototypes that rely on the following external CDNs and hosted assets:

1. **Tailwind CSS CDN (`https://cdn.tailwindcss.com`):** Used with inline `<script>tailwind.config = { ... }</script>` blocks. *Must be replaced with a proper local Tailwind CSS + PostCSS/Vite setup during React implementation.*
2. **Google Fonts (`https://fonts.googleapis.com`):** Loads `Space Grotesk` and `Inter`.
3. **Material Symbols Outlined (`https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined...`):** Used for all UI icons in the HTML prototypes. *During React implementation, either install `@material-symbols/font-400` / Google Fonts or map to `lucide-react` as specified in `PRD.md`.*
4. **Sample Images (`https://lh3.googleusercontent.com/aida/...`):** Google-hosted placeholder/sample images used in hero demos, editor canvases, and history thumbnails. *Do not rely on these external URLs in production; replace with local assets or Cloudinary-hosted demo assets.*

---

## 5. Known Design Limitations & Missing Screens

- **Missing Public Pages (defined in `PRD.md`):**
  - Tools Overview Page (`/tools`)
  - About Page (`/about`)
  - Legal Pages (`/privacy`, `/terms`, `/refund-policy`)
  - 404 Not Found Page (`*`)
- **Responsive Mobile Editor:** The 3-column editor layout in the HTML prototypes will require adapting the left tool rail and right inspector panel into mobile-friendly tabs or bottom sheets during React implementation.
- **Static Sample Data:** All credit balances, image histories, and payment tables contain hardcoded sample data.

---

## 6. Future Implementation Rules

1. `PRD.md` is the source of truth for product functionality, business rules, and technical requirements.
2. The `design` folder is the source of truth for visual appearance and UI/UX.
3. `imgpxlai_design_system.md` is the primary visual design system reference.
4. Use React.js with JavaScript, Vite, and Tailwind CSS.
5. Convert exported HTML into reusable React components during frontend development.
6. Preserve the original Google Stitch design as closely as possible.
7. Do not unnecessarily redesign screens.
8. Reuse common layouts, navigation, buttons, cards, and editor components.
9. Use a shared editor layout for all five image editing tools.
10. Replace static sample data with real application data during backend integration.
11. Maintain responsive behavior and accessibility.
12. Do not blindly copy CDN dependencies or inline scripts into production code.
13. Ask for approval before making significant design or architectural changes.
