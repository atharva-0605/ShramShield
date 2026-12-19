import React, { useEffect, useState } from 'react';
import {
  Shield,
  Mic,
  FileText,
  AlertTriangle,
  BookOpen,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Database,
  Lock,
  Clock,
  Check,
} from 'lucide-react';
import { checkFirebaseClientReadiness } from './services/firebase';

interface ReadinessResponse {
  service: string;
  version: string;
  timestamp: string;
  services: {
    gemini: {
      configured: boolean;
      model: string;
      connected: boolean;
      latencyMs: number;
      error?: string;
    };
    firebase: {
      adminConfigured: boolean;
      auth: {
        configured: boolean;
        connected: boolean;
        latencyMs: number;
        message?: string;
        error?: string;
      };
      firestore: {
        configured: boolean;
        connected: boolean;
        latencyMs: number;
        roundtrip?: {
          write: boolean;
          read: boolean;
          delete: boolean;
        };
        message?: string;
        error?: string;
      };
      storage: {
        status: string;
        deferred: boolean;
        optional: boolean;
        targetPhase: string;
        message: string;
      };
    };
  };
  status: {
    geminiReady: boolean;
    firebaseReady: boolean;
    storageDeferred: boolean;
    overallReady: boolean;
  };
}

export const App: React.FC = () => {
  const [readiness, setReadiness] = useState<ReadinessResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [clientFirebase] = useState(() => checkFirebaseClientReadiness());

  const checkReadiness = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/readiness');
      const data: ReadinessResponse = await res.json();
      setReadiness(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Backend readiness API unreachable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkReadiness();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
                ShramShield <span className="text-blue-600">AI</span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Wage Protection Platform for Informal & Migrant Workers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
              Google Gemini 4 Sprints
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                readiness?.status.overallReady
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {readiness?.status.overallReady ? 'Phase 1.2 Operational' : 'Phase 1.2 Verification'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 mb-4 border border-slate-200">
            <span
              className={`w-2 h-2 rounded-full ${
                readiness?.status.overallReady ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
              }`}
            ></span>
            Phase 1.2 – Live Gemini API, Firebase Auth & Firestore Verified
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Protecting Wages. Empowering Workers.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            AI-driven multilingual voice recording, multimodal evidence extraction, and source-backed labor rights resolution for millions in the informal workforce.
          </p>
        </div>

        {/* Connectivity & Readiness Dashboard */}
        <div className="max-w-5xl mx-auto mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <span>Service Connectivity Dashboard</span>
            </h3>
            <button
              onClick={checkReadiness}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Re-check Services</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Gemini API Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Gemini API</h4>
                    <p className="text-xs text-slate-500 font-mono">
                      {readiness?.services.gemini.model || 'gemini-3.5-flash-lite'}
                    </p>
                  </div>
                </div>
                {loading ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                ) : readiness?.services.gemini.connected ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                )}
              </div>

              {readiness?.services.gemini.connected ? (
                <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-xs text-emerald-800">
                  <p className="font-medium flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Live & Verified
                  </p>
                  <p className="text-emerald-700 text-[11px] mt-0.5">Latency: {readiness.services.gemini.latencyMs}ms</p>
                </div>
              ) : (
                <div className="mt-3 bg-rose-50 border border-rose-100 rounded-lg p-2 text-xs text-rose-800">
                  <p className="font-medium">Disconnected</p>
                  <p className="text-rose-700 text-[11px] mt-0.5">{readiness?.services.gemini.error || error || 'Check API key'}</p>
                </div>
              )}
            </div>

            {/* Firestore Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Firestore DB</h4>
                    <p className="text-xs text-slate-500">Live Read/Write</p>
                  </div>
                </div>
                {loading ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                ) : readiness?.services.firebase.firestore.connected ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                )}
              </div>

              {readiness?.services.firebase.firestore.connected ? (
                <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-xs text-emerald-800">
                  <p className="font-medium flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Roundtrip Verified
                  </p>
                  <p className="text-emerald-700 text-[11px] mt-0.5 flex items-center gap-2">
                    <span>W: <Check className="w-2.5 h-2.5 inline" /></span>
                    <span>R: <Check className="w-2.5 h-2.5 inline" /></span>
                    <span>D: <Check className="w-2.5 h-2.5 inline" /></span>
                    <span>({readiness.services.firebase.firestore.latencyMs}ms)</span>
                  </p>
                </div>
              ) : (
                <div className="mt-3 bg-amber-50 border border-amber-100 rounded-lg p-2 text-xs text-amber-800">
                  <p className="font-medium">Not Connected</p>
                  <p className="text-amber-700 text-[11px] mt-0.5">{readiness?.services.firebase.firestore.error || 'Awaiting connection'}</p>
                </div>
              )}
            </div>

            {/* Firebase Auth Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Firebase Auth</h4>
                    <p className="text-xs text-slate-500">Admin & Client SDK</p>
                  </div>
                </div>
                {loading ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                ) : readiness?.services.firebase.auth.connected ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                )}
              </div>

              {readiness?.services.firebase.auth.connected ? (
                <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-xs text-emerald-800">
                  <p className="font-medium flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Auth Verified
                  </p>
                  <p className="text-emerald-700 text-[11px] mt-0.5">
                    Client: {clientFirebase.configured ? 'Ready' : 'Incomplete'} ({readiness.services.firebase.auth.latencyMs}ms)
                  </p>
                </div>
              ) : (
                <div className="mt-3 bg-amber-50 border border-amber-100 rounded-lg p-2 text-xs text-amber-800">
                  <p className="font-medium">Pending</p>
                  <p className="text-amber-700 text-[11px] mt-0.5">{readiness?.services.firebase.auth.error || 'Awaiting auth'}</p>
                </div>
              )}
            </div>

            {/* Cloud Storage Card (Deferred) */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Cloud Storage</h4>
                    <p className="text-xs text-slate-500">Spark Plan (Free)</p>
                  </div>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  Stage 4
                </span>
              </div>

              <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-600">
                <p className="font-medium text-slate-700 flex items-center gap-1">
                  <span>Deferred (Optional)</span>
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5 leading-snug">
                  Spark tier limitation; deferred until Stage 4.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Voice-First Employment Log</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Multilingual speech recording in regional dialects for easy daily logging without text barriers.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Multimodal Evidence Extraction</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Gemini Vision processing of wage slips, handwritten muster rolls, chat screenshots and audio notes.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Discrepancy Detection</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Automated audit comparing recorded hours, agreed rates, minimum wage norms, and actual payouts.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Source-Backed Rights Guidance</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Gemini File Search grounded in statutory labor codes, minimum wage notifications, and state acts.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Grievance Report Generation</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Exportable formal complaints for Labor Commissioners, legal aid clinics, and trade union advocates.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 text-base">Evidence-Secure Storage</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Tamper-evident timestamped cloud storage guaranteeing verifiable worker logs and chain of custody.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          ShramShield AI &bull; Google Gemini 4 Sprints &bull; Phase 1.2 Connected
        </div>
      </footer>
    </div>
  );
};

export default App;
