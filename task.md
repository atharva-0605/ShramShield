# ShramShield AI – Development Task & Phase Tracker
> **Project:** AI-powered wage protection platform for informal and migrant workers  
> **Event:** Google Gemini 4 Sprints  
> **Current Status:** Phase 3.1 Completed  

---

## 📊 Phase-Wise Progress Overview

| Phase | Description | Status |
| :--- | :--- | :--- |
| **Phase 1.1** | Project Initialization & Environment Setup | ✅ **COMPLETED** |
| **Phase 1.2** | Gemini API & Firebase Connectivity | ✅ **COMPLETED** |
| **Phase 2.1** | Firebase Authentication & Worker Profile | ✅ **COMPLETED** |
| **Phase 2.2** | Firestore Database Schema & Secure Data Management | ✅ **COMPLETED** |
| **Phase 3.1** | Multilingual Voice & Text Processing | ✅ **COMPLETED** |
| **Phase 3.2** | Structured Employment Extraction & Parameter Ingestion | ⏳ Pending |
| **Phase 3.3** | Multimodal Evidence Extraction (Gemini Vision) | ⏳ Pending |
| **Phase 3.4** | Wage Discrepancy Detection & Statutory Wage Audit Engine | ⏳ Pending |
| **Phase 3.5** | Source-Backed Labour Rights Guidance & Grievance Generator | ⏳ Pending |
| **Phase 4.1** | Cloud Storage Activation & Cloud Run Deployment | ⏳ Pending |
| **Phase 4.2** | End-to-End Evaluation, Verification & Demo Delivery | ⏳ Pending |

---

## 🎯 Phase 1.2 – Gemini API & Firebase Connectivity (Detailed)

- [x] **1. Official SDK Installations**
  - [x] Backend: Installed `@google/genai` (^3.12.0) and `firebase-admin` (^14.7.0).
  - [x] Frontend: Installed `firebase` (^12.11.0).

- [x] **2. Reusable Backend Gemini Service**
  - [x] Created `backend/src/services/gemini.service.ts` using `GoogleGenAI` client.
  - [x] Configured environment-driven model selection (`GEMINI_MODEL`, defaulted to `gemini-3.5-flash-lite`).
  - [x] Implemented timeout handling (configurable via `GEMINI_TIMEOUT_MS`, default 15s) using `Promise.race`.
  - [x] Implemented structured error handling without leaking credentials or API keys.

- [x] **3. Gemini API Connectivity Verification**
  - [x] Verified active Gemini model `gemini-3.5-flash-lite`.
  - [x] Executed real minimal ping request (`Ping! Respond with: PONG`) against `gemini-3.5-flash-lite`.
  - [x] Confirmed successful response (`PONG`) with live latency (~518ms - 537ms).

- [x] **4. Backend Firebase Admin SDK Integration**
  - [x] Created `backend/src/services/firebaseAdmin.service.ts` using modern v14 modular sub-exports (`firebase-admin/app`, `firebase-admin/firestore`, `firebase-admin/auth`).
  - [x] Implemented `normalizePrivateKey` in `backend/src/config/index.ts` to automatically format PKCS#8 delimiters and newlines from `.env`.
  - [x] Verified live Firebase Authentication connectivity using `auth().listUsers(1)` (~602ms latency).
  - [x] Verified live Firestore write, read, and delete roundtrip in temporary `_connectivity_probes` collection (~447ms latency).
  - [x] Handled Spark plan tier limitation: marked Cloud Storage as deferred and optional for Stage 4 without blocking readiness.

- [x] **5. Frontend Firebase Client SDK Integration**
  - [x] Created `frontend/src/services/firebase.ts` with `import.meta.env` configuration.
  - [x] Exported helper getters (`getFirebaseAuth`, `getFirebaseFirestore`, `getFirebaseStorage`).
  - [x] Added `checkFirebaseClientReadiness()` to safely identify missing configuration keys without app crash.

- [x] **6. Safe Service-Readiness Checks**
  - [x] Implemented `GET /api/readiness` route (`backend/src/controllers/readiness.controller.ts`).
  - [x] Updated readiness logic so required services (`geminiReady && firebaseReady`) determine `overallReady: true` (HTTP 200).
  - [x] Confirmed Cloud Storage is flagged as `{ status: "deferred", deferred: true, optional: true, targetPhase: "Stage 4" }`.
  - [x] Verified zero API keys, private keys, or service account secrets exposed.

