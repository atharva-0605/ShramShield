import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  Mic,
  FileText,
  ShieldAlert,
  Scale,
  FileSignature,
  CheckCircle2,
  ArrowRight,
  Globe,
  Sparkles,
  Lock,
  Cpu,
  Layers,
  ChevronRight,
  FileCheck,
  AlertTriangle,
  Fingerprint,
  Play,
  Loader2,
} from 'lucide-react';

interface LandingViewProps {
  onNavigate: (view: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  const { startDemo, demoLoading } = useAuth();
  const [demoError, setDemoError] = useState<string | null>(null);

  const handleLaunchDemo = async () => {
    setDemoError(null);
    try {
      await startDemo();
      onNavigate('dashboard');
    } catch (err: any) {
      setDemoError(err?.message || 'Unable to launch interactive demo right now. Please try again.');
    }
  };
  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-[#f8fafc] border-b border-slate-200/70 pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="absolute inset-0 bg-grid-subtle opacity-60 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Messaging & CTAs */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left animate-ss-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-indigo-200/80 text-indigo-700 text-xs font-semibold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Powered by Google Gemini • AI for Social Impact</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.18]">
                Protect Every Rupee You Earn With{' '}
                <span className="inline-block pb-1 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  Voice &amp; Evidence AI
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Speak daily work hours in English, Hindi, or Marathi. Extract details from wage slips without storing original files. Reconcile agreed wages deterministically and draft reviewable grievance petitions.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  disabled={demoLoading}
                  className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm sm:text-base font-semibold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 group"
                >
                  {demoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{demoLoading ? 'Preparing Demo Sandbox...' : 'Try Interactive Demo'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-indigo-50/70 text-indigo-700 border border-indigo-200 rounded-xl text-sm sm:text-base font-semibold transition-all shadow-2xs flex items-center justify-center gap-2 group"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-sm font-semibold transition-all shadow-2xs"
                >
                  Explore Features
                </button>
              </div>

              {demoError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs text-left">
                  {demoError}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-indigo-600" />
                  English • हिंदी • मराठी
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  No permanent file storage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  Indian labour law citations
                </span>
              </div>
            </div>

            {/* Right: Product Workflow Visual Illustration (UI Schema Preview — Zero Fake Stats) */}
            <div className="lg:col-span-6 animate-ss-fade-in-up delay-150">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="absolute -inset-4 bg-gradient-to-tr from-blue-100/70 via-indigo-100/50 to-sky-50/40 rounded-3xl blur-2xl -z-10" />
                <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden">
                  {/* Mock Window Bar */}
                  <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200/70 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-indigo-600" />
                      ShramShield AI Workflow
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Illustrative Flow
                    </span>
                  </div>

                  {/* Workflow Steps */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
                      <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">1. Voice or Text Work Log</span>
                          <span className="text-[10px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded-full border border-blue-200 whitespace-nowrap">
                            EN / HI / MR
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Gemini transcribes speech and proposes structured attendance, rate &amp; payment fields for worker review.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
                      <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Fingerprint className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">2. In-Memory Evidence Analysis</span>
                          <span className="text-[10px] font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-full border border-indigo-200 whitespace-nowrap">
                            SHA-256 Hash
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Wage slips, muster rolls &amp; WhatsApp chats are parsed in memory — only confirmed metadata and hashes are kept.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                      <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">3. Deterministic Wage Reconciliation</span>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200 whitespace-nowrap">
                            Integer Paise
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Separates received wages from promised amounts and flags shortfalls strictly from confirmed terms.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="w-9 h-9 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <FileSignature className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">4. Law Q&amp;A &amp; Draft Grievance PDF</span>
                          <span className="text-[10px] font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full border border-slate-200 whitespace-nowrap">
                            Unicode PDF
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Generates reviewable draft petitions with official citations and bundled Devanagari font rendering.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem-Solution Section (Qualitative, Zero Unsourced Metrics) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Why It Matters</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Built for the Realities of Informal Work
          </h2>
          <p className="text-sm text-slate-600">
            Turning everyday spoken updates and rough paper records into organized, worker-owned documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Verbal Terms Without Paper Trails</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Many daily-wage and migrant workers operate under spoken agreements. Voice logging converts native speech into structured records you review and confirm before saving.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Partial &amp; Promised Payments</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Promised future wages are never counted as money received. Exact integer-paise math keeps expected earnings, deductions, and actual receipts transparent.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Language &amp; Legal Barriers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Supports English, Hindi, and Marathi across voice input, document extraction, legal awareness Q&amp;A with official links, and printable Devanagari draft petitions.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Platform Modules</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Complete Wage Documentation &amp; Protection Suite
          </h2>
          <p className="text-sm text-slate-600">
            Six integrated modules working together from your first day on site to formal draft preparation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Mic,
              color: 'bg-blue-50 text-blue-600',
              tag: 'Multimodal Audio',
              title: 'Voice-First Work Logging',
              desc: 'Record attendance, agreed rates, and payments by speaking, uploading audio, or typing in English, Hindi, or Marathi. Nothing saves until you review and confirm.',
              bullets: ['Preserves original transcripts', 'Editable confirmation preview'],
              cta: 'Try Voice Logging',
            },
            {
              icon: FileText,
              color: 'bg-indigo-50 text-indigo-600',
              tag: 'Document AI',
              title: 'Evidence Vault',
              desc: 'Upload photos or PDFs of wage slips, attendance sheets, or WhatsApp chats. Gemini extracts key fields in memory and links SHA-256 hashes to your records.',
              bullets: ['Zero permanent binary storage', 'Duplicate detection by file hash'],
              cta: 'Explore Evidence Vault',
            },
            {
              icon: ShieldAlert,
              color: 'bg-emerald-50 text-emerald-600',
              tag: 'Financial Engine',
              title: 'Deterministic Wage Protection',
              desc: 'Zero LLM arithmetic. Pure integer-paise calculation reconciles daily, hourly, monthly, and piece-rate terms against confirmed attendance and actual payments.',
              bullets: ['Separates received vs promised pay', 'Multilingual shortfall explanations'],
              cta: 'Open Wage Protection',
            },
            {
              icon: Scale,
              color: 'bg-sky-50 text-sky-600',
              tag: 'Grounded RAG',
              title: 'Labour Rights AI Assistant',
              desc: 'Ask labour law awareness questions in EN, HI, or MR. Powered by semantic embeddings over official Indian statutory sources with clickable citations.',
              bullets: ['Multi-turn saved chat history', 'Optional consented record context'],
              cta: 'Ask Legal Assistant',
            },
            {
              icon: FileSignature,
              color: 'bg-violet-50 text-violet-600',
              tag: 'Draft Petitions',
              title: 'Grievance Assistance & PDF',
              desc: 'Draft structured, reviewable representation letters using your confirmed records and download clean Unicode PDFs supporting English, Hindi, and Marathi.',
              bullets: ['Bundled Noto Sans Devanagari font', 'Never submits complaints automatically'],
              cta: 'Draft a Grievance',
            },
            {
              icon: Layers,
              color: 'bg-slate-100 text-slate-700',
              tag: 'Worker Records',
              title: 'Employment Records Hub',
              desc: 'Manage employment agreements, attendance logs, and payment history with search, status filters, edit modals, delete controls, and idempotency protection.',
              bullets: ['Worker-scoped Firestore isolation', 'Atomic multi-record persistence'],
              cta: 'Manage Records',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs hover:shadow-lg hover:border-indigo-200/80 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className={`w-11 h-11 rounded-xl ${feat.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                      {feat.tag}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">{feat.title}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                  <ul className="text-xs text-slate-600 space-y-2 pt-3 border-t border-slate-100">
                    {feat.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="mt-6 w-full py-2.5 px-3 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{feat.cta}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Simple Workflow</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How ShramShield AI Works
            </h2>
            <p className="text-sm text-slate-600">
              Three clear steps designed for workers with minimal digital experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900">Speak, Type, or Upload</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Log daily work and payments by voice or text, or upload supporting wage slips and WhatsApp screenshots. Review and confirm every extracted detail.
              </p>
              <div className="pt-1 text-xs font-medium text-indigo-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Multimodal Google Gemini extraction</span>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900">Deterministic Reconciliation</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                The integer-paise engine compares expected wages from your confirmed terms and agreed overtime rates against actual received payments, flagging potential gaps.
              </p>
              <div className="pt-1 text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>Exact arithmetic — zero LLM calculations</span>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900">Understand Rights &amp; Draft Petitions</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explore grounded Indian labour law guidance and prepare editable grievance draft PDFs in English, Hindi, or Marathi for your own review and submission.
              </p>
              <div className="pt-1 text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5" />
                <span>Worker-controlled draft PDFs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multilingual Support Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-indigo-900/10 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />
          <div className="relative z-10 space-y-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold">
                <Globe className="w-3.5 h-3.5" />
                <span>Multilingual Accessibility</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Speak in the Language You Trust
              </h2>
              <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
                ShramShield AI supports English, Hindi, and Marathi end-to-end across voice logging, document clarification, legal awareness Q&amp;A, and printable grievance PDFs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-white/95 text-slate-900 rounded-2xl p-4 shadow-sm">
                <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">
                  English
                </span>
                <p className="text-xs text-slate-700 mt-2.5 leading-relaxed italic">
                  &ldquo;I worked 8 hours plus 2 hours overtime at ₹600 per day.&rdquo;
                </p>
              </div>
              <div className="bg-white/95 text-slate-900 rounded-2xl p-4 shadow-sm">
                <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">
                  हिंदी (Hindi)
                </span>
                <p className="text-xs text-slate-700 mt-2.5 leading-relaxed italic">
                  &ldquo;आज 8 घंटे काम किया, रोज़ की मज़दूरी ₹650 तय है और ₹300 नकद मिले।&rdquo;
                </p>
              </div>
              <div className="bg-white/95 text-slate-900 rounded-2xl p-4 shadow-sm">
                <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold">
                  मराठी (Marathi)
                </span>
                <p className="text-xs text-slate-700 mt-2.5 leading-relaxed italic">
                  &ldquo;आज पुण्यात 8 तास काम केले, रोजची मजुरी ₹700 ठरली आहे.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Safeguards Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Built for Reliability, Privacy &amp; Transparency
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Clear separation between AI assistance, deterministic math, and worker-confirmed facts.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center space-y-1.5 shadow-2xs">
            <Cpu className="w-5 h-5 text-indigo-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Google Gemini</h4>
            <p className="text-[11px] text-slate-500">Audio, Vision, Embeddings &amp; Text</p>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center space-y-1.5 shadow-2xs">
            <Lock className="w-5 h-5 text-blue-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">SHA-256 Integrity IDs</h4>
            <p className="text-[11px] text-slate-500">File integrity hashes only (not authenticity proof); originals discarded</p>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center space-y-1.5 shadow-2xs">
            <Shield className="w-5 h-5 text-emerald-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Firebase Auth</h4>
            <p className="text-[11px] text-slate-500">Worker-isolated Firestore records</p>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center space-y-1.5 shadow-2xs">
            <Scale className="w-5 h-5 text-violet-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Labour Law References</h4>
            <p className="text-[11px] text-slate-500">Official Indian sources (awareness only)</p>
          </div>
        </div>
      </section>

      {/* Statutory Disclaimers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <AlertTriangle className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Important Disclosures &amp; Privacy Guarantees</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
            <p>
              <strong className="text-slate-800">1. Draft Petitions Only:</strong> Generated grievance letters are preliminary drafts requiring worker review and signature before filing with any authority. ShramShield AI is not a law firm and never submits complaints automatically.
            </p>
            <p>
              <strong className="text-slate-800">2. Deterministic Calculation Scope:</strong> Wage reconciliations strictly use worker-confirmed employment terms, agreed overtime rates, recorded deductions, and actual received payments. Statutory state minimum-wage auditing and mandatory overtime enforcement are deferred.
            </p>
            <p>
              <strong className="text-slate-800">3. Worker-Confirmed vs Verified:</strong> Self-reported logs reflect worker confirmation and are clearly distinguished from independently verified documentary proof.
            </p>
            <p>
              <strong className="text-slate-800">4. Zero Permanent File Storage:</strong> Uploaded evidence images and PDFs are analyzed in memory and discarded immediately after extraction. Only metadata, structured fields, and SHA-256 hashes are stored — keep your original documents safe.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-indigo-200/80 rounded-3xl p-8 sm:p-12 text-center shadow-sm space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Start Documenting Your Work Today
            </h2>
            <p className="text-sm text-slate-600">
              Create your private worker account to record attendance, preserve evidence hashes, and reconcile your wages in English, Hindi, or Marathi.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold transition-all"
            >
              Sign In to Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
