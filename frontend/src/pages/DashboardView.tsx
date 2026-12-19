import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsService } from '../services/records.service';
import type { RecordsSummaryResponse } from '../types/records.types';
import {
  Shield,
  User,
  MapPin,
  Briefcase,
  Globe,
  Mic,
  FileText,
  Scale,
  CheckCircle2,
  Clock,
  ExternalLink,
  Edit3,
  Calendar,
  IndianRupee,
  Layers,
  FolderCheck,
  ShieldAlert,
  FileSignature,
  AlertTriangle,
  Lock,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { user, profile, isNewUser, idToken } = useAuth();
  const [summary, setSummary] = useState<RecordsSummaryResponse | null>(null);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true);

  useEffect(() => {
    if (idToken) {
      recordsService
        .getSummary()
        .then((data) => setSummary(data))
        .catch((err) => console.warn('Could not load records summary:', err))
        .finally(() => setLoadingSummary(false));
    }
  }, [idToken]);

  const languageMap: Record<string, string> = {
    en: 'English (Official / Legal)',
    hi: 'हिंदी (Hindi)',
    mr: 'मराठी (Marathi)',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Welcome Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-amber-500/10 via-amber-200/5 to-transparent rounded-full -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-2xl">
              {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="w-8 h-8" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Namaste, {profile?.fullName || 'Worker Friend'}!
                </h1>
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Active Session
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{profile?.occupation || 'Informal Worker'}</span>
                {profile?.district && profile?.state && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {profile.district}, {profile.state}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('profile')}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shadow-xs"
            >
              <Edit3 className="w-4 h-4 text-slate-500" />
              <span>{isNewUser ? 'Complete Profile' : 'Edit Profile'}</span>
            </button>
            <button
              onClick={() => onNavigate('diagnostics')}
              className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shadow-xs"
            >
              <span>System Status</span>
              <ExternalLink className="w-3.5 h-3.5 text-amber-700" />
            </button>
          </div>
        </div>

        {/* Incomplete profile callout */}
        {isNewUser && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-4">
            <div className="text-xs text-amber-900">
              <span className="font-semibold">Profile Setup Incomplete:</span> Set your preferred language, jurisdiction, and trade to ensure automated statutory wage reconciliation.
            </div>
            <button
              onClick={() => onNavigate('profile')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shrink-0"
            >
              Complete Now
            </button>
          </div>
        )}
      </div>

      {/* Grid of Profile Details & Security Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Worker Details Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>Employment Info</span>
            </h2>
            <button
              onClick={() => onNavigate('profile')}
              className="text-xs text-amber-700 hover:text-amber-800 font-medium"
            >
              Edit
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-400">Trade / Sector</p>
              <p className="font-medium text-slate-800 mt-0.5">{profile?.occupation || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Jurisdiction</p>
              <p className="font-medium text-slate-800 mt-0.5">
                {profile?.district ? `${profile.district}, ${profile.state}` : 'Not specified'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Preferred Language</p>
              <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span>{profile ? languageMap[profile.preferredLanguage] || profile.preferredLanguage : 'Hindi'}</span>
              </p>
            </div>
            {profile?.experienceYears !== undefined && (
              <div>
                <p className="text-xs text-slate-400">Experience</p>
                <p className="font-medium text-slate-800 mt-0.5">{profile.experienceYears} Years</p>
              </div>
            )}
          </div>
        </div>

        {/* Security & Token Authentication Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Security & Identity</span>
            </h2>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
              Verified
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-400">Authenticated UID</p>
              <p className="font-mono text-xs text-slate-800 mt-0.5 truncate bg-slate-50 p-2 rounded-lg border border-slate-200">
                {user?.uid}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Account Email</p>
              <p className="font-medium text-slate-800 mt-0.5">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Authorization Model</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Backend Firebase ID Token Middleware with zero parameter-spoofing and strict cross-worker isolation.
              </p>
            </div>
          </div>
        </div>

        {/* Wage Shield Protection Status Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-600" />
              <span>Statutory Wage Shield</span>
            </h2>
            <span className="px-2 py-0.5 bg-amber-50 text-amber-800 text-xs font-semibold rounded-full border border-amber-200">
              Ready
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Your profile coordinates statutory minimum wage benchmarks for{' '}
            <span className="font-semibold text-slate-900">{profile?.state || 'your state'}</span> under the Code on Wages, 2019.
          </p>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-700">
              <span>Recorded Work Logs</span>
              <span className="font-semibold text-slate-900">
                {summary ? `${summary.totalAttendanceDays} days (${summary.totalHoursWorked.toFixed(1)}h)` : '0 entries'}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>Evidence Records</span>
              <span className="font-semibold text-slate-900">
                {summary ? `${summary.totalEvidenceRecords ?? 0} files confirmed` : '0 files'}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>Discrepancy Alerts</span>
              <button
                onClick={() => onNavigate('wages')}
                className="font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>Audit & Protect Wages</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Firestore Work & Wage Summary Section (Phase 3.3) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Worker Employment & Wage Overview</h2>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-semibold rounded-full border border-emerald-200">
                Phase 3.3 Live
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Real-time Firestore aggregated logs from your voice-logged attendance and wage payments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigate('grievance')}
              className="px-3.5 py-1.5 text-xs font-semibold text-purple-900 bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <FileSignature className="w-3.5 h-3.5 text-purple-700" />
              <span>Draft Grievance</span>
            </button>
            <button
              onClick={() => onNavigate('assistant')}
              className="px-3.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Scale className="w-3.5 h-3.5 text-amber-700" />
              <span>Ask Legal Assistant</span>
            </button>
            <button
              onClick={() => onNavigate('wages')}
              className="px-3.5 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Wage Audit</span>
            </button>
            <button
              onClick={() => onNavigate('evidence')}
              className="px-3.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Upload Evidence</span>
            </button>
            <button
              onClick={() => onNavigate('records')}
              className="px-3.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Manage Records</span>
            </button>
            <button
              onClick={() => onNavigate('voice-log')}
              className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Log Today</span>
            </button>
          </div>
        </div>

        {/* 5 Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Briefcase className="w-3.5 h-3.5 text-amber-600" />
              <span>Active Contracts</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {loadingSummary ? '...' : summary?.activeEmployments ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {summary?.totalEmployments ?? 0} total employer agreements
            </div>
          </div>

          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Days Logged</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {loadingSummary ? '...' : summary?.totalAttendanceDays ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {(summary?.totalHoursWorked ?? 0).toFixed(1)} hrs total ({(summary?.totalOvertimeHours ?? 0).toFixed(1)}h OT)
            </div>
          </div>

          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <IndianRupee className="w-3.5 h-3.5 text-purple-600" />
              <span>Wages Received</span>
            </div>
            <div className="text-2xl font-bold text-emerald-700">
              ₹{loadingSummary ? '...' : (summary?.totalWagesReceivedRupees ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Cash, UPI & bank received
            </div>
          </div>

          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Wages Pending</span>
            </div>
            <div className="text-2xl font-bold text-amber-700">
              ₹{loadingSummary ? '...' : (summary?.totalWagesPendingRupees ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Pending claim / promised wage
            </div>
          </div>

          <div
            onClick={() => onNavigate('evidence')}
            className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 hover:bg-blue-50/40 hover:border-blue-200 cursor-pointer transition-all col-span-2 lg:col-span-1"
          >
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <FolderCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Evidence Vault</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {loadingSummary ? '...' : summary?.totalEvidenceRecords ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Confirmed documents & chats
            </div>
          </div>
        </div>

        {/* Recent Activity Quick Feed */}
        {summary && (summary.recentAttendance.length > 0 || summary.recentPayments.length > 0) && (
          <div className="border-t border-slate-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Recent Attendance */}
            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>Recent Attendance Logs</span>
              </h3>
              <div className="space-y-1.5">
                {summary.recentAttendance.slice(0, 3).map((att) => (
                  <div key={att.id} className="p-2.5 bg-slate-50 rounded-lg text-xs flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{att.workDate}</span>
                      <span className="text-slate-400 mx-1.5">•</span>
                      <span className="text-slate-600">{att.contractorName || 'Contractor'}</span>
                    </div>
                    <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {att.regularHours}h {att.overtimeHours > 0 ? `+${att.overtimeHours}h OT` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Payments */}
            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-purple-600" />
                <span>Recent Wage Payments</span>
              </h3>
              <div className="space-y-1.5">
                {summary.recentPayments.slice(0, 3).map((pay) => (
                  <div key={pay.id} className="p-2.5 bg-slate-50 rounded-lg text-xs flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{pay.paymentDate}</span>
                      <span className="text-slate-400 mx-1.5">•</span>
                      <span className="text-slate-600">{pay.payerName || 'Payer'}</span>
                    </div>
                    <span className={`font-bold px-2 py-0.5 rounded border ${pay.paymentStatus === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                      ₹{(pay.amountPaidPaise / 100).toLocaleString('en-IN')} ({pay.paymentStatus})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* All Core Wage Protection Modules (Stages 1-8 Active) */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Unified Wage Protection Suite</h2>
            <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[11px] font-semibold rounded-full border border-amber-300">
              Stages 1–8 Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            End-to-end voice capture, multimodal evidence extraction, statutory wage audits, and formal legal redressal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Module 1: Voice Log */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Voice-First Work Log</h3>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Speak daily work hours, wage agreements, and contractor names in Hindi, Marathi, or English with Gemini multimodal transcription.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('voice-log')}
              className="mt-4 w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Record Voice Log</span>
            </button>
          </div>

          {/* Module 2: Evidence Vault */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Evidence Vault</h3>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-800 text-[10px] font-bold rounded-full border border-blue-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Upload wage slips, attendance muster rolls, or WhatsApp chats. Gemini AI extracts fields and records SHA-256 cryptographic hashes.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('evidence')}
              className="mt-4 w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <FolderCheck className="w-3.5 h-3.5" />
              <span>Open Evidence Vault</span>
            </button>
          </div>

          {/* Module 3: Wage Protection & Audit */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Wage Protection Engine</h3>
                  <span className="px-2 py-0.5 bg-rose-50 text-rose-800 text-[10px] font-bold rounded-full border border-rose-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Deterministic integer-paise calculations reconcile expected vs received wages, enforcing statutory 2x overtime rates under Code on Wages.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('wages')}
              className="mt-4 w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Audit Wage Shortfalls</span>
            </button>
          </div>

          {/* Module 4: Labour Rights Assistant */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Labour Rights Assistant</h3>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded-full border border-amber-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Grounded legal information assistant powered by Gemini RAG and verified Indian statutory gazettes with clickable citations.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('assistant')}
              className="mt-4 w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Ask Legal Assistant</span>
            </button>
          </div>

          {/* Module 5: Grievance Drafter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <FileSignature className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Grievance Assistance</h3>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-800 text-[10px] font-bold rounded-full border border-purple-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Generate structured grievance petitions in English, Hindi, or Marathi with Devanagari Unicode PDF downloads for Labour Commissioners & DLSA.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('grievance')}
              className="mt-4 w-full py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <FileSignature className="w-3.5 h-3.5" />
              <span>Draft Grievance Petition</span>
            </button>
          </div>

          {/* Module 6: Employment Records */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Employment Hub</h3>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-800 text-[10px] font-bold rounded-full border border-slate-200">Active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Manage worker-owned employment agreements, daily muster attendance logs, payments, and employer balances with full edit & delete controls.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('records')}
              className="mt-4 w-full py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Manage Records</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statutory Disclaimers & Data Integrity Notice */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 text-xs text-slate-600">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Statutory Disclaimers & Worker Data Privacy Notice</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed">
          <div className="space-y-1">
            <span className="font-semibold text-slate-800">Draft Petitions & Conciliation:</span>
            <p>
              Generated grievance letters are preliminary drafts requiring worker confirmation and signature prior to filing. ShramShield AI is not a law firm; consult DLSA or trade union representatives for legal representation.
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-slate-800">Deterministic Wage Estimates:</span>
            <p>
              Calculated wage shortfalls and overtime amounts are deterministic estimates based on worker-confirmed inputs and statutory minimums under the Code on Wages, 2019.
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-slate-800">Worker-Confirmed vs Verified Evidence:</span>
            <p>
              Self-reported voice logs reflect worker confirmation and are distinctly categorized from third-party documentary proof such as bank statements or official contractor muster rolls.
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-slate-800">Zero Permanent Evidence File Storage:</span>
            <p className="flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-blue-600 shrink-0" />
              <span>
                Original evidence files (images/PDFs) are securely analyzed in memory and immediately discarded. Only structured field extractions and cryptographic SHA-256 hashes are preserved.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
