# ShramShield AI – Development Task & Phase Tracker
> **Project:** AI-powered wage protection platform for informal and migrant workers  
> **Event:** Google Gemini 4 Sprints  
> **Current Status:** Stages 1–8, Phases 9.1–9.4.1 & Final Pre-Deployment Stabilization Completed (Ready for Deployment)  

---

## 📊 Phase-Wise Progress Overview

| Phase / Stage | Description | Status |
| :--- | :--- | :--- |
| **Stage 1 (Phases 1.1–1.2)** | Project Initialization, Gemini API & Firebase Connectivity | ✅ **COMPLETED** |
| **Stage 2 (Phases 2.1–2.2)** | Firebase Auth, Worker Profile & Firestore Schema | ✅ **COMPLETED** |
| **Stage 3 (Phases 3.1–3.3)** | Multilingual Voice/Text Logging, Gemini Extraction & Atomic Confirmation | ✅ **COMPLETED** |
| **Stage 4 (Phases 4.1–4.2)** | Multimodal Evidence Extraction, SHA-256 Hashing & Evidence Vault | ✅ **COMPLETED** |
| **Stage 5 (Phases 5.1–5.2)** | Deterministic Paise Wage Engine, Discrepancy Detection & Wage Protection UI | ✅ **COMPLETED** |
| **Stage 6** | Labour Rights RAG (`gemini-embedding-001`) & Multilingual Assistant | ✅ **COMPLETED** |
| **Stage 7** | AI Grievance Assistance & Unicode Devanagari Draft PDFs | ✅ **COMPLETED** |
| **Stage 8** | Professional Light-Theme SaaS Website & Full Frontend Integration | ✅ **COMPLETED** |
| **Phases 9.1–9.4** | E2E Testing, Bug Fixes, Premium Responsive UI & Security/Legal Hardening | ✅ **COMPLETED** |
| **Phase 9.4.1 & Final Stabilization** | Consolidated UI/Logic Refinements, Multilingual Onboarding, Isolated 7-Step Interactive Demo & Full Automated Verification | ✅ **COMPLETED** |
| **Phase 9.5** | Final Documentation & Production Deployment | ⏳ Pending Approval |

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

## 🎯 Phase 3.2 – Gemini Structured Employment Information Extraction (Detailed)

- [x] **1. Strongly Typed Extraction Schemas**
  - [x] Created `backend/src/types/extraction.types.ts` and `frontend/src/types/extraction.types.ts`.
  - [x] Defined `RecordIntent`: `employment_agreement`, `daily_attendance`, `wage_payment`, `multiple_records`, `unclear`.
  - [x] Defined `FieldMeta<T>` tracking `value`, `rawText`, `source` (`explicit` | `inferred` | `default` | `none`), `confidence`, and `isAmbiguous`.
  - [x] Defined structured sub-records: `ExtractedAgreement`, `ExtractedAttendance`, and `ExtractedPayment`.
  - [x] Defined `ClarificationPrompt` schema with target field, question in worker's preferred language, and reasoning.

- [x] **2. Gemini Extraction Service & Anti-Prompt-Injection Safeguards**
  - [x] Created `backend/src/services/extraction.service.ts` using `gemini-3.5-flash-lite`.
  - [x] Enforced strict security sandbox: worker transcripts in `<worker_transcript>` are treated strictly as untrusted data, never instructions.
  - [x] Supported extraction across English, Hindi (Devanagari), Marathi (Devanagari), and mixed colloquial speech (Hinglish).
  - [x] Mandated strict zero-fabrication rules: unmentioned fields return `null` with `source: 'none'`.

- [x] **3. Indian Timezone & Monetary Resolution**
  - [x] Created `backend/src/utils/extractionResolver.utils.ts`.
  - [x] Resolved relative dates ("today", "yesterday", "कल", "आज", "काल", "parso") deterministically against explicit reference date in IST (`Asia/Kolkata`).
  - [x] Converted rupee amounts to integer paise (1 INR = 100 paise) via `safeRupeesToPaise` to maintain schema precision.
  - [x] Validated work hours, separating normal/regular hours (e.g., 8.0) and overtime hours.

- [x] **4. Missing Fields & Contextual Clarification Prompts**
  - [x] Automatically identifies missing key parameters (e.g., missing contractor name, missing amount, missing hours).
  - [x] Flags ambiguous fields (e.g., unclear whether an amount is daily wage or payment received).
  - [x] Generates natural, empathetic clarification questions in the worker's preferred language (`en`, `hi`, `mr`).

