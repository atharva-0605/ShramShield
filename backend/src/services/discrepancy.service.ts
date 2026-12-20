/**
 * ShramShield AI - Wage Discrepancy & AI Explanation Service
 * Stage 5: Intelligent Wage Protection & Multilingual Explanation
 */

import { discrepancyRepository } from '../repositories/firestore.repository';
import { wageCalculationService } from './wageCalculation.service';
import { geminiService } from './gemini.service';
import {
  WageDiscrepancy,
  DiscrepancyType,
  DiscrepancySeverity,
} from '../types/schema.types';
import {
  WageCalculationQuery,
  WageCalculationResult,
} from '../types/wageCalculation.types';

export interface DetectedDiscrepancyItem {
  id?: string;
  discrepancyType: DiscrepancyType;
  title: string;
  description: string;
  calculatedStatutoryDuePaise: number;
  actualDisbursedPaise: number;
  shortfallPaise: number;
  severity: DiscrepancySeverity;
  status: 'detected';
  periodStartDate: string;
  periodEndDate: string;
  employmentId: string;
  sourceRecordIds: {
    employmentId: string;
    attendanceIds: string[];
    paymentIds: string[];
  };
  aiExplanation?: {
    en: string;
    hi: string;
    mr: string;
  };
  suggestedActions?: {
    en: string[];
    hi: string[];
    mr: string[];
  };
}

export interface DiscrepancyDetectionResponse {
  calculation: WageCalculationResult;
  discrepancies: WageDiscrepancy[];
}

