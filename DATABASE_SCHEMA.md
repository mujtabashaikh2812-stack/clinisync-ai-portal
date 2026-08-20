# Database Schema — PostgreSQL

> Written as SQL DDL for clarity. If using Prisma, translate 1:1 into `schema.prisma`. Field names are `snake_case` to match Postgres convention; adapt to camelCase in the ORM layer if preferred, but be consistent.

## Conventions
- Every table has `id UUID PRIMARY KEY DEFAULT gen_random_uuid()` (requires `pgcrypto` or `uuid-ossp` extension).
- Every table has `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` and `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()` (updated via trigger or ORM hook).
- Soft-delete is used only where auditability matters (users, documents); everything else can hard-delete.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ========== USERS & AUTH ==========

CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'admin');

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            user_role NOT NULL DEFAULT 'patient',
  full_name       VARCHAR(255) NOT NULL,
  phone           VARCHAR(20),
  is_active       BOOLEAN NOT NULL DEFAULT true,
  email_verified  BOOLEAN NOT NULL DEFAULT false,
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);

-- ========== DOCTOR PROFILE ==========

CREATE TABLE doctor_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  specialization  VARCHAR(100) NOT NULL,
  bio             TEXT,
  location        VARCHAR(255) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  fee             NUMERIC(10,2) NOT NULL,
  experience_years SMALLINT NOT NULL DEFAULT 0,
  languages       TEXT[] NOT NULL DEFAULT '{}',
  rating_avg      NUMERIC(3,2) DEFAULT 0,
  rating_count    INTEGER DEFAULT 0,
  is_verified     BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_doctor_specialization ON doctor_profiles(specialization);
CREATE INDEX idx_doctor_city ON doctor_profiles(city);
CREATE INDEX idx_doctor_fee ON doctor_profiles(fee);

CREATE TABLE doctor_availability (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id   UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  slot_minutes SMALLINT NOT NULL DEFAULT 30,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_availability_doctor ON doctor_availability(doctor_id);

-- ========== APPOINTMENTS ==========

CREATE TYPE appointment_status AS ENUM (
  'scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'
);

CREATE TABLE appointments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id     UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  slot_start    TIMESTAMPTZ NOT NULL,
  slot_end      TIMESTAMPTZ NOT NULL,
  status        appointment_status NOT NULL DEFAULT 'scheduled',
  reason        TEXT,
  notes         TEXT,               -- doctor's consultation notes
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Prevents double-booking at the DB level regardless of app-layer races
  CONSTRAINT uq_doctor_slot UNIQUE (doctor_id, slot_start)
);
CREATE INDEX idx_appt_patient ON appointments(patient_id);
CREATE INDEX idx_appt_doctor ON appointments(doctor_id);
CREATE INDEX idx_appt_status ON appointments(status);
CREATE INDEX idx_appt_slot_start ON appointments(slot_start);

-- ========== DOCUMENTS ==========

CREATE TYPE document_status AS ENUM ('uploaded', 'processing', 'summarized', 'failed');

CREATE TABLE documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  uploaded_by     UUID NOT NULL REFERENCES users(id),
  file_key        VARCHAR(512) NOT NULL,   -- S3/Cloudinary object key, not a public URL
  file_name       VARCHAR(255) NOT NULL,
  mime_type       VARCHAR(100) NOT NULL,
  size_bytes      INTEGER NOT NULL,
  status          document_status NOT NULL DEFAULT 'uploaded',
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_documents_patient ON documents(patient_id);

CREATE TABLE document_summaries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id       UUID NOT NULL UNIQUE REFERENCES documents(id) ON DELETE CASCADE,
  document_type     VARCHAR(100),
  key_information   TEXT,
  flagged_values    TEXT,
  suggested_follow_up TEXT,
  raw_model_output  JSONB,
  model_name        VARCHAR(100),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== CHAT ==========

CREATE TABLE conversations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id    UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (patient_id, doctor_id)
);

CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES users(id),
  body            TEXT,
  attachment_key  VARCHAR(512),
  read_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);

-- ========== NOTIFICATIONS / REMINDERS ==========

CREATE TYPE notification_type AS ENUM ('reminder', 'chat', 'appointment_update', 'system');

CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       VARCHAR(255) NOT NULL,
  body        TEXT,
  read_at     TIMESTAMPTZ,
  related_id  UUID,               -- e.g., appointment_id or message_id
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications(user_id, read_at);

-- ========== AUDIT LOG (recommended for medical data) ==========

CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID REFERENCES users(id),
  action      VARCHAR(100) NOT NULL,   -- e.g. 'document.view', 'appointment.cancel'
  target_type VARCHAR(100),
  target_id   UUID,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_target ON audit_logs(target_type, target_id);
```

## Key Design Decisions
1. **Double-booking prevention lives in the database**, not just application code: `UNIQUE (doctor_id, slot_start)` guarantees correctness even under concurrent requests. The API should catch the unique-violation error and return a clean 409 Conflict.
2. **File storage is reference-only**: `documents.file_key` stores an object key, never a public URL. The API generates short-lived signed URLs on demand.
3. **AI output is stored separately** from the raw document (`document_summaries`) so re-processing or model changes don't touch the source file, and `raw_model_output` (JSONB) preserves the full response for debugging/audit.
4. **Audit log** is included because this is medical data — every view of a document or record should ideally be logged (`document.view`, `appointment.view`, etc.) even if you don't build a UI for it in v1.
5. **Conversations are 1:1 per (patient, doctor) pair**, not per-appointment, so history persists across multiple appointments with the same doctor.

## Suggested Indexes to Revisit at Scale
- Composite index on `appointments(doctor_id, slot_start, status)` if the "available slots" query becomes a bottleneck.
- Full-text search index (`pg_trgm` or `tsvector`) on `doctor_profiles.bio` / specialization if free-text doctor search is added later.
