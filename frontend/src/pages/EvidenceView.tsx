/**
 * ShramShield AI - Multimodal Evidence Upload & Gemini AI Extraction View
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import React, { useState, useRef } from 'react';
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
} from 'lucide-react';
import { evidenceService } from '../services/evidence.service';
import type {
  EvidenceAnalysisData,
  EvidenceDocumentType,
  DocumentLegibility,
} from '../types/evidence.types';

interface EvidenceViewProps {
  onNavigate?: (view: string) => void;
}

export const EvidenceView: React.FC<EvidenceViewProps> = ({ onNavigate }) => {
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
  const [activeClarificationLang, setActiveClarificationLang] = useState<'en' | 'hi' | 'mr'>('en');

  // Editable fields state (for worker review/correction)
  const [editableData, setEditableData] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // File selection handler
  const handleFileSelect = (file: File) => {
    setError(null);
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

  const handleClearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setFileBase64('');
    setPreviewUrl(null);
    setError(null);
    setExtractedResult(null);
    setEditableData(null);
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
      setActiveClarificationLang(preferredLanguage);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Evidence extraction failed.';
      setError(msg);
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const getDocTypeBadge = (type: EvidenceDocumentType) => {
    const labels: Record<EvidenceDocumentType, { label: string; color: string }> = {
      wage_slip: { label: 'Wage / Pay Slip', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
      attendance_register: { label: 'Attendance Register / Muster Roll', color: 'bg-blue-50 text-blue-800 border-blue-200' },
      payment_receipt: { label: 'Payment Receipt / UPI Voucher', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
      whatsapp_chat: { label: 'WhatsApp Chat Screenshot', color: 'bg-teal-50 text-teal-800 border-teal-200' },
      handwritten_diary: { label: 'Handwritten Work Diary / Khata', color: 'bg-amber-50 text-amber-800 border-amber-200' },
      identity_card: { label: 'Worker / Site ID Card', color: 'bg-purple-50 text-purple-800 border-purple-200' },
      other: { label: 'Employment Evidence', color: 'bg-slate-50 text-slate-800 border-slate-200' },
      unrelated: { label: 'Non-Employment Document', color: 'bg-red-50 text-red-800 border-red-200' },
    };
    const item = labels[type] || labels.other;
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${item.color}`}>
        {item.label}
      </span>
    );
  };

  const getLegibilityBadge = (leg: DocumentLegibility) => {
    const labels: Record<DocumentLegibility, { label: string; color: string }> = {
      legible: { label: 'Clear & Legible', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      partially_legible: { label: 'Partially Legible', color: 'bg-amber-50 text-amber-700 border-amber-200' },
      illegible: { label: 'Illegible / Blurry', color: 'bg-red-50 text-red-700 border-red-200' },
    };
    const item = labels[leg] || labels.partially_legible;
    return (
      <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${item.color}`}>
        {item.label}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Multimodal Evidence Extraction</h1>
              <p className="text-sm text-slate-500">
                Upload or photograph wage slips, muster rolls, diaries, or payment receipts for AI-powered verification
              </p>
            </div>
          </div>
        </div>

        {/* Action Link */}
        <button
          onClick={() => onNavigate?.('records')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-xs transition-colors self-start md:self-auto"
        >
          <Layers className="w-4 h-4 text-slate-500" />
          <span>View Stored Records</span>
        </button>
      </div>

      {/* Privacy Guarantee Disclosure Banner */}
      <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-200 rounded-2xl p-4 sm:p-5 shadow-xs flex items-start gap-3.5">
        <div className="p-2 bg-white text-blue-700 rounded-xl shadow-xs border border-blue-100 shrink-0">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-blue-900">
            Privacy & In-Memory Protection Guarantee
          </h3>
          <p className="text-xs text-blue-800 leading-relaxed">
            Your uploaded evidence documents are processed <strong>strictly in memory</strong> by Google Gemini Multimodal AI to extract wage claims. Original files are <strong>never permanently retained on cloud storage</strong> and are discarded immediately following analysis. A cryptographic SHA-256 fingerprint is generated as an unforgeable record hash.
          </p>
        </div>
      </div>

      {/* Main Upload / Interaction Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload & Consent Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-amber-600" />
              <span>Select Document</span>
            </h2>

            {/* Hidden file inputs */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
            <input
              type="file"
              ref={cameraInputRef}
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />

            {!selectedFile ? (
              /* Drag and Drop Zone */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  isDragOver
                    ? 'border-amber-500 bg-amber-50/50'
                    : 'border-slate-300 hover:border-amber-400 bg-slate-50/50'
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-100/70 text-amber-700 flex items-center justify-center">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Drag & Drop document here
                </h3>
                <p className="text-xs text-slate-500 mb-5">
                  Supports JPEG, PNG, WebP images & PDF documents (max 10 MB)
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-xl hover:bg-amber-100 transition-colors"
                  >
                    Browse Files
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-slate-500" />
                    <span>Take Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Selected File Preview Card */
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-blue-100 text-blue-800 rounded-xl shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    className="text-xs font-medium text-red-600 hover:text-red-800 hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                {/* Visual Thumbnail Preview */}
                {previewUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-white max-h-56 flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Selected document preview"
                      className="object-contain max-h-56 w-full"
                    />
                  </div>
                ) : (
                  <div className="p-4 bg-white border border-slate-200 rounded-xl text-center space-y-1">
                    <FileText className="w-8 h-8 text-blue-600 mx-auto" />
                    <p className="text-xs font-medium text-slate-800">PDF Document Ready</p>
                    <p className="text-[11px] text-slate-500">Will be parsed in-memory by Gemini</p>
                  </div>
                )}
              </div>
            )}

            {/* Language & Consent Controls */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Clarification Language Preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'hi', label: 'हिंदी (Hindi)' },
                    { code: 'mr', label: 'मराठी (Marathi)' },
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setPreferredLanguage(lang.code as any)}
                      className={`px-3 py-2 text-xs font-medium rounded-xl border transition-all ${
                        preferredLanguage === lang.code
                          ? 'bg-amber-50 text-amber-900 border-amber-300 font-semibold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mandatory Worker Consent */}
              <div className="flex items-start gap-3 p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl">
                <input
                  type="checkbox"
                  id="userConsentCheckbox"
                  checked={userConsent}
                  onChange={(e) => setUserConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 text-amber-600 focus:ring-amber-500 border-slate-300 rounded cursor-pointer"
                />
                <label
                  htmlFor="userConsentCheckbox"
                  className="text-xs text-amber-950 font-medium cursor-pointer leading-relaxed"
                >
                  I consent to analyzing this document with Google Gemini Multimodal AI for wage protection. I acknowledge that the file is processed temporarily in memory and is not permanently stored.
                </label>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!selectedFile || !userConsent || isProcessing}
                className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all ${
                  !selectedFile || !userConsent || isProcessing
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-600 text-white hover:bg-amber-700 active:scale-[0.99]'
                }`}
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Document...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Extract Employment Evidence</span>
                  </>
                )}
              </button>

              {/* Processing Progress Feedback */}
              {isProcessing && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1.5 animate-pulse">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    <span>AI Analysis in Progress</span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-tight">
                    {processingStage || 'Processing document with Gemini Multimodal model...'}
                  </p>
                </div>
              )}

              {/* Error Banner */}
              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Extracted Preview & Form */}
        <div className="lg:col-span-7 space-y-6">
          {!extractedResult ? (
            /* Placeholder state */
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-4 flex flex-col items-center justify-center min-h-[480px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <Eye className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="text-base font-semibold text-slate-800">
                  No Document Extracted Yet
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Upload a wage slip, attendance sheet, or payment receipt and tap "Extract Employment Evidence". Gemini Multimodal AI will structure dates, contractor names, hours, and wage amounts here for your review.
                </p>
              </div>
            </div>
          ) : (
            /* Extracted Details Card */
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
              {/* Classification & Fingerprint Header */}
              <div className="space-y-3 pb-5 border-b border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getDocTypeBadge(extractedResult.documentType)}
                    {getLegibilityBadge(extractedResult.documentLegibility)}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Confidence: <strong className="capitalize text-slate-800">{extractedResult.confidence}</strong>
                  </span>
                </div>

                {/* Cryptographic SHA-256 Fingerprint */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-slate-500 block text-[11px] font-medium">SHA-256 Cryptographic Hash</span>
                    <span className="font-mono text-slate-800 text-xs truncate block max-w-sm sm:max-w-md">
                      {extractedResult.fileMetadata.sha256Hash}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(extractedResult.fileMetadata.sha256Hash)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 shrink-0 self-start sm:self-auto"
                  >
                    {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Authenticity Disclaimer Warning */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">
                  {extractedResult.authenticityDisclaimer}
                </p>
              </div>

              {/* Multilingual Clarification Tabs */}
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                    Worker Clarification Check
                  </span>
                  <div className="flex items-center gap-1">
                    {(['en', 'hi', 'mr'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setActiveClarificationLang(lang)}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md uppercase transition-colors ${
                          activeClarificationLang === lang
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-blue-800 border border-blue-200 hover:bg-blue-100'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-blue-950 font-medium leading-relaxed">
                  {extractedResult.extractedData.clarificationPrompt[activeClarificationLang] ||
                    extractedResult.extractedData.clarificationPrompt.en}
                </p>
              </div>

              {/* Editable Form Preview */}
              <div className="space-y-6">
                {/* Section 1: Employer & Worker */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-slate-500" />
                    <span>Contractor & Location Details</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Contractor / Employer Name
                      </label>
                      <input
                        type="text"
                        value={editableData?.employerName || ''}
                        onChange={(e) =>
                          setEditableData({ ...editableData, employerName: e.target.value })
                        }
                        placeholder="Not found in document"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Worker Name (if stated)
                      </label>
                      <input
                        type="text"
                        value={editableData?.workerName || ''}
                        onChange={(e) =>
                          setEditableData({ ...editableData, workerName: e.target.value })
                        }
                        placeholder="Not found in document"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Contractor Phone
                      </label>
                      <input
                        type="text"
                        value={editableData?.contractorPhone || ''}
                        onChange={(e) =>
                          setEditableData({ ...editableData, contractorPhone: e.target.value })
                        }
                        placeholder="e.g. 9876543210"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Work Site / Location
                      </label>
                      <input
                        type="text"
                        value={editableData?.workLocation || ''}
                        onChange={(e) =>
                          setEditableData({ ...editableData, workLocation: e.target.value })
                        }
                        placeholder="e.g. Site A, Andheri East"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Dates & Attendance */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span>Dates & Working Hours</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Issue Date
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
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Period Start Date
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
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Period End Date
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
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Days Worked
                      </label>
                      <input
                        type="number"
                        value={editableData?.hours?.daysWorked ?? ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            hours: { ...editableData.hours, daysWorked: Number(e.target.value) || null },
                          })
                        }
                        placeholder="e.g. 6"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Regular Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={editableData?.hours?.regularHours ?? ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            hours: { ...editableData.hours, regularHours: Number(e.target.value) || null },
                          })
                        }
                        placeholder="e.g. 48"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Overtime Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={editableData?.hours?.overtimeHours ?? ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            hours: { ...editableData.hours, overtimeHours: Number(e.target.value) || null },
                          })
                        }
                        placeholder="e.g. 4.5"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Total Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={editableData?.hours?.totalHours ?? ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            hours: { ...editableData.hours, totalHours: Number(e.target.value) || null },
                          })
                        }
                        placeholder="e.g. 52.5"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Wages & Payments */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <IndianRupee className="w-4 h-4 text-slate-500" />
                    <span>Wages, Deductions & Payment Mode</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Wage Type
                      </label>
                      <select
                        value={editableData?.wages?.wageType || ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            wages: { ...editableData.wages, wageType: e.target.value || null },
                          })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      >
                        <option value="">Unspecified</option>
                        <option value="daily">Daily Wage</option>
                        <option value="monthly">Monthly Salary</option>
                        <option value="piece_rate">Piece Rate</option>
                        <option value="hourly">Hourly Rate</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Gross Wage (₹)
                      </label>
                      <input
                        type="number"
                        value={
                          editableData?.wages?.grossAmountPaise != null
                            ? editableData.wages.grossAmountPaise / 100
                            : ''
                        }
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            wages: {
                              ...editableData.wages,
                              grossAmountPaise: e.target.value ? Math.round(Number(e.target.value) * 100) : null,
                            },
                          })
                        }
                        placeholder="e.g. 4200"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Deductions (₹)
                      </label>
                      <input
                        type="number"
                        value={
                          editableData?.wages?.deductionsPaise != null
                            ? editableData.wages.deductionsPaise / 100
                            : ''
                        }
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            wages: {
                              ...editableData.wages,
                              deductionsPaise: e.target.value ? Math.round(Number(e.target.value) * 100) : 0,
                            },
                          })
                        }
                        placeholder="e.g. 200"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Net Disbursed (₹)
                      </label>
                      <input
                        type="number"
                        value={
                          editableData?.wages?.netAmountPaise != null
                            ? editableData.wages.netAmountPaise / 100
                            : ''
                        }
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            wages: {
                              ...editableData.wages,
                              netAmountPaise: e.target.value ? Math.round(Number(e.target.value) * 100) : null,
                            },
                          })
                        }
                        placeholder="e.g. 4000"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-semibold text-emerald-700"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Payment Mode
                      </label>
                      <select
                        value={editableData?.payment?.paymentMode || ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            payment: { ...editableData.payment, paymentMode: e.target.value || null },
                          })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      >
                        <option value="">Unspecified</option>
                        <option value="cash">Cash</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="upi">UPI / Online</option>
                        <option value="cheque">Cheque</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Payment Status
                      </label>
                      <select
                        value={editableData?.payment?.paymentStatus || ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            payment: { ...editableData.payment, paymentStatus: e.target.value || null },
                          })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      >
                        <option value="">Unspecified</option>
                        <option value="full">Paid in Full</option>
                        <option value="partial">Partially Paid</option>
                        <option value="pending">Pending / Promised</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Transaction Reference / UTR
                      </label>
                      <input
                        type="text"
                        value={editableData?.payment?.transactionReference || ''}
                        onChange={(e) =>
                          setEditableData({
                            ...editableData,
                            payment: { ...editableData.payment, transactionReference: e.target.value },
                          })
                        }
                        placeholder="e.g. UPI Ref, Voucher No"
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: OCR Highlights & Document Limitations */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span>OCR Snippet & Extraction Observations</span>
                  </h3>
                  {editableData?.rawOcrSnippet && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <p className="text-[11px] font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {editableData.rawOcrSnippet}
                      </p>
                    </div>
                  )}

                  {/* Missing Fields and Limitations tags */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {editableData?.missingFields?.map((mf: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md text-[11px]"
                      >
                        Missing: {mf}
                      </span>
                    ))}
                    {editableData?.limitations?.map((lim: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-[11px]"
                      >
                        Observation: {lim}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Phase 4.2 Preview Notice */}
              <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Phase 4.1 In-Memory Extraction Complete</span>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    You have verified and edited the extracted evidence above. In <strong>Phase 4.2</strong>, confirmed evidence metadata and cryptographic hashes will be linked to your employment agreements and attendance records for wage dispute audits.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-white border border-emerald-300 rounded-xl hover:bg-emerald-100/50 shrink-0 shadow-xs transition-colors"
                >
                  <span>Upload Another Document</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
