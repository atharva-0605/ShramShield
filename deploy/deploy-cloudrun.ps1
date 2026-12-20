<#
.SYNOPSIS
    ShramShield AI - Google Cloud Run Production Deployment Script (PowerShell)
    Project: gdp-event-fl63qi | Region: asia-south1 | Service: shramshield-ai
#>

$ErrorActionPreference = "Stop"

$PROJECT_ID = "gdp-event-fl63qi"
$REGION = "asia-south1"
$SERVICE_NAME = "shramshield-ai"
$REPO_NAME = "shramshield"
$IMAGE_TAG = "asia-south1-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/${SERVICE_NAME}:latest"

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host " ShramShield AI - Cloud Run Deployment (Project: $PROJECT_ID)" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

# 1. Verify / Create Artifact Registry Docker Repository
Write-Host "`n--> Checking Artifact Registry repository '$REPO_NAME'..." -ForegroundColor Yellow
$repoExists = gcloud artifacts repositories describe $REPO_NAME --location=$REGION --project=$PROJECT_ID 2>$null
if (-not $repoExists) {
    Write-Host "Creating Artifact Registry repository '$REPO_NAME'..." -ForegroundColor Yellow
    gcloud artifacts repositories create $REPO_NAME `
        --repository-format=docker `
        --location=$REGION `
        --description="Docker repository for ShramShield AI" `
        --project=$PROJECT_ID
}

# 2. Extract public frontend Firebase configuration from frontend/.env
$viteApiKey = ""
$viteAuthDomain = "shramshield.firebaseapp.com"
$viteProjectId = "shramshield"
$viteStorageBucket = "shramshield.firebasestorage.app"
$viteSenderId = ""
$viteAppId = ""

if (Test-Path "frontend/.env") {
    $envContent = Get-Content "frontend/.env"
    foreach ($line in $envContent) {
        if ($line -match '^VITE_FIREBASE_API_KEY=(.*)$') { $viteApiKey = $matches[1].Trim(' "''') }
        if ($line -match '^VITE_FIREBASE_AUTH_DOMAIN=(.*)$') { $viteAuthDomain = $matches[1].Trim(' "''') }
        if ($line -match '^VITE_FIREBASE_PROJECT_ID=(.*)$') { $viteProjectId = $matches[1].Trim(' "''') }
        if ($line -match '^VITE_FIREBASE_STORAGE_BUCKET=(.*)$') { $viteStorageBucket = $matches[1].Trim(' "''') }
        if ($line -match '^VITE_FIREBASE_MESSAGING_SENDER_ID=(.*)$') { $viteSenderId = $matches[1].Trim(' "''') }
        if ($line -match '^VITE_FIREBASE_APP_ID=(.*)$') { $viteAppId = $matches[1].Trim(' "''') }
    }
}

# 3. Submit build and deployment to Google Cloud Build
Write-Host "`n--> Submitting pipeline to Google Cloud Build using deploy/cloudbuild.yaml..." -ForegroundColor Yellow
gcloud builds submit `
    --project=$PROJECT_ID `
    --config="deploy/cloudbuild.yaml" `
    --substitutions="_VITE_FIREBASE_API_KEY=$viteApiKey,_VITE_FIREBASE_AUTH_DOMAIN=$viteAuthDomain,_VITE_FIREBASE_PROJECT_ID=$viteProjectId,_VITE_FIREBASE_STORAGE_BUCKET=$viteStorageBucket,_VITE_FIREBASE_MESSAGING_SENDER_ID=$viteSenderId,_VITE_FIREBASE_APP_ID=$viteAppId" `
    .

# 4. Retrieve service URL
$serviceUrl = (gcloud run services describe $SERVICE_NAME --project=$PROJECT_ID --region=$REGION --format="value(status.url)").Trim()
Write-Host "`n======================================================================" -ForegroundColor Green
Write-Host " ShramShield AI successfully deployed to Cloud Run!" -ForegroundColor Green
Write-Host " Live Application URL: $serviceUrl" -ForegroundColor Green
Write-Host " Health Probe:         $serviceUrl/api/health" -ForegroundColor Green
Write-Host " Service Readiness:    $serviceUrl/api/readiness" -ForegroundColor Green
Write-Host "======================================================================" -ForegroundColor Green
