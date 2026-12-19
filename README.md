# ShramShield AI 🛡️
### AI-Powered Wage Protection Platform for Informal and Migrant Workers
> **Built for Google Gemini 4 Sprints**

ShramShield AI is an intelligent, voice-first wage assurance and legal empowerment platform engineered for informal, daily-wage, and migrant workers. It tackles wage theft, unlawful wage deductions, delayed payments, and lack of verifiable employment documentation through state-of-the-art multimodal AI.

---

## 🌟 Core Capabilities

1. **Multilingual Voice-First Employment Recording**
   - Natural speech interaction in regional languages and colloquial dialects.
   - Low-friction logging of daily work hours, agreed rates, contractor details, and site locations.

2. **Multimodal Evidence Extraction**
   - Ingestion and digitization of unstructured evidence (wage slips, handwritten muster rolls, diary notes, chat screenshots, and voice memos) powered by Gemini Vision & Multimodal Understanding.

3. **Wage Discrepancy Detection**
   - Automated reconciliation between recorded work hours, agreed daily/piece rates, statutory minimum wage benchmarks, and actual received disbursements.

4. **Source-Backed Labour Rights Guidance**
   - Grounded legal and regulatory guidance powered by Gemini File Search over statutory labor codes, state-notified minimum wages, and worker welfare acts.

5. **Formal Grievance Report Generation**
   - Structured, evidence-backed complaint drafting formatted for submission to Labour Commissioners, Legal Aid Authorities (NALSA/DLSA), and trade union representatives.

---

## 🛠️ Technology Stack

| Tier | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 | Responsive, accessible, multilingual mobile-first UI |
| **Backend** | Node.js, Express, TypeScript, `tsx` | Modular REST API and orchestration layer |
| **AI / GenAI** | Google Gemini API, Gemini File Search, Function Calling | Multimodal extraction, voice parsing, legal grounding |
| **Database** | Firebase Firestore | Secure NoSQL persistence for worker logs & audit trails |
| **Authentication** | Firebase Authentication | Worker phone/OTP & role-based authentication |
| **Storage** | Firebase Cloud Storage | Secure, encrypted cloud evidence storage |
| **Deployment** | Google Cloud Run | Scalable, containerized serverless hosting |

---

## 📁 Repository Structure

```text
ShramShield/
├── backend/                  # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── config/           # Environment & server configurations
│   │   ├── controllers/      # Health, readiness, worker profile & speech controllers
│   │   ├── middlewares/      # Error handling, CORS & Firebase auth middleware
│   │   ├── repositories/     # Strongly-typed Firestore subcollection repositories
│   │   ├── routes/           # Express API route declarations
│   │   ├── services/         # Gemini AI, Firebase Admin, worker profile & speech services
│   │   ├── types/            # Shared backend TypeScript types (auth, schema, speech)
│   │   ├── utils/            # Currency formatting & date validation helpers
│   │   └── index.ts          # Server entry point
│   ├── .env.example          # Backend environment variables template
│   ├── package.json          # Backend dependencies & scripts
│   ├── tsconfig.json         # TypeScript compiler configuration
│   └── README.md             # Backend setup guide
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── public/               # Public assets
│   ├── src/
│   │   ├── assets/           # UI media & static files
│   │   ├── components/       # Reusable components
│   │   │   ├── common/       # Buttons, cards, modals, alerts
│   │   │   └── layout/       # Navbar, footer, layout wrappers
│   │   ├── context/          # React AuthContext provider
│   │   ├── hooks/            # Custom hooks (useAudioRecorder)
│   │   ├── pages/            # Views (Dashboard, VoiceLog, Profile, Auth, Diagnostics)
│   │   ├── services/         # Client services (auth, profile, speech, firebase)
│   │   ├── types/            # Frontend TypeScript types
│   │   ├── utils/            # Client utility functions
│   │   ├── App.tsx           # Root router & application layout
│   │   ├── main.tsx          # React DOM mounting entry
│   │   └── index.css         # Tailwind CSS styling entry
│   ├── .env.example          # Frontend environment variables template
│   ├── index.html            # HTML document template
│   ├── package.json          # Frontend dependencies & scripts
│   ├── tsconfig.json         # TypeScript configuration
│   ├── vite.config.ts        # Vite configuration with Tailwind & proxy
│   └── README.md             # Frontend setup guide
├── firestore.rules           # Restrictive Firestore security rules
├── firestore.indexes.json    # Composite query indexes for subcollections
├── .gitignore                # Global git ignore rules
├── package.json              # Workspace-level orchestration scripts
├── task.md                   # Phase-wise roadmap and task tracker
└── README.md                 # Project documentation (this file)
```

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Node.js**: v20+ (Tested on v24.13.0)
- **npm**: v10+ (Tested on v11.6.2)
- **Git**: v2.40+

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ShramShield
```

### 2. Configure Environment Variables

Copy the template environment files in both `backend` and `frontend`:

```bash
# Backend environment setup
cp backend/.env.example backend/.env