- [x] **7. Frontend Dashboard Updates**
  - [x] Updated `frontend/src/App.tsx` with live readiness cards for Gemini API, Firestore Database (W/R/D roundtrip), Firebase Auth, and Cloud Storage (Stage 4 deferred pill).
  - [x] Added dynamic re-check button and live latency metrics.

- [x] **8. Verification & Builds**
  - [x] Verified backend TypeScript compilation (`npm --prefix backend run build`): 0 errors.
  - [x] Verified frontend build (`npm --prefix frontend run build`): 0 errors.
  - [x] Verified workspace build (`npm run build`): 0 errors.
  - [x] Verified Git exclusions: `.env`, `*.json`, and credential artifacts properly ignored.

---

## 🎯 Phase 2.1 – Firebase Authentication & Worker Profile (Detailed)

- [x] **1. Firebase Authentication Client & Services**
  - [x] Created `frontend/src/services/auth.service.ts` supporting email/password registration, login, logout, password reset, and token acquisition.
  - [x] Configured `browserLocalPersistence` for seamless persistent sessions across tabs and browser restarts.
  - [x] Created `frontend/src/services/profile.service.ts` for authenticated worker profile fetching and upserts.

- [x] **2. React Authentication Context & Protected Routing**
  - [x] Created `frontend/src/context/AuthContext.tsx` managing `user`, `idToken`, `profile`, `loading`, and `error` states.
  - [x] Implemented route guards enforcing automatic redirection for unauthenticated users accessing protected views (`dashboard`, `profile`).
  - [x] Implemented URL hash-based routing (`#/login`, `#/register`, `#/dashboard`, `#/profile`, `#/forgot-password`, `#/diagnostics`).

- [x] **3. Backend Token Verification Middleware**
  - [x] Created `backend/src/middlewares/auth.middleware.ts` verifying Firebase ID tokens via `firebaseAdminService.getAuth().verifyIdToken()`.
  - [x] Worker identity is derived strictly from verified token `uid`, rejecting all untrusted query/body identity parameters.
  - [x] Handles missing headers, malformed Bearer strings, and tampered tokens with `401 Unauthorized`.

- [x] **4. Firestore Worker Profile Data Model & Service**
  - [x] Created `backend/src/services/workerProfile.service.ts` operating on `workers/{uid}` document paths.
  - [x] Core required fields: `fullName`, `email`, `preferredLanguage` (`en` \| `hi` \| `mr`), `state`, `district`, `occupation`.
  - [x] Optional personal fields: `phone`, `emergencyContact`, `experienceYears`.
  - [x] Automatic ISO timestamps (`createdAt`, `updatedAt`).

- [x] **5. Strict Cross-Worker Authorization & Isolation**
  - [x] Created `backend/src/controllers/workerProfile.controller.ts` with `GET /api/worker/profile` and `PUT /api/worker/profile`.
  - [x] Added `GET /api/worker/profile/:targetUid` and `PUT /api/worker/profile/:targetUid` with explicit assertion: if `callerUid !== targetUid`, immediately rejects with `403 Forbidden`.
  - [x] Validated that Worker 2 cannot view or modify Worker 1's profile.

- [x] **6. Responsive Light-Theme Worker UI**
  - [x] Created `Navbar.tsx` with logo, active session badge, worker name, language indicator, and sign-out button.
  - [x] Created `LoginView.tsx` with friendly error mapping and link to password reset.
  - [x] Created `RegisterView.tsx` with password validation and seamless profile onboarding flow.
  - [x] Created `ForgotPasswordView.tsx` for self-service password reset email triggers.
  - [x] Created `ProfileView.tsx` with jurisdiction and occupation dropdowns, language picker, and profile update alerts.
  - [x] Created `DashboardView.tsx` with verified identity status, employment info card, and previews for upcoming Phase 2/3 modules.
  - [x] Created `DiagnosticsView.tsx` preserving system health and live latency monitors.

- [x] **7. Live Automated Verification**
  - [x] Executed live end-to-end tests: unauthorized rejection (401), invalid token rejection (401), Worker 1 profile CRUD, Worker 2 cross-access rejection (403), data integrity verification, and malformed input rejection (400).
  - [x] Verified zero environment variables or credentials exposed in Git.
  - [x] Verified workspace build (`npm run build`): 0 errors.

---

## 🎯 Phase 2.2 – Firestore Database Schema & Secure Data Management (Detailed)

