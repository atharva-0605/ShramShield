/**
 * ShramShield AI - First-Time User Onboarding & Replayable Help Guide
 * Supports English, Hindi (हिंदी), and Marathi (मराठी)
 */

import React, { useState } from 'react';
import {
  User,
  Briefcase,
  Calendar,
  IndianRupee,
  FileImage,
  ShieldAlert,
  Scale,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

interface OnboardingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
  defaultLanguage?: 'en' | 'hi' | 'mr';
}

interface GuideStep {
  id: number;
  view: string;
  icon: React.FC<{ className?: string }>;
  en: { title: string; summary: string; tip: string; action: string };
  hi: { title: string; summary: string; tip: string; action: string };
  mr: { title: string; summary: string; tip: string; action: string };
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: 1,
    view: 'profile',
    icon: User,
    en: {
      title: 'Complete Your Worker Profile',
      summary: 'Add your name, occupation, district, state, and preferred language so your records and drafts stay accurate.',
      tip: 'Example: Ramesh Kumar • Construction Worker • Mumbai, Maharashtra',
      action: 'Open Worker Profile',
    },
    hi: {
      title: 'अपनी वर्कर प्रोफ़ाइल पूरी करें',
      summary: 'अपना नाम, काम (पेशा), जिला, राज्य और पसंदीदा भाषा जोड़ें ताकि आपके रिकॉर्ड और ड्राफ्ट सही रहें।',
      tip: 'उदाहरण: रमेश कुमार • निर्माण मजदूर • मुंबई, महाराष्ट्र',
      action: 'प्रोफ़ाइल खोलें',
    },
    mr: {
      title: 'तुमची कामगार प्रोफाइल पूर्ण करा',
      summary: 'तुमचे नाव, व्यवसाय, जिल्हा, राज्य आणि भाषा भरा ज्यामुळे तुमच्या नोंदी अचूक राहतील.',
      tip: 'उदाहरण: रमेश कुमार • बांधकाम मजूर • मुंबई, महाराष्ट्र',
      action: 'प्रोफाइल उघडा',
    },
  },
  {
    id: 2,
    view: 'voice-log',
    icon: Briefcase,
    en: {
      title: 'Create an Employment Agreement',
      summary: 'Speak or type your employer name, agreed daily/hourly/monthly wage, regular hours, and overtime rate. Always review before saving.',
      tip: 'Example: "Sunrise Construction, ₹800 per day for 8 hours, ₹150 per hour overtime."',
      action: 'Go to Voice & Text Logging',
    },
    hi: {
      title: 'रोज़गार समझौता दर्ज करें',
      summary: 'अपने ठेकेदार या नियोक्ता का नाम, तय मजदूरी, सामान्य घंटे और ओवरटाइम दर बोलकर या लिखकर दर्ज करें। सहेजने से पहले जांचें।',
      tip: 'उदाहरण: "सनराइज कंस्ट्रक्शन, 8 घंटे के 800 रुपये रोज़ और 150 रुपये प्रति घंटा ओवरटाइम।"',
      action: 'वॉइस व टेक्स्ट लॉगिंग खोलें',
    },
    mr: {
      title: 'कामाचा करार नोंदवा',
      summary: 'तुमच्या मालक किंवा ठेकेदाराचे नाव, ठरलेला पगार, नियमित तास आणि ओव्हरटाइम दर बोलून किंवा लिहून नोंदवा. जतन करण्यापूर्वी तपासा.',
      tip: 'उदाहरण: "सनराईज कन्स्ट्रक्शन, 8 तासांचे ₹800 रोजंदारी आणि ₹150 ताशी ओव्हरटाइम."',
      action: 'व्हॉइस आणि टेक्स्ट लॉगिंग उघडा',
    },
  },
  {
    id: 3,
    view: 'voice-log',
    icon: Calendar,
    en: {
      title: 'Record Daily Attendance & Overtime',
      summary: 'Log each day you work — including regular hours and extra overtime hours — and link it to your saved employer agreement.',
      tip: 'Tip: Overtime-only shifts (0 regular hours + overtime hours) are also supported.',
      action: 'Log Today’s Attendance',
    },
    hi: {
      title: 'दैनिक हाज़िरी और ओवरटाइम दर्ज करें',
      summary: 'हर दिन के सामान्य घंटे और ओवरटाइम घंटे दर्ज करें और उन्हें अपने सहेजे गए नियोक्ता समझौते से जोड़ें।',
      tip: 'सुझाव: केवल ओवरटाइम वाले दिन (0 सामान्य घंटे + ओवरटाइम) भी दर्ज किए जा सकते हैं।',
      action: 'हाज़िरी दर्ज करें',
    },
    mr: {
      title: 'दैनिक हजेरी आणि ओव्हरटाइम नोंदवा',
      summary: 'दररोजचे नियमित तास आणि जादा ओव्हरटाइम तास नोंदवा आणि ते तुमच्या जतन केलेल्या कराराशी जोडा.',
      tip: 'टीप: फक्त ओव्हरटाइम असलेले दिवस (0 नियमित तास + ओव्हरटाइम) देखील नोंदवता येतात.',
      action: 'हजेरी नोंदवा',
    },
  },
  {
    id: 4,
    view: 'voice-log',
    icon: IndianRupee,
    en: {
      title: 'Record Received & Promised Payments',
      summary: 'Log money actually received (cash, UPI, bank) separately from promised or pending amounts. Promised wages are never counted as received.',
      tip: 'Example: "Received ₹3,000 via UPI; contractor promised ₹1,000 next week."',
      action: 'Log a Payment',
    },
    hi: {
      title: 'प्राप्त और वादा किए गए भुगतान लिखें',
      summary: 'वास्तव में मिले पैसे (नकद, यूपीआई, बैंक) और वादा किए गए बकाया पैसे अलग-अलग दर्ज करें। वादा की गई राशि को मिला हुआ नहीं माना जाता।',
      tip: 'उदाहरण: "यूपीआई से 3,000 रुपये मिले; ठेकेदार ने अगले हफ्ते 1,000 रुपये देने का वादा किया।"',
      action: 'भुगतान दर्ज करें',
    },
    mr: {
      title: 'मिळालेले आणि आश्वासित पैसे नोंदवा',
      summary: 'प्रत्यक्षात मिळालेले पैसे (रोख, यूपीआय, बँक) आणि फक्त आश्वासन दिलेले पैसे वेगळे नोंदवा. आश्वासित रक्कम मिळालेली मानली जात नाही.',
      tip: 'उदाहरण: "यूपीआयने ₹3,000 मिळाले; ठेकेदाराने पुढच्या आठवड्यात ₹1,000 देण्याचे आश्वासन दिले."',
      action: 'पेमेंट नोंदवा',
    },
  },
  {
    id: 5,
    view: 'evidence',
    icon: FileImage,
    en: {
      title: 'Upload Supporting Evidence',
      summary: 'Analyze wage slips, WhatsApp screenshots, attendance sheets, or receipts. Original files are NOT stored — keep your original copies safe.',
      tip: 'We store only worker-confirmed metadata and a SHA-256 file integrity ID.',
      action: 'Open Evidence Vault',
    },
    hi: {
      title: 'सहायक प्रमाण (सबूत) जोड़ें',
      summary: 'वेतन पर्ची, व्हाट्सएप स्क्रीनशॉट, हाज़िरी शीट या रसीद का विश्लेषण करें। मूल फ़ाइलें सर्वर पर नहीं रखी जातीं — अपनी मूल कॉपी सुरक्षित रखें।',
      tip: 'केवल आपके द्वारा पुष्ट विवरण और SHA-256 फ़ाइल पहचान आईडी सहेजी जाती है।',
      action: 'एविडेंस वॉल्ट खोलें',
    },
    mr: {
      title: 'पूरक पुरावे जोडा',
      summary: 'पगार पावती, व्हॉट्सअॅप स्क्रीनशॉट, हजेरी पत्रक किंवा पावती तपासा. मूळ फाइल सर्व्हरवर साठवली जात नाही — तुमची मूळ प्रत सुरक्षित ठेवा.',
      tip: 'फक्त तुम्ही पुष्टी केलेला तपशील आणि SHA-256 फाइल ओळख आयडी जतन केला जातो.',
      action: 'एव्हिडन्स व्हॉल्ट उघडा',
    },
  },
  {
    id: 6,
    view: 'wages',
    icon: ShieldAlert,
    en: {
      title: 'Check Wage Discrepancies',
      summary: 'See exact deterministic calculations of expected regular wages, overtime, received wages, and any potential shortfall.',
      tip: 'All calculations use exact integer paise math — AI only explains results in your language.',
      action: 'Open Wage Protection',
    },
    hi: {
      title: 'वेतन अंतर (कमी) की जांच करें',
      summary: 'अपेक्षित सामान्य वेतन, ओवरटाइम, प्राप्त भुगतान और संभावित बकाया अंतर की सटीक गणना देखें।',
      tip: 'सभी गणनाएं सटीक गणित से होती हैं — एआई केवल आपकी भाषा में समझाता है।',
      action: 'वेतन सुरक्षा खोलें',
    },
    mr: {
      title: 'पगारातील तफावत तपासा',
      summary: 'अपेक्षित नियमित पगार, ओव्हरटाइम, मिळालेले पैसे आणि संभाव्य थकबाकीची अचूक गणना पहा.',
      tip: 'सर्व गणित अचूक नियमांनी केले जाते — एआय फक्त तुमच्या भाषेत समजावून सांगते.',
      action: 'वेतन संरक्षण उघडा',
    },
  },
  {
    id: 7,
    view: 'grievance',
    icon: Scale,
    en: {
      title: 'Understand Labour Rights & Draft Grievances',
      summary: 'Ask the AI Labour Rights Assistant with official government citations, or prepare a worker-reviewed PDF grievance draft.',
      tip: 'Drafts are never submitted automatically — you stay in full control.',
      action: 'Open Grievance Assistance',
    },
    hi: {
      title: 'श्रम अधिकार जानें और शिकायत ड्राफ्ट बनाएं',
      summary: 'सरकारी स्रोतों के साथ एआई श्रम अधिकार सहायक से सवाल पूछें या समीक्षा के बाद पीडीएफ शिकायत ड्राफ्ट तैयार करें।',
      tip: 'कोई भी शिकायत अपने आप नहीं भेजी जाती — पूरा नियंत्रण आपके पास रहता है।',
      action: 'शिकायत सहायता खोलें',
    },
    mr: {
      title: 'कामगार हक्क समजून घ्या आणि तक्रार मसुदा तयार करा',
      summary: 'शासकीय संदर्भांसह एआय कामगार हक्क सहाय्यकाला प्रश्न विचारा किंवा तपासलेला पीडीएफ तक्रार मसुदा तयार करा.',
      tip: 'कोणतीही तक्रार आपोआप पाठवली जात नाही — पूर्ण नियंत्रण तुमच्याकडेच असते.',
      action: 'तक्रार सहाय्य उघडा',
    },
  },
];