# Frontend environment setup
cp frontend/.env.example frontend/.env
```

> **Security Note:** Never commit `.env` files containing real API keys or service account credentials. Both directories are pre-configured with `.gitignore`.

### 3. Install Dependencies

You can install dependencies inside each respective directory:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 4. Running the Development Servers

#### Option A: Running with Root Convenience Scripts
```bash
# Start backend in terminal 1 (runs on http://localhost:5000)
npm run dev:backend

# Start frontend in terminal 2 (runs on http://localhost:5173)
npm run dev:frontend
```

#### Option B: Running from Individual Directories
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Verify the Setup
- Open **Frontend**: [http://localhost:5173](http://localhost:5173)
- Open **Backend Health API**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | API service introduction and status | Operational |
| `GET` | `/api/health` | Service health status, version, and uptime | Operational |
| `GET` | `/api/readiness` | Live service readiness check for Gemini API, Firestore, Auth, and Storage | Operational (`HTTP 200 overallReady: true`) |
| `GET` | `/api/worker/profile` | Retrieve authenticated worker's profile (requires `Bearer <idToken>`) | Operational (`HTTP 200`) |
| `POST` / `PUT` | `/api/worker/profile` | Create or update worker's profile (requires `Bearer <idToken>`) | Operational (`HTTP 200`) |
| `GET` / `PUT` | `/api/worker/profile/:targetUid` | Targeted profile check (enforces `targetUid === callerUid`, else `403 Forbidden`) | Operational (`HTTP 403 on cross-access`) |

### Worker Profile Schema (`workers/{uid}`)
```json
{
  "uid": "HxPJ9ILPkgXKbr4aE00toxLrK2X2",
  "fullName": "Rameshwar Singh",
  "email": "worker@example.com",
  "preferredLanguage": "hi",
  "state": "Maharashtra",
  "district": "Pune",
  "occupation": "Construction Worker / Mason",
  "phone": "9876543210",
  "emergencyContact": "Brother - 9876500000",
  "experienceYears": 8,
  "createdAt": "2026-12-19T07:39:00.000Z",
  "updatedAt": "2026-12-19T07:39:05.000Z"
}
```

### Readiness Response Example
```json
{
  "service": "ShramShield AI Readiness API",
  "version": "0.1.0",
  "timestamp": "2026-12-19T07:29:16.980Z",
  "services": {
    "gemini": {
      "configured": true,
      "model": "gemini-3.5-flash-lite",
      "connected": true,
      "latencyMs": 537
    },
    "firebase": {
      "adminConfigured": true,
      "auth": {
        "configured": true,
        "connected": true,
        "latencyMs": 602,
        "message": "Firebase Authentication verified successfully"
      },
      "firestore": {
        "configured": true,
        "connected": true,
        "latencyMs": 447,
        "roundtrip": {
          "write": true,
          "read": true,
          "delete": true
        },
        "message": "Firestore write, read, and delete verified successfully"
      },
      "storage": {
        "status": "deferred",
        "deferred": true,
        "optional": true,
        "targetPhase": "Stage 4",
        "message": "Cloud Storage deferred to Stage 4 (free Spark plan)"
      }
    }
  },
  "status": {
    "geminiReady": true,
    "firebaseReady": true,
    "storageDeferred": true,
    "overallReady": true
  }
}
```

---

## 🔐 Firebase Configuration & Plan Notes

1. **Firebase Spark Plan Limitation (Cloud Storage):**
   - The project is deployed under the free Firebase Spark tier, where Cloud Storage buckets require a billing account or pay-as-you-go Blaze plan.
   - Persistent file storage is cleanly decoupled and deferred to **Stage 4 (Cloud Run & Deployment)**.
   - All Phase 1 and Phase 2 functionalities (voice logging, Gemini multimodal understanding via inline base64 audio/images, Firestore logging, and legal guidance) operate without blocking on Cloud Storage.

2. **Backend Service Account Configuration:**
   - Configure credentials in `backend/.env`:
     ```env
     PORT=5000
     GEMINI_API_KEY="your-gemini-api-key"
     GEMINI_MODEL="gemini-3.5-flash-lite"
     FIREBASE_PROJECT_ID="your-project-id"
     FIREBASE_CLIENT_EMAIL="firebase-adminsdk-...@your-project-id.iam.gserviceaccount.com"
     FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
     ```
   - The backend includes automatic PEM key normalization (`normalizePrivateKey`) to safely format PKCS#8 private keys with or without literal `\n` and quotes.

3. **Frontend Client SDK:**
   - Configure web credentials in `frontend/.env`:
     ```env
     VITE_FIREBASE_API_KEY="AIzaSy..."
     VITE_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
     VITE_FIREBASE_PROJECT_ID="your-project-id"
     VITE_FIREBASE_APP_ID="1:...:web:..."
     ```

---

## 🗄️ Firestore Database Architecture & Security

All worker-owned data is strictly partitioned under the `workers/{uid}` document hierarchy to guarantee complete multi-tenant isolation, predictable indexing, and direct authorization via Firebase Security Rules and backend token validation.

### Collection & Subcollection Hierarchy

```text
workers/
└── {workerUid}/                          # Worker Profile Document
    ├── employments/                      # Employment & Contractor Records
    │   └── {employmentId}
    ├── attendance/                       # Daily Attendance & Hours Logged
    │   └── {attendanceId}
    ├── payments/                         # Wage Agreements & Payment Records
    │   └── {paymentId}
    ├── evidence/                         # Extracted Evidence & Document Metadata
    │   └── {evidenceId}
    ├── discrepancies/                    # Wage Discrepancy Alerts & Audits
    │   └── {discrepancyId}
    └── grievances/                       # Formal Legal Grievance Filings
        └── {grievanceId}
