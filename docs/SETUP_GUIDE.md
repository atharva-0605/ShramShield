# ShramShield AI — Local Setup Guide

Follow these steps to configure and run ShramShield AI locally with live Google Gemini and Firebase services.

---

## 1. Software Prerequisites

| Requirement | Recommended Version | Notes |
| :--- | :--- | :--- |
| **Node.js** | v24.12.0+ recommended | Required for backend Firebase Admin v14 & Google GenAI SDK; verified locally on `v24.13.0` and in production on `node:24-alpine` |
| **npm** | v10.x or newer | Bundled with Node.js |
| **Git** | v2.40+ | For cloning the repository |
| **Modern Web Browser** | Chrome, Edge, or Firefox | Required for Vite frontend and HTML5 `MediaRecorder` |

---

## 2. Install Dependencies

Clone the repository and install backend and frontend packages separately:

```bash
git clone <repository-url>
cd ShramShield

# Install backend dependencies
npm --prefix backend install

# Install frontend dependencies
npm --prefix frontend install
```

---

## 3. Google Gemini API Configuration

1. Open [Google AI Studio](https://aistudio.google.com/) and create an API key.
2. Add the key to `backend/.env` as `GEMINI_API_KEY`.
3. ShramShield AI uses the following verified defaults (all configurable via environment variables):
   - `GEMINI_MODEL=gemini-3.5-flash-lite` (primary text, audio, and multimodal model)
   - `GEMINI_FALLBACK_MODEL=gemini-3.5-flash` (automatic fallback on transient `503`/`429` errors)
   - `GEMINI_EMBEDDING_MODEL=gemini-embedding-001` (semantic retrieval embeddings for the Labour Rights Assistant)

---

## 4. Firebase Project Configuration

ShramShield AI runs on the free **Firebase Spark plan** (Cloud Storage is not required because original evidence binaries are processed in memory and not permanently stored).

1. Create or open a project in the [Firebase Console](https://console.firebase.google.com/).
2. **Enable Authentication**:
   - Go to **Authentication → Sign-in method** and enable **Email/Password**.
   - *(Custom token sign-in for the isolated interactive demo works automatically once the Admin SDK service account is configured.)*
3. **Enable Cloud Firestore**:
   - Go to **Firestore Database → Create database**.
   - Apply the local [firestore.rules](../firestore.rules) and [firestore.indexes.json](../firestore.indexes.json) before any production rollout.
4. **Generate Backend Service Account Credentials**:
   - Go to **Project Settings → Service accounts → Generate new private key**.
   - Copy `project_id`, `client_email`, and `private_key` into `backend/.env` (or set `GOOGLE_APPLICATION_CREDENTIALS` to a local, untracked JSON path outside version control).
5. **Register a Web App for the Frontend**:
   - Go to **Project Settings → General → Your apps → Add app (Web)**.
   - Copy the web SDK config values into `frontend/.env`.

---

## 5. Required Environment Variables

Create `.env` files from the provided templates:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Backend (`backend/.env`)

| Variable | Required | Default / Placeholder | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Express HTTP port |
| `NODE_ENV` | No | `development` | Runtime mode (`development` or `production`) |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Comma-separated allowed browser origins |
| `GEMINI_API_KEY` | **Yes** | `your_google_gemini_api_key_here` | Google Gemini API key (also accepts `GOOGLE_API_KEY`) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Primary Gemini generation/multimodal model |
| `GEMINI_FALLBACK_MODEL` | No | `gemini-3.5-flash` | Fallback model for transient `503`/`429` retries |
| `GEMINI_EMBEDDING_MODEL` | No | `gemini-embedding-001` | Embedding model for Labour Rights RAG |
| `GEMINI_TIMEOUT_MS` | No | `20000` | Per-request Gemini timeout in milliseconds |
| `FIREBASE_PROJECT_ID` | **Yes** | `your_firebase_project_id` | Firebase project ID |
| `FIREBASE_CLIENT_EMAIL` | **Yes** | `firebase-adminsdk-...@your_project_id.iam.gserviceaccount.com` | Firebase Admin service account email |
| `FIREBASE_PRIVATE_KEY` | **Yes** | `"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"` | PKCS#8 private key (auto-normalized by backend) |
| `READINESS_ADMIN_KEY` | No | *(unset)* | Optional header secret (`X-Readiness-Key`) to force-refresh `/api/readiness?force=true` |

### Frontend (`frontend/.env`)

| Variable | Required | Placeholder | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `http://localhost:5000` | Backend API base URL (Vite dev proxy also routes `/api` to `localhost:5000`) |
| `VITE_FIREBASE_API_KEY` | **Yes** | `your_firebase_api_key` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | **Yes** | `your_project_id.firebaseapp.com` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | **Yes** | `your_project_id` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | No | `your_project_id.appspot.com` | Firebase project bucket identifier |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | No | `your_messaging_sender_id` | Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | **Yes** | `your_firebase_app_id` | Firebase web app ID |

> **Security Reminder**: Never commit `backend/.env`, `frontend/.env`, or service account JSON files. All are excluded by `.gitignore`.

---

## 6. Running the Application Locally

Start the backend and frontend in two separate terminals from the repository root:

```bash
# Terminal 1 — Start Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Start Frontend Vite Dev Server (http://localhost:5173)
npm run dev:frontend
```

Verify connectivity:
- Frontend UI: `http://localhost:5173`
- Backend Health: `http://localhost:5000/api/health`
- Live Readiness Check: `http://localhost:5000/api/readiness` (or open **System Status** in the app)

---

## 7. Production Build & Linting Commands

```bash
# Build both backend and frontend from root
npm run build

# Or build individually
npm run build:backend          # Runs tsc -> backend/dist/
npm run build:frontend         # Runs tsc -b && vite build -> frontend/dist/

# Run compiled backend server
npm --prefix backend start     # Runs node dist/index.js

# Run frontend linter (oxlint)
npm --prefix frontend run lint
```

---

## 8. Common Local Setup Issues & Troubleshooting

- **`FIREBASE_PRIVATE_KEY` PEM decode error (`ERR_OSSL_UNSUPPORTED`)**: Ensure the value in `backend/.env` is wrapped in double quotes with literal `\n` line breaks (`"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"`). `backend/src/config/index.ts` automatically normalizes escaped newlines.
- **CORS error in browser console**: Confirm `CORS_ORIGIN` in `backend/.env` matches the exact frontend origin (e.g., `http://localhost:5173`). Multiple origins can be comma-separated.
- **Port `5000` or `5173` already in use**: Stop any stale Node/Vite process listening on those ports, or set `PORT` in `backend/.env` and update the proxy target in `frontend/vite.config.ts`.
- **Gemini `404` or `503` errors**: Verify `GEMINI_MODEL=gemini-3.5-flash-lite`, `GEMINI_FALLBACK_MODEL=gemini-3.5-flash`, and `GEMINI_EMBEDDING_MODEL=gemini-embedding-001` are set and your API key is active.
- **Windows PowerShell command chaining**: Windows PowerShell 5.1 does not support `&&`. Run commands sequentially with `;` or in separate terminals.
- **Interactive Demo fails to sign in**: Ensure `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` belong to a service account with Firebase Auth Token Creator permissions (default on Firebase Admin SDK keys) so `createCustomToken` succeeds.

---

## 9. Production Deployment

For complete instructions on containerizing with Docker and deploying to Google Cloud Run with Google Secret Manager and Cloud Build, refer to the [Cloud Run Deployment Guide](./CLOUD_RUN_DEPLOYMENT.md).

