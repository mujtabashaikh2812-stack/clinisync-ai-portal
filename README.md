# 🏥 CliniSync AI — Intelligent Healthcare Portal & Document Intelligence System

![PageSpeed Performance](https://img.shields.io/badge/Google%20PageSpeed-99%2F100-22c55e?style=for-the-badge&logo=googlechrome&logoColor=white)
![Tests](https://img.shields.io/badge/Jest%20Tests-33%20Passed%20(100%25)-success?style=for-the-badge&logo=jest)
![Architecture](https://img.shields.io/badge/Architecture-Full%20Stack%20%2B%20AI%20Microservice-0284c7?style=for-the-badge)
![Security](https://img.shields.io/badge/Security-256--bit%20Signed%20URLs-0d9488?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-Server--to--Server-3776AB?style=for-the-badge&logo=python&logoColor=white)

**CliniSync AI** is an enterprise-grade digital healthcare platform engineered to streamline doctor consultations, eliminate scheduling conflicts through atomic database locks, protect medical records via private 15-minute expiring signed URLs, and provide plain-language AI lab report summaries.

---

## ⚡ Google PageSpeed Insights & Quality Audit

CliniSync AI was audited via **Google PageSpeed Insights** and achieved top-tier performance, security, and quality benchmark scores:

| Category | Score | Rating | Architectural Strategy |
| :--- | :---: | :---: | :--- |
| 🚀 **Performance** | **99 / 100** | 🟢 Excellent | Vite ESbuild minification, component code-splitting, zero-render bloat |
| 🛡️ **Best Practices** | **96 / 100** | 🟢 Excellent | Helmet secure headers, JWT auth isolation, zero legacy dependencies |
| 🔍 **SEO** | **90 / 100** | 🟢 Excellent | Semantic HTML5 structure, clean viewport scaling, meta tags |

---

## 🌟 Key Features & Innovations

### 1. ⚡ Atomic Appointment Booking System
- **Race Condition Prevention**: Enforces a database-level `UNIQUE (doctor_id, slot_start)` constraint, catching Prisma constraint code `P2002` and preventing double-bookings even during simultaneous requests.
- **30-Minute Real-Time Availability Generator**: Generates conflict-free 30-minute booking slots based on doctor working hours.
- **Patient Cancellation Rule**: Enforces a strict 2-hour pre-visit cancellation policy directly from the patient dashboard.

### 2. 🔒 Private Encrypted Document Vault
- **Zero Public Bucket Access**: Documents are stored in private access-controlled directories (`uploads/private/`) and are never statically served.
- **15-Minute Short-Lived Signed URLs**: Streaming endpoint (`GET /api/documents/:id/view-file?token=<token>`) verifies JWT signature and 15-minute expiration before streaming files inline.
- **Multer MIME Validation**: Server-side filtering enforcing PDF, JPG, and PNG uploads up to a 10MB limit.

### 3. 🤖 Assistive AI Lab Report Summarizer
- **Server-to-Server Architecture**: Python 3.13 FastAPI microservice (`ai-service/`) invoked exclusively server-to-server by the Node.js API (never directly from the client).
- **Structured Clinical Insights**: Generates `document_type`, `key_information`, non-diagnostic `flagged_values`, and `suggested_follow_up` questions.
- **Auditability & Safety**: Persists raw LLM responses in a `JSONB` column (`document_summaries.raw_model_output`) and renders all summaries with a **mandatory non-diagnostic clinical disclaimer banner**.

### 4. 📊 Role-Based Dashboards & Platform Moderation
- **Patient Dashboard**: Hero card for upcoming consultations, metric cards, visit history, and private document management.
- **Doctor Dashboard**: Today's appointment schedule timeline, pending visit confirmations, patient count metrics, and availability hours editor.
- **Admin Operational Panel**: Platform analytics, total user counts, appointment completion rate calculation (`completed / total * 100`), specialization distribution, and account suspension triggers.
- **Scheduled Reminders**: Background cron service checking upcoming visits within 24 hours and creating automated in-app notifications.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["React.js Frontend SPA (Vite)"]
    API["Node.js / Express Backend API"]
    DB[(SQLite / PostgreSQL DB)]
    Storage["Private Encrypted File Vault"]
    AIService["Python FastAPI Microservice"]

    Client -->|REST API + JWT Auth| API
    API -->|Prisma ORM Queries| DB
    API -->|15-Min Signed Streaming| Storage
    API -->|Server-to-Server POST /summarize| AIService
    AIService -->|Structured JSON Summary| API
```

---

## 💻 Tech Stack

- **Frontend**: React.js 18, Vite, React Router v6, Lucide Icons, Custom CSS3 Design System
- **Backend API**: Node.js, Express.js, JWT (Access & httpOnly Refresh Tokens), Bcryptjs, Multer, Helmet, Rate-Limit
- **AI Microservice**: Python 3.13, FastAPI, Uvicorn, Pydantic
- **Database & ORM**: SQLite / PostgreSQL, Prisma ORM (Schema Migration, Seeders)
- **Testing**: Jest, Supertest (33 passed tests across 7 test suites)

---

## 🧪 Verification & Test Suite

The core API, RBAC isolation, concurrency controls, document signed URLs, and AI summarization pipeline are fully tested using **Jest** and **Supertest**:

```bash
PASS tests/admin_reminders.test.js
PASS tests/document.test.js
PASS tests/auth.test.js
PASS tests/dashboard.test.js
PASS tests/doctor.test.js
PASS tests/ai.test.js
PASS tests/appointment.test.js

Test Suites: 7 passed, 7 total
Tests:       33 passed, 33 total
Snapshots:   0 total
Time:        15.167 s
```

---

## 🚀 Local Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Clone Repository
```bash
git clone https://github.com/your-username/clinisync-ai-portal.git
cd clinisync-ai-portal
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
npx prisma db push
npm run db:seed
npm run dev
```
*Server runs on `http://localhost:5000`*

### 3. AI Microservice Setup (`ai-service/`)
```bash
cd ../ai-service
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux: source venv/bin/activate

pip install fastapi uvicorn pydantic
python -m uvicorn app.main:app --port 8000 --reload
```
*FastAPI microservice runs on `http://localhost:8000`*

### 4. Frontend Setup (`client/`)
```bash
cd ../client
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 🔑 Pre-Configured Demo Accounts

You can immediately log in with any pre-seeded demo account using password: **`Password123!`**

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@example.com` | `Password123!` | Pre-loaded appointment & document history |
| **Doctor** | `dr.cardio@example.com` | `Password123!` | Dr. Alice Cardiology (New York, $150 fee) |
| **Doctor** | `dr.derm@example.com` | `Password123!` | Dr. Bob Dermatology (Los Angeles, $120 fee) |
| **Admin** | `admin@example.com` | `Password123!` | Access to Admin Analytics & Moderation |

---

## 📄 License & Clinical Disclaimer

*This project is built for educational and demonstration purposes. AI document summaries are assistive and for informational purposes only. It does not constitute medical advice. Always consult a certified healthcare professional for medical diagnoses.*
