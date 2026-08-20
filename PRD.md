# PRD & Design — AI-Powered Healthcare Appointment & Patient Portal

## 1. Problem Statement
Patients struggle to find the right doctor, book appointments without back-and-forth phone calls, and make sense of medical documents written in clinical language. Providers need an efficient way to manage schedules, patient history, and communication in one place.

## 2. Target Users
- **Patients**: individuals booking care for themselves or dependents.
- **Doctors**: individual practitioners or clinic staff managing a patient load.
- **Admins**: platform operators monitoring usage and health of the system.

## 3. User Stories

### Patient
- As a patient, I can register and log in securely so my medical data is protected.
- As a patient, I can search for doctors by specialization, location, fee, availability, experience, and language.
- As a patient, I can view a doctor's available slots and book an appointment.
- As a patient, I can cancel or reschedule an upcoming appointment.
- As a patient, I can upload medical documents (PDF/JPG/PNG) securely.
- As a patient, I can request an AI-generated plain-language summary of an uploaded document, with a clear disclaimer that it's informational only.
- As a patient, I can chat with a doctor I have an appointment with.
- As a patient, I get reminders before upcoming appointments.
- As a patient, I can view my full appointment history.

### Doctor
- As a doctor, I can set and update my availability.
- As a doctor, I can view today's appointments and patient details for those appointments.
- As a doctor, I can view a patient's uploaded documents and history (only for my own patients).
- As a doctor, I can add consultation notes after a visit.
- As a doctor, I can chat with my patients.

### Admin
- As an admin, I can view platform-wide stats: total patients, doctors, appointments, completion rate, popular specializations.
- As an admin, I can manage (view/suspend) doctor and patient accounts.

## 4. Functional Requirements

### 4.1 Authentication & RBAC
- Register/login with email + password (bcrypt-hashed).
- JWT access token (short-lived, ~15 min) + refresh token (httpOnly cookie, ~7 days).
- Role stored in JWT claims; every protected route enforces role via middleware.
- Password reset flow (email token).

### 4.2 Doctor Search
- Filters: specialization, location, fee range, availability (date/time), experience (years), language.
- Search should be a single query with composable filters (avoid N+1 queries).
- Pagination required (default 10 per page).

### 4.3 Appointment Booking
- Slot selection UI shows only currently-available slots.
- Booking must be atomic: use a DB unique constraint on `(doctor_id, slot_start)` to guarantee no double-booking under concurrent requests — do not rely on an app-level "check then insert."
- Statuses: `scheduled → confirmed → completed`, plus `cancelled` and `no_show`.
- Cancellation/reschedule allowed up to a configurable cutoff (e.g., 2 hours before).

### 4.4 Document Upload & AI Summarization
- Accepted types: PDF, JPG, PNG. Max size configurable (e.g., 10MB).
- Files stored in S3/Cloudinary with private ACL; access via short-lived signed URLs only.
- Upload flow: file → text extraction (OCR if image/scanned PDF) → sent to AI service → structured summary stored.
- Summary output fields: `document_type`, `key_information`, `flagged_values` (things outside normal range, clearly labeled "flagged for your awareness, not a diagnosis"), `suggested_follow_up`.
- Every AI summary view must show: *"This summary is AI-generated and for informational purposes only. It is not medical advice. Please consult your doctor."*

### 4.5 Doctor-Patient Chat
- Real-time via Socket.IO, scoped to a conversation tied to a patient-doctor pair (ideally linked to an appointment).
- Supports text + file attachments, read receipts, typing indicator (optional), and push-style in-app notifications for new messages.
- Chat history persisted in DB, not just in-memory.

### 4.6 Reminders
- Scheduled job (cron, e.g., `node-cron` or a queue) checks upcoming appointments and sends reminders (in-app notification minimum; email/SMS as bonus) at configurable intervals (e.g., 24h and 1h before).

### 4.7 Dashboards
- **Patient dashboard**: upcoming/past appointments, saved doctors, documents, messages, reminders.
- **Doctor dashboard**: today's schedule, patient list, pending chat messages, notes.
- **Admin dashboard**: totals (patients, doctors, appointments), completion rate = `completedAppointments / totalAppointments * 100`, most popular specializations (bar chart), appointment trend over time (line chart).

## 5. Non-Functional Requirements
- **Security**: HTTPS everywhere, helmet.js, rate limiting on auth routes, input validation (e.g., zod/express-validator), parameterized queries only, signed URLs for files, least-privilege DB roles.
- **Privacy**: Patient data visible only to that patient, their treating doctor(s), and admins (admins should NOT see document *content* by default — only metadata/analytics — unless explicitly required for support).
- **Performance**: Search and dashboard queries indexed appropriately (see `DATABASE_SCHEMA.md`); paginate all list endpoints.
- **Reliability**: Booking must be transactionally safe; AI service failures must degrade gracefully (upload still succeeds even if summarization fails, with a retry option).
- **Accessibility**: Semantic HTML, keyboard-navigable forms, sufficient color contrast, alt text on icons/images.
- **Responsiveness**: Mobile-first layout; dashboards usable down to ~360px width.

## 6. Visual & UX Direction
- Clean, calm, clinical-but-friendly aesthetic — avoid anything that feels alarming (no aggressive reds except for genuine errors/cancellations).
- Card-based layout for doctors and appointments (`.doctor-card` pattern from spec).
- Clear status badges for appointment states (scheduled/confirmed/completed/cancelled) using distinct colors + icons (not color alone, for accessibility).
- AI summary sections visually distinguished (e.g., subtle tinted panel) with a persistent disclaimer, never presented as a doctor's note.

## 7. Success Metrics (for a portfolio/demo context)
- Full booking flow completes with zero double-bookings under simulated concurrent load (e.g., a quick test script firing parallel booking requests).
- Role-based access verified: a patient token cannot fetch another patient's data (write a test for this explicitly).
- AI summary returns within an acceptable time (e.g., <10s) with graceful loading/error states.

## 8. Out of Scope for v1 (Bonus Backlog)
AI appointment assistant (conversational booking), calendar sync (Google/Outlook), payments, video consultations, SMS/email reminders, PWA install support, advanced analytics, digital prescriptions.
