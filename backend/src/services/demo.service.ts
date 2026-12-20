/**
 * ShramShield AI - Isolated Evaluator Demo Sandbox Service
 * Phase 9.4.1: Ephemeral, strictly isolated demo worker sessions seeded with the
 * fictional Ramesh Kumar / Sunrise Construction scenario. Zero access to real worker data.
 */

import crypto from 'crypto';
import { firebaseAdminService } from './firebaseAdmin.service';
import {
  employmentRepository,
  attendanceRepository,
  paymentRepository,
  evidenceRepository,
  discrepancyRepository,
} from '../repositories/firestore.repository';

const DEMO_TTL_MS = 45 * 60 * 1000; // 45-minute automatic session expiration
const DEMO_EMAIL_DOMAIN = '@demo.shramshield.invalid';

export interface DemoSessionInfo {
  demoUid: string;
  customToken: string;
  expiresAt: string;
  employmentId: string;
  scenario: {
    workerName: string;
    employerName: string;
    occupation: string;
    location: string;
    dailyRateRupees: number;
    regularHoursPerDay: number;
    overtimeRateRupees: number;
    totalDays: number;
    totalRegularHours: number;
    totalOvertimeHours: number;
    expectedWagesRupees: number;
    receivedWagesRupees: number;
    promisedWagesRupees: number;
    outstandingShortfallRupees: number;
  };
}

export class DemoService {
  /**
   * Deletes all subcollections, worker doc, and Firebase Auth user for an isolated demo UID.
   * Refuses to delete any account that is not explicitly flagged as a demo session.
   */
  public async destroyDemoSession(demoUid: string): Promise<boolean> {
    const auth = firebaseAdminService.getAuth();
    const db = firebaseAdminService.getFirestore();

    // Safety guard: verify account is genuinely an isolated demo user before deleting
    let isDemoUser = false;
    try {
      const userRecord = await auth.getUser(demoUid);
      if (
        userRecord.customClaims?.isDemo === true ||
        (userRecord.email && userRecord.email.endsWith(DEMO_EMAIL_DOMAIN))
      ) {
        isDemoUser = true;
      }
    } catch {
      // User may already be deleted from Auth; check Firestore doc flag
      const snap = await db.collection('workers').doc(demoUid).get();
      if (snap.exists && snap.data()?.isDemo === true) {
        isDemoUser = true;
      }
    }

    if (!isDemoUser) {
      throw new Error('Forbidden: Cannot destroy a non-demo worker account.');
    }

    await this.wipeSubcollections(demoUid);
    await db.collection('workers').doc(demoUid).delete().catch(() => {});
    await auth.deleteUser(demoUid).catch(() => {});
    return true;
  }

  /**
   * Wipes only subcollections for a demo user (used for Restart Demo).
   */
  private async wipeSubcollections(uid: string): Promise<void> {
    const db = firebaseAdminService.getFirestore();
    const workerRef = db.collection('workers').doc(uid);
    const subcollections = [
      'employments',
      'attendance',
      'payments',
      'evidence',
      'discrepancies',
      'grievances',
      'conversations',
      '_idempotency',
    ];

    for (const sub of subcollections) {
      const snap = await workerRef.collection(sub).get();
      for (const doc of snap.docs) {
        if (sub === 'conversations') {
          const msgs = await doc.ref.collection('messages').get();
          for (const m of msgs.docs) {
            await m.ref.delete();
          }
        }
        await doc.ref.delete();
      }
    }
  }

  /**
   * Lazy cleanup of expired ephemeral demo sessions (> 45 minutes old).
   * Non-blocking; never touches real worker accounts.
   */
  public async cleanupExpiredDemoSessions(): Promise<number> {
    try {
      const db = firebaseAdminService.getFirestore();
      const nowIso = new Date().toISOString();
      const snap = await db
        .collection('workers')
        .where('isDemo', '==', true)
        .limit(15)
        .get();

      let cleaned = 0;
      for (const doc of snap.docs) {
        const data = doc.data();
        if (data.demoExpiresAt && data.demoExpiresAt < nowIso) {
          await this.destroyDemoSession(doc.id).catch(() => {});
          cleaned += 1;
        }
      }
      return cleaned;
    } catch {
      return 0;
    }
  }

