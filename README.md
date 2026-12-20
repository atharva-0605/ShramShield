# ShramShield AI

**AI-Powered Wage Protection & Legal Awareness Platform for Informal and Migrant Workers**

[![Live Application](https://img.shields.io/badge/Live%20Demo-Cloud%20Run%20%E2%86%92-2563eb?style=for-the-badge&logo=googlecloud&logoColor=white)](https://shramshield-ai-6zeiwpghka-el.a.run.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-atharva--0605%2FShramShield-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/atharva-0605/ShramShield)
[![Architecture Diagram](https://img.shields.io/badge/Architecture-Interactive%20HTML-4f46e5?style=for-the-badge&logo=diagramsdotnet&logoColor=white)](./architecture.html)

![React 19](https://img.shields.io/badge/React-19-2563eb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20%2F%207.0-3178c6?logo=typescript&logoColor=white)
![Node.js & Express](https://img.shields.io/badge/Express-4.21-0f172a?logo=express&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-3.5%20Flash%20Lite-4f46e5?logo=google&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-d97706?logo=firebase&logoColor=white)
![Google Cloud Run](https://img.shields.io/badge/Google%20Cloud%20Run-asia--south1-34a853?logo=googlecloud&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-059669)

> Built for **Google Gemini 4 Sprints** by the **ShramShield AI Team**

---

## 🚀 Live Production Deployment

ShramShield AI is deployed and running as a production service on **Google Cloud Run**:

- **Live Application URL**: [https://shramshield-ai-6zeiwpghka-el.a.run.app](https://shramshield-ai-6zeiwpghka-el.a.run.app)
- **GitHub Repository**: [https://github.com/atharva-0605/ShramShield](https://github.com/atharva-0605/ShramShield)
- **Interactive System Architecture**: [architecture.html](./architecture.html) (Standalone interactive Archify architecture visualizer)
- **Cloud Run Service**: `shramshield-ai` | **Region**: `asia-south1` (Mumbai, India)
- **Runtime**: Node.js 24 Alpine (`node:24-alpine`) in a multi-stage Docker container
- **Pipeline**: Automated build and push via **Google Cloud Build** to **Google Artifact Registry**
- **Secrets Management**: Integrated with **Google Secret Manager** (`GEMINI_API_KEY`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`)

### Verified Production Readiness
- **Backend Liveness**: Passed (`GET /api/health` → HTTP 200 OK, `status: "ok"`)
- **Live Readiness Probe (`GET /api/readiness` → HTTP 200 OK)**:
  - `services.gemini.connected: true` (`633 ms` latency on `gemini-3.5-flash-lite`)
  - `services.firebase.auth.connected: true` (`653 ms` latency)
  - `services.firebase.firestore.connected: true` (`865 ms` latency)
  - `status.overallReady: true`
- **Live User Workflows**: Manually verified end-to-end by the developer (voice/text logging, deterministic wage calculation, evidence vault OCR, labour rights RAG, and Devanagari PDF generation)

> [!WARNING]
> **Temporary Hackathon Cloud Billing Notice**:
> The temporary hackathon cloud billing account hosting this Cloud Run service expires on **December 21, 2026, at 3:51 PM IST**. Live availability beyond this window is not guaranteed. Full local execution instructions and reproducible Docker build instructions are provided below.

### Resolved Deployment Challenges
1. **Node.js 24 Alpine Base Image**: Upgraded all multi-stage Dockerfile targets to `node:24-alpine` to satisfy engine constraints of Firebase Admin SDK v14 and Google GenAI SDK (requiring Node.js `>=24.12.0`).
2. **Modular Firestore Typings (TS2503 & TS7006)**: Replaced ambient `FirebaseFirestore` namespace calls with explicit modular imports (`Query`, `QueryDocumentSnapshot`, `Transaction`) from `firebase-admin/firestore`, eliminating TypeScript build failures under strict mode.
3. **Firebase Frontend Web Client Configuration**: Configured Cloud Build pipeline to pass all six public `VITE_FIREBASE_*` build arguments during frontend bundle compilation, resolving initial client-side Firebase initialization.

---

## Problem Statement

Informal, daily-wage, and migrant workers across India frequently work without written contracts, formal attendance registers, or itemized payslips. When employers or contractors underpay, withhold overtime, make arbitrary deductions, or defer wages through repeated verbal promises, workers rarely have structured records or accessible legal awareness to reconcile what they earned and prepare a clear claim.

## Solution & Target Users

**ShramShield AI** is a multilingual (English, **हिंदी**, **मराठी**) web application designed for informal workers, construction and factory labourers, domestic workers, piece-rate workers, and migrant workers—as well as evaluators, NGOs, and legal-aid volunteers assisting them.

Workers can speak or type daily work details, extract information from wage slips or chat screenshots without ShramShield permanently storing original files, reconcile contractual earnings using exact deterministic arithmetic, ask source-backed labour-rights questions, and generate worker-reviewed grievance draft PDFs.

---

## Key Features & Social Impact

- **Multilingual Voice, Audio & Text Logging**: Supports microphone recording, audio upload (`.wav`, `.mp3`, `.webm`, `.ogg`, `.m4a`), and manual text entry in English, Hindi, Marathi, and mixed everyday speech. Extracts agreements, attendance (including overtime-only shifts), and received vs. promised payments for explicit worker confirmation before saving.
- **Employment & Payment Management**: Full CRUD management for employment agreements, daily attendance logs, and wage payments with employer linking, Devanagari-to-Latin fuzzy employer suggestions, atomic duplicate prevention, and clear separation between received money and unpaid promises.
- **Privacy-First Evidence Vault**: Extracts employer names, dates, hours, rates, payments, and transaction references from JPEG, PNG, WebP, and PDF documents using Google Gemini multimodal understanding. Computes a **SHA-256 file integrity hash** and stores only worker-confirmed metadata—never permanently storing original uploaded files.
- **Deterministic Wage Protection**: Computes base pay, overtime, recorded deductions, expected net wages, confirmed received wages, pending promises, and potential shortfalls using **integer paise arithmetic** (zero LLM financial math) across daily, hourly, monthly, and piece-rate terms, paired with multilingual Gemini explanations.
- **Source-Backed Labour Rights Assistant**: Semantic Retrieval-Augmented Generation (`gemini-embedding-001` + curated Indian government legal sources) delivering general legal awareness in English, Hindi, and Marathi with clickable official citations and explicit semantic vs. keyword-fallback disclosure.
- **Worker-Reviewed Grievance Drafts & Unicode PDFs**: Generates editable representation drafts grounded in confirmed records and deterministic shortfalls, and exports cleanly formatted PDFs with bundled SIL OFL **Noto Sans Devanagari** fonts for Hindi and Marathi. Never submits complaints automatically.
- **First-Time Onboarding & Isolated 7-Step Interactive Demo**: Includes a replayable 7-step multilingual Help guide and a one-click **Try Interactive Demo** sandbox requiring no registration.

---

## Technology Stack & Google Gemini Integration

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React | Responsive light-theme SaaS UI, audio capture, multilingual workflows |
| **Backend** | Node.js, Express 4, TypeScript, `tsx`, PDFKit | Authenticated REST API, validation, deterministic wage engine, PDF export |
| **Google Gemini (`@google/genai`)** | `gemini-3.5-flash-lite` (primary), `gemini-3.5-flash` (fallback), `gemini-embedding-001` (embeddings) | Audio transcription, structured JSON extraction, multimodal document OCR, discrepancy advisories, semantic RAG, grievance drafting |
| **Database & Auth** | Firebase Authentication, Cloud Firestore (`firebase-admin` / `firebase`) | Email/password & custom-token demo auth, per-worker isolated subcollections |
| **Cloud & Hosting** | Google Cloud Run, Google Cloud Build, Google Artifact Registry, Google Secret Manager, Docker | Single-origin containerized deployment, automated CI/CD, secure runtime secrets in `asia-south1` |
| **Unicode Fonts** | Bundled Noto Sans Devanagari (SIL OFL) | Cross-platform Hindi, Marathi, and `₹` rendering in generated PDFs |

---

## Project Directory Structure

```text
ShramShield/
├── backend/                     # Express + TypeScript API server
│   ├── assets/fonts/            # Bundled Noto Sans Devanagari fonts & OFL license
│   ├── src/
│   │   ├── config/              # Environment loader & PEM private-key normalization
│   │   ├── controllers/         # REST route handlers (records, evidence, wages, RAG, grievance, demo)
│   │   ├── data/                # Curated Indian labour law knowledge base
│   │   ├── middlewares/         # Firebase Auth verification, rate limiting, error handling
│   │   ├── repositories/        # Worker-scoped Firestore repositories
│   │   ├── routes/              # Express router definitions
│   │   ├── services/            # Gemini wrapper, extraction, deterministic wage engine, RAG, PDF, demo
│   │   ├── types/               # Backend TypeScript interfaces
│   │   └── index.ts             # Express server entry point
│   ├── .env.example             # Safe backend environment template
│   └── package.json
├── frontend/                    # React 19 + Vite 8 + Tailwind CSS v4 client
│   ├── src/
│   │   ├── components/          # AppShell, Navbar, OnboardingGuideModal, DemoWalkthrough
│   │   ├── context/             # AuthContext (standard auth & isolated demo state)
│   │   ├── hooks/               # useAudioRecorder (HTML5 MediaRecorder)
│   │   ├── pages/               # Landing, Auth, Dashboard, VoiceLog, Records, Evidence, Wages, Assistant, Grievance, Profile, Diagnostics
│   │   ├── services/            # Typed API & Firebase client wrappers
│   │   ├── types/               # Frontend TypeScript interfaces
│   │   └── utils/               # Human-readable formatters & EN/HI/MR employer matcher
│   ├── .env.example             # Safe frontend environment template
│   └── package.json
├── docs/                        # Detailed project documentation
├── firestore.rules              # Worker-isolated Firestore rules (client writes denied)
├── firestore.indexes.json       # Firestore composite indexes
├── package.json                 # Workspace convenience scripts
├── task.md                      # Phase-wise progress tracker
└── README.md                    # Project overview (this file)
```

---

## Local Installation & Execution

### Prerequisites
- **Node.js** v24.12.0+ (verified on v24.13.0) and **npm** v10+
- A **Google Gemini API key**
- A **Firebase project** with Authentication (Email/Password) and Cloud Firestore enabled

### 1. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables
Copy the safe templates and populate your own credentials (never commit `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env` placeholders:**
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-3.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email@your_project_id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key_here\n-----END PRIVATE KEY-----\n"
```

**`frontend/.env` placeholders:**
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 3. Run Locally
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 4. Production Build & Lint
```bash
npm run build                    # Compiles backend (tsc) and frontend (tsc -b && vite build)
npm --prefix frontend run lint   # Runs oxlint across frontend source files
```

---

## Interactive 7-Step Demo Overview

Evaluators and visitors can click **Try Interactive Demo** directly from the public landing page, navbar, or sign-in screen—no registration required.

The demo launches an **isolated, ephemeral sandbox** populated with a fictional baseline scenario (**Ramesh Kumar** at **Sunrise Construction**, Mumbai, Maharashtra: 6 working days at ₹800/day = ₹4,800 regular + 4 overtime hours at ₹150/hr = ₹600 → **₹5,400** expected; **₹3,000** received [55.56% realization]; **₹1,000** promised and excluded from received wages; **₹2,400** outstanding shortfall). The sticky 7-step walkthrough exercises live Gemini extraction, sample PNG multimodal extraction, deterministic reconciliation, semantic labour-rights RAG, and fictional-watermarked draft PDF generation, with **Restart**, **Finish Demo**, and **Exit Demo** controls.

See [docs/DEMO_GUIDE.md](./docs/DEMO_GUIDE.md) for the complete evaluator walkthrough.

---

## Testing Summary

Live integration, API, security, multilingual PDF, responsive layout (`1366×768`, `1920×1080`, `768×1024`, `390×844`), and Cloud Run production readiness verification completed with:
- **Cloud Run Production Health**: PASS — Liveness (`/api/health` → `status: "ok"`), live readiness probe (`services.gemini.connected: true` [633 ms], `services.firebase.auth.connected: true` [653 ms], `services.firebase.firestore.connected: true` [865 ms], `status.overallReady: true`), and developer end-to-end manual verification.
- **Backend & Frontend Builds**: PASS (`0` TypeScript/Vite errors); Frontend `oxlint`: PASS (`0` errors, `23` non-blocking React Compiler warnings).
- **Deterministic Wage Engine**: PASS across daily, hourly, monthly prorated, piece-rate, half-day, absent, overtime-only, deductions, zero-data, discrepancy resolution, and exact demo baseline (`₹5,400` / `₹3,000` / `₹2,400`).
- **Live Gemini & Firebase**: PASS for extraction, WAV upload transcription, PNG & PDF multimodal OCR, `gemini-embedding-001` semantic RAG, prompt-injection refusal, concurrent demo isolation, and Hindi/Marathi Devanagari PDF rendering.
- **Unverified Hardware / External Flows**: Physical microphone hardware, physical mobile camera capture, and end-to-end password-reset email delivery remain unverified in this environment.

Full details are documented in [docs/TESTING_REPORT.md](./docs/TESTING_REPORT.md).

---

## Security & Privacy Highlights

- **Per-Worker Data Isolation**: All protected routes verify Firebase ID tokens via `requireAuth` and scope every Firestore query strictly to `workers/{callerUid}/...`.
- **Hardened Firestore Rules**: Both Firestore security rules (`firestore.rules`) and composite indexes (`firestore.indexes.json`) were successfully deployed to Firebase project `shramshield` via Firebase CLI. Direct browser client writes are strictly denied (`allow write: if false;`) and client access to internal `_idempotency` keys is blocked, enforcing database-level protection in addition to backend token verification.
- **Explicit Consent & No Permanent File Storage**: Audio and document consent checkboxes default to unchecked. Files are transmitted to Google Gemini for temporary processing; ShramShield stores only worker-confirmed metadata and a SHA-256 file integrity hash.
- **Clear Legal Boundaries**: Worker-confirmed records are not independently verified evidence, SHA-256 hashes do not prove authenticity, assistant responses provide general legal awareness rather than legal representation, and grievances are worker-reviewed drafts that are never submitted automatically.

---

## Current Limitations & Future Scope

- **Current Scope Boundaries**: Statutory minimum-wage schedule auditing across state/sector notifications is deferred; original evidence binaries are not stored; worker-confirmed logs reflect the worker's account rather than employer-verified proof; physical mic/camera hardware and email delivery remain unverified.
- **Temporary Cloud Hosting Notice**: Production deployment on Google Cloud Run is live, but temporary hackathon cloud billing expires on **December 21, 2026, at 3:51 PM IST**. Live availability beyond this time is not guaranteed.
- **Future Scope**: Verified state-wise minimum-wage schedules, offline-first PWA sync for low-connectivity sites, optional worker-controlled encrypted file storage, and expanded Indian regional languages.

See [docs/LIMITATIONS_AND_FUTURE_SCOPE.md](./docs/LIMITATIONS_AND_FUTURE_SCOPE.md) for details.

---

## Detailed Documentation

- [Interactive System Architecture Diagram (`architecture.html`)](./architecture.html) — Standalone interactive Archify architecture visualizer
- [Technical Documentation](./docs/TECHNICAL_DOCUMENTATION.md) — Technologies, modules, Gemini models, Firestore collections, API endpoints, wage math, RAG, PDFs, and demo isolation
- [Setup Guide](./docs/SETUP_GUIDE.md) — Prerequisites, environment setup, local execution, build commands, and troubleshooting
- [Cloud Run Deployment Guide](./docs/CLOUD_RUN_DEPLOYMENT.md) — Multi-stage Docker configuration, Google Secret Manager setup, and Cloud Run deployment for project `gdp-event-fl63qi`
- [User Guide](./docs/USER_GUIDE.md) — End-to-end worker walkthrough across all modules and English/Hindi/Marathi support
- [Demo Guide](./docs/DEMO_GUIDE.md) — 7-step judge/evaluator walkthrough and fictional scenario reference
- [Testing Report](./docs/TESTING_REPORT.md) — Consolidated PASS / PARTIAL / NOT TESTED verification results
- [Security & Privacy](./docs/SECURITY_AND_PRIVACY.md) — Auth, isolation, consent, hashing, prompt-injection safeguards, and legal disclaimers
- [Limitations & Future Scope](./docs/LIMITATIONS_AND_FUTURE_SCOPE.md) — Prototype boundaries and realistic next milestones

---

## Author, Event & License

- **Team**: ShramShield AI Team
- **Hackathon / Event**: Google Gemini 4 Sprints
- **License**: MIT License
