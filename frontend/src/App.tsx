import React, { useEffect, useState } from 'react';
import { Shield, Mic, FileText, AlertTriangle, BookOpen, CheckCircle, RefreshCw } from 'lucide-react';

interface BackendHealth {
  status: string;
  service: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
}

export const App: React.FC = () => {
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkBackendHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }
      const data: BackendHealth = await res.json();
      setHealth(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Backend unreachable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkBackendHealth();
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

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
              Google Gemini 4 Sprints
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Phase 1.1 Initialized
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 mb-4 border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Project Initialization & Environment Setup
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Protecting Wages. Empowering Workers.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            AI-driven multilingual voice recording, multimodal evidence extraction, and source-backed labor rights resolution for millions in the informal workforce.
          </p>
        </div>

        {/* Backend Status Card */}
        <div className="max-w-xl mx-auto mb-12 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-700">Backend API Connection</span>
              {loading ? (
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              ) : health?.status === 'ok' ? (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              )}
            </div>
            <button
              onClick={checkBackendHealth}
              disabled={loading}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors disabled:opacity-50"
              title="Refresh connection"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Pinging backend /api/health endpoint...</p>
          ) : health?.status === 'ok' ? (
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-medium">{health.service} v{health.version} connected</p>
                <p className="text-emerald-700">Status: {health.status.toUpperCase()} &bull; Uptime: {health.uptimeSeconds}s</p>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
              <p className="font-medium">Backend not detected on /api/health</p>
              <p className="text-amber-700 mt-0.5">
                {error || 'Make sure the backend is running on port 5000 (`npm run dev` in /backend)'}
              </p>
            </div>
          )}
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
          ShramShield AI &bull; Google Gemini 4 Sprints &bull; Phase 1.1 Environment Ready
        </div>
      </footer>
    </div>
  );
};

export default App;