const UI_STRINGS = {
  en: {
    heading: 'How to Use ShramShield AI',
    subheading: '7 simple steps to protect your wages and keep clear records',
    stepLabel: 'Step',
    of: 'of',
    prev: 'Back',
    next: 'Next',
    skip: 'Skip Guide',
    finish: 'Get Started',
  },
  hi: {
    heading: 'ShramShield AI का उपयोग कैसे करें',
    subheading: 'अपनी मजदूरी की सुरक्षा और स्पष्ट रिकॉर्ड रखने के 7 आसान चरण',
    stepLabel: 'चरण',
    of: 'में से',
    prev: 'पीछे',
    next: 'आगे',
    skip: 'छोड़ें',
    finish: 'शुरू करें',
  },
  mr: {
    heading: 'ShramShield AI कसे वापरावे',
    subheading: 'तुमच्या पगाराच्या संरक्षणासाठी आणि स्पष्ट नोंदींसाठी 7 सोप्या पायऱ्या',
    stepLabel: 'पायरी',
    of: 'पैकी',
    prev: 'मागे',
    next: 'पुढे',
    skip: 'वगळा',
    finish: 'सुरू करा',
  },
};

export const OnboardingGuideModal: React.FC<OnboardingGuideModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  defaultLanguage = 'en',
}) => {
  const [lang, setLang] = useState<'en' | 'hi' | 'mr'>(defaultLanguage);
  const [stepIdx, setStepIdx] = useState<number>(0);

  if (!isOpen) return null;

  const currentStep = GUIDE_STEPS[stepIdx];
  const copy = currentStep[lang];
  const t = UI_STRINGS[lang];
  const Icon = currentStep.icon;

  const handleOpenStep = () => {
    onClose();
    onNavigate(currentStep.view);
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-guide-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-ss-fade-in">
        {/* Top Bar */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 id="onboarding-guide-title" className="text-base sm:text-lg font-extrabold tracking-tight">
                {t.heading}
              </h2>
              <p className="text-xs text-blue-100 mt-0.5">{t.subheading}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            aria-label="Close guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Toggle & Step Progress */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            {([
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिंदी' },
              { id: 'mr', label: 'मराठी' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLang(item.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                  lang === item.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {t.stepLabel} {stepIdx + 1} {t.of} {GUIDE_STEPS.length}
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Interactive Step Dots */}
          <div className="flex items-center gap-1.5">
            {GUIDE_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                aria-label={`Go to step ${idx + 1}`}
                className={`h-2 flex-1 rounded-full transition-all ${
                  idx === stepIdx
                    ? 'bg-indigo-600'
                    : idx < stepIdx
                    ? 'bg-indigo-300'
                    : 'bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  {t.stepLabel} {currentStep.id}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{copy.title}</h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{copy.summary}</p>

            <div className="p-3 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-600 leading-relaxed">
              {copy.tip}
            </div>

            <button
              type="button"
              onClick={handleOpenStep}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <span>{copy.action}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mini Checklist Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
            {GUIDE_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 transition-colors ${
                  idx === stepIdx
                    ? 'bg-indigo-50 text-indigo-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    idx === stepIdx
                      ? 'bg-indigo-600 text-white'
                      : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {idx < stepIdx ? '✓' : s.id}
                </span>
                <span className="truncate">{s[lang].title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            {t.skip}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t.prev}</span>
            </button>

            {stepIdx < GUIDE_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(GUIDE_STEPS.length - 1, i + 1))}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-sm"
              >
                <span>{t.next}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.finish}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
