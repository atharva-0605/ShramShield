/**
 * ShramShield AI - Multimodal Evidence Extraction & Evidence Vault View
 * Phase 4.1 & 4.2: Multimodal Upload, Gemini AI Extraction, Confirmation & Evidence Vault
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  Camera,
  FileText,
  ShieldCheck,
  AlertCircle,
  Clock,
  Building2,
  Calendar,
  IndianRupee,
  Layers,
  Copy,
  Check,
  RefreshCw,
  Eye,
  Lock,
  ChevronRight,
  Search,
  Trash2,
  X,
  Filter,
  FolderCheck,
  Sparkles,
} from 'lucide-react';
import { evidenceService } from '../services/evidence.service';
import { recordsService } from '../services/records.service';
import { useAuth } from '../context/AuthContext';
import type {
  EvidenceAnalysisData,
  EvidenceDocumentType,
  DocumentLegibility,
  SavedEvidenceItem,
} from '../types/evidence.types';
import type { EmploymentRecord } from '../types/records.types';

interface EvidenceViewProps {
  onNavigate?: (view: string) => void;
}

export const EvidenceView: React.FC<EvidenceViewProps> = ({ onNavigate }) => {
  const { idToken, isDemo, demoRefreshNonce } = useAuth();
  // Navigation / Tabs state
  const [activeTab, setActiveTab] = useState<'upload' | 'vault'>('upload');

  // File state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Form & Consent state
  const [userConsent, setUserConsent] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi' | 'mr'>('en');

  // Processing & Result state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [extractedResult, setExtractedResult] = useState<EvidenceAnalysisData | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Editable fields state (for worker review/correction)
  const [editableData, setEditableData] = useState<any | null>(null);

  // Confirmation & Linking state
  const [employments, setEmployments] = useState<EmploymentRecord[]>([]);
  const [selectedEmploymentId, setSelectedEmploymentId] = useState<string>('');
  const [workerNotes, setWorkerNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<{
    message: string;
    evidenceId: string;
    isDuplicate?: boolean;
  } | null>(null);

  // Evidence Vault State
  const [vaultItems, setVaultItems] = useState<SavedEvidenceItem[]>([]);
  const [loadingVault, setLoadingVault] = useState(false);
  const [vaultFilterType, setVaultFilterType] = useState<string>('all');
  const [vaultSearch, setVaultSearch] = useState<string>('');
  const [selectedVaultItem, setSelectedVaultItem] = useState<SavedEvidenceItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<SavedEvidenceItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Fetch employments for record linking dropdown
  useEffect(() => {
    if (!idToken) return;
    recordsService
      .getEmployments(100, idToken)
      .then((res) => {
        if (res && res.items) setEmployments(res.items);
      })
      .catch((err) => console.warn('Could not load employments for linking:', err));
  }, [idToken, demoRefreshNonce]);

  useEffect(() => {
    if (activeTab === 'vault' && idToken) {
      loadVaultRecords();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoRefreshNonce]);

  // Fetch Evidence Vault records
  const loadVaultRecords = async () => {
    setLoadingVault(true);
    try {
      const res = await evidenceService.getEvidenceList({
        documentType: vaultFilterType !== 'all' ? vaultFilterType : undefined,
        search: vaultSearch.trim() || undefined,
        limit: 50,
      });
      setVaultItems(res.items || []);
    } catch (err: unknown) {
      console.warn('Failed to load vault items:', err);
    } finally {
      setLoadingVault(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'vault') {
      loadVaultRecords();
    }
  }, [activeTab, vaultFilterType]);

  // Handle Search submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadVaultRecords();
  };

  // File selection handler
  const handleFileSelect = (file: File) => {
    setError(null);
    setSaveSuccess(null);
    setExtractedResult(null);
    setEditableData(null);

    // Size validation: 10MB
    if (file.size > 10 * 1024 * 1024) {
      setError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 10 MB.`);
      return;
    }

    // MIME type validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Unsupported file type. Please upload a JPEG, PNG, WebP image or PDF document.');
      return;
    }

    setSelectedFile(file);

    // Create thumbnail preview
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setFileBase64(base64String);
    };
    reader.onerror = () => {
      setError('Failed to read document file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Generate a crisp fictional Ramesh Kumar wage slip PNG in-browser for live Gemini Vision demo testing
  const handleLoadSampleWageSlip = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 760;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 720, 440);

      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(20, 20, 720, 68);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('SUNRISE CONSTRUCTION — WEEKLY WAGE SLIP (SAMPLE)', 42, 62);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('Worker Name: Ramesh Kumar', 44, 128);
      ctx.fillText('Occupation: Construction Worker', 420, 128);
      ctx.font = '16px sans-serif';
      ctx.fillText('Site: Andheri West Metro Site, Mumbai, Maharashtra', 44, 162);
      ctx.fillText('Period: 07 Dec 2026 to 12 Dec 2026 (6 Working Days)', 44, 194);

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, 216);
      ctx.lineTo(720, 216);
      ctx.stroke();

      ctx.font = '16px sans-serif';
      ctx.fillText('Agreed Daily Wage: Rs. 800 / day (8 Regular Hours/day)', 44, 250);
      ctx.fillText('Regular Hours Worked: 48 hrs  ->  Rs. 4,800', 44, 282);
      ctx.fillText('Overtime Worked: 4 hrs @ Rs. 150 / hr  ->  Rs. 600', 44, 314);
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('Total Expected Wages: Rs. 5,400', 44, 352);

      ctx.fillStyle = '#047857';
      ctx.fillText('Amount Paid via UPI (13 Dec 2026, Ref: UPI-998821): Rs. 3,000', 44, 388);
      ctx.fillStyle = '#b45309';
      ctx.font = '15px sans-serif';
      ctx.fillText('Promised Next Week (Unpaid): Rs. 1,000  |  Balance Remaining: Rs. 2,400', 44, 422);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'fictional_sunrise_wage_slip_demo.png', { type: 'image/png' });
        handleFileSelect(file);
      }, 'image/png');
    } catch {
      setError('Unable to generate sample wage slip image in this browser.');
    }
  };

  const handleClearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setFileBase64('');
    setPreviewUrl(null);
    setError(null);
    setSaveSuccess(null);
    setExtractedResult(null);
    setEditableData(null);
    setSelectedEmploymentId('');
    setWorkerNotes('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // Process Document
  const handleAnalyze = async () => {
    if (!selectedFile || !fileBase64) {
      setError('Please select or capture a document to analyze.');
      return;
    }
    if (!userConsent) {
      setError('Please provide worker consent to proceed with AI analysis.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSaveSuccess(null);

    try {
      setProcessingStage('Validating document format and computing SHA-256 fingerprint...');
      await new Promise((r) => setTimeout(r, 400));

      setProcessingStage('Analyzing with Gemini Multimodal AI (OCR, document classification, wages)...');

      const result = await evidenceService.extractEvidence({
        fileBase64,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
        userConsent,
        preferredLanguage,
      });

      setExtractedResult(result);
      setEditableData({ ...result.extractedData });

      // Try auto-matching employment agreement by employer name
      if (result.extractedData.employerName && employments.length > 0) {
        const match = employments.find((e) =>
          e.employerName.toLowerCase().includes(result.extractedData.employerName!.toLowerCase())
        );
        if (match) {
          setSelectedEmploymentId(match.id);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Evidence extraction failed.';
      setError(msg);
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  // Confirm and persist to Evidence Vault
  const handleConfirmAndSave = async () => {
    if (!extractedResult || !editableData) return;
    setIsSaving(true);
    setError(null);
    setSaveSuccess(null);

    try {
      const res = await evidenceService.confirmEvidence({
        documentType: extractedResult.documentType,
        source: 'file_upload',
        mimeType: extractedResult.fileMetadata.mimeType,
        fileName: extractedResult.fileMetadata.fileName,
        fileSizeBytes: extractedResult.fileMetadata.fileSizeBytes,
        sha256Hash: extractedResult.fileMetadata.sha256Hash,
        documentLegibility: extractedResult.documentLegibility,
        confidence: extractedResult.confidence,
        isEmploymentRelated: extractedResult.isEmploymentRelated,
        rawOcrSnippet: editableData.rawOcrSnippet || extractedResult.extractedData.rawOcrSnippet,
        limitations: editableData.limitations || extractedResult.extractedData.limitations,
        missingFields: editableData.missingFields || extractedResult.extractedData.missingFields,
        aiExtractedData: extractedResult.extractedData,
        workerConfirmedData: {
          employerName: editableData.employerName,
          workerName: editableData.workerName,
          contractorPhone: editableData.contractorPhone,
          workLocation: editableData.workLocation,
          dates: editableData.dates,
          hours: editableData.hours,
          wages: editableData.wages,
          payment: editableData.payment,
        },
        hasWorkerEdits: JSON.stringify(editableData) !== JSON.stringify(extractedResult.extractedData),
        workerNotes: workerNotes.trim() || undefined,
        employmentId: selectedEmploymentId ? selectedEmploymentId : undefined,
      });

      setSaveSuccess({
        message: res.message,
        evidenceId: res.evidenceId,
        isDuplicate: res.isDuplicate,
      });

      // Reload vault list in background
      loadVaultRecords();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save confirmed evidence to Vault.';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Delete evidence record
  const handleDeleteEvidence = async (id: string) => {
    setIsDeleting(true);
    try {
      await evidenceService.deleteEvidence(id);
      setVaultItems((prev) => prev.filter((item) => item.id !== id));
      setItemToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete evidence record.';
      alert(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const getDocTypeBadge = (type: EvidenceDocumentType | string) => {
    const labels: Record<string, { label: string; color: string }> = {
      wage_slip: { label: 'Wage / Pay Slip', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
      attendance_register: { label: 'Attendance Register', color: 'bg-blue-50 text-blue-800 border-blue-200' },
      payment_receipt: { label: 'Payment Receipt / UPI', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
      whatsapp_chat: { label: 'WhatsApp Chat', color: 'bg-teal-50 text-teal-800 border-teal-200' },
      handwritten_diary: { label: 'Work Diary / Khata', color: 'bg-amber-50 text-amber-800 border-amber-200' },
      identity_card: { label: 'Site ID Card', color: 'bg-purple-50 text-purple-800 border-purple-200' },
      other: { label: 'Employment Evidence', color: 'bg-slate-50 text-slate-800 border-slate-200' },
      unrelated: { label: 'Non-Employment Document', color: 'bg-red-50 text-red-800 border-red-200' },
    };
    const item = labels[type] || labels.other;
    return (
      <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${item.color}`}>
        {item.label}
      </span>
    );
  };

  const getLegibilityBadge = (leg: DocumentLegibility | string) => {
    const labels: Record<string, { label: string; color: string }> = {
      legible: { label: 'Clear & Legible', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      partially_legible: { label: 'Partially Legible', color: 'bg-amber-50 text-amber-700 border-amber-200' },
      illegible: { label: 'Illegible / Blurry', color: 'bg-red-50 text-red-700 border-red-200' },
    };
    const item = labels[leg] || labels.partially_legible;
    return (
      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${item.color}`}>
        {item.label}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Evidence Vault &amp; AI Extraction</h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Upload wage slips, WhatsApp screenshots, or diaries for in-memory extraction and SHA-256 metadata preservation
              </p>
            </div>
          </div>
        </div>

        {/* Tab & Navigation Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>View All Records</span>
            </button>
          )}

          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'upload'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload &amp; Extract</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'vault'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderCheck className="w-4 h-4 text-emerald-600" />
              <span>Evidence Vault</span>
              {vaultItems.length > 0 && (
                <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                  {vaultItems.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: UPLOAD & EXTRACT
         ========================================================================= */}
      {activeTab === 'upload' && (
        <div className="space-y-8">
          {/* Honest File Handling & Hash Disclosure Banner */}
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200 rounded-2xl p-4 sm:p-5 shadow-xs flex items-start gap-3.5">
            <div className="p-2 bg-white text-blue-700 rounded-xl shadow-xs border border-blue-100 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-blue-900">
                Document Handling, AI Processing &amp; Integrity Hash Notice
              </h3>
              <p className="text-xs text-blue-900/90 leading-relaxed">
                With your consent, uploaded files are sent to <strong>Google Gemini</strong> for temporary extraction.{' '}
                <strong>ShramShield does not permanently store original uploaded files</strong>—when you confirm, only your{' '}
                <strong>worker-confirmed metadata</strong> and a <strong>SHA-256 file integrity hash</strong> are saved in your Evidence Vault.
                A SHA-256 hash identifies a specific file byte-for-byte, but does not independently verify document authenticity.{' '}
                <strong>Always keep your original paper or digital documents safely.</strong>
              </p>
            </div>
          </div>

          {/* Success Banner when Saved */}
          {saveSuccess && (
            <div
              className={`p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                saveSuccess.isDuplicate
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    saveSuccess.isDuplicate ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {saveSuccess.isDuplicate ? 'Duplicate Document Recognized' : 'Evidence Saved Successfully'}
                  </h4>
                  <p className="text-xs mt-0.5 leading-relaxed">{saveSuccess.message}</p>
                  <p className="text-[11px] font-mono text-slate-600 mt-1">
                    Record ID: {saveSuccess.evidenceId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('vault')}
                className="px-4 py-2 bg-white text-xs font-bold border rounded-xl shadow-xs hover:bg-slate-50 transition-colors shrink-0 flex items-center gap-1.5"
              >
                <FolderCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Open Evidence Vault</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Upload & Preview Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: File Dropzone & Camera Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-blue-600" />
                  <span>Document Input</span>
                </h2>

                {/* Dropzone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-50/50'
                      : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                  />

                  {selectedFile ? (
                    <div className="space-y-3">
                      {previewUrl ? (
                        <div className="relative mx-auto max-w-[200px] max-h-[160px] rounded-xl overflow-hidden shadow-xs border border-slate-200 bg-white">
                          <img
                            src={previewUrl}
                            alt="Document Preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="mx-auto w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
                          <FileText className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold text-slate-800 truncate max-w-xs mx-auto">
                          {selectedFile.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                        </p>
                      </div>
                      <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-semibold">
                        Ready for AI Extraction
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-blue-600 hover:underline">Click to upload</span> or drag and drop
                      </div>
                      <p className="text-[11px] text-slate-400">
                        JPEG, PNG, WebP or PDF (up to 10 MB)
                      </p>
                    </div>
                  )}
                </div>

                {/* Demo / Quick Test Fictional Wage Slip Button */}
                <button
                  type="button"
                  onClick={handleLoadSampleWageSlip}
                  className="w-full py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isDemo
                      ? 'Load Fictional Sample Wage Slip (PNG) for Live AI Test'
                      : 'Try With Fictional Sample Wage Slip (PNG)'}
                  </span>
                </button>

                {/* Camera Capture Alternative */}
                <div className="flex items-center gap-2">
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full py-2.5 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-slate-600" />
                    <span>Capture with Camera</span>
                  </button>

                  {selectedFile && (
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="py-2.5 px-3 text-red-600 hover:bg-red-50 border border-red-200 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Language Preference for Prompts */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <label className="text-xs font-semibold text-slate-700">
                    Preferred Language for Explanations:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { code: 'en', label: 'English' },
                      { code: 'hi', label: 'हिंदी' },
                      { code: 'mr', label: 'मराठी' },
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setPreferredLanguage(lang.code as any)}
                        className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          preferredLanguage === lang.code
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Consent Checkbox */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userConsent}
                      onChange={(e) => setUserConsent(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs text-slate-600 leading-relaxed">
                      I consent to sending this document to Google Gemini for temporary extraction. I understand ShramShield
                      does not permanently retain original files, and I will keep my original copy.
                    </span>
                  </label>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Analyze Action Button */}
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={!selectedFile || !userConsent || isProcessing}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Extracting with Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Analyze Document with Gemini AI</span>
                    </>
                  )}
                </button>

                {/* Live Progress Stage */}
                {isProcessing && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1.5 animate-pulse">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{processingStage}</span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-600 h-1.5 rounded-full animate-indeterminate" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: AI Extraction Preview & Worker Review */}
            <div className="lg:col-span-7">
              {!extractedResult ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-xs flex flex-col items-center justify-center min-h-[360px] space-y-3">
                  <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center">
                    <Eye className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-700">No Document Analyzed Yet</h3>
                  <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                    Upload a wage slip, muster roll, attendance sheet, or WhatsApp chat screenshot and click Analyze to view extracted fields.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
                  {/* Result Header & Document Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>AI Extraction Result</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Review and edit values before confirming into your Evidence Vault
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {getDocTypeBadge(extractedResult.documentType)}
                      {getLegibilityBadge(extractedResult.documentLegibility)}
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-full border border-slate-200">
                        {extractedResult.confidence.toUpperCase()} Confidence
                      </span>
                    </div>
                  </div>

                  {/* SHA-256 Cryptographic Fingerprint */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                        SHA-256 Document Fingerprint:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyHash(extractedResult.fileMetadata.sha256Hash)}
                        className="text-[11px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                      >
                        {copiedHash ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Hash</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="font-mono text-[11px] text-slate-700 break-all select-all">
                      {extractedResult.fileMetadata.sha256Hash}
                    </p>
                  </div>

                  {/* Editable Fields Form */}
                  <div className="space-y-4">
                    {/* Section 1: Employer & Work Info */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-amber-600" />
                        <span>Employer & Workplace</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Employer / Contractor Name:
                          </label>
                          <input
                            type="text"
                            value={editableData?.employerName || ''}
                            onChange={(e) =>
                              setEditableData({ ...editableData, employerName: e.target.value })
                            }
                            placeholder="e.g. Ramesh Construction"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Worker Name on Document:
                          </label>
                          <input
                            type="text"
                            value={editableData?.workerName || ''}
                            onChange={(e) =>
                              setEditableData({ ...editableData, workerName: e.target.value })
                            }
                            placeholder="e.g. Suresh Kumar"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Contractor Contact / Phone:
                          </label>
                          <input
                            type="text"
                            value={editableData?.contractorPhone || ''}
                            onChange={(e) =>
                              setEditableData({ ...editableData, contractorPhone: e.target.value })
                            }
                            placeholder="e.g. +91 98765 43210"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Work Location / Site:
                          </label>
                          <input
                            type="text"
                            value={editableData?.workLocation || ''}
                            onChange={(e) =>
                              setEditableData({ ...editableData, workLocation: e.target.value })
                            }
                            placeholder="e.g. Sector 62, Noida"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Dates & Hours */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-emerald-600" />
                        <span>Dates & Working Hours</span>
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Issue Date:
                          </label>
                          <input
                            type="text"
                            value={editableData?.dates?.issueDate || ''}
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                dates: { ...editableData.dates, issueDate: e.target.value },
                              })
                            }
                            placeholder="YYYY-MM-DD"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Period Start:
                          </label>
                          <input
                            type="text"
                            value={editableData?.dates?.periodStartDate || ''}
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                dates: { ...editableData.dates, periodStartDate: e.target.value },
                              })
                            }
                            placeholder="YYYY-MM-DD"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Period End:
                          </label>
                          <input
                            type="text"
                            value={editableData?.dates?.periodEndDate || ''}
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                dates: { ...editableData.dates, periodEndDate: e.target.value },
                              })
                            }
                            placeholder="YYYY-MM-DD"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Days Worked:
                          </label>
                          <input
                            type="number"
                            value={editableData?.hours?.daysWorked ?? ''}
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                hours: {
                                  ...editableData.hours,
                                  daysWorked: e.target.value ? parseFloat(e.target.value) : null,
                                },
                              })
                            }
                            placeholder="e.g. 26"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Wages & Payment Breakdown */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <IndianRupee className="w-4 h-4 text-purple-600" />
                        <span>Wages & Payment Received</span>
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Wage Rate (₹):
                          </label>
                          <input
                            type="number"
                            value={
                              editableData?.wages?.wageRatePaise
                                ? editableData.wages.wageRatePaise / 100
                                : ''
                            }
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                wages: {
                                  ...editableData.wages,
                                  wageRatePaise: e.target.value
                                    ? Math.round(parseFloat(e.target.value) * 100)
                                    : null,
                                },
                              })
                            }
                            placeholder="Rate in ₹"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Gross Amount (₹):
                          </label>
                          <input
                            type="number"
                            value={
                              editableData?.wages?.grossAmountPaise
                                ? editableData.wages.grossAmountPaise / 100
                                : ''
                            }
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                wages: {
                                  ...editableData.wages,
                                  grossAmountPaise: e.target.value
                                    ? Math.round(parseFloat(e.target.value) * 100)
                                    : null,
                                },
                              })
                            }
                            placeholder="Gross ₹"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Deductions (₹):
                          </label>
                          <input
                            type="number"
                            value={
                              editableData?.wages?.deductionsPaise
                                ? editableData.wages.deductionsPaise / 100
                                : ''
                            }
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                wages: {
                                  ...editableData.wages,
                                  deductionsPaise: e.target.value
                                    ? Math.round(parseFloat(e.target.value) * 100)
                                    : null,
                                },
                              })
                            }
                            placeholder="Deductions ₹"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-800 block mb-1">
                            Net Pay Amount (₹):
                          </label>
                          <input
                            type="number"
                            value={
                              editableData?.wages?.netAmountPaise
                                ? editableData.wages.netAmountPaise / 100
                                : ''
                            }
                            onChange={(e) =>
                              setEditableData({
                                ...editableData,
                                wages: {
                                  ...editableData.wages,
                                  netAmountPaise: e.target.value
                                    ? Math.round(parseFloat(e.target.value) * 100)
                                    : null,
                                },
                              })
                            }
                            placeholder="Net Amount ₹"
                            className="w-full text-xs px-3 py-2 border-2 border-emerald-400 bg-emerald-50/20 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 4: OCR Snippet & Limitations */}
                    <div className="space-y-2 pt-3 border-t border-slate-100">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span>OCR Snippet & AI Observations</span>
                      </h3>
                      {editableData?.rawOcrSnippet && (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <p className="text-[11px] font-mono text-slate-700 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto">
                            {editableData.rawOcrSnippet}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {editableData?.missingFields?.map((mf: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-md text-[10px]"
                          >
                            Missing: {mf}
                          </span>
                        ))}
                        {editableData?.limitations?.map((lim: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-[10px]"
                          >
                            Observation: {lim}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Section 5: Employment Record Linking & Worker Notes (Phase 4.2) */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-600" />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Link to Employment Agreement (Optional)
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Associated Employer / Contract:
                          </label>
                          <select
                            value={selectedEmploymentId}
                            onChange={(e) => setSelectedEmploymentId(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          >
                            <option value="">-- Do not link (Standalone Document) --</option>
                            {employments.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.employerName} ({emp.workplaceName || emp.occupation})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">
                            Worker Notes / Verification Context:
                          </label>
                          <input
                            type="text"
                            value={workerNotes}
                            onChange={(e) => setWorkerNotes(e.target.value)}
                            placeholder="e.g. Sent by Ramesh contractor via WhatsApp"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Confirmation & Save Action */}
                  <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500">
                      Saving marks this evidence as <strong>Worker-Confirmed</strong> with SHA-256 integrity verification.
                    </p>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handleClearFile}
                        className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmAndSave}
                        disabled={isSaving}
                        className="flex-1 sm:flex-none px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Saving to Vault...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>Confirm & Save to Evidence Vault</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: EVIDENCE VAULT (Saved Records)
         ========================================================================= */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          {/* Vault Top Bar: Filter Pills, Search, Refresh */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <FolderCheck className="w-4 h-4 text-emerald-600" />
                  <span>Saved Evidence Records</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200">
                    {vaultItems.length} Records
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Worker-confirmed evidence metadata and cryptographic SHA-256 fingerprints ready for dispute resolution.
                </p>
              </div>

              {/* Search Form */}
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vaultSearch}
                    onChange={(e) => setVaultSearch(e.target.value)}
                    placeholder="Search employer, notes..."
                    className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                  />
                  {vaultSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setVaultSearch('');
                        loadVaultRecords();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={loadVaultRecords}
                  disabled={loadingVault}
                  className="p-2 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shrink-0"
                  title="Refresh Vault"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingVault ? 'animate-spin' : ''}`} />
                </button>
              </form>
            </div>

            {/* Document Type Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filter:
              </span>
              {[
                { id: 'all', label: 'All Documents' },
                { id: 'wage_slip', label: 'Wage Slips' },
                { id: 'attendance_register', label: 'Attendance Registers' },
                { id: 'payment_receipt', label: 'Payment Receipts' },
                { id: 'whatsapp_chat', label: 'WhatsApp Chats' },
                { id: 'handwritten_diary', label: 'Work Diaries' },
                { id: 'other', label: 'Other Documents' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setVaultFilterType(filter.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    vaultFilterType === filter.id
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Records Grid */}
          {loadingVault ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-xs">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Loading saved evidence records...</p>
            </div>
          ) : vaultItems.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                <FolderCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No Evidence Records Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {vaultSearch || vaultFilterType !== 'all'
                  ? 'No evidence records matched your current filters. Try resetting the search or document type filter.'
                  : 'You have not confirmed any evidence documents yet. Upload a wage slip or chat screenshot to begin building your vault.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload First Evidence Document</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vaultItems.map((item) => {
                const employer =
                  item.workerConfirmedData?.employerName ||
                  (item.aiExtractedData as any)?.employerName ||
                  'Unnamed Employer';
                const wagePaise =
                  item.workerConfirmedData?.wages?.netAmountPaise ??
                  (item.aiExtractedData as any)?.wages?.netAmountPaise;
                const hours =
                  item.workerConfirmedData?.hours?.daysWorked ??
                  (item.aiExtractedData as any)?.hours?.daysWorked;

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-sm transition-all space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        {getDocTypeBadge(item.evidenceType)}
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200 flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" />
                          Worker Confirmed
                        </span>
                      </div>

                      {/* Title & Employer */}
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {employer}
                        </h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {item.originalFileName || 'Evidence Document'}
                        </p>
                      </div>

                      {/* Extracted Details Pill Grid */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {wagePaise !== undefined && wagePaise !== null && (
                          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                            <span className="text-[10px] text-slate-400 block">Net Wages</span>
                            <span className="font-bold text-slate-900 font-mono">
                              ₹{(wagePaise / 100).toLocaleString('en-IN')}
                            </span>
                          </div>
                        )}
                        {hours !== undefined && hours !== null && (
                          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                            <span className="text-[10px] text-slate-400 block">Days / Hours</span>
                            <span className="font-semibold text-slate-900">{hours} days</span>
                          </div>
                        )}
                      </div>

                      {/* Worker Notes if any */}
                      {item.workerNotes && (
                        <p className="text-xs text-slate-600 italic bg-amber-50/60 p-2 rounded-lg border border-amber-200/50">
                          "{item.workerNotes}"
                        </p>
                      )}

                      {/* Cryptographic Hash Snippet */}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                        <span className="truncate max-w-[180px]">
                          SHA: {item.sha256Hash?.substring(0, 16)}...
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyHash(item.sha256Hash)}
                          className="text-blue-600 hover:text-blue-800 ml-1 shrink-0"
                          title="Copy Full SHA-256 Hash"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400">
                        {item.confirmedAt
                          ? new Date(item.confirmedAt).toLocaleDateString('en-IN')
                          : new Date(item.createdAt).toLocaleDateString('en-IN')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedVaultItem(item)}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(item)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          DETAIL MODAL
         ========================================================================= */}
      {selectedVaultItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Evidence Details & Cryptographic Audit
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVaultItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Badges & Hash */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {getDocTypeBadge(selectedVaultItem.evidenceType)}
                {getLegibilityBadge(selectedVaultItem.documentLegibility)}
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200">
                  Verification: Worker Confirmed
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">SHA-256 Hash:</span>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(selectedVaultItem.sha256Hash)}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <p className="font-mono text-[11px] text-slate-600 break-all select-all">
                  {selectedVaultItem.sha256Hash}
                </p>
              </div>
            </div>

            {/* Side-by-side or Verified Values Summary */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Confirmed Evidence Data
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[11px]">Employer Name:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedVaultItem.workerConfirmedData?.employerName ||
                      (selectedVaultItem.aiExtractedData as any)?.employerName ||
                      'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Worker Name:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedVaultItem.workerConfirmedData?.workerName ||
                      (selectedVaultItem.aiExtractedData as any)?.workerName ||
                      'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Net Wages:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    ₹
                    {(
                      ((selectedVaultItem.workerConfirmedData?.wages?.netAmountPaise ??
                        (selectedVaultItem.aiExtractedData as any)?.wages?.netAmountPaise) ||
                        0) / 100
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Days / Hours Worked:</span>
                  <span className="font-semibold text-slate-800">
                    {(selectedVaultItem.workerConfirmedData?.hours?.daysWorked ??
                      (selectedVaultItem.aiExtractedData as any)?.hours?.daysWorked) ||
                      'N/A'}
                  </span>
                </div>
                {selectedVaultItem.workerNotes && (
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[11px]">Worker Notes:</span>
                    <span className="text-slate-700 italic">
                      {selectedVaultItem.workerNotes}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* OCR Snippet if available */}
            {selectedVaultItem.rawOcrSnippet && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  Raw OCR Snippet:
                </span>
                <p className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono text-slate-700 whitespace-pre-wrap max-h-36 overflow-y-auto">
                  {selectedVaultItem.rawOcrSnippet}
                </p>
              </div>
            )}

            {/* Retention Notice */}
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-[11px] text-blue-900 leading-relaxed">
              <strong>Retention Disclosure:</strong> The original document file was processed in memory and discarded. ShramShield stores only this confirmed metadata and cryptographic SHA-256 fingerprint. Please maintain your physical or original file safely.
            </div>

            {/* Modal Close */}
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedVaultItem(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          DELETE CONFIRMATION MODAL
         ========================================================================= */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-50 text-red-600 rounded-xl border border-red-200 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Evidence Record?</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Are you sure you want to delete this evidence record for{' '}
                  <strong>
                    {itemToDelete.workerConfirmedData?.employerName ||
                      (itemToDelete.aiExtractedData as any)?.employerName ||
                      'this employer'}
                  </strong>
                  ? It will also be unlinked from any associated employment records.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteEvidence(itemToDelete.id)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Yes, Delete Record</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