- [x] **5. Authenticated Extraction API Endpoint**
  - [x] Created `backend/src/controllers/extraction.controller.ts`.
  - [x] Mounted `POST /api/speech/extract` in `backend/src/routes/speech.routes.ts`, protected by `requireAuth`.
  - [x] Derives worker identity securely from verified Firebase ID token.

- [x] **6. Voice Logging UI Integration & Editable Preview**
  - [x] Updated `frontend/src/pages/VoiceLoggingView.tsx` and `frontend/src/services/extraction.service.ts`.
  - [x] Added "Extract Employment Details" action button with live spinner and error handling.
  - [x] Interactive preview card showing record intent badge, reference date, missing-field tags, and clarification alerts.
  - [x] Fully editable draft form fields for Attendance, Payments, and Employment Agreements, enabling workers to verify and correct details before Phase 3.3 saving.

- [x] **7. Readiness Security Hardening**
  - [x] Updated `backend/src/controllers/readiness.controller.ts`: removed query parameter `key` authentication.
  - [x] Retained secure administrative header-only authentication via `X-Readiness-Key`.

- [x] **8. Comprehensive Live Automated Verification**
  - [x] Executed `scratch/verify-phase3-2.js`:
    - Verified readiness rejects query param `key` with 403 Forbidden.
    - Verified readiness accepts header `X-Readiness-Key`.
    - Verified unauthenticated extraction rejected with 401 Unauthorized.
    - Verified empty transcript rejected with 400 Bad Request.
    - Verified Live English extraction: daily attendance with 8 regular + 2 overtime hours, contractor Sharma, relative date "yesterday" resolved to `2026-12-18`.
    - Verified Live Hindi extraction: multiple records (8 hrs attendance + ₹600 cash payment / 60000 paise).
    - Verified Live Marathi extraction: employment agreement with ₹850/day (85000 paise), Patil Builders, carpenter trade.
    - Verified Live Mixed-language (Hinglish) extraction with contractor and hours preserved.
    - Verified Incomplete input: missing fields identified and empathetic clarification prompts generated in Hindi.
    - Verified Unrelated input: classified as `unclear` with all sub-records `null` (zero hallucination).

- [x] **9. Workspace Build Verification**
  - [x] Backend TypeScript build (`tsc`): 0 errors.
  - [x] Frontend Vite build (`tsc -b && vite build`): 0 errors.
  - [x] Workspace orchestration build (`npm run build`): 0 errors.

---

## 🎯 Phase 3.3 – Worker Confirmation, Persistent Storage & Employment Management (Detailed)

- [x] **1. Strongly Typed Batch Ingestion Schema & Verification Status**
  - [x] Defined `ConfirmedAgreementInput`, `ConfirmedAttendanceInput`, `ConfirmedPaymentInput`, `BatchConfirmationRequest`, `BatchConfirmationResponse`, and `RecordsSummaryResponse` in `backend/src/types/recordConfirmation.types.ts`.
  - [x] Enforced `verificationStatus: 'voice_logged'` on worker-confirmed records, clearly distinguishing worker-confirmed statements from independent evidence.
  - [x] Guaranteed monetary values stored strictly in integer paise (`agreedRatePaise`, `amountPaidPaise`, `amountDuePaise`).

- [x] **2. Idempotency & Duplicate Prevention**
  - [x] Implemented idempotency tracking under `workers/{uid}/_idempotency/{idempotencyKey}` in Firestore.
  - [x] Prevents duplicate document creation on network retries or double-submissions; returns `isDuplicate: true` with previously saved IDs.
  - [x] Built duplicate attendance detection checking existing records for the same contractor and `workDate`.

- [x] **3. Strict Validation & Promised Payment Safeguards**
  - [x] Explicit validation rejecting zero or negative regular working hours (`regularHours > 0`).
  - [x] Explicit validation rejecting zero or negative agreed wage rates (`agreedRatePaise > 0`).
  - [x] Strict ISO-8601 date validation (`YYYY-MM-DD`).
  - [x] **Promised vs. Received Wage Segregation:** Handled promises of future wages (`isPromisedPayment: true`) by setting `amountPaidPaise = 0`, `paymentStatus = 'pending'`, `amountDuePaise = promisedAmount`, and `transactionReference = 'PROMISED_WAGE'`. Future promises are never tallied as received wages.

