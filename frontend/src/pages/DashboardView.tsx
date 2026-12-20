import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsService } from '../services/records.service';
import type { RecordsSummaryResponse } from '../types/records.types';
import {
  User,
  MapPin,
  Briefcase,
  Globe,
  Mic,
  FileText,
  Scale,
  CheckCircle2,
  Clock,
  Edit3,
  Calendar,
  IndianRupee,
  Layers,
  FolderCheck,
  ShieldAlert,
  FileSignature,
  AlertTriangle,
  Lock,
  ArrowRight,
  BarChart3,
  Activity,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { profile, isNewUser, idToken, demoRefreshNonce, isDemo } = useAuth();
  const [summary, setSummary] = useState<RecordsSummaryResponse | null>(null);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true);

  useEffect(() => {
    if (idToken) {
      setLoadingSummary(true);
      recordsService
        .getSummary(idToken)
        .then((data) => setSummary(data))
        .catch((err) => console.warn('Could not load records summary:', err))
        .finally(() => setLoadingSummary(false));
    }
  }, [idToken, demoRefreshNonce]);

  const languageMap: Record<string, string> = {
    en: 'English',
    hi: 'हिंदी (Hindi)',
    mr: 'मराठी (Marathi)',
  };

  const receivedRupees = summary?.totalWagesReceivedRupees ?? 0;
  const pendingRupees = summary?.totalWagesPendingRupees ?? 0;
  const totalTrackedRupees = receivedRupees + pendingRupees;
  const receivedPct = totalTrackedRupees > 0 ? Math.round((receivedRupees / totalTrackedRupees) * 100) : 0;
  const pendingPct = totalTrackedRupees > 0 ? 100 - receivedPct : 0;

  const regHours = summary?.totalRegularHours ?? 0;
  const otHours = summary?.totalOvertimeHours ?? 0;
  const totalHours = regHours + otHours;
  const regPct = totalHours > 0 ? Math.round((regHours / totalHours) * 100) : 0;
  const otPct = totalHours > 0 ? 100 - regPct : 0;

  const hasAnyRecords = Boolean(
    summary &&
      (summary.totalEmployments > 0 ||
        summary.totalAttendanceDays > 0 ||
        summary.recentPayments.length > 0 ||
        (summary.totalEvidenceRecords ?? 0) > 0)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Welcome Banner Card */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-2xs relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-gradient-to-bl from-indigo-100/60 via-blue-50/40 to-transparent rounded-full -mr-16 -mt-16 pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20 font-bold text-xl sm:text-2xl">
              {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="w-7 h-7" />}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight break-words">
                  Namaste, {profile?.fullName || 'Worker'}!
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border ${
                    isDemo
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {isDemo ? 'Demo Session' : 'Signed In'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span className="font-medium text-slate-800">{profile?.occupation || 'Informal Worker'}</span>
                </span>
                {profile?.district && profile?.state && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="font-medium text-slate-800">
                      {profile.district}, {profile.state}
                    </span>
                  </span>
                )}
                {profile?.preferredLanguage && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80">
                    <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="font-medium text-slate-800">{languageMap[profile.preferredLanguage] || profile.preferredLanguage}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{isNewUser ? 'Complete Profile' : 'Edit Profile'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('voice-log')}
              className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Log Work Today</span>
            </button>
          </div>
        </div>

        {isNewUser && (
          <div className="mt-5 p-4 bg-indigo-50/80 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-indigo-900">
              <span className="font-semibold">Complete your worker profile:</span> Set your preferred language, work location, and trade to personalize your records and grievance drafts.
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap self-start sm:self-auto"
            >
              Complete Now
            </button>
          </div>
        )}
      </section>

      {/* 5 Live KPI Metric Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('records')}
          className="text-left bg-white border border-slate-200/80 hover:border-indigo-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Active Contracts
            </span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Briefcase className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {loadingSummary ? <span className="inline-block w-8 h-6 bg-slate-200 rounded animate-pulse" /> : summary?.activeEmployments ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">
            {summary?.totalEmployments ?? 0} total agreements
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('records')}
          className="text-left bg-white border border-slate-200/80 hover:border-indigo-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Days Logged
            </span>
            <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Calendar className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {loadingSummary ? <span className="inline-block w-8 h-6 bg-slate-200 rounded animate-pulse" /> : summary?.totalAttendanceDays ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">
            {totalHours.toFixed(1)} hrs ({otHours.toFixed(1)}h OT)
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wages')}
          className="text-left bg-white border border-slate-200/80 hover:border-emerald-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Wages Received
            </span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <IndianRupee className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 truncate">
            {loadingSummary ? (
              <span className="inline-block w-16 h-6 bg-slate-200 rounded animate-pulse" />
            ) : (
              `₹${receivedRupees.toLocaleString('en-IN')}`
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">Worker-confirmed receipts</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wages')}
          className="text-left bg-white border border-slate-200/80 hover:border-amber-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Promised / Pending
            </span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-amber-700 truncate">
            {loadingSummary ? (
              <span className="inline-block w-16 h-6 bg-slate-200 rounded animate-pulse" />
            ) : (
              `₹${pendingRupees.toLocaleString('en-IN')}`
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">Not counted as received</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('evidence')}
          className="col-span-2 md:col-span-1 text-left bg-white border border-slate-200/80 hover:border-blue-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Evidence Vault
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FolderCheck className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-indigo-700">
            {loadingSummary ? (
              <span className="inline-block w-8 h-6 bg-slate-200 rounded animate-pulse" />
            ) : (
              summary?.totalEvidenceRecords ?? 0
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">Metadata &amp; SHA-256 hashes</p>
        </button>
      </section>

      {/* Data-Backed Charts & Recent Activity (only shows bars when real data exists) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Real Worker Breakdown Visuals */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Confirmed Work &amp; Pay Breakdown</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('wages')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
            >
              Full Audit
            </button>
          </div>

          {loadingSummary ? (
            <div className="space-y-4 py-4">
              <div className="h-4 bg-slate-100 rounded animate-pulse w-2/3" />
              <div className="h-3.5 bg-slate-100 rounded-full animate-pulse w-full" />
              <div className="h-4 bg-slate-100 rounded animate-pulse w-1/2 mt-4" />
              <div className="h-3.5 bg-slate-100 rounded-full animate-pulse w-full" />
            </div>
          ) : totalTrackedRupees === 0 && totalHours === 0 ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
                <Activity className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800">No wage or hour data yet</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Log your first day of work or payment to see live received vs pending breakdowns here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('voice-log')}
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold transition-colors"
              >
                Start Voice Log
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Payments Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Recorded Payments Status</span>
                  <span className="text-slate-500">₹{totalTrackedRupees.toLocaleString('en-IN')} total</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  {receivedPct > 0 && (
                    <div
                      style={{ width: `${receivedPct}%` }}
                      className="h-full bg-emerald-500 transition-all duration-500"
                      title={`Received: ${receivedPct}%`}
                    />
                  )}
                  {pendingPct > 0 && (
                    <div
                      style={{ width: `${pendingPct}%` }}
                      className="h-full bg-amber-400 transition-all duration-500"
                      title={`Pending/Promised: ${pendingPct}%`}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Received ({receivedPct}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    Pending / Promised ({pendingPct}%)
                  </span>
                </div>
              </div>

              {/* Hours Bar */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Logged Work Hours Split</span>
                  <span className="text-slate-500">{totalHours.toFixed(1)} hrs total</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  {regPct > 0 && (
                    <div
                      style={{ width: `${regPct}%` }}
                      className="h-full bg-indigo-600 transition-all duration-500"
                      title={`Regular: ${regPct}%`}
                    />
                  )}
                  {otPct > 0 && (
                    <div
                      style={{ width: `${otPct}%` }}
                      className="h-full bg-sky-400 transition-all duration-500"
                      title={`Overtime: ${otPct}%`}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    Regular: {regHours.toFixed(1)}h
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                    Overtime: {otHours.toFixed(1)}h
                  </span>
                </div>
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 leading-relaxed">
            Derived strictly from worker-confirmed Firestore logs. Statutory minimum-wage schedule auditing is deferred.
          </p>
        </div>

        {/* Right: Recent Activity Feed */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Recent Activity</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('records')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                View All Records
              </button>
            </div>

            {!hasAnyRecords ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-800">No recent work logs recorded</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Use Voice Logging or upload a wage slip in the Evidence Vault to start tracking your employment history.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('voice-log')}
                    className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-xs"
                  >
                    Record Voice Log
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('evidence')}
                    className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    Upload Evidence
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    Recent Attendance
                  </h3>
                  {summary?.recentAttendance.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">No attendance entries yet.</p>
                  ) : (
                    summary?.recentAttendance.slice(0, 3).map((att) => (
                      <div
                        key={att.id}
                        className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800">{att.workDate}</p>
                          <p className="text-slate-500 truncate">{att.contractorName || att.siteName || 'Work site'}</p>
                        </div>
                        <span className="font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-lg border border-indigo-100 whitespace-nowrap shrink-0">
                          {att.regularHours}h{att.overtimeHours > 0 ? ` +${att.overtimeHours}h OT` : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                    Recent Payments
                  </h3>
                  {summary?.recentPayments.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">No payment entries yet.</p>
                  ) : (
                    summary?.recentPayments.slice(0, 3).map((pay) => {
                      const isPending =
                        pay.paymentStatus === 'pending' ||
                        pay.paymentStatus === 'delayed' ||
                        pay.paymentStatus === 'disputed' ||
                        pay.paymentMode === 'unpaid';
                      return (
                        <div
                          key={pay.id}
                          className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">{pay.paymentDate}</p>
                            <p className="text-slate-500 truncate">{pay.payerName || pay.paymentMode}</p>
                          </div>
                          <span
                            className={`font-bold px-2 py-0.5 rounded-lg border whitespace-nowrap shrink-0 ${
                              isPending
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            ₹{((pay.amountPaidPaise || pay.amountDuePaise || 0) / 100).toLocaleString('en-IN')} ({pay.paymentStatus})
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Action Suite */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Quick Actions &amp; Tools</h2>
            <p className="text-xs text-slate-500">Jump straight into any ShramShield AI protection module</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[
            {
              id: 'voice-log',
              icon: Mic,
              color: 'bg-blue-50 text-blue-600',
              title: 'Voice-First Work Log',
              desc: 'Speak daily hours, wage terms, and payments in English, हिंदी, or मराठी.',
              action: 'Record Log',
            },
            {
              id: 'records',
              icon: Layers,
              color: 'bg-slate-100 text-slate-700',
              title: 'Employment Records',
              desc: 'Review, filter, edit, or delete agreements, attendance, and payment entries.',
              action: 'Manage Records',
            },
            {
              id: 'evidence',
              icon: FileText,
              color: 'bg-indigo-50 text-indigo-600',
              title: 'Evidence Vault',
              desc: 'Upload wage slips or screenshots for in-memory extraction & SHA-256 linking.',
              action: 'Open Vault',
            },
            {
              id: 'wages',
              icon: ShieldAlert,
              color: 'bg-emerald-50 text-emerald-600',
              title: 'Wage Protection',
              desc: 'Run deterministic integer-paise reconciliation & multilingual shortfall alerts.',
              action: 'Run Audit',
            },
            {
              id: 'assistant',
              icon: Scale,
              color: 'bg-sky-50 text-sky-600',
              title: 'Labour Rights Assistant',
              desc: 'Ask questions backed by official Indian statutory sources & citations.',
              action: 'Open Chat',
            },
            {
              id: 'grievance',
              icon: FileSignature,
              color: 'bg-violet-50 text-violet-600',
              title: 'Grievance Assistance',
              desc: 'Generate worker-reviewed draft petitions & Unicode PDFs in EN/HI/MR.',
              action: 'Draft Petition',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="text-left bg-white border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-xl ${tool.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tool.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <span>{tool.action}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Disclosures */}
      <section className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <AlertTriangle className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Data Integrity &amp; Privacy Notice</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-600 leading-relaxed">
          <p>
            <strong className="text-slate-800">Draft Petitions:</strong> AI-generated grievance letters are worker-reviewed drafts and are never submitted automatically to any employer or authority.
          </p>
          <p>
            <strong className="text-slate-800">Calculation Assumptions:</strong> Wage reconciliations strictly use confirmed employment terms, agreed overtime rates, deductions, and actual received payments.
          </p>
          <p>
            <strong className="text-slate-800">Verification Status:</strong> Self-reported logs reflect worker confirmation and are distinct from independently verified documentary proof.
          </p>
          <p className="flex items-start gap-1.5">
            <Lock className="w-3 h-3 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">No Binary File Retention:</strong> Original evidence files are processed in memory and discarded immediately. Only metadata and SHA-256 hashes are retained.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
};