  /**
   * Seeds the exact fictional Ramesh Kumar / Sunrise Construction scenario:
   * - Worker: Ramesh Kumar (Construction Worker, Mumbai, Maharashtra)
   * - Employer: Sunrise Construction
   * - Agreed daily wage: ₹800, 8h/day, agreed overtime: ₹150/hr
   * - 6 working days -> 48 regular hours (₹4,800) + 4 overtime hours (₹600) = ₹5,400 expected
   * - Actual received: ₹3,000 | Promised not received: ₹1,000 | Outstanding shortfall: ₹2,400
   */
  public async seedFictionalScenario(demoUid: string, expiresAt: string): Promise<string> {
    const db = firebaseAdminService.getFirestore();
    const now = new Date().toISOString();

    // 1. Seed worker profile (root Firestore schema)
    await db.collection('workers').doc(demoUid).set({
      uid: demoUid,
      fullName: 'Ramesh Kumar',
      preferredLanguage: 'en',
      state: 'Maharashtra',
      district: 'Mumbai',
      occupation: 'Construction Worker',
      phone: '9000000000',
      experienceYears: 5,
      isDemo: true,
      demoExpiresAt: expiresAt,
      createdAt: now,
      updatedAt: now,
    });

    // 2. Seed Employment Agreement
    const emp = await employmentRepository.create(demoUid, {
      employerName: 'Sunrise Construction',
      workplaceName: 'Sunrise Tower Site, Andheri',
      workplaceState: 'Maharashtra',
      workplaceDistrict: 'Mumbai',
      occupation: 'Construction Worker',
      wageType: 'daily',
      agreedRatePaise: 80000, // ₹800/day
      standardHoursPerDay: 8,
      overtimeRatePaise: 15000, // ₹150/hour
      startDate: '2026-12-07',
      status: 'active',
      verificationStatus: 'worker_confirmed',
    });

    // 3. Seed 6 working days: 48 regular hrs + 4 overtime hrs
    const days = [
      { workDate: '2026-12-07', regularHours: 8, overtimeHours: 0, notes: '[Demo] Day 1 regular shift at Sunrise Tower Site' },
      { workDate: '2026-12-08', regularHours: 8, overtimeHours: 1, notes: '[Demo] Day 2 shift + 1 hr concrete pouring overtime' },
      { workDate: '2026-12-09', regularHours: 8, overtimeHours: 1, notes: '[Demo] Day 3 shift + 1 hr evening overtime' },
      { workDate: '2026-12-10', regularHours: 8, overtimeHours: 0, notes: '[Demo] Day 4 regular shift' },
      { workDate: '2026-12-11', regularHours: 8, overtimeHours: 2, notes: '[Demo] Day 5 shift + 2 hrs urgent slab overtime' },
      { workDate: '2026-12-12', regularHours: 8, overtimeHours: 0, notes: '[Demo] Day 6 regular shift' },
    ];

    const attendanceIds: string[] = [];
    for (const d of days) {
      const att = await attendanceRepository.create(demoUid, {
        employmentId: emp.id,
        workDate: d.workDate,
        regularHours: d.regularHours,
        overtimeHours: d.overtimeHours,
        status: 'present',
        siteName: 'Sunrise Tower Site, Andheri',
        contractorName: 'Sunrise Construction',
        notes: d.notes,
        verificationStatus: 'worker_confirmed',
      });
      attendanceIds.push(att.id);
    }

    // 4. Seed Payments: ₹3,000 received (partial) + ₹1,000 promised (pending, NOT counted as received)
    const receivedPay = await paymentRepository.create(demoUid, {
      employmentId: emp.id,
      paymentDate: '2026-12-13',
      periodStartDate: '2026-12-07',
      periodEndDate: '2026-12-12',
      amountDuePaise: 540000,
      amountPaidPaise: 300000, // ₹3,000 actually received
      deductionsPaise: 0,
      paymentMode: 'upi',
      paymentStatus: 'partial',
      payerName: 'Sunrise Construction',
      isPromisedPayment: false,
      notes: '[Demo] Partial UPI settlement received for Dec 7–12 work week',
      verificationStatus: 'worker_confirmed',
    });

    const promisedPay = await paymentRepository.create(demoUid, {
      employmentId: emp.id,
      paymentDate: '2026-12-15',
      periodStartDate: '2026-12-07',
      periodEndDate: '2026-12-12',
      amountDuePaise: 100000,
      amountPaidPaise: 100000, // ₹1,000 promised, NOT received
      deductionsPaise: 0,
      paymentMode: 'unpaid',
      paymentStatus: 'pending',
      payerName: 'Sunrise Construction',
      isPromisedPayment: true,
      notes: '[Demo] Contractor promised ₹1,000 by Friday — not yet received',
      verificationStatus: 'worker_confirmed',
    });

    // 5. Seed Preloaded Illustrative Evidence Metadata (zero binary stored)
    const demoHash = crypto
      .createHash('sha256')
      .update('SHRAMSHIELD_DEMO_WAGE_SLIP_RAMESH_KUMAR_SUNRISE_CONSTRUCTION_2026_12_13')
      .digest('hex');

    await evidenceRepository.create(demoUid, {
      evidenceType: 'wage_slip',
      source: 'file_upload',
      originalFileName: 'demo_sunrise_wage_slip_dec2026.png',
      mimeType: 'image/png',
      fileSizeBytes: 24510,
      sha256Hash: demoHash,
      retentionPolicy: 'in_memory_only_no_binary_stored',
      documentLegibility: 'legible',
      confidence: 'high',
      isEmploymentRelated: true,
      rawOcrSnippet:
        '[Preloaded Illustrative Demo Metadata] SUNRISE CONSTRUCTION — Worker: Ramesh Kumar — Period: 07-12-2026 to 12-12-2026 (6 days, 4h OT) — Agreed: ₹800/day, OT ₹150/hr — Paid via UPI: ₹3,000 — Promised: ₹1,000.',
      aiExtractedData: {
        employerName: 'Sunrise Construction',
        workerName: 'Ramesh Kumar',
        workLocation: 'Mumbai, Maharashtra',
        daysWorked: 6,
        overtimeHours: 4,
        wageRatePaise: 80000,
        paidAmountPaise: 300000,
      },
      workerConfirmedData: {
        employerName: 'Sunrise Construction',
        workerName: 'Ramesh Kumar',
        workLocation: 'Mumbai, Maharashtra',
        daysWorked: 6,
        overtimeHours: 4,
        wageRateRupees: 800,
        paidAmountRupees: 3000,
      },
      employmentId: emp.id,
      attendanceIds: attendanceIds.slice(0, 2),
      paymentIds: [receivedPay.id],
      workerNotes: '[Preloaded Demo Example] Worker holds original slip; SHA-256 hash stored for file integrity identification only.',
      verificationStatus: 'worker_confirmed',
      confirmedAt: new Date().toISOString(),
    });

    // 6. Seed Preloaded Discrepancy Alert (matches deterministic calculation: ₹5,400 - ₹3,000 = ₹2,400)
    await discrepancyRepository.create(demoUid, {
      employmentId: emp.id,
      periodStartDate: '2026-12-07',
      periodEndDate: '2026-12-12',
      discrepancyType: 'unpaid_wages',
      calculatedStatutoryDuePaise: 540000,
      actualDisbursedPaise: 300000,
      shortfallPaise: 240000,
      severity: 'high',
      status: 'detected',
      title: 'Potential Underpayment of ₹2,400',
      description:
        'Expected net wages from worker-confirmed terms total ₹5,400 (₹4,800 regular + ₹600 overtime), while confirmed received payments total ₹3,000, leaving an estimated outstanding balance of ₹2,400. A separate ₹1,000 promise is tracked as pending and not counted as received.',
      sourceRecordIds: {
        employmentId: emp.id,
        attendanceIds,
        paymentIds: [receivedPay.id, promisedPay.id],
      },
      aiExplanation: {
        en: '[Preloaded Illustrative Summary] Based on your 6 confirmed workdays (48 regular hours at ₹800/day = ₹4,800) plus 4 overtime hours at ₹150/hr (₹600), your agreed total is ₹5,400. You received ₹3,000, leaving ₹2,400 unpaid. The ₹1,000 promised by the contractor is tracked separately as pending and does not reduce the ₹2,400 balance until actually received.',
        hi: '[उदाहरण डेमो सारांश] आपके 6 कार्य दिवसों (₹800/दिन = ₹4,800) और 4 घंटे ओवरटाइम (₹150/घंटा = ₹600) के अनुसार कुल तय मज़दूरी ₹5,400 है। आपको ₹3,000 प्राप्त हुए हैं, इसलिए ₹2,400 बकाया हैं। ₹1,000 का वादा लंबित के रूप में अलग से दर्ज है और भुगतान मिलने तक प्राप्त राशि में नहीं गिना जाता।',
        mr: '[उदाहरण डेमो सारांश] तुमच्या ६ कामाच्या दिवसांनुसार (₹८००/दिवस = ₹४,८००) आणि ४ तास ओव्हरटाइमनुसार (₹१५०/तास = ₹६००) एकूण ठरलेली मजुरी ₹५,४०० आहे. तुम्हाला ₹३,००० मिळाले आहेत, त्यामुळे ₹२,४०० थकीत आहेत. ₹१,००० चे आश्वासन प्रलंबित म्हणून वेगळे नोंदवले आहे.',
      },
      suggestedActions: {
        en: [
          'Review your 6 attendance entries and payment receipts in Employment Records.',
          'Run live Wage Protection recalculation to verify the ₹2,400 deterministic breakdown.',
          'Generate a reviewable grievance draft PDF in English, Hindi, or Marathi.',
        ],
        hi: [
          'रोज़गार रिकॉर्ड में अपनी 6 दिनों की उपस्थिति और भुगतान प्रविष्टियों की जांच करें।',
          '₹2,400 के सटीक विवरण के लिए वेज प्रोटेक्शन ऑडिट चलाएं।',
          'अंग्रेज़ी, हिंदी या मराठी में शिकायत ड्राफ्ट पीडीएफ तैयार करें।',
        ],
        mr: [
          'रोजगार नोंदींमध्ये तुमची ६ दिवसांची हजेरी आणि पेमेंट नोंदी तपासा.',
          '₹२,४०० च्या अचूक हिशोबासाठी वेज प्रोटेक्शन ऑडिट चालवा.',
          'इंग्रजी, हिंदी किंवा मराठीमध्ये तक्रार मसुदा PDF तयार करा.',
        ],
      },
    });

    return emp.id;
  }

