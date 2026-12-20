#!/usr/bin/env bash
# ==============================================================================
# ShramShield AI - Google Cloud Run Production Deployment Script
# Project: gdp-event-fl63qi | Region: asia-south1 | Service: shramshield-ai
# ==============================================================================

set -euo pipefail

PROJECT_ID="gdp-event-fl63qi"
REGION="asia-south1"
SERVICE_NAME="shramshield-ai"
REPO_NAME="shramshield"
IMAGE_TAG="asia-south1-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:latest"

echo "======================================================================"
echo " ShramShield AI - Cloud Run Deployment (Project: ${PROJECT_ID})"
echo "======================================================================"

# 1. Ensure Artifact Registry repository exists
echo "--> Verifying Artifact Registry repository: ${REPO_NAME}..."
if ! gcloud artifacts repositories describe "${REPO_NAME}" --location="${REGION}" --project="${PROJECT_ID}" &>/dev/null; then
  echo "Creating Artifact Registry repository '${REPO_NAME}'..."
  gcloud artifacts repositories create "${REPO_NAME}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="Docker repository for ShramShield AI" \
    --project="${PROJECT_ID}"
fi

# 2. Extract public frontend Firebase configuration from frontend/.env if present
echo "--> Reading public build arguments for frontend bundle..."
VITE_API_KEY=""
VITE_AUTH_DOMAIN="shramshield.firebaseapp.com"
VITE_PROJECT_ID="shramshield"
VITE_STORAGE_BUCKET="shramshield.firebasestorage.app"
VITE_SENDER_ID=""
VITE_APP_ID=""

if [ -f "frontend/.env" ]; then
  VITE_API_KEY=$(grep -E '^VITE_FIREBASE_API_KEY=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
  VITE_AUTH_DOMAIN=$(grep -E '^VITE_FIREBASE_AUTH_DOMAIN=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
  VITE_PROJECT_ID=$(grep -E '^VITE_FIREBASE_PROJECT_ID=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
  VITE_STORAGE_BUCKET=$(grep -E '^VITE_FIREBASE_STORAGE_BUCKET=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
  VITE_SENDER_ID=$(grep -E '^VITE_FIREBASE_MESSAGING_SENDER_ID=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
  VITE_APP_ID=$(grep -E '^VITE_FIREBASE_APP_ID=' frontend/.env | cut -d'=' -f2- | tr -d '\r"' || true)
fi

# 3. Build and deploy container remotely using Google Cloud Build
echo "--> Submitting build to Google Cloud Build using deploy/cloudbuild.yaml..."
gcloud builds submit \
  --project="${PROJECT_ID}" \
  --config="deploy/cloudbuild.yaml" \
  --substitutions=\
_VITE_FIREBASE_API_KEY="${VITE_API_KEY}",\
_VITE_FIREBASE_AUTH_DOMAIN="${VITE_AUTH_DOMAIN}",\
_VITE_FIREBASE_PROJECT_ID="${VITE_PROJECT_ID}",\
_VITE_FIREBASE_STORAGE_BUCKET="${VITE_STORAGE_BUCKET}",\
_VITE_FIREBASE_MESSAGING_SENDER_ID="${VITE_SENDER_ID}",\
_VITE_FIREBASE_APP_ID="${VITE_APP_ID}" \
  .

# 4. Fetch and display service URL
SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" --project="${PROJECT_ID}" --region="${REGION}" --format='value(status.url)')
echo "======================================================================"
echo " ShramShield AI successfully deployed to Cloud Run!"
echo " Live Application URL: ${SERVICE_URL}"
echo " Health Probe:         ${SERVICE_URL}/api/health"
echo " Service Readiness:    ${SERVICE_URL}/api/readiness"
echo "======================================================================"