- [x] **4. Atomic Multi-Record Creation & Employer Linking**
  - [x] Created `backend/src/services/recordConfirmation.service.ts`.
  - [x] Atomically creates employment agreements, daily attendance, and payment records in a single coordinated workflow.
  - [x] Supports linking attendance and payments to an existing employer agreement (`selectedEmploymentId`) or creating a new agreement document first and linking subsequent attendance and payments to its generated `employmentId`.

- [x] **5. Authenticated Records APIs & RESTful CRUD**
  - [x] Created `backend/src/controllers/records.controller.ts` and `backend/src/routes/records.routes.ts`.
  - [x] Mounted at `/api/records` in `backend/src/index.ts`, protected by `requireAuth` middleware.
  - [x] Endpoints implemented:
    - `POST /api/records/confirm` (atomic batch confirmation)
    - `GET /api/records/summary` (aggregated statistics)
    - `GET/POST/PUT/DELETE /api/records/employments`
    - `GET/POST/PUT/DELETE /api/records/attendance`
    - `GET/POST/PUT/DELETE /api/records/payments`
  - [x] Strict UID ownership enforcement ensuring cross-worker isolation (returns 404 on cross-worker attempts).

- [x] **6. Frontend Records Management & Voice Confirmation UI**
  - [x] Created `frontend/src/services/records.service.ts` and `frontend/src/types/records.types.ts`.
  - [x] Updated `frontend/src/pages/VoiceLoggingView.tsx` with employer agreement selector (link existing or create new), promised vs. received wage toggle, idempotency key generation, and explicit "Confirm & Save Records" button with success banner and direct navigation to Records.
  - [x] Created `frontend/src/pages/RecordsView.tsx` (`#/records`) with tabbed browsing for Attendance History, Payment Records, and Employment Agreements, search/filter controls, edit modals, and delete confirmations.
  - [x] Updated `frontend/src/pages/DashboardView.tsx` (`#/dashboard`) with live Firestore metrics cards (Active Jobs, Attendance Days, Wages Received, Wages Pending) and recent activity streams.
  - [x] Added "Records" link to navigation bar in `frontend/src/components/layout/Navbar.tsx`.

- [x] **7. Live Automated Verification Suite**
  - [x] Created and executed `scratch/verify-phase3-3.js` verifying 9 live test scenarios:
    - Test 1: Authentication enforcement (401 Unauthorized without token).
    - Test 2: Input validation rejection of zero regular hours, zero agreed wage rate, invalid dates, and empty batch.
    - Test 3: Atomic batch confirmation with new agreement + attendance + payment, verifying integer paise, `voice_logged` status, and subcollection links.
    - Test 4: Idempotent replay recognizing duplicate key and returning cached result without creating extra documents.
    - Test 5: Ingestion linked to existing `selectedEmploymentId`.
    - Test 6: Promised wage payment handling (`amountPaidPaise = 0`, `paymentStatus = 'pending'`, `amountDuePaise = 140000`).
    - Test 7: Summary endpoint aggregation (`GET /api/records/summary`) with accurate active jobs, hours, and separated received vs. pending wages.
    - Test 8: CRUD update and delete operations on attendance records.
    - Test 9: Cross-worker isolation asserting Worker B cannot read, update, or delete Worker A's records (404), and receives isolated summary data.
    - Full teardown and cleanup of test documents and auth users.

- [x] **8. Full Workspace Build Verification**
  - [x] Backend TypeScript build (`tsc`): 0 errors.
  - [x] Frontend Vite build (`tsc -b && vite build`): 0 errors.
  - [x] Workspace orchestration build (`npm run build`): 0 errors.

---

## 🎯 Phase 4.1 – Multimodal Evidence Upload & Gemini AI Extraction (Detailed)

- [x] **1. Strongly Typed Evidence Contracts**
  - [x] Created `backend/src/types/evidence.types.ts` defining `EvidenceDocumentType`, `DocumentLegibility`, `ConfidenceLevel`, `ExtractedDocumentData`, `EvidenceFileMetadata`, and `EvidenceAnalysisResponse`.
  - [x] Defined structured nested models for `ExtractedDocumentDates`, `ExtractedDocumentHours`, `ExtractedDocumentWages`, and `ExtractedDocumentPayment`.

