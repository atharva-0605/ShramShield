import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import {
  transcribeAudio,
  processTextInput,
  type TranscriptionResult,
  type TextProcessingResult,
} from '../services/speech.service';
import { extractionService } from '../services/extraction.service';
import { recordsService } from '../services/records.service';
import type {
  EmploymentRecord,
  BatchConfirmationRequest,
  BatchConfirmationResponse,
  InputSource,
} from '../types/records.types';
import type {
  ExtractionResponse,
  ExtractedAgreement,
  ExtractedAttendance,
  ExtractedPayment,
} from '../types/extraction.types';
import {
  formatRupeesFromPaise,
  formatWageUnitSuffix,
  formatLanguageLabel,
  formatInputSource,
  findMatchingEmployments,
} from '../utils/formatters';
import {
  Mic,
  Square,
  RotateCcw,
  Trash2,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  Globe2,
  FileAudio,
  HelpCircle,
  Briefcase,
  Calendar,
  IndianRupee,
  Save,
  AlertTriangle,
  RefreshCw,
  Link2,
  ArrowRight,
  Loader2,
} from 'lucide-react';

interface VoiceLoggingViewProps {
  onNavigate?: (view: string) => void;
}

const SAMPLE_LOGS = [
  {
    lang: 'English',
    label: 'Agreement + Hours',
    text: 'I started working as a Construction Worker for Sunrise Construction in Mumbai, Maharashtra at ₹800 per day for 8 regular hours and ₹150 per hour overtime. Today I worked 8 regular hours and 2 hours overtime.',
  },
  {
    lang: 'हिंदी',
    label: 'हाज़िरी व भुगतान',
    text: 'आज सनराइज कंस्ट्रक्शन में मैंने 8 घंटे सामान्य काम और 2 घंटे ओवरटाइम किया। ठेकेदार ने 1500 रुपये यूपीआई से दिए और 500 रुपये शुक्रवार को देने का वादा किया।',
  },
  {
    lang: 'मराठी',
    label: 'कामाची नोंद',
    text: 'मी सनराईज कन्स्ट्रक्शन मुंबई येथे बांधकाम मजूर म्हणून ₹800 रोजंदारीवर काम करतो. आज मी 8 तास नियमित काम आणि 1 तास ओव्हरटाइम केला.',
  },
];

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ss_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export const VoiceLoggingView: React.FC<VoiceLoggingViewProps> = ({ onNavigate }) => {
  const { user, idToken, profile, isDemo, demoRefreshNonce } = useAuth();
  const [activeTab, setActiveTab] = useState<'record' | 'upload' | 'text'>(() => {
    try {
      if (sessionStorage.getItem('shramshield_voice_tab') === 'text') {
        sessionStorage.removeItem('shramshield_voice_tab');
        return 'text';
      }
    } catch {
      // ignore
    }
    return 'record';
  });

  // Automatically switch to Manual Text mode when triggered by Demo Walkthrough Step 2
  useEffect(() => {
    const onDemoText = () => {
      try {
        sessionStorage.removeItem('shramshield_voice_tab');
      } catch {
        // ignore
      }
      setActiveTab('text');
      setErrorMessage(null);
    };
    window.addEventListener('shramshield:demo-voice-text', onDemoText);
    return () => window.removeEventListener('shramshield:demo-voice-text', onDemoText);
  }, []);

  // Language hint
  const [languageHint, setLanguageHint] = useState<'auto' | 'en' | 'hi' | 'mr'>('auto');

  // Privacy consent — ALWAYS unchecked by default
  const [userConsent, setUserConsent] = useState<boolean>(false);

  // Audio Recorder Hook
  const {
    isRecording,
    recordingTime,
    audioBlob,
    audioUrl,
    error: recorderError,
    startRecording,
    stopRecording,
    cancelRecording,
    retryRecording,
  } = useAudioRecorder();

  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | null>(null);

  // Text input state
  const [manualText, setManualText] = useState<string>('');

  // Processing states
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Input result state
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [lastInputSource, setLastInputSource] = useState<InputSource>('manual_text');
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<'high' | 'medium' | 'low' | null>(null);
  const [wordCount, setWordCount] = useState<number>(0);
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Extraction States
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionResult, setExtractionResult] = useState<ExtractionResponse | null>(null);
  const [editableAttendance, setEditableAttendance] = useState<ExtractedAttendance | null>(null);
  const [editablePayment, setEditablePayment] = useState<ExtractedPayment | null>(null);
  const [editableAgreement, setEditableAgreement] = useState<ExtractedAgreement | null>(null);

  // Existing Employments + Linking States
  const [employmentsList, setEmploymentsList] = useState<EmploymentRecord[]>([]);
  const [loadingEmployments, setLoadingEmployments] = useState<boolean>(false);
  const [employmentsError, setEmploymentsError] = useState<string | null>(null);
  const [selectedEmploymentOption, setSelectedEmploymentOption] = useState<string>('new');
  const [appliedMatchNotice, setAppliedMatchNotice] = useState<string | null>(null);

  // Confirmation & Duplicate Prevention States
  const [isPromisedPayment, setIsPromisedPayment] = useState<boolean>(false);
  const [draftIdempotencyKey, setDraftIdempotencyKey] = useState<string>(() => generateIdempotencyKey());
  const [isSavingRecords, setIsSavingRecords] = useState<boolean>(false);
  const isSavingRef = useRef<boolean>(false);
  const [saveResponse, setSaveResponse] = useState<BatchConfirmationResponse | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Reliably fetch active employments for linking
  const fetchEmployments = async () => {
    if (!user?.uid) return;
    setLoadingEmployments(true);
    setEmploymentsError(null);
    try {
      const res = await recordsService.getEmployments(50, idToken);
      const items = Array.isArray(res?.items) ? res.items : [];
      setEmploymentsList(items);
    } catch (err: any) {
      console.warn('[VoiceLoggingView] Failed to load employments:', err);
      setEmploymentsError(err?.message || 'Unable to load existing employment agreements.');
    } finally {
      setLoadingEmployments(false);
    }
  };

  useEffect(() => {
    fetchEmployments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, idToken, demoRefreshNonce]);

  // EN / HI / MR Employer Matching Suggestions
  const employerSuggestions = useMemo(() => {
    if (!extractionResult || employmentsList.length === 0) return [];
    const candidates = [
      editableAgreement?.employerName?.value,
      editableAgreement?.workplaceName?.value,
      editableAttendance?.contractorName?.value,
      editableAttendance?.siteName?.value,
      editablePayment?.payerName?.value,
    ];
    return findMatchingEmployments(candidates, employmentsList);
  }, [extractionResult, editableAgreement, editableAttendance, editablePayment, employmentsList]);

  const selectedExistingEmployment = useMemo(
    () => employmentsList.find((e) => e.id === selectedEmploymentOption) || null,
    [employmentsList, selectedEmploymentOption]
  );

  // Apply suggested employer link & auto-fill missing details with worker confirmation
  const handleApplyEmployerSuggestion = (emp: EmploymentRecord) => {
    setSelectedEmploymentOption(emp.id);
    if (editableAttendance) {
      setEditableAttendance({
        ...editableAttendance,
        contractorName: {
          ...editableAttendance.contractorName,
          value: editableAttendance.contractorName?.value || emp.employerName,
          source: editableAttendance.contractorName?.value ? editableAttendance.contractorName.source : 'inferred',
        },
        siteName: {
          ...editableAttendance.siteName,
          value: editableAttendance.siteName?.value || emp.workplaceName,
          source: editableAttendance.siteName?.value ? editableAttendance.siteName.source : 'inferred',
        },
        occupation: {
          ...editableAttendance.occupation,
          value: editableAttendance.occupation?.value || emp.occupation,
          source: editableAttendance.occupation?.value ? editableAttendance.occupation.source : 'inferred',
        },
      });
    }
    if (editablePayment) {
      setEditablePayment({
        ...editablePayment,
        payerName: {
          ...editablePayment.payerName,
          value: editablePayment.payerName?.value || emp.employerName,
          source: editablePayment.payerName?.value ? editablePayment.payerName.source : 'inferred',
        },
      });
    }
    setAppliedMatchNotice(
      `Linked to "${emp.employerName}" (${emp.occupation}) and filled missing workplace/contractor fields. Please review before confirming.`
    );
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/') && !file.name.match(/\.(webm|wav|mp3|ogg|m4a|aac)$/i)) {
        setErrorMessage('Please select a valid audio file (.webm, .wav, .mp3, .ogg, .m4a).');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage('Audio file size exceeds the 10 MB limit.');
        return;
      }
      setUploadedFile(file);
      if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
      setUploadedAudioUrl(URL.createObjectURL(file));
      setErrorMessage(null);
    }
  };

  const handleTranscribe = async (
    blobToTranscribe: Blob,
    durationSeconds: number,
    source: 'voice_recording' | 'audio_upload'
  ) => {
    if (!idToken) {
      setErrorMessage('Please sign in to transcribe audio.');
      return;
    }
    if (!userConsent) {
      setErrorMessage('Please check the consent box before sending audio to Google Gemini for transcription.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result: TranscriptionResult = await transcribeAudio(
        blobToTranscribe,
        durationSeconds,
        languageHint,
        userConsent,
        idToken
      );

      if (!result.transcript) {
        setErrorMessage('No clear speech was detected. Please speak closer to the microphone or try manual text entry.');
        setTranscriptText('');
      } else {
        setTranscriptText(result.transcript);
        setLastInputSource(source);
        setDetectedLanguage(result.detectedLanguage);
        setConfidence(result.confidence);
        setWordCount(result.wordCount);
        setSummary(result.summary || null);
        setExtractionResult(null);
        setSaveResponse(null);
        setSaveError(null);
        setSuccessMessage(
          source === 'voice_recording'
            ? 'Voice recording transcribed. Review the text below and click Extract Structured Records.'
            : 'Uploaded audio transcribed. Review the text below and click Extract Structured Records.'
        );
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Audio transcription is temporarily unavailable. Your audio is still ready—please retry.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessText = async () => {
    if (!idToken) {
      setErrorMessage('Please sign in to process work log text.');
      return;
    }
    if (!manualText.trim()) {
      setErrorMessage('Please enter your work, attendance, or payment details first.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result: TextProcessingResult = await processTextInput(manualText, idToken);
      setTranscriptText(result.text);
      setLastInputSource('manual_text');
      setDetectedLanguage(result.detectedLanguage);
      setConfidence('high');
      setWordCount(result.wordCount);
      setSummary(null);
      setExtractionResult(null);
      setSaveResponse(null);
      setSaveError(null);
      setSuccessMessage('Work details validated. Click Extract Structured Records to prepare your entry.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to process text. Your entered text is preserved—please retry.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExtract = async () => {
    if (!idToken) {
      setErrorMessage('Please sign in to extract employment details.');
      return;
    }
    if (!transcriptText.trim()) {
      setErrorMessage('Enter or transcribe work details before running AI extraction.');
      return;
    }

    setIsExtracting(true);
    setErrorMessage(null);
    setSaveError(null);
    setSaveResponse(null);
    setAppliedMatchNotice(null);

    try {
      const preferred = (profile?.preferredLanguage as 'en' | 'hi' | 'mr') || 'en';
      const result = await extractionService.extractEmploymentDetails(idToken, {
        transcript: transcriptText,
        preferredLanguage: preferred,
      });

      setExtractionResult(result);
      setEditableAttendance(result.attendance);
      setEditablePayment(result.payment);
      setEditableAgreement(result.agreement);

      // Generate one stable idempotency key for this extracted draft
      setDraftIdempotencyKey(generateIdempotencyKey());

      // Auto-detect promised payment hint if mode is unpaid
      if (result.payment?.paymentMode?.value === 'unpaid') {
        setIsPromisedPayment(true);
      } else {
        setIsPromisedPayment(false);
      }

      // Smart default for employer linking: if no agreement was extracted and user has existing agreements,
      // prefer linking to a fuzzy match or first active agreement (worker can change anytime)
      if (!result.agreement && employmentsList.length > 0) {
        const matches = findMatchingEmployments(
          [
            result.attendance?.contractorName?.value,
            result.attendance?.siteName?.value,
            result.payment?.payerName?.value,
          ],
          employmentsList
        );
        if (matches.length > 0) {
          setSelectedEmploymentOption(matches[0].employment.id);
        } else {
          setSelectedEmploymentOption(employmentsList[0].id);
        }
      } else {
        setSelectedEmploymentOption('new');
      }

      setSuccessMessage('Details extracted by Google Gemini. Review, edit if needed, and confirm before saving.');
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'AI extraction encountered a temporary issue. Your text is preserved—please try clicking Extract again.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleConfirmAndSave = async () => {
    // Hard concurrency & duplicate-click lock
    if (isSavingRef.current || isSavingRecords || saveResponse) {
      return;
    }
    if (!idToken) {
      setSaveError('Please sign in to save records.');
      return;
    }

    setSaveError(null);

    const hasNewAgreement = selectedEmploymentOption === 'new' && Boolean(editableAgreement);
    if (!editableAttendance && !editablePayment && !hasNewAgreement) {
      setSaveError('Please review at least one record (agreement, attendance, or payment) before saving.');
      return;
    }

    // Validate Attendance (supports valid overtime-only logs with 0 regular hours + >0 overtime)
    if (editableAttendance) {
      if (!editableAttendance.workDate?.value) {
        setSaveError('Work date is required for the attendance record.');
        return;
      }
      const regHours = Number(editableAttendance.regularHours?.value ?? 0);
      const otHours = Number(editableAttendance.overtimeHours?.value ?? 0);
      if (Number.isNaN(regHours) || regHours < 0 || Number.isNaN(otHours) || otHours < 0) {
        setSaveError('Working hours cannot be negative.');
        return;
      }
      if (regHours === 0 && otHours === 0) {
        setSaveError('Enter either regular hours or overtime hours greater than zero.');
        return;
      }
      if (regHours + otHours > 24) {
        setSaveError('Combined regular and overtime hours cannot exceed 24 hours in a single day.');
        return;
      }
    }

    // Validate New Employment Agreement
    if (hasNewAgreement && editableAgreement) {
      if (!editableAgreement.employerName?.value || editableAgreement.employerName.value.trim().length < 2) {
        setSaveError('Employer or contractor name (at least 2 characters) is required.');
        return;
      }
      const rateRupees = editableAgreement.agreedRateRupees?.value ?? 0;
      if (!rateRupees || rateRupees <= 0) {
        setSaveError('Agreed wage rate must be greater than ₹0.');
        return;
      }
      if (!editableAgreement.startDate?.value) {
        setSaveError('Start date is required for the employment agreement.');
        return;
      }
    }

    // Validate Payment
    if (editablePayment) {
      if (!editablePayment.paymentDate?.value) {
        setSaveError('Payment date is required.');
        return;
      }
      const amountRupees = editablePayment.amountPaidRupees?.value ?? 0;
      if (!amountRupees || amountRupees <= 0) {
        setSaveError('Payment amount must be greater than ₹0.');
        return;
      }
    }

    isSavingRef.current = true;
    setIsSavingRecords(true);

    try {
      const linkedEmploymentId = selectedEmploymentOption !== 'new' ? selectedEmploymentOption : undefined;

      const requestPayload: BatchConfirmationRequest = {
        idempotencyKey: draftIdempotencyKey,
        originalTranscript: transcriptText,
        inputSource: lastInputSource,
        selectedEmploymentId: linkedEmploymentId,
        workerCorrections: {
          confirmedAt: new Date().toISOString(),
          languageUsed: detectedLanguage || 'en',
          inputSource: lastInputSource,
        },
      };

      if (hasNewAgreement && editableAgreement) {
        const agreedRateRupees = Number(editableAgreement.agreedRateRupees?.value || 0);
        const otRateRupees = editableAgreement.overtimeRateRupees?.value;
        requestPayload.agreement = {
          employerName: editableAgreement.employerName.value!.trim(),
          workplaceName: editableAgreement.workplaceName?.value?.trim() || 'General Work Site',
          workplaceDistrict: editableAgreement.workplaceDistrict?.value?.trim() || profile?.district || undefined,
          workplaceState: editableAgreement.workplaceState?.value?.trim() || profile?.state || undefined,
          occupation: editableAgreement.occupation?.value?.trim() || profile?.occupation || 'General Worker',
          wageType: editableAgreement.wageType?.value || 'daily',
          agreedRatePaise: Math.round(agreedRateRupees * 100),
          standardHoursPerDay: editableAgreement.standardHoursPerDay?.value || undefined,
          overtimeRatePaise:
            otRateRupees !== null && otRateRupees !== undefined && otRateRupees > 0
              ? Math.round(Number(otRateRupees) * 100)
              : undefined,
          pieceRateUnit:
            editableAgreement.wageType?.value === 'piece_rate'
              ? editableAgreement.pieceRateUnit?.value?.trim() || undefined
              : undefined,
          startDate: editableAgreement.startDate.value!,
          endDate: editableAgreement.endDate?.value || undefined,
        };
      }

      if (editableAttendance) {
        const regHours = Number(editableAttendance.regularHours?.value ?? 0);
        const otHours = Number(editableAttendance.overtimeHours?.value ?? 0);
        requestPayload.attendance = {
          employmentId: linkedEmploymentId,
          workDate: editableAttendance.workDate.value!,
          regularHours: regHours,
          overtimeHours: otHours,
          status: regHours === 0 && otHours > 0 ? 'overtime_only' : 'present',
          contractorName:
            editableAttendance.contractorName?.value?.trim() ||
            selectedExistingEmployment?.employerName ||
            undefined,
          siteName:
            editableAttendance.siteName?.value?.trim() ||
            selectedExistingEmployment?.workplaceName ||
            undefined,
        };
      }

      if (editablePayment) {
        const amountPaise = Math.round(Number(editablePayment.amountPaidRupees?.value || 0) * 100);
        requestPayload.payment = {
          employmentId: linkedEmploymentId,
          paymentDate: editablePayment.paymentDate.value!,
          amountDuePaise: amountPaise,
          amountPaidPaise: isPromisedPayment ? 0 : amountPaise,
          paymentMode: isPromisedPayment ? 'unpaid' : editablePayment.paymentMode?.value || 'cash',
          paymentStatus: isPromisedPayment ? 'pending' : 'full',
          payerName:
            editablePayment.payerName?.value?.trim() ||
            selectedExistingEmployment?.employerName ||
            undefined,
          isPromisedPayment,
        };
      }

      const response = await recordsService.confirmBatch(requestPayload, idToken);
      setSaveResponse(response);
      setSaveError(null);

      // Refresh employments dropdown immediately so any new agreement appears right away
      await fetchEmployments();
    } catch (err: any) {
      setSaveError(err?.message || 'Unable to save confirmed records. Please check your connection and retry.');
    } finally {
      isSavingRef.current = false;
      setIsSavingRecords(false);
    }
  };

  const handleCopyTranscript = () => {
    if (transcriptText) {
      navigator.clipboard.writeText(transcriptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClear = () => {
    setTranscriptText('');
    setDetectedLanguage(null);
    setConfidence(null);
    setWordCount(0);
    setSummary(null);
    setSuccessMessage(null);
    setErrorMessage(null);
    setExtractionResult(null);
    setEditableAttendance(null);
    setEditablePayment(null);
    setEditableAgreement(null);
    setSaveResponse(null);
    setSaveError(null);
    setAppliedMatchNotice(null);
    setDraftIdempotencyKey(generateIdempotencyKey());
  };

  const step1Heading =
    lastInputSource === 'voice_recording'
      ? 'Voice Recording Transcribed'
      : lastInputSource === 'audio_upload'
      ? 'Uploaded Audio Transcribed'
      : 'Work Log Text Ready';

  const step1TextLabel =
    lastInputSource === 'manual_text' ? 'Editable Work Log Text' : 'Editable Transcript (Verify & Correct)';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Page Title & Context Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Voice &amp; Text Work Logging
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                Speak or type in English, Hindi, or Marathi. Review and confirm every extracted detail before saving.
              </p>
            </div>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-center shrink-0"
            >
              <span>View Saved Records</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {profile && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-slate-100 text-xs text-slate-600">
            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200/80 rounded-lg font-medium">
              Worker: <strong className="text-slate-900">{profile.fullName}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200/80 rounded-lg font-medium">
              Occupation: <strong className="text-slate-900">{profile.occupation}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200/80 rounded-lg font-medium">
              Location: <strong className="text-slate-900">{profile.district}, {profile.state}</strong>
            </span>
            <span className="px-2.5 py-1 bg-blue-50 border border-blue-200/80 text-blue-800 rounded-lg font-semibold">
              {loadingEmployments
                ? 'Loading agreements...'
                : `${employmentsList.length} Saved ${employmentsList.length === 1 ? 'Agreement' : 'Agreements'}`}
            </span>
          </div>
        )}
      </div>

      {/* Input Mode Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-slate-100/90 border border-slate-200/80 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setActiveTab('record');
            setErrorMessage(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'record'
              ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-4 h-4 shrink-0" />
          <span>Microphone</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('upload');
            setErrorMessage(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'upload'
              ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>Upload Audio</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('text');
            setErrorMessage(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'text'
              ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>Manual Text</span>
        </button>
      </div>

      {/* Main Input Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Audio Language Hint & Privacy Consent Bar */}
        {activeTab !== 'text' && (
          <div className="px-5 sm:px-6 py-4 bg-slate-50/80 border-b border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Globe2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Spoken Language Hint:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'auto', label: 'Auto-Detect' },
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'mr', label: 'मराठी' },
                ].map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguageHint(lang.id as 'auto' | 'en' | 'hi' | 'mr')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                      languageHint === lang.id
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer bg-white border border-slate-200/90 rounded-xl p-3">
              <input
                type="checkbox"
                checked={userConsent}
                onChange={(e) => {
                  setUserConsent(e.target.checked);
                  if (e.target.checked) setErrorMessage(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900">AI Processing Consent (Required):</strong> I agree to send this audio
                recording temporarily to Google Gemini for transcription. Original audio files are processed in memory and
                not permanently stored.
              </span>
            </label>
          </div>
        )}

        <div className="p-5 sm:p-6">
          {/* TAB 1: MICROPHONE RECORDING */}
          {activeTab === 'record' && (
            <div className="flex flex-col items-center text-center py-2 space-y-3.5">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800">
                  {isRecording
                    ? 'Listening... Speak clearly about your work, hours, or wages'
                    : audioBlob
                    ? 'Recording captured. Play back to verify, then transcribe.'
                    : 'Tap the microphone button to start recording'}
                </p>
                <p className="text-xs text-slate-500">
                  Supports English, Hindi, Marathi, and mixed everyday speech.
                </p>
              </div>

              {/* Unclipped Microphone Control */}
              <div className="py-3 flex flex-col items-center gap-3">
                {!isRecording && !audioBlob && (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="group relative w-28 h-28 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-indigo-200 flex flex-col items-center justify-center gap-1.5 transition-all hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-indigo-200"
                    aria-label="Start voice recording"
                  >
                    <Mic className="w-8 h-8" />
                    <span className="text-[11px] font-bold tracking-wider uppercase">Record</span>
                  </button>
                )}

                {isRecording && (
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="w-28 h-28 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-200 flex flex-col items-center justify-center gap-1.5 transition-all animate-pulse focus:outline-none focus:ring-4 focus:ring-rose-200"
                      aria-label="Stop voice recording"
                    >
                      <Square className="w-7 h-7 fill-current" />
                      <span className="text-[11px] font-bold tracking-wider uppercase">Stop</span>
                    </button>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                      <span>Recording • {formatTime(recordingTime)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={cancelRecording}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors"
                    >
                      Cancel recording
                    </button>
                  </div>
                )}

                {audioBlob && audioUrl && !isRecording && (
                  <div className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <FileAudio className="w-4 h-4 text-indigo-600" />
                        Recorded Voice Note
                      </span>
                      <span className="font-mono font-semibold">{formatTime(recordingTime)}</span>
                    </div>
                    <audio controls src={audioUrl} className="w-full h-10" />
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleTranscribe(audioBlob, recordingTime, 'voice_recording')}
                        disabled={isProcessing || !userConsent}
                        className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all"
                      >
                        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span>{isProcessing ? 'Transcribing...' : 'Transcribe with Gemini AI'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={retryRecording}
                        disabled={isProcessing}
                        className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Re-record</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {recorderError && (
                <div className="w-full max-w-md p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold">Microphone Notice</p>
                    <p>{recorderError}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('text')}
                      className="text-indigo-700 font-semibold underline hover:text-indigo-900"
                    >
                      Switch to Manual Text Entry
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AUDIO UPLOAD */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/70 hover:bg-indigo-50/30 rounded-2xl p-8 text-center cursor-pointer transition-all">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  {uploadedFile ? uploadedFile.name : 'Choose an audio file to transcribe'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports WAV, MP3, WebM, OGG, M4A (maximum 10 MB)
                </p>
                <input
                  type="file"
                  accept="audio/*,.wav,.mp3,.webm,.ogg,.m4a"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {uploadedFile && uploadedAudioUrl && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 truncate">{uploadedFile.name}</span>
                    <span className="text-slate-500 shrink-0">
                      {(uploadedFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <audio controls src={uploadedAudioUrl} className="w-full h-10" />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleTranscribe(uploadedFile, 0, 'audio_upload')}
                      disabled={isProcessing || !userConsent}
                      className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>{isProcessing ? 'Transcribing Audio...' : 'Transcribe Uploaded Audio'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFile(null);
                        if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
                        setUploadedAudioUrl(null);
                      }}
                      className="px-3.5 py-2.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove File</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MANUAL TEXT */}
          {activeTab === 'text' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="manual-work-log" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Describe your work agreement, hours worked, or payment received (English, हिंदी, or मराठी)
                </label>
                <textarea
                  id="manual-work-log"
                  rows={4}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder='Example: "I worked 8 regular hours and 2 hours overtime at Sunrise Construction today. Contractor paid ₹1,000 in cash and promised ₹500 tomorrow."'
                  className="w-full p-3.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>

              {/* Illustrative Quick Examples */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {isDemo ? 'Illustrative Demo Examples (Click to try live AI extraction):' : 'Example entries (click to fill):'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_LOGS.map((sample) => (
                    <button
                      key={sample.lang}
                      type="button"
                      onClick={() => setManualText(sample.text)}
                      className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-medium transition-colors"
                    >
                      {sample.lang}: {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500">
                  Nothing is saved automatically — you will review every field first.
                </span>
                <button
                  type="button"
                  onClick={handleProcessText}
                  disabled={isProcessing || !manualText.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 transition-all"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{isProcessing ? 'Preparing...' : 'Continue to AI Extraction'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Error & Success Alerts */}
          {errorMessage && (
            <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">{successMessage}</div>
            </div>
          )}
        </div>
      </div>

      {/* STEP 2: Editable Text / Transcript & Trigger Extraction */}
      {transcriptText && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-bold uppercase tracking-wider">
                  Step 1
                </span>
                <h2 className="text-base font-bold text-slate-900">{step1Heading}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                <span>Source: <strong className="text-slate-700">{formatInputSource(lastInputSource)}</strong></span>
                <span>•</span>
                <span>Language: <strong className="text-slate-700">{formatLanguageLabel(detectedLanguage)}</strong></span>
                {wordCount > 0 && (
                  <>
                    <span>•</span>
                    <span>{wordCount} words</span>
                  </>
                )}
                {confidence && (
                  <>
                    <span>•</span>
                    <span className="capitalize">Confidence: {confidence}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyTranscript}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 bg-white border border-rose-200 rounded-lg flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {summary && (
            <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-xs text-indigo-900">
              <span className="font-semibold">Audio Summary:</span> {summary}
            </div>
          )}

          <div>
            <label htmlFor="editable-transcript" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {step1TextLabel}
            </label>
            <textarea
              id="editable-transcript"
              rows={3}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              className="w-full p-3.5 text-sm text-slate-800 bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Fix any spelling or numbers above, then extract structured records.
            </span>
            <button
              type="button"
              onClick={handleExtract}
              disabled={isExtracting || !transcriptText.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 transition-all"
            >
              {isExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isExtracting ? 'Extracting with Gemini AI...' : 'Extract Structured Records'}</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Review, Link to Employer & Confirm Before Saving */}
      {extractionResult && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase tracking-wider">
                  Step 2
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Review, Correct &amp; Confirm Before Saving
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">{extractionResult.summary}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold self-start whitespace-nowrap shrink-0">
              Unconfirmed AI Draft — Not Saved Yet
            </span>
          </div>

          {/* Clarification Prompts */}
          {extractionResult.clarificationPrompts && extractionResult.clarificationPrompts.length > 0 && (
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Please check these missing or unclear details:</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-900 list-disc pl-5">
                {extractionResult.clarificationPrompts.map((cp, idx) => (
                  <li key={idx}>
                    <strong>{cp.question}</strong> <span className="text-amber-700">({cp.reason})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* SINGLE Employer Linking Card (replaces 5 previous duplicate dropdowns) */}
          <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <label htmlFor="employer-link-select" className="text-xs font-bold text-slate-800">
                  Link Records to Employment Agreement
                </label>
              </div>
              <button
                type="button"
                onClick={fetchEmployments}
                disabled={loadingEmployments}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1 self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingEmployments ? 'animate-spin' : ''}`} />
                <span>Refresh Agreements ({employmentsList.length})</span>
              </button>
            </div>

            {employmentsError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center justify-between gap-2">
                <span>{employmentsError}</span>
                <button
                  type="button"
                  onClick={fetchEmployments}
                  className="font-semibold underline hover:text-rose-900 shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            <select
              id="employer-link-select"
              value={selectedEmploymentOption}
              onChange={(e) => {
                setSelectedEmploymentOption(e.target.value);
                setAppliedMatchNotice(null);
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              <option value="new">+ Create a New Employment Agreement</option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employerName} — {emp.occupation} ({formatRupeesFromPaise(emp.agreedRatePaise)}{' '}
                  {formatWageUnitSuffix(emp.wageType, emp.pieceRateUnit)}) • {emp.workplaceName}
                </option>
              ))}
            </select>

            {employmentsList.length === 0 && !loadingEmployments && !employmentsError && (
              <p className="text-xs text-slate-500">
                No saved employment agreements yet. Select <strong>Create a New Employment Agreement</strong> above to save your first agreement.
              </p>
            )}

            {/* EN / HI / MR Employer Match Suggestion Banner */}
            {employerSuggestions.length > 0 && selectedEmploymentOption === 'new' && (
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs text-indigo-900">
                  <span className="font-bold">Possible existing employer match:</span>{' '}
                  {employerSuggestions[0].employment.employerName} ({employerSuggestions[0].employment.occupation},{' '}
                  {formatRupeesFromPaise(employerSuggestions[0].employment.agreedRatePaise)}{' '}
                  {formatWageUnitSuffix(employerSuggestions[0].employment.wageType)})
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyEmployerSuggestion(employerSuggestions[0].employment)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 transition-colors"
                >
                  Link &amp; Fill Missing Details
                </button>
              </div>
            )}

            {appliedMatchNotice && (
              <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{appliedMatchNotice}</span>
              </p>
            )}
          </div>

          {/* 1. EMPLOYMENT AGREEMENT CARD (when creating new) */}
          {selectedEmploymentOption === 'new' && editableAgreement && (
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">New Employment Agreement</h3>
                    <p className="text-[11px] text-slate-500">Verify agreed wage rate, regular hours, and overtime terms</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditableAgreement(null)}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded-lg hover:bg-rose-50"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employer / Contractor Name *</label>
                  <input
                    type="text"
                    value={editableAgreement.employerName?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        employerName: { ...editableAgreement.employerName, value: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Occupation / Role *</label>
                  <input
                    type="text"
                    value={editableAgreement.occupation?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        occupation: { ...editableAgreement.occupation, value: e.target.value },
                      })
                    }
                    placeholder="e.g. Construction Worker"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Wage Type *</label>
                  <select
                    value={editableAgreement.wageType?.value || 'daily'}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        wageType: {
                          ...editableAgreement.wageType,
                          value: e.target.value as 'daily' | 'hourly' | 'piece_rate' | 'monthly',
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    <option value="daily">Daily Wage</option>
                    <option value="hourly">Hourly Wage</option>
                    <option value="monthly">Monthly Salary</option>
                    <option value="piece_rate">Piece Rate</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Agreed Wage Rate (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editableAgreement.agreedRateRupees?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : Number(e.target.value);
                      setEditableAgreement({
                        ...editableAgreement,
                        agreedRateRupees: { ...editableAgreement.agreedRateRupees, value: val },
                        agreedRatePaise: {
                          ...editableAgreement.agreedRatePaise,
                          value: val !== null ? Math.round(val * 100) : null,
                        },
                      });
                    }}
                    placeholder="e.g. 800"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Regular Hours / Day</label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    step="0.5"
                    value={editableAgreement.standardHoursPerDay?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : Number(e.target.value);
                      setEditableAgreement({
                        ...editableAgreement,
                        standardHoursPerDay: {
                          value: val,
                          source: 'explicit',
                          confidence: 'high',
                        },
                      });
                    }}
                    placeholder="e.g. 8"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Agreed Overtime Rate (₹ / hr)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={editableAgreement.overtimeRateRupees?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : Number(e.target.value);
                      setEditableAgreement({
                        ...editableAgreement,
                        overtimeRateRupees: {
                          value: val,
                          source: 'explicit',
                          confidence: 'high',
                        },
                        overtimeRatePaise: {
                          value: val !== null ? Math.round(val * 100) : null,
                          source: 'explicit',
                          confidence: 'high',
                        },
                      });
                    }}
                    placeholder="e.g. 150"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Workplace / Site Name</label>
                  <input
                    type="text"
                    value={editableAgreement.workplaceName?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        workplaceName: { ...editableAgreement.workplaceName, value: e.target.value },
                      })
                    }
                    placeholder="e.g. Andheri Site"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District / City</label>
                  <input
                    type="text"
                    value={editableAgreement.workplaceDistrict?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        workplaceDistrict: {
                          value: e.target.value,
                          source: 'explicit',
                          confidence: 'high',
                        },
                      })
                    }
                    placeholder={profile?.district || 'e.g. Mumbai'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editableAgreement.workplaceState?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        workplaceState: {
                          value: e.target.value,
                          source: 'explicit',
                          confidence: 'high',
                        },
                      })
                    }
                    placeholder={profile?.state || 'e.g. Maharashtra'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={editableAgreement.startDate?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        startDate: { ...editableAgreement.startDate, value: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={editableAgreement.endDate?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        endDate: { value: e.target.value || null, source: 'explicit', confidence: 'high' },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {editableAgreement.wageType?.value === 'piece_rate' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Piece Rate Unit</label>
                    <input
                      type="text"
                      value={editableAgreement.pieceRateUnit?.value || ''}
                      onChange={(e) =>
                        setEditableAgreement({
                          ...editableAgreement,
                          pieceRateUnit: { value: e.target.value, source: 'explicit', confidence: 'high' },
                        })
                      }
                      placeholder="e.g. per garment / per 1000 bricks"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. DAILY ATTENDANCE CARD */}
          {editableAttendance && (
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Attendance &amp; Overtime Log</h3>
                    <p className="text-[11px] text-slate-500">
                      Supports regular days and overtime-only shifts (0 regular hours with positive overtime)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditableAttendance(null)}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded-lg hover:bg-rose-50"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Work Date *</label>
                  <input
                    type="date"
                    value={editableAttendance.workDate?.value || ''}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        workDate: { ...editableAttendance.workDate, value: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Regular Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={editableAttendance.regularHours?.value ?? 0}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        regularHours: {
                          ...editableAttendance.regularHours,
                          value: e.target.value === '' ? 0 : Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Overtime Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={editableAttendance.overtimeHours?.value ?? 0}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        overtimeHours: {
                          ...editableAttendance.overtimeHours,
                          value: e.target.value === '' ? 0 : Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contractor / Employer</label>
                  <input
                    type="text"
                    value={editableAttendance.contractorName?.value || ''}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        contractorName: { ...editableAttendance.contractorName, value: e.target.value },
                      })
                    }
                    placeholder={selectedExistingEmployment?.employerName || 'Optional'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Work Site / Location</label>
                  <input
                    type="text"
                    value={editableAttendance.siteName?.value || ''}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        siteName: { ...editableAttendance.siteName, value: e.target.value },
                      })
                    }
                    placeholder={selectedExistingEmployment?.workplaceName || 'Optional'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. WAGE PAYMENT CARD */}
          {editablePayment && (
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Wage Payment Record</h3>
                    <p className="text-[11px] text-slate-500">
                      Clearly separate money actually received from promised or pending amounts
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditablePayment(null)}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded-lg hover:bg-rose-50"
                >
                  Remove
                </button>
              </div>

              {/* Received vs Promised Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPromisedPayment(false)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    !isPromisedPayment
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold">Actual Payment Received</div>
                  <div className="text-[11px] opacity-80 mt-0.5">Money already paid in cash, UPI, or bank transfer</div>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPromisedPayment(true)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isPromisedPayment
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold">Promised / Pending (Not Received)</div>
                  <div className="text-[11px] opacity-80 mt-0.5">Tracked separately — never counted as received wages</div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isPromisedPayment ? 'Date Promised *' : 'Payment Date *'}
                  </label>
                  <input
                    type="date"
                    value={editablePayment.paymentDate?.value || ''}
                    onChange={(e) =>
                      setEditablePayment({
                        ...editablePayment,
                        paymentDate: { ...editablePayment.paymentDate, value: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isPromisedPayment ? 'Promised Amount (₹) *' : 'Amount Received (₹) *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editablePayment.amountPaidRupees?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : Number(e.target.value);
                      setEditablePayment({
                        ...editablePayment,
                        amountPaidRupees: { ...editablePayment.amountPaidRupees, value: val },
                        amountPaidPaise: {
                          ...editablePayment.amountPaidPaise,
                          value: val !== null ? Math.round(val * 100) : null,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Mode</label>
                  <select
                    disabled={isPromisedPayment}
                    value={isPromisedPayment ? 'unpaid' : editablePayment.paymentMode?.value || 'cash'}
                    onChange={(e) =>
                      setEditablePayment({
                        ...editablePayment,
                        paymentMode: {
                          ...editablePayment.paymentMode,
                          value: e.target.value as 'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'unpaid' | 'other',
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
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
                  <label className="block font-semibold text-slate-700 mb-1">Paid / Promised By</label>
                  <input
                    type="text"
                    value={editablePayment.payerName?.value || ''}
                    onChange={(e) =>
                      setEditablePayment({
                        ...editablePayment,
                        payerName: { ...editablePayment.payerName, value: e.target.value },
                      })
                    }
                    placeholder={selectedExistingEmployment?.employerName || 'Optional'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Save Errors */}
          {saveError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Save Success Feedback */}
          {saveResponse && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2.5">
              <div className="flex items-start gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-sm">
                    {saveResponse.isDuplicate
                      ? 'Duplicate submission prevented — your confirmed record is already saved.'
                      : 'Confirmed records saved securely!'}
                  </p>
                  <p className="text-emerald-800">
                    Saved as <strong>Worker Confirmed</strong> ({formatInputSource(lastInputSource)}). Worker-confirmed
                    records document your account and are not independently verified by an employer or authority.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('records')}
                    className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold transition-all"
                  >
                    View in Employment Records
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors"
                >
                  Log Another Entry
                </button>
              </div>
            </div>
          )}

          {/* Explicit Worker Confirmation Footer */}
          {!saveResponse && (
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl">
                By clicking <strong>Confirm &amp; Save Records</strong>, you verify these details are accurate to the best of
                your knowledge. Saved entries are marked as <strong>Worker Confirmed</strong>.
              </p>
              <button
                type="button"
                onClick={handleConfirmAndSave}
                disabled={isSavingRecords}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center justify-center gap-2 shrink-0 transition-all"
              >
                {isSavingRecords ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSavingRecords ? 'Saving Safely...' : 'Confirm & Save Records'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
