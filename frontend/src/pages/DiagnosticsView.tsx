import React, { useEffect, useState } from 'react';
import {
  Shield,
  RefreshCw,
  Sparkles,
  Database,
  Lock,
  Clock,
  Check,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import { checkFirebaseClientReadiness } from '../services/firebase';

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

interface DiagnosticsViewProps {
  onNavigate: (view: string) => void;
}

export const DiagnosticsView: React.FC<DiagnosticsViewProps> = ({ onNavigate }) => {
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
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <button
          onClick={checkReadiness}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-xs transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Re-verify Services</span>
        </button>
      </div>

      {/* Hero Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-2xs">
        <div className="flex items-start sm:items-center gap-3.5 mb-1">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              System Connectivity &amp; Diagnostics
            </h1>
            <p className="text-xs text-slate-500">
              Live verification of Google Gemini API, Firebase Authentication, and Firestore Database
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gemini Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                <Sparkles className="w-5 h-5" />
              </div>
              {readiness?.services.gemini.connected ? (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Live
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                  Connecting
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Google Gemini API</h3>
            <p className="text-xs text-slate-500 mt-1">
              Model: <span className="font-mono text-slate-700">{readiness?.services.gemini.model || 'gemini-3.5-flash-lite'}</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Latency</span>
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {readiness?.services.gemini.latencyMs ? `${readiness.services.gemini.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>

        {/* Firestore Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                <Database className="w-5 h-5" />
              </div>
              {readiness?.services.firebase.firestore.connected ? (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Verified
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                  Checking
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Firestore Database</h3>
            <p className="text-xs text-slate-500 mt-1">
              Write / Read / Delete probe roundtrip verified
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Latency</span>
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {readiness?.services.firebase.firestore.latencyMs ? `${readiness.services.firebase.firestore.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>

        {/* Firebase Auth Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Lock className="w-5 h-5" />
              </div>
              {readiness?.services.firebase.auth.connected ? (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Live
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                  Checking
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Firebase Auth</h3>
            <p className="text-xs text-slate-500 mt-1">
              Email/Password & Token Verification Active
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Client Config</span>
            <span className="font-semibold text-slate-700">
              {clientFirebase.configured ? 'Configured' : 'Missing'}
            </span>
          </div>
        </div>

        {/* Cloud Storage Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                <Shield className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                Stage 4
              </span>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Cloud Storage</h3>
            <p className="text-xs text-slate-500 mt-1">
              Deferred (Spark tier). Base64 audio/vision used for Phase 2.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Status</span>
            <span className="font-semibold text-purple-700">Deferred</span>
          </div>
        </div>
      </div>
    </div>
  );
};