export class DiscrepancyService {
  /**
   * Run deterministic calculation, detect discrepancies, generate AI multilingual explanation,
   * and persist non-duplicate discrepancy alerts under workers/{uid}/discrepancies.
   */
  public async detectAndPersistDiscrepancies(
    workerUid: string,
    query: WageCalculationQuery
  ): Promise<DiscrepancyDetectionResponse> {
    const cleanUid = workerUid.trim();

    // 1. Run deterministic wage calculation
    const calc = await wageCalculationService.calculateWages(cleanUid, query);

    // 2. Identify potential discrepancies deterministically
    const rawDetected: DetectedDiscrepancyItem[] = [];

    // A. Potential Underpayment / Unpaid Wages
    if (calc.breakdown.outstandingBalancePaise > 0) {
      const shortfallPaise = calc.breakdown.outstandingBalancePaise;
      const severity: DiscrepancySeverity = shortfallPaise >= 100000 ? 'high' : 'medium';
      rawDetected.push({
        discrepancyType: 'unpaid_wages',
        title: `Potential Underpayment of ₹${calc.breakdown.outstandingBalanceRupees.toLocaleString('en-IN')}`,
        description: `Net wages due for the period are ₹${calc.breakdown.expectedNetWagesRupees.toLocaleString('en-IN')}, but confirmed received payments total ₹${calc.breakdown.actualPaymentsRupees.toLocaleString('en-IN')}, leaving an unpaid balance of ₹${calc.breakdown.outstandingBalanceRupees.toLocaleString('en-IN')}.`,
        calculatedStatutoryDuePaise: calc.breakdown.expectedNetWagesPaise,
        actualDisbursedPaise: calc.breakdown.actualPaymentsPaise,
        shortfallPaise,
        severity,
        status: 'detected',
        periodStartDate: calc.period.startDate,
        periodEndDate: calc.period.endDate,
        employmentId: calc.employmentId,
        sourceRecordIds: {
          employmentId: calc.employmentId,
          attendanceIds: calc.sourceRecordIds.attendanceIds,
          paymentIds: calc.sourceRecordIds.paymentIds,
        },
      });
    }

    // B. Uncompensated Overtime
    if (calc.attendanceSummary.totalOvertimeHours > 0 && calc.breakdown.overtimeWagesPaise === 0) {
      rawDetected.push({
        discrepancyType: 'unpaid_overtime',
        title: `Uncompensated Overtime (${calc.attendanceSummary.totalOvertimeHours} hrs logged)`,
        description: `${calc.attendanceSummary.totalOvertimeHours} hours of overtime work were confirmed in attendance logs, but no overtime compensation was disbursed because no separate overtime rate was agreed upon.`,
        calculatedStatutoryDuePaise: 0,
        actualDisbursedPaise: 0,
        shortfallPaise: 0,
        severity: 'medium',
        status: 'detected',
        periodStartDate: calc.period.startDate,
        periodEndDate: calc.period.endDate,
        employmentId: calc.employmentId,
        sourceRecordIds: {
          employmentId: calc.employmentId,
          attendanceIds: calc.sourceRecordIds.attendanceIds,
          paymentIds: calc.sourceRecordIds.paymentIds,
        },
      });
    }

    // C. Pending vs Overdue Promised Payments Not Yet Received (Never double-counted on top of outstandingBalancePaise)
    if (calc.breakdown.pendingPaymentsPaise > 0) {
      const todayIso = new Date().toISOString().split('T')[0];
      const promisedLogs = calc.itemizedLogs.paymentLogs.filter((p) => p.isPromised);
      const hasOverduePromise = promisedLogs.some((p) => Boolean(p.paymentDate) && p.paymentDate < todayIso);
      const alreadyCapturedInShortfall = calc.breakdown.outstandingBalancePaise > 0;
      const promiseLabel = hasOverduePromise ? 'Overdue Promised Payment' : 'Pending Promised Payment (Not Received)';
      const shortfallNote = alreadyCapturedInShortfall
        ? `This ₹${calc.breakdown.pendingPaymentsRupees.toLocaleString('en-IN')} promise is tracked separately — it is NOT counted as received wages and is NOT added on top of your ₹${calc.breakdown.outstandingBalanceRupees.toLocaleString('en-IN')} outstanding shortfall.`
        : `These ₹${calc.breakdown.pendingPaymentsRupees.toLocaleString('en-IN')} promised funds have not yet been received and do not constitute settled wages.`;

      rawDetected.push({
        discrepancyType: 'delayed_payment',
        title: `${promiseLabel}: ₹${calc.breakdown.pendingPaymentsRupees.toLocaleString('en-IN')}`,
        description: `${shortfallNote}`,
        calculatedStatutoryDuePaise: calc.breakdown.pendingPaymentsPaise,
        actualDisbursedPaise: 0,
        // Never double-count promised amount as an additional shortfall when unpaid balance already captures it
        shortfallPaise: alreadyCapturedInShortfall ? 0 : calc.breakdown.pendingPaymentsPaise,
        severity: hasOverduePromise && calc.breakdown.pendingPaymentsPaise >= 100000 ? 'high' : 'medium',
        status: 'detected',
        periodStartDate: calc.period.startDate,
        periodEndDate: calc.period.endDate,
        employmentId: calc.employmentId,
        sourceRecordIds: {
          employmentId: calc.employmentId,
          attendanceIds: calc.sourceRecordIds.attendanceIds,
          paymentIds: calc.sourceRecordIds.paymentIds,
        },
      });
    }

    // D. Recorded Deductions
    if (calc.breakdown.deductionsPaise > 0) {
      rawDetected.push({
        discrepancyType: 'unlawful_deduction',
        title: `Wage Deductions Recorded: ₹${calc.breakdown.deductionsRupees.toLocaleString('en-IN')}`,
        description: `Deductions totaling ₹${calc.breakdown.deductionsRupees.toLocaleString('en-IN')} were deducted from the worker's earnings during this period. Verify whether these were mutually agreed or lawful.`,
        calculatedStatutoryDuePaise: calc.breakdown.deductionsPaise,
        actualDisbursedPaise: 0,
        shortfallPaise: calc.breakdown.deductionsPaise,
        severity: 'medium',
        status: 'detected',
        periodStartDate: calc.period.startDate,
        periodEndDate: calc.period.endDate,
        employmentId: calc.employmentId,
        sourceRecordIds: {
          employmentId: calc.employmentId,
          attendanceIds: calc.sourceRecordIds.attendanceIds,
          paymentIds: calc.sourceRecordIds.paymentIds,
        },
      });
    }

    // 3. Generate Multilingual AI Explanations for Detected Discrepancies
    for (const item of rawDetected) {
      const explanations = await this.generateMultilingualExplanation(item, calc);
      item.aiExplanation = explanations.explanation;
      item.suggestedActions = explanations.actions;
    }

    // 4. Retrieve Existing Discrepancies to Prevent Duplicates
    const existingResult = await discrepancyRepository.list(cleanUid, { limit: 100 });
    const existingItems = existingResult.items.filter(
      (d) => d.employmentId === calc.employmentId && d.status === 'detected'
    );

    const savedDiscrepancies: WageDiscrepancy[] = [];

    for (const detected of rawDetected) {
      // Find matching duplicate by employmentId, discrepancyType, and period
      const match = existingItems.find(
        (e) =>
          e.discrepancyType === detected.discrepancyType &&
          e.periodStartDate === detected.periodStartDate &&
          e.periodEndDate === detected.periodEndDate
      );

      if (match) {
        // Update existing record
        const updated = await discrepancyRepository.update(cleanUid, match.id, {
          calculatedStatutoryDuePaise: detected.calculatedStatutoryDuePaise,
          actualDisbursedPaise: detected.actualDisbursedPaise,
          shortfallPaise: detected.shortfallPaise,
          severity: detected.severity,
          title: detected.title,
          description: detected.description,
          sourceRecordIds: detected.sourceRecordIds,
          aiExplanation: detected.aiExplanation,
          suggestedActions: detected.suggestedActions,
        });
        savedDiscrepancies.push(updated);
      } else {
        // Create new record
        const created = await discrepancyRepository.create(cleanUid, {
          employmentId: detected.employmentId,
          periodStartDate: detected.periodStartDate,
          periodEndDate: detected.periodEndDate,
          discrepancyType: detected.discrepancyType,
          calculatedStatutoryDuePaise: detected.calculatedStatutoryDuePaise,
          actualDisbursedPaise: detected.actualDisbursedPaise,
          shortfallPaise: detected.shortfallPaise,
          severity: detected.severity,
          status: 'detected',
          title: detected.title,
          description: detected.description,
          sourceRecordIds: detected.sourceRecordIds,
          aiExplanation: detected.aiExplanation,
          suggestedActions: detected.suggestedActions,
        });
        savedDiscrepancies.push(created);
      }
    }

    return {
      calculation: calc,
      discrepancies: savedDiscrepancies,
    };
  }

