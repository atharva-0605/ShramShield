# ShramShield AI — Technical Documentation

This document summarizes the implemented frontend, backend, AI models, data collections, REST API endpoints, deterministic wage engine, RAG pipeline, PDF generator, and interactive demo sandbox in the feature-frozen ShramShield AI repository.

---

## 1. Frontend & Backend Technologies

### Frontend (`frontend/`)
- **Framework & Language**: React `19.3.1`, TypeScript `~7.0.2`
- **Build & Styling**: Vite `8.4.3`, Tailwind CSS `4.3.5` (`@tailwindcss/vite`), Lucide React `1.94.0`
- **Client SDKs**: Firebase JS SDK `13.5.1` (`firebase/auth`, `firebase/firestore`)
- **Linting**: `oxlint` `1.97.0`
- **Routing & State**: Hash-based navigation in `frontend/src/App.tsx` with `AuthContext` managing standard worker sessions, profile state, and isolated demo sessions.

### Backend (`backend/`)
- **Runtime & Framework**: Node.js v24.12.0+ (`node:24-alpine` on Google Cloud Run, verified locally on v24.13.0), Express `4.21.2`, TypeScript `5.7.3`, `tsx` `4.19.2`
- **AI SDK**: Official Google GenAI SDK (`@google/genai` `3.12.0`)
- **Firebase Admin SDK**: `firebase-admin` `14.7.0` (modular sub-exports: `firebase-admin/app`, `firebase-admin/auth`, `firebase-admin/firestore`)
- **PDF Generation**: `pdfkit` `0.21.0` with bundled SIL OFL **Noto Sans Devanagari** fonts (`backend/assets/fonts/NotoSansDevanagari-Regular.ttf`, `NotoSansDevanagari-Bold.ttf`, `OFL.txt`)
- **Middleware**: Multi-origin CORS allowlist (`cors`), in-memory rate limiting (`rateLimit.middleware.ts`), Firebase ID token verification (`auth.middleware.ts`), scoped JSON body limits (`15 MB` strictly for `/api/speech` and `/api/evidence`; `1 MB` for all other APIs), and sanitized error handling (`errorHandler.ts`).

---

## 2. Implemented Application Modules

| Module | Frontend Page | Backend Services / Controllers | Primary Functionality |
| :--- | :--- | :--- | :--- |
| **Public Landing & Auth** | `LandingView`, `LoginView`, `RegisterView`, `ForgotPasswordView` | Firebase Auth, `workerProfile.controller.ts` | Public overview, account registration/login/reset, Demo launch |
| **Worker Profile** | `ProfileView` | `workerProfile.service.ts` | Worker name, preferred language (`en`/`hi`/`mr`), state, district, occupation, optional contacts |
| **Dashboard** | `DashboardView` | `recordConfirmation.service.ts` (`getSummary`) | Real Firestore-backed KPIs, wage/hours summaries, recent records, quick actions |
| **Voice & Text Logging** | `VoiceLoggingView`, `useAudioRecorder` | `speech.service.ts`, `extraction.service.ts`, `recordConfirmation.service.ts` | Mic recording, audio upload, manual text, Gemini extraction, employer linking, worker confirmation |
| **Employment Records** | `RecordsView` | `records.controller.ts`, `firestore.repository.ts` | Tabbed CRUD for employment agreements, daily attendance, and received/promised payments |
| **Evidence Vault** | `EvidenceView` | `evidenceExtraction.service.ts`, `evidence.controller.ts` | In-memory multimodal OCR, SHA-256 integrity hash, duplicate check, bidirectional linking, vault CRUD |
| **Wage Protection** | `WageProtectionView` | `wageCalculation.service.ts`, `discrepancy.service.ts` | Deterministic integer-paise calculation, discrepancy detection/resolution, multilingual AI advisories |
| **Labour Rights Assistant** | `AssistantView` | `rag.service.ts`, `assistant.controller.ts`, `labourLawsKnowledgeBase.ts` | Semantic RAG Q&A with official citations, optional worker context, multi-turn history |
| **Grievance Assistance** | `GrievanceView` | `grievance.service.ts`, `grievancePdf.service.ts`, `grievance.controller.ts` | Grounded EN/HI/MR grievance drafting, edit/save/history, Unicode PDF downloads |
| **Interactive Demo** | `DemoWalkthrough`, `AuthContext` | `demo.service.ts`, `demo.controller.ts`, `demo.routes.ts` | Isolated ephemeral 7-step evaluator sandbox with restart and cleanup |
| **System Status** | `DiagnosticsView` | `health.controller.ts`, `readiness.controller.ts` | Live backend health and Gemini/Auth/Firestore readiness probes |

