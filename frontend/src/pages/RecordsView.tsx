/**
 * ShramShield AI - Records & Employment Management View
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsService } from '../services/records.service';
import type {
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
  RecordsSummaryResponse,
} from '../types/records.types';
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
} from 'lucide-react';

interface RecordsViewProps {
  onNavigate: (view: string) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({ onNavigate }) => {
  const { idToken } = useAuth();

  const [activeTab, setActiveTab] = useState<'employments' | 'attendance' | 'payments'>('attendance');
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
        recordsService.getSummary().catch(() => null),
        recordsService.getEmployments().catch(() => ({ items: [], total: 0, hasMore: false })),
        recordsService.getAttendance().catch(() => ({ items: [], total: 0, hasMore: false })),
        recordsService.getPayments().catch(() => ({ items: [], total: 0, hasMore: false })),
      ]);

      if (sum) setSummary(sum);
      setEmployments(empRes.items);
      setAttendance(attRes.items);
      setPayments(payRes.items);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [idToken]);

  // Handle Edit Submission
  const handleSaveEdit = async () => {
    if (!editingRecord) return;
    setIsSubmittingEdit(true);
    setErrorMessage(null);

    try {
      if (editingRecord.type === 'employment') {
        await recordsService.updateEmployment(editingRecord.data.id, editingRecord.data);
      } else if (editingRecord.type === 'attendance') {
        await recordsService.updateAttendance(editingRecord.data.id, editingRecord.data);
      } else if (editingRecord.type === 'payment') {
        await recordsService.updatePayment(editingRecord.data.id, editingRecord.data);
      }

      setSuccessMessage('Record updated successfully.');
      setTimeout(() => setSuccessMessage(null), 3000);
      setEditingRecord(null);
      await loadData(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update record.');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  // Handle Delete Confirmation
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
      setTimeout(() => setSuccessMessage(null), 3000);
      setDeletingRecord(null);
      await loadData(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete record.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered lists
  const filteredEmployments = employments.filter((e) => {
    const matchesSearch =
      e.employerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.occupation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.workplaceName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAttendance = attendance.filter((a) => {
    const matchesSearch =
      a.workDate.includes(searchQuery) ||
      (a.contractorName && a.contractorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.siteName && a.siteName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.paymentDate.includes(searchQuery) ||
      (p.payerName && p.payerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.paymentMode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employment & Work Records</h1>
              <p className="text-xs text-slate-500">
                Worker-confirmed employment agreements, daily attendance logs, and verified wage payments.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors shadow-xs"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => onNavigate('voice-log')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Log Work with Voice</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-700">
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
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-500 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Aggregate Statistics Header */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Briefcase className="w-3.5 h-3.5 text-amber-600" />
              <span>Active Jobs</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{summary.activeEmployments}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{summary.totalEmployments} total contracts</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Days Logged</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{summary.totalAttendanceDays}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{summary.totalHoursWorked.toFixed(1)} total hours</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <IndianRupee className="w-3.5 h-3.5 text-purple-600" />
              <span>Wages Received</span>
            </div>
            <div className="text-2xl font-bold text-emerald-700">₹{summary.totalWagesReceivedRupees.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{(summary.totalWagesReceivedPaise).toLocaleString('en-IN')} paise</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Wages Pending / Promised</span>
            </div>
            <div className="text-2xl font-bold text-amber-700">₹{summary.totalWagesPendingRupees.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Expected / Promised claim</div>
          </div>
        </div>
      )}

      {/* Tabs & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          {/* Tab Selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => {
                setActiveTab('attendance');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'attendance'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Attendance History ({attendance.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('payments');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'payments'
                  ? 'bg-white text-purple-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <IndianRupee className="w-3.5 h-3.5" />
              <span>Payment Records ({payments.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('employments');
                setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'employments'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Agreements ({employments.length})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search contractor, date, site..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Tab 1: Attendance History */}
        {activeTab === 'attendance' && (
          <div className="space-y-3">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading attendance logs...</div>
            ) : filteredAttendance.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500 font-medium">No attendance records logged yet.</p>
                <button
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold"
                >
                  Log First Day Attendance
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3">Work Date</th>
                      <th className="py-2.5 px-3">Contractor / Site</th>
                      <th className="py-2.5 px-3">Hours Logged</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Verification</th>
                      <th className="py-2.5 px-3">Spoken Note</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendance.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900">{item.workDate}</td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-slate-800">{item.contractorName || 'General Contractor'}</div>
                          {item.siteName && <div className="text-[11px] text-slate-400">{item.siteName}</div>}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-slate-900">{item.regularHours} hrs</span>
                          {item.overtimeHours > 0 && (
                            <span className="text-amber-700 font-medium ml-1">+{item.overtimeHours}h OT</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              item.status === 'present'
                                ? 'bg-emerald-100 text-emerald-800'
                                : item.status === 'half_day'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {item.verificationStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 max-w-xs truncate text-slate-500" title={item.notes}>
                          {item.notes || '—'}
                        </td>
                        <td className="py-3 px-3 text-right space-x-1">
                          <button
                            onClick={() => setEditingRecord({ type: 'attendance', data: { ...item } })}
                            className="p-1 text-slate-500 hover:text-amber-700 hover:bg-slate-100 rounded"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingRecord({
                                type: 'attendance',
                                id: item.id,
                                title: `Attendance on ${item.workDate} (${item.regularHours} hrs)`,
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-700 hover:bg-slate-100 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Payment Records */}
        {activeTab === 'payments' && (
          <div className="space-y-3">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading wage payments...</div>
            ) : filteredPayments.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <IndianRupee className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500 font-medium">No wage payments recorded yet.</p>
                <button
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold"
                >
                  Record First Payment
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Paid By / Contractor</th>
                      <th className="py-2.5 px-3">Amount Paid</th>
                      <th className="py-2.5 px-3">Amount Due</th>
                      <th className="py-2.5 px-3">Mode</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Verification</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900">{item.paymentDate}</td>
                        <td className="py-3 px-3 font-medium text-slate-800">
                          {item.payerName || 'Direct Contractor'}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`font-bold ${item.amountPaidPaise > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                            ₹{(item.amountPaidPaise / 100).toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          ₹{(item.amountDuePaise / 100).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3 uppercase text-[10px] font-semibold text-slate-600">
                          {item.paymentMode.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              item.paymentStatus === 'full'
                                ? 'bg-emerald-100 text-emerald-800'
                                : item.paymentStatus === 'pending'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {item.paymentStatus === 'pending' ? 'Promised / Pending' : item.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {item.verificationStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right space-x-1">
                          <button
                            onClick={() => setEditingRecord({ type: 'payment', data: { ...item } })}
                            className="p-1 text-slate-500 hover:text-purple-700 hover:bg-slate-100 rounded"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingRecord({
                                type: 'payment',
                                id: item.id,
                                title: `Payment on ${item.paymentDate} (₹${item.amountDuePaise / 100})`,
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-700 hover:bg-slate-100 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Employment Agreements */}
        {activeTab === 'employments' && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading employment agreements...</div>
            ) : filteredEmployments.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500 font-medium">No employment agreements created yet.</p>
                <button
                  onClick={() => onNavigate('voice-log')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold"
                >
                  Create Agreement with Voice
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEmployments.map((emp) => (
                  <div key={emp.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3 hover:shadow-xs transition-shadow">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{emp.employerName}</h3>
                        <p className="text-xs text-slate-500">{emp.occupation}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          emp.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Agreed Rate:</span>
                        <span className="font-bold text-slate-900">
                          ₹{(emp.agreedRatePaise / 100).toLocaleString('en-IN')} / {emp.wageType}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Workplace:</span>
                        <span className="font-medium text-slate-800 truncate max-w-[160px]">
                          {emp.workplaceName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Location:</span>
                        <span className="font-medium text-slate-800">
                          {emp.workplaceDistrict}, {emp.workplaceState}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Start Date:</span>
                        <span className="font-medium text-slate-800">{emp.startDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Verification:</span>
                        <span className="font-mono text-[10px] bg-slate-200/70 px-1 py-0.5 rounded">
                          {emp.verificationStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => setEditingRecord({ type: 'employment', data: { ...emp } })}
                        className="px-2.5 py-1 text-slate-600 hover:text-amber-800 hover:bg-slate-200/60 rounded text-xs font-semibold flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() =>
                          setDeletingRecord({
                            type: 'employment',
                            id: emp.id,
                            title: `Agreement with ${emp.employerName} (${emp.occupation})`,
                          })
                        }
                        className="px-2.5 py-1 text-slate-400 hover:text-red-700 hover:bg-slate-200/60 rounded text-xs font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Edit {editingRecord.type === 'attendance' ? 'Attendance Log' : editingRecord.type === 'payment' ? 'Payment Record' : 'Employment Agreement'}
              </h2>
              <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Attendance Edit Fields */}
            {editingRecord.type === 'attendance' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Work Date</label>
                  <input
                    type="date"
                    value={editingRecord.data.workDate || ''}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, workDate: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Regular Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="24"
                      value={editingRecord.data.regularHours || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, regularHours: parseFloat(e.target.value) || 0 },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Overtime Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={editingRecord.data.overtimeHours || ''}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, overtimeHours: parseFloat(e.target.value) || 0 },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Contractor / Site Name</label>
                  <input
                    type="text"
                    value={editingRecord.data.contractorName || ''}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, contractorName: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* Payment Edit Fields */}
            {editingRecord.type === 'payment' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={editingRecord.data.paymentDate || ''}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, paymentDate: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Amount Paid (Rupees)</label>
                    <input
                      type="number"
                      min="0"
                      value={(editingRecord.data.amountPaidPaise / 100) || 0}
                      onChange={(e) => {
                        const rupees = parseFloat(e.target.value) || 0;
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, amountPaidPaise: Math.round(rupees * 100) },
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Amount Due (Rupees)</label>
                    <input
                      type="number"
                      min="0"
                      value={(editingRecord.data.amountDuePaise / 100) || 0}
                      onChange={(e) => {
                        const rupees = parseFloat(e.target.value) || 0;
                        setEditingRecord({
                          ...editingRecord,
                          data: { ...editingRecord.data, amountDuePaise: Math.round(rupees * 100) },
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Payment Status</label>
                  <select
                    value={editingRecord.data.paymentStatus || 'full'}
                    onChange={(e: any) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, paymentStatus: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="full">Full (पूर्ण)</option>
                    <option value="partial">Partial (आंशिक)</option>
                    <option value="pending">Pending / Promised (लंबित)</option>
                    <option value="delayed">Delayed (विलंबित)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Employment Edit Fields */}
            {editingRecord.type === 'employment' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Employer / Contractor Name</label>
                  <input
                    type="text"
                    value={editingRecord.data.employerName || ''}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, employerName: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Agreed Rate (Rupees)</label>
                  <input
                    type="number"
                    min="1"
                    value={(editingRecord.data.agreedRatePaise / 100) || 0}
                    onChange={(e) => {
                      const rupees = parseFloat(e.target.value) || 0;
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, agreedRatePaise: Math.round(rupees * 100) },
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Status</label>
                  <select
                    value={editingRecord.data.status || 'active'}
                    onChange={(e: any) =>
                      setEditingRecord({
                        ...editingRecord,
                        data: { ...editingRecord.data, status: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="active">Active (सक्रिय)</option>
                    <option value="completed">Completed (समाप्त)</option>
                    <option value="terminated">Terminated (निरस्त)</option>
                    <option value="disputed">Disputed (विवादित)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSubmittingEdit}
                className="px-4 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSubmittingEdit ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRecord && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-bold text-slate-900 text-sm">Confirm Record Deletion</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to permanently delete:
              </p>
              <p className="text-xs font-semibold text-slate-800 bg-slate-50 p-2 rounded-lg border border-slate-200">
                {deletingRecord.title}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setDeletingRecord(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                {isDeleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordsView;