- [x] **2. Cryptographic SHA-256 Fingerprint & Magic Bytes Validation**
  - [x] Created `backend/src/utils/fileValidation.utils.ts`.
  - [x] Implemented `detectMagicMimeType` validating first 4–12 magic bytes for JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), WebP (`RIFF...WEBP`), and PDF (`%PDF-`).
  - [x] Prevented file extension spoofing; rejected corrupted or unsupported formats with HTTP 400.
  - [x] Computed cryptographic SHA-256 hash using Node `crypto.createHash('sha256')`.
  - [x] Enforced strict 10 MB file size limit.

- [x] **3. Multimodal Extraction Service & Gemini API Integration**
  - [x] Created `backend/src/services/evidenceExtraction.service.ts` using `@google/genai` `inlineData` buffers.
  - [x] Prompt Injection Defense: Explicitly instructed model that all document text and images are passive, untrusted visual data.
  - [x] Zero-Fabrication Directives: Prohibited inventing employer names, wages, or dates from illegible segments.
  - [x] Normalized all extracted monetary values to integer paise using `safeRupeesToPaise`.
  - [x] Produced multilingual clarification prompts in English, Hindi, and Marathi (`en`, `hi`, `mr`).

- [x] **4. Authenticated Controller & API Routing**
  - [x] Created `backend/src/controllers/evidence.controller.ts` and `backend/src/routes/evidence.routes.ts`.
  - [x] Mounted `POST /api/evidence/extract` under `/api/evidence` in `backend/src/index.ts`.
  - [x] Enforced verified Firebase ID token authentication via `requireAuth`.
  - [x] Enforced explicit worker consent requirement (`userConsent: true`).
  - [x] Disclosed in-memory retention policy: *"In-memory processing only. Original file discarded immediately; zero persistent storage."*

- [x] **5. Frontend Multimodal Evidence Upload & Preview UI**
  - [x] Created `frontend/src/types/evidence.types.ts` and `frontend/src/services/evidence.service.ts`.
  - [x] Created `frontend/src/pages/EvidenceView.tsx` (`#/evidence`) with:
    - Drag-and-drop file upload zone supporting JPEG, PNG, WebP, and PDF.
    - Camera capture button with `capture="environment"`.
    - Live thumbnail / PDF preview.
    - Mandatory worker consent checkbox.
    - Privacy guarantee badge detailing in-memory processing and zero cloud storage retention.
    - Copyable SHA-256 cryptographic fingerprint badge.
    - Document type and legibility indicators.
    - Tabbed multilingual clarification questions (EN, HI, MR).
    - Fully editable extraction fields for employer, dates, hours, and wages.
  - [x] Added "Evidence" navigation link to `frontend/src/components/layout/Navbar.tsx`.
  - [x] Added "Upload Evidence" action button to `frontend/src/pages/DashboardView.tsx`.
  - [x] Mounted route `#/evidence` in `frontend/src/App.tsx`.

- [x] **6. Live Automated Verification Suite**
  - [x] Created and executed `scratch/verify-phase4-1.js` verifying 11 live test scenarios:
    - Test 1: Authentication enforcement (401 Unauthorized without token).
    - Test 2: Worker consent requirement (400 Bad Request on `userConsent: false`).
    - Test 3: Magic bytes file format validation (400 on fake/corrupt extensions).
    - Test 4: File size limit enforcement (400 on files > 10MB).
    - Test 5: SHA-256 fingerprint verification and retention policy disclosure.
    - Test 6: Live Gemini Multimodal extraction of formal wage slip (`wageslip.png`) - extracted Sharma Constructions, ₹17,600 net pay, 26 days, 12 OT hrs.
    - Test 7: Live Gemini Multimodal extraction of handwritten work diary (`diary.png`) - extracted Rajesh Contractor, Suresh Yadav, 32 reg hrs, 5 OT hrs, ₹500 rate.
    - Test 8: Live Gemini Multimodal extraction of PDF payment voucher (`contractor.pdf`) - parsed vector text, extracted ₹4,500 with UTR HDFC987654321.
    - Test 9: Zero-hallucination verification on blurry document (`blurry.png`) - classified as `illegible` with zero fabricated wages.
    - Test 10: Unrelated image classification (`unrelated.png`) - classified as `isEmploymentRelated: false` and `documentType: 'unrelated'`.
    - Test 11: Multilingual clarification prompts validation in English, Hindi, and Marathi.
    - Verified 11 passed, 0 failed. Full teardown and test user cleanup.

- [x] **7. Full Workspace Build Verification**
  - [x] Backend TypeScript build (`tsc`): 0 errors.
  - [x] Frontend Vite build (`tsc -b && vite build`): 0 errors.
  - [x] Root workspace build (`npm run build`): 0 errors.

