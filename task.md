# ShramShield AI – Development Task & Phase Tracker
> **Project:** AI-powered wage protection platform for informal and migrant workers  
> **Event:** Google Gemini 4 Sprints  
> **Current Status:** Phase 2.1 Completed  

---

## 📊 Phase-Wise Progress Overview

| Phase | Description | Status |
| :--- | :--- | :--- |
| **Phase 1.1** | Project Initialization & Environment Setup | ✅ **COMPLETED** |
| **Phase 1.2** | Gemini API & Firebase Connectivity | ✅ **COMPLETED** |
| **Phase 2.1** | Firebase Authentication & Worker Profile | ✅ **COMPLETED** |
| **Phase 2.2** | Multilingual Voice-First Employment Logging | ⏳ Pending |
| **Phase 2.3** | Multimodal Evidence Extraction (Gemini Vision) | ⏳ Pending |
| **Phase 2.4** | Wage Discrepancy Detection & Wage Audit Engine | ⏳ Pending |
| **Phase 3.1** | Source-Backed Labour Rights Guidance (Gemini File Search) | ⏳ Pending |
| **Phase 3.2** | Formal Grievance Report Generator & Export | ⏳ Pending |
| **Phase 4.1** | Google Cloud Run Containerization & Deployment | ⏳ Pending |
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

## ⏩ Next Phase Preview: Phase 2.2 – Multilingual Voice-First Employment Logging
*(Do not begin until authorized)*
- Web Audio API / MediaRecorder capture for spoken worker logs in Hindi, Bengali, Telugu, Marathi, and regional dialects.
- Speech-to-text and audio reasoning via Gemini Multimodal.
- Structured parameter extraction (worker name, daily hours, promised rate, contractor name, job site).
- Firestore schema ingestion into `work_logs` collection.
