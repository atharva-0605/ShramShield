#!/usr/bin/env bash
# ==============================================================================
# ShramShield AI - Google Secret Manager Setup Script
# Project: gdp-event-fl63qi | Region: asia-south1 | Service: shramshield-ai
# ==============================================================================

set -euo pipefail

PROJECT_ID="gdp-event-fl63qi"
REGION="asia-south1"

echo "=== [1/4] Setting active GCP project to: ${PROJECT_ID} ==="
gcloud config set project "${PROJECT_ID}"

echo "=== [2/4] Enabling required Google Cloud APIs ==="
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com

echo "=== [3/4] Ensuring existing Secret Manager secrets exist ==="
for SECRET in GEMINI_API_KEY FIREBASE_CLIENT_EMAIL FIREBASE_PRIVATE_KEY; do
  if ! gcloud secrets describe "${SECRET}" --project="${PROJECT_ID}" &>/dev/null; then
    echo "Creating secret: ${SECRET}"
    gcloud secrets create "${SECRET}" \
      --replication-policy="automatic" \
      --project="${PROJECT_ID}"
  else
    echo "Secret already exists: ${SECRET}"
  fi
done

echo ""
echo "To add secret versions from your local backend/.env or command line, run:"
echo "  echo -n '<YOUR_GEMINI_API_KEY>' | gcloud secrets versions add GEMINI_API_KEY --data-file=-"
echo "  echo -n '<YOUR_FIREBASE_CLIENT_EMAIL>' | gcloud secrets versions add FIREBASE_CLIENT_EMAIL --data-file=-"
echo "  echo -n '<YOUR_FIREBASE_PRIVATE_KEY>' | gcloud secrets versions add FIREBASE_PRIVATE_KEY --data-file=-"
echo ""

echo "=== [4/4] Granting Secret Accessor permissions to dedicated runtime Service Account ==="
RUNTIME_SA="shramshield-runtime@${PROJECT_ID}.iam.gserviceaccount.com"

echo "Granting roles/secretmanager.secretAccessor to: ${RUNTIME_SA}"
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA}" \
  --role="roles/secretmanager.secretAccessor"

echo "=== Secret Manager setup complete for ${PROJECT_ID} ==="
