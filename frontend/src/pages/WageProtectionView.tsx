import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsService } from '../services/records.service';
import { wagesService } from '../services/wages.service';
import type { EmploymentRecord } from '../types/records.types';
import type {
  WageCalculationResult,
  WageDiscrepancyItem,
} from '../types/wageCalculation.types';
import {
  ShieldAlert,
  Calendar,
  Clock,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Globe,
  ArrowRight,
  FileSpreadsheet,
  Check,
  ChevronDown,
  ChevronUp,
  FileSignature,
} from 'lucide-react';

interface WageProtectionViewProps {
  onNavigate?: (view: string) => void;
}

export const WageProtectionView: React.FC<WageProtectionViewProps> = ({ onNavigate }) => {
  const { idToken, profile, demoRefreshNonce } = useAuth();

  // State
  const [employments, setEmployments] = useState<EmploymentRecord[]>([]);
  const [selectedEmploymentId, setSelectedEmploymentId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [calculating, setCalculating] = useState<boolean>(false);
  const [calculationResult, setCalculationResult] = useState<WageCalculationResult | null>(null);
  const [discrepancies, setDiscrepancies] = useState<WageDiscrepancyItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | 'mr'>('en');
  const [showItemizedLogs, setShowItemizedLogs] = useState<boolean>(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Set default language from worker profile
  useEffect(() => {
    if (profile?.preferredLanguage) {
      if (['en', 'hi', 'mr'].includes(profile.preferredLanguage)) {
        setSelectedLang(profile.preferredLanguage as 'en' | 'hi' | 'mr');
      }
    }
  }, [profile]);

  // Load employments on mount
  useEffect(() => {
    if (idToken) {
      recordsService
        .getEmployments(50, idToken)
        .then((res) => {
          const list = res?.items || [];
          setEmployments(list);
          if (list.length > 0) {
            setSelectedEmploymentId(list[0].id);
          } else {
            setSelectedEmploymentId('');
            setCalculationResult(null);
            setDiscrepancies([]);
          }
        })
        .catch((err) => {
          console.error('Failed to load employments:', err);
          setErrorMessage('Could not load your employment agreements. Please verify connectivity.');
        })
        .finally(() => setLoading(false));
    }
  }, [idToken, demoRefreshNonce]);

  // Automatically calculate when selected employment changes
  useEffect(() => {
    if (selectedEmploymentId && idToken) {
      handleAuditWages(selectedEmploymentId);
    }
  }, [selectedEmploymentId, idToken]);

  const handleAuditWages = async (employmentIdToUse?: string) => {
    const empId = employmentIdToUse || selectedEmploymentId;
    if (!empId) {
      setErrorMessage('Please select an employment agreement to calculate wages.');
      return;
    }

    setCalculating(true);
    setErrorMessage(null);

    try {
      const response = await wagesService.detectDiscrepancies({
        employmentId: empId,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });

      setCalculationResult(response.calculation);
      setDiscrepancies(response.discrepancies);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Calculation failed';
      setErrorMessage(msg);
    } finally {
      setCalculating(false);
    }
  };

  const handleResolveDiscrepancy = async (id: string) => {
    setResolvingId(id);
    try {
      const updated = await wagesService.resolveDiscrepancy(id);
      setDiscrepancies((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: updated.status } : d))
      );
    } catch (err) {
      console.error('Failed to resolve discrepancy:', err);
    } finally {
      setResolvingId(null);
    }
  };

  const selectedEmployment = employments.find((e) => e.id === selectedEmploymentId);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-2xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Wage Protection &amp; Discrepancy Audit
                  </h1>
                  <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full whitespace-nowrap">
                    Deterministic Math
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Integer paise precision • Zero LLM arithmetic • Multilingual AI explanations
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
              Reconciles confirmed attendance, completed work units, and received payments against your agreed terms. Statutory minimum-wage schedule auditing is deferred.
            </p>
          </div>

          {/* Language Switcher for AI Explanations */}
          <div className="flex items-center gap-2 self-start md:self-auto bg-slate-50 border border-slate-200 p-1.5 rounded-xl">
            <Globe className="w-4 h-4 text-slate-500 ml-1.5" />
            <button
              onClick={() => setSelectedLang('en')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedLang === 'en'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setSelectedLang('hi')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedLang === 'hi'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setSelectedLang('mr')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedLang === 'mr'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Controls Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Employment Selector */}
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-500" />
              <span>Select Employment Agreement</span>
            </label>
            <select
              value={selectedEmploymentId}
              onChange={(e) => setSelectedEmploymentId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
              disabled={loading || employments.length === 0}
            >
              {employments.length === 0 ? (
                <option value="">No employment agreements found</option>
              ) : (
                employments.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.employerName} — {emp.occupation} ({emp.wageType}, ₹{(emp.agreedRatePaise / 100).toFixed(2)})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Start Date (Optional)</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>End Date (Optional)</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Action Button & Date Helper */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Full Period
            </button>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">
              {selectedEmployment
                ? `Agreed terms: ₹${(selectedEmployment.agreedRatePaise / 100).toFixed(2)} / ${selectedEmployment.wageType}`
                : 'Select an employer'}
            </span>
          </div>

          <button
            onClick={() => handleAuditWages()}
            disabled={calculating || !selectedEmploymentId}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${calculating ? 'animate-spin' : ''}`} />
            <span>{calculating ? 'Auditing Wages...' : 'Recalculate & Audit'}</span>
          </button>
        </div>
      </div>

      {/* Error Feedback */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-rose-800 text-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Wage Audit Notice</p>
            <p className="text-rose-700 text-xs mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main Results Section */}
      {calculationResult && (() => {
        const expectedPaise = calculationResult.breakdown.expectedNetWagesPaise;
        const receivedPaise = calculationResult.breakdown.actualPaymentsPaise;
        const shortfallPaise = calculationResult.breakdown.outstandingBalancePaise;
        const hasWorkedData =
          calculationResult.attendanceSummary.totalDaysPresent > 0 ||
          calculationResult.attendanceSummary.totalHalfDays > 0 ||
          calculationResult.attendanceSummary.totalOvertimeHours > 0 ||
          calculationResult.attendanceSummary.totalUnitsCompleted > 0;
        const isInsufficientData = expectedPaise <= 0 || !hasWorkedData;
        const rawRealizationPct = expectedPaise > 0 ? (receivedPaise / expectedPaise) * 100 : 0;
        const clampedRealizationPct = Math.min(100, Math.max(0, rawRealizationPct));
        const formattedRealization =
          expectedPaise > 0 ? `${Number(rawRealizationPct.toFixed(2))}%` : '—';
        const shortfallBarPct =
          expectedPaise > 0 ? Math.min(100, Math.max(0, (shortfallPaise / expectedPaise) * 100)) : 0;

        return (
        <>
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Expected Net Wages */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1">
              <p className="text-xs font-medium text-slate-600">Expected Net Wages</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900">
                  ₹{calculationResult.breakdown.expectedNetWagesRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="text-xs text-slate-600 pt-1 flex items-center justify-between">
                <span>Base: ₹{calculationResult.breakdown.baseWagesRupees.toLocaleString('en-IN')}</span>
                <span>OT: ₹{calculationResult.breakdown.overtimeWagesRupees.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Card 2: Actual Received Payments */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1">
              <p className="text-xs font-medium text-slate-600">Actual Received Payments</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-emerald-700">
                  ₹{calculationResult.breakdown.actualPaymentsRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-xs text-emerald-700 font-medium pt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Worker-confirmed received payments</span>
              </p>
            </div>

            {/* Card 3: Promised / Pending Payments */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1">
              <p className="text-xs font-medium text-slate-600">Promised / Pending Wages</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-amber-700">
                  ₹{calculationResult.breakdown.pendingPaymentsRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-xs text-amber-700 font-medium pt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Not counted as received or added again</span>
              </p>
            </div>

            {/* Card 4: Outstanding Shortfall / Insufficient Data Guard */}
            <div className={`rounded-2xl p-5 shadow-xs space-y-1 border ${
              isInsufficientData
                ? 'bg-amber-50/70 border-amber-200'
                : shortfallPaise > 0
                ? 'bg-rose-50/70 border-rose-200'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}>
              <p className={`text-xs font-semibold ${
                isInsufficientData
                  ? 'text-amber-800'
                  : shortfallPaise > 0
                  ? 'text-rose-700'
                  : 'text-emerald-700'
              }`}>
                {isInsufficientData
                  ? 'Insufficient Data for Wage Assessment'
                  : shortfallPaise > 0
                  ? 'Outstanding Wage Shortfall'
                  : 'Agreed Wages Reconciled'}
              </p>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold ${
                  isInsufficientData
                    ? 'text-amber-900'
                    : shortfallPaise > 0
                    ? 'text-rose-900'
                    : 'text-emerald-900'
                }`}>
                  {isInsufficientData
                    ? '—'
                    : `₹${calculationResult.breakdown.outstandingBalanceRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                </span>
              </div>
              <p className={`text-xs pt-1 ${
                isInsufficientData
                  ? 'text-amber-800'
                  : shortfallPaise > 0
                  ? 'text-rose-700'
                  : 'text-emerald-700'
              }`}>
                {isInsufficientData
                  ? 'Log attendance or agreed wage terms first'
                  : shortfallPaise > 0
                  ? 'Potential contractual shortfall from confirmed records'
                  : 'Confirmed payments cover expected period wages'}
              </p>
            </div>
          </div>

          {/* Expected vs Received Wage Comparison Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Wage Realization Comparison</h2>
                <p className="text-xs text-slate-600">
                  Visual breakdown of expected contract earnings vs worker-confirmed received amounts
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs text-slate-600 font-medium">Realization Rate: </span>
                <span className="text-sm font-bold text-slate-900">{formattedRealization}</span>
              </div>
            </div>

            {isInsufficientData ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Insufficient Data for Wage Assessment:</strong> Expected wages are ₹0.00 for this period (missing attendance logs, completed piece-rate units, or agreed wage terms). Progress bars are hidden until valid work records are logged.
                </span>
              </div>
            ) : (
            <div className="space-y-3 pt-2">
              {/* Expected Net Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-700">
                  <span className="font-medium">Total Net Expected Wages</span>
                  <span className="font-bold text-slate-900">
                    ₹{calculationResult.breakdown.expectedNetWagesRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="bg-blue-600 h-full rounded-full w-full" />
                </div>
              </div>

              {/* Received Payments Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-700">
                  <span className="font-medium text-emerald-700">Worker-Confirmed Received Payments</span>
                  <span className="font-bold text-emerald-700">
                    ₹{calculationResult.breakdown.actualPaymentsRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${clampedRealizationPct}%` }}
                  />
                </div>
              </div>

              {/* Outstanding Shortfall Bar */}
              {shortfallPaise > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-700">
                    <span className="font-medium text-rose-700">Unpaid Shortfall</span>
                    <span className="font-bold text-rose-700">
                      ₹{calculationResult.breakdown.outstandingBalanceRupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="bg-rose-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${shortfallBarPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            )}
          </div>

          {/* Discrepancy Alerts & Multilingual AI Guidance */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Detected Discrepancies & Multilingual AI Guidance
                </h2>
              </div>
              <span className="text-xs text-slate-600">
                Language: <strong className="text-slate-800">{selectedLang.toUpperCase()}</strong>
              </span>
            </div>

            {discrepancies.length === 0 ? (
              isInsufficientData ? (
                <div className="p-5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-900">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm">Insufficient Data for Wage Assessment</p>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      Not enough confirmed attendance, completed work units, or agreed rate terms exist in this period to assess whether wages were underpaid. Log your work records first.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-800">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-bold text-sm">No Contractual Shortfall Detected</p>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      Worker-confirmed received payments match or exceed the expected net wages computed for this period.
                    </p>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-4">
                {discrepancies.map((disc) => (
                  <div
                    key={disc.id}
                    className={`border rounded-xl p-5 space-y-3 transition-colors ${
                      disc.status === 'resolved'
                        ? 'bg-slate-50 border-slate-200 opacity-60'
                        : disc.severity === 'high' || disc.severity === 'critical'
                        ? 'bg-rose-50/50 border-rose-200'
                        : 'bg-amber-50/50 border-amber-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                              disc.severity === 'high' || disc.severity === 'critical'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {disc.discrepancyType.replace(/_/g, ' ').toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-500">
                            Period: {disc.periodStartDate} to {disc.periodEndDate}
                          </span>
                          {disc.status === 'resolved' && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-slate-200 text-slate-700 rounded-full">
                              RESOLVED
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{disc.title}</h3>
                        <p className="text-xs text-slate-600">{disc.description}</p>
                      </div>

                      {disc.status !== 'resolved' && (
                        <div className="shrink-0 flex items-center gap-2">
                          {onNavigate && (
                            <button
                              onClick={() => onNavigate('grievance')}
                              className="px-3 py-1.5 text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <FileSignature className="w-3.5 h-3.5 text-purple-700" />
                              <span>Draft Grievance</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleResolveDiscrepancy(disc.id)}
                            disabled={resolvingId === disc.id}
                            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          >
                            {resolvingId === disc.id ? 'Resolving...' : 'Mark Resolved'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Multilingual AI Explanation Box */}
                    {disc.aiExplanation && (
                      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <Globe className="w-3.5 h-3.5 text-amber-600" />
                          <span>AI Worker Advisory ({selectedLang.toUpperCase()}):</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed font-normal">
                          {disc.aiExplanation[selectedLang] || disc.aiExplanation.en}
                        </p>

                        {/* Suggested Action Steps */}
                        {disc.suggestedActions && (
                          <div className="pt-2 border-t border-slate-100 space-y-1.5">
                            <p className="font-semibold text-slate-800">Suggested Next Steps:</p>
                            <ul className="space-y-1 pl-1">
                              {(
                                disc.suggestedActions[selectedLang] ||
                                disc.suggestedActions.en ||
                                []
                              ).map((step, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-slate-600">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detailed Audit Table Accordion */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <button
              onClick={() => setShowItemizedLogs(!showItemizedLogs)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-slate-600" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Itemized Calculation Audit & Work Logs
                  </h2>
                  <p className="text-xs text-slate-500">
                    {calculationResult.attendanceSummary.totalDaysPresent} days present,{' '}
                    {calculationResult.attendanceSummary.totalOvertimeHours} OT hours,{' '}
                    {calculationResult.itemizedLogs.dailyLogs.length} daily logs
                  </p>
                </div>
              </div>
              {showItemizedLogs ? (
                <ChevronUp className="w-5 h-5 text-slate-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-500" />
              )}
            </button>

            {showItemizedLogs && (
              <div className="pt-4 border-t border-slate-100 space-y-4">
                {/* Daily Attendance Logs Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-600">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Work Date</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Regular Hrs</th>
                        <th className="py-2.5 px-3">OT Hrs</th>
                        <th className="py-2.5 px-3 text-right">Base Pay</th>
                        <th className="py-2.5 px-3 text-right">OT Pay</th>
                        <th className="py-2.5 px-3 text-right">Net Daily</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {calculationResult.itemizedLogs.dailyLogs.map((log) => (
                        <tr key={log.attendanceId} className="hover:bg-slate-50/50">
                          <td className="py-2 px-3 font-medium text-slate-900">{log.workDate}</td>
                          <td className="py-2 px-3">
                            <span className="capitalize px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                              {log.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-2 px-3">{log.regularHours}h</td>
                          <td className="py-2 px-3">{log.overtimeHours > 0 ? `${log.overtimeHours}h` : '—'}</td>
                          <td className="py-2 px-3 text-right font-medium">₹{(log.baseWagePaise / 100).toFixed(2)}</td>
                          <td className="py-2 px-3 text-right font-medium">
                            {log.overtimeWagePaise > 0 ? `₹${(log.overtimeWagePaise / 100).toFixed(2)}` : '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            ₹{(log.netDailyWagePaise / 100).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Calculation Warnings & Assumptions */}
                {calculationResult.warnings.length > 0 && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1">
                    <p className="font-semibold">Calculation Notes & Assumptions:</p>
                    <ul className="list-disc list-inside space-y-0.5 text-amber-700">
                      {calculationResult.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Legal Limitations & Disclaimer */}
          <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-800">Legal Limitation &amp; Scope Notice:</p>
            <p>
              These figures represent contractual earnings derived from worker-confirmed attendance and payments.
              Statutory minimum-wage schedule auditing is outside the current implemented scope. This summary is for
              worker documentation, employer discussion, and legal aid preparation, and does not constitute a judicial decree.
            </p>
          </div>
        </>
        );
      })()}

      {/* Empty State when no employments exist */}
      {!loading && employments.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900">No Employment Agreements Yet</h3>
            <p className="text-xs text-slate-500">
              Record your first employer agreement or voice log to enable automated wage protection and discrepancy audits.
            </p>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate('voice-log')}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
            >
              <span>Record Work with Voice Log</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default WageProtectionView;
