# AGENTS.md — AI Coding Agent Instructions for imgpxlai

## 1. Project Context
- **Project Name:** imgpxlai
- **Product Type:** AI Image Editing SaaS (Web Application, MVP v1.0)
- **Development Approach:** AI-assisted Vibe Coding
- **Architecture:** Modular full-stack web application (`client/` React + Vite + Tailwind SPA, `server/` Node.js + Express.js modular monolith)

---

## 2. Mandatory Source of Truth
1. **`PRD.md`**: Product requirements, features, business rules, database/API specs, and MVP scope.
2. **`IMPLEMENTATION_PLAN.md`**: Technical architecture, phase-wise roadmap, dependencies, and task tracking (`P00-T01`–`P12-T03`).
3. **`design/imgpxlai_design_system.md`**: Visual design system (colors, typography, spacing, elevation).
4. **`design/DESIGN_MAPPING.md`**: Screen-to-component and route mapping.
5. **`design/*/code.html`**: Original Google Stitch visual references (read-only).
6. **`AGENTS.md`**: Permanent development rules and agent workflow.
7. **`README.md`**: Setup, usage, and deployment documentation.

> Always read relevant docs before coding. If documents conflict, report the conflict and request approval—never silently alter requirements.

---

## 3. Mandatory Technology Stack
- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** Google OAuth 2.0 + JWT (`HttpOnly` cookies)
- **Image Storage & Transforms:** Cloudinary (storage, resize, compress, filters, convert)
- **AI Background Removal:** ClearBackdrop API
- **Payments:** Razorpay (Test Mode only)
- **Deployment:** Vercel (frontend), Render (backend), Git + GitHub

**Strictly Prohibited:** Next.js, TypeScript, Firebase, Supabase, microservices, Kubernetes, Redis, or unapproved stack replacements.

---

## 4. General Development Rules
- Implement **only** the approved phase and tasks; never implement unapproved features.
- Inspect existing code before editing; preserve working functionality and user changes.
- Follow separation of concerns; avoid duplicate code, premature optimization, and unnecessary dependencies.
- Remove unused imports and dead code introduced by your changes.
- Never hardcode credentials, fabricate API responses/test results, or mark incomplete tasks as done.
- Ask for approval before destructive operations or major architectural changes.

---

## 5. Frontend Standards (`client/`)
- Use functional React components, hooks, `PascalCase` for components, and `camelCase` for variables/functions.
- Keep pages focused on composition; separate API calls (`services/`) and business logic from presentational components.
- Use centralized Axios config (`withCredentials: true`) and `ProtectedRoute` for private pages.
- Include **loading, success, error, and empty states** on all async views; prevent duplicate form submissions.
- Ensure keyboard navigation, accessible labels, and desktop/tablet/mobile responsiveness.

---

## 6. Google Stitch Design Rules (`design/`)
Before building any page: read `design/DESIGN_MAPPING.md`, inspect the corresponding `design/<screen>/code.html`, and check `design/imgpxlai_design_system.md`.
- Preserve colors (`#09090B`–`#202024`, `#8B5CF6`, `#6366F1`, `#22D3EE`), typography (`Space Grotesk`, `Inter`), spacing, borders (`1px solid #27272A`), and layouts.
- Convert HTML into reusable React components using `PublicLayout`, `AuthLayout`, `DashboardLayout`, and a shared `EditorLayout` for all 5 tools.
- **Do not** copy `cdn.tailwindcss.com` or inline `<script>` tags into React. Replace static sample data with real API data during integration. Never modify original `design/` files.

---

## 7. Backend Standards (`server/`)
- Modular monolith: `routes/` → `controllers/` (thin) → `services/` (business logic) → `models/` & `integrations/`.
- Use `zod` request validation, `asyncHandler`, centralized `errorHandler`, `helmet()`, restricted `cors()`, `express-rate-limit`, and structured logging (never log tokens, cookies, or secrets).
- Maintain `GET /api/v1/health` and graceful shutdown (`SIGTERM`/`SIGINT`).
- Configure explicit timeouts (45s) and safe retries (max 2 on 5xx) for external APIs.

---

