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
│   │   ├── controllers/      # Request handlers (e.g., health)
│   │   ├── middlewares/      # Error handling & CORS
│   │   ├── routes/           # Express API route declarations
│   │   ├── services/         # Business logic & AI clients (upcoming)
│   │   ├── types/            # Shared backend TypeScript types
│   │   ├── utils/            # Helper functions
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
│   │   ├── context/          # State management providers
│   │   ├── hooks/            # Custom React hooks
│   │   ├── pages/            # View pages
│   │   ├── services/         # API integration services
│   │   ├── types/            # Frontend TypeScript types
│   │   ├── utils/            # Client utility functions
│   │   ├── App.tsx           # Application root component
│   │   ├── main.tsx          # React DOM mounting entry
│   │   └── index.css         # Tailwind CSS styling entry
│   ├── .env.example          # Frontend environment variables template
│   ├── index.html            # HTML document template
│   ├── package.json          # Frontend dependencies & scripts
│   ├── tsconfig.json         # TypeScript configuration
│   ├── vite.config.ts        # Vite configuration with Tailwind & proxy
│   └── README.md             # Frontend setup guide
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

4. **Security Rules & Cross-Worker Isolation**:
   `firestore.rules` enforces that requests are authenticated and that `request.auth.uid == userId` for reading or writing any document in `workers/{userId}` or any of its subcollections. Unmatched accesses or unauthenticated requests are denied by default.

5. **Composite Query Indexes**:
   Pre-configured in `firestore.indexes.json` for common chronological queries (e.g., querying attendance by `date DESC`, payments by `paymentDate DESC`, employments by `status` and `createdAt DESC`).

---

## 📜 Development Roadmap

Track live phase-by-phase implementation progress in [task.md](file:///c:/Users/DELL/Desktop/ShramShield/task.md).

- [x] **Phase 1.1**: Project Initialization & Environment Setup
- [x] **Phase 1.2**: Gemini API & Firebase Connectivity
- [x] **Phase 2.1**: Firebase Authentication & Worker Profile
- [x] **Phase 2.2**: Firestore Database Schema & Secure Data Management *(Completed)*
- [ ] **Phase 2.3**: Multilingual Voice-First Employment Log Module
- [ ] **Phase 2.4**: Multimodal Evidence Extraction with Gemini Vision
- [ ] **Phase 2.5**: Wage Discrepancy Detection Engine
- [ ] **Phase 3.1**: Source-Backed Labour Rights Guidance (Gemini File Search)
- [ ] **Phase 3.2**: Automated Grievance Report Generator & Legal Export
- [ ] **Phase 4.1**: Cloud Run Deployment & End-to-End Evaluation

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
