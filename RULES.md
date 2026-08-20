# RULES.md — Agent Working Rules

These rules govern how the AI agent should work in this repository. Read `PROJECT_OVERVIEW.md`, `PRD.md`, and `DATABASE_SCHEMA.md` before writing any code. If a request conflicts with these rules, follow the rules and flag the conflict instead of silently deviating.

## 1. General Working Style
- Work in small, verifiable increments. After each meaningful change, state what changed, why, and how to verify it (test, curl command, or UI step).
- Prefer editing existing files over creating parallel/duplicate versions.
- Never invent API keys, secrets, or credentials — always read them from environment variables and list required env vars in `.env.example`.
- Keep `client/`, `server/`, and `ai-service/` cleanly separated. The frontend must never call the AI service directly — always through the Node API.
- Follow the folder structure defined in `PROJECT_OVERVIEW.md`. Don't introduce new top-level directories without updating that file.

## 2. Tech Stack Constraints (do not substitute without asking)
- Backend: Node.js + Express (not Next.js API routes, not NestJS, unless explicitly requested).
- Database: PostgreSQL. Use a single ORM/query layer consistently across the codebase — pick either Prisma or Knex at project start and do not mix them.
- Auth: JWT (access + refresh), bcrypt for hashing. No third-party auth provider unless requested.
- AI service: Python + FastAPI, isolated in `ai-service/`, communicating with the Node API over HTTP (internal network / server-to-server only).
- Real-time: Socket.IO — do not swap in a different WebSocket library without discussion.
- File storage: S3-compatible storage with signed URLs — never store files on local disk in a way that survives only until the next deploy, and never make buckets public.

## 3. Security Rules (non-negotiable)
- **Every route that touches patient data must check both authentication AND ownership/role.** A patient token must never be able to read another patient's appointments, documents, or messages. A doctor token must never read a patient's data unless that patient has an appointment/relationship with them.
- Never log passwords, tokens, or full document contents.
- Validate and sanitize all input at the API boundary (e.g., zod, joi, or express-validator). Reject unknown/extra fields on write endpoints.
- Use parameterized queries / ORM query builders exclusively — no raw string-concatenated SQL.
- File uploads: validate MIME type and size server-side (not just via the `accept` attribute on the frontend), and scan/verify extension matches content where feasible.
- Rate-limit authentication endpoints (`/login`, `/register`, `/forgot-password`).
- Any new endpoint that returns patient data must be covered by at least one test asserting that a different patient/role is denied access (403/404, not data leakage).

## 4. AI / LLM Usage Rules
- The AI service is **assistive only**. It must never be prompted or allowed to produce a diagnosis, prescription, or treatment recommendation. If a model output starts to resemble one, the summarizer should reframe it as "flagged for your awareness" language, not a clinical judgment.
- Every AI-generated summary shown to a user must be rendered next to a visible disclaimer: "This summary is AI-generated and for informational purposes only. It is not medical advice. Please consult your doctor."
- Store the raw model response (`document_summaries.raw_model_output`) for auditability/debugging — never silently discard it.
- AI service calls must have timeouts and graceful failure handling. A failed summarization must not fail the underlying document upload — the document should still be saved and marked `failed`, with a retry option.
- Do not send more patient data to the LLM than necessary for the task (minimize PII in prompts where possible; strip obviously irrelevant identifiers when feasible).

## 5. Database Rules
- Any schema change must be made via a migration file, never by hand-editing the deployed database.
- Follow the schema in `DATABASE_SCHEMA.md` as the source of truth. If a feature requires a schema change, update `DATABASE_SCHEMA.md` in the same change.
- Enforce invariants at the DB level when possible (e.g., the `UNIQUE (doctor_id, slot_start)` constraint for double-booking prevention) — don't rely solely on application-level checks for correctness-critical constraints.
- Soft-delete (`deleted_at`) for `users` and `documents`; hard-delete is fine elsewhere unless told otherwise.

## 6. Frontend Rules
- Functional React components with hooks only — no class components.
- All API calls go through a single `services/api.js` axios instance with interceptors for auth token attachment and 401 handling (auto-refresh or redirect to login).
- Loading, empty, and error states are required for every data-fetching view — never ship a component that only handles the happy path.
- Forms must show inline validation errors, not just a generic toast.
- Mobile-first CSS; verify layouts at ~360px, ~768px, and desktop widths.
- Do not introduce a CSS framework (Tailwind, MUI, etc.) unless explicitly requested — default to plain CSS/CSS Modules matching the `.doctor-card`-style conventions in the spec, unless told otherwise.

## 7. Testing Expectations
- New backend endpoints need at least a happy-path test and one authorization-failure test.
- Booking logic needs a concurrency test (fire parallel requests for the same slot, assert only one succeeds).
- Do not mark a feature "done" without manually or programmatically verifying it against the acceptance criteria in `PRD.md`.

## 8. Communication Rules for the Agent
- Before a large or ambiguous change (e.g., choosing an ORM, restructuring auth), state the plan briefly and proceed with the most reasonable default rather than blocking on approval — but call out the assumption made.
- When a request conflicts with a security or privacy rule in this document, do not silently comply — implement the safe version and note the deviation.
- Keep commit-sized changes; don't bundle unrelated features into a single change.
- When in doubt about a clinical-sounding feature (anything that could be read as diagnosis/treatment advice), default to the more conservative, disclaimer-heavy option.

## 9. Definition of "Done" for Any Feature
A feature is done when:
1. It matches the relevant user story in `PRD.md`.
2. It respects RBAC — verified, not assumed.
3. It has loading/empty/error states (frontend) or validation/error responses (backend).
4. It's covered by at least a minimal test.
5. Any new env vars are documented in `.env.example`.
6. `PROJECT_OVERVIEW.md` / `DATABASE_SCHEMA.md` are updated if structure changed.
