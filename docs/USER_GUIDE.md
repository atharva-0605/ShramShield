# ShramShield AI — User Guide

This guide walks workers, helpers, and volunteers through every module of ShramShield AI.

---

## 1. Registration, Login & Worker Profile

1. **Create an Account**: On the landing page, click **Get Started Free**, enter an email address and password (minimum 6 characters), and click **Create Account & Continue**.
2. **Sign In & Password Reset**: Returning users click **Sign In**. If you forget your password, click **Forgot password?** to request a Firebase password-reset link.
3. **First-Time Onboarding Guide**: Newly registered workers automatically see a 7-step **How to Use ShramShield AI** guide available in **English**, **हिंदी**, and **मराठी**. You can reopen it anytime using the **Help** button in the top bar or **Help / How to Use** in the sidebar.
4. **Complete Worker Profile (`Worker Profile`)**: Enter your full name, preferred language (`English`, `हिंदी`, or `मराठी`), occupation, state, and district (plus optional phone, emergency contact, and experience). Your language and location automatically configure multilingual prompts, wage advisories, and grievance drafts.

---

## 2. Voice, Audio & Manual Text Logging (`Voice Logging`)

Log new employment agreements, daily attendance, overtime, and payments using any of three tabs:

1. **Microphone**:
   - Choose a language hint (`Auto-Detect`, `English`, `हिंदी`, or `मराठी`).
   - Check the **AI Processing Consent** box (unchecked by default).
   - Tap **Record**, speak naturally about your work, tap **Stop**, listen to the playback, and click **Transcribe with Gemini AI**.
2. **Upload Audio**:
   - Select an existing audio recording (`.wav`, `.mp3`, `.webm`, `.ogg`, or `.m4a`, up to 10 MB), check the consent box, and click **Transcribe Uploaded Audio**.
3. **Manual Text**:
   - Type your work note in English, Hindi, Marathi, or mixed Hinglish (or click one of the built-in illustrative examples) and click **Continue to AI Extraction**.

### Review, Link & Confirm Before Saving
- Review and edit your transcript or work text, then click **Extract Structured Records**.
- Select an existing employer agreement from the single **Link Records to Employment Agreement** dropdown—or choose **+ Create a New Employment Agreement**. If Gemini detects an employer name matching an existing record (even across Hindi/Marathi and English spelling), click **Link & Fill Missing Details**.
- Review every field (wage rate, regular hours/day, overtime rate, dates, regular hours, overtime hours). Overtime-only days (`0` regular hours + positive overtime hours) are supported.
- For payments, explicitly choose **Actual Payment Received** vs. **Promised / Pending (Not Received)**. Promised amounts are tracked separately and never counted as received wages.
- Click **Confirm & Save Records**. Nothing is stored until you explicitly confirm.

---

## 3. Employment Agreements, Attendance & Payments (`Employment Records`)

Manage all confirmed entries across three tabs:
- **Agreements**: View agreed rate, wage type (`Daily Wage`, `Hourly Wage`, `Monthly Salary`, `Piece Rate`), regular hours/day, overtime rate, workplace, location, dates, and status.
- **Attendance**: Track work dates, regular hours, overtime hours, and status (`Present`, `Half Day`, `Absent`, `Overtime Only`).
- **Payments**: Compare money actually received against promised/pending amounts, payment modes (`Cash`, `UPI`, `Bank Transfer`, `Cheque`), and confirmation badges.

Use the search bar to filter by employer, site, or date; click **Refresh** to reload; click **Edit** to update any field (including all 12 agreement fields); or click **Delete** and confirm in the dialog to remove a record permanently.

---

## 4. Evidence Extraction & Vault (`Evidence Vault`)

1. **Upload & Extract Tab**:
   - Upload a JPEG, PNG, WebP, or PDF file (wage slip, handwritten work diary, attendance sheet, UPI receipt, or WhatsApp chat screenshot; up to 10 MB), or use **Camera Capture** on supported mobile devices.
   - Select your preferred clarification language (`English`, `हिंदी`, `मराठी`), check the **consent box** (unchecked by default), and click **Analyze Document with Gemini AI**.
   - Review the extracted fields, legibility grade, missing-field warnings, and **SHA-256 file integrity hash**. Edit any fields, optionally link to an employment agreement, add notes, and click **Confirm & Save to Vault**.