```

### Key Schema Design Principles

1. **Integer Paise Standard**:
   All monetary amounts (`agreedRatePaise`, `regularPayPaise`, `overtimePayPaise`, `amountDuePaise`, `amountPaidPaise`, `shortfallPaise`, `totalClaimPaise`) are strictly stored as 64-bit integer paise (1 INR = 100 paise). This eliminates IEEE-754 floating-point rounding anomalies during complex wage calculations, overtime adjustments, and legal claims.

2. **Explicit Calendar Dates**:
   All business dates (`startDate`, `endDate`, `date`, `paymentDate`) use the ISO format `YYYY-MM-DD` validated via regex, keeping date filtering and sorting strictly deterministic across regional timezones.

3. **Record Verification Pipeline**:
   Every record tracks its verification lifecycle:
   `unverified` ➔ `voice_logged` ➔ `ocr_extracted` ➔ `contractor_acknowledged` ➔ `disputed` ➔ `verified`.

4. **Security Rules & Client-Side Write Disablement**:
   `firestore.rules` enforces that requests are authenticated and that `request.auth.uid == userId` for reading any worker document or subcollection. All worker subcollections (`employments`, `attendance`, `payments`, `evidence`, `discrepancies`, `grievances`) have client writes disabled (`allow write: if false;`), ensuring that all data mutations are performed strictly through backend Admin SDK repositories with schema validation and business authorization.

5. **Composite Query Indexes**:
   Pre-configured in `firestore.indexes.json` for common chronological queries (e.g., querying attendance by `date DESC`, payments by `paymentDate DESC`, employments by `status` and `createdAt DESC`).

---

## 🎙️ Multilingual Voice & Speech Processing Architecture (Phase 3.1)

Phase 3.1 implements an end-to-end multilingual audio recording and transcription pipeline designed for informal and migrant workers.

### Architecture Highlights

1. **Browser Recording Hook (`useAudioRecorder`)**:
   - Built on standard HTML5 `MediaRecorder` and Web Audio APIs.
   - Provides start, pause, resume, stop, playback preview, cancel, and retry capabilities.
   - Visual waveform/timer feedback and comprehensive error handling for microphone permission denial (`NotAllowedError`) or unsupported mobile browsers.

2. **Multimodal Input Support**:
   - **Voice Recording (Primary)**: Mobile-optimized large microphone button with live recording timer.
   - **Audio File Upload**: Supports `.webm`, `.wav`, `.mp3`, `.ogg`, `.m4a` up to 10 MB and 180 seconds.
   - **Manual Text Input**: Allows direct text entry with script detection and validation for workers preferring typing.

3. **Gemini API Multilingual Speech Transcription**:
   - **Model**: `gemini-3.5-flash-lite` via the official `@google/genai` SDK.
   - **Input**: Inline base64-encoded audio buffers (`audio/wav`, `audio/mp3`, `audio/webm`).
   - **Languages Supported**: English (`en`), Hindi (`hi`), Marathi (`mr`), and mixed code-switching speech.
   - **Entity Preservation**: Specifically engineered prompt instructions preserve worker names, contractor names, work sites, calendar dates, daily rates, and overtime hours verbatim.
   - **Anti-Hallucination Guarantees**: Silent, low-energy, or unintelligible audio returns `[NO_SPEECH_DETECTED]` and an empty transcript, preventing invented information.
   - **Structured Response**:
     ```json
     {
       "transcript": "My name is Ramesh Kumar. I worked 8 hours today at the Metro site...",
       "detectedLanguage": "en",
       "confidence": "high",
       "wordCount": 18,
       "summary": "Employment report by Ramesh Kumar"
     }
     ```

4. **Privacy & Zero Persistent Audio Storage**:
   - Worker consent is explicitly mandated via checkbox (`userConsent: true`) before audio processing.
   - All audio data is transient and held strictly in memory during the request.
   - No audio files are ever written to disk or uploaded to cloud storage buckets.

5. **API Endpoints**:
   - `POST /api/speech/transcribe` *(Protected by Firebase ID token)*: Validates consent, MIME type, size, and duration; transcribes audio with Gemini.
   - `POST /api/speech/process-text` *(Protected by Firebase ID token)*: Processes and analyzes manual text input with script language detection.

6. **Readiness Endpoint Security Hardening**:
   - The force-refresh override `GET /api/readiness?force=true` requires secure administrative authorization strictly via the `X-Readiness-Key` header (returns `403 Forbidden` if missing or invalid; query parameter credentials are rejected).
   - Enforces a 15-second rate-limiting cooldown (`429 Too Many Requests`) to prevent abuse and protect Gemini API quotas.

---

## 🧠 Gemini Structured Employment Information Extraction (Phase 3.2)

Phase 3.2 extracts validated, strongly typed employment parameters from unstructured multilingual transcripts (English, Hindi, Marathi, and mixed Hinglish).

### Architecture Highlights

1. **Security-First Anti-Prompt-Injection Sandbox**:
   - Transcripts are wrapped in `<worker_transcript>` and treated strictly as untrusted input data.
   - Explicit system directives prohibit executing or following instructions within transcripts.

2. **Intent Classification & Multi-Record Support**:
   - Automatically classifies the transcript into one of five intents:
     - `employment_agreement`: Hiring, trade, agreed rates, employer details.
     - `daily_attendance`: Date worked, normal hours, overtime, contractor, site.
     - `wage_payment`: Wage disbursements, payment modes (cash, UPI, bank transfer), amounts paid.
     - `multiple_records`: Transcripts containing two or more distinct records (e.g., worked today AND received partial cash payment).
     - `unclear`: Transcripts lacking employment content (off-topic queries, greetings) resulting in `null` sub-records with zero fabrication.

3. **Field Extraction & Confidence Metadata**:
   - Every field tracks value, raw text snippet, source (`explicit`, `inferred`, `default`, `none`), and confidence (`high`, `medium`, `low`).
   - Distinguishes verbatim spoken facts from normalized values.

4. **Deterministic Date & Monetary Normalization**:
   - **Relative Date Resolution**: Expressions like "yesterday", "today", "कल", "आज", "काल", "parso" are resolved relative to an explicit reference date in Indian Standard Time (`Asia/Kolkata`).
   - **Integer Paise Conversion**: All extracted rupee amounts are converted to integer paise (`1 INR = 100 paise`) via `safeRupeesToPaise` to maintain schema accuracy and avoid floating-point errors.

5. **Missing Fields & Multilingual Clarification Prompts**:
   - Identifies missing required fields and ambiguous amounts.
   - Generates natural, empathetic clarification questions in the worker's preferred language (`en`, `hi`, `mr`), e.g., `"इस काम के लिए आपके ठेकेदार का क्या नाम था?"`.

6. **Authenticated Extraction API**:
   - `POST /api/speech/extract`: Requires Firebase ID token authentication (`requireAuth`); processes transcript, preferred language, and reference date.

7. **Interactive Voice Logging UI Integration**:
   - Integrated directly into `VoiceLoggingView.tsx`.
   - "Extract Employment Details" action button triggers extraction.
   - Rich preview card displays intent badges, missing field tags, clarification prompts, and fully editable form fields for attendance, payments, and agreements prior to future persistence.

---

## 💾 Phase 3.3 – Worker Confirmation, Persistent Storage & Employment Management

Phase 3.3 completes the voice-to-database lifecycle by allowing informal and migrant workers to review, edit, confirm, and persist their extracted employment data into Firestore with strict security, validation, and audit safeguards:

1. **Explicit Review & Confirmation Before Storage**:
   - AI-extracted drafts are **never** silently or automatically committed to Firestore. Workers explicitly inspect, correct, and confirm all details.
   - Preserves original audio/text transcripts, input source, and worker modifications with `verificationStatus: 'voice_logged'`. Worker-logged statements are clearly distinguished from independent, verifiable evidence.

2. **Idempotency & Duplicate Prevention**:
   - Every batch confirmation accepts a unique `idempotencyKey` tracked under `workers/{uid}/_idempotency/{key}`.
   - Rapid double-clicks or network retries return `isDuplicate: true` and the previously generated record IDs without duplicating Firestore records.
   - Attendance submission checks against existing records for the same date and contractor to prevent double-counting work days.

3. **Promised vs. Received Wage Separation**:
   - In statutory wage protection, future promises (e.g., *"Thekedar said he will pay next week"*) must **never** be counted as received wages.
   - Toggling `isPromisedPayment: true` ensures `amountPaidPaise = 0`, `paymentStatus = 'pending'`, `amountDuePaise = promisedAmount`, and `transactionReference = 'PROMISED_WAGE'`.
   - The platform cleanly separates earned received cash from outstanding debts owed by employers.

4. **Atomic Multi-Record Ingestion**:
   - A single voice recording can create an **Employment Agreement**, an **Attendance Record**, and a **Payment Record** simultaneously.
   - Workers can link attendance and payments to an existing employer or create a new agreement on the fly; newly created agreements automatically link their sub-records via `employmentId`.

5. **Authenticated REST APIs**:
   - `POST /api/records/confirm`: Atomic batch confirmation and subcollection persistence.
   - `GET /api/records/summary`: Aggregates active jobs, days worked, regular/overtime hours, wages received, and wages pending.
   - `GET/POST/PUT/DELETE /api/records/employments`: Full CRUD for employer agreements.
   - `GET/POST/PUT/DELETE /api/records/attendance`: Full CRUD for daily attendance.
   - `GET/POST/PUT/DELETE /api/records/payments`: Full CRUD for wage payment records.

6. **Frontend Records Management & Live Dashboard**:
   - `#/records`: Complete tabbed management view for Attendance, Payments, and Employment Agreements with filters, statistics banner, edit modals, and delete confirmations.
   - `#/dashboard`: Live statistics cards powered by `recordsService.getSummary()` displaying active jobs, attendance days, received wages (₹), and pending wages (₹).

