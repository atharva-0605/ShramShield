import React from 'react';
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
} from 'lucide-react';

interface LandingViewProps {
  onNavigate: (view: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 bg-gradient-to-b from-amber-50/60 via-slate-50 to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100/80 border border-amber-300 text-amber-900 text-xs font-semibold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              <span>Google Gemini 4 Sprints • AI for Social Impact</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Protecting Every Rupee for India&apos;s{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-500">
                Informal & Migrant Workers
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Speak your daily work hours in Hindi, Marathi, or English. Upload wage slips or WhatsApp screenshots for Gemini multimodal extraction. Audit wage shortfalls with deterministic precision and draft statutory legal grievances in minutes.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('register')}
                className="w-full sm:w-auto px-6 py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-base font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => {
                  const element = document.getElementById('features');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-base font-semibold transition-all shadow-2xs cursor-pointer"
              >
                Explore Core Features
              </button>

              <button
                onClick={() => onNavigate('login')}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-base font-semibold transition-all cursor-pointer"
              >
                Worker Sign In
              </button>
            </div>

            {/* Language & Regulatory Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-full font-medium">
                <Globe className="w-3.5 h-3.5 text-amber-600" />
                English • हिंदी • मराठी
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-full font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Code on Wages, 2019
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-full font-medium">
                <Lock className="w-3.5 h-3.5 text-blue-600" />
                Zero File Storage (SHA-256 Hashed)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Impact & Problem Metrics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
            <div className="text-3xl font-extrabold text-amber-600 mb-1">400M+</div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Informal Workers in India</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Daily wage earners, construction labourers, domestic helpers, and agricultural workers lack written employment contracts.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
            <div className="text-3xl font-extrabold text-rose-600 mb-1">₹ Billions</div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Lost in Unpaid Wages & Overtime</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Discrepancies in working hours, unpaid 2x overtime rates, and illegal contractor deductions often go undocumented and unremedied.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
            <div className="text-3xl font-extrabold text-emerald-600 mb-1">100% Native</div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Voice-First Multimodal AI</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Overcomes literacy and language hurdles by allowing workers to speak daily work logs and photograph rough paper wage slips.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Comprehensive Wage Protection Platform
          </h2>
          <p className="text-sm text-slate-500">
            Engineered specifically for the realities of Indian informal labour, contractor networks, and statutory legal redressal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1: Voice Logging */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Mic className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Stage 3 • Speech-to-Intent</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Voice-First Work Logging</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Record work attendance, hourly or daily wage agreements, contractor names, and overtime verbally. Gemini multimodal audio handles colloquial Hindi, Marathi, and English with structured field extraction.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Interactive review & confirmation before saving</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Preserves original audio transcripts</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Try Voice Logging</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feature 2: Multimodal Evidence Vault */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Stage 4 • Computer Vision</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Multimodal Evidence Vault</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload photos of paper wage slips, handwritten muster rolls, or WhatsApp payment screenshots. Gemini Vision classifies documents, extracts wage parameters, and computes SHA-256 cryptographic hashes.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Client & server SHA-256 file hashing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Links to employment contracts & payments</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore Evidence Vault</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feature 3: Deterministic Wage Protection Engine */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Stage 5 • Financial Engine</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Deterministic Wage Audit</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Never uses LLMs for financial calculations. An exact integer-paise math engine reconciles daily, hourly, and piece-rate work against actual received payments, enforcing 2x overtime rates under Indian law.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span>Integer paise arithmetic with zero float drift</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span>Multilingual AI explanations of shortfalls</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Audit Your Wages</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feature 4: Labour Rights RAG Assistant */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Stage 6 • Grounded RAG</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Labour Rights AI Assistant</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ask questions about minimum wage schedules, overtime mandates, delayed payments, and contractor liabilities. Answers are grounded in verified Indian gazette statutes with clickable citations.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Code on Wages 2019 & OSH Code 2020 verified</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Contextual audit using worker employment records</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Consult Legal Assistant</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feature 5: AI Grievance Assistance & PDF */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <FileSignature className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">Stage 7 • Legal Petitions</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Grievance Petitions & PDF</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generate structured, formal grievance letters in Hindi, Marathi, or English addressed to Labour Commissioners and District Legal Services Authorities (DLSA). Download printable Unicode PDFs.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>Native Devanagari Unicode PDF generation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>Formal statutory citations & evidence hashes</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Generate Grievance</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feature 6: Employment Records Hub */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Stage 3.3 • Worker Records</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">Employment & Wage Hub</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Centralized dashboard managing worker-owned employment contracts, daily muster logs, received wages, and pending employer balances with full worker correction and deletion controls.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span>Atomic multi-record saving & validation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span>Strict UID authorization & Firestore rules</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onNavigate('register')}
              className="mt-6 w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Manage Records</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How ShramShield AI Works
            </h2>
            <p className="text-sm text-slate-500">
              A 3-step continuous shield protecting informal workers from recruitment to wage payment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white font-bold flex items-center justify-center text-lg shadow-xs">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900">Speak or Photograph</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Log your daily work hours verbally in your native language (Hindi, Marathi, or English) or snap photos of wage slips, attendance sheets, and WhatsApp chats.
              </p>
              <div className="pt-2 text-[11px] font-medium text-amber-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Powered by Gemini Multimodal API</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white font-bold flex items-center justify-center text-lg shadow-xs">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900">Automated Statutory Audit</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                The deterministic wage engine calculates expected earnings with exact 2x overtime rates under Code on Wages, 2019 and detects underpayment or unauthorized deductions.
              </p>
              <div className="pt-2 text-[11px] font-medium text-rose-700 flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                <span>Integer-paise deterministic math (zero LLM math)</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white font-bold flex items-center justify-center text-lg shadow-xs">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900">Formal Redressal & Legal Aid</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generate formal grievance letters with official statutory citations. Download Devanagari Unicode PDFs ready for submission to Labour Commissioners or DLSA free legal aid.
              </p>
              <div className="pt-2 text-[11px] font-medium text-purple-700 flex items-center gap-1">
                <FileCheck className="w-3 h-3" />
                <span>Section 45 Code on Wages & DLSA legal recourse</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multilingual Support Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-tr from-amber-600 via-amber-600 to-amber-500 rounded-3xl p-8 sm:p-12 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold">
              <Globe className="w-3.5 h-3.5" />
              <span>Multi-Regional Linguistic Accessibility</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Designed for Migrant & Local Workers in Their Own Tongue
            </h2>
            <p className="text-sm text-amber-50 leading-relaxed">
              India&apos;s labour migration corridors span across states with different languages. ShramShield AI natively supports Hindi, Marathi, and English across voice input, document extraction, statutory Q&A, and grievance drafts.
            </p>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-900">
              <div className="bg-white/95 rounded-xl p-3 shadow-2xs">
                <span className="text-xs font-bold text-amber-800">English</span>
                <p className="text-xs text-slate-600 mt-1 italic">&ldquo;Logged 8 hours plus 2 hours overtime at ₹650 per day.&rdquo;</p>
              </div>
              <div className="bg-white/95 rounded-xl p-3 shadow-2xs">
                <span className="text-xs font-bold text-amber-800">हिंदी (Hindi)</span>
                <p className="text-xs text-slate-600 mt-1 italic">&ldquo;आज 9 घंटे काम किया, ठेकेदार ने ₹500 दिए और ₹200 रोके।&rdquo;</p>
              </div>
              <div className="bg-white/95 rounded-xl p-3 shadow-2xs">
                <span className="text-xs font-bold text-amber-800">मराठी (Marathi)</span>
                <p className="text-xs text-slate-600 mt-1 italic">&ldquo;आज पुण्यात 8 तास काम केले, मजुरी ₹600 ठरली होती.&rdquo;</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology & Compliance Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Enterprise Architecture & Strict Privacy
          </h2>
          <p className="text-xs text-slate-500">
            Engineered with robust security, cryptographic verification, and strict statutory guardrails.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-1">
            <Cpu className="w-5 h-5 text-amber-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Google Gemini</h4>
            <p className="text-[11px] text-slate-500">Audio, Vision & RAG Embeddings</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-1">
            <Lock className="w-5 h-5 text-blue-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">SHA-256 Hashing</h4>
            <p className="text-[11px] text-slate-500">Cryptographic file integrity validation</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-1">
            <Shield className="w-5 h-5 text-emerald-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Firebase Auth</h4>
            <p className="text-[11px] text-slate-500">Authenticated worker data isolation</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-1">
            <Scale className="w-5 h-5 text-purple-600 mx-auto" />
            <h4 className="text-xs font-bold text-slate-900">Code on Wages, 2019</h4>
            <p className="text-[11px] text-slate-500">Section 13, 14, 18 & 45 aligned</p>
          </div>
        </div>
      </section>

      {/* Statutory Disclaimers Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-xs text-slate-600 space-y-3">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Important Statutory Disclaimers & Worker Privacy Policy</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed">
            <p>
              <strong className="text-slate-800">1. Draft Petitions & Legal Review:</strong> All AI-generated grievance letters and petitions are preliminary drafts requiring explicit worker review and signature prior to filing with Labour Commissioners or Legal Services Authorities. ShramShield AI provides algorithmic grievance drafting and is not a licensed law practice.
            </p>
            <p>
              <strong className="text-slate-800">2. Deterministic Estimates:</strong> Wage shortfall audits and overtime reconciliations represent estimates computed from worker-confirmed inputs and statutory minimum schedules. They serve as documentary aids for conciliation and do not constitute a final judicial decree.
            </p>
            <p>
              <strong className="text-slate-800">3. Worker Confirmation vs Proof:</strong> Logged employment agreements, attendance, and payments reflect self-reported worker confirmations. ShramShield preserves worker audit trails and does not certify them as third-party independently verified legal facts.
            </p>
            <p>
              <strong className="text-slate-800">4. Zero File Storage & SHA-256 Hashing:</strong> In strict compliance with worker data privacy, original uploaded evidence files (photos, PDFs) are analyzed in-memory or securely streamed to Gemini Vision and discarded immediately after extraction. Only metadata and SHA-256 cryptographic hashes are retained.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-amber-200 rounded-3xl p-8 sm:p-12 text-center shadow-xs space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-600 text-white flex items-center justify-center mx-auto shadow-sm">
            <Shield className="w-7 h-7" />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Ready to Secure Your Hard-Earned Wages?
            </h2>
            <p className="text-sm text-slate-600">
              Create your worker profile in under 2 minutes. Start voice logging your daily work and auditing contractor payments today.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('register')}
              className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-sm font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              Register Free Account
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
