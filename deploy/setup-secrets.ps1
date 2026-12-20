<#
.SYNOPSIS
    ShramShield AI - Google Secret Manager Setup Script for Windows PowerShell
    Project: gdp-event-fl63qi | Region: asia-south1 | Service: shramshield-ai
#>

$ErrorActionPreference = "Stop"

$PROJECT_ID = "gdp-event-fl63qi"
$REGION = "asia-south1"

Write-Host "=== [1/4] Setting active GCP project to: $PROJECT_ID ===" -ForegroundColor Cyan
gcloud config set project $PROJECT_ID

Write-Host "=== [2/4] Enabling required Google Cloud APIs ===" -ForegroundColor Cyan
gcloud services enable `
    run.googleapis.com `
    cloudbuild.googleapis.com `
    secretmanager.googleapis.com `
    artifactregistry.googleapis.com

Write-Host "=== [3/4] Ensuring existing Secret Manager secrets exist ===" -ForegroundColor Cyan
$secrets = @("GEMINI_API_KEY", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY")

foreach ($secret in $secrets) {
    $exists = gcloud secrets describe $secret --project=$PROJECT_ID 2>$null
    if (-not $exists) {
        Write-Host "Creating secret: $secret" -ForegroundColor Yellow
        gcloud secrets create $secret --replication-policy="automatic" --project=$PROJECT_ID
    } else {
        Write-Host "Secret already exists: $secret" -ForegroundColor Green
    }
}

Write-Host "`nTo add versions to Secret Manager, execute:" -ForegroundColor Yellow
Write-Host "  Set-Content -NoNewline -Path temp_key.txt -Value '<GEMINI_API_KEY>'"
Write-Host "  gcloud secrets versions add GEMINI_API_KEY --data-file=temp_key.txt"
Write-Host "  Remove-Item temp_key.txt"

Write-Host "`n=== [4/4] Granting Secret Accessor role to dedicated runtime Service Account ===" -ForegroundColor Cyan
$RUNTIME_SA = "shramshield-runtime@$PROJECT_ID.iam.gserviceaccount.com"

Write-Host "Granting roles/secretmanager.secretAccessor to $RUNTIME_SA" -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$RUNTIME_SA" `
    --role="roles/secretmanager.secretAccessor"

Write-Host "`n=== Secret Manager configuration complete! ===" -ForegroundColor Green