- [x] **1. Strongly Typed Firestore Domain Schemas**
  - [x] Created `backend/src/types/schema.types.ts` defining all domain models, enums, and repository contract interfaces.
  - [x] **Worker Profile (`workers/{uid}`)**: Core identity and profile fields.
  - [x] **Employment Records (`employments`)**: Employer/contractor details, wage types (`daily`, `hourly`, `piece_rate`, `monthly`), agreed rate in paise, work site, and employment status.
  - [x] **Attendance & Working Hours (`attendance`)**: Date (`YYYY-MM-DD`), check-in/out times, normal hours, overtime hours, total hours, shift type, and attendance status.
  - [x] **Wage Agreements & Payments (`payments`)**: Payment date, period start/end, amount due/paid in paise, shortfall in paise, payment mode, transaction references, and payment status.
  - [x] **Evidence Metadata (`evidence`)**: File name, MIME type, size, SHA-256 hash, evidence type, inline base64 / storage URI, extracted fields, confidence score, and verification status.
  - [x] **Wage Discrepancies & Alerts (`discrepancies`)**: Discrepancy type (underpayment, unpaid overtime, illegal deduction, delayed payment, minimum wage violation), claimed shortfall in paise, severity, statutory references, and status.
  - [x] **Grievance Reports (`grievances`)**: Target authority (Labour Commissioner, DLSA, Trade Union), complaint subject/narrative, total claim in paise, evidence references, and status tracking.

- [x] **2. Monetary Integer Paise Standard & Date Validation**
  - [x] Implemented `rupeesToPaise`, `paiseToRupees`, and `formatPaiseAsRupees` utility helpers.
  - [x] Stored all financial values as integer paise (1 INR = 100 paise) to prevent floating-point rounding errors in statutory wage calculations.
  - [x] Implemented `isValidISODate` validating calendar dates strictly as `YYYY-MM-DD`.

- [x] **3. Worker-Centric Subcollection Repository Utilities**
  - [x] Created `backend/src/repositories/firestore.repository.ts` with `BaseSubcollectionRepository<T>`.
  - [x] Strict subcollection scoping under `workers/{workerUid}/{subcollectionName}/{docId}` for all 6 entities.
  - [x] Implemented type-safe CRUD operations (`create`, `getById`, `update`, `delete`, `list`).
  - [x] Implemented cursor-based pagination (`limit`, `startAfterId`) and sorting (`orderBy`, `orderDirection`).
  - [x] Added domain-specific input validation rejecting negative hours, negative amounts, invalid dates, and invalid enums.

- [x] **4. Restrictive Security Rules & Firestore Indexes**
  - [x] Created `firestore.rules` enforcing that only authenticated requests matching `request.auth.uid == userId` can read or write documents under `workers/{userId}` and all nested subcollections.
  - [x] Created `firestore.indexes.json` with composite indexes for chronological sorting and filtered queries across employments, attendance, payments, discrepancies, and grievances.

- [x] **5. Gemini API Protection & Readiness Rate-Limiting**
  - [x] Updated `backend/src/controllers/readiness.controller.ts` with an in-memory 60-second TTL cache (`CACHE_TTL_MS = 60000`).
  - [x] Added `?force=true` query parameter support for on-demand live re-verification.
  - [x] Prevents rapid frontend dashboard reloads or health probes from consuming Gemini API quota.

- [x] **6. Automated Verification & Cross-Worker Isolation**
  - [x] Executed automated verification script against live Firestore:
    - Verified integer paise conversion and ISO date validation.
    - Verified readiness endpoint 60s cache hit (~1.8s second call returned cached result).
    - Verified input validation rejections for malformed records.
    - Verified full CRUD operations across all 6 subcollections for Worker A.
    - Verified cross-worker data isolation: Worker B cannot read, list, or mutate Worker A's subcollection records.
    - Cleanly deleted all temporary test records from Firestore.

- [x] **7. Workspace Build Verification**
  - [x] Verified backend TypeScript compilation (`tsc`): 0 errors.
  - [x] Verified frontend build (`tsc -b && vite build`): 0 errors.
  - [x] Verified workspace build (`npm run build`): 0 errors.

---

## 🎯 Phase 3.1 – Multilingual Voice & Text Processing (Detailed)

- [x] **1. Browser Microphone Recording Hook & Controls**
  - [x] Created `frontend/src/hooks/useAudioRecorder.ts` encapsulating Web Audio API and `MediaRecorder`.
  - [x] Controls: Start, stop, pause, resume, playback preview, cancel, and retry.
  - [x] Live timer display with recording animation and waveform feedback.
  - [x] Handled microphone permission denial (`NotAllowedError`) and unsupported browsers gracefully.