2. **Evidence Vault Tab**:
   - Filter by document type, search by employer or notes, inspect saved metadata and SHA-256 hashes, or delete entries.
   - **Important**: ShramShield does not permanently keep your original uploaded files—always keep your original paper slips and digital screenshots safely.

---

## 5. Wage Reconciliation & Discrepancy Alerts (`Wage Protection`)

1. Select an employment agreement and an optional start/end date filter (or keep **Full Period**).
2. Click **Recalculate & Audit** (also runs automatically when switching agreements) to view:
   - **Expected Net Wages** (Base Pay + Overtime − Recorded Deductions)
   - **Actual Received Payments** (*Worker-confirmed received payments*)
   - **Promised / Pending Wages** (*tracked separately; never counted as received or double-counted as an extra shortfall*)
   - **Outstanding Wage Shortfall** (or **Insufficient Data for Wage Assessment** if attendance/rate records are missing)
   - **Wage Realization Comparison** bar and percentage
3. Switch between **English**, **हिंदी**, and **मराठी** in the top-right toggle to read Gemini's plain-language explanation and suggested next steps for each detected discrepancy.
4. Expand **Itemized Calculation Audit & Work Logs** to inspect every day and payment included.
5. Click **Mark Resolved** to close a resolved alert (this does not modify or invent payment records) or **Draft Grievance** to move directly to Grievance Assistance.

---

## 6. Labour Rights Assistant (`Labour Rights Assistant`)

1. Choose **English**, **हिंदी**, or **मराठी** in the top bar.
2. Optionally check **Include my active employment & wage record as context** (unchecked by default) and choose an employer if you want context-aware general guidance.
3. Click any suggested question chip or type your own question in the sticky bottom input bar and click **Send**.
4. Each reply displays:
   - Grounded legal awareness text (not formal legal representation)
   - A retrieval badge showing **Semantic Retrieval (`gemini-embedding-001`)** or **Keyword Fallback**
   - Clickable **Official Statutory Sources** links (such as India Code, Ministry of Labour, and NALSA)
5. Click **Reset** to start a new conversation thread.

---

## 7. Grievance Drafting & PDF Downloads (`Grievance Assistance`)

1. Select your **Employer / Contract Agreement**, **Nature of Wage Dispute**, **Addressed Authority** (Labour Commissioner / Conciliation Officer, DLSA, or Employer), optional **Linked Wage Discrepancy**, and **Letter Language** (`English`, `हिंदी`, or `मराठी`).
2. Optionally check saved items under **Reference Evidence Metadata** (references metadata and SHA-256 hashes in your draft; original files are not attached) and add optional context notes.
3. Click **Generate Grievance Draft**. *(If an agreement has zero confirmed work/payment records and no custom notes, the system blocks generation to prevent fabricated claims.)*
4. Carefully review and edit the **Claimed Wage Shortfall**, **Subject Line**, and **Petition Body Text**.
5. Click **Save & Enable PDF Download**, then click **Download Draft PDF** (or **Print**) to obtain a cleanly formatted Unicode PDF with Devanagari support.
6. Revisit, download, or delete saved drafts anytime under **Saved Grievance Drafts**. ShramShield AI **never submits complaints automatically**—you review, print/sign, and submit voluntarily through the appropriate State Labour Office, Central Sphere SAMADHAN portal, or DLSA helpline (`15100`).

---

## 8. English, Hindi & Marathi Language Support

ShramShield AI supports **English**, **हिंदी (Hindi)**, and **मराठी (Marathi)** across:
- Worker Profile default language preferences
- 7-step Onboarding & Replayable Help Guide
- Voice, Audio, and Manual Text transcription & structured extraction (including mixed Hinglish and Devanagari employer matching)
- Multilingual Evidence clarification prompts
- Multilingual Wage Discrepancy advisories
- Multilingual Labour Rights Assistant Q&A
- Multilingual Grievance Drafts & Devanagari Unicode PDFs
