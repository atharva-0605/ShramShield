import React, { useState } from 'react';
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
} from '../types/records.types';
import type {
  ExtractionResponse,
  ExtractedAgreement,
  ExtractedAttendance,
  ExtractedPayment,
} from '../types/extraction.types';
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
  Clock,
  Radio,
  FileAudio,
  HelpCircle,
  Briefcase,
  Calendar,
  IndianRupee,
  Save,
  Layers,
  AlertTriangle,
} from 'lucide-react';

export const VoiceLoggingView: React.FC = () => {
  const { idToken, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'record' | 'upload' | 'text'>('record');

  // Language hint
  const [languageHint, setLanguageHint] = useState<'auto' | 'en' | 'hi' | 'mr'>('auto');

  // Consent state
  const [userConsent, setUserConsent] = useState<boolean>(true);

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

  // Result state
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<'high' | 'medium' | 'low' | null>(null);
  const [wordCount, setWordCount] = useState<number>(0);
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Phase 3.2 Extraction States
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionResult, setExtractionResult] = useState<ExtractionResponse | null>(null);
  const [editableAttendance, setEditableAttendance] = useState<ExtractedAttendance | null>(null);
  const [editablePayment, setEditablePayment] = useState<ExtractedPayment | null>(null);
  const [editableAgreement, setEditableAgreement] = useState<ExtractedAgreement | null>(null);

  // Phase 3.3 Confirmation & Persistence States
  const [employmentsList, setEmploymentsList] = useState<EmploymentRecord[]>([]);
  const [selectedEmploymentOption, setSelectedEmploymentOption] = useState<string>('new');
  const [isPromisedPayment, setIsPromisedPayment] = useState<boolean>(false);
  const [isSavingRecords, setIsSavingRecords] = useState<boolean>(false);
  const [saveResponse, setSaveResponse] = useState<BatchConfirmationResponse | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Fetch active employments for linking
  React.useEffect(() => {
    if (idToken) {
      recordsService
        .getEmployments()
        .then((res) => {
          if (res && res.items) {
            setEmploymentsList(res.items);
          }
        })
        .catch((err) => {
          console.warn('Could not pre-load employments:', err);
        });
    }
  }, [idToken]);

  // Format timer MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle uploaded file selection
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
      if (uploadedAudioUrl) {
        URL.revokeObjectURL(uploadedAudioUrl);
      }
      setUploadedAudioUrl(URL.createObjectURL(file));
      setErrorMessage(null);
    }
  };

  // Handle Voice / Upload Transcription
  const handleTranscribe = async (blobToTranscribe: Blob, durationSeconds: number) => {
    if (!idToken) {
      setErrorMessage('You must be signed in to transcribe audio.');
      return;
    }
    if (!userConsent) {
      setErrorMessage('Please grant consent to process your voice log with Gemini AI.');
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
        setErrorMessage('No intelligible speech detected in recording. Please speak closer to the microphone and try again.');
        setTranscriptText('');
      } else {
        setTranscriptText(result.transcript);
        setDetectedLanguage(result.detectedLanguage);
        setConfidence(result.confidence);
        setWordCount(result.wordCount);
        setSummary(result.summary || null);
        setSuccessMessage('Voice log transcribed successfully by Gemini AI!');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Transcription failed. Please check your connection and retry.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Manual Text Processing
  const handleProcessText = async () => {
    if (!idToken) {
      setErrorMessage('You must be signed in to process text.');
      return;
    }
    if (!manualText.trim()) {
      setErrorMessage('Please enter employment details before processing.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result: TextProcessingResult = await processTextInput(manualText, idToken);
      setTranscriptText(result.text);
      setDetectedLanguage(result.detectedLanguage);
      setConfidence('high');
      setWordCount(result.wordCount);
      setSuccessMessage('Employment text validated successfully!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Text processing failed.');
    } finally {
      setIsProcessing(false);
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
  };

  // Phase 3.3: Worker Confirmation & Persistence Handler
  const handleConfirmAndSave = async () => {
    if (!idToken) {
      setSaveError('You must be signed in to save employment records.');
      return;
    }

    setSaveError(null);

    // Validation
    if (!editableAttendance && !editablePayment && !editableAgreement && selectedEmploymentOption === 'new') {
      setSaveError('At least one record (attendance, payment, or agreement) must be confirmed to save.');
      return;
    }

    // Attendance validation
    if (editableAttendance) {
      if (!editableAttendance.workDate?.value) {
        setSaveError('Work date is required for attendance.');
        return;
      }
      if (!editableAttendance.regularHours?.value || editableAttendance.regularHours.value <= 0) {
        setSaveError('Regular work hours must be explicitly specified and greater than zero.');
        return;
      }
      if (editableAttendance.regularHours.value > 24) {
        setSaveError('Regular work hours cannot exceed 24 hours per day.');
        return;
      }
    }

    // Agreement validation
    const isNewAgreement = selectedEmploymentOption === 'new' && editableAgreement;
    if (isNewAgreement) {
      if (!editableAgreement.employerName?.value || editableAgreement.employerName.value.trim().length < 2) {
        setSaveError('Employer/contractor name is required for a new agreement.');
        return;
      }
      if (!editableAgreement.agreedRatePaise?.value || editableAgreement.agreedRatePaise.value <= 0) {
        setSaveError('Agreed wage rate must be explicitly specified and greater than zero.');
        return;
      }
      if (!editableAgreement.startDate?.value) {
        setSaveError('Start date is required for employment agreement.');
        return;
      }
    }

    // Payment validation
    if (editablePayment) {
      if (!editablePayment.paymentDate?.value) {
        setSaveError('Payment date is required.');
        return;
      }
      const duePaise = editablePayment.amountPaidPaise?.value || 0;
      if (duePaise <= 0) {
        setSaveError('Payment amount must be greater than zero.');
        return;
      }
    }

    setIsSavingRecords(true);

    try {
      const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `idemp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const requestPayload: BatchConfirmationRequest = {
        idempotencyKey,
        originalTranscript: transcriptText,
        inputSource: activeTab === 'record' ? 'voice_recording' : 'manual_text',
        selectedEmploymentId: selectedEmploymentOption !== 'new' ? selectedEmploymentOption : undefined,
        workerCorrections: {
          confirmedAt: new Date().toISOString(),
          languageUsed: detectedLanguage,
        },
      };

      if (isNewAgreement && editableAgreement) {
        requestPayload.agreement = {
          employerName: editableAgreement.employerName.value!.trim(),
          workplaceName: editableAgreement.workplaceName.value?.trim() || 'General Work Site',
          occupation: editableAgreement.occupation.value?.trim() || profile?.occupation || 'General Worker',
          wageType: editableAgreement.wageType.value || 'daily',
          agreedRatePaise: editableAgreement.agreedRatePaise.value!,
          startDate: editableAgreement.startDate.value!,
        };
      }

      if (editableAttendance) {
        requestPayload.attendance = {
          employmentId: selectedEmploymentOption !== 'new' ? selectedEmploymentOption : undefined,
          workDate: editableAttendance.workDate.value!,
          regularHours: editableAttendance.regularHours.value!,
          overtimeHours: editableAttendance.overtimeHours?.value || 0,
          contractorName: editableAttendance.contractorName?.value?.trim() || undefined,
          siteName: editableAttendance.siteName?.value?.trim() || undefined,
          notes: transcriptText ? `Spoken log: "${transcriptText}"` : undefined,
        };
      }

      if (editablePayment) {
        const rawAmountPaise = editablePayment.amountPaidPaise?.value || 0;
        requestPayload.payment = {
          employmentId: selectedEmploymentOption !== 'new' ? selectedEmploymentOption : undefined,
          paymentDate: editablePayment.paymentDate.value!,
          amountDuePaise: rawAmountPaise,
          amountPaidPaise: isPromisedPayment ? 0 : rawAmountPaise,
          paymentMode: isPromisedPayment ? 'unpaid' : (editablePayment.paymentMode?.value || 'cash'),
          paymentStatus: isPromisedPayment ? 'pending' : 'full',
          payerName: editablePayment.payerName?.value?.trim() || undefined,
          isPromisedPayment,
        };
      }

      const response = await recordsService.confirmBatch(requestPayload);
      setSaveResponse(response);
      setSaveError(null);

      // Refresh employments list
      const refreshed = await recordsService.getEmployments();
      if (refreshed && refreshed.items) {
        setEmploymentsList(refreshed.items);
      }
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save confirmed records. Please check your network and retry.');
    } finally {
      setIsSavingRecords(false);
    }
  };

  // Phase 3.2: Handle Structured Extraction
  const handleExtract = async () => {
    if (!idToken) {
      setErrorMessage('You must be signed in to extract employment details.');
      return;
    }
    if (!transcriptText.trim()) {
      setErrorMessage('No transcript available to extract. Record or enter employment notes first.');
      return;
    }

    setIsExtracting(true);
    setErrorMessage(null);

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
      setSuccessMessage('Employment information structured and extracted by Gemini AI!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Structured extraction failed. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const languageLabel = (langCode: string): string => {
    switch (langCode) {
      case 'hi':
        return 'Hindi (हिंदी)';
      case 'mr':
        return 'Marathi (मराठी)';
      case 'en':
        return 'English';
      case 'mixed':
        return 'Mixed (Hinglish / Colloquial)';
      default:
        return 'Auto-Detected';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Title & Context Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 shadow-xs">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Voice-First Employment Recording
            </h1>
            <p className="text-sm text-slate-500">
              Speak naturally in Hindi, Marathi, or English. Gemini AI captures your work hours, wages, and site details verbatim.
            </p>
          </div>
        </div>

        {/* Worker Welcome Badge */}
        {profile && (
          <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
            <span>Worker: <strong>{profile.fullName}</strong></span>
            <span>•</span>
            <span>Trade: <strong>{profile.occupation}</strong></span>
            <span>•</span>
            <span>Location: <strong>{profile.district}, {profile.state}</strong></span>
          </div>
        )}
      </div>

      {/* Input Mode Selector Tabs */}
      <div className="flex border-b border-slate-200 mb-6 bg-slate-50/50 p-1 rounded-xl">
        <button
          onClick={() => {
            setActiveTab('record');
            setErrorMessage(null);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'record'
              ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>Microphone Recording</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('upload');
            setErrorMessage(null);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'upload'
              ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Audio File</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('text');
            setErrorMessage(null);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'text'
              ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Manual Text Input</span>
        </button>
      </div>

      {/* Language Hint Selection */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
          <Globe2 className="w-4 h-4 text-emerald-600" />
          <span>Spoken Language Hint:</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { code: 'auto', label: 'Auto-Detect' },
              { code: 'hi', label: 'हिंदी (Hindi)' },
              { code: 'mr', label: 'मराठी (Marathi)' },
              { code: 'en', label: 'English' },
            ] as const
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLanguageHint(item.code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                languageHint === item.code
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Action Area based on Tab */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs mb-8">
        {/* Tab 1: Live Voice Recording */}
        {activeTab === 'record' && (
          <div className="flex flex-col items-center text-center">
            {/* Live Recording Visualizer & Status */}
            <div className="my-4 relative">
              {isRecording ? (
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-36 h-36 rounded-full bg-red-100 animate-ping opacity-75" />
                  <div className="absolute w-32 h-32 rounded-full bg-red-200 animate-pulse" />
                  <button
                    onClick={stopRecording}
                    className="relative w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 text-white flex flex-col items-center justify-center shadow-lg transition-transform transform active:scale-95"
                    title="Stop Recording"
                  >
                    <Square className="w-8 h-8 fill-current mb-1" />
                    <span className="text-xs font-bold uppercase tracking-wider">Stop</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={startRecording}
                  disabled={isProcessing}
                  className="w-24 h-24 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white flex flex-col items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95 group"
                  title="Start Recording"
                >
                  <Mic className="w-8 h-8 mb-1 group-hover:animate-bounce" />
                  <span className="text-xs font-bold uppercase tracking-wider">Record</span>
                </button>
              )}
            </div>

            {/* Timer Display */}
            <div className="flex items-center gap-2 text-slate-700 font-mono text-lg font-bold my-2">
              <Clock className="w-5 h-5 text-slate-400" />
              <span>{formatTime(recordingTime)}</span>
              {isRecording && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-sans font-semibold bg-red-100 text-red-700 animate-pulse">
                  <Radio className="w-3 h-3" />
                  Recording Live
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 max-w-sm mt-1">
              {isRecording
                ? 'Speak clearly: your name, site location, contractor name, hours worked, and wage promised or paid.'
                : 'Tap the green microphone button to start recording your daily work log.'}
            </p>

            {/* Recorded Audio Preview & Action Controls */}
            {audioUrl && !isRecording && (
              <div className="w-full max-w-md mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center gap-3">
                <div className="flex items-center justify-between w-full text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <FileAudio className="w-4 h-4 text-emerald-600" />
                    Recorded Audio Clip ({recordingTime}s)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={retryRecording}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                      title="Re-record"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Re-record
                    </button>
                    <button
                      onClick={cancelRecording}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-700"
                      title="Discard audio"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Discard
                    </button>
                  </div>
                </div>

                <audio controls src={audioUrl} className="w-full h-10" />

                <button
                  onClick={() => audioBlob && handleTranscribe(audioBlob, recordingTime)}
                  disabled={isProcessing || !userConsent}
                  className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Transcribing with Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Transcribe Spoken Log</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Audio File Upload */}
        {activeTab === 'upload' && (
          <div className="flex flex-col items-center text-center">
            <div className="w-full max-w-md border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 transition-all bg-slate-50/50">
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <label className="block text-sm font-semibold text-slate-700 mb-1 cursor-pointer">
                <span>Select an audio recording</span>
                <input
                  type="file"
                  accept="audio/*,.webm,.wav,.mp3,.ogg,.m4a"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-500 mb-4">
                Supported formats: WebM, WAV, MP3, OGG, M4A (Max 10 MB)
              </p>

              {uploadedFile && (
                <div className="text-left bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                  <p className="font-semibold truncate">📄 {uploadedFile.name}</p>
                  <p className="text-slate-500">
                    {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB • {uploadedFile.type || 'audio file'}
                  </p>
                  {uploadedAudioUrl && (
                    <audio controls src={uploadedAudioUrl} className="w-full h-8 mt-2" />
                  )}
                </div>
              )}
            </div>

            {uploadedFile && (
              <button
                onClick={() => handleTranscribe(uploadedFile, 0)}
                disabled={isProcessing || !userConsent}
                className="mt-4 py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Transcribing with Gemini AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Transcribe Uploaded Audio</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Tab 3: Manual Text Input */}
        {activeTab === 'text' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                Type Employment Notes Directly
              </label>
              <p className="text-xs text-slate-500 mb-2">
                Type in Hindi, Marathi, English, or mixed script. Example: "आज मैंने सेक्टर 62 साइट पर 8 घंटे काम किया, ठेकेदार ने 500 रुपये दिए।"
              </p>
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={4}
                placeholder="Enter details: Date, hours worked, daily rate agreed, amount paid, contractor name..."
                className="w-full px-3.5 py-2.5 text-sm text-slate-800 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden transition-all"
              />
            </div>

            <button
              onClick={handleProcessText}
              disabled={isProcessing || !manualText.trim()}
              className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Validating Text...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Employment Notes</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Worker Consent Checkbox (Required for audio processing) */}
        {(activeTab === 'record' || activeTab === 'upload') && (
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-left">
            <input
              type="checkbox"
              id="workerConsent"
              checked={userConsent}
              onChange={(e) => setUserConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="workerConsent" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
              <span className="font-semibold text-slate-800">Worker Privacy & Data Consent:</span>{' '}
              I consent to transcribing my spoken employment log using Gemini AI. Audio is held transiently in memory and discarded immediately after transcription. No audio files are stored permanently.
            </label>
          </div>
        )}
      </div>

      {/* Alerts for Errors / Success */}
      {(recorderError || errorMessage) && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Microphone or Processing Error</p>
            <p className="mt-0.5 text-xs text-red-700">{recorderError || errorMessage}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Transcription Complete</p>
            <p className="mt-0.5 text-xs text-emerald-700">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Transcript Review & Verification Section */}
      {transcriptText && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Spoken Log Transcript (Editable)
              </h2>
            </div>

            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              {detectedLanguage && (
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold flex items-center gap-1">
                  <Globe2 className="w-3.5 h-3.5" />
                  {languageLabel(detectedLanguage)}
                </span>
              )}
              {confidence && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    confidence === 'high'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  Confidence: {confidence.toUpperCase()}
                </span>
              )}
              <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
                {wordCount} words
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Review your transcript below. You can edit names, amounts, dates, or locations before proceeding.
          </p>

          <textarea
            value={transcriptText}
            onChange={(e) => setTranscriptText(e.target.value)}
            rows={5}
            className="w-full px-3.5 py-2.5 text-sm text-slate-800 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-sans leading-relaxed"
          />

          {summary && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Summary:</span> {summary}
            </div>
          )}

          {/* Employer Linking Selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Link Records to Employer Agreement:</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Links attendance & payment to selected contractor
              </span>
            </div>
            <select
              value={selectedEmploymentOption}
              onChange={(e) => setSelectedEmploymentOption(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="new">
                {editableAgreement ? '➕ Create New Employment Agreement (from details below)' : '➕ Create New Employment Agreement'}
              </option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  🏢 {emp.employerName} — {emp.occupation} (₹{(emp.agreedRatePaise / 100).toFixed(0)}/{emp.wageType}) — {emp.workplaceName}
                </option>
              ))}
            </select>
            {selectedEmploymentOption !== 'new' && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Records will be linked directly to this employer. Creating a duplicate agreement is not required.
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyTranscript}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Transcript'}</span>
              </button>

              <button
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-red-50 hover:text-red-700 text-xs font-semibold text-slate-600 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            {/* Extract Structured Records Button */}
            <button
              onClick={handleExtract}
              disabled={isExtracting || !transcriptText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow disabled:opacity-50 cursor-pointer"
            >
              {isExtracting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Extracting Employment Data...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Extract Employment Details (Gemini AI)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Phase 3.2: Structured Extraction Review & Edit Panel */}
      {extractionResult && (
        <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Extracted Employment Records (Preview)
                </h3>
                <p className="text-xs text-slate-500">
                  Structured records extracted by Gemini 3.5. Review, edit, or clarify before saving.
                </p>
              </div>
            </div>

            {/* Intent Badge */}
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  extractionResult.intent === 'daily_attendance'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : extractionResult.intent === 'wage_payment'
                    ? 'bg-purple-100 text-purple-800 border border-purple-300'
                    : extractionResult.intent === 'employment_agreement'
                    ? 'bg-blue-100 text-blue-800 border border-blue-300'
                    : extractionResult.intent === 'multiple_records'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-slate-100 text-slate-700 border border-slate-300'
                }`}
              >
                Intent: {extractionResult.intent.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                Ref: {extractionResult.referenceDateUsed} (IST)
              </span>
            </div>
          </div>

          {/* Unclear Intent Alert */}
          {extractionResult.intent === 'unclear' && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Unclear or Non-Employment Content
              </p>
              <p>
                The provided transcript does not appear to contain recognizable employment, attendance, or wage payment details.
              </p>
            </div>
          )}

          {/* Employer Linking Selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Link Records to Employer Agreement:</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Links attendance & payment to selected contractor
              </span>
            </div>
            <select
              value={selectedEmploymentOption}
              onChange={(e) => setSelectedEmploymentOption(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="new">
                {editableAgreement ? '➕ Create New Employment Agreement (from details below)' : '➕ Create New Employment Agreement'}
              </option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  🏢 {emp.employerName} — {emp.occupation} (₹{(emp.agreedRatePaise / 100).toFixed(0)}/{emp.wageType}) — {emp.workplaceName}
                </option>
              ))}
            </select>
            {selectedEmploymentOption !== 'new' && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Records will be linked directly to this employer. Creating a duplicate agreement is not required.
              </p>
            )}
          </div>

          {/* Clarification Prompts Card */}
          {extractionResult.clarificationPrompts && extractionResult.clarificationPrompts.length > 0 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Clarification Prompts for Worker (in Preferred Language):</span>
              </div>
              <ul className="space-y-1.5 text-xs text-blue-800 pl-6 list-disc">
                {extractionResult.clarificationPrompts.map((prompt, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <span className="font-semibold">{prompt.question}</span>{' '}
                    <span className="text-blue-600">({prompt.reason})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Employer Linking Selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Link Records to Employer Agreement:</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Links attendance & payment to selected contractor
              </span>
            </div>
            <select
              value={selectedEmploymentOption}
              onChange={(e) => setSelectedEmploymentOption(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="new">
                {editableAgreement ? '➕ Create New Employment Agreement (from details below)' : '➕ Create New Employment Agreement'}
              </option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  🏢 {emp.employerName} — {emp.occupation} (₹{(emp.agreedRatePaise / 100).toFixed(0)}/{emp.wageType}) — {emp.workplaceName}
                </option>
              ))}
            </select>
            {selectedEmploymentOption !== 'new' && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Records will be linked directly to this employer. Creating a duplicate agreement is not required.
              </p>
            )}
          </div>

          {/* Missing / Ambiguous Field Tags */}
          {(extractionResult.missingFields?.length > 0 || extractionResult.ambiguousFields?.length > 0) && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {extractionResult.missingFields?.map((mf, idx) => (
                <span
                  key={`missing-${idx}`}
                  className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-md text-xs font-medium"
                >
                  Missing: {mf}
                </span>
              ))}
              {extractionResult.ambiguousFields?.map((af, idx) => (
                <span
                  key={`ambig-${idx}`}
                  className="px-2.5 py-1 bg-orange-50 text-orange-700 border border-orange-200 rounded-md text-xs font-medium"
                >
                  Ambiguous: {af}
                </span>
              ))}
            </div>
          )}

          {/* Employer Linking Selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Link Records to Employer Agreement:</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Links attendance & payment to selected contractor
              </span>
            </div>
            <select
              value={selectedEmploymentOption}
              onChange={(e) => setSelectedEmploymentOption(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="new">
                {editableAgreement ? '➕ Create New Employment Agreement (from details below)' : '➕ Create New Employment Agreement'}
              </option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  🏢 {emp.employerName} — {emp.occupation} (₹{(emp.agreedRatePaise / 100).toFixed(0)}/{emp.wageType}) — {emp.workplaceName}
                </option>
              ))}
            </select>
            {selectedEmploymentOption !== 'new' && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Records will be linked directly to this employer. Creating a duplicate agreement is not required.
              </p>
            )}
          </div>

          {/* Editable Attendance Record Card */}
          {editableAttendance && (
            <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50/30 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  Daily Attendance Record
                </span>
                <span className="text-[11px] text-emerald-700 font-medium">
                  Status: Draft / Unsaved
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Work Date</label>
                  <input
                    type="date"
                    value={editableAttendance.workDate?.value || ''}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        workDate: { ...editableAttendance.workDate, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                  {editableAttendance.workDate?.rawText && (
                    <span className="text-[10px] text-slate-400">Mentioned: "{editableAttendance.workDate.rawText}"</span>
                  )}
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Regular Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={editableAttendance.regularHours?.value ?? ''}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        regularHours: {
                          ...editableAttendance.regularHours,
                          value: e.target.value ? parseFloat(e.target.value) : null,
                          source: 'explicit',
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400">Standard: 8.0 hrs</span>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Overtime Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={editableAttendance.overtimeHours?.value ?? 0}
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        overtimeHours: {
                          ...editableAttendance.overtimeHours,
                          value: e.target.value ? parseFloat(e.target.value) : 0,
                          source: 'explicit',
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Contractor / Supervisor</label>
                  <input
                    type="text"
                    value={editableAttendance.contractorName?.value || ''}
                    placeholder="e.g. Ramesh Sharma"
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        contractorName: { ...editableAttendance.contractorName, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Site / Workplace Name</label>
                  <input
                    type="text"
                    value={editableAttendance.siteName?.value || ''}
                    placeholder="e.g. Metro Line 3 Project"
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        siteName: { ...editableAttendance.siteName, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Occupation / Role</label>
                  <input
                    type="text"
                    value={editableAttendance.occupation?.value || ''}
                    placeholder="e.g. Mason / Rajmistri"
                    onChange={(e) =>
                      setEditableAttendance({
                        ...editableAttendance,
                        occupation: { ...editableAttendance.occupation, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Employer Linking Selector */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Link Records to Employer Agreement:</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Links attendance & payment to selected contractor
              </span>
            </div>
            <select
              value={selectedEmploymentOption}
              onChange={(e) => setSelectedEmploymentOption(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="new">
                {editableAgreement ? '➕ Create New Employment Agreement (from details below)' : '➕ Create New Employment Agreement'}
              </option>
              {employmentsList.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  🏢 {emp.employerName} — {emp.occupation} (₹{(emp.agreedRatePaise / 100).toFixed(0)}/{emp.wageType}) — {emp.workplaceName}
                </option>
              ))}
            </select>
            {selectedEmploymentOption !== 'new' && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Records will be linked directly to this employer. Creating a duplicate agreement is not required.
              </p>
            )}
          </div>

          {/* Editable Payment Record Card */}
          {editablePayment && (
            <div className="border border-purple-200 rounded-xl p-4 bg-purple-50/30 space-y-3">
              <div className="flex items-center justify-between border-b border-purple-100 pb-2">
                <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4 text-purple-600" />
                  Wage Payment Record
                </span>
                <span className="text-[11px] text-purple-700 font-medium">
                  Status: Draft / Unsaved
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={editablePayment.paymentDate?.value || ''}
                    onChange={(e) =>
                      setEditablePayment({
                        ...editablePayment,
                        paymentDate: { ...editablePayment.paymentDate, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Amount Paid (Rupees)</label>
                  <input
                    type="number"
                    min="0"
                    value={editablePayment.amountPaidRupees?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? parseFloat(e.target.value) : null;
                      setEditablePayment({
                        ...editablePayment,
                        amountPaidRupees: { ...editablePayment.amountPaidRupees, value: val, source: 'explicit' },
                        amountPaidPaise: {
                          ...editablePayment.amountPaidPaise,
                          value: val !== null ? Math.round(val * 100) : null,
                        },
                      });
                    }}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                  {editablePayment.amountPaidPaise?.value !== null && editablePayment.amountPaidPaise?.value !== undefined && (
                    <span className="text-[10px] text-purple-700 font-semibold">
                      Stored as: {editablePayment.amountPaidPaise.value} paise
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Payment Mode</label>
                  <select
                    value={editablePayment.paymentMode?.value || 'cash'}
                    onChange={(e: any) =>
                      setEditablePayment({
                        ...editablePayment,
                        paymentMode: { ...editablePayment.paymentMode, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="cash">Cash (नकद)</option>
                    <option value="upi">UPI (GPay/PhonePe/Paytm)</option>
                    <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
                    <option value="cheque">Cheque</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Paid By (Payer Name)</label>
                  <input
                    type="text"
                    value={editablePayment.payerName?.value || ''}
                    placeholder="e.g. Contractor Sharma"
                    onChange={(e) =>
                      setEditablePayment({
                        ...editablePayment,
                        payerName: { ...editablePayment.payerName, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                {/* Promised vs Received Payment Selector */}
                <div className="md:col-span-3 bg-white p-3 rounded-lg border border-purple-200 mt-1">
                  <label className="block text-slate-700 font-bold mb-1.5 text-xs">Payment Nature / Verification Status</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${!isPromisedPayment ? 'bg-purple-50 border-purple-400 text-purple-900 font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}>
                      <input
                        type="radio"
                        name="paymentNature"
                        checked={!isPromisedPayment}
                        onChange={() => setIsPromisedPayment(false)}
                        className="text-purple-600 focus:ring-purple-500"
                      />
                      <span>Payment Received (Cash / UPI / Bank in hand)</span>
                    </label>
                    <label className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${isPromisedPayment ? 'bg-amber-50 border-amber-400 text-amber-900 font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}>
                      <input
                        type="radio"
                        name="paymentNature"
                        checked={isPromisedPayment}
                        onChange={() => setIsPromisedPayment(true)}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                      <span>Payment Promised / Expected (Future wage promise)</span>
                    </label>
                  </div>
                  {isPromisedPayment && (
                    <div className="mt-2 text-[11px] text-amber-800 bg-amber-100/70 p-2.5 rounded-md flex items-start gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Statutory Wage Protection:</strong> This will be recorded as <strong>₹0 received</strong> and <strong>₹{editablePayment.amountPaidRupees?.value || 0} due (Status: Pending)</strong>. Promises are never treated as paid wages until you confirm receipt.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Editable Agreement Record Card */}
          {editableAgreement && (
            <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
              <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  Employment Agreement Record
                </span>
                <span className="text-[11px] text-blue-700 font-medium">
                  Status: Draft / Unsaved
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Employer / Contractor Name</label>
                  <input
                    type="text"
                    value={editableAgreement.employerName?.value || ''}
                    placeholder="e.g. Patel Builders"
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        employerName: { ...editableAgreement.employerName, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Occupation</label>
                  <input
                    type="text"
                    value={editableAgreement.occupation?.value || ''}
                    placeholder="e.g. Carpenter / Badhai"
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        occupation: { ...editableAgreement.occupation, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Agreed Rate (Rupees)</label>
                  <input
                    type="number"
                    min="0"
                    value={editableAgreement.agreedRateRupees?.value ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? parseFloat(e.target.value) : null;
                      setEditableAgreement({
                        ...editableAgreement,
                        agreedRateRupees: { ...editableAgreement.agreedRateRupees, value: val, source: 'explicit' },
                        agreedRatePaise: {
                          ...editableAgreement.agreedRatePaise,
                          value: val !== null ? Math.round(val * 100) : null,
                        },
                      });
                    }}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                  {editableAgreement.agreedRatePaise?.value !== null && editableAgreement.agreedRatePaise?.value !== undefined && (
                    <span className="text-[10px] text-blue-700 font-semibold">
                      Stored as: {editableAgreement.agreedRatePaise.value} paise
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Wage Type</label>
                  <select
                    value={editableAgreement.wageType?.value || 'daily'}
                    onChange={(e: any) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        wageType: { ...editableAgreement.wageType, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="daily">Daily (प्रतिदिन)</option>
                    <option value="hourly">Hourly (प्रति घंटा)</option>
                    <option value="piece_rate">Piece Rate (काम के हिसाब से)</option>
                    <option value="monthly">Monthly (मासिक)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editableAgreement.startDate?.value || ''}
                    onChange={(e) =>
                      setEditableAgreement({
                        ...editableAgreement,
                        startDate: { ...editableAgreement.startDate, value: e.target.value, source: 'explicit' },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Worker Review, Confirmation & Persistent Storage Actions */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            {saveError && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Confirmation or Persistence Error</p>
                  <p className="mt-0.5 leading-relaxed">{saveError}</p>
                </div>
              </div>
            )}

            {saveResponse && (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{saveResponse.message}</span>
                  {saveResponse.isDuplicate && (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-semibold rounded-full border border-amber-300">
                      Duplicate Prevented
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-white/70 p-3 rounded-lg border border-emerald-200">
                  <div>
                    <span className="text-slate-500 block">Employment Agreement</span>
                    <span className="font-bold text-slate-800">
                      {saveResponse.savedRecords.employment
                        ? `✓ Saved (${saveResponse.savedRecords.employment.employerName})`
                        : selectedEmploymentOption !== 'new'
                        ? 'Linked to Existing'
                        : 'None'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Attendance Record</span>
                    <span className="font-bold text-slate-800">
                      {saveResponse.savedRecords.attendance
                        ? `✓ Saved (${saveResponse.savedRecords.attendance.workDate}, ${saveResponse.savedRecords.attendance.regularHours}h)`
                        : 'None'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Payment Record</span>
                    <span className="font-bold text-slate-800">
                      {saveResponse.savedRecords.payment
                        ? `✓ Saved (₹${(saveResponse.savedRecords.payment.amountPaidPaise / 100).toFixed(0)} paid, ${saveResponse.savedRecords.payment.paymentStatus})`
                        : 'None'}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-emerald-700">
                  Verification Status: <span className="font-mono font-bold bg-emerald-100 px-1 py-0.5 rounded">voice_logged</span> (Worker-asserted record. Worker records are never misrepresented as independent evidence).
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => {
                      window.location.hash = '#/records';
                    }}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>View All Records in History</span>
                  </button>
                  <button
                    onClick={handleClear}
                    className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg font-semibold text-xs transition-colors"
                  >
                    Log Another Work Day
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Explicit Worker Review:</span> Records are only saved upon clicking confirm. AI-extracted items are never auto-persisted.
              </div>
              <button
                onClick={handleConfirmAndSave}
                disabled={isSavingRecords}
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
              >
                {isSavingRecords ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Confirmed Records...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Confirm & Save Records</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceLoggingView;
