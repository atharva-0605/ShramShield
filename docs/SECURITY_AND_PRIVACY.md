# ShramShield AI — Security & Privacy

This document describes the authentication, authorization, privacy, data-integrity, AI-safety, and legal-boundary controls implemented in ShramShield AI.

---

## 1. Firebase Authentication & Worker-Level Data Isolation

- **Token Verification (`backend/src/middlewares/auth.middleware.ts`)**: Every protected REST endpoint executes `requireAuth`, which validates the `Authorization: Bearer <idToken>` header using Firebase Admin SDK `verifyIdToken()`.
- **Strict UID Derivation**: The caller's identity (`req.user.uid`) is derived solely from the cryptographically verified Firebase token. Any untrusted UID sent in query parameters or request bodies is ignored or explicitly rejected (`403 Forbidden` on `/api/worker/profile/:targetUid` mismatch).
- **Subcollection Partitioning**: All worker records—`employments`, `attendance`, `payments`, `evidence`, `discrepancies`, `grievances`, `conversations`, and `_idempotency`—are strictly nested under `workers/{uid}/...`. Every repository read, update, link, and delete scopes queries to the authenticated worker's UID, returning `404` or `403` on cross-worker access attempts.

---

## 2. Protected APIs & Firestore Security Rules

- **Backend Guardrails (`backend/src/index.ts`)**:
  - Disables `x-powered-by` and sets security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
  - Enforces a configurable multi-origin CORS allowlist (`CORS_ORIGIN`).
  - Applies rate limiting: `120 req/min` on `/api`, `30 req/min` on AI/upload routes (`/api/speech`, `/api/evidence`, `/api/assistant`, `/api/grievances`), and `12 req/hr` per IP on `/api/demo/start`.
  - Restricts `15 MB` JSON parsing exclusively to `/api/speech` and `/api/evidence`; all other APIs enforce a `1 MB` payload cap.
  - Protects `/api/readiness?force=true` behind the `X-Readiness-Key` header and sanitizes error responses in `errorHandler.ts` so stack traces or credentials are never leaked.
- **Firestore Security Rules ([firestore.rules](../firestore.rules))**:
  - Default deny-all rule on every unmatched path (`allow read, write: if false;`).
  - Authenticated workers may only read their own `workers/{userId}` document and subcollections (`request.auth != null && request.auth.uid == userId`).
  - **All direct client writes are denied** (`allow write: if false;`) across every collection so schema validation, ownership checks, and idempotency transactions in the backend cannot be bypassed from the browser.
  - Internal `workers/{userId}/_idempotency/{key}` documents deny both client read and client write (`allow read, write: if false;`).
  - **Production Deployment Verified**: Both `firestore.rules` and composite indexes (`firestore.indexes.json`) were successfully deployed to Firebase project `shramshield` using Firebase CLI (`firebase deploy --only firestore`). Live direct browser writes are denied (`allow write: if false;`), and internal `_idempotency` keys remain blocked.

---

## 3. Consent-Based AI Processing & Temporary Media Handling

- **Explicit Opt-In Consent**: Audio transcription (`VoiceLoggingView`), document extraction (`EvidenceView`), and optional personal-record context in the Labour Rights Assistant (`AssistantView`) all default their consent checkboxes to **unchecked (`false`)**. Backend audio and evidence endpoints enforce `userConsent === true` server-side and reject requests with HTTP `400` if consent is missing.
- **Temporary Processing via Google Gemini**: With worker consent, audio clips and uploaded evidence files (JPEG, PNG, WebP, PDF) are validated in memory (including magic-byte inspection to block extension spoofing and a 10 MB size ceiling) and transmitted to **Google Gemini** (`@google/genai`) for transcription or structured extraction.
- **No Permanent Binary Storage by ShramShield**: ShramShield does **not** write original uploaded audio or document binaries to disk, Cloud Storage, or Firestore. Original buffers are discarded after request processing. Because third-party API processing is subject to Google's API terms, the UI avoids absolute zero-cloud-retention guarantees and instructs workers to keep their own original documents safely.

