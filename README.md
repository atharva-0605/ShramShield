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

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API service introduction and status |
| `GET` | `/api/health` | Service health status, version, and uptime |
| `GET` | `/api/readiness` | Safe service readiness check for Gemini API, Firestore, and Cloud Storage |

---

## 🔐 Firebase Setup Guide (When Configuring Firebase)

1. **Create Firebase Project:** Go to the [Firebase Console](https://console.firebase.google.com/) and create a project named `shramshield-ai`.
2. **Enable Firestore & Cloud Storage:**
   - In Firestore Database, click **Create database** (start in test mode or with security rules).
   - In Storage, click **Get started** to provision the cloud storage bucket.
3. **Generate Backend Service Account:**
   - In Project Settings > **Service accounts**, click **Generate new private key**.
   - Open the downloaded JSON and copy the values into `backend/.env`:
     ```env
     FIREBASE_PROJECT_ID="your-project-id"
     FIREBASE_CLIENT_EMAIL="firebase-adminsdk-...@your-project-id.iam.gserviceaccount.com"
     FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
     FIREBASE_STORAGE_BUCKET="your-project-id.appspot.com"
     ```
4. **Configure Frontend Client SDK:**
   - In Project Settings > **General** > **Your apps**, create a Web app (`</>`).
   - Copy the configuration object values into `frontend/.env`:
     ```env
     VITE_FIREBASE_API_KEY="AIzaSy..."
     VITE_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
     VITE_FIREBASE_PROJECT_ID="your-project-id"
     VITE_FIREBASE_STORAGE_BUCKET="your-project-id.appspot.com"
     VITE_FIREBASE_MESSAGING_SENDER_ID="..."
     VITE_FIREBASE_APP_ID="1:...:web:..."
     ```
5. **Verify:** Visit `http://localhost:5000/api/readiness` or the frontend dashboard to see all badges turn green!

---

## 📜 Development Roadmap

Track live phase-by-phase implementation progress in [task.md](file:///c:/Users/DELL/Desktop/ShramShield/task.md).

- [x] **Phase 1.1**: Project Initialization & Environment Setup
- [x] **Phase 1.2**: Gemini API & Firebase Connectivity *(Current)*
- [ ] **Phase 2.1**: Multilingual Voice-First Employment Log Module
- [ ] **Phase 2.2**: Multimodal Evidence Extraction with Gemini Vision
- [ ] **Phase 2.3**: Wage Discrepancy Detection Engine
- [ ] **Phase 3.1**: Source-Backed Labour Rights Guidance (Gemini File Search)
- [ ] **Phase 3.2**: Automated Grievance Report Generator & Legal Export
- [ ] **Phase 4.1**: Cloud Run Deployment & End-to-End Evaluation

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
