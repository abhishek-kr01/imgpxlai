# Product Requirements Document (PRD): imgpxlai

**Tagline:** Transform Your Images. Powered by AI.  
**Product Type:** AI Image Editing SaaS (Web Application)  
**Release:** MVP (v1.0)  
**Development Approach:** AI-assisted Vibe Coding  
**Status:** Draft — Pending Stakeholder Approval  

---

## Table of Contents

1. [Product Information & Vision](#1-product-information--vision)
2. [Mandatory Technology Stack](#2-mandatory-technology-stack)
3. [Core MVP Features & Functional Requirements](#3-core-mvp-features--functional-requirements)
4. [Credit-Based SaaS Business Model](#4-credit-based-saas-business-model)
5. [Razorpay Payment Integration](#5-razorpay-payment-integration)
6. [Application Pages & User Flows](#6-application-pages--user-flows)
7. [UI/UX Design Requirements](#7-uiux-design-requirements)
8. [System Architecture](#8-system-architecture)
9. [Database Design (MongoDB & Mongoose)](#9-database-design-mongodb--mongoose)
10. [REST API Design (`/api/v1`)](#10-rest-api-design-apiv1)
11. [Security Requirements](#11-security-requirements)
12. [Project Folder Structure](#12-project-folder-structure)
13. [Environment Configuration](#13-environment-configuration)
14. [Non-Functional Requirements](#14-non-functional-requirements)
15. [Testing Strategy](#15-testing-strategy)
16. [Deployment Strategy](#16-deployment-strategy)
17. [Development Roadmap](#17-development-roadmap)
18. [MVP Scope & Future Enhancements](#18-mvp-scope--future-enhancements)
19. [Product Success Metrics (KPIs)](#19-product-success-metrics-kpis)
20. [Risks, Assumptions, and Dependencies](#20-risks-assumptions-and-dependencies)
21. [AI Coding Agent Development Rules](#21-ai-coding-agent-development-rules)

---

## 1. Product Information & Vision

### 1.1 Overview
**imgpxlai** is an all-in-one, cloud-based, AI-powered image editing SaaS web application. It enables creators, marketers, developers, and everyday users to upload, edit, transform, optimize, and download images through an intuitive, dark-first workspace without installing desktop software.

### 1.2 Target Audience
- **Content Creators & Social Media Managers:** Need fast background removal, social media dimension presets, and format conversion.
- **E-commerce Sellers:** Need clean transparent PNGs for product listings and compressed images for fast store loading.
- **Developers & Designers:** Need quick image optimization (WEBP/AVIF conversion, compression) and resizing.

### 1.3 Core Value Proposition
- **Zero Friction:** Sign in with Google and receive 10 free credits immediately.
- **Pay-As-You-Go Simplicity:** One-time credit packages with no forced recurring subscriptions in MVP.
- **Unified Workspace:** AI background removal, resizing, compression, filters, and format conversion in one cohesive editor.

---

## 2. Mandatory Technology Stack

The following technology stack is **strictly mandated**. No substitutions are permitted without explicit stakeholder approval.

| Feature | Technology | Notes |
|---|---|---|
| Frontend | React.js (JavaScript) | No TypeScript, no Next.js |
| Styling | Tailwind CSS | Utility-first dark-first design system |
| Build Tool | Vite | Fast HMR and production bundling |
| Backend | Node.js + Express.js | RESTful API server |
| Database | MongoDB Atlas | Cloud-hosted NoSQL database |
| ODM | Mongoose | Schema modeling and transactions |
| Authentication | Google OAuth 2.0 + JWT | HTTP-only cookie session management |
| Image Storage | Cloudinary | Original and processed image storage |
| AI Background Removal | ClearBackdrop API | Third-party AI background removal |
| Image Resize | Cloudinary | URL/API-based transformations |
| Image Compression | Cloudinary | Quality & format optimization |
| Image Filters | Cloudinary | Effect transformations |
| Image Format Conversion | Cloudinary | JPG, PNG, WEBP, AVIF conversion |
| Payment Gateway | Razorpay (Test Mode) | One-time credit package purchases |
| Frontend Deployment | Vercel | Static SPA hosting |
| Backend Deployment | Render | Node.js web service hosting |
| Version Control | Git + GitHub | Source control and CI/CD triggers |

### 2.1 Recommended Supporting Libraries (Justified)
- **Frontend:**
  - `react-router-dom`: Client-side SPA routing for public and protected pages.
  - `axios`: HTTP client with `withCredentials: true` support and response interceptors for 401 handling.
  - `lucide-react`: Clean, consistent, lightweight icon set.
  - `react-hot-toast` (or `sonner`): Non-intrusive toast notifications for async feedback.
  - `react-dropzone`: Accessible drag-and-drop file upload handling.
- **Backend:**
  - `helmet`: Sets secure HTTP response headers.
  - `cors`: Configures strict cross-origin resource sharing between Vercel and Render.
  - `express-rate-limit`: Protects auth, upload, processing, and payment endpoints from abuse.
  - `cookie-parser`: Parses HTTP-only JWT cookies.
  - `multer`: Handles `multipart/form-data` image uploads in memory before streaming to Cloudinary.
  - `zod` or `joi`: Strict request body, query, and param validation.
  - `cloudinary`: Official Cloudinary Node.js SDK.
  - `razorpay`: Official Razorpay Node.js SDK.
  - `google-auth-library`: Verifies Google OAuth tokens/codes securely on the backend.
  - `file-type`: Validates actual file magic bytes (signatures) beyond MIME headers.
  - `morgan` / `pino`: Structured HTTP and application logging.

---

## 3. Core MVP Features & Functional Requirements

Priority classification:
- **P0:** Must-have for MVP launch.
- **P1:** High-value MVP polish.
- **P2:** Nice-to-have within MVP if time permits.

### 3.1 Authentication & User Management

- **User Story:** *As a new user, I want to sign in with my Google account so that I can start editing images immediately with 10 free credits.*
- **Functional Requirements:**
  - `FR-AUTH-01` (P0): Support Google OAuth 2.0 login and automatic registration on first login.
  - `FR-AUTH-02` (P0): Issue a signed JWT stored in an `HttpOnly`, `Secure`, `SameSite` cookie upon successful OAuth callback.
  - `FR-AUTH-03` (P0): Automatically allocate **10 free credits** to newly registered users exactly once (enforced via `hasReceivedFreeCredits` boolean flag and atomic creation).
  - `FR-AUTH-04` (P0): Protect all `/app/*` frontend routes and `/api/v1/*` private endpoints.
  - `FR-AUTH-05` (P0): Provide logout functionality that clears the auth cookie and invalidates client state.
  - `FR-AUTH-06` (P1): Allow users to view and update basic profile display preferences (e.g., display name, theme preference).
- **Validation & Business Rules:**
  - OAuth `state` parameter must be validated to prevent CSRF.
  - Suspended/deleted accounts cannot log in.
- **Error Handling & Edge Cases:**
  - User cancels Google consent screen → Redirect to `/login?error=oauth_cancelled` with a clear message.
  - Expired/invalid JWT → Return `401 Unauthorized`, clear cookie, redirect to `/login`.
- **Acceptance Criteria:**
  - New user logs in with Google → Account created in MongoDB, `credits: 10`, `CreditTransaction` recorded for `+10` welcome bonus, redirected to `/dashboard`.
  - Returning user logs in → Existing account loaded, no duplicate free credits granted.

### 3.2 Image Upload & Storage

- **User Story:** *As a user, I want to drag and drop or select an image so that I can preview and edit it in the workspace.*
- **Functional Requirements:**
  - `FR-UPL-01` (P0): Support drag-and-drop and manual file picker upload.
  - `FR-UPL-02` (P0): Display local preview and upload progress indicator.
  - `FR-UPL-03` (P0): Accept only `JPG`, `JPEG`, `PNG`, and `WEBP` formats up to **10 MB**.
  - `FR-UPL-04` (P0): Validate file extension, MIME type, file size, and actual file magic bytes (`file-type`) on the backend.
  - `FR-UPL-05` (P0): Upload original image to Cloudinary and store metadata (`publicId`, `secureUrl`, `width`, `height`, `format`, `bytes`, `userId`) in MongoDB.
  - `FR-UPL-06` (P0): Preserve original images unmodified; all edits create derived/processed records.
- **Credit Cost:** `0 credits`.
- **Error Handling & Edge Cases:**
  - File > 10 MB → Reject on client immediately and enforce `413 Payload Too Large` on server.
  - Spoofed file (e.g., `.exe` renamed to `.png`) → Backend magic-byte check rejects with `400 Bad Request`.
- **Acceptance Criteria:**
  - Valid 4 MB PNG uploads with progress bar, appears in editor canvas, and is saved in MongoDB + Cloudinary.

### 3.3 AI Background Removal

- **User Story:** *As a user, I want to remove the background from my image in one click so that I can download a clean transparent PNG.*
- **Functional Requirements:**
  - `FR-BGR-01` (P0): One-click "Remove Background" action.
  - `FR-BGR-02` (P0): Integrate ClearBackdrop API on the backend (never expose API key to frontend).
  - `FR-BGR-03` (P0): Output transparent PNG and store the processed image in Cloudinary.
  - `FR-BGR-04` (P0): Provide interactive before-and-after comparison slider.
  - `FR-BGR-05` (P0): Show processing indicator during API call and enable download upon completion.
  - `FR-BGR-06` (P0): Automatically refund 1 credit if ClearBackdrop API fails, times out, or Cloudinary upload fails.
- **Credit Cost:** `1 credit` per operation.
- **Acceptance Criteria:**
  - Clicking "Remove Background" reserves 1 credit, calls ClearBackdrop, saves PNG to Cloudinary, displays before/after slider, and allows download. If ClearBackdrop returns 5xx, credit is refunded and user sees a clear retry message.

### 3.4 Image Resizing

- **User Story:** *As a user, I want to resize my image to custom dimensions or social media presets so that it fits my target platform.*
- **Functional Requirements:**
  - `FR-RSZ-01` (P0): Custom width and height inputs (in pixels, e.g., `1` to `8000` px).
  - `FR-RSZ-02` (P0): Toggleable "Maintain Aspect Ratio" lock.
  - `FR-RSZ-03` (P0): Social media presets (Instagram Square `1080x1080`, Instagram Story `1080x1920`, YouTube Thumbnail `1280x720`, Twitter/X Post `1200x675`, LinkedIn Banner `1584x396`).
  - `FR-RSZ-04` (P0): Process via Cloudinary transformations, save result, preview, and download.
- **Credit Cost:** `1 credit` per applied resize.
- **Acceptance Criteria:**
  - Selecting "YouTube Thumbnail" sets `1280x720`, applies Cloudinary resize, deducts 1 credit, and produces a downloadable `1280x720` image.

### 3.5 Image Compression

- **User Story:** *As a user, I want to compress my image to reduce file size while keeping acceptable visual quality.*
- **Functional Requirements:**
  - `FR-CMP-01` (P0): Quality slider (`10` to `100`) plus presets: **Low** (high quality, ~85%), **Medium** (balanced, ~65%), **High** (maximum compression, ~40%).
  - `FR-CMP-02` (P0): Display original file size, compressed file size, and compression percentage saved.
  - `FR-CMP-03` (P0): Process via Cloudinary, preview, and download.
- **Credit Cost:** `1 credit` per applied compression.
- **Acceptance Criteria:**
  - Compressing a 2 MB JPG at Medium preset shows reduced byte size, exact percentage saved, and downloads the compressed file.

### 3.6 Image Filters & Adjustments

- **User Story:** *As a user, I want to apply filters and color adjustments to enhance my image.*
- **Functional Requirements:**
  - `FR-FLT-01` (P0): Support preset filters: `Grayscale`, `Sepia`, `Blur`, `Sharpen`, `Vintage`, `Black & White`.
  - `FR-FLT-02` (P0): Support adjustment sliders: `Brightness`, `Contrast`, `Saturation`.
  - `FR-FLT-03` (P0): Live client-side/preview feedback before committing; `Reset` button to revert unsaved changes; `Apply & Save` button to render via Cloudinary and save.
- **Credit Cost:** `1 credit` when clicking `Apply & Save` (previewing/adjusting sliders before saving costs `0 credits`).
- **Acceptance Criteria:**
  - User adjusts Brightness +20 and applies Sepia, clicks `Apply & Save` → 1 credit deducted, Cloudinary renders final image, saved to history.

### 3.7 Image Format Conversion

- **User Story:** *As a user, I want to convert my image between JPG, PNG, WEBP, and AVIF formats.*
- **Functional Requirements:**
  - `FR-CNV-01` (P0): Support output formats: `JPG`, `PNG`, `WEBP`, `AVIF`.
  - `FR-CNV-02` (P0): Display a **transparency compatibility warning** when converting a transparent PNG/WEBP to `JPG` (which does not support alpha transparency).
  - `FR-CNV-03` (P0): Convert via Cloudinary, preview, and download.
- **Credit Cost:** `1 credit` per conversion.
- **Acceptance Criteria:**
  - Converting a transparent PNG to JPG shows a clear warning about white/solid background fill, then outputs a valid `.jpg` file.

### 3.8 Image History

- **User Story:** *As a user, I want to view, download, or delete my previously uploaded and processed images.*
- **Functional Requirements:**
  - `FR-HST-01` (P0): Toggle between Grid view and List view.
  - `FR-HST-02` (P0): Display image thumbnail, operation type, processing date, and file dimensions/size.
  - `FR-HST-03` (P0): Download any historical image (`0 credits`).
  - `FR-HST-04` (P0): Delete image with confirmation dialog (removes MongoDB record and Cloudinary asset).
  - `FR-HST-05` (P0): Server-side pagination (e.g., 12 items per page) and strict ownership validation (`userId === req.user.id`).
- **Acceptance Criteria:**
  - User cannot access or delete another user's image ID (returns `403 Forbidden` or `404 Not Found`).

---

## 4. Credit-Based SaaS Business Model

### 4.1 Credit Rules
- New users receive **10 free credits** once upon registration.
- **Operation Costs:**
  - Image upload: **0 credits**
  - Image preview / slider adjustments: **0 credits**
  - Download previously processed images: **0 credits**
  - AI Background removal: **1 credit**
  - Image resizing: **1 credit**
  - Image compression: **1 credit**
  - Image filters & adjustments (Apply & Save): **1 credit**
  - Format conversion: **1 credit**

### 4.2 Proposed Pricing Packages (Configurable, One-Time Purchases)

| Plan | Price (INR) | Credits | Cost / Credit |
|---|---|---|---|
| **Free** | ₹0 | 10 | ₹0 (One-time signup bonus) |
| **Starter** | ₹99 | 100 | ₹0.99 |
| **Pro** | ₹299 | 500 | ₹0.60 |
| **Business** | ₹699 | 1500 | ₹0.47 |

> *Note: These are proposed, configurable prices stored in the `CreditPackages` collection, not finalized commercial pricing.*

### 4.3 Credit Management & Consistency Requirements
- **Server-Side Authority:** All credit checks, reservations, deductions, and refunds must execute exclusively on the backend.
- **Atomic Reservation & Deduction:** Use MongoDB transactions (`session.withTransaction()`) or atomic `findOneAndUpdate({ _id: userId, credits: { $gte: cost } }, { $inc: { credits: -cost } })` to prevent race conditions and negative balances.
- **Insufficient Credits:** Return `402 Payment Required` (or `400` with `INSUFFICIENT_CREDITS` code) and prompt the user to buy credits.
- **Automatic Refunds:** If an image processing job fails after credit reservation, automatically refund the reserved credit(s) and log a `REFUND` entry in `CreditTransactions`.
- **Idempotency & Duplicate Prevention:** Require an `Idempotency-Key` header (UUID) on processing requests so accidental double-clicks or network retries do not deduct credits twice.
- **Interrupted Job Recovery:** Track `ImageOperations` with `status: 'PROCESSING'`. A scheduled cleanup/recovery check or timeout handler refunds credits for jobs stuck in `PROCESSING` beyond the API timeout threshold.

---

## 5. Razorpay Payment Integration

- **Mode:** **Razorpay Test Mode only** for MVP.
- **Security Rule:** **Never trust payment amounts or payment status provided by the frontend.**

### 5.1 Complete Payment Lifecycle
1. **Package Selection:** User selects a credit package on `/app/credits`. Frontend sends `packageId` to `POST /api/v1/payments/create-order`.
2. **Backend Price Validation:** Backend fetches `CreditPackages` from MongoDB, reads the authoritative `priceInPaise` and `credits`, and creates a Razorpay Order via Razorpay SDK.
3. **Order Persistence:** Backend saves a `Payments` record with `status: 'CREATED'`, `razorpayOrderId`, `amountInPaise`, and `creditsToGrant`.
4. **Razorpay Checkout:** Frontend opens Razorpay Checkout modal using the returned `razorpayOrderId` and public `RAZORPAY_KEY_ID`.
5. **Signature Verification:** On checkout success, frontend sends `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to `POST /api/v1/payments/verify`.
6. **Backend Verification & Credit Allocation:**
   - Backend computes HMAC-SHA256 of `razorpay_order_id + "|" + razorpay_payment_id` using `RAZORPAY_KEY_SECRET`.
   - Verifies signature match, checks payment status/amount with Razorpay API if needed, and atomically updates `Payments.status = 'CAPTURED'` and increments `Users.credits` inside a MongoDB transaction.
7. **Webhook Integration (`POST /api/v1/webhooks/razorpay`):**
   - Verifies `X-Razorpay-Signature` header using `RAZORPAY_WEBHOOK_SECRET`.
   - Handles `payment.captured` and `payment.failed` events idempotently (if already `CAPTURED`, ignore without double-crediting).
8. **Failed & Duplicate Payments:**
   - Failed payments update `Payments.status = 'FAILED'` with failure reason.
   - Duplicate verification/webhook calls are safely ignored via unique `razorpayOrderId` / `razorpayPaymentId` checks.

---

## 6. Application Pages & User Flows

### 6.1 Public Pages
1. **Landing Page (`/`):** Hero section with tagline, interactive before/after demo, feature highlights, pricing preview, FAQ, and CTA ("Start Free with 10 Credits").
2. **Login Page (`/login`):** Clean centered card with "Continue with Google" button, value props, and legal links.
3. **Pricing Page (`/pricing`):** Comparison of Free, Starter, Pro, and Business credit packs with FAQ.
4. **Tools Overview Page (`/tools`):** Detailed showcase of all 5 editing tools.
5. **About Page (`/about`):** Mission, technology overview, and contact info.
6. **Legal Pages (`/privacy`, `/terms`, `/refund-policy`):** Clear SaaS policies.
7. **404 Page (`*`):** Friendly error page with navigation back to Home or Dashboard.

### 6.2 Protected Pages (`/app/*`)
1. **User Dashboard (`/app/dashboard`):**
   - Welcome message with user's name.
   - **KPI Cards:** Available Credits, Total Images Processed, Current Credit Package/Tier.
   - **Quick-Access Tools:** Direct cards to launch Background Removal, Resize, Compress, Filters, or Converter.
   - **Recent Activity:** Latest 5 processed images with quick download.
   - **Buy Credits CTA:** Prominent button to `/app/credits`.
2. **Image Editor Workspace (`/app/editor` & `/app/editor/:imageId`):**
   - **Top Toolbar:** Back to Dashboard, Image Title, Credit Balance pill, Reset button, Download button.
   - **Left Sidebar:** Tool switcher (Background Removal, Resize, Compress, Filters, Convert).
   - **Center Canvas:** Image preview, zoom controls (`25%`–`200%`, Fit), before/after comparison slider.
   - **Right Sidebar:** Tool-specific controls and primary "Apply (1 Credit)" action.
3. **Dedicated Tool Routes (`/app/tools/bg-remove`, `/resize`, `/compress`, `/filters`, `/convert`):** Deep-link directly into the editor with the respective tool pre-selected.
4. **Image History (`/app/history`):** Grid/List toggle, filter by operation, pagination, download, and delete with confirmation modal.
5. **Credit Purchase Page (`/app/credits`):** Package cards, Razorpay Test Mode badge, checkout trigger.
6. **Payment History (`/app/payments`):** Table of past orders, amounts, credits granted, status badges, and receipt/order IDs.
7. **Profile & Settings (`/app/settings`):** Profile info, theme toggle (Dark/Light), credit transaction log, and account deletion option.

---

## 7. UI/UX Design Requirements

### 7.1 Design Direction & Color Palette
- **Style:** Dark-first, minimal, professional AI SaaS with subtle gradient accents (`#8B5CF6` → `#6366F1`), rounded components (`rounded-xl`, `rounded-2xl`), and smooth micro-interactions. Optional light mode toggle.
- **Color Tokens:**
  - Primary: `#8B5CF6` (Violet)
  - Secondary: `#6366F1` (Indigo)
  - Accent: `#22D3EE` (Cyan)
  - Background: `#09090B` (Zinc 950)
  - Card Background: `#18181B` (Zinc 900)
  - Primary Text: `#FAFAFA`
  - Secondary Text: `#A1A1AA`
  - Border: `#27272A`
  - Success: `#22C55E`
  - Error: `#EF4444`

### 7.2 Typography
- **Headings:** `Space Grotesk`
- **Body & UI:** `Inter`

### 7.3 Reusable UI States & Accessibility
- **States:** Every async view must implement **Loading** (skeletons/spinners), **Empty** (illustrative CTA), **Error** (actionable retry), and **Success** (toast + visual update) states.
- **Dialogs:** Destructive actions (delete image, delete account) require a confirmation modal.
- **Accessibility:** WCAG 2.1 AA contrast, keyboard-navigable controls, `aria-label` on icon buttons, focus rings.
- **Responsiveness:** Desktop (3-column editor), Tablet (collapsible sidebars), Mobile (bottom sheet/tabbed tool controls).

---

## 8. System Architecture

### 8.1 High-Level System Architecture
```mermaid
flowchart TB
    User["User Browser (React + Vite + Tailwind)"] -->|HTTPS / REST + Cookies| API["Express.js API Server (Render)"]
    API -->|Mongoose ODM| DB["MongoDB Atlas"]
    API -->|Upload / Transform| CLD["Cloudinary"]
    API -->|AI BG Removal| CB["ClearBackdrop API"]
    API -->|OAuth 2.0| GOOG["Google OAuth"]
    User -->|Checkout Modal| RZP["Razorpay Checkout"]
    API -->|Orders & Verify| RZP
    RZP -->|Webhooks| API
```

### 8.2 Google OAuth Authentication Flow
```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as React Frontend
    participant BE as Express Backend
    participant G as Google OAuth
    participant DB as MongoDB Atlas

    U->>FE: Click "Continue with Google"
    FE->>BE: GET /api/v1/auth/google
    BE->>U: Redirect to Google Consent (with state)
    U->>G: Approve Consent
    G->>BE: GET /api/v1/auth/google/callback?code=...&state=...
    BE->>G: Exchange code for user profile
    BE->>DB: Find or Create User (grant 10 credits if new)
    BE->>U: Set HttpOnly JWT Cookie & Redirect to /app/dashboard
```

### 8.3 Image Upload & Processing Flow
```mermaid
flowchart LR
    A[User Selects Image] --> B[Client Validation <=10MB]
    B --> C[POST /api/v1/images/upload]
    C --> D[Backend Magic-Byte & Size Check]
    D --> E[Upload Original to Cloudinary]
    E --> F[Save Image Doc in MongoDB]
    F --> G[User Selects Tool & Clicks Apply]
    G --> H[Reserve 1 Credit Atomically]
    H --> I{Tool Type?}
    I -->|BG Removal| J[Call ClearBackdrop API]
    I -->|Resize/Compress/Filter/Convert| K[Apply Cloudinary Transformation]
    J --> L[Upload Result to Cloudinary]
    K --> L
    L --> M[Save ImageOperation & Return URL]
```

### 8.4 Credit Reservation & Refund Flow
```mermaid
flowchart TD
    Start[Processing Request + Idempotency-Key] --> CheckIdem{Key Already Processed?}
    CheckIdem -->|Yes| ReturnCached[Return Existing Result]
    CheckIdem -->|No| Reserve[Atomic Deduct 1 Credit in MongoDB]
    Reserve -->|Insufficient Credits| Err402[Return 402 Insufficient Credits]
    Reserve -->|Success| Process[Execute ClearBackdrop / Cloudinary]
    Process -->|Success| Complete[Mark Operation COMPLETED]
    Process -->|Failure / Timeout| Refund[Atomic Refund +1 Credit & Log REFUND]
    Refund --> Err500[Return 502/500 Error with Refund Notice]
```

### 8.5 Razorpay Payment Flow
```mermaid
sequenceDiagram
    participant U as User
    participant FE as React Frontend
    participant BE as Express Backend
    participant R as Razorpay
    participant DB as MongoDB

    U->>FE: Select Credit Package
    FE->>BE: POST /api/v1/payments/create-order (packageId)
    BE->>DB: Fetch Package Price (in paise)
    BE->>R: Create Razorpay Order
    BE->>DB: Save Payment (CREATED)
    BE-->>FE: Return orderId & keyId
    FE->>R: Open Razorpay Checkout
    U->>R: Complete Test Payment
    R-->>FE: payment_id, order_id, signature
    FE->>BE: POST /api/v1/payments/verify
    BE->>BE: Verify HMAC-SHA256 Signature
    BE->>DB: Transaction: Mark CAPTURED + Add Credits
    BE-->>FE: Success + Updated Credit Balance
```

---

## 9. Database Design (MongoDB & Mongoose)

All monetary values are stored as **integer paise** (e.g., ₹99 = `9900`). All collections include `createdAt` and `updatedAt` timestamps.

### 9.1 `Users`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `googleId` | String | Yes | — | Unique index |
| `email` | String | Yes | — | Unique index, lowercase, trimmed |
| `name` | String | Yes | — | Trimmed |
| `avatar` | String | No | `""` | Google profile picture URL |
| `credits` | Number | Yes | `10` | Min `0`, integer |
| `hasReceivedFreeCredits` | Boolean | Yes | `true` | Prevents duplicate welcome bonus |
| `totalImagesProcessed` | Number | Yes | `0` | Min `0` |
| `themePreference` | String | No | `'dark'` | Enum: `['dark', 'light']` |
| `status` | String | Yes | `'active'` | Enum: `['active', 'suspended', 'deleted']` |

### 9.2 `Images`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `Users`, indexed |
| `originalName` | String | Yes | — | Sanitized filename |
| `cloudinaryPublicId` | String | Yes | — | Unique |
| `secureUrl` | String | Yes | — | HTTPS Cloudinary URL |
| `format` | String | Yes | — | Enum: `['jpg', 'jpeg', 'png', 'webp']` |
| `width` | Number | Yes | — | Positive integer |
| `height` | Number | Yes | — | Positive integer |
| `bytes` | Number | Yes | — | Max `10485760` (10 MB) |
| `isDeleted` | Boolean | Yes | `false` | Soft-delete flag |

### 9.3 `ImageOperations`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `Users`, indexed |
| `sourceImageId` | ObjectId | Yes | — | Ref: `Images` |
| `operationType` | String | Yes | — | Enum: `['bg_remove', 'resize', 'compress', 'filter', 'convert']` |
| `parameters` | Mixed | No | `{}` | Tool-specific params (width, quality, etc.) |
| `resultPublicId` | String | No | — | Cloudinary public ID of output |
| `resultUrl` | String | No | — | HTTPS URL of processed image |
| `resultFormat` | String | No | — | Output format |
| `resultBytes` | Number | No | — | Output file size |
| `creditsUsed` | Number | Yes | `1` | `0` or `1` |
| `idempotencyKey` | String | Yes | — | Unique index (sparse/compound with `userId`) |
| `status` | String | Yes | `'PROCESSING'` | Enum: `['PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED']` |
| `errorMessage` | String | No | — | Populated on failure |

### 9.4 `CreditTransactions`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `Users`, indexed |
| `type` | String | Yes | — | Enum: `['SIGNUP_BONUS', 'PURCHASE', 'DEDUCTION', 'REFUND']` |
| `amount` | Number | Yes | — | Positive for credit, negative for debit |
| `balanceAfter` | Number | Yes | — | Snapshot of user balance |
| `referenceId` | String | No | — | `operationId` or `paymentId` |
| `description` | String | Yes | — | Human-readable summary |

### 9.5 `CreditPackages`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `slug` | String | Yes | — | Unique (`'starter'`, `'pro'`, `'business'`) |
| `name` | String | Yes | — | Display name |
| `priceInPaise` | Number | Yes | — | Integer > 0 |
| `credits` | Number | Yes | — | Integer > 0 |
| `isActive` | Boolean | Yes | `true` | Controls visibility |

### 9.6 `Payments`
| Field | Type | Required | Default | Notes / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `Users`, indexed |
| `packageId` | ObjectId | Yes | — | Ref: `CreditPackages` |
| `razorpayOrderId` | String | Yes | — | Unique index |
| `razorpayPaymentId` | String | No | — | Unique sparse index |
| `razorpaySignature` | String | No | — | Stored for audit |
| `amountInPaise` | Number | Yes | — | Authoritative backend amount |
| `currency` | String | Yes | `'INR'` | — |
| `creditsToGrant` | Number | Yes | — | — |
| `status` | String | Yes | `'CREATED'` | Enum: `['CREATED', 'CAPTURED', 'FAILED']` |
| `failureReason` | String | No | — | — |

---

## 10. REST API Design (`/api/v1`)

### 10.1 Standard Response Format
```json
// Success
{ "success": true, "message": "Operation successful", "data": { ... } }

// Error
{ "success": false, "error": { "code": "INSUFFICIENT_CREDITS", "message": "You need 1 credit to perform this action." } }
```

### 10.2 Endpoint Specifications

| Module | Method & Endpoint | Auth | Description |
|---|---|---|---|
| **Health** | `GET /api/v1/health` | Public | Returns `{ status: "ok", db: "connected" }` |
| **Auth** | `GET /api/v1/auth/google` | Public | Initiates Google OAuth2 redirect |
| **Auth** | `GET /api/v1/auth/google/callback` | Public | Handles OAuth callback, sets HttpOnly JWT cookie |
| **Auth** | `POST /api/v1/auth/logout` | Private | Clears auth cookie |
| **Auth** | `GET /api/v1/auth/me` | Private | Returns current user profile & credits |
| **User** | `PATCH /api/v1/users/profile` | Private | Updates `name` or `themePreference` |
| **User** | `DELETE /api/v1/users/account` | Private | Soft-deletes account and cleans up assets |
| **Dashboard** | `GET /api/v1/dashboard` | Private | Returns credits, total processed, recent 5 operations |
| **Images** | `POST /api/v1/images/upload` | Private | Uploads original image (multipart, max 10MB) |
| **Images** | `GET /api/v1/images/history` | Private | Paginated list (`?page=1&limit=12&type=all`) |
| **Images** | `GET /api/v1/images/:id` | Private | Get single image/operation details (ownership checked) |
| **Images** | `DELETE /api/v1/images/:id` | Private | Deletes image from MongoDB & Cloudinary |
| **Tools** | `POST /api/v1/tools/bg-remove` | Private | Body: `{ imageId }` + `Idempotency-Key` header |
| **Tools** | `POST /api/v1/tools/resize` | Private | Body: `{ imageId, width, height, maintainAspectRatio }` |
| **Tools** | `POST /api/v1/tools/compress` | Private | Body: `{ imageId, quality }` (`10-100`) |
| **Tools** | `POST /api/v1/tools/filter` | Private | Body: `{ imageId, preset, brightness, contrast, saturation }` |
| **Tools** | `POST /api/v1/tools/convert` | Private | Body: `{ imageId, targetFormat }` (`jpg|png|webp|avif`) |
| **Credits** | `GET /api/v1/credits/packages` | Public | Lists active `CreditPackages` |
| **Credits** | `GET /api/v1/credits/transactions` | Private | Paginated `CreditTransactions` |
| **Payments** | `POST /api/v1/payments/create-order` | Private | Body: `{ packageId }` → returns Razorpay order |
| **Payments** | `POST /api/v1/payments/verify` | Private | Verifies signature & allocates credits |
| **Payments** | `GET /api/v1/payments/history` | Private | Paginated `Payments` history |
| **Webhooks** | `POST /api/v1/webhooks/razorpay` | Signature | Raw body HMAC verification for Razorpay events |

---

## 11. Security Requirements

- **OAuth & Cookies:** Validate OAuth `state` parameter. Store JWT in `HttpOnly`, `Secure` (in production), `SameSite=None` (required for cross-origin Vercel ↔ Render) cookie with reasonable expiration (e.g., 7 days).
- **CORS:** Whitelist only `FRONTEND_URL` with `credentials: true`.
- **Headers & Rate Limiting:** Use `helmet()` and `express-rate-limit` (stricter limits on `/auth`, `/payments`, and `/tools`).
- **File & Input Validation:** Validate all inputs with `zod`/`joi`. Verify uploaded files using `file-type` magic bytes, enforce 10 MB max size and safe dimension bounds.
- **Ownership & SSRF:** Every `/images/:id` or `/tools/*` call must verify `image.userId.equals(req.user._id)`. Never fetch arbitrary user-supplied URLs on the server.
- **Payment & Credit Integrity:** Verify Razorpay signatures on the server using `crypto.createHmac('sha256', RAZORPAY_KEY_SECRET)`. Use atomic MongoDB operations for credits.
- **Secrets:** Never expose `JWT_SECRET`, `CLEARBACKDROP_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_SECRET`, or `MONGODB_URI` to the frontend.

---

## 12. Project Folder Structure

*(Proposed structure only — do not create folders yet.)*

```text
imgpxlai/
├── client/                         # React + Vite + Tailwind Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/             # Reusable UI (Button, Modal, Toast, Skeleton)
│   │   ├── constants/              # Tool presets, routes, API endpoints
│   │   ├── context/                # AuthContext, ThemeContext
│   │   ├── features/               # Editor, History, Payments feature modules
│   │   ├── hooks/                  # useAuth, useCredits, useImageUpload
│   │   ├── layouts/                # PublicLayout, DashboardLayout, EditorLayout
│   │   ├── pages/                  # Public & Protected pages
│   │   ├── routes/                 # AppRoutes, ProtectedRoute
│   │   ├── services/               # Axios instance & API service modules
│   │   └── utils/                  # Formatters, file size helpers
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                         # Node.js + Express Backend
│   ├── src/
│   │   ├── config/                 # db.js, cloudinary.js, razorpay.js, env.js
│   │   ├── constants/              # Error codes, credit costs, enums
│   │   ├── controllers/            # Thin HTTP request/response handlers
│   │   ├── integrations/           # clearBackdrop.service.js
│   │   ├── middleware/             # auth.js, errorHandler.js, rateLimiter.js, upload.js
│   │   ├── models/                 # Mongoose schemas
│   │   ├── routes/                 # /api/v1 route definitions
│   │   ├── services/               # Business logic (credit, payment, image, auth)
│   │   ├── utils/                  # ApiError, asyncHandler, idempotency
│   │   ├── validators/             # Zod/Joi request schemas
│   │   └── app.js                  # Express app setup
│   ├── tests/                      # Unit & integration tests
│   ├── server.js                   # Entry point
│   └── package.json
├── PRD.md
└── README.md
```

---

## 13. Environment Configuration

### 13.1 Frontend (`client/.env.example`)
*All `VITE_*` variables are public and bundled into the browser.*
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

### 13.2 Backend (`server/.env.example`)
*All backend variables are **private** and must never be committed or exposed.*
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/imgpxlai

# Auth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ClearBackdrop AI
CLEARBACKDROP_API_KEY=your_clearbackdrop_api_key
CLEARBACKDROP_API_URL=https://api.clearbackdrop.example/v1/remove

# Razorpay (Test Mode)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

---

## 14. Non-Functional Requirements

- **Performance:** Landing page LCP < 2.5s; API responses (non-image-processing) < 300ms; image processing timeout set to 45s.
- **Reliability & Retries:** Transient Cloudinary/ClearBackdrop 5xx errors retried up to 2 times with exponential backoff before triggering automatic credit refund.
- **Browser Compatibility:** Latest 2 versions of Chrome, Edge, Firefox, and Safari.
- **Logging & Monitoring:** Structured JSON logs in production (`pino`/`morgan`), never logging JWTs, cookies, or API secrets.
- **Data Privacy:** Users can delete individual images or their entire account, which purges Cloudinary assets.

---

## 15. Testing Strategy

- **Unit Tests:** Credit calculation, atomic deduction/refund logic, Razorpay HMAC signature verification, Zod validators.
- **Integration & API Tests:** Auth cookie flow, file upload magic-byte rejection, concurrent credit deduction race-condition test, duplicate idempotency key test, duplicate Razorpay webhook test.
- **End-to-End & UI Tests:** Google login → upload → background removal → download; insufficient credits → Razorpay test checkout → credit balance update; responsive mobile editor layout.

---

## 16. Deployment Strategy

- **Frontend (Vercel):** Connect GitHub repo (`client` root), set `VITE_API_BASE_URL` and `VITE_RAZORPAY_KEY_ID`, configure `vercel.json` rewrite (`/*` → `/index.html`) for SPA routing.
- **Backend (Render):** Connect GitHub repo (`server` root), build `npm install`, start `node server.js`, set all private env vars, enable health check on `/api/v1/health`.
- **Cross-Origin Cookies:** Backend sets `SameSite=None; Secure` in production; CORS `origin` set to exact Vercel URL.
- **External Dashboards:** Add production Render callback URL to Google Cloud Console OAuth authorized redirects; configure Razorpay Test Mode webhook URL to `https://<render-app>/api/v1/webhooks/razorpay`.

---

## 17. Development Roadmap

### Phase 1: Project Setup & Design System
- **Objective:** Initialize monorepo (`client` & `server`), Tailwind CSS, fonts, and base UI tokens.
- [ ] Initialize `client` with Vite + React (JS) + Tailwind CSS
- [ ] Configure `Space Grotesk` & `Inter` fonts and dark-first color tokens
- [ ] Build reusable UI primitives (Button, Card, Modal, Toast, Skeleton)
- **DoD:** Dev server runs cleanly with styled component showcase.

### Phase 2: Landing Page & Public Pages
- **Objective:** Build all public marketing and legal pages.
- [ ] Implement Landing, Pricing, Tools Overview, About, Login, Legal, and 404 pages
- **DoD:** All public routes render responsively with zero console errors.

### Phase 3: Backend Foundation & Database Connection
- **Objective:** Set up Express server, MongoDB Atlas connection, and error handling.
- [ ] Initialize `server` with Express, Helmet, CORS, rate limiting, and `/api/v1/health`
- [ ] Connect Mongoose to MongoDB Atlas and define all 6 schemas
- **DoD:** Health endpoint returns `200 OK` with `db: "connected"`.

### Phase 4: Authentication & User Management
- **Objective:** Implement Google OAuth 2.0 + HttpOnly JWT sessions.
- [ ] Implement `/auth/google`, `/auth/google/callback`, `/auth/me`, `/auth/logout`
- [ ] Grant 10 free credits once on first login
- [ ] Implement `ProtectedRoute` on frontend
- **DoD:** Users can log in with Google, persist session across refresh, and log out.

### Phase 5: Dashboard & Image Upload
- **Objective:** Build user dashboard and Cloudinary image upload pipeline.
- [ ] Implement `POST /api/v1/images/upload` with magic-byte & 10 MB validation
- [ ] Build Dashboard KPI cards and drag-and-drop uploader
- **DoD:** Valid images upload to Cloudinary and appear in MongoDB.

### Phase 6: Credit Management System
- **Objective:** Implement atomic credit reservation, deduction, and refund services.
- [ ] Build `creditService` with MongoDB transactions and `Idempotency-Key` support
- [ ] Implement `GET /api/v1/credits/transactions`
- **DoD:** Concurrent requests cannot overdraw credits; failed jobs refund automatically.

### Phase 7: AI Background Removal
- **Objective:** Integrate ClearBackdrop API and before/after editor canvas.
- [ ] Build `clearBackdrop.service.js` and `POST /api/v1/tools/bg-remove`
- [ ] Build Editor Workspace with before/after slider and PNG download
- **DoD:** Background removal works end-to-end and refunds on API failure.

### Phase 8: Image Resize, Compression, Filters & Conversion
- **Objective:** Implement remaining 4 Cloudinary-powered editing tools.
- [ ] Implement `/tools/resize`, `/tools/compress`, `/tools/filter`, `/tools/convert`
- [ ] Build right-sidebar controls, presets, and JPG transparency warning
- **DoD:** All 5 editing tools deduct 1 credit and produce downloadable outputs.

### Phase 9: Image History & Downloads
- **Objective:** Build paginated history with grid/list views and deletion.
- [ ] Implement `/images/history` and `DELETE /api/v1/images/:id`
- [ ] Build History page with confirmation modal
- **DoD:** Users can view, download (0 credits), and delete only their own images.

### Phase 10: Razorpay Payment Integration
- **Objective:** Enable Test Mode credit package purchases.
- [ ] Implement `/payments/create-order`, `/payments/verify`, `/webhooks/razorpay`
- [ ] Build Credit Purchase & Payment History pages
- **DoD:** Test Mode payment grants credits atomically and prevents duplicates.

### Phase 11: Profile & Settings
- **Objective:** Allow profile updates, theme switching, and account deletion.
- [ ] Implement `/users/profile` and `/users/account`
- **DoD:** Theme preference persists and account deletion cleans up data.

### Phase 12: Security, Testing & Optimization
- **Objective:** Harden security and verify all critical flows.
- [ ] Run unit, integration, concurrency, and security tests
- **DoD:** All P0 acceptance criteria pass.

### Phase 13: Deployment
- **Objective:** Deploy frontend to Vercel and backend to Render.
- [ ] Configure production env vars, CORS, OAuth redirects, and Razorpay webhooks
- **DoD:** Live production URLs pass end-to-end smoke tests.

---

## 18. MVP Scope & Future Enhancements

- **In Scope (MVP):** Google OAuth, 10 free credits, 5 core tools (BG Removal, Resize, Compress, Filters, Convert), Image History, One-time Razorpay Test Mode credit packs.
- **Out of Scope (Future):** AI image generation, object removal, upscaling, restoration, background replacement, generative fill, bulk processing, watermarks, text/sticker overlays, monthly subscriptions, team workspaces, admin dashboard, public developer API, mobile app.

---

## 19. Product Success Metrics (KPIs)

- **Acquisition:** Total registered users, daily/weekly active users (DAU/WAU).
- **Engagement:** Total image uploads, successful operations per user, most-used tool.
- **Reliability:** Image processing success rate (target > 98%), average processing time (< 5s).
- **Monetization:** Free-to-paid conversion rate, credit package purchase volume, payment success rate.

---

## 20. Risks, Assumptions, and Dependencies

- **Pending Technical Verification (ClearBackdrop API):** Exact endpoint URL, authentication header format, request/response payload schema, rate limits, and pricing for ClearBackdrop API are **not yet verified** against official documentation and must be confirmed before Phase 7.
- **Render Free/Starter Tier Cold Starts:** Render free-tier services sleep after inactivity, causing initial request latency.
- **Cloudinary & Razorpay Limits:** Free/test tiers have bandwidth and rate limits; monitor usage during testing.
- **Pricing Assumption:** Proposed INR credit packages (₹99 / ₹299 / ₹699) are configurable placeholders for MVP validation.

---

## 21. AI Coding Agent Development Rules

1. Treat `PRD.md` as the **single source of truth**.
2. Strictly follow the mandatory technology stack (React JS, Vite, Tailwind, Node/Express, MongoDB/Mongoose, Cloudinary, ClearBackdrop, Razorpay Test Mode).
3. Do not introduce unnecessary dependencies or implement features outside MVP scope.
4. Do not change existing working functionality unnecessarily.
5. Build reusable, maintainable components and follow separation of concerns (thin controllers, business logic in services).
6. Never hardcode credentials; use environment variables.
7. Never use fake API responses or placeholder functionality in completed features.
8. Handle loading, error, success, and empty states in every UI view.
9. Validate all requests on the backend.
10. Test every module before marking it complete.
11. Implement the application phase by phase and update the checklist as tasks are completed.
12. Ask for approval before major architectural changes.
13. Prioritize security, simplicity, and maintainability.