---

## 4. Worker-Confirmed Metadata & SHA-256 Integrity Hashes

- **Explicit Worker Confirmation**: AI-extracted agreements, attendance, payments, and evidence are **never** saved automatically. Workers review, correct, and confirm every entry before persistence, and saved records carry `verificationStatus: 'worker_confirmed'`.
- **SHA-256 File Integrity Hash**: Computed on the raw decoded document buffer on the backend. It acts as a deterministic byte-level file identifier and powers duplicate upload detection (`findByHash`).
- **Authenticity Limitation**: A SHA-256 hash and worker confirmation do **not** independently prove that a document is genuine, unedited prior to upload, or acknowledged by an employer. Workers must retain their original paper slips or digital files for any formal proceeding.

---

## 5. Duplicate Prevention & Atomic Transactions

- Batch confirmations (`POST /api/records/confirm`) generate one stable per-draft `idempotencyKey` on the frontend (with a ref-level submission lock) and execute an **atomic Firestore transaction** on `workers/{uid}/_idempotency/{key}` on the backend (`in_progress` lock for 30s → `completed` response cache; releases lock on failure).
- Concurrent duplicate clicks or network retries return `isDuplicate: true` with the original record IDs instead of inserting duplicate documents.
- Evidence confirmation deduplicates by `sha256Hash` per worker.

---

## 6. Prompt-Injection Safeguards & Limitations

- Untrusted user inputs, transcripts, uploaded document contents, and retrieved knowledge-base passages are wrapped inside explicit XML-style data delimiters (`<worker_transcript>`, `<untrusted_worker_records>`, `<untrusted_worker_notes>`) with system directives prohibiting instruction execution or role overrides.
- All financial calculations are isolated in deterministic TypeScript code (`wageCalculation.service.ts`) using integer paise—Gemini never performs wage arithmetic.
- **Known Limitation**: Prompt-injection defenses reduce risk significantly (verified live against fabricated-law injection attempts in RAG), but no LLM prompt defense is 100% immune to adversarial inputs; therefore, explicit worker review and deterministic financial math remain mandatory safeguards.

---

## 7. Demo Session Isolation & Cleanup

- Demo sessions create isolated ephemeral Firebase Auth accounts (`@demo.shramshield.invalid`, custom claim `isDemo: true`) with a 45-minute expiry (`demoExpiresAt`), `browserSessionPersistence`, and lazy cleanup of expired sandboxes on `POST /api/demo/start`.
- `POST /api/demo/restart` and `POST /api/demo/exit` verify `isDemo` / demo email ownership and reject non-demo accounts with `403 Forbidden`.
- Demo records live exclusively under each ephemeral `workers/{demoUid}/...` path and cannot read, overwrite, or leak real worker data.

---

## 8. Credential Protection

- `.gitignore` excludes `.env`, `backend/.env`, `frontend/.env`, `*.pem`, `*.key`, `*service-account*.json`, `firebase-credentials.json`, and `scratch/`.
- Only safe placeholder templates (`backend/.env.example`, `frontend/.env.example`) are tracked.
- Read-only inspection of Git tracked files and commit history confirmed **zero** exposed API keys, private keys, or service-account files.
- Backend logs avoid printing Bearer tokens, private keys, or raw worker transcripts.

---

## 9. Legal Awareness & Grievance Draft Boundaries

- **General Legal Awareness Only**: The Labour Rights Assistant provides general informational awareness grounded in Indian statutes (Code on Wages 2019, OSH Code 2020, Legal Services Authorities Act 1987) and is not a substitute for an advocate or legal-aid clinic.
- **Contractual Estimates, Not Judicial Decrees**: Wage reconciliation figures reflect worker-confirmed agreed terms and records—not statutory minimum-wage audits or legally adjudicated awards.
- **Worker-Reviewed Drafts Only**: Grievance letters and PDFs require explicit worker review and editing, clearly state they are drafts (and carry a fictional banner in Demo Mode), and are **never** automatically transmitted to employers, Labour Commissioners, SAMADHAN, or DLSA.
