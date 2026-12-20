# ShramShield AI — Google Cloud Run Production Deployment Guide

This guide documents the production deployment of **ShramShield AI** to **Google Cloud Run** using a unified single-container architecture that hosts both the React frontend and Express backend.

---

## 1. Deployment Architecture & Target Specification

| Parameter | Production Value | Description |
| :--- | :--- | :--- |
| **Google Cloud Project ID** | `gdp-event-fl63qi` | Google Cloud Platform project |
| **Region** | `asia-south1` (Mumbai) | Low-latency region for Indian migrant workers |
| **Cloud Run Service Name** | `shramshield-ai` | Service identifier |
| **Container Image Registry** | `asia-south1-docker.pkg.dev/gdp-event-fl63qi/shramshield/shramshield-ai` | Google Artifact Registry |
| **Architecture** | Single-container multi-stage | Express backend + React Vite SPA |
| **Port** | `8080` (mapped to `PORT`) | Container listens on `0.0.0.0:8080` |
| **CPU / Memory** | `1 vCPU`, `1 GiB RAM` | Auto-scaling `0` to `2` instances |
| **Service Account** | `shramshield-runtime@gdp-event-fl63qi.iam.gserviceaccount.com` | Dedicated runtime service account with Secret Accessor role |
| **Authentication** | `--allow-unauthenticated` | Public web application with Firebase JWT auth |
| **Firebase Project** | `shramshield` | Firebase Auth, Firestore, and Rules |

---

## 2. Multi-Stage Docker Build Architecture

The production [`Dockerfile`](../Dockerfile) uses a three-stage build:

1. **Stage 1 (`frontend-builder`)**:
   - Compiles the React 19 + TypeScript + Tailwind CSS v4 frontend using Vite (`npm run build`).
   - Injects public Firebase Client SDK identifiers (`VITE_FIREBASE_*`) at bundle time.
   - Outputs optimized production assets into `/app/frontend/dist`.
2. **Stage 2 (`backend-builder`)**:
   - Compiles the Express + TypeScript backend (`npm run build`).
   - Outputs compiled JavaScript into `/app/backend/dist`.
3. **Stage 3 (`runner`)**:
   - Minimal `node:24-alpine` production runtime (ensuring Node.js >=24.12.0 for modern Firebase and GenAI SDK compatibility).
   - Installs production-only dependencies (`npm ci --omit=dev`).
   - Copies `/app/frontend/dist` to `/app/public` (served by Express static middleware).
   - Copies `/app/backend/dist` to `/app/dist`.
   - Copies bundled Noto Sans Devanagari fonts from `backend/assets/fonts` to `/app/assets/fonts`.
   - Drops root privileges and runs as user `node`.
   - Listens on `0.0.0.0:${PORT:-8080}`.

---

## 3. Environment Variables & Secret Separation

### A. Build-Time Variables (Public Web Client)

Injected during `npm run build` in the frontend builder stage:

```bash
VITE_FIREBASE_API_KEY="<firebase-web-api-key>"
VITE_FIREBASE_AUTH_DOMAIN="shramshield.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="shramshield"
VITE_FIREBASE_STORAGE_BUCKET="shramshield.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="<messaging-sender-id>"
VITE_FIREBASE_APP_ID="<firebase-web-app-id>"
```

### B. Runtime Server Secrets (Google Secret Manager)

Sensitive backend secrets must **never** be baked into Docker images or build arguments. Store them in Google Secret Manager:

| Secret Name | Purpose | Source |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key for multimodal extraction & RAG | Google AI Studio |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin SDK service account email | Firebase Service Account |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin SDK private RSA key | Firebase Service Account |

> [!NOTE]
> Detailed readiness diagnostics and live force-probes remain strictly inaccessible when `READINESS_ADMIN_KEY` is absent. Only high-level service status is returned publicly.

### C. Runtime Plaintext Environment Variables

Configured directly on Cloud Run:

```bash
NODE_ENV=production
HOST=0.0.0.0
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-3.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
FIREBASE_PROJECT_ID=shramshield
```

*(Note: `PORT` is omitted from runtime environment variables because Cloud Run injects it automatically).*

---

## 4. Step-by-Step Deployment Procedure

### Step 1: Set Project & Enable APIs

```bash
gcloud config set project gdp-event-fl63qi

gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### Step 2: Configure Google Secret Manager

Run the automated setup script:

```bash
# Linux / macOS / Cloud Shell:
bash deploy/setup-secrets.sh

# Windows PowerShell:
.\deploy\setup-secrets.ps1
```

Or configure manually:

```bash
# Create secrets
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"
gcloud secrets create FIREBASE_CLIENT_EMAIL --replication-policy="automatic"
gcloud secrets create FIREBASE_PRIVATE_KEY --replication-policy="automatic"

