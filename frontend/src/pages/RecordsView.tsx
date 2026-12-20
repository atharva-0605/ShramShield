/**
 * ShramShield AI - Records & Employment Management View
 * Phase 3.3 + Phase 9.4.1 complete employment editing, human-readable formatting & clear actions
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsService } from '../services/records.service';
import type {
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
  RecordsSummaryResponse,
  WageType,
  EmploymentStatus,
  PaymentMode,
  PaymentStatus,
} from '../types/records.types';
import {
  formatRupeesFromPaise,
  formatRupees,
  formatDisplayDate,
  formatWageType,
  formatWageUnitSuffix,
  formatPaymentMode,
  formatPaymentStatus,
  formatVerificationStatus,
  formatAttendanceStatus,
  formatEmploymentStatus,
} from '../utils/formatters';
import {
  Briefcase,
  Calendar,
  IndianRupee,
  Clock,
  Layers,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  X,
  Save,
  Loader2,
} from 'lucide-react';

interface RecordsViewProps {
  onNavigate: (view: string) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({ onNavigate }) => {
  const { idToken, demoRefreshNonce } = useAuth();

  const [activeTab, setActiveTab] = useState<'employments' | 'attendance' | 'payments'>('employments');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data states
  const [summary, setSummary] = useState<RecordsSummaryResponse | null>(null);
  const [employments, setEmployments] = useState<EmploymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Edit Modal State
  const [editingRecord, setEditingRecord] = useState<{
    type: 'employment' | 'attendance' | 'payment';
    data: any;
  } | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState<boolean>(false);

  // Delete Modal State
  const [deletingRecord, setDeletingRecord] = useState<{
    type: 'employment' | 'attendance' | 'payment';
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const loadData = async (isRefresh = false) => {
    if (!idToken) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setErrorMessage(null);

    try {
      const [sum, empRes, attRes, payRes] = await Promise.all([
        recordsService.getSummary(idToken).catch(() => null),
        recordsService.getEmployments(50, idToken).catch(() => ({ items: [], total: 0, hasMore: false })),
        recordsService.getAttendance().catch(() => ({ items: [], total: 0, hasMore: false })),
        recordsService.getPayments().catch(() => ({ items: [], total: 0, hasMore: false })),
      ]);

      if (sum) setSummary(sum);
      setEmployments(empRes.items);
      setAttendance(attRes.items);
      setPayments(payRes.items);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idToken, demoRefreshNonce]);

  const handleSaveEdit = async () => {
    if (!editingRecord) return;
    setErrorMessage(null);

    // Client validation before sending
    if (editingRecord.type === 'employment') {
      if (!editingRecord.data.employerName?.trim()) {
        setErrorMessage('Employer name is required.');
        return;
      }
      if (!editingRecord.data.agreedRatePaise || editingRecord.data.agreedRatePaise <= 0) {
        setErrorMessage('Agreed wage rate must be greater than ₹0.');
        return;
      }
    } else if (editingRecord.type === 'attendance') {
      const reg = Number(editingRecord.data.regularHours ?? 0);
      const ot = Number(editingRecord.data.overtimeHours ?? 0);
      if (reg < 0 || ot < 0 || (reg === 0 && ot === 0)) {
        setErrorMessage('Enter regular hours or overtime hours greater than zero.');
        return;
      }
      if (reg + ot > 24) {
        setErrorMessage('Total hours in a single day cannot exceed 24.');
        return;
      }
    }

    setIsSubmittingEdit(true);
    try {
      if (editingRecord.type === 'employment') {
        const payload = {
          employerName: editingRecord.data.employerName.trim(),
          occupation: editingRecord.data.occupation?.trim() || 'General Worker',
          wageType: editingRecord.data.wageType as WageType,
          agreedRatePaise: Number(editingRecord.data.agreedRatePaise),
          standardHoursPerDay:
            editingRecord.data.standardHoursPerDay !== '' && editingRecord.data.standardHoursPerDay !== undefined
              ? Number(editingRecord.data.standardHoursPerDay)
              : undefined,
          overtimeRatePaise:
            editingRecord.data.overtimeRatePaise !== '' && editingRecord.data.overtimeRatePaise !== undefined
              ? Number(editingRecord.data.overtimeRatePaise)
              : undefined,
          pieceRateUnit: editingRecord.data.pieceRateUnit?.trim() || undefined,
          workplaceName: editingRecord.data.workplaceName?.trim() || 'General Work Site',
          workplaceDistrict: editingRecord.data.workplaceDistrict?.trim() || '',
          workplaceState: editingRecord.data.workplaceState?.trim() || '',
          startDate: editingRecord.data.startDate,
          endDate: editingRecord.data.endDate || undefined,
          status: editingRecord.data.status as EmploymentStatus,
        };
        await recordsService.updateEmployment(editingRecord.data.id, payload);
      } else if (editingRecord.type === 'attendance') {
        const reg = Number(editingRecord.data.regularHours ?? 0);
        const ot = Number(editingRecord.data.overtimeHours ?? 0);
        await recordsService.updateAttendance(editingRecord.data.id, {
          ...editingRecord.data,
          regularHours: reg,
          overtimeHours: ot,
          status: reg === 0 && ot > 0 ? 'overtime_only' : editingRecord.data.status || 'present',
        });
      } else if (editingRecord.type === 'payment') {
        await recordsService.updatePayment(editingRecord.data.id, editingRecord.data);
      }

      setSuccessMessage('Record updated successfully.');
      setTimeout(() => setSuccessMessage(null), 3500);
      setEditingRecord(null);
      await loadData(true);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update record.');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      if (deletingRecord.type === 'employment') {
        await recordsService.deleteEmployment(deletingRecord.id);
      } else if (deletingRecord.type === 'attendance') {
        await recordsService.deleteAttendance(deletingRecord.id);
      } else if (deletingRecord.type === 'payment') {
        await recordsService.deletePayment(deletingRecord.id);
      }

      setSuccessMessage('Record deleted successfully.');
      setTimeout(() => setSuccessMessage(null), 3500);
      setDeletingRecord(null);
      await loadData(true);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete record.');
    } finally {
      setIsDeleting(false);
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredEmployments = employments.filter((e) => {
    const matchesSearch =
      !q ||
      e.employerName.toLowerCase().includes(q) ||
      e.occupation.toLowerCase().includes(q) ||
      e.workplaceName.toLowerCase().includes(q) ||
      (e.workplaceDistrict || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAttendance = attendance.filter((a) => {
    const matchesSearch =
      !q ||
      a.workDate.includes(q) ||
      formatDisplayDate(a.workDate).toLowerCase().includes(q) ||
      (a.contractorName && a.contractorName.toLowerCase().includes(q)) ||
      (a.siteName && a.siteName.toLowerCase().includes(q));
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      !q ||
      p.paymentDate.includes(q) ||
      formatDisplayDate(p.paymentDate).toLowerCase().includes(q) ||
      (p.payerName && p.payerName.toLowerCase().includes(q)) ||
      formatPaymentMode(p.paymentMode).toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || p.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Employment &amp; Work Records
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Worker-confirmed employment agreements, attendance logs, and wage payment history.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="p-2.5 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-colors shadow-2xs"
            title="Refresh records"
            aria-label="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('voice-log')}
            className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Log Work with Voice / Text</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage(null)} className="text-emerald-500 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Metric Cards (Zero raw paise!) */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
              <span>Active Jobs</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{summary.activeEmployments}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{summary.totalEmployments} total agreements</div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Days Logged</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{summary.totalAttendanceDays}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {summary.totalRegularHours.toFixed(1)}h regular • {summary.totalOvertimeHours.toFixed(1)}h OT
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
              <span>Wages Received</span>
            </div>
            <div className="text-2xl font-extrabold text-emerald-700">
              {formatRupees(summary.totalWagesReceivedRupees)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Worker-confirmed received payments</div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Promised / Pending</span>
            </div>
            <div className="text-2xl font-extrabold text-amber-700">
              {formatRupees(summary.totalWagesPendingRupees)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Not counted as received wages</div>
          </div>
        </div>
      )}

      {/* Tabs & Search Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab('employments');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'employments'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>Agreements ({employments.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('attendance');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'attendance'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Attendance ({attendance.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('payments');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'payments'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <IndianRupee className="w-3.5 h-3.5 shrink-0" />
              <span>Payments ({payments.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search employer, site, date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white"
            />
          </div>
        </div>

        {/* TAB 1: EMPLOYMENT AGREEMENTS */}
        {activeTab === 'employments' && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading employment agreements...</div>
            ) : filteredEmployments.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No employment agreements saved yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Start by recording your employer name, agreed wage rate, regular daily hours, and overtime terms.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                >
                  Create Employment Agreement
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  filteredEmployments.length === 1
                    ? 'grid-cols-1 max-w-xl'
                    : filteredEmployments.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {filteredEmployments.map((emp) => (
                  <div
                    key={emp.id}
                    className="border border-slate-200 rounded-2xl p-4 bg-white space-y-3.5 hover:border-indigo-200 hover:shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm truncate">{emp.employerName}</h3>
                          <p className="text-xs text-slate-500 truncate">{emp.occupation}</p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            emp.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : emp.status === 'disputed'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {formatEmploymentStatus(emp.status)}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Agreed Rate:</span>
                          <span className="font-bold text-slate-900 text-right">
                            {formatRupeesFromPaise(emp.agreedRatePaise)}{' '}
                            {formatWageUnitSuffix(emp.wageType, emp.pieceRateUnit)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Wage Type:</span>
                          <span className="font-medium text-slate-800">{formatWageType(emp.wageType)}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Regular Hours:</span>
                          <span className="font-medium text-slate-800">
                            {emp.standardHoursPerDay ? `${emp.standardHoursPerDay} hrs / day` : 'Not specified'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Overtime Rate:</span>
                          <span className="font-medium text-slate-800">
                            {emp.overtimeRatePaise ? `${formatRupeesFromPaise(emp.overtimeRatePaise)} / hr` : 'Not specified'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Workplace:</span>
                          <span className="font-medium text-slate-800 truncate max-w-[170px] text-right">
                            {emp.workplaceName}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Location:</span>
                          <span className="font-medium text-slate-800 text-right">
                            {[emp.workplaceDistrict, emp.workplaceState].filter(Boolean).join(', ') || '—'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Start Date:</span>
                          <span className="font-medium text-slate-800">{formatDisplayDate(emp.startDate)}</span>
                        </div>
                        {emp.endDate && (
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-400">End Date:</span>
                            <span className="font-medium text-slate-800">{formatDisplayDate(emp.endDate)}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-2 pt-1">
                          <span className="text-slate-400">Status:</span>
                          <span className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                            {formatVerificationStatus(emp.verificationStatus)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setEditingRecord({ type: 'employment', data: { ...emp } })}
                        className="px-3 py-1.5 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeletingRecord({
                            type: 'employment',
                            id: emp.id,
                            title: `Agreement with ${emp.employerName} (${emp.occupation})`,
                          })
                        }
                        className="px-3 py-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ATTENDANCE HISTORY */}
        {activeTab === 'attendance' && (
          <div className="space-y-3">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading attendance logs...</div>
            ) : filteredAttendance.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No attendance records logged yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Record daily regular hours and overtime hours to calculate expected wages accurately.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                >
                  Log Attendance
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3">Work Date</th>
                      <th className="py-2.5 px-3">Employer / Site</th>
                      <th className="py-2.5 px-3">Hours Logged</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Confirmation</th>
                      <th className="py-2.5 px-3">Notes</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendance.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                          {formatDisplayDate(item.workDate)}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-slate-800">{item.contractorName || 'General Employer'}</div>
                          {item.siteName && <div className="text-[11px] text-slate-500">{item.siteName}</div>}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-bold text-slate-900">{item.regularHours} hrs</span>
                          {item.overtimeHours > 0 && (
                            <span className="text-indigo-700 font-semibold ml-1.5">+{item.overtimeHours}h OT</span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              item.status === 'present'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : item.status === 'overtime_only'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : item.status === 'half_day'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {formatAttendanceStatus(item.status)}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                            {formatVerificationStatus(item.verificationStatus)}
                          </span>
                        </td>
                        <td className="py-3 px-3 max-w-[220px] truncate text-slate-500" title={item.notes}>
                          {item.notes || '—'}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingRecord({ type: 'attendance', data: { ...item } })}
                              className="px-2.5 py-1 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
                              title="Edit attendance"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeletingRecord({
                                  type: 'attendance',
                                  id: item.id,
                                  title: `Attendance on ${formatDisplayDate(item.workDate)} (${item.regularHours}h regular, ${item.overtimeHours}h OT)`,
                                })
                              }
                              className="px-2.5 py-1 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
                              title="Delete attendance"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PAYMENT RECORDS */}
        {activeTab === 'payments' && (
          <div className="space-y-3">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading wage payments...</div>
            ) : filteredPayments.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <IndianRupee className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No payment records logged yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Record received cash/UPI payments as well as promised amounts to track outstanding wages.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                >
                  Record Payment
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Employer / Payer</th>
                      <th className="py-2.5 px-3">Received</th>
                      <th className="py-2.5 px-3">Recorded / Promised</th>
                      <th className="py-2.5 px-3">Mode</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Confirmation</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((item) => {
                      const promised = Boolean(item.isPromisedPayment) || item.paymentStatus === 'pending' || item.paymentMode === 'unpaid';
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                            {formatDisplayDate(item.paymentDate)}
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-800">
                            {item.payerName || 'Employer / Contractor'}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className={`font-bold ${!promised && item.amountPaidPaise > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                              {promised ? '₹0' : formatRupeesFromPaise(item.amountPaidPaise)}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                            {formatRupeesFromPaise(item.amountDuePaise || item.amountPaidPaise)}
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-600 whitespace-nowrap">
                            {formatPaymentMode(item.paymentMode)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                promised
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : item.paymentStatus === 'full'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {formatPaymentStatus(item.paymentStatus, promised)}
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                              {formatVerificationStatus(item.verificationStatus)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingRecord({ type: 'payment', data: { ...item } })}
                                className="px-2.5 py-1 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeletingRecord({
                                    type: 'payment',
                                    id: item.id,
                                    title: `Payment on ${formatDisplayDate(item.paymentDate)} (${formatRupeesFromPaise(item.amountDuePaise || item.amountPaidPaise)})`,
                                  })
                                }
                                className="px-2.5 py-1 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* EDIT MODAL (Complete fields & scrollable on mobile) */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <h2 className="text-base font-bold text-slate-900">
                Edit{' '}
                {editingRecord.type === 'attendance'
                  ? 'Attendance Log'
                  : editingRecord.type === 'payment'
                  ? 'Payment Record'
                  : 'Employment Agreement'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Close edit modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* COMPLETE EMPLOYMENT AGREEMENT EDIT FIELDS */}
              {editingRecord.type === 'employment' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Employer / Contractor Name *</label>
                    <input
                      type="text"
                      value={editingRecord.data.employerName || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, employerName: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Occupation / Trade</label>
                    <input
                      type="text"
                      value={editingRecord.data.occupation || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, occupation: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Wage Type</label>
                    <select
                      value={editingRecord.data.wageType || 'daily'}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, wageType: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="daily">Daily Wage</option>
                      <option value="hourly">Hourly Wage</option>
                      <option value="monthly">Monthly Salary</option>
                      <option value="piece_rate">Piece Rate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Agreed Rate (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={editingRecord.data.agreedRatePaise ? editingRecord.data.agreedRatePaise / 100 : ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: {
                            ...editingRecord.data,
                            agreedRatePaise: Math.round((parseFloat(e.target.value) || 0) * 100),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Regular Hours / Day</label>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      step="0.5"
                      value={editingRecord.data.standardHoursPerDay ?? ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: {
                            ...editingRecord.data,
                            standardHoursPerDay: e.target.value === '' ? '' : parseFloat(e.target.value),
                          },
                        })
                      }
                      placeholder="e.g. 8"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Overtime Rate (₹ / hr)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={
                        editingRecord.data.overtimeRatePaise !== undefined && editingRecord.data.overtimeRatePaise !== ''
                          ? editingRecord.data.overtimeRatePaise / 100
                          : ''
                      }
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: {
                            ...editingRecord.data,
                            overtimeRatePaise:
                              e.target.value === '' ? '' : Math.round((parseFloat(e.target.value) || 0) * 100),
                          },
                        })
                      }
                      placeholder="e.g. 150"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Workplace / Site Name</label>
                    <input
                      type="text"
                      value={editingRecord.data.workplaceName || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, workplaceName: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Status</label>
                    <select
                      value={editingRecord.data.status || 'active'}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, status: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="terminated">Ended</option>
                      <option value="disputed">Disputed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">District / City</label>
                    <input
                      type="text"
                      value={editingRecord.data.workplaceDistrict || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, workplaceDistrict: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">State</label>
                    <input
                      type="text"
                      value={editingRecord.data.workplaceState || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, workplaceState: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={editingRecord.data.startDate || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, startDate: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">End Date (Optional)</label>
                    <input
                      type="date"
                      value={editingRecord.data.endDate || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, endDate: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>
              )}

              {/* ATTENDANCE EDIT FIELDS (allows 0 regular hours for overtime-only) */}
              {editingRecord.type === 'attendance' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Work Date</label>
                    <input
                      type="date"
                      value={editingRecord.data.workDate || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, workDate: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Regular Hours (0 allowed for OT-only)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        value={editingRecord.data.regularHours ?? 0}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: { ...editingRecord.data, regularHours: parseFloat(e.target.value) || 0 },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Overtime Hours</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        value={editingRecord.data.overtimeHours ?? 0}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: { ...editingRecord.data, overtimeHours: parseFloat(e.target.value) || 0 },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Employer / Contractor</label>
                      <input
                        type="text"
                        value={editingRecord.data.contractorName || ''}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: { ...editingRecord.data, contractorName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Site Name</label>
                      <input
                        type="text"
                        value={editingRecord.data.siteName || ''}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: { ...editingRecord.data, siteName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PAYMENT EDIT FIELDS */}
              {editingRecord.type === 'payment' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Payment Date</label>
                    <input
                      type="date"
                      value={editingRecord.data.paymentDate || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, paymentDate: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Amount Received (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={(editingRecord.data.amountPaidPaise || 0) / 100}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: {
                              ...editingRecord.data,
                              amountPaidPaise: Math.round((parseFloat(e.target.value) || 0) * 100),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Amount Due / Promised (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={(editingRecord.data.amountDuePaise || 0) / 100}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: {
                              ...editingRecord.data,
                              amountDuePaise: Math.round((parseFloat(e.target.value) || 0) * 100),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Payment Mode</label>
                      <select
                        value={editingRecord.data.paymentMode || 'cash'}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: { ...editingRecord.data, paymentMode: e.target.value as PaymentMode },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      >
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cheque">Cheque</option>
                        <option value="unpaid">Unpaid / Promised</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Payment Status</label>
                      <select
                        value={editingRecord.data.paymentStatus || 'full'}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            data: {
                              ...editingRecord.data,
                              paymentStatus: e.target.value as PaymentStatus,
                              isPromisedPayment: e.target.value === 'pending',
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      >
                        <option value="full">Received (Full)</option>
                        <option value="partial">Received (Partial)</option>
                        <option value="pending">Promised (Not Received)</option>
                        <option value="delayed">Delayed</option>
                        <option value="disputed">Disputed</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSubmittingEdit}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                {isSubmittingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>{isSubmittingEdit ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingRecord && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Record?</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Are you sure you want to permanently remove <strong>{deletingRecord.title}</strong>? This action cannot
                  be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isDeleting ? 'Deleting...' : 'Delete Permanently'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