## 8. MongoDB & Database Standards
- Follow the 6 schemas in `PRD.md` (`Users`, `Images`, `ImageOperations`, `CreditTransactions`, `CreditPackages`, `Payments`) with `timestamps: true`.
- Store monetary amounts in **integer paise**, image metadata in MongoDB, and image binaries in Cloudinary.
- Enforce `userId` ownership, pagination, atomic credit updates, and MongoDB transactions where consistency requires them.

---

## 9. Authentication & Security Rules
- Validate Google OAuth `state`; store JWT in `HttpOnly`, `Secure` (prod), `SameSite=None` (prod) cookies.
- Enforce auth and resource ownership on the backend—never rely solely on frontend route guards.
- Validate uploaded files by magic bytes (`file-type`), MIME type, 10 MB max size, and dimensions.
- Prevent SSRF (never fetch arbitrary user-supplied URLs). Never expose stack traces or secrets in production.
- Maintain `.env.example` without secrets; never commit `.env`.

---

## 10. Image Processing, Credits & Razorpay Rules
- **Image Processing:** Preserve originals; validate params & ownership; reserve 1 credit atomically with `Idempotency-Key`; refund automatically on failure.
- **Credits:** Backend-only authority; 10 free credits granted once on signup; balance must never go negative; every change logged in `CreditTransactions`.
- **Razorpay (Test Mode):** Validate package prices on backend; verify payment & raw-body webhook HMAC signatures; process idempotently so credits are never granted twice. Never collect card details directly.
- **External APIs:** Never invent unverified endpoints or payloads (e.g., ClearBackdrop API must be verified against official docs before Phase 7).

---

## 11. Testing & Quality Assurance
- Run relevant unit, component, API integration, concurrency, and security tests during **every** phase.
- Before marking any task complete: verify implementation, run tests, lint, and build, and report **actual** results. Never claim tests passed without running them.

---

## 12. Phase-Wise Workflow & Reporting
1. **Before:** Read `AGENTS.md`, `PRD.md`, `IMPLEMENTATION_PLAN.md`, and relevant `design/` files; inspect current state; confirm prerequisites.
2. **During:** Implement only approved phase tasks incrementally.
3. **After:** Run tests/lint/build, update verified `[x]` checkboxes in `IMPLEMENTATION_PLAN.md`, and report:
   - Phase name, completed/pending task IDs, created/modified files, tests & build status, required manual config, blockers, and recommended next phase.
4. **Stop** and wait for explicit user approval before starting the next phase.

---

## 13. Git & Version Control Workflow
- **Branches:** `main` (production), `develop` (integration), and descriptive `feature/`, `fix/`, `chore/`, `docs/`, `refactor/`, `test/`, or `ci/` branches (e.g., `feature/authentication`, `fix/oauth-callback`). **Never** include implementation phase numbers in branch names.
- **Commits:** Follow Conventional Commits (`feat(scope): ...`, `fix(scope): ...`, `chore: ...`). Keep commits small, focused, and imperative.
- **Mandatory GitHub Pull Request Workflow:**
  - Every completed implementation must be committed and pushed to its development branch.
  - Every integration into `develop` (or `main`) **must** use an actual GitHub Pull Request via authenticated GitHub CLI (`gh`, or `C:\Program Files\GitHub CLI\gh.exe` if not in `PATH`).
  - Report the actual PR number and URL (never report `/pull/new/` or `/compare/` URLs as an existing PR).
  - Explicit user approval is required before merging any PR. After merge, synchronize local `develop` with `origin/develop`, verify integration, and safely delete the completed temporary branch locally (`git branch -d`) and remotely (`git push origin --delete`). Preserve unmerged or unverified branches.
  - Only `main` (production) and `develop` (integration) are permanent branches; production releases must use an approved PR from `develop` into `main`.
  - **Strictly Prohibited:** Direct pushes to `main` or `develop`, local Git merges followed by direct pushes, bypassing required checks, force-pushing, rewriting published history, committing credentials, or deleting branches without approval.
  - If PR creation or merging fails, stop and report the blocker—never use local Git merging as a fallback.
- **Documentation:** Update `IMPLEMENTATION_PLAN.md` and `README.md` as verified work progresses; do not modify `PRD.md` or `design/` without approval.
