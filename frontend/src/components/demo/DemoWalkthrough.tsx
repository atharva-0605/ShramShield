/**
 * ShramShield AI - Compact Sticky Interactive Evaluator Demo Walkthrough
 * Exercises actual application services inside an isolated ephemeral demo sandbox.
 * Baseline Scenario (Fictional): Ramesh Kumar @ Sunrise Construction (Mumbai, Maharashtra)
 * ₹800/day, 8 hrs/day, 6 days (48h reg = ₹4,800) + 4h OT @ ₹150/hr (₹600) = ₹5,400 expected
 * Received: ₹3,000 (55.56% realization) | Promised (not received): ₹1,000 | Shortfall: ₹2,400
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  RotateCcw,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  CheckCircle2,
  X,
} from 'lucide-react';

interface DemoWalkthroughProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

interface DemoStep {
  number: number;
  view: string;
  shortLabel: string;
  title: string;
  badge: 'Preloaded Fictional Data' | 'Live Gemini AI' | 'Deterministic Engine + Live AI';
  instruction: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    number: 1,
    view: 'dashboard',
    shortLabel: 'Overview',
    title: 'Baseline Scenario — Ramesh Kumar (Fictional)',
    badge: 'Preloaded Fictional Data',
    instruction:
      'Isolated sandbox baseline: Sunrise Construction (Mumbai) — ₹800/day (8h), 6 days (48h = ₹4,800) + 4h OT @ ₹150/hr (₹600) = ₹5,400 expected; ₹3,000 received (55.56%); ₹1,000 promised (not counted as received); ₹2,400 shortfall. Changes update live; Restart Demo restores baseline.',
  },
  {
    number: 2,
    view: 'voice-log',
    shortLabel: 'Voice / Text',
    title: 'Multilingual Extraction & Employer Linking',
    badge: 'Live Gemini AI',
    instruction:
      'Manual Text mode is opened for you. Click any English, Hindi, or Marathi example, then click "Continue to AI Extraction" → "Extract Structured Records". Verify "Sunrise Construction" appears in the single employer dropdown.',
  },
  {
    number: 3,
    view: 'records',
    shortLabel: 'Records',
    title: 'Agreements, Attendance & Payments',
    badge: 'Preloaded Fictional Data',
    instruction:
      'Inspect the Sunrise Construction agreement (₹800/day, 8h/day, ₹150/hr OT), 6 attendance days (48h regular + 4h OT), ₹3,000 received UPI payment, and ₹1,000 promised payment kept strictly separate.',
  },
  {
    number: 4,
    view: 'evidence',
    shortLabel: 'Evidence',
    title: 'Evidence Vault & Multimodal Extraction',
    badge: 'Live Gemini AI',
    instruction:
      'Click "Load Fictional Sample Wage Slip (PNG) for Live AI Test", check consent, and click "Analyze Document with Gemini AI" — or inspect the Evidence Vault tab (metadata & SHA-256 hash only, no original binary stored).',
  },
  {
    number: 5,
    view: 'wages',
    shortLabel: 'Wage Audit',
    title: 'Deterministic Wage Reconciliation',
    badge: 'Deterministic Engine + Live AI',
    instruction:
      'Review Sunrise Construction baseline math (or click "Recalculate & Audit"): ₹4,800 base + ₹600 OT = ₹5,400 expected, ₹3,000 received (55.56%), ₹1,000 promised (excluded), ₹2,400 shortfall, plus live EN/HI/MR AI explanations.',
  },
  {
    number: 6,
    view: 'assistant',
    shortLabel: 'Rights AI',
    title: 'Labour Rights RAG Assistant',
    badge: 'Live Gemini AI',
    instruction:
      'Click any suggested question or ask in English, Hindi, or Marathi to test live semantic retrieval (gemini-embedding-001) grounded in Indian labour law sources with clickable citations.',
  },
  {
    number: 7,
    view: 'grievance',
    shortLabel: 'Grievance PDF',
    title: 'Grievance Draft & Multilingual PDF',
    badge: 'Live Gemini AI',
    instruction:
      'Select Sunrise Construction, choose English, हिंदी, or मराठी, and click "Generate Grievance Draft" → "Save & Enable PDF Download" → "Download Draft PDF" (clearly marked Fictional Demo Draft; never auto-submitted).',
  },
];

export const DemoWalkthrough: React.FC<DemoWalkthroughProps> = ({ currentView, onNavigate }) => {
  const { isDemo, demoLoading, restartDemo, exitDemo } = useAuth();
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [guideExpanded, setGuideExpanded] = useState<boolean>(true);
  const [guideSkipped, setGuideSkipped] = useState<boolean>(false);

  // Sync step indicator gently when user manually navigates via sidebar
  useEffect(() => {
    if (!isDemo) return;
    const matchIdx = DEMO_STEPS.findIndex((s) => s.view === currentView);
    if (matchIdx !== -1 && matchIdx !== stepIndex) {
      setStepIndex(matchIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentView, isDemo]);

  if (!isDemo) return null;

  const currentStep = DEMO_STEPS[stepIndex];
  const isLastStep = stepIndex === DEMO_STEPS.length - 1;

  const goToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, idx));
    const targetStep = DEMO_STEPS[clamped];
    setStepIndex(clamped);

    // Step 2 automatically opens Manual Text mode in VoiceLoggingView
    if (targetStep.number === 2) {
      try {
        sessionStorage.setItem('shramshield_voice_tab', 'text');
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('shramshield:demo-voice-text'));
    }

    onNavigate(targetStep.view);
  };

  const handleRestart = async () => {
    await restartDemo();
    setStepIndex(0);
    setGuideSkipped(false);
    setGuideExpanded(true);
    onNavigate('dashboard');
  };

  const handleFinishOrExit = async () => {
    await exitDemo();
  };

  return (
    <div className="sticky top-0 z-30 bg-indigo-950 text-white border-b border-indigo-800/80 shadow-sm">
      {/* Compact Always-Accessible Top Strip */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-extrabold uppercase tracking-wider text-[10px] shrink-0">
            <Sparkles className="w-3 h-3" />
            Demo Session
          </span>
          <span className="text-indigo-100 truncate">
            <strong className="text-white">Ramesh Kumar</strong> • Sunrise Construction{' '}
            <span className="hidden md:inline text-indigo-300">(Fictional Isolated Sandbox)</span>
          </span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-indigo-900 text-indigo-200 text-[10px] font-semibold shrink-0">
            Step {currentStep.number}/7
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {/* Quick Prev/Next remain accessible even when step details are collapsed */}
          {(!guideExpanded || guideSkipped) && (
            <div className="inline-flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={() => goToStep(stepIndex - 1)}
                disabled={stepIndex === 0}
                aria-label="Previous demo step"
                className="p-1 rounded-md bg-indigo-900 hover:bg-indigo-800 disabled:opacity-40 text-white"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {isLastStep ? (
                <button
                  type="button"
                  onClick={handleFinishOrExit}
                  disabled={demoLoading}
                  className="px-2 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px]"
                >
                  Finish Demo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex + 1)}
                  aria-label="Next demo step"
                  className="p-1 rounded-md bg-white hover:bg-indigo-50 text-indigo-950"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {guideSkipped ? (
            <button
              type="button"
              onClick={() => {
                setGuideSkipped(false);
                setGuideExpanded(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-indigo-800 hover:bg-indigo-700 text-indigo-100 font-semibold transition-colors"
            >
              Show Guide
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setGuideExpanded((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-indigo-900 hover:bg-indigo-800 text-indigo-100 font-semibold flex items-center gap-1 transition-colors"
            >
              {guideExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{guideExpanded ? 'Hide Steps' : 'Show Steps'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRestart}
            disabled={demoLoading}
            className="px-2.5 py-1 rounded-lg bg-indigo-800 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold flex items-center gap-1 transition-colors"
            title="Restore original Ramesh Kumar baseline dataset"
          >
            {demoLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={handleFinishOrExit}
            disabled={demoLoading}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3 h-3" />
            <span>Exit Demo</span>
          </button>
        </div>
      </div>

      {/* Compact Wrapped 7-Step Bar (ZERO horizontal scrollbar!) */}
      {!guideSkipped && guideExpanded && (
        <div className="bg-indigo-900/80 border-t border-indigo-800/70">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 space-y-2">
            {/* Clean Wrapped Step Selector */}
            <div className="flex flex-wrap items-center gap-1.5" role="navigation" aria-label="Demo steps">
              {DEMO_STEPS.map((s, idx) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => goToStep(idx)}
                  aria-current={idx === stepIndex ? 'step' : undefined}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                    idx === stepIndex
                      ? 'bg-white text-indigo-950 shadow-xs'
                      : idx < stepIndex
                      ? 'bg-indigo-800/80 text-indigo-100 hover:bg-indigo-700'
                      : 'bg-indigo-950/60 text-indigo-200 hover:bg-indigo-800'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      idx === stepIndex
                        ? 'bg-indigo-600 text-white'
                        : idx < stepIndex
                        ? 'bg-emerald-500/30 text-emerald-200'
                        : 'bg-indigo-800 text-indigo-200'
                    }`}
                  >
                    {s.number}
                  </span>
                  <span>{s.shortLabel}</span>
                </button>
              ))}
            </div>

            {/* Active Step Guidance & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2 text-xs min-w-0">
                <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">
                      Step {currentStep.number}/7: {currentStep.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        currentStep.badge === 'Live Gemini AI'
                          ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/40'
                          : currentStep.badge === 'Deterministic Engine + Live AI'
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                          : 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                      }`}
                    >
                      {currentStep.badge}
                    </span>
                  </div>
                  <p className="text-indigo-100 leading-snug">{currentStep.instruction}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {currentView !== currentStep.view && (
                  <button
                    type="button"
                    onClick={() => goToStep(stepIndex)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
                  >
                    Open Step
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex - 1)}
                  disabled={stepIndex === 0}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-950/70 hover:bg-indigo-800 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                {isLastStep ? (
                  <button
                    type="button"
                    onClick={handleFinishOrExit}
                    disabled={demoLoading}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold flex items-center gap-1 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Finish Demo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => goToStep(stepIndex + 1)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-indigo-950 text-xs font-bold flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setGuideSkipped(true)}
                  className="p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-indigo-800"
                  title="Dismiss guide"
                  aria-label="Dismiss guide"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
