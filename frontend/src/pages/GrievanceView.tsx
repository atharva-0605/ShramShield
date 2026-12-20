import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { grievanceService } from '../services/grievance.service';
import { recordsService } from '../services/records.service';
import { evidenceService } from '../services/evidence.service';
import { wagesService } from '../services/wages.service';
import type { EmploymentRecord } from '../types/records.types';
import type { SavedEvidenceItem } from '../types/evidence.types';
import type { WageDiscrepancyItem } from '../types/wageCalculation.types';
import type {
  GrievanceDraftResponse,
  GrievanceRecord,
  GrievanceType,
  RecipientAuthority,
} from '../types/grievance.types';
import {
  FileSignature,
  Download,
  Printer,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Scale,
  HelpCircle,
  Building2,
} from 'lucide-react';

interface GrievanceViewProps {
  onNavigate?: (view: string) => void;
}

export const GrievanceView: React.FC<GrievanceViewProps> = () => {
  const { profile, idToken, demoRefreshNonce } = useAuth();

  // Data states
  const [employments, setEmployments] = useState<EmploymentRecord[]>([]);
  const [evidenceList, setEvidenceList] = useState<SavedEvidenceItem[]>([]);
  const [discrepancies, setDiscrepancies] = useState<WageDiscrepancyItem[]>([]);
  const [savedGrievances, setSavedGrievances] = useState<GrievanceRecord[]>([]);

  // Selection states
  const [selectedEmploymentId, setSelectedEmploymentId] = useState<string>('');
  const [selectedDiscrepancyId, setSelectedDiscrepancyId] = useState<string>('');
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [grievanceType, setGrievanceType] = useState<GrievanceType>('unpaid_wages');
  const [recipientAuthority, setRecipientAuthority] = useState<RecipientAuthority>(
    'Labour Commissioner / Conciliation Officer'
  );
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [customNotes, setCustomNotes] = useState<string>('');

  // Draft review & edit states
  const [draft, setDraft] = useState<GrievanceDraftResponse | null>(null);
  const [editableSubject, setEditableSubject] = useState<string>('');
  const [editableContent, setEditableContent] = useState<string>('');
  const [editableClaimRupees, setEditableClaimRupees] = useState<number>(0);
  const [savedGrievanceId, setSavedGrievanceId] = useState<string | null>(null);

  // UI state
  const [, setLoadingInitial] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load language from profile
  useEffect(() => {
    if (profile?.preferredLanguage && ['en', 'hi', 'mr'].includes(profile.preferredLanguage)) {
      setLanguage(profile.preferredLanguage as 'en' | 'hi' | 'mr');
    }
  }, [profile]);

  // Load employments, evidence, and saved grievances on mount
  useEffect(() => {
    if (!idToken) return;
    const loadAll = async () => {
      setLoadingInitial(true);
      try {
        const [empRes, evRes, grievRes] = await Promise.all([
          recordsService.getEmployments(50, idToken).catch(() => ({ items: [] })),
          evidenceService.getEvidenceList().catch(() => ({ items: [] })),
          grievanceService.getGrievances().catch(() => []),
        ]);

        if (empRes.items && empRes.items.length > 0) {
          setEmployments(empRes.items);
          setSelectedEmploymentId(empRes.items[0].id);
        }
        if (evRes.items) {
          setEvidenceList(evRes.items);
        }
        setSavedGrievances(grievRes);
      } finally {
        setLoadingInitial(false);
      }
    };

    loadAll();
  }, [idToken, demoRefreshNonce]);

  // Load discrepancies when employment changes
  useEffect(() => {
    if (!selectedEmploymentId) return;

    wagesService
      .detectDiscrepancies({ employmentId: selectedEmploymentId })
      .then((res: { discrepancies?: WageDiscrepancyItem[] }) => {
        setDiscrepancies(res.discrepancies || []);
        if (res.discrepancies && res.discrepancies.length > 0) {
          setSelectedDiscrepancyId(res.discrepancies[0].id);
        } else {
          setSelectedDiscrepancyId('');
        }
      })
      .catch(() => {
        setDiscrepancies([]);
        setSelectedDiscrepancyId('');
      });
  }, [selectedEmploymentId]);

  const handleToggleEvidence = (id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerateDraft = async () => {
    if (!selectedEmploymentId) {
      setError('Please select an employment agreement first.');
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setGenerating(true);

    try {
      const result = await grievanceService.generateDraft({
        employmentId: selectedEmploymentId,
        discrepancyId: selectedDiscrepancyId || undefined,
        evidenceIds: selectedEvidenceIds,
        grievanceType,
        recipientAuthority,
        language,
        customNotes: customNotes.trim() || undefined,
      });

      setDraft(result);
      setEditableSubject(result.subject);
      setEditableContent(result.letterContent);
      setEditableClaimRupees(result.claimedAmountRupees);
      setSavedGrievanceId(null);
      setSuccessMessage('Grievance petition draft generated successfully. Review and edit below before saving or downloading.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate draft';
      setError(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveGrievance = async () => {
    if (!draft || !selectedEmploymentId) return;

    setSaving(true);
    setError(null);

    try {
      const emp = employments.find((e) => e.id === selectedEmploymentId);
      const saved = await grievanceService.createGrievance({
        employmentId: selectedEmploymentId,
        discrepancyId: selectedDiscrepancyId || undefined,
        evidenceIds: selectedEvidenceIds,
        grievanceType,
        recipientAuthority,
        language,
        subject: editableSubject,
        letterContent: editableContent,
        workerName: draft.workerName || profile?.fullName || 'Worker',
        employerName: emp?.employerName || draft.employerName || 'Employer',
        workLocation: emp ? `${emp.workplaceDistrict}, ${emp.workplaceState}` : draft.workLocation,
        claimedAmountRupees: editableClaimRupees,
        evidenceReferences: draft.evidenceReferences,
        statutoryCitations: draft.statutoryCitations,
        status: 'confirmed',
      });

      setSavedGrievanceId(saved.id);
      setSuccessMessage('Grievance petition draft successfully saved to your records!');

      // Refresh saved list
      const updatedList = await grievanceService.getGrievances();
      setSavedGrievances(updatedList);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save grievance';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async (id: string, subject: string) => {
    setDownloadingId(id);
    setError(null);
    try {
      const sanitized = subject.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
      await grievanceService.downloadPdf(id, `Grievance_${sanitized}.pdf`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to download PDF';
      setError(msg);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteGrievance = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this saved grievance draft?')) return;

    try {
      await grievanceService.deleteGrievance(id);
      setSavedGrievances((prev) => prev.filter((g) => g.id !== id));
      if (savedGrievanceId === id) {
        setSavedGrievanceId(null);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete grievance';
      setError(msg);
    }
  };

  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3.5 min-w-0">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 border border-indigo-200 shadow-2xs w-fit shrink-0">
              <FileSignature className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  AI Grievance &amp; Petition Drafter
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Drafts Only
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Draft professional, reviewable representation letters in English, Hindi, or Marathi using your confirmed work logs and deterministic wage shortfall calculations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                const el = document.getElementById('savedGrievancesSection');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Saved Petitions ({savedGrievances.length})</span>
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="font-bold text-rose-600 hover:text-rose-800">×</button>
          </div>
        )}

        {successMessage && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="font-bold text-emerald-600 hover:text-emerald-800">×</button>
          </div>
        )}
      </div>

      {/* Main Grid: Parameters Form & Draft Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Form Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Grievance Parameters</span>
            </h2>

            {/* Employment Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                1. Select Employer / Contract Agreement
              </label>
              {employments.length === 0 ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
                  No employment agreements found. Log an employment record first.
                </div>
              ) : (
                <select
                  value={selectedEmploymentId}
                  onChange={(e) => setSelectedEmploymentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-indigo-500"
                >
                  {employments.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employerName} ({emp.occupation} • ₹{emp.agreedRatePaise / 100}/{emp.wageType})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Grievance Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                2. Nature of Wage Dispute
              </label>
              <select
                value={grievanceType}
                onChange={(e) => setGrievanceType(e.target.value as GrievanceType)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-indigo-500"
              >
                <option value="unpaid_wages">Unpaid Wages / Non-Payment (Sec 17 Code on Wages)</option>
                <option value="delayed_payment">Delayed Payment (Sec 17 Code on Wages)</option>
                <option value="overtime_non_payment">Unpaid Overtime (Sec 14 Code on Wages)</option>
                <option value="unauthorized_deductions">Unauthorized Wage Deductions (Sec 18)</option>
                <option value="general_dispute">General Labour Dispute & Contractor Breach</option>
              </select>
            </div>

            {/* Target Authority */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                3. Addressed Authority / Entity
              </label>
              <select
                value={recipientAuthority}
                onChange={(e) => setRecipientAuthority(e.target.value as RecipientAuthority)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-indigo-500"
              >
                <option value="Labour Commissioner / Conciliation Officer">
                  Office of the Labour Commissioner / Conciliation Officer
                </option>
                <option value="District Legal Services Authority (DLSA)">
                  District Legal Services Authority (DLSA Free Legal Aid)
                </option>
                <option value="Employer / Principal Contractor">
                  Employer / Principal Contractor (Direct Amicable Notice)
                </option>
              </select>
            </div>

            {/* Discrepancy Selector (Always shown for consistent step 1-6 numbering) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                4. Linked Wage Discrepancy (Optional)
              </label>
              {discrepancies.length > 0 ? (
                <select
                  value={selectedDiscrepancyId}
                  onChange={(e) => setSelectedDiscrepancyId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-indigo-500"
                >
                  <option value="">None (Use Aggregate Wage Shortfall)</option>
                  {discrepancies.map((d) => (
                    <option key={d.id} value={d.id}>
                      ₹{d.shortfallPaise / 100} • {d.description ? `${d.description.substring(0, 45)}...` : 'Discrepancy'}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
                  No discrepancies saved yet. The draft will use your confirmed aggregate wage calculation (if available).
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                5. Letter Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    language === 'en'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    language === 'hi'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  हिंदी
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    language === 'mr'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  मराठी
                </button>
              </div>
            </div>

            {/* Supporting Evidence Multi-Select Checkboxes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between gap-2">
                <span>6. Reference Evidence Metadata ({selectedEvidenceIds.length} selected)</span>
                <span className="text-[10px] text-slate-500">Metadata &amp; SHA-256 hashes only</span>
              </label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Lists worker-confirmed metadata and integrity hashes in your draft — original files are not attached (bring your own copies when filing).
              </p>
              {evidenceList.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No evidence uploaded in vault.</p>
              ) : (
                <div className="max-h-36 overflow-y-auto space-y-1.5 border border-slate-200 rounded-xl p-2.5 bg-slate-50/50">
                  {evidenceList.map((ev) => (
                    <label
                      key={ev.id}
                      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEvidenceIds.includes(ev.id)}
                        onChange={() => handleToggleEvidence(ev.id)}
                        className="w-3.5 h-3.5 rounded text-amber-600 border-slate-300"
                      />
                      <span className="truncate text-slate-800 font-medium">{ev.originalFileName}</span>
                      <span className="ml-auto text-[10px] px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded-xs uppercase">
                        {ev.evidenceType.replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                7. Specific Notes / Context (Optional)
              </label>
              <textarea
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="e.g. Contractor promised payment on Friday but stopped answering calls..."
                rows={2}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-indigo-500"
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateDraft}
              disabled={generating || !selectedEmploymentId}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Drafting Grounded Petition with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Grievance Draft</span>
                </>
              )}
            </button>
          </div>

          {/* Official Grievance Channels Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-slate-600" />
              <span>Official Indian Grievance Channels</span>
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Once downloaded and signed, this draft can be presented at official portals or free legal aid desks:
            </p>
            <div className="space-y-2 pt-1">
              <a
                href="https://samadhan.labour.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-colors group"
              >
                <div>
                  <span className="font-semibold text-slate-800 block group-hover:text-indigo-700">
                    SAMADHAN Portal (Central Sphere)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Ministry of Labour online conciliation for Central Sphere establishments (State Sphere sites use respective State Labour Office)
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-700 shrink-0" />
              </a>

              <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                <span className="font-semibold text-slate-800 block">
                  NALSA / DLSA Legal Aid
                </span>
                <span className="text-[11px] text-slate-500 block">
                  National Helpline: <strong className="text-indigo-700">15100</strong> (Free legal aid subject to Section 12 eligibility &amp; Section 13 prima facie case)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Draft Preview, Edit & Export (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {draft ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Petition Letter Preview</h2>
                    <span className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 rounded-full border border-amber-200">
                      Editable Draft
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Review and customize all text. ShramShield AI never sends complaints automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleBrowserPrint}
                    className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                    title="Print / Save via Browser"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>
                  <button
                    onClick={handleSaveGrievance}
                    disabled={saving}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : savedGrievanceId ? 'Saved' : 'Save Draft'}</span>
                  </button>
                </div>
              </div>

              {/* Claim Amount Header Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Claimed Wage Shortfall
                  </span>
                  <div className="flex items-center gap-1 text-xl font-bold text-rose-700 mt-0.5">
                    <span>INR</span>
                    <input
                      type="number"
                      value={editableClaimRupees}
                      onChange={(e) => setEditableClaimRupees(parseFloat(e.target.value) || 0)}
                      className="w-32 bg-white px-2 py-0.5 text-base font-bold border border-slate-200 rounded-lg focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div className="text-right text-xs text-slate-500">
                  <p>Respondent: <strong className="text-slate-800">{draft.employerName}</strong></p>
                  <p>Petitioner: <strong className="text-slate-800">{draft.workerName}</strong></p>
                </div>
              </div>

              {/* Editable Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={editableSubject}
                  onChange={(e) => setEditableSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-indigo-500"
                />
              </div>

              {/* Editable Letter Body */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Petition Body Text
                </label>
                <textarea
                  value={editableContent}
                  onChange={(e) => setEditableContent(e.target.value)}
                  rows={14}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed font-sans text-slate-800 focus:bg-white focus:border-indigo-500"
                />
              </div>

              {/* Statutory Citations Badges */}
              {draft.statutoryCitations && draft.statutoryCitations.length > 0 && (
                <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl space-y-1.5">
                  <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-blue-700" />
                    <span>Cited Statutory Sections</span>
                  </span>
                  <ul className="text-xs text-blue-800 space-y-1">
                    {draft.statutoryCitations.map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-blue-500">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  Save to enable Grievance Draft PDF export with Unicode Devanagari rendering.
                </p>

                <div className="flex items-center gap-2">
                  {savedGrievanceId ? (
                    <button
                      onClick={() => handleDownloadPdf(savedGrievanceId, editableSubject)}
                      disabled={downloadingId === savedGrievanceId}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:bg-slate-200 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-xs"
                    >
                      <Download className="w-4 h-4" />
                      <span>{downloadingId === savedGrievanceId ? 'Generating PDF...' : 'Download Draft PDF'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveGrievance}
                      disabled={saving}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Save &amp; Enable PDF Download</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center text-amber-600 mb-4 shadow-xs">
                <FileSignature className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                No Grievance Draft Generated Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                Select an employer agreement on the left and click <strong>Generate Grievance Draft</strong>. Gemini will compose a grounded formal representation letter for your review.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Grievances History Section */}
      <div id="savedGrievancesSection" className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Saved Grievance Drafts</h2>
            <p className="text-xs text-slate-600">
              Access, review, print, or download Grievance Draft PDFs anytime.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold">
            {savedGrievances.length} Saved
          </span>
        </div>

        {savedGrievances.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No saved grievances found. Generate a draft above and save it to your records.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedGrievances.map((g) => (
              <div
                key={g.id}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      To: {g.recipientAuthority}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {g.subject}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    INR {Math.round(g.claimedAmountRupees || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {g.letterContent}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-xs">
                  <span className="text-[11px] text-slate-400">
                    {new Date(g.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDownloadPdf(g.id, g.subject)}
                      disabled={downloadingId === g.id}
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:border-rose-300 text-rose-700 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{downloadingId === g.id ? 'PDF...' : 'PDF'}</span>
                    </button>

                    <button
                      onClick={() => handleDeleteGrievance(g.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete saved draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Safety Notice Footer */}
      <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-950">Worker Representation & Voluntary Action Notice</p>
          <p className="text-amber-800 leading-relaxed">
            All generated grievances are worker-reviewed drafts. ShramShield AI does not act as an advocate, provide legal representation, or automatically dispatch correspondence to employers or government bodies. Workers maintain full agency to inspect, edit, sign, or deliver these drafts to relevant conciliation officers or DLSA free legal clinics.
          </p>
        </div>
      </div>
    </div>
  );
};
