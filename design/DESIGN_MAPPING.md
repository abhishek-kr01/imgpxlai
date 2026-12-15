# imgpxlai — Design-to-React Mapping & PRD Comparison

## 1. Screen-to-Route Mapping

| Design Folder | Proposed React Page / Component | Proposed Route | Access |
|---|---|---|---|
| `landing_page` | `Home.jsx` | `/` | Public |
| `login_and_registration` | `Login.jsx` | `/login` | Public |
| `user_dashboard` | `Dashboard.jsx` | `/dashboard` | Protected |
| `unified_image_editor_workspace` | `Editor.jsx` | `/editor` | Protected |
| `ai_background_remover` | `BackgroundRemover.jsx` | `/editor/background-remover` | Protected |
| `image_resizer` | `ImageResizer.jsx` | `/editor/resize` | Protected |
| `image_compressor` | `ImageCompressor.jsx` | `/editor/compress` | Protected |
| `image_filters_and_adjustments` | `ImageFilters.jsx` | `/editor/filters` | Protected |
| `image_format_converter` | `FormatConverter.jsx` | `/editor/convert` | Protected |
| `my_images_and_history` | `ImageHistory.jsx` | `/history` | Protected |
| `pricing_and_buy_credits` | `Pricing.jsx` | `/pricing` | Public / Protected |
| `payment_history` | `PaymentHistory.jsx` | `/payments` | Protected |
| `profile_and_settings` | `Settings.jsx` | `/settings` | Protected |
| `application_states_and_dialogs` | Shared UI Components | N/A (Shared) | Shared |

> **Note:** `PRD.md` Section 6.2 proposed `/app/*` prefixes (e.g. `/app/dashboard`, `/app/editor`), whereas the mapping above uses root-level protected routes (`/dashboard`, `/editor`). Both are valid; finalize route prefixing before Phase 1.

---

## 2. Detailed Screen Specifications

### 2.1 `landing_page` → `Home.jsx` (`/`)
- **Source:** `design/landing_page/code.html`
- **PRD Requirements:** Section 6.1 (Landing Page)
- **Reusable Components:** `Navbar`, `HeroSection`, `BeforeAfterShowcase`, `FeatureGrid`, `PricingPreview`, `Footer`
- **Backend Integrations:** None required (optional `GET /api/v1/credits/packages` for dynamic pricing).
- **Notes:** Replace `lh3.googleusercontent.com` sample images with local/Cloudinary assets.

### 2.2 `login_and_registration` → `Login.jsx` (`/login`)
- **Source:** `design/login_and_registration/code.html`
- **PRD Requirements:** `FR-AUTH-01` to `FR-AUTH-03`
- **Reusable Components:** `AuthCard`, `GoogleSignInButton`
- **Backend Integrations:** `GET /api/v1/auth/google`
- **Notes:** Handle `?error=oauth_cancelled` query param with error banner.

### 2.3 `user_dashboard` → `Dashboard.jsx` (`/dashboard`)
- **Source:** `design/user_dashboard/code.html`
- **PRD Requirements:** Section 6.2 (User Dashboard), `FR-UPL-01` to `FR-UPL-06`
- **Reusable Components:** `DashboardLayout`, `Sidebar`, `StatCard`, `UploadDropzone`, `ToolQuickCard`, `RecentActivityList`
- **Backend Integrations:** `GET /api/v1/dashboard`, `POST /api/v1/images/upload`
- **Notes:** Wire dropzone to `POST /api/v1/images/upload` and redirect to `/editor/:imageId` on success.

### 2.4 `unified_image_editor_workspace` → `Editor.jsx` (`/editor`)
- **Source:** `design/unified_image_editor_workspace/code.html`
- **PRD Requirements:** Section 7 (Editor Workspace)
- **Reusable Components:** `EditorLayout`, `EditorTopBar`, `ToolRail`, `ImageCanvas`, `ZoomControls`, `BeforeAfterSlider`
- **Backend Integrations:** `GET /api/v1/images/:id`, `GET /api/v1/auth/me`
- **Notes:** Serves as the shared shell for all 5 editing tools.

### 2.5 `ai_background_remover` → `BackgroundRemover.jsx` (`/editor/background-remover`)
- **Source:** `design/ai_background_remover/code.html`
- **PRD Requirements:** `FR-BGR-01` to `FR-BGR-06`
- **Reusable Components:** `EditorLayout`, `BeforeAfterSlider`, `CreditActionButton`
- **Backend Integrations:** `POST /api/v1/tools/bg-remove` (with `Idempotency-Key`)

