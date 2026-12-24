# imgpxlai

**Transform Your Images. Powered by AI.**

**imgpxlai** is an all-in-one, AI-powered image editing SaaS web application (MVP v1.0) where users can upload, edit, transform, optimize, and download images using AI-powered and cloud-based tools.

---

## Live Production URLs
- **Frontend (Vercel):** https://imgpxlai.poddarji.com
- **Backend API (Render):** https://api-imgpxlai.poddarji.com
- **Health Check:** `GET https://api-imgpxlai.poddarji.com/api/v1/health`

---

## Current Status
- **Phases 0–12 Implemented & Deployed:** All core MVP features, security hardening, CI/CD, and production deployment are live.
- **Payments:** Running in **Razorpay Test Mode** (Live Mode is pending final business/KYC activation).

---

## Mandatory Technology Stack
- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS
- **Backend:** Node.js (`22.x`), Express.js (Modular Monolith)
- **Database:** MongoDB Atlas + Mongoose (`v9`)
- **Authentication:** Google OAuth 2.0 + JWT (`HttpOnly` cookies)
- **Image Storage & Transforms:** Cloudinary (authenticated delivery, resize, compress, filters, convert)
- **AI Background Removal:** ClearBackdrop API
- **Payments:** Razorpay (Test Mode)
- **Deployment:** Vercel (frontend), Render (backend)

---

## Core MVP Capabilities
1. Google OAuth 2.0 authentication with 10 free signup credits
2. Drag-and-drop image upload (JPG, JPEG, PNG, WEBP up to 10 MB)
3. AI Background Removal (transparent PNG output via ClearBackdrop)
4. Image Resizing (custom dimensions + social media presets + aspect ratio lock)
5. Image Compression (Low/Medium/High presets + quality slider)
6. Image Filters & Adjustments (Grayscale, Sepia, Vintage, B&W, Brightness, Contrast, Saturation, Blur, Sharpen)
7. Image Format Conversion (JPG, PNG, WEBP, AVIF with JPG transparency warning)
8. Image History (Grid/List, search, filter, sort, pagination, Open in Editor, direct download, delete)
9. One-time Credit Packages via Razorpay Test Mode + Payment History & Credit Transaction Ledger

---

## Local Setup & Deployment
- **Frontend (`client/`):** `npm ci` → `npm run dev` (or `npm run build` for `dist/`)
- **Backend (`server/`):** `npm ci` → `npm run dev` (or `npm start` for `node server.js`)
- **Environment Templates:** See [client/.env.example](./client/.env.example) and [server/.env.example](./server/.env.example).

---

## Known Limitations & Pending Items
- **Razorpay Live Mode:** Currently operating in Razorpay Test Mode; Live Mode keys and business KYC are required before accepting real payments.
- **ClearBackdrop Free Tier:** Subject to ClearBackdrop free-tier rate limits (80/day, 40/hour).
- **CI/CD:** GitHub Actions runs frontend lint/build and backend unit/API tests on PRs targeting `develop` and `main`.

---

## Documentation & Design References
- [PRD.md](./PRD.md) — Product requirements, business rules, DB & API specs
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Phase-wise roadmap & task tracking (`P00-T01`–`P12-T03`)
- [AGENTS.md](./AGENTS.md) — AI coding agent rules & Git workflow
- [design/imgpxlai_design_system.md](./design/imgpxlai_design_system.md) — Dark-first design system
- [design/DESIGN_MAPPING.md](./design/DESIGN_MAPPING.md) — Screen-to-route mapping