# Add versions (pass values securely via stdin or temporary file)
echo -n "<YOUR_GEMINI_API_KEY>" | gcloud secrets versions add GEMINI_API_KEY --data-file=-
echo -n "<YOUR_FIREBASE_CLIENT_EMAIL>" | gcloud secrets versions add FIREBASE_CLIENT_EMAIL --data-file=-
cat service-account-private-key.pem | gcloud secrets versions add FIREBASE_PRIVATE_KEY --data-file=-

# Grant Secret Accessor to Dedicated Runtime Service Account
gcloud projects add-iam-policy-binding gdp-event-fl63qi \
  --member="serviceAccount:shramshield-runtime@gdp-event-fl63qi.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### Step 3: Create Artifact Registry Docker Repository

```bash
gcloud artifacts repositories create shramshield \
  --repository-format=docker \
  --location=asia-south1 \
  --description="Docker repository for ShramShield AI"
```

### Step 4: Build & Deploy via Google Cloud Build

Run the deployment script:

```bash
# Linux / macOS / Cloud Shell:
bash deploy/deploy-cloudrun.sh

# Windows PowerShell:
.\deploy\deploy-cloudrun.ps1
```

Or submit manually via `gcloud` using `deploy/cloudbuild.yaml`:

```bash
# Submit automated build and deployment pipeline to Cloud Build
gcloud builds submit \
  --project=gdp-event-fl63qi \
  --config=deploy/cloudbuild.yaml \
  --substitutions=\
_VITE_FIREBASE_API_KEY="<YOUR_FIREBASE_API_KEY>",\
_VITE_FIREBASE_AUTH_DOMAIN="shramshield.firebaseapp.com",\
_VITE_FIREBASE_PROJECT_ID="shramshield",\
_VITE_FIREBASE_STORAGE_BUCKET="shramshield.firebasestorage.app",\
_VITE_FIREBASE_MESSAGING_SENDER_ID="<YOUR_MESSAGING_SENDER_ID>",\
_VITE_FIREBASE_APP_ID="<YOUR_APP_ID>" \
  .
```

*(Alternatively, if deploying the pre-built image directly via `gcloud run deploy`)*:

```bash
gcloud run deploy shramshield-ai \
  --project=gdp-event-fl63qi \
  --region=asia-south1 \
  --image=asia-south1-docker.pkg.dev/gdp-event-fl63qi/shramshield/shramshield-ai:latest \
  --platform=managed \
  --allow-unauthenticated \
  --port=8080 \
  --memory=1Gi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=2 \
  --timeout=60s \
  --service-account=shramshield-runtime@gdp-event-fl63qi.iam.gserviceaccount.com \
  --set-env-vars="NODE_ENV=production,HOST=0.0.0.0,GEMINI_MODEL=gemini-3.5-flash-lite,GEMINI_FALLBACK_MODEL=gemini-3.5-flash,GEMINI_EMBEDDING_MODEL=gemini-embedding-001,FIREBASE_PROJECT_ID=shramshield" \
  --set-secrets="GEMINI_API_KEY=GEMINI_API_KEY:latest,FIREBASE_CLIENT_EMAIL=FIREBASE_CLIENT_EMAIL:latest,FIREBASE_PRIVATE_KEY=FIREBASE_PRIVATE_KEY:latest"
```

---

## 5. Post-Deployment Verification

Once Cloud Run outputs the service URL (e.g., `https://shramshield-ai-xxxx-el.a.run.app`):

1. **Verify Liveness Probe**:
   ```bash
   curl -i https://<SERVICE_URL>/api/health
   ```
   *Expected Response*: `200 OK` with JSON `{"status":"ok","service":"ShramShield AI Backend",...}`.

2. **Verify Service Readiness Probe**:
   ```bash
   curl -i https://<SERVICE_URL>/api/readiness
   ```
   *Expected Response*: `200 OK` confirming Gemini API and Firebase Admin connectivity.

3. **Verify Web Client Delivery**:
   ```bash
   curl -i https://<SERVICE_URL>/
   ```
   *Expected Response*: `200 OK` with HTML containing `<div id="root"></div>`.

4. **Verify SPA Routing & Hash Navigation**:
   Open `https://<SERVICE_URL>/#/landing` in a web browser. Test:
   - Voice logging demo and audio transcription.
   - Wage calculation engine and discrepancy resolution.
   - Labour Rights RAG Assistant in Hindi, Marathi, and English.
   - Multilingual grievance PDF generation with Devanagari font rendering.

---

## 6. Rollback & Monitoring

- **View Live Logs**:
  ```bash
  gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=shramshield-ai" \
    --project=gdp-event-fl63qi \
    --limit=50
  ```
- **Rollback to Previous Revision**:
  ```bash
  gcloud run services update-traffic shramshield-ai \
    --to-revisions=<PREVIOUS_REVISION_NAME>=100 \
    --region=asia-south1 \
    --project=gdp-event-fl63qi
  ```