### 2.6 `image_resizer` → `ImageResizer.jsx` (`/editor/resize`)
- **Source:** `design/image_resizer/code.html`
- **PRD Requirements:** `FR-RSZ-01` to `FR-RSZ-04`
- **Reusable Components:** `EditorLayout`, `DimensionInputs`, `AspectRatioToggle`, `SocialPresetList`
- **Backend Integrations:** `POST /api/v1/tools/resize`

### 2.7 `image_compressor` → `ImageCompressor.jsx` (`/editor/compress`)
- **Source:** `design/image_compressor/code.html`
- **PRD Requirements:** `FR-CMP-01` to `FR-CMP-03`
- **Reusable Components:** `EditorLayout`, `QualitySlider`, `CompressionPresetButtons`, `SizeComparisonBadge`
- **Backend Integrations:** `POST /api/v1/tools/compress`

### 2.8 `image_filters_and_adjustments` → `ImageFilters.jsx` (`/editor/filters`)
- **Source:** `design/image_filters_and_adjustments/code.html`
- **PRD Requirements:** `FR-FLT-01` to `FR-FLT-03`
- **Reusable Components:** `EditorLayout`, `FilterPresetGrid`, `AdjustmentSlider`
- **Backend Integrations:** `POST /api/v1/tools/filter`

### 2.9 `image_format_converter` → `FormatConverter.jsx` (`/editor/convert`)
- **Source:** `design/image_format_converter/code.html`
- **PRD Requirements:** `FR-CNV-01` to `FR-CNV-03`
- **Reusable Components:** `EditorLayout`, `FormatSelector`, `TransparencyWarningBanner`
- **Backend Integrations:** `POST /api/v1/tools/convert`

### 2.10 `my_images_and_history` → `ImageHistory.jsx` (`/history`)
- **Source:** `design/my_images_and_history/code.html`
- **PRD Requirements:** `FR-HST-01` to `FR-HST-05`
- **Reusable Components:** `DashboardLayout`, `ViewToggle`, `ImageHistoryCard`, `Pagination`, `ConfirmDeleteModal`
- **Backend Integrations:** `GET /api/v1/images/history`, `DELETE /api/v1/images/:id`

### 2.11 `pricing_and_buy_credits` → `Pricing.jsx` (`/pricing`)
- **Source:** `design/pricing_and_buy_credits/code.html`
- **PRD Requirements:** Section 4 & Section 5
- **Reusable Components:** `PricingCard`, `RazorpayCheckoutButton`
- **Backend Integrations:** `GET /api/v1/credits/packages`, `POST /api/v1/payments/create-order`, `POST /api/v1/payments/verify`

### 2.12 `payment_history` → `PaymentHistory.jsx` (`/payments`)
- **Source:** `design/payment_history/code.html`
- **PRD Requirements:** Section 5 & Section 6.2
- **Reusable Components:** `DashboardLayout`, `PaymentTable`, `StatusBadge`
- **Backend Integrations:** `GET /api/v1/payments/history`

### 2.13 `profile_and_settings` → `Settings.jsx` (`/settings`)
- **Source:** `design/profile_and_settings/code.html`
- **PRD Requirements:** `FR-AUTH-06`, Section 6.2, Section 11
- **Reusable Components:** `DashboardLayout`, `ProfileForm`, `ThemeToggle`, `CreditTransactionList`, `DeleteAccountModal`
- **Backend Integrations:** `PATCH /api/v1/users/profile`, `GET /api/v1/credits/transactions`, `DELETE /api/v1/users/account`

### 2.14 `application_states_and_dialogs` → Shared UI Components
- **Source:** `design/application_states_and_dialogs/code.html`
- **PRD Requirements:** Section 7.3 (Loading, Empty, Error, Confirmation Dialogs, Toasts)
- **Reusable Components:** `SkeletonLoader`, `EmptyState`, `ErrorState`, `ConfirmDialog`, `InsufficientCreditsModal`, `Toast`

---

## 3. PRD vs. Design Comparison & Inconsistencies

1. **Missing Screens in Stitch Export:**
   - `Tools Overview Page` (`/tools`)
   - `About Page` (`/about`)
   - `Legal Pages` (`/privacy`, `/terms`, `/refund-policy`)
   - `404 Not Found Page` (`*`)
   - *Action:* Build these using the `PublicLayout` and `imgpxlai_design_system.md` tokens during Phase 2.
2. **Icon Library Difference:**
   - Stitch HTML uses **Material Symbols Outlined** via Google Fonts CDN.
   - `PRD.md` Section 2.1 recommends **`lucide-react`**.
   - *Action:* Stakeholder to confirm whether to keep Material Symbols or standardize on `lucide-react`.
3. **Route Prefixing:**
   - `PRD.md` uses `/app/dashboard`, `/app/editor`, etc.
   - Proposed mapping uses `/dashboard`, `/editor`, etc.
   - *Action:* Confirm preferred route structure before Phase 1.
