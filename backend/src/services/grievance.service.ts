/**
 * ShramShield AI - Grievance Drafting & Persistence Service
 * Stage 7: AI Grievance Assistance & PDF Generation
 */

import { geminiService } from './gemini.service';
import { firebaseAdminService } from './firebaseAdmin.service';
import {
  employmentRepository,
  evidenceRepository,
  discrepancyRepository,
  grievanceRepository,
} from '../repositories/firestore.repository';
import { wageCalculationService } from './wageCalculation.service';
import { grievancePdfService } from './grievancePdf.service';
import { LABOUR_LAWS_KNOWLEDGE_BASE } from '../data/labourLawsKnowledgeBase';
import type {
  GrievanceDraftRequest,
  GrievanceDraftResponse,
  GrievanceRecord,
} from '../types/grievance.types';
import type { GrievanceAuthority, GrievanceStatus } from '../types/schema.types';

export class GrievanceService {
  /**
   * Generates a grounded, formal grievance letter draft using Gemini and verified worker records
   */
  public async generateDraft(
    workerUid: string,
    req: GrievanceDraftRequest
  ): Promise<GrievanceDraftResponse> {
    const firestore = firebaseAdminService.getFirestore();

    // 1. Fetch worker profile
    let workerName = 'Worker Friend';
    let district = 'District';
    let state = 'India';
    let occupation = 'Worker';

    try {
      const workerDoc = await firestore.collection('workers').doc(workerUid).get();
      if (workerDoc.exists) {
        const data = workerDoc.data();
        workerName = data?.profile?.fullName || data?.profile?.name || workerName;
        district = data?.profile?.district || district;
        state = data?.profile?.state || state;
        occupation = data?.profile?.occupation || occupation;
      }
    } catch {
      // Non-blocking fallback
    }

    // 2. Fetch employment agreement
    const employment = await employmentRepository.getById(workerUid, req.employmentId);
    if (!employment) {
      throw new Error(`Employment record with ID ${req.employmentId} was not found`);
    }

    const employerName = employment.employerName || 'Employer / Contractor';
    const workLocation = [employment.workplaceName, employment.workplaceDistrict, employment.workplaceState].filter(Boolean).join(', ') || `${district}, ${state}`;

    // 3. Deterministic Wage Calculation
    let claimedAmountRupees = 0;
    let totalHoursWorked = 0;
    let totalOvertimeHours = 0;
    let receivedWagesRupees = 0;
    let expectedWagesRupees = 0;
    let recordedDeductionsRupees = 0;

    try {
      const calc = await wageCalculationService.calculateWages(workerUid, {
        employmentId: req.employmentId,
      });
      claimedAmountRupees = calc.breakdown.outstandingBalanceRupees;
      expectedWagesRupees = calc.breakdown.expectedNetWagesRupees;
      receivedWagesRupees = calc.breakdown.actualPaymentsRupees;
      recordedDeductionsRupees = calc.breakdown.deductionsRupees;
      totalHoursWorked = calc.attendanceSummary.totalRegularHours + calc.attendanceSummary.totalOvertimeHours;
      totalOvertimeHours = calc.attendanceSummary.totalOvertimeHours;
    } catch {
      // If no calculation exists yet, default claim is 0
    }

    // 4. Fetch specific discrepancy details if selected
    let discrepancySummary = '';
    if (req.discrepancyId) {
      try {
        const disc = await discrepancyRepository.getById(workerUid, req.discrepancyId);
        if (disc) {
          discrepancySummary = `Specific Discrepancy Flagged: Type=${disc.discrepancyType}, Shortfall=INR ${disc.shortfallPaise / 100}, Description=${disc.description || ''}`;
          if (disc.shortfallPaise > 0) {
            claimedAmountRupees = Math.max(claimedAmountRupees, disc.shortfallPaise / 100);
          }
        }
      } catch {
        // Non-blocking
      }
    }

    // 5. Gather linked evidence files
    const evidenceReferences: string[] = [];
    if (req.evidenceIds && req.evidenceIds.length > 0) {
      for (const evId of req.evidenceIds) {
        try {
          const ev = await evidenceRepository.getById(workerUid, evId);
          if (ev) {
            const hashSnippet = ev.sha256Hash ? ev.sha256Hash.substring(0, 12) : 'Verified';
            const name = ev.originalFileName || 'Evidence Document';
            const evType = (ev.evidenceType || 'document').replace(/_/g, ' ').toUpperCase();
            evidenceReferences.push(
              `${name} (${evType} • Hash: ${hashSnippet} • Uploaded: ${ev.createdAt.split('T')[0]})`
            );
          }
        } catch {
          // Skip invalid IDs
        }
      }
    }

    // 6. Gather relevant verified Indian statutory provisions
    const citations: string[] = [];
    if (req.grievanceType === 'unpaid_wages' || req.grievanceType === 'delayed_payment') {
      citations.push('Code on Wages, 2019 (Act 29 of 2019) - Section 17 (Mandatory Time Limit for Payment of Wages)');
      citations.push('Code on Wages, 2019 (Act 29 of 2019) - Section 6 (Statutory Right to Minimum Wages)');
    } else if (req.grievanceType === 'overtime_non_payment') {
      citations.push('Code on Wages, 2019 (Act 29 of 2019) - Section 14 (Mandatory Overtime Wage at Double (2x) the Normal Rate)');
    } else if (req.grievanceType === 'unauthorized_deductions') {
      citations.push('Code on Wages, 2019 (Act 29 of 2019) - Section 18 (Strict Limits on Permissible Deductions & 50% Ceiling)');
    } else {
      citations.push('Code on Wages, 2019 (Act 29 of 2019) - Section 45 (Claims & Formal Recovery via Conciliation / Labour Authority)');
      citations.push('Contract Labour (Regulation & Abolition) Act, 1970 - Section 21 (Principal Employer Default Liability)');
    }

    // Free legal aid citation
    citations.push('Legal Services Authorities Act, 1987 - Section 12 (Right to 100% Free Legal Aid & DLSA Representation)');

    // 7. Prompt Gemini for formal letter generation
    const languageNames: Record<string, string> = {
      en: 'Formal English (Indian Legal / Administrative Register)',
      hi: 'Formal Hindi (मान्य प्रशासनिक एवं कानूनी हिंदी)',
      mr: 'Formal Marathi (प्रशासकीय व कायदेशीर मराठी)',
    };

    const prompt = `You are ShramShield AI's statutory grievance petition drafting engine for Indian informal and migrant workers.
Draft a respectful, factually rigorous, and formal grievance petition letter for the worker.

STRICT CONSTRAINTS:
1. Base the letter ONLY on the verified worker-confirmed facts provided below. Never fabricate hours, rates, dates, or non-existent incidents.
2. Maintain an objective, formal, and respectful tone appropriate for submission to: "${req.recipientAuthority}".
3. Do NOT make definitive criminal accusations or claim unproven legal guilt. Frame it as an earnest representation regarding unpaid dues and statutory compliance.
4. Cite only the verified statutory sections provided below.
5. Write the letter strictly in: ${languageNames[req.language] || 'Formal English'}.
6. Output JSON matching this schema:
{
  "subject": "Clear, formal subject line",
  "letterContent": "Full letter body with respectful opening salutation, clear background facts, precise financial figures, calculation breakdown, request for amicable conciliation/resolution within 15 days, and formal sign-off."
}

INPUT DATA:
- Petitioner (Worker): ${workerName} (Occupation: ${occupation}, Location: ${district}, ${state})
- Respondent (Employer/Contractor): ${employerName} (Worksite: ${workLocation})
- Wage Terms: Type: ${employment.wageType}, Agreed Rate: INR ${employment.agreedRatePaise / 100}
- Grievance Category: ${req.grievanceType.replace('_', ' ').toUpperCase()}
- Addressed To: ${req.recipientAuthority}
- Logged Work Details: Total Logged Hours: ${totalHoursWorked.toFixed(1)}h (Overtime: ${totalOvertimeHours.toFixed(1)}h)
- Financial Calculation (Paise-level Deterministic Engine):
  * Total Expected Wages: INR ${expectedWagesRupees.toFixed(2)}
  * Total Payments Received: INR ${receivedWagesRupees.toFixed(2)}
  * Recorded Deductions: INR ${recordedDeductionsRupees.toFixed(2)}
  * Total Net Outstanding Balance Claimed: INR ${claimedAmountRupees.toFixed(2)}
${discrepancySummary ? `- ${discrepancySummary}` : ''}
${req.customNotes ? `- Worker Specific Notes: "${req.customNotes}"` : ''}
- Supporting Evidence Files Annexed: ${evidenceReferences.length > 0 ? evidenceReferences.join('; ') : 'None explicitly attached'}
- Applicable Law Sections: ${citations.join('; ')}

Return ONLY the raw JSON object.`;

    let subject = `Representation regarding outstanding wage payment of INR ${Math.round(claimedAmountRupees).toLocaleString('en-IN')}`;
    let letterContent = '';

    try {
      const geminiResponse = await geminiService.generateText(prompt, {
        temperature: 0.2,
      });

      const jsonMatch = geminiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.subject) subject = parsed.subject;
        if (parsed.letterContent) letterContent = parsed.letterContent;
      } else {
        letterContent = geminiResponse;
      }
    } catch {
      // Deterministic fallback template if AI model call fails
      letterContent = this.getFallbackTemplate({
        workerName,
        employerName,
        workLocation,
        occupation,
        claimedAmountRupees,
        recipientAuthority: req.recipientAuthority,
        language: req.language,
        citations,
      });
    }

    return {
      subject,
      letterContent,
      claimedAmountRupees,
      evidenceReferences,
      statutoryCitations: citations,
      workerName,
      employerName,
      workLocation,
    };
  }

  /**
   * Deterministic fallback letter template
   */
  private getFallbackTemplate(data: {
    workerName: string;
    employerName: string;
    workLocation: string;
    occupation: string;
    claimedAmountRupees: number;
    recipientAuthority: string;
    language: 'en' | 'hi' | 'mr';
    citations: string[];
  }): string {
    const formattedAmount = `INR ${Math.round(data.claimedAmountRupees).toLocaleString('en-IN')}`;

    if (data.language === 'hi') {
      return `सेवा में,\n${data.recipientAuthority}\n\nविषय: कार्यस्थल पर किए गए परिश्रम के बकाया पारिश्रमिक (${formattedAmount}) के संदर्भ में अभ्यावेदन।\n\nमहोदय / महोदया,\n\nसविनय निवेदन है कि मैं, ${data.workerName}, व्यवसाय: ${data.occupation}, ${data.employerName} के अधीन ${data.workLocation} पर कार्यरत रहा हूँ।\n\nमेरे द्वारा किए गए विधिवत कार्य के बावजूद, कुल ${formattedAmount} की देय राशि का भुगतान अभी तक लंबित है।\n\nभारतीय संसद द्वारा पारित 'वेतन संहिता, 2019' (Code on Wages, 2019) की धारा 17 के अनुसार प्रत्येक श्रमिक को निर्धारित समयावधि में पूर्ण वेतन पाने का वैधानिक अधिकार प्राप्त है।\n\nअतः आपसे सादर अनुरोध है कि कृपया इस विषय का संज्ञान लेते हुए नियोक्ता को बकाया वेतन भुगतान करने का निर्देश देने की कृपा करें अथवा मध्यस्थता के माध्यम से इस विषय का निराकरण कराएं।\n\nभवदीय,\n${data.workerName}\n(दिनांक: ${new Date().toLocaleDateString('en-IN')})`;
    }

    if (data.language === 'mr') {
      return `प्रति,\n${data.recipientAuthority}\n\nविषय: कामाच्या थकीत वेतनाबाबत (${formattedAmount}) कायदेशीर दाव्याचे निवेदन.\n\nमहोदय / महोदया,\n\nमी, ${data.workerName}, व्यवसाय: ${data.occupation}, ${data.employerName} यांच्याकडे ${data.workLocation} येथे काम केले आहे.\n\nमाझ्या नोंदीत कामाची पूर्तता होऊनही, एकूण ${formattedAmount} चे थकीत वेतन अद्याप प्राप्त झालेले नाही.\n\n'वेतन संहिता, २०१९' (Code on Wages, 2019) मधील कलम १७ नुसार वेळेवर वेतन मिळणे हा प्रत्येक कामगाराचा कायदेशीर हक्क आहे.\n\nकृपया या प्रकरणाची दखल घेऊन थकीत रकमेचे निवारण करण्यासाठी सहकार्य करावे ही नम्र विनंती.\n\nआपला नम्र,\n${data.workerName}\n(दिनांक: ${new Date().toLocaleDateString('en-IN')})`;
    }

    return `To,\n${data.recipientAuthority}\n\nSubject: Formal Representation Regarding Outstanding Wage Dues of ${formattedAmount}\n\nRespected Sir / Madam,\n\nI, ${data.workerName}, working as ${data.occupation} under ${data.employerName} at ${data.workLocation}, respectfully submit this representation regarding unpaid statutory wages.\n\nAs recorded in my authenticated work logs, a net outstanding balance of ${formattedAmount} remains unpaid for work duly completed.\n\nUnder Section 17 of the Code on Wages, 2019, timely payment of earned wages is a mandatory statutory obligation.\n\nI earnestly request your good office to take cognizance of this matter and facilitate the release of the legitimate wage dues at the earliest.\n\nYours faithfully,\n${data.workerName}\nDate: ${new Date().toLocaleDateString('en-IN')}`;
  }

  /**
   * Saves a confirmed grievance record to Firestore
   */
  public async createGrievance(
    workerUid: string,
    record: Omit<GrievanceRecord, 'id' | 'workerUid' | 'createdAt' | 'updatedAt'>
  ): Promise<GrievanceRecord> {
    const authorityMap: Record<string, GrievanceAuthority> = {
      'Labour Commissioner / Conciliation Officer': 'labour_commissioner',
      'District Legal Services Authority (DLSA)': 'dlsa_legal_aid',
      'Employer / Principal Contractor': 'labour_commissioner',
    };

    const targetAuthority: GrievanceAuthority = authorityMap[record.recipientAuthority] || 'labour_commissioner';
    const now = new Date().toISOString();

    const created = await grievanceRepository.create(workerUid, {
      title: record.subject,
      targetAuthority,
      state: 'India',
      district: 'District',
      employerName: record.employerName,
      totalClaimPaise: Math.round((record.claimedAmountRupees || 0) * 100),
      discrepancyIds: record.discrepancyId ? [record.discrepancyId] : [],
      evidenceIds: record.evidenceIds || [],
      reportContent: record.letterContent,
      filingStatus: 'draft' as GrievanceStatus,
    });

    // Also persist extended fields
    const firestore = firebaseAdminService.getFirestore();
    const docRef = firestore.collection('workers').doc(workerUid).collection('grievances').doc(created.id);

    const extendedData: Partial<GrievanceRecord> = {
      employmentId: record.employmentId,
      discrepancyId: record.discrepancyId,
      evidenceIds: record.evidenceIds || [],
      grievanceType: record.grievanceType,
      recipientAuthority: record.recipientAuthority,
      language: record.language,
      subject: record.subject,
      letterContent: record.letterContent,
      workerName: record.workerName,
      employerName: record.employerName,
      workLocation: record.workLocation,
      claimedAmountRupees: record.claimedAmountRupees,
      evidenceReferences: record.evidenceReferences || [],
      statutoryCitations: record.statutoryCitations || [],
      status: record.status || 'draft',
      updatedAt: now,
    };

    await docRef.set(extendedData, { merge: true });

    return {
      id: created.id,
      workerUid,
      ...record,
      createdAt: created.createdAt,
      updatedAt: now,
    };
  }

  /**
   * List all grievances for a worker
   */
  public async listGrievances(workerUid: string): Promise<GrievanceRecord[]> {
    const firestore = firebaseAdminService.getFirestore();
    const snap = await firestore
      .collection('workers')
      .doc(workerUid)
      .collection('grievances')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    return snap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        workerUid,
        employmentId: d.employmentId || '',
        discrepancyId: d.discrepancyId,
        evidenceIds: d.evidenceIds || [],
        grievanceType: d.grievanceType || 'unpaid_wages',
        recipientAuthority: d.recipientAuthority || 'Labour Commissioner / Conciliation Officer',
        language: d.language || 'en',
        subject: d.subject || d.title || 'Grievance Draft',
        letterContent: d.letterContent || d.reportContent || '',
        workerName: d.workerName || 'Worker Friend',
        employerName: d.employerName || 'Employer',
        workLocation: d.workLocation,
        claimedAmountRupees: d.claimedAmountRupees !== undefined ? d.claimedAmountRupees : (d.totalClaimPaise || 0) / 100,
        evidenceReferences: d.evidenceReferences || [],
        statutoryCitations: d.statutoryCitations || [],
        status: d.status || 'draft',
        createdAt: d.createdAt || new Date().toISOString(),
        updatedAt: d.updatedAt || new Date().toISOString(),
      };
    });
  }

  /**
   * Get grievance by ID
   */
  public async getGrievanceById(workerUid: string, id: string): Promise<GrievanceRecord | null> {
    const firestore = firebaseAdminService.getFirestore();
    const doc = await firestore.collection('workers').doc(workerUid).collection('grievances').doc(id).get();
    if (!doc.exists) return null;

    const d = doc.data()!;
    return {
      id: doc.id,
      workerUid,
      employmentId: d.employmentId || '',
      discrepancyId: d.discrepancyId,
      evidenceIds: d.evidenceIds || [],
      grievanceType: d.grievanceType || 'unpaid_wages',
      recipientAuthority: d.recipientAuthority || 'Labour Commissioner / Conciliation Officer',
      language: d.language || 'en',
      subject: d.subject || d.title || 'Grievance Draft',
      letterContent: d.letterContent || d.reportContent || '',
      workerName: d.workerName || 'Worker Friend',
      employerName: d.employerName || 'Employer',
      workLocation: d.workLocation,
      claimedAmountRupees: d.claimedAmountRupees !== undefined ? d.claimedAmountRupees : (d.totalClaimPaise || 0) / 100,
      evidenceReferences: d.evidenceReferences || [],
      statutoryCitations: d.statutoryCitations || [],
      status: d.status || 'draft',
      createdAt: d.createdAt || new Date().toISOString(),
      updatedAt: d.updatedAt || new Date().toISOString(),
    };
  }

  /**
   * Update grievance
   */
  public async updateGrievance(
    workerUid: string,
    id: string,
    updates: Partial<GrievanceRecord>
  ): Promise<GrievanceRecord | null> {
    const firestore = firebaseAdminService.getFirestore();
    const docRef = firestore.collection('workers').doc(workerUid).collection('grievances').doc(id);
    const existing = await docRef.get();
    if (!existing.exists) return null;

    const now = new Date().toISOString();
    const dataToUpdate = {
      ...updates,
      updatedAt: now,
    };

    await docRef.set(dataToUpdate, { merge: true });
    return this.getGrievanceById(workerUid, id);
  }

  /**
   * Delete grievance
   */
  public async deleteGrievance(workerUid: string, id: string): Promise<boolean> {
    const firestore = firebaseAdminService.getFirestore();
    const docRef = firestore.collection('workers').doc(workerUid).collection('grievances').doc(id);
    const existing = await docRef.get();
    if (!existing.exists) return false;

    await docRef.delete();
    return true;
  }

  /**
   * Generate PDF buffer for a saved grievance
   */
  public async generatePdf(workerUid: string, id: string): Promise<Buffer> {
    const record = await this.getGrievanceById(workerUid, id);
    if (!record) {
      throw new Error('Grievance record not found');
    }

    return grievancePdfService.generatePdfBuffer({
      id: record.id,
      workerName: record.workerName,
      employerName: record.employerName,
      workLocation: record.workLocation,
      targetAuthority: record.recipientAuthority,
      subject: record.subject,
      reportContent: record.letterContent,
      totalClaimRupees: record.claimedAmountRupees || 0,
      statutoryCitations: record.statutoryCitations || [],
      evidenceReferences: record.evidenceReferences || [],
      language: record.language || 'en',
      createdAt: record.createdAt,
    });
  }
}

export const grievanceService = new GrievanceService();