---

## 🎯 Phase 4.2 – Evidence Confirmation, Persistence & Employment Linking (Detailed)

- [x] **1. Firestore Evidence Schema & Repository Extensions**
  - [x] Updated `VerificationStatus` to include `'worker_confirmed'` in `backend/src/types/schema.types.ts`.
  - [x] Expanded `EvidenceMetadata` with `sha256Hash`, `workerConfirmedData`, `aiExtractedData`, `hasWorkerEdits`, `workerNotes`, `retentionPolicy`, `documentLegibility`, `confidence`, `confirmedAt`, and `isEmploymentRelated`.
  - [x] Added `evidenceIds?: string[]` to `EmploymentRecord`, `AttendanceRecord`, and `PaymentRecord`.
  - [x] Extended `EvidenceRepository` with:
    - `findByHash(workerUid, sha256Hash)` for duplicate detection by cryptographic file hash.
    - `listFiltered(workerUid, options)` for type-based filtering, text search across notes and employer names, and cursor pagination.
  - [x] Updated `firestore.indexes.json` with composite index for collection group `evidence` (`evidenceType ASC, createdAt DESC`).

- [x] **2. Evidence Confirmation Service & Authorization Engine**
  - [x] Created `backend/src/services/evidenceConfirmation.service.ts`:
    - `confirmAndPersistEvidence`: Validates worker UID, validates SHA-256 hash, performs duplicate detection via `findByHash` (returns `isDuplicate: true`), validates ownership of linked `employmentId`, `attendanceIds`, and `paymentIds`, and sets `verificationStatus: 'worker_confirmed'`.
    - Implemented bidirectional linking: appends `evidenceId` into `employment.evidenceIds`, `attendance.evidenceIds`, and `payment.evidenceIds`.
    - `listEvidence`: Retrieves worker's saved evidence with optional document type filter and search query.
    - `getEvidenceById`: Single record retrieval with worker subcollection boundary protection.
    - `updateEvidence`: Worker notes editing and linked record association updates.
    - `deleteEvidence`: Hard-deletes evidence record from `workers/{uid}/evidence/{id}` and automatically unlinks `evidenceId` from associated employment, attendance, and payment records.

- [x] **3. Authenticated Controller & API Routing**
  - [x] Updated `backend/src/controllers/evidence.controller.ts` with:
    - `confirmEvidence` (`POST /api/evidence/confirm` -> HTTP 201 on new, HTTP 200 on duplicate).
    - `listEvidence` (`GET /api/evidence`).
    - `getEvidence` (`GET /api/evidence/:id`).
    - `updateEvidence` (`PUT /api/evidence/:id`).
    - `deleteEvidence` (`DELETE /api/evidence/:id`).
  - [x] Registered routes in `backend/src/routes/evidence.routes.ts` all protected by `requireAuth`.
  - [x] Integrated `totalEvidenceRecords` and `recentEvidence` into `GET /api/records/summary` via `recordConfirmation.service.ts`.

- [x] **4. Frontend Evidence Vault & Tabbed UI**
  - [x] Updated `frontend/src/pages/EvidenceView.tsx`:
    - Two clean tabs: **"Upload & Extract"** and **"Evidence Vault"**.
    - In "Upload & Extract":
      - Dropdown selector to link evidence to existing active employment records (loaded via `recordsService.getEmployments()`).
      - Worker notes textarea for optional context.
      - Confirmation button that persists extracted metadata, hash, and confirmed fields.
      - Duplicate prevention banner displaying existing evidence date and ID if file was previously confirmed.
      - Physical document retention disclosure: *"Notice: Original document files are processed in-memory and NOT retained in cloud storage. Always retain your original physical slips or screenshot backups."*
    - In "Evidence Vault":
      - Document type category filter pills (All, Wage Slip, Work Diary, Attendance Sheet, Payment Receipt, WhatsApp Chat, Other).
      - Live search bar filtering by employer name, worker notes, and document type.
      - Modern evidence cards with document type badge, legibility tag, employer name, confirmed dates, SHA-256 fingerprint, and linked record badges.
      - Detail modal with complete audit trail, worker-confirmed data, OCR snippet, limitations, and direct link badges.
      - Safe delete modal with confirmation prompt and automatic reference cleanup.
  - [x] Updated `frontend/src/pages/DashboardView.tsx`:
    - Added 5th metric card for "Evidence Vault" displaying live confirmed evidence count.
    - Updated statutory record card to display verified evidence count.
    - Updated Module 2 card to "Phase 4.2 Active" with "Open Evidence Vault" action button.

