# imgpxlai

**Transform Your Images. Powered by AI.**

**imgpxlai** is an all-in-one, AI-powered image editing SaaS web application (MVP v1.0) where users can upload, edit, transform, optimize, and download images using AI-powered and cloud-based tools.

---

## Current Status
- **Stage:** Documentation, Design Import & Git Workflow Setup Complete (`PRD.md`, `IMPLEMENTATION_PLAN.md`, `AGENTS.md`, `design/`).
- **Application Code:** Not yet initialized (awaiting Phase 0 / Phase 1 approval).

---

## Mandatory Technology Stack
- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS
- **Backend:** Node.js, Express.js (Modular Monolith)
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** Google OAuth 2.0 + JWT (`HttpOnly` cookies)
- **Image Storage & Transforms:** Cloudinary (resize, compress, filters, convert)
- **AI Background Removal:** ClearBackdrop API
- **Payments:** Razorpay (Test Mode)
- **Deployment:** Vercel (frontend), Render (backend)

---

## Core MVP Capabilities
1. Google OAuth 2.0 authentication with 10 free signup credits
2. Drag-and-drop image upload (JPG, JPEG, PNG, WEBP up to 10 MB)
3. AI Background Removal (transparent PNG output)
4. Image Resizing (custom dimensions + social media presets)
5. Image Compression (Low/Medium/High presets + quality slider)
6. Image Filters & Adjustments (Grayscale, Sepia, Blur, Sharpen, Vintage, B&W, Brightness, Contrast, Saturation)
7. Image Format Conversion (JPG, PNG, WEBP, AVIF with transparency warning)
8. Image History (Grid/List, pagination, download, delete)
9. One-time Credit Packages via Razorpay Test Mode

---

## Documentation & Design References
- [PRD.md](./PRD.md) — Product requirements, business rules, DB & API specs
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Phase-wise roadmap & task tracking (`P00-T01`–`P12-T03`)
- [AGENTS.md](./AGENTS.md) — AI coding agent rules & Git workflow
- [design/imgpxlai_design_system.md](./design/imgpxlai_design_system.md) — Dark-first design system
- [design/DESIGN_MAPPING.md](./design/DESIGN_MAPPING.md) — Screen-to-route mapping

---

## Git Branching & Commit Workflow
- `main`: Stable, production-ready releases.
- `develop`: Primary integration branch.
- `feature/<name>`, `fix/<name>`, `hotfix/<name>`, `refactor/<name>`, `chore/<name>`, `docs/<name>`, `test/<name>`, `ci/<name>`: Short-lived branches (no phase numbers in branch names).
- **Commits:** Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat(scope): ...`, `fix(scope): ...`, `chore: ...`).
- **CI/CD (Planned):** GitHub Actions will run frontend lint/test/build and backend tests on PRs targeting `develop` and `main` once application code is initialized.
