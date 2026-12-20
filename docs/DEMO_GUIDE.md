# ShramShield AI — Interactive Demo Guide

ShramShield AI includes a built-in, zero-registration **Interactive Evaluator Demo** so hackathon judges, reviewers, and visitors can experience the complete problem-to-solution workflow in 3–5 minutes using an isolated fictional sandbox.

---

## 1. Launching the Demo (No Account Required)

1. Open the ShramShield AI web application (live on Cloud Run at [https://shramshield-ai-6zeiwpghka-el.a.run.app](https://shramshield-ai-6zeiwpghka-el.a.run.app), or locally at `http://localhost:5173`).
2. Click **Try Interactive Demo** on the Landing Page hero section (or **Try Demo** in the top navigation bar / **Or Try Interactive Demo** on the Sign In page).
3. The backend (`POST /api/demo/start`) provisions a dedicated, ephemeral Firebase demo session isolated from all real worker accounts and signs you in automatically using `browserSessionPersistence`.

---

## 2. Fictional Baseline Scenario

All preloaded records in the sandbox belong to a consistent fictional worker scenario:

| Field | Baseline Value |
| :--- | :--- |
| **Worker Name** | Ramesh Kumar *(fictional)* |
| **Employer / Site** | Sunrise Construction — Sunrise Tower Site, Andheri, Mumbai, Maharashtra |
| **Occupation** | Construction Worker |
| **Agreed Daily Wage** | ₹800 / day (`8` regular hours/day) |
| **Agreed Overtime Rate** | ₹150 / hour |
| **Attendance Logged** | `6` working days (`48` regular hours + `4` overtime hours = `52` total hours) |
| **Regular Earnings** | ₹4,800 (`6 days × ₹800`) |
| **Overtime Earnings** | ₹600 (`4 hrs × ₹150`) |
| **Expected Contractual Wages** | **₹5,400** (`₹4,800 + ₹600`) |
| **Actual Received Wages** | **₹3,000** (recorded via UPI) |
| **Promised Payment (Not Received)** | **₹1,000** *(tracked separately — excluded from received wages and NOT added again to shortfall)* |
| **Outstanding Wage Shortfall** | **₹2,400** (`₹5,400 − ₹3,000`) |
| **Wage Realization Rate** | **55.56%** (`₹3,000 / ₹5,400`) |

> **Note**: If you add or edit records during your demo session, live metrics update accordingly. Click **Restart** in the sticky top demo bar at any time to restore this exact baseline dataset.

---

## 3. Seven-Step Guided Walkthrough

A compact, sticky **Demo Session** banner remains pinned at the top of the screen with wrapped step buttons (`Step 1`–`Step 7`), `Back`, `Next`, `Hide Steps / Show Steps`, `Restart`, `Finish Demo`, and `Exit Demo`. Each step explicitly badges whether you are viewing **Preloaded Fictional Data**, running **Live Gemini AI**, or combining the **Deterministic Engine + Live AI**:

### Step 1 — Scenario Overview (`Dashboard`) — *Preloaded Fictional Data*
- Inspect the live Firestore-backed summary cards for Ramesh Kumar: **1** Active Contract, **6** Days Logged (`52.0 hrs`, `4.0h OT`), **₹3,000** Wages Received, **₹1,000** Promised/Pending, and **1** Evidence Vault entry.
- Note the **Demo Session** badge in the profile banner and sidebar.

### Step 2 — Multilingual Extraction & Employer Linking (`Voice Logging`) — *Live Gemini AI*
- Advancing to Step 2 automatically opens **Manual Text** mode.
- Click any of the English, **हिंदी**, or **मराठी** illustrative example buttons, click **Continue to AI Extraction**, and then click **Extract Structured Records** to invoke live Google Gemini structured extraction.
- Verify that **Sunrise Construction** appears in the single **Link Records to Employment Agreement** dropdown alongside the EN/HI/MR fuzzy matching suggestion. *(You may review without saving if you prefer to keep baseline figures unchanged, or save and click Restart later.)*

### Step 3 — Confirmed Agreements, Attendance & Payments (`Employment Records`) — *Preloaded Fictional Data*
- Inspect the Sunrise Construction agreement (`₹800 / day`, `8 hrs / day`, `₹150 / hr OT`), 6 logged attendance days, ₹3,000 received UPI payment, and ₹1,000 promised payment classified as *Promised (Not Received)*.
- Try opening the **Edit** modal to inspect all 12 editable agreement fields.

### Step 4 — Evidence Vault & Multimodal Extraction (`Evidence Vault`) — *Live Gemini AI*
- Click **Load Fictional Sample Wage Slip (PNG) for Live AI Test** to generate a fictional Ramesh Kumar wage slip PNG in the browser, check the consent box, and click **Analyze Document with Gemini AI** to trigger live Gemini Vision OCR and SHA-256 hashing.
- Switch to the **Evidence Vault** tab to view preloaded illustrative metadata (showing SHA-256 file integrity hash and zero binary file storage).

### Step 5 — Deterministic Wage Reconciliation (`Wage Protection`) — *Deterministic Engine + Live AI*
- Review the automatic reconciliation for Sunrise Construction (or click **Recalculate & Audit**):
  - **Expected Net Wages**: `₹5,400.00` (Base `₹4,800`, OT `₹600`)
  - **Actual Received Payments**: `₹3,000.00` (*Worker-confirmed received payments*)
  - **Promised / Pending Wages**: `₹1,000.00` *(not counted as received or double-counted)*
  - **Outstanding Wage Shortfall**: `₹2,400.00` (**55.56%** realization)
- Switch between **English**, **हिंदी**, and **मराठी** to inspect live multilingual Gemini advisories and expand **Itemized Calculation Audit & Work Logs**.

### Step 6 — Labour Rights RAG Assistant (`Labour Rights Assistant`) — *Live Gemini AI*
- Click any suggested question chip or type a labour-rights question in English, Hindi, or Marathi.
- Verify the live Gemini response includes clickable **Official Statutory Sources** and a **`Semantic Retrieval (gemini-embedding-001)`** badge.

### Step 7 — Grievance Draft & Multilingual PDF (`Grievance Assistance`) — *Live Gemini AI*
- Select **Sunrise Construction**, pick **English**, **हिंदी**, or **मराठी**, and click **Generate Grievance Draft**.
- Review or edit the `INR 2,400` draft, click **Save & Enable PDF Download**, and click **Download Draft PDF**.

---

## 4. Fictional Demo PDF Watermarking

Every PDF downloaded from a Demo Session is automatically detected on the backend (`grievance.controller.ts` → `grievancePdf.service.ts`) and stamped with a prominent amber top banner:

> **`FICTIONAL INTERACTIVE DEMO DRAFT — FOR DEMONSTRATION ONLY (NOT FOR OFFICIAL FILING)`**
> **`SHRAMSHIELD AI - FICTIONAL DEMO WAGE GRIEVANCE DRAFT`**

This ensures demonstration downloads can never be confused with real legal petitions.

---

## 5. Restart, Finish & Exit Controls

- **Restart**: Calls `POST /api/demo/restart`, deleting any records created or modified during the walkthrough and cleanly reseeding the original Ramesh Kumar baseline dataset.
- **Finish Demo** (shown on Step 7) & **Exit Demo** (always visible in the top strip): Calls `POST /api/demo/exit` to immediately destroy the ephemeral Firebase demo user and all Firestore subcollections, clears session storage, and returns cleanly to the public Landing Page (`#/landing`).
- Any abandoned demo sessions automatically expire after 45 minutes and are cleaned up lazily by the backend.
