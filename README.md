# imgpxlai

**Transform Your Images. Powered by AI.**

[![Release](https://img.shields.io/github/v/release/abhishek-kr01/imgpxlai?color=8B5CF6)](https://github.com/abhishek-kr01/imgpxlai/releases/latest)
[![Status](https://img.shields.io/badge/status-live-22C55E)](https://imgpxlai.poddarji.com)
[![Node.js](https://img.shields.io/badge/node-22.x-339933)](https://nodejs.org)

**imgpxlai** is a full-stack, AI-powered image editing SaaS web application built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB Atlas. Users can authenticate with Google, upload images securely to Cloudinary, apply AI background removal and cloud transformations in a unified dark-first editor, manage their image history, and purchase one-time credit packages via Razorpay (Test Mode).

---

## Live Production URLs

- **Frontend (Vercel):** https://imgpxlai.poddarji.com
- **Backend API (Render):** https://api-imgpxlai.poddarji.com
- **Health Check:** `GET https://api-imgpxlai.poddarji.com/api/v1/health`
- **GitHub Releases:** [Latest Release](https://github.com/abhishek-kr01/imgpxlai/releases/latest)

---

## Core Features

- **Google OAuth 2.0 + HttpOnly JWT Sessions:** Secure authentication with automatic one-time allocation of 10 free signup credits.
- **Secure Image Upload & Storage:** Drag-and-drop and file picker supporting JPG, JPEG, PNG, and WEBP up to 10 MB with magic-byte validation (`file-type`) and authenticated Cloudinary storage.
- **Unified Image Editor Workspace:**
  - **AI Background Removal:** One-click background removal via ClearBackdrop API with transparent PNG output and before/after comparison slider.
  - **Image Resizer:** Custom pixel dimensions, aspect ratio lock, and social media presets.
  - **Image Compressor:** Quality slider (10–100%) and Low/Medium/High presets with actual byte savings.
  - **Image Filters & Adjustments:** Grayscale, Sepia, Vintage, Black & White, plus Brightness, Contrast, Saturation, Blur, and Sharpen.
  - **Image Format Converter:** Convert between JPG, PNG, WEBP, and AVIF with JPG transparency warnings and direct file downloads.
- **Image History & Account Settings:** Grid/List views, filename search, operation filtering, sorting, pagination, Open in Editor, direct download (0 credits), image deletion, credit transaction ledger, and account deletion.
- **Credit-Based Monetization:** Atomic MongoDB transaction-backed credit reservations, finalizations, automatic failure refunds, `Idempotency-Key` protection, and Razorpay Test Mode checkout + raw-body webhook verification.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (JavaScript), Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js (`22.x`), Express.js (Modular Monolith), Zod |
| Database | MongoDB Atlas + Mongoose (`v9`) |
| Authentication | Google OAuth 2.0 + JWT (`HttpOnly` cookies) |
| Image Storage & Transforms | Cloudinary (authenticated delivery, resize, compress, filters, convert) |
| AI Background Removal | ClearBackdrop API |
| Payments | Razorpay (Test Mode) |
| CI/CD & Hosting | GitHub Actions, Vercel (Frontend), Render (Backend) |

---

## System Architecture

```mermaid
flowchart TB
    Client["React + Vite + Tailwind (Vercel)"] -->|HTTPS REST + HttpOnly Cookie| Server["Express.js Modular Monolith (Render)"]
    Server -->|Mongoose v9 + Transactions| Mongo["MongoDB Atlas"]
    Server -->|Authenticated Upload & Transforms| Cloudinary["Cloudinary"]
    Server -->|AI Background Removal| ClearBackdrop["ClearBackdrop API"]
    Server -->|OAuth 2.0 Verification| Google["Google OAuth 2.0"]
    Client -->|Checkout Modal| Razorpay["Razorpay Test Mode"]
    Server -->|Orders, Verify & Raw-Body Webhooks| Razorpay
```

---

## Project Structure

```text
imgpxlai/
├── .github/workflows/ci.yml        # GitHub Actions CI (Frontend lint/build + Backend tests)
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/             # Reusable UI primitives & shared components
│   │   ├── constants/              # Pricing, tool presets, static data
│   │   ├── context/                # AuthContext
│   │   ├── hooks/                  # useAuth
│   │   ├── layouts/                # PublicLayout, AuthLayout, DashboardLayout, EditorLayout
│   │   ├── pages/                  # Public & Protected pages
│   │   ├── routes/                 # ProtectedRoute
│   │   └── services/               # Axios client, authService, dashboardService, editorService
│   └── vercel.json                 # SPA rewrite configuration
├── server/                         # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/                 # MongoDB Atlas connection
│   │   ├── controllers/            # Thin HTTP handlers
│   │   ├── integrations/           # Google OAuth, Cloudinary, ClearBackdrop, Razorpay
│   │   ├── middleware/             # Auth, CSRF origin, Multer upload, Idempotency, ErrorHandler
│   │   ├── models/                 # User, Image, ImageOperation, CreditTransaction, IdempotencyRecord, CreditPackage, Payment
│   │   ├── routes/                 # /api/v1/* routes
│   │   └── services/               # Business logic & atomic transactions
│   └── tests/                      # Vitest + Supertest unit & real MongoDB integration tests
├── design/                         # Original Google Stitch design references
├── PRD.md                          # Product Requirements Document
├── IMPLEMENTATION_PLAN.md          # Phase-wise technical roadmap
└── AGENTS.md                       # AI coding agent & Git workflow rules
```

---

## Local Setup

### Prerequisites
- Node.js `22.x` and `npm`
- MongoDB Atlas cluster (replica set enabled for transactions)
- Google Cloud OAuth 2.0 credentials, Cloudinary account, ClearBackdrop API key, and Razorpay Test Mode keys

### 1. Clone & Configure Environment
```bash
git clone https://github.com/abhishek-kr01/imgpxlai.git
cd imgpxlai
```
Copy `client/.env.example` and `server/.env.example` to configure your local `.env` values (never commit `.env`):
- **Frontend (`client/.env.example`):** `VITE_API_BASE_URL`, `VITE_RAZORPAY_KEY_ID`
- **Backend (`server/.env.example`):** `NODE_ENV`, `PORT`, `FRONTEND_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLEARBACKDROP_API_KEY`, `CLEARBACKDROP_API_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

### 2. Run Backend & Frontend
```bash
# Terminal 1 — Backend
cd server
npm ci
npm run dev

# Terminal 2 — Frontend
cd client
npm ci
npm run dev
```

---

## API Overview (`/api/v1`)

| Module | Endpoints |
|---|---|
| **Health** | `GET /health` |
| **Auth** | `GET /auth/google`, `GET /auth/google/callback`, `GET /auth/me`, `POST /auth/logout` |
| **Dashboard** | `GET /dashboard` |
| **Images** | `POST /images/upload`, `GET /images`, `GET /images/history`, `GET /images/:imageId`, `DELETE /images/:imageId` |
| **Tools** | `POST /tools/bg-remove`, `POST /tools/resize`, `POST /tools/compress`, `POST /tools/filter`, `POST /tools/convert` |
| **Credits** | `GET /credits/balance`, `GET /credits/transactions` |
| **Users** | `PATCH /users/profile`, `DELETE /users/account` |
| **Payments** | `GET /payments/packages`, `POST /payments/create-order`, `POST /payments/verify`, `GET /payments/history` |
| **Webhooks** | `POST /webhooks/razorpay` |

---

## Security, Testing & CI/CD

- **Security:** `helmet()`, strict `FRONTEND_URL` CORS, `verifyCsrfOrigin` on state-changing routes, `HttpOnly` JWT cookies, `express-rate-limit`, `trust proxy` in production, `file-type` magic-byte checks, `zod` validation, and raw-body HMAC-SHA256 Razorpay webhook verification.
- **Testing:** `41/41` backend tests passing via `vitest run` (including real MongoDB Atlas replica-set concurrency and payment idempotency tests); `oxlint` (`0` warnings/errors) and `vite build` on the frontend.
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) runs frontend lint/build and backend unit/API tests on every push and PR targeting `develop` and `main`.

---

## Known Limitations

- **Razorpay Test Mode:** Payments currently operate in **Razorpay Test Mode**; Live Mode keys and business KYC are required before accepting real payments.
- **ClearBackdrop Free Tier:** Subject to ClearBackdrop free-tier rate limits (80/day, 40/hour).

---

## Author

- **Abhishek Kumar**
- **GitHub:** https://github.com/abhishek-kr01
- **Portfolio:** https://abhishek.poddarji.com