  /**
   * Starts a fresh isolated demo session with an ephemeral Firebase Auth user + custom token.
   */
  public async startDemoSession(): Promise<DemoSessionInfo> {
    // Non-blocking cleanup of stale expired demo sessions
    this.cleanupExpiredDemoSessions().catch(() => {});

    const auth = firebaseAdminService.getAuth();
    const randomId = crypto.randomBytes(6).toString('hex');
    const demoEmail = `demo_${Date.now()}_${randomId}${DEMO_EMAIL_DOMAIN}`;
    const demoPassword = crypto.randomBytes(18).toString('base64url');
    const expiresAt = new Date(Date.now() + DEMO_TTL_MS).toISOString();

    const userRecord = await auth.createUser({
      email: demoEmail,
      password: demoPassword,
      displayName: 'Ramesh Kumar (Demo)',
    });

    await auth.setCustomUserClaims(userRecord.uid, {
      isDemo: true,
      demoExpiresAt: expiresAt,
    });

    const employmentId = await this.seedFictionalScenario(userRecord.uid, expiresAt);
    const customToken = await auth.createCustomToken(userRecord.uid, { isDemo: true });

    return {
      demoUid: userRecord.uid,
      customToken,
      expiresAt,
      employmentId,
      scenario: {
        workerName: 'Ramesh Kumar',
        employerName: 'Sunrise Construction',
        occupation: 'Construction Worker',
        location: 'Mumbai, Maharashtra',
        dailyRateRupees: 800,
        regularHoursPerDay: 8,
        overtimeRateRupees: 150,
        totalDays: 6,
        totalRegularHours: 48,
        totalOvertimeHours: 4,
        expectedWagesRupees: 5400,
        receivedWagesRupees: 3000,
        promisedWagesRupees: 1000,
        outstandingShortfallRupees: 2400,
      },
    };
  }

  /**
   * Resets an active demo user's sandbox back to the pristine fictional scenario.
   */
  public async restartDemoSession(demoUid: string): Promise<{ employmentId: string; expiresAt: string }> {
    const auth = firebaseAdminService.getAuth();
    const userRecord = await auth.getUser(demoUid);
    const isDemo =
      userRecord.customClaims?.isDemo === true ||
      Boolean(userRecord.email && userRecord.email.endsWith(DEMO_EMAIL_DOMAIN));

    if (!isDemo) {
      throw new Error('Forbidden: Restart is only allowed for isolated demo sessions.');
    }

    const expiresAt = new Date(Date.now() + DEMO_TTL_MS).toISOString();
    await this.wipeSubcollections(demoUid);
    const employmentId = await this.seedFictionalScenario(demoUid, expiresAt);
    return { employmentId, expiresAt };
  }
}

export const demoService = new DemoService();