---

## 3. Google Gemini Model Configuration & Usage

Configured centrally in `backend/src/config/index.ts` and `backend/src/services/gemini.service.ts`:

| Purpose | Environment Variable | Default Model | Notes |
| :--- | :--- | :--- | :--- |
| **Primary Generation, Audio & Multimodal Vision** | `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Used for speech transcription, structured JSON extraction, image/PDF evidence OCR, discrepancy advisories, RAG answers, and grievance drafts |
| **Transient Error Fallback** | `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash` | Automatically invoked by `generateContentWithRetry()` after bounded exponential-backoff retries (3 attempts) on transient `503`/`429`/timeout errors |
| **Semantic Embeddings (RAG)** | `GEMINI_EMBEDDING_MODEL` | `gemini-embedding-001` | Generates embeddings for the curated Indian labour law knowledge base and user queries |

All calls enforce a configurable request timeout (`GEMINI_TIMEOUT_MS`, default `20000` ms) and never substitute silent mock responses on failure.

---

## 4. Structured Extraction & Worker-Confirmation Workflow

1. **Input Acquisition**: Workers record via HTML5 `MediaRecorder`, upload audio (≤ 10 MB), or enter manual text in English, Hindi, Marathi, or mixed colloquial speech. Audio endpoints require explicit `userConsent: true` (unchecked by default in the UI).
2. **Gemini Extraction (`POST /api/speech/extract`)**: Wraps input inside `<worker_transcript>` delimiters as untrusted data, classifies intent (`employment_agreement`, `daily_attendance`, `wage_payment`, `multiple_records`, `unclear`), resolves relative IST dates (`Asia/Kolkata`), converts rupees to integer paise, extracts complete agreement terms (`standardHoursPerDay`, `overtimeRatePaise`, `pieceRateUnit`, `workplaceDistrict`, `workplaceState`, `startDate`, `endDate`), and produces multilingual clarification prompts for missing/ambiguous fields.
3. **Employer Linking & Review**: Frontend `findMatchingEmployments()` (`frontend/src/utils/formatters.ts`) performs Devanagari-to-Latin transliteration and Dice bigram similarity matching against existing saved agreements and offers a one-click suggestion to link and populate missing workplace/contractor fields upon worker confirmation.
4. **Atomic Confirmation (`POST /api/records/confirm`)**:
   - No AI-extracted record is ever persisted automatically.
   - Uses a stable per-draft `idempotencyKey` checked inside an **atomic Firestore transaction** under `workers/{uid}/_idempotency/{key}` (`in_progress` lock → `completed` response cache) to block duplicates from double-clicks, concurrent requests, or network retries.
   - Keeps `inputSource` (`voice_recording` | `audio_upload` | `manual_text`) strictly separate from `verificationStatus: 'worker_confirmed'`.
   - Enforces separation between actual received payments and promised/pending payments (`isPromisedPayment: true`, `amountPaidPaise: 0`, `paymentMode: 'unpaid'`, `paymentStatus: 'pending'`).

---

## 5. Firebase Authentication & Firestore Collections

All user data is partitioned strictly beneath `workers/{uid}`:

| Firestore Path | Contents |
| :--- | :--- |
| `workers/{uid}` | Worker profile (`fullName`, `email`, `preferredLanguage`, `state`, `district`, `occupation`, optional phone/emergency/experience, plus `isDemo`/`demoExpiresAt` on demo accounts) |
| `workers/{uid}/employments/{id}` | Confirmed employment agreements (rates in integer paise, `wageType`, `standardHoursPerDay`, `overtimeRatePaise`, workplace/location, dates, `status`) |
| `workers/{uid}/attendance/{id}` | Daily attendance logs (`workDate`, `regularHours`, `overtimeHours`, `status` including `overtime_only`, `completedUnits`, `employmentId`) |
| `workers/{uid}/payments/{id}` | Received and promised payments (`amountDuePaise`, `amountPaidPaise`, `deductionsPaise`, `paymentMode`, `paymentStatus`, `isPromisedPayment`, `employmentId`) |
| `workers/{uid}/evidence/{id}` | Worker-confirmed evidence metadata, `sha256Hash`, OCR snippets, legibility/limitations, and linked record IDs (no binary files stored) |
| `workers/{uid}/discrepancies/{id}` | Detected wage discrepancies, source record IDs, multilingual AI explanations, and resolution status |
| `workers/{uid}/grievances/{id}` | Saved worker-reviewed grievance drafts (`subject`, `letterContent`, `claimedAmountRupees`, citations, evidence metadata references, `language`) |
| `workers/{uid}/conversations/{id}` | Labour Rights Assistant conversation metadata + `messages/{msgId}` subcollection |
| `workers/{uid}/_idempotency/{key}` | Internal backend-only transaction locks for duplicate submission prevention |

---

## 6. REST API Endpoints

All authenticated routes require `Authorization: Bearer <Firebase_ID_Token>` verified via `requireAuth` (`req.user.uid` is derived exclusively from the verified token).

| Prefix & Route | Methods | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Liveness probe, version, and uptime |
| `/api/readiness` | `GET` | Public (`X-Readiness-Key` required for `?force=true`) | Live Gemini, Firebase Auth, and Firestore roundtrip readiness (`status.overallReady: true`) |
| `/api/worker/profile` | `GET`, `POST`, `PUT` | `requireAuth` | Get or upsert authenticated worker's profile |
| `/api/worker/profile/:targetUid` | `GET`, `PUT` | `requireAuth` | Targeted profile endpoint enforcing `targetUid === req.user.uid` (`403` otherwise) |
| `/api/speech/transcribe` | `POST` | `requireAuth` + AI rate limit (15 MB limit) | Validate consent/MIME/size and transcribe audio via Gemini |
| `/api/speech/process-text` | `POST` | `requireAuth` + AI rate limit | Normalize manual text input and detect script language |
| `/api/speech/extract` | `POST` | `requireAuth` + AI rate limit | Structured JSON extraction of agreement, attendance, and payment drafts |
| `/api/records/confirm` | `POST` | `requireAuth` | Atomic multi-record confirmation with transactional idempotency |
| `/api/records/summary` | `GET` | `requireAuth` | Aggregated counts, hours, received wages, pending promises, and recent activity |
| `/api/records/employments`, `/:id` | `GET`, `POST`, `PUT`, `DELETE` | `requireAuth` | CRUD for worker-owned employment agreements |
| `/api/records/attendance`, `/:id` | `GET`, `POST`, `PUT`, `DELETE` | `requireAuth` | CRUD for worker-owned daily attendance records |
| `/api/records/payments`, `/:id` | `GET`, `POST`, `PUT`, `DELETE` | `requireAuth` | CRUD for worker-owned wage payment records |
| `/api/evidence/extract` | `POST` | `requireAuth` + AI rate limit (15 MB limit) | In-memory magic-byte validation, SHA-256 hashing, and Gemini multimodal OCR |
| `/api/evidence/confirm` | `POST` | `requireAuth` | Save confirmed evidence metadata with SHA-256 duplicate check and ownership-validated linking |
| `/api/evidence`, `/:id` | `GET`, `PUT`, `DELETE` | `requireAuth` | List/filter/search, inspect, update notes/links, and delete evidence metadata |
| `/api/wages/calculate` | `GET`, `POST` | `requireAuth` | Deterministic integer-paise wage breakdown for an employment & optional date range |
| `/api/wages/discrepancies/detect` | `POST` | `requireAuth` | Deterministic discrepancy detection + multilingual Gemini explanations |
| `/api/wages/discrepancies` | `GET` | `requireAuth` | List persisted worker wage discrepancy alerts |
| `/api/wages/discrepancies/:id/resolve` | `PATCH` | `requireAuth` | Mark a discrepancy alert resolved (does not alter payment records) |
| `/api/assistant/chat` | `POST` | `requireAuth` + AI rate limit | RAG Q&A with optional worker context, citations, and persistence |
| `/api/assistant/conversations` | `GET` | `requireAuth` | List worker's assistant conversations |
| `/api/assistant/conversations/:id/messages` | `GET` | `requireAuth` | Retrieve ordered messages for a conversation |
| `/api/grievances/generate-draft` | `POST` | `requireAuth` + AI rate limit | Generate grounded EN/HI/MR grievance draft (`400` if work/payment records insufficient) |
| `/api/grievances`, `/:id` | `GET`, `POST`, `PUT`, `DELETE` | `requireAuth` | Save, list, inspect, edit, and delete grievance drafts |
| `/api/grievances/:id/pdf` | `GET` | `requireAuth` | Stream formatted Unicode PDF (`application/pdf`), watermarked if demo session |
| `/api/demo/start` | `POST` | Public (12 req/hr per IP) | Create isolated ephemeral demo user + custom token + baseline scenario |
| `/api/demo/restart` | `POST` | `requireAuth` (demo accounts only) | Wipe and reseed isolated demo sandbox back to baseline |
| `/api/demo/exit` | `POST` | `requireAuth` (demo accounts only) | Immediately delete ephemeral demo Firebase Auth user and Firestore data |

---

## 7. Deterministic Wage Calculation Methodology

Implemented in `backend/src/services/wageCalculation.service.ts` strictly in **integer paise** (`1 INR = 100 paise`) with zero LLM arithmetic:

- **Supported Wage Types**:
  - `daily`: Full day (`present`) = `agreedRatePaise`; half day (`half_day`) = `Math.round(agreedRatePaise / 2)`; absent (`absent`) = `0`; `overtime_only` (`regularHours === 0 && overtimeHours > 0`) = `0` base pay + overtime pay.
  - `hourly`: `Math.round(regularHours * agreedRatePaise)`.
  - `monthly`: Calendar-month proration per worked day (`Math.round(agreedRatePaise / daysInMonth)`), half-day at 50%.
  - `piece_rate`: `Math.round(completedUnits * agreedRatePaise)`; if `completedUnits` is missing, base pay is `0` with an explicit insufficient-data warning rather than fabricated quantities.
- **Overtime**: Calculated strictly from worker-confirmed `overtimeHours` × agreed `overtimeRatePaise`. If overtime hours exist without an agreed overtime rate, overtime pay remains `0` and an uncompensated-overtime alert is raised instead of inventing a statutory multiplier.
- **Deductions & Net Expected**: `expectedNetWagesPaise = Math.max(0, grossWagesPaise - deductionsPaise)`.
- **Received vs. Promised Payments**: Classified via shared `classifyPaymentRecord()`. Promised/pending entries (`isPromisedPayment === true`, `paymentStatus === 'pending'`, or `paymentMode === 'unpaid'`) are tracked strictly in `pendingPaymentsPaise` and **never** counted in `actualPaymentsPaise`.
- **Outstanding Balance**: `outstandingBalancePaise = Math.max(0, expectedNetWagesPaise - actualPaymentsPaise)`.
- **Duplicate Attendance Prevention**: Deduplicates multiple logs on the same `workDate` and reports skipped duplicates transparently.

---

## 8. Discrepancy Detection, RAG Retrieval & Grievance PDF Generation

- **Discrepancy Detection (`discrepancy.service.ts`)**: Flags potential underpayment (`unpaid_wages`), uncompensated overtime (`unpaid_overtime`), pending vs. overdue promised payments (`delayed_payment`), and recorded deductions (`unlawful_deduction`). When `unpaid_wages` already captures the unpaid balance, `delayed_payment` sets `shortfallPaise: 0` so promised wages are never double-counted on top of the shortfall. Gemini generates EN/HI/MR explanations strictly from deterministic figures.
- **Labour Rights RAG (`rag.service.ts`)**: Embeds `LABOUR_LAWS_KNOWLEDGE_BASE` (Code on Wages 2019, OSH Code 2020 — aligned with November 21, 2025 commencement — Legal Services Authorities Act 1987 Sections 12(f)/(h) & 13, and SAMADHAN Central vs. State Sphere jurisdiction) using `gemini-embedding-001` in memory, runs cosine similarity + lexical hybrid scoring (`hybrid_semantic`), falls back transparently to `keyword_fallback` only if embeddings fail, and returns official clickable source URLs.
- **Grievance PDF Generation (`grievancePdf.service.ts`)**: Uses `PDFKit` with script-run splitting (`splitByScript`) to render Devanagari/Rupee (`₹`) segments with bundled SIL OFL **Noto Sans Devanagari** and Latin segments with Helvetica across Windows and Linux. Strips literal Markdown formatting, prevents subject-box overflow, and adds an explicit amber **FICTIONAL INTERACTIVE DEMO DRAFT** header when downloaded from a demo session.

---

## 9. Interactive Demo Isolation & Lifecycle

Implemented in `backend/src/services/demo.service.ts`:
- `startDemoSession()` creates a unique ephemeral Firebase Auth user (`demo_<timestamp>_<hex>@demo.shramshield.invalid`) with custom claim `{ isDemo: true }`, sets a 45-minute expiry (`demoExpiresAt`), lazily cleans up any expired demo accounts, seeds the fictional Ramesh Kumar / Sunrise Construction dataset under `workers/{demoUid}/...`, and mints a Firebase Custom Token signed in with `browserSessionPersistence`.
- `restartDemoSession(uid)` and `destroyDemoSession(uid)` verify that the target user is strictly a demo account (`isDemo === true` or `@demo.shramshield.invalid` email) before modifying or deleting data, returning `403 Forbidden` for any real worker account.
- Concurrent evaluators receive separate UIDs and completely isolated Firestore trees.

---

## 10. Production Deployment & Live Availability

- **Google Cloud Run Live Service**: [`https://shramshield-ai-6zeiwpghka-el.a.run.app`](https://shramshield-ai-6zeiwpghka-el.a.run.app)
- **Architecture & Deployment Documentation**: See [`docs/CLOUD_RUN_DEPLOYMENT.md`](./CLOUD_RUN_DEPLOYMENT.md) and [`architecture.html`](../architecture.html).
- **Environment & Infrastructure**: Single unified container built with multi-stage Docker (`node:24-alpine`), serving the compiled Vite React frontend and Express backend on Google Cloud Run (`asia-south1` Mumbai) backed by Google Secret Manager and dedicated service account `shramshield-runtime@gdp-event-fl63qi.iam.gserviceaccount.com`.
- **Billing Notice**: Hosted on temporary hackathon cloud credits expiring **December 21, 2026, at 3:51 PM IST**. Production availability beyond this cutoff is subject to account renewal.

