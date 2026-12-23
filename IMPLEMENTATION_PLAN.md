# Technical Implementation Plan: imgpxlai

**Product:** imgpxlai — AI Image Editing SaaS  
**Version:** MVP v1.0  
**Sources of Truth:** `PRD.md` (Product & Tech) | `design/` (Visuals & UI/UX)  
**Status:** Planning Complete — Awaiting Approval for Phase 0 / Phase 1  

---

## Table of Contents

1. [Existing Project Status](#1-existing-project-status)
2. [Technical Architecture](#2-technical-architecture)
3. [Proposed Project Folder Structure](#3-proposed-project-folder-structure)
4. [Frontend Implementation Strategy](#4-frontend-implementation-strategy)
5. [Backend Implementation Strategy](#5-backend-implementation-strategy)
6. [Database Implementation Plan](#6-database-implementation-plan)
7. [API Implementation Plan (`/api/v1`)](#7-api-implementation-plan-apiv1)
8. [Authentication Implementation Plan](#8-authentication-implementation-plan)
9. [Image Processing Implementation Plan](#9-image-processing-implementation-plan)
10. [Credit Management Implementation Plan](#10-credit-management-implementation-plan)
11. [Razorpay Payment Implementation Plan](#11-razorpay-payment-implementation-plan)
12. [Phase-Wise Implementation Roadmap (Phases 0–12)](#12-phase-wise-implementation-roadmap-phases-012)
13. [Testing Strategy](#13-testing-strategy)
14. [Environment & Credentials Checklist](#14-environment--credentials-checklist)
15. [Security & Reliability](#15-security--reliability)
16. [Risks, Blockers, and Open Decisions](#16-risks-blockers-and-open-decisions)
17. [AI-Assisted Implementation Workflow](#17-ai-assisted-implementation-workflow)
18. [Final MVP Definition of Done](#18-final-mvp-definition-of-done)

---

## 1. Existing Project Status

| Artifact / Directory | Status | Notes |
|---|---|---|
| `PRD.md` | **Completed** | Single source of truth for requirements, stack, DB, API, security |
| `design/imgpxlai_design_system.md` | **Completed** | Dark-first design tokens, typography, spacing, elevation |
| `design/*/code.html` (14 screens) | **Completed** | Google Stitch HTML/Tailwind prototypes |
| `design/README.md` & `DESIGN_MAPPING.md` | **Completed** | Inventory, external assets, screen-to-route mapping |
| `client/` & `server/` | **Not Started** | To be initialized in Phase 1 |

---

## 2. Technical Architecture

**imgpxlai** uses a **modular monolithic backend** (Node.js + Express.js) paired with a **Single Page Application (SPA)** frontend (React.js + Vite + Tailwind CSS). No microservices, Kubernetes, or Redis are introduced for MVP.

```mermaid
flowchart TB
    Client["React + Vite + Tailwind (Vercel)"] -->|HTTPS REST + HttpOnly Cookie| Server["Express.js Modular Monolith (Render)"]
    Server -->|Mongoose ODM + Transactions| Mongo["MongoDB Atlas"]
    Server -->|Original & Transformed Assets| Cloudinary["Cloudinary"]
    Server -->|AI BG Removal| ClearBackdrop["ClearBackdrop API"]
    Server -->|OAuth 2.0 Token Exchange| Google["Google OAuth 2.0"]
    Client -->|Checkout Modal| Razorpay["Razorpay Test Mode"]
    Server -->|Orders, Verify, Webhooks| Razorpay
```

### Architectural Principles
- **Thin Controllers, Fat Services:** Controllers parse/validate HTTP requests and delegate all business logic to `services/`.
- **Dedicated Integrations Layer:** External APIs (`googleAuth`, `cloudinary`, `clearBackdrop`, `razorpay`) are isolated in `server/src/integrations/` with explicit timeouts and retry policies.
- **Server-Side Authority:** Credits, pricing, ownership, and payment verification are enforced exclusively on the backend.

---

## 3. Proposed Project Folder Structure

*(Proposed structure — do not create during planning.)*

```text
imgpxlai/
├── design/                         # Existing Google Stitch reference (preserved)
├── PRD.md                          # Existing Product Requirements (preserved)
├── IMPLEMENTATION_PLAN.md          # This document
├── client/                         # React + Vite + Tailwind Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                 # Local logos, demo images
│   │   ├── components/             # Shared UI primitives (Button, Modal, Slider, etc.)
│   │   ├── constants/              # Routes, tool presets, API endpoints
│   │   ├── context/                # AuthContext, ThemeContext
│   │   ├── features/               # Editor, History, Payments, Dashboard modules
│   │   ├── hooks/                  # useAuth, useCredits, useImageUpload
│   │   ├── layouts/                # PublicLayout, AuthLayout, DashboardLayout, EditorLayout
│   │   ├── pages/                  # Route-level page components
│   │   ├── routes/                 # AppRoutes.jsx, ProtectedRoute.jsx
│   │   ├── services/               # Axios instance + domain API clients
│   │   └── utils/                  # Formatters, file validators
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
└── server/                         # Node.js + Express Backend
    ├── src/
    │   ├── config/                 # env.js, db.js, cloudinary.js, razorpay.js
    │   ├── constants/              # errorCodes.js, creditCosts.js, enums.js
    │   ├── controllers/            # Thin HTTP handlers
    │   ├── integrations/           # clearBackdrop.integration.js, cloudinary.integration.js, etc.
    │   ├── middleware/             # auth.js, errorHandler.js, rateLimiter.js, upload.js, validate.js
    │   ├── models/                 # Mongoose schemas (6 collections)
    │   ├── routes/                 # /api/v1/*.routes.js
    │   ├── services/               # auth, credit, image, payment, dashboard services
    │   ├── utils/                  # ApiError.js, asyncHandler.js, idempotency.js
    │   ├── validators/             # Zod schemas
    │   └── app.js
    ├── tests/                      # Unit & integration tests
    ├── server.js
    └── package.json
```

---

## 4. Frontend Implementation Strategy

- **Initialization:** Vite (`react` JS template) + Tailwind CSS v3/v4 configured with `imgpxlai_design_system.md` tokens (`#09090B`, `#111113`, `#18181B`, `#202024`, `#8B5CF6`, `#6366F1`, `#22D3EE`, `Space Grotesk`, `Inter`).
- **CDN Removal:** Replace `cdn.tailwindcss.com` and inline `<script>tailwind.config</script>` from Stitch HTML with local `tailwind.config.js` and PostCSS.
- **State & Data:** `AuthContext` (user + credits), `ThemeContext` (dark-first + optional light), and Axios (`withCredentials: true`) with 401 response interceptor.
- **Shared Layouts:**
  - `PublicLayout`: Navbar + Footer (`Home`, `Pricing`, `Tools`, `About`, `Legal`, `404`).
  - `AuthLayout`: Centered card (`Login`).
  - `DashboardLayout`: `DashboardSidebar` + `DashboardHeader` (`Dashboard`, `ImageHistory`, `PaymentHistory`, `Settings`).
  - `EditorLayout`: Shared 3-column workspace (`EditorToolbar`, `ToolRail`, `EditorCanvas`, `EditorSettingsPanel`, `BeforeAfterSlider`) used by `Editor` and all 5 tools.
- **Reusable Components:** `Button`, `Input`, `Select`, `Slider`, `Modal`, `Toast`, `ToolCard`, `PricingCard`, `CreditBadge`, `ImageUploader`, `ImagePreview`, `BeforeAfterSlider`, `LoadingSpinner`, `Skeleton`, `EmptyState`, `ErrorState`, `ErrorBoundary`.

---

## 5. Backend Implementation Strategy

- **Express Setup:** `helmet()`, strict `cors({ origin: FRONTEND_URL, credentials: true })`, `cookie-parser`, `express.json()`, `morgan`/`pino`, `express-rate-limit`, centralized `errorHandler`, and graceful `SIGTERM`/`SIGINT` shutdown.
- **Validation:** `zod` schemas on `req.body`, `req.params`, `req.query` via `validate` middleware.
- **External Integrations (`server/src/integrations/`):**
  - `googleAuth.integration.js`: OAuth2 code exchange & profile fetch.
  - `cloudinary.integration.js`: Stream upload, transformation URL/API generation, asset deletion.
  - `clearBackdrop.integration.js`: AI background removal (45s timeout, 2 retries on 5xx).
  - `razorpay.integration.js`: Order creation, signature verification, webhook HMAC verification.

---

## 6. Database Implementation Plan

Six MongoDB collections via Mongoose (all with `timestamps: true`, monetary values in **integer paise**):
1. **`Users`**: `googleId` (unique), `email` (unique), `name`, `avatar`, `credits` (default `10`), `hasReceivedFreeCredits` (default `true`), `totalImagesProcessed`, `themePreference`, `status`.
2. **`Images`**: `userId` (indexed), `originalName`, `cloudinaryPublicId` (unique), `secureUrl`, `format`, `width`, `height`, `bytes` (max 10 MB), `isDeleted`.
3. **`ImageOperations`**: `userId` (indexed), `sourceImageId`, `operationType`, `parameters`, `resultPublicId`, `resultUrl`, `resultFormat`, `resultBytes`, `creditsUsed`, `idempotencyKey` (unique), `status` (`PROCESSING|COMPLETED|FAILED|REFUNDED`), `errorMessage`.
4. **`CreditTransactions`**: `userId` (indexed), `type` (`SIGNUP_BONUS|PURCHASE|DEDUCTION|REFUND`), `amount`, `balanceAfter`, `referenceId`, `description`.
5. **`CreditPackages`**: `slug` (unique), `name`, `priceInPaise`, `credits`, `isActive`.
6. **`Payments`**: `userId` (indexed), `packageId`, `razorpayOrderId` (unique), `razorpayPaymentId` (unique sparse), `razorpaySignature`, `amountInPaise`, `currency`, `creditsToGrant`, `status` (`CREATED|CAPTURED|FAILED`), `failureReason`.

---

## 7. API Implementation Plan (`/api/v1`)

Standard response envelope: `{ success: true, message, data }` or `{ success: false, error: { code, message } }`.

- **Health:** `GET /health`
- **Auth:** `GET /auth/google`, `GET /auth/google/callback`, `POST /auth/logout`, `GET /auth/me`
- **Users:** `PATCH /users/profile`, `DELETE /users/account`
- **Dashboard:** `GET /dashboard`
- **Images:** `POST /images/upload`, `GET /images/history`, `GET /images/:id`, `DELETE /images/:id`
- **Tools:** `POST /tools/bg-remove`, `POST /tools/resize`, `POST /tools/compress`, `POST /tools/filter`, `POST /tools/convert`
- **Credits:** `GET /credits/packages`, `GET /credits/transactions`
- **Payments & Webhooks:** `POST /payments/create-order`, `POST /payments/verify`, `GET /payments/history`, `POST /webhooks/razorpay`

---

## 8. Authentication Implementation Plan

- **Flow:** `/auth/google` generates cryptographic `state` → Google Consent → `/auth/google/callback` validates `state`, exchanges code, finds/creates user (granting 10 credits once if new), signs JWT, sets `HttpOnly`, `Secure`, `SameSite=None` (production) cookie, redirects to frontend `/dashboard`.
- **Cross-Origin (Vercel ↔ Render):** Requires `credentials: true` on Axios & CORS, and `SameSite=None; Secure` on cookies in production.

---

## 9. Image Processing Implementation Plan

```mermaid
flowchart LR
    A[Upload <=10MB] --> B[Magic-Byte Check]
    B --> C[Cloudinary Original]
    C --> D[Select Tool + Idempotency-Key]
    D --> E[Atomic Reserve 1 Credit]
    E --> F[ClearBackdrop or Cloudinary Transform]
    F -->|Success| G[Save ImageOperation COMPLETED]
    F -->|Failure| H[Atomic Refund +1 Credit]
```

- **5 Tools:** AI Background Removal (ClearBackdrop → transparent PNG), Resize (custom/presets + aspect lock), Compress (quality 10–100 + Low/Med/High), Filters (Grayscale, Sepia, Blur, Sharpen, Vintage, B&W, Brightness, Contrast, Saturation), Convert (JPG, PNG, WEBP, AVIF + JPG transparency warning).

---

## 10. Credit Management Implementation Plan

- **Atomic Updates:** Use MongoDB `findOneAndUpdate({ _id, credits: { $gte: 1 } }, { $inc: { credits: -1 } })` inside a session/transaction.
- **Idempotency:** Require `Idempotency-Key` header on all `/tools/*` requests; return cached `ImageOperation` if key already exists.
- **Refunds & Recovery:** Any failure after reservation atomically increments `credits` by `+1` and logs a `REFUND` `CreditTransaction`.

---

## 11. Razorpay Payment Implementation Plan

- **Test Mode Only:** Server fetches `CreditPackages.priceInPaise` from DB, creates Razorpay order, persists `Payments (CREATED)`.
- **Verification & Webhooks:** `/payments/verify` checks HMAC-SHA256 signature; `/webhooks/razorpay` verifies `X-Razorpay-Signature` on raw body. Both use idempotent `status !== 'CAPTURED'` guards inside a MongoDB transaction so credits are never granted twice.

---

## 12. Phase-Wise Implementation Roadmap (Phases 0–12)

### Phase 0: Technical Readiness
- **Objective:** Resolve open decisions and verify external APIs before coding.
- **Complexity:** Small | **Dependencies:** None
- [ ] `P00-T01`: Confirm route prefixing (`/dashboard` vs `/app/dashboard`) and icon library (`lucide-react` vs Material Symbols).
- [ ] `P00-T02`: Verify ClearBackdrop API official endpoint, auth header, payload, and rate limits.
- [ ] `P00-T03`: Provision MongoDB Atlas, Google OAuth, Cloudinary, and Razorpay Test Mode credentials.
- **DoD:** All blocking decisions resolved and `.env` values ready.

### Phase 1: Project Foundation
- **Objective:** Initialize `client/` and `server/`, Tailwind, Express, and MongoDB connection.
- **Complexity:** Medium | **Dependencies:** Phase 0
- [x] `P01-T01`: Initialize `client/` with Vite (React JS) and Tailwind CSS.
- [x] `P01-T02`: Initialize `server/` with Express, Helmet, CORS, rate-limiter, and `GET /api/v1/health`.
- [x] `P01-T03`: Connect Mongoose to MongoDB Atlas and configure `.env.example` files.
- **DoD:** Frontend and backend dev servers run; `/api/v1/health` returns `200 OK`.

### Phase 2: Design System & Shared Components
- **Objective:** Implement `imgpxlai_design_system.md` tokens, layouts, and UI primitives.
- **Complexity:** Medium | **Dependencies:** Phase 1
- [x] `P02-T01`: Configure `tailwind.config.js`, `Space Grotesk` & `Inter` fonts, and global dark-first styles.
- [x] `P02-T02`: Build reusable UI primitives (`Button`, `Input`, `Modal`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`).
- [x] `P02-T03`: Build `PublicLayout`, `AuthLayout`, `DashboardLayout`, and `EditorLayout`.
- **DoD:** All layouts and primitives render cleanly across desktop, tablet, and mobile.

### Phase 3: Public Pages
- **Objective:** Build all public marketing, legal, and login UI pages.
- **Complexity:** Medium | **Dependencies:** Phase 2
- [x] `P03-T01`: Implement `Home.jsx` (`/`) and `Pricing.jsx` (`/pricing`) from Stitch HTML.
- [x] `P03-T02`: Implement `Login.jsx` (`/login`), `ToolsOverview`, `About`, `Legal`, and `404` pages.
- **DoD:** All public routes render responsively with zero console errors.

### Phase 4: Authentication & User Management
- **Objective:** Implement Google OAuth 2.0, HttpOnly JWT cookies, and protected routes.
- **Complexity:** Medium | **Dependencies:** Phase 1, Phase 3
- [x] `P04-T01`: Create `Users` model and Google OAuth integration (`/auth/google`, `/callback`, `/me`, `/logout`).
- [x] `P04-T02`: Implement one-time 10-credit signup bonus and `ProtectedRoute` on frontend.
- **DoD:** Users can sign in with Google, persist sessions across refresh, and log out.

### Phase 5: Dashboard & Image Management
- **Objective:** Implement Cloudinary upload pipeline and user dashboard.
- **Complexity:** Medium | **Dependencies:** Phase 4
- [x] `P05-T01`: Create `Images` model and `POST /api/v1/images/upload` with magic-byte & 10 MB validation.
- [x] `P05-T02`: Build `Dashboard.jsx` (`/dashboard`) with KPIs, `ImageUploader`, and recent activity.
- **DoD:** Valid images upload to Cloudinary, save to MongoDB, and display on Dashboard.

### Phase 6: Credit Management
- **Objective:** Implement atomic credit reservation, deduction, refund, and idempotency.
- **Complexity:** Medium | **Dependencies:** Phase 4
- [x] `P06-T01`: Create `CreditTransactions` model and `creditService` with atomic operations.
- [x] `P06-T02`: Add `Idempotency-Key` middleware and `GET /api/v1/credits/transactions`.
- **DoD:** Concurrent requests cannot overdraw credits; failed jobs refund automatically.

### Phase 7: Unified Image Editor & AI Background Removal
- **Objective:** Build shared editor workspace and ClearBackdrop integration.
- **Complexity:** Large | **Dependencies:** Phase 5, Phase 6
- [x] `P07-T01`: Build `Editor.jsx` (`/editor`) with `EditorToolbar`, `ToolRail`, `EditorCanvas`, and `BeforeAfterSlider`.
- [x] `P07-T02`: Implement `clearBackdrop.integration.js` and `POST /api/v1/tools/bg-remove`.
- **DoD:** One-click background removal outputs transparent PNG, deducts 1 credit, and refunds on failure.

### Phase 8: Remaining Image Editing Tools
- **Objective:** Implement Resize, Compress, Filters, and Format Conversion.
- **Complexity:** Large | **Dependencies:** Phase 7
- [x] `P08-T01`: Implement `POST /api/v1/tools/resize` and `ImageResizer.jsx`.
- [x] `P08-T02`: Implement `POST /api/v1/tools/compress` and `ImageCompressor.jsx`.
- [x] `P08-T03`: Implement `POST /api/v1/tools/filter` and `ImageFilters.jsx`.
- [x] `P08-T04`: Implement `POST /api/v1/tools/convert` and `FormatConverter.jsx` (with JPG transparency warning).
- **DoD:** All 5 tools work end-to-end with 1-credit deduction and download.

### Phase 9: Image History & Account Settings
- **Objective:** Build paginated image library and user settings.
- **Complexity:** Medium | **Dependencies:** Phase 5, Phase 8
- [x] `P09-T01`: Implement `ImageHistory.jsx` (`/history`) with Grid/List toggle, pagination, and delete confirmation.
- [x] `P09-T02`: Implement `Settings.jsx` (`/settings`) with profile update, theme toggle, and account deletion.
- **DoD:** Ownership-checked history, downloads (0 credits), and account deletion work.

### Phase 10: Payments & Monetization (Razorpay Test Mode)
- **Objective:** Enable one-time credit package purchases.
- **Complexity:** Large | **Dependencies:** Phase 6
- [x] `P10-T01`: Seed `CreditPackages` and implement `/payments/create-order`, `/verify`, `/history`.
- [x] `P10-T02`: Implement `/webhooks/razorpay` with raw-body signature verification and idempotency.
- [x] `P10-T03`: Wire `Pricing.jsx` and `PaymentHistory.jsx` to Razorpay Checkout.
- **Outstanding Pre-Release Payment Verifications:**
  - [ ] Actual Razorpay Test Mode webhook delivery verification using the deployed backend HTTPS URL.
  - [ ] End-to-end checkout and webhook concurrency verification.
  - [ ] Duplicate and out-of-order webhook event verification.
  - [ ] Payment reconciliation and transaction rollback verification.
  - [ ] Razorpay production readiness and Live Mode configuration.
- **DoD:** Test Mode payments allocate credits once and prevent duplicate webhook credits.

### Phase 11: Security, Testing & Optimization
- **Objective:** Harden security and execute automated/manual test suites.
- **Complexity:** Medium | **Dependencies:** Phase 10
- [x] `P11-T01`: Write unit/integration tests (credit concurrency, payment idempotency, magic-byte upload).
- [x] `P11-T02`: Audit CORS, rate limits, accessibility (WCAG AA), and responsive mobile editor.
- **DoD:** All critical tests pass with zero high-severity security issues.

### Phase 12: Deployment & Final Verification
- **Objective:** Deploy to Vercel + Render and run production smoke tests.
- **Complexity:** Medium | **Dependencies:** Phase 11
- [ ] `P12-T01`: Deploy `client/` to Vercel and `server/` to Render with production env vars.
- [ ] `P12-T02`: Configure Google OAuth production redirect and Razorpay Test Mode webhook URL.
- [ ] `P12-T03`: Execute end-to-end production smoke test.
- **DoD:** Live app passes login, upload, editing, payment, and history flows.

---

## 13. Testing Strategy

- **Backend:** `vitest` or `jest` + `supertest` for unit & API integration tests (credit race conditions, idempotency, Razorpay HMAC, file magic-byte rejection, ownership checks).
- **Frontend:** `vitest` + `@testing-library/react` for component & form validation tests.
- **E2E / Manual:** Full user journey verification (Google login → upload → AI BG removal → Razorpay test checkout → history download/delete) across desktop and mobile viewports.

---

## 14. Environment & Credentials Checklist

| Service | Required Variables | Visibility | Required By |
|---|---|---|---|
| **MongoDB Atlas** | `MONGODB_URI` | Private | Phase 1 |
| **Google OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Private | Phase 4 |
| **JWT** | `JWT_SECRET`, `JWT_EXPIRES_IN` | Private | Phase 4 |
| **Cloudinary** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Private | Phase 5 |
| **ClearBackdrop** | `CLEARBACKDROP_API_KEY`, `CLEARBACKDROP_API_URL` | Private | Phase 7 |
| **Razorpay (Test)** | `RAZORPAY_KEY_ID` (Public), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Mixed | Phase 10 |
| **App URLs** | `VITE_API_BASE_URL` (Public), `FRONTEND_URL` (Private) | Mixed | Phase 1 |

---

## 15. Security & Reliability

- `HttpOnly`, `Secure`, `SameSite=None` (prod) JWT cookies; strict `FRONTEND_URL` CORS.
- `helmet()`, `express-rate-limit`, `zod` input validation, `file-type` magic-byte verification (max 10 MB).
- Strict `userId` ownership checks on all image/operation endpoints; no SSRF (no arbitrary URL fetching).
- 45s timeout + 2 retries on external AI/image APIs with automatic credit refund on failure.

---

## 16. Risks, Blockers, and Open Decisions

1. **ClearBackdrop API Verification (Blocking for Phase 7 / Requires Technical Verification):** Exact endpoint, auth header, and payload format are unverified against official docs.
2. **Icon Library Decision (Non-blocking / Requires User Approval):** Stitch HTML uses `Material Symbols Outlined`; `PRD.md` recommends `lucide-react`.
3. **Route Prefixing (Non-blocking / Requires User Approval):** `/dashboard` (Design Mapping) vs `/app/dashboard` (PRD).
4. **Missing Stitch Screens (Non-blocking):** `/tools`, `/about`, `/privacy`, `/terms`, `/refund-policy`, and `404` must be built using `PublicLayout` and `imgpxlai_design_system.md`.
5. **External Sample Images (Non-blocking):** Replace `lh3.googleusercontent.com` URLs in Stitch HTML with local/Cloudinary assets.

---

## 17. AI-Assisted Implementation Workflow

For every phase:
1. Read `PRD.md`, `IMPLEMENTATION_PLAN.md`, and relevant `design/` files.
2. Implement **only** the approved phase tasks.
3. Run relevant tests and verification checks.
4. Update task checkboxes (`[x]`) in `IMPLEMENTATION_PLAN.md`.
5. Report completed files, test results, and blockers, then **stop and wait for approval** before the next phase.

---

## 18. Final MVP Definition of Done

- All 12 phases completed and verified.
- Google OAuth login, 10 free credits, all 5 image editing tools, Image History, and Razorpay Test Mode payments work end-to-end in production (Vercel + Render).
- Zero exposed secrets, all P0 PRD requirements satisfied, and UI matches `design/imgpxlai_design_system.md`.