- [x] **2. Multimodal Input Modes (Voice, Audio File Upload & Manual Text)**
  - [x] Created `frontend/src/pages/VoiceLoggingView.tsx` with responsive, accessible tabs:
    - 🎙️ Microphone Recording (Primary)
    - 📁 Audio File Upload (`.webm`, `.wav`, `.mp3`, `.ogg`, `.m4a`) with size validation (max 10 MB)
    - ✍️ Manual Text Input with multilingual script processing
  - [x] Integrated inline audio player `<audio controls>` for immediate pre-transcription worker verification.

- [x] **3. Authenticated Multilingual Transcription Endpoint**
  - [x] Created `backend/src/services/speech.service.ts` and `backend/src/controllers/speech.controller.ts`.
  - [x] Created `POST /api/speech/transcribe` protected with Firebase authentication (`requireAuth`).
  - [x] Created `POST /api/speech/process-text` for text validation and script language detection.
  - [x] Derived worker identity strictly from verified token UID.

- [x] **4. High-Fidelity Gemini Audio Transcription**
  - [x] Configured official `@google/genai` SDK with `gemini-3.5-flash-lite` using inline audio base64 buffers.
  - [x] Prompt engineered to preserve worker names, contractor names, job sites, daily wage figures, overtime, and dates with zero hallucination.
  - [x] Structured JSON output: `{ transcript, detectedLanguage, confidence, wordCount, summary }`.
  - [x] Anti-hallucination handling: silent or noisy audio returns `[NO_SPEECH_DETECTED]` and empty transcript without inventing text.

- [x] **5. Privacy & Transient Data Handling**
  - [x] Validated explicit worker consent (`userConsent: true`) before sending audio to Gemini.
  - [x] Transient in-memory processing: audio buffers are held in memory during the request and immediately discarded.
  - [x] Zero audio files are stored to disk or Cloud Storage.

- [x] **6. System Hardening & Security Rule Updates**
  - [x] Restricted readiness force-refresh override (`/api/readiness?force=true`):
    - Unauthenticated requests rejected with `403 Forbidden`.
    - Protected with `X-Readiness-Key` administrative header or query key.
    - Imposed a 15-second rate-limiting cooldown (`429 Too Many Requests`) to prevent Gemini API quota exhaustion.
  - [x] Updated `firestore.rules`: ensured backend-managed collections (`employments`, `attendance`, `payments`, `evidence`, `discrepancies`, `grievances`) cannot be modified directly through Firestore client access (`allow write: if false;`).

- [x] **7. Automated Verification Suite**
  - [x] Verified readiness force-refresh rejection (403), authorized execution (200), and rate-limit cooldown (429).
  - [x] Verified speech endpoint authentication rejection (401) and consent requirement rejection (400).
  - [x] Verified live English audio transcription: `"My name is Ramesh Kumar. I worked 8 hours today at the Metro site, and contractor Sharma paid me 500 rupees."` (detected: `en`, confidence: `high`).
  - [x] Verified live Hindi audio transcription: `"नमस्ते। मेरा नाम सुरेश है। मैंने आज आठ घंटे काम किया और ठेकेदार ने मुझे 600 रुपये दिए।"` (detected: `hi`, confidence: `high`).
  - [x] Verified live Marathi audio transcription: `"नमस्कार, माझे नाव आनंद आहे. मी आज नऊ तास काम केले आणि कंट्राटदाराने मला ७०० रुपये दिले."` (detected: `mr`, confidence: `high`).
  - [x] Verified silent audio returns empty transcript with `detectedLanguage: "none"` and zero hallucination.
  - [x] Verified manual text processing endpoint (`POST /api/speech/process-text`).

- [x] **8. Builds & Workspace Integrity**
  - [x] Backend TypeScript build (`tsc`): 0 errors.
  - [x] Frontend Vite build (`tsc -b && vite build`): 0 errors.
  - [x] Workspace build (`npm run build`): 0 errors.

---

## ⏩ Next Phase Preview: Phase 3.2 – Structured Employment Extraction & Parameter Ingestion
*(Do not begin until authorized)*
- Gemini Function Calling / Structured Output schema to extract:
  - Contractor / Employer name
  - Work site / location
  - Work date (`YYYY-MM-DD`)
  - Regular hours and overtime hours
  - Agreed daily / hourly rate in integer paise
  - Amount paid and shortfall in integer paise
- Ingestion into `workers/{uid}/employments` and `workers/{uid}/attendance` Firestore subcollections.