- [x] **5. Live Automated Verification Suite**
  - [x] Created and executed `scratch/verify-phase4-2.js` verifying 11 live test scenarios:
    - Test 1: Authentication enforcement (HTTP 401 on unauthenticated requests to all 5 vault endpoints).
    - Test 2: Baseline employment agreement, attendance, and payment record creation.
    - Test 3: Live Gemini Multimodal extraction of WhatsApp chat screenshot (`whatsapp.png`) - verified `whatsapp_chat` type, Sharma Contractor employer extraction, and SHA-256 hash match.
    - Test 4: Evidence confirmation and bidirectional linking (`emp.evidenceIds`, `att.evidenceIds`, `pay.evidenceIds`).
    - Test 5: Duplicate prevention check (HTTP 200 with `isDuplicate: true` when sending identical SHA-256 hash).
    - Test 6: Ownership enforcement on linked records (HTTP 400 when attempting to link non-existent or cross-worker IDs).
    - Test 7: Evidence Vault list, filtering by `documentType=whatsapp_chat`, and search by employer name.
    - Test 8: Evidence detail retrieval and metadata update (`PUT /api/evidence/:id`).
    - Test 9: Cross-worker isolation (Worker B receives HTTP 404 for Worker A's evidence IDs).
    - Test 10: Dashboard records summary integration (`totalEvidenceRecords` and `recentEvidence`).
    - Test 11: Evidence deletion and bidirectional unlinking from employment, attendance, and payment records.
    - Verified 11 passed, 0 failed. Full teardown and test user cleanup.

- [x] **6. Full Workspace Build Verification**
  - [x] Backend TypeScript build (`tsc`): 0 errors.
  - [x] Frontend Vite build (`tsc -b && vite build`): 0 errors.
  - [x] Root workspace build (`npm run build`): 0 errors.

---

## ⏩ Next Phase Preview: Phase 4.3 – Wage Discrepancy Detection & Statutory Wage Audit Engine
*(Do not begin until authorized)*
- Automated reconciliation between recorded attendance, agreed daily/piece rates, and actual disbursements.
- Statutory minimum wage benchmark comparison by state and occupation category.
- Generation of itemized wage shortfall alerts and persistence in `workers/{uid}/wageDiscrepancies`.


---

## 🎯 Stages 5–8, Phases 9.1–9.4.1 & Final Pre-Deployment Stabilization Summary

- [x] **Stage 5 (Wage Protection)**: Deterministic integer paise engine (daily, hourly, monthly, piece-rate, overtime-only, deductions, promised vs received separation), discrepancy detection without double-counting promised payments, zero-data insufficient-data guards, and multilingual Gemini explanations.
- [x] **Stage 6 (Labour Rights RAG)**: Verified Indian labour law knowledge base (aligned with Nov 21, 2025 Labour Code commencement, OSH Code Sec 55 & 59–62, LSA Act Sec 12(f)/(h) & 13, SAMADHAN Central vs State sphere), live `gemini-embedding-001` semantic retrieval with explicit retrieval mode disclosure, clickable citations, and multi-turn conversation persistence.
- [x] **Stage 7 (Grievance Assistance & Unicode PDFs)**: Worker-reviewed grievance drafting in EN/HI/MR, insufficient-data guard preventing fabricated claims, bundled SIL OFL Noto Sans Devanagari fonts, and clearly watermarked Fictional Demo PDFs.
- [x] **Stages 8 & 9.3–9.4.1 (Light SaaS UI, Onboarding & Interactive Demo)**: Responsive sidebar (`AppShell`), clean public navbar across 390px/768px/1366px/1920px, Voice Logging single employer linking + EN/HI/MR transliteration matching + atomic idempotency + unchecked consent defaults, 7-step EN/HI/MR onboarding guide (`OnboardingGuideModal`), and isolated 7-step fictional evaluator demo (`Ramesh Kumar / Sunrise Construction` — ₹5,400 expected, ₹3,000 received, ₹1,000 promised, ₹2,400 shortfall, 55.56% realization).
- [x] **Phase 9.4 (Security & Privacy Hardening)**: Locked down `firestore.rules` (all client writes denied), rate limiting, multi-origin CORS allowlist, scoped 15MB upload limits, safe error handling, zero tracked secrets in Git, and verified honest disclosures across Profile, Evidence Vault, Wage Protection, Assistant, and Grievance pages.
