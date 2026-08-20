# Project Overview — AI-Powered Healthcare Appointment & Patient Portal

## 1. What We're Building
A full-stack healthcare appointment and patient management platform where patients can find doctors, book appointments, upload medical documents, get AI-generated plain-language summaries of those documents, chat with providers in real time, and track their appointment history. Doctors get a dashboard to manage their schedule and patients. Admins get an operational dashboard across the whole platform.

The AI layer is an **assistive** layer only — it helps with search, document summarization, and reminders. It never diagnoses, prescribes, or replaces a doctor's judgment.

## 2. Goals
- Ship a production-quality, secure, role-based full-stack app.
- Demonstrate real-time features (chat, notifications) via Socket.IO.
- Demonstrate a clean separation between the core app (Node/Express + PostgreSQL) and the AI microservice (Python/FastAPI).
- Handle sensitive medical data with proper access control, encryption, and audit-friendly logging.

## 3. Non-Goals (v1)
- No telemedicine video calls (bonus, not core).
- No payments/billing integration (bonus, not core).
- No mobile native app — responsive web only (PWA optional bonus).
- No clinical decision support — AI never suggests diagnoses or treatment.

## 4. User Roles
| Role | Capabilities |
|---|---|
| **Patient** | Register/login, search doctors, book/cancel/reschedule appointments, upload documents, view AI summaries, chat with their doctors, view history |
| **Doctor** | Manage availability, view/manage today's appointments, view patient history & documents (for their own patients only), chat with patients, add consultation notes |
| **Admin** | View platform-wide analytics, manage doctor/patient accounts, moderate content, view completion rates & specialization stats |

## 5. Tech Stack
- **Frontend:** React (Vite), HTML5, CSS3, JavaScript
- **Backend (core API):** Node.js + Express.js
- **Database:** PostgreSQL (via Prisma or Knex — see `RULES.md` for the decision)
- **Auth:** JWT (access + refresh tokens), bcrypt for password hashing
- **AI microservice:** Python + FastAPI, calling an LLM API for summarization/assistance
- **File storage:** Amazon S3 (or Cloudinary) with signed URLs, never public buckets
- **Real-time:** Socket.IO (chat, live notifications)
- **Deployment:** Vercel (frontend), Render/Railway (Node API + FastAPI service), managed PostgreSQL

## 6. High-Level Architecture
```
┌─────────────┐      REST/JSON       ┌──────────────────┐
│  React SPA  │◄────────────────────►│  Node/Express API │
│ (Vercel)    │      Socket.IO        │  (Render/Railway) │
└─────────────┘◄─────WebSocket───────►└─────────┬─────────┘
                                                  │
                              ┌───────────────────┼───────────────────┐
                              ▼                   ▼                   ▼
                       ┌────────────┐     ┌──────────────┐    ┌──────────────┐
                       │ PostgreSQL │     │  S3/Cloudinary│    │  FastAPI AI   │
                       │  Database  │     │ (documents)   │    │  Service      │
                       └────────────┘     └──────────────┘    └──────┬───────┘
                                                                       ▼
                                                                 ┌───────────┐
                                                                 │  LLM API   │
                                                                 └───────────┘
```

The Node API is the single source of truth and the only service the frontend talks to directly. The Node API calls the FastAPI AI service **server-to-server** (never frontend → FastAPI directly), so all AI calls stay behind auth and rate limiting.

## 7. Repository Structure
```
healthcare-portal/
├── client/                 # React app
│   ├── src/
│   │   ├── components/     # DoctorCard, AppointmentCard, DocumentUpload, ChatWindow, etc.
│   │   ├── pages/          # Login, Register, Dashboard (per role), DoctorSearch, Booking, Documents
│   │   ├── hooks/
│   │   ├── context/        # AuthContext, SocketContext
│   │   ├── services/       # api.js (axios instance), socket.js
│   │   └── App.jsx
│   └── package.json
├── server/                 # Node/Express API
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/         # or prisma/schema.prisma
│   │   ├── middleware/     # auth, rbac, error handler, rate limit
│   │   ├── sockets/
│   │   └── config/
│   └── package.json
├── ai-service/              # Python FastAPI
│   ├── app/
│   │   ├── summarizer.py
│   │   ├── assistant.py
│   │   ├── main.py
│   │   └── prompts/
│   └── requirements.txt
├── PROJECT_OVERVIEW.md
├── PRD.md
├── DATABASE_SCHEMA.md
├── RULES.md
└── README.md
```

## 8. Milestones (suggested build order)
1. Auth + RBAC (register/login, JWT, roles)
2. Doctor profile + search/filter
3. Appointment booking (with double-booking prevention)
4. Patient & Doctor dashboards
5. Document upload + storage
6. AI summarization service integration
7. Real-time chat (Socket.IO)
8. Reminders (cron/scheduled jobs)
9. Admin dashboard + analytics
10. Hardening: security review, rate limiting, logging, deployment

## 9. Definition of Done (v1)
- All 10 core features from the spec work end-to-end with real data.
- No unauthenticated access to any patient data or document.
- Doctors can only see their own patients; patients can only see their own data.
- AI summaries always render a visible disclaimer.
- Double-booking is impossible under concurrent requests (DB-level constraint, not just app logic).
- Deployed and reachable at a public URL with environment-based config (no secrets in code).