  /**
   * List all saved discrepancies for a worker, optionally filtered by employmentId
   */
  public async listDiscrepancies(
    workerUid: string,
    employmentId?: string
  ): Promise<WageDiscrepancy[]> {
    const cleanUid = workerUid.trim();
    const result = await discrepancyRepository.list(cleanUid, { limit: 100 });
    let items = result.items;
    if (employmentId) {
      items = items.filter((d) => d.employmentId === employmentId.trim());
    }
    return items;
  }

  /**
   * Resolve an existing discrepancy
   */
  public async resolveDiscrepancy(
    workerUid: string,
    discrepancyId: string
  ): Promise<WageDiscrepancy> {
    const cleanUid = workerUid.trim();
    return await discrepancyRepository.update(cleanUid, discrepancyId.trim(), {
      status: 'resolved',
      resolvedAt: new Date().toISOString(),
    });
  }

  /**
   * Generate multilingual explanation (English, Hindi, Marathi) using Gemini, with robust fallbacks
   */
  private async generateMultilingualExplanation(
    item: DetectedDiscrepancyItem,
    calc: WageCalculationResult
  ): Promise<{
    explanation: { en: string; hi: string; mr: string };
    actions: { en: string[]; hi: string[]; mr: string[] };
  }> {
    // Default deterministic fallback
    const fallback = this.getDeterministicFallback(item, calc);

    try {
      if (!geminiService.isConfigured()) {
        return fallback;
      }

      const prompt = `You are a compassionate, clear wage protection advisor for informal workers in India.
Explain the following detected wage discrepancy in simple terms and suggest practical next steps.

CRITICAL INSTRUCTIONS:
- DO NOT calculate or modify any financial amounts. Use only the provided numbers.
- DO NOT claim definitive legal violations or make legal accusations; explain as potential shortfall based on worker records.
- Provide explanations and practical action items in 3 languages: English, Hindi (Devanagari script), and Marathi (Devanagari script).
- Output strictly valid JSON matching the requested schema.

Discrepancy Details:
- Type: ${item.discrepancyType}
- Title: ${item.title}
- Employer: ${calc.employerName}
- Period: ${item.periodStartDate} to ${item.periodEndDate}
- Expected Net Wages: ₹${calc.breakdown.expectedNetWagesRupees}
- Received Wages: ₹${calc.breakdown.actualPaymentsRupees}
- Shortfall / Balance: ₹${(item.shortfallPaise / 100).toFixed(2)}
- Overtime Hours: ${calc.attendanceSummary.totalOvertimeHours}
- Deductions: ₹${calc.breakdown.deductionsRupees}

Respond ONLY with this JSON structure:
{
  "explanation": {
    "en": "concise explanation in English (2-3 sentences)",
    "hi": "concise explanation in Hindi Devanagari (2-3 sentences)",
    "mr": "concise explanation in Marathi Devanagari (2-3 sentences)"
  },
  "actions": {
    "en": ["step 1", "step 2", "step 3"],
    "hi": ["step 1 in Hindi", "step 2 in Hindi", "step 3 in Hindi"],
    "mr": ["step 1 in Marathi", "step 2 in Marathi", "step 3 in Marathi"]
  }
}`;

      const rawResponse = await geminiService.generateText(prompt, {
        temperature: 0.2,
        maxOutputTokens: 1024,
        timeoutMs: 8000,
      });

      // Extract JSON from response
      const cleaned = rawResponse.replace(/```json\s*|\s*```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (
        parsed?.explanation?.en &&
        parsed?.explanation?.hi &&
        parsed?.explanation?.mr &&
        Array.isArray(parsed?.actions?.en)
      ) {
        return {
          explanation: {
            en: String(parsed.explanation.en),
            hi: String(parsed.explanation.hi),
            mr: String(parsed.explanation.mr),
          },
          actions: {
            en: parsed.actions.en.map(String),
            hi: (parsed.actions.hi || parsed.actions.en).map(String),
            mr: (parsed.actions.mr || parsed.actions.en).map(String),
          },
        };
      }
    } catch {
      // Graceful fallback on timeout or JSON parse failure
    }

    return fallback;
  }

  /**
   * Deterministic multilingual text fallbacks ensuring zero latency failure
   */
  private getDeterministicFallback(
    item: DetectedDiscrepancyItem,
    calc: WageCalculationResult
  ): {
    explanation: { en: string; hi: string; mr: string };
    actions: { en: string[]; hi: string[]; mr: string[] };
  } {
    const shortfallRs = (item.shortfallPaise / 100).toLocaleString('en-IN');

    if (item.discrepancyType === 'unpaid_wages') {
      return {
        explanation: {
          en: `According to your attendance records with ${calc.employerName}, you earned ₹${calc.breakdown.expectedNetWagesRupees.toLocaleString('en-IN')} between ${item.periodStartDate} and ${item.periodEndDate}, but only ₹${calc.breakdown.actualPaymentsRupees.toLocaleString('en-IN')} was paid. There is a potential shortfall of ₹${shortfallRs}.`,
          hi: `${calc.employerName} के साथ आपके उपस्थिति रिकॉर्ड के अनुसार, आपने ${item.periodStartDate} से ${item.periodEndDate} के बीच ₹${calc.breakdown.expectedNetWagesRupees.toLocaleString('en-IN')} कमाए, लेकिन केवल ₹${calc.breakdown.actualPaymentsRupees.toLocaleString('en-IN')} का भुगतान हुआ। ₹${shortfallRs} का बकाया है।`,
          mr: `${calc.employerName} यांच्याकडील आपल्या हजेरी नोंदीनुसार, आपण ${item.periodStartDate} ते ${item.periodEndDate} दरम्यान ₹${calc.breakdown.expectedNetWagesRupees.toLocaleString('en-IN')} कमावले, पण फक्त ₹${calc.breakdown.actualPaymentsRupees.toLocaleString('en-IN')} दिले गेले. ₹${shortfallRs} बाकी आहे.`,
        },
        actions: {
          en: [
            'Request a written wage slip or payment receipt from the contractor/employer.',
            'Keep your daily work diary, attendance notes, and WhatsApp messages safe.',
            'Politely present this record summary to your contractor for clarification.',
          ],
          hi: [
            'ठेकेदार/नियोक्ता से लिखित वेतन पर्ची या भुगतान रसीद मांगें।',
            'अपनी दैनिक कार्य डायरी, उपस्थिति नोट्स और व्हाट्सएप संदेश सुरक्षित रखें।',
            'स्पष्टीकरण के लिए अपने ठेकेदार को यह रिकॉर्ड सारांश दिखाएं।',
          ],
          mr: [
            'कंत्राटदार/मालकाकडून लेखी पगार पावती मागा.',
            'तुमची कामाची नोंदवही आणि व्हॉट्सअॅप संदेश सुरक्षित ठेवा.',
            'स्पष्टीकरणासाठी कंत्राटदाराला हा सारांश दाखवा.',
          ],
        },
      };
    }

    if (item.discrepancyType === 'unpaid_overtime') {
      return {
        explanation: {
          en: `You logged ${calc.attendanceSummary.totalOvertimeHours} hours of overtime with ${calc.employerName}, but no overtime compensation was paid because no overtime rate was agreed upon.`,
          hi: `आपने ${calc.employerName} के साथ ${calc.attendanceSummary.totalOvertimeHours} घंटे ओवरटाइम काम दर्ज किया है, लेकिन कोई अतिरिक्त भुगतान नहीं मिला क्योंकि ओवरटाइम दर तय नहीं थी।`,
          mr: `आपण ${calc.employerName} यांच्याकडे ${calc.attendanceSummary.totalOvertimeHours} तास ओव्हरटाईम नोंदवला आहे, परंतु ओव्हरटाईम दर ठरवला नसल्यामुळे मोबदला मिळालेला नाही.`,
        },
        actions: {
          en: [
            'Ask the supervisor to clarify the agreed overtime hourly rate.',
            'Note down entry and exit timestamps for all overtime shifts.',
            'Keep muster roll or attendance register photos as evidence.',
          ],
          hi: [
            'पर्यवेक्षक से सहमत ओवरटाइम प्रति घंटा दर स्पष्ट करने को कहें।',
            'सभी ओवरटाइम पारियों के आने और जाने का समय नोट करें।',
            'सबूत के तौर पर मस्टर रोल या हाजिरी रजिस्टर की फोटो रखें।',
          ],
          mr: [
            'पर्यवेक्षकाकडे ओव्हरटाईमचा ठरलेला दर स्पष्ट करण्यास सांगा.',
            'ओव्हरटाईमच्या वेळेची नोंद ठेवा.',
            'हजेरी पत्रकाचा फोटो पुरावा म्हणून जतन करा.',
          ],
        },
      };
    }

    if (item.discrepancyType === 'delayed_payment') {
      return {
        explanation: {
          en: `An amount of ₹${shortfallRs} was promised by ${calc.employerName} but has not yet been deposited or handed over. Promised wages are not counted as settled earnings.`,
          hi: `${calc.employerName} द्वारा ₹${shortfallRs} का वादा किया गया था, लेकिन अभी तक नहीं दिया गया है। केवल वादा किए गए पैसे को प्राप्त भुगतान नहीं माना जाता।`,
          mr: `${calc.employerName} यांनी ₹${shortfallRs} देण्याचे आश्वासन दिले होते, परंतु अद्याप जमा केलेले नाही. केवळ आश्वासन दिलेली रक्कम मिळालेली मानली जात नाही.`,
        },
        actions: {
          en: [
            'Follow up with the contractor for the promised payment date.',
            'Record the date, time, and details of any payment promises.',
            'Do not sign a full settlement voucher until actual funds are received.',
          ],
          hi: [
            'वादा की गई भुगतान तिथि के बारे में ठेकेदार से संपर्क करें।',
            'भुगतान के किसी भी वादे की तारीख और समय नोट करें।',
            'वास्तविक राशि मिलने तक पूर्ण निपटान वाउचर पर हस्ताक्षर न करें।',
          ],
          mr: [
            'ठरलेल्या तारखेबाबत कंत्राटदाराकडे विचारणा करा.',
            'आश्वासन दिलेल्या संभाषणाची तारीख व वेळ नोंदवून ठेवा.',
            'रक्कम हातात मिळेपर्यंत पावतीवर सही करू नका.',
          ],
        },
      };
    }

    // Unlawful or recorded deductions
    return {
      explanation: {
        en: `Deductions of ₹${calc.breakdown.deductionsRupees.toLocaleString('en-IN')} were taken from your wages for ${calc.employerName}. Review whether these deductions were justified.`,
        hi: `${calc.employerName} के लिए आपके वेतन से ₹${calc.breakdown.deductionsRupees.toLocaleString('en-IN')} की कटौती की गई है। जांचें कि क्या यह कटौती उचित थी।`,
        mr: `${calc.employerName} यांच्याकडून तुमच्या पगारातून ₹${calc.breakdown.deductionsRupees.toLocaleString('en-IN')} ची कपात करण्यात आली आहे. ही कपात योग्य आहे का ते तपासा.`,
      },
      actions: {
        en: [
          'Ask for a written itemized breakdown of all deductions.',
          'Verify if tools, food, or advance deductions match actual receipts.',
          'Consult a trade union or legal aid helper if deductions are arbitrary.',
        ],
        hi: [
          'सभी कटौतियों का लिखित विवरण मांगें।',
          'जांचें कि क्या औजार, भोजन या अग्रिम कटौती वास्तविक खर्चों से मेल खाती है।',
          'यदि कटौती मनमानी है तो कानूनी सहायता या यूनियन से सलाह लें।',
        ],
        mr: [
          'कपातीचा लेखी तपशील मागा.',
          'अनाधिकृत कपात असल्यास कामगार संघटनेशी संपर्क साधा.',
        ],
      },
    };
  }
}

export const discrepancyService = new DiscrepancyService();