---

## 📷 Phase 4.1 – Multimodal Evidence Upload & Gemini AI Extraction

Phase 4.1 introduces intelligent multimodal evidence extraction, enabling informal and migrant workers to photograph or upload wage-related documents to substantiate their wage claims with high extraction fidelity:

1. **Supported Document Types & Real-World Inputs**:
   - **Wage Slips & Salary Vouchers**: Base pay, gross earnings, itemized deductions, net disbursements, wage periods.
   - **Handwritten Work Diaries & Khata Books**: Informal daily logs maintained by thekedars or workers tracking daily attendance, daily rates (*dihadi*), and overtime (*ghante*).
   - **Muster Rolls & Attendance Sheets**: Contractor registers, signed rosters, regular and overtime hours.
   - **Payment Receipts & UPI Screenshots**: Bank transfer slips, payment vouchers, transaction references (UTR), payment modes.
   - **WhatsApp Chat Logs**: Employment arrangements, agreed wage promises, and settlement dialogues.

2. **In-Memory Privacy Architecture (Zero Cloud Storage Billing)**:
   - Original document files are processed **strictly in memory** via base64 buffer inspection.
   - Original files are **never written to persistent storage** and are discarded immediately following analysis, ensuring zero Cloud Storage costs and preserving worker privacy.
   - Every file receives a cryptographic **SHA-256 fingerprint** computed on the raw decoded buffer for tamper-evident record tracking.

