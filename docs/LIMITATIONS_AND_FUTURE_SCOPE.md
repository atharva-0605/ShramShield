# ShramShield AI — Limitations & Future Scope

This document transparently outlines the current boundaries of the ShramShield AI prototype, unverified external/hardware flows, and practical future enhancements.

---

## 1. Current Prototype Boundaries

### Worker-Confirmed vs. Independently Verified Records
- All employment agreements, attendance logs, payments, and evidence metadata persisted in ShramShield AI are marked **`worker_confirmed`**.
- Worker confirmation records the worker's own account and review—it does **not** establish employer acknowledgement, government verification, or independent evidentiary authenticity.

### Statutory Minimum-Wage Schedule Auditing (Outside Current Scope)
- Wage Protection calculates **contractual earnings** strictly from the worker's confirmed agreed wage rate, overtime rate, attendance, and payments using deterministic integer paise math.
- Automated statutory minimum-wage compliance auditing across India's 28 states, 8 union territories, scheduled employments, skill tiers, zones, and periodic Variable Dearness Allowance (VDA) revisions is explicitly deferred until verified, machine-readable official state gazette schedules are integrated.

### Evidence Metadata Retention (No Permanent File Storage)
- ShramShield AI operates on the free Firebase Spark tier without persistent Cloud Storage.
- Original uploaded documents and audio files are processed in memory and discarded after Gemini extraction; Firestore retains only worker-confirmed structured metadata, OCR snippets, extraction limitations, and a **SHA-256 file integrity hash**.
- A SHA-256 hash verifies byte-level identity against an original file held by the worker, but does not prove document authenticity on its own. Workers must preserve their original paper slips and digital screenshots.

### Legal Awareness vs. Formal Legal Representation
- The Labour Rights Assistant provides general legal awareness grounded in a compact curated knowledge base (Code on Wages 2019, OSH Code 2020, Legal Services Authorities Act 1987, and SAMADHAN portal guidance).
- It is **not** a lawyer, does not deliver personalized legal representation, and cannot guarantee applicability to every state rule or sector exemption.
- Grievance letters and PDFs are worker-reviewed drafts only and are never submitted automatically to employers, Labour Commissioners, SAMADHAN, or DLSA.

### Piece-Rate Unit Logging via Voice Confirmation
- While the deterministic wage engine supports piece-rate calculation (`completedUnits × agreedRatePaise`), the voice batch-confirmation UI focuses primarily on hours (`regularHours`, `overtimeHours`). If `completedUnits` is absent on piece-rate attendance logs, the engine safely returns ₹0 with an insufficient-data warning rather than fabricating quantities.

---

## 2. Unverified Hardware & External Workflows

- **Physical Microphone Hardware**: Live browser microphone recording could not be tested on physical microphone hardware in this environment (live Gemini transcription was verified via WAV audio upload, and UI permission-error fallback to manual text was verified).
- **Physical Mobile Camera Capture**: Direct smartphone camera capture (`capture="environment"`) was not verified on physical mobile hardware (PNG and PDF multimodal extraction were verified via file upload and in-browser canvas sample generation).
- **Password-Reset Email Delivery**: The `#/forgot-password` interface was verified, but end-to-end delivery of Firebase password-reset emails to a live inbox was not tested.
- **Responsive Coverage Scope**: Desktop (`1366×768`) was tested across all public and authenticated demo modules; large desktop (`1920×1080`), tablet (`768×1024`), and mobile (`390×844`) verification focused on landing, login, and responsive navigation controls.

---

## 3. Pending Pre-Deployment Actions

- **Deploy Hardened Firestore Rules & Indexes**: Deploy [firestore.rules](../firestore.rules) and [firestore.indexes.json](../firestore.indexes.json) to the production Firebase project and verify live client-write denial in production.
- **Production Environment Configuration**: Configure production `CORS_ORIGIN`, `NODE_ENV=production`, `GEMINI_API_KEY`, `READINESS_ADMIN_KEY`, and Firebase service-account secrets in the target hosting environment.
- **Optional Bundle Optimization & Lint Cleanup**: Frontend production JS bundle is currently ~1.11 MB minified (~302 KB gzip) and `oxlint` reports 23 non-blocking React Compiler warnings (`0` errors); route-level code splitting and hook cleanup can be done in a future maintenance pass.

---

## 4. Realistic Future Enhancements

1. **Verified State Minimum-Wage Schedules**: Integrate periodically synced, citation-backed state and central minimum-wage + VDA tables so contractual wage reconciliation can optionally compare against applicable statutory floors.
2. **Offline-First Progressive Web App (PWA)**: Enable IndexedDB offline work-log queueing with automatic background sync when migrant workers return to mobile connectivity.
3. **Optional Worker-Controlled Encrypted Document Storage**: Offer opt-in client-encrypted storage (or Google Drive export) for workers who want secure backups of original payslips and muster rolls.
4. **Expanded Indian Regional Languages**: Extend UI, voice prompts, and Unicode PDF fonts to Bengali, Tamil, Telugu, Gujarati, Odia, and Kannada.
5. **Direct Piece-Rate Unit Entry & Employer Acknowledgement Receipts**: Add first-class piece-rate unit fields in Voice Logging and optional QR/WhatsApp acknowledgement workflows for cooperative contractors.
6. **Legal-Aid & NGO Caseworker Portal**: Allow consenting workers to share read-only case packets (reconciliation breakdown + metadata hashes + draft petition) with DLSA paralegal volunteers or labour welfare NGOs.