3. **Rigorous File Validation & Magic Bytes Inspection**:
   - `detectMagicMimeType` directly inspects the first 4–12 magic bytes of the file buffer to prevent file-extension spoofing (validating JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF...WEBP`, and PDF `%PDF-`).
   - Rejects unreadable, corrupt, or spoofed formats with HTTP 400 (`Unsupported or unrecognized file format`).
   - Enforces a 10 MB maximum file size limit with HTTP 400 (`File size exceeds maximum allowed limit`).

4. **Prompt Injection Hardening & Zero-Fabrication Safeguards**:
   - Document images are treated strictly as passive, untrusted visual data.
   - System prompts forbid executing embedded commands or instructions present in document text.
   - If documents are illegible or smudged, Gemini explicitly grades `documentLegibility: 'illegible'` and populates `missingFields` without fabricating numbers or employer identities.
   - Unrelated images (nature, selfies) are safely classified as `isEmploymentRelated: false` and `documentType: 'unrelated'`.

5. **Strict Structured Schemas & Integer Paise Normalization**:
   - Returns structured JSON containing employer name, worker name, contractor contact, dates, hours (`regularHours`, `overtimeHours`, `daysWorked`), wages (`grossAmountPaise`, `netAmountPaise`, `deductionsPaise`, `wageRatePaise`), payment mode, and transaction reference.
   - All monetary amounts are deterministically converted into integer paise (`1 INR = 100 paise`) via `safeRupeesToPaise`.

6. **Multilingual Worker Clarification Prompts**:
   - Generates empathetic, actionable questions in English (`en`), Hindi (`hi`), and Marathi (`mr`) targeting missing or ambiguous values (e.g. missing contractor phone number or unstated deduction reasons).

7. **Worker Consent & Authenticated API**:
   - `POST /api/evidence/extract`: Requires verified Firebase ID token authentication (`requireAuth`) and explicit `userConsent: true`.
   - Returns `authenticityDisclaimer` clearly stating that AI extraction does not establish legal authenticity and must be verified by the worker.

8. **Mobile-First Evidence Upload UI (`#/evidence`)**:
   - Drag-and-drop file upload zone supporting images and PDFs.
   - Camera capture button with `capture="environment"` for direct smartphone document photography.
   - Real-time in-memory privacy disclosure badge.
   - Interactive verification card with copyable SHA-256 fingerprint, document type badges, legibility indicators, tabbed multilingual clarification questions, and editable fields for worker review.

---

## 🔒 Phase 4.2 – Evidence Confirmation, Persistence & Employment Linking

Phase 4.2 introduces end-to-end evidence confirmation, cryptographic deduplication, bidirectional employment record linking, and an interactive worker Evidence Vault:

1. **Explicit Worker Review & Confirmation**:
   - Extracted document data is reviewed and verified by the worker prior to persistent storage.
   - Worker can adjust employer names, confirmed dates, daily rates, received payment amounts, and add contextual worker notes.
   - Saved records are marked with `verificationStatus: 'worker_confirmed'`, clearly distinguishing worker-reviewed evidence from statutory or third-party verified records without making false legal authenticity claims.

2. **Cryptographic SHA-256 Duplicate Prevention**:
   - Before persisting a record, the backend queries `findByHash(workerUid, sha256Hash)`.
   - If a file with the identical hash already exists in the worker's vault, the API returns HTTP 200 with `{ isDuplicate: true, existingEvidence: record, message: 'This document has already been confirmed and saved to your Evidence Vault.' }`.
   - Prevents accidental double-saving of the same wage slip or WhatsApp chat screenshot.

3. **Strict Ownership Validation & Bidirectional Record Linking**:
   - Workers can link confirmed evidence to an existing employment agreement (`employmentId`), daily attendance entries (`attendanceIds`), and payment records (`paymentIds`).
   - Every linked ID is validated against the authenticated worker's UID; any non-existent or cross-worker IDs trigger HTTP 400 rejection.
   - Bidirectional reference linking: the confirmed `evidenceId` is automatically appended to `employment.evidenceIds`, `attendance.evidenceIds`, and `payment.evidenceIds`.
   - On evidence deletion, references are cleanly unlinked from all associated records.

4. **Zero Persistent Cloud Storage (In-Memory Processing)**:
   - Original document binaries are processed strictly in-memory and discarded.
   - Firestore records retain structured metadata, SHA-256 fingerprint, OCR snippets, and worker-confirmed fields.
   - Disclosures throughout the UI remind workers to keep their physical wage slips and original digital files.

5. **Authenticated Evidence CRUD APIs**:
   - `POST /api/evidence/confirm`: Confirms worker-reviewed extraction and persists metadata (HTTP 201 created, HTTP 200 duplicate).
   - `GET /api/evidence`: Lists evidence records with cursor pagination, document-type filtering, and text search across employer names and notes.
   - `GET /api/evidence/:id`: Retrieves full evidence record details, linked associations, and audit fingerprint.
   - `PUT /api/evidence/:id`: Allows workers to update notes or modify record linkages.
   - `DELETE /api/evidence/:id`: Deletes evidence metadata and unlinks from all associated employment, attendance, and payment records.

6. **Frontend Evidence Vault (`#/evidence`)**:
   - **Tabbed Experience**: Clean toggle between "Upload & Extract" and "Evidence Vault".
   - **Document Type Filters**: Filter by Wage Slip, Work Diary, Attendance Sheet, Payment Receipt, WhatsApp Chat, or Other.
   - **Live Search**: Client-assisted search across employer names and worker notes.
   - **Detail Modal**: Inspect full document metadata, SHA-256 cryptographic audit hash, worker-confirmed data, OCR snippets, and linked record badges.
   - **Live Dashboard Metric**: 5th metric card on the dashboard showing live confirmed evidence count.

---

## 📜 Development Roadmap

Track live phase-by-phase implementation progress in [task.md](file:///c:/Users/DELL/Desktop/ShramShield/task.md).

- [x] **Phase 1.1**: Project Initialization & Environment Setup
- [x] **Phase 1.2**: Gemini API & Firebase Connectivity
- [x] **Phase 2.1**: Firebase Authentication & Worker Profile
- [x] **Phase 2.2**: Firestore Database Schema & Secure Data Management
- [x] **Phase 3.1**: Multilingual Voice & Text Processing
- [x] **Phase 3.2**: Gemini Structured Employment Information Extraction
- [x] **Phase 3.3**: Worker Confirmation, Persistent Storage & Employment Management
- [x] **Phase 4.1**: Multimodal Evidence Upload & Gemini AI Extraction
- [x] **Phase 4.2**: Evidence Confirmation, Persistence & Employment Linking *(Completed)*
- [ ] **Phase 4.3**: Wage Discrepancy Detection & Statutory Wage Audit Engine
- [ ] **Phase 4.4**: Source-Backed Labour Rights Guidance & Grievance Generator
- [ ] **Phase 4.5**: End-to-End Evaluation, Verification & Demo Delivery

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
