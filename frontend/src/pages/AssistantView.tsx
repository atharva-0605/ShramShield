import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { assistantService } from '../services/assistant.service';
import { recordsService } from '../services/records.service';
import type { EmploymentRecord } from '../types/records.types';
import type { ChatMessageItem, ChatCitation } from '../types/assistant.types';
import {
  Scale,
  Send,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Briefcase,
  BookOpen,
} from 'lucide-react';

interface AssistantViewProps {
  onNavigate?: (view: string) => void;
}

const SUGGESTED_QUESTIONS = {
  en: [
    {
      label: 'Overtime Rate',
      query: 'What is the legal rate for overtime work under Indian law?',
    },
    {
      label: 'Wage Deductions',
      query: 'Can my contractor deduct wages for alleged mistakes or tool damage?',
    },
    {
      label: 'Delayed Wages',
      query: 'My employer has not paid my wages for over 15 days. What legal steps can I take?',
    },
    {
      label: 'Migrant Workers',
      query: 'What protections and journey allowances exist for inter-state migrant workers?',
    },
    {
      label: 'Free Legal Aid',
      query: 'How can an informal worker get free legal representation through DLSA or NALSA?',
    },
  ],
  hi: [
    {
      label: 'ओवरटाइम दर',
      query: 'भारतीय कानून के तहत ओवरटाइम काम के लिए कानूनी दर क्या है?',
    },
    {
      label: 'वेतन कटौती',
      query: 'क्या ठेकेदार कथित नुकसान या गलती के लिए मेरे वेतन से कटौती कर सकता है?',
    },
    {
      label: 'वेतन में देरी',
      query: 'ठेकेदार ने 15 दिनों से वेतन नहीं दिया है। कानूनी उपाय क्या हैं?',
    },
    {
      label: 'प्रवासी मजदूर',
      query: 'दूसरे राज्य में काम करने वाले प्रवासी मजदूरों के क्या अधिकार और भत्ते हैं?',
    },
    {
      label: 'मुफ्त कानूनी सहायता',
      query: 'DLSA या NALSA के माध्यम से मुफ्त वकील और कानूनी सहायता कैसे प्राप्त करें?',
    },
  ],
  mr: [
    {
      label: 'ओव्हरटाईम दर',
      query: 'भारतीय कायद्यानुसार ओव्हरटाईम कामासाठी दुप्पट वेतनाचा काय नियम आहे?',
    },
    {
      label: 'पगार कपात',
      query: 'नुकसानीच्या नावाखाली मालक किंवा कंत्राटदार पगारातून परस्पर कपात करू शकतो का?',
    },
    {
      label: 'थकबाकी पगार',
      query: 'माझा पगार वेळेवर दिला गेला नाही तर मी कुठे आणि कशी तक्रार करू शकतो?',
    },
    {
      label: 'स्थलांतरित कामगार',
      query: 'परराज्यात काम करणाऱ्या स्थलांतरित कामगारांना कोणते कायदेशीर संरक्षण आहे?',
    },
    {
      label: 'मोफत कायदेशीर मदत',
      query: 'DLSA मार्फत असंघटित कामगारांना मोफत वकील कसा मिळतो?',
    },
  ],
};

export const AssistantView: React.FC<AssistantViewProps> = () => {
  const { profile, idToken, demoRefreshNonce } = useAuth();

  // State
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [conversationId, setConversationId] = useState<string>(`conv-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Employment context inclusion
  const [includeContext, setIncludeContext] = useState<boolean>(false);
  const [employments, setEmployments] = useState<EmploymentRecord[]>([]);
  const [selectedEmploymentId, setSelectedEmploymentId] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set default language from profile
  useEffect(() => {
    if (profile?.preferredLanguage && ['en', 'hi', 'mr'].includes(profile.preferredLanguage)) {
      setLanguage(profile.preferredLanguage as 'en' | 'hi' | 'mr');
    }
  }, [profile]);

  // Load employments for optional context injection
  useEffect(() => {
    if (!idToken) return;
    recordsService
      .getEmployments(50, idToken)
      .then((res) => {
        if (res.items && res.items.length > 0) {
          setEmployments(res.items);
          setSelectedEmploymentId(res.items[0].id);
        }
      })
      .catch(() => {
        // Non-blocking
      });
  }, [idToken, demoRefreshNonce]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || sending) return;

    setError(null);
    setInputText('');

    const userMessage: ChatMessageItem = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setSending(true);

    try {
      const response = await assistantService.sendMessage({
        message: text,
        language,
        conversationId,
        includeEmploymentContext: includeContext,
        employmentId: includeContext ? selectedEmploymentId : undefined,
      });

      const assistantMessage: ChatMessageItem = {
        role: 'assistant',
        content: response.reply,
        citations: response.citations,
        sourcesUsed: response.sourcesUsed,
        retrievalMode: response.retrievalMode,
        embeddingModel: response.embeddingModel,
        retrievalNotice: response.retrievalNotice,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (response.conversationId) {
        setConversationId(response.conversationId);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to retrieve legal guidance.';
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const handleResetConversation = () => {
    setConversationId(`conv-${Date.now()}`);
    setMessages([]);
    setError(null);
    setInputText('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
      {/* Top Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 border border-indigo-200 shrink-0">
              <Scale className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Labour Rights AI Assistant
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official Citations
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                Legal awareness Q&amp;A grounded in official Indian labour law sources (Code on Wages 2019, OSH Code 2020, and Legal Services Authorities Act 1987).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-medium">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  language === 'en'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  language === 'hi'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  language === 'mr'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                मराठी
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetConversation}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              title="Start New Chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Optional Employment Context Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="includeContextCheck"
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
            />
            <label htmlFor="includeContextCheck" className="text-xs font-medium text-slate-700 cursor-pointer flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-500" />
              Include my active employment & wage record as context
            </label>
          </div>

          {includeContext && employments.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Select Employer:</span>
              <select
                value={selectedEmploymentId}
                onChange={(e) => setSelectedEmploymentId(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {employments.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.employerName} ({emp.occupation})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area — natural page flow without nested double-scrolling */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
        {/* Message Stream */}
        <div className="p-4 sm:p-6 space-y-5 bg-slate-50/50 min-h-[300px]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4 border border-blue-100 shadow-sm">
                <BookOpen className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">
                {language === 'hi'
                  ? 'श्रम अधिकार एवं कानूनी सहायता सहायक'
                  : language === 'mr'
                  ? 'कामगार हक्क आणि कायदेशीर सल्ला सहाय्यक'
                  : 'Ask about your legal rights under Indian labour law'}
              </h2>
              <p className="text-xs text-slate-500 mt-1 mb-6">
                {language === 'hi'
                  ? 'न्यूनतम वेतन, ओवरटाइम, अनुचित कटौती या कानूनी सहायता के बारे में पूछें। नीचे दिए गए सुझावों पर क्लिक करें:'
                  : language === 'mr'
                  ? 'किमान वेतन, ओव्हरटाईम, कपात किंवा मोफत कायदेशीर मदतीबद्दल विचारा. खालील प्रश्नांवर क्लिक करा:'
                  : 'Inquire about minimum wages, overtime compensation, unauthorized wage deductions, or free legal aid.'}
              </p>

              {/* Quick Questions Chips */}
              <div className="w-full flex flex-wrap gap-2 justify-center">
                {SUGGESTED_QUESTIONS[language].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(item.query)}
                    className="text-left text-xs bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-800 px-3.5 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{item.query}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3.5 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-1">
                    <Scale className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-5 py-4 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-xs shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-tl-xs'
                  }`}
                >
                  {/* Message Body */}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {msg.content}
                  </div>

                  {/* Citations block for assistant responses */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> Official Statutory Sources
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.citations.map((cite: ChatCitation, cIdx: number) => (
                          <a
                            key={cIdx}
                            href={cite.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors text-xs group"
                          >
                            <div className="truncate pr-2">
                              <span className="font-semibold text-slate-800 block truncate group-hover:text-blue-700">
                                {cite.section ? `${cite.section} - ` : ''}{cite.actName}
                              </span>
                              <span className="text-[10px] text-slate-500 block truncate">
                                {cite.title}
                              </span>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Retrieval Mode Badge & Timestamp */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    {msg.role === 'assistant' && msg.retrievalMode ? (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          msg.retrievalMode === 'hybrid_semantic'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {msg.retrievalMode === 'hybrid_semantic'
                          ? `Semantic Retrieval (${msg.embeddingModel || 'gemini-embedding-001'})`
                          : 'Keyword Fallback (Semantic embeddings unavailable)'}
                      </span>
                    ) : (
                      <span />
                    )}
                    <div
                      className={`text-[10px] ${
                        msg.role === 'user' ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'W'}
                  </div>
                )}
              </div>
            ))
          )}

          {/* Loading indicator */}
          {sending && (
            <div className="flex gap-3.5 justify-start">
              <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-5 py-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Consulting official Indian statutes and generating grounded response...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="px-6 py-2.5 bg-rose-50 border-t border-rose-100 flex items-center justify-between text-xs text-rose-700">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-rose-500 hover:text-rose-800 font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Sticky Bottom Input Area */}
        <div className="sticky bottom-0 z-10 p-3 sm:p-4 bg-white/95 backdrop-blur-xs border-t border-slate-200 rounded-b-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 min-w-0"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'अपना कानूनी या वेतन अधिकार से संबंधित प्रश्न पूछें...'
                  : language === 'mr'
                  ? 'आपला कामगार हक्कांसंबंधी प्रश्न येथे विचारा...'
                  : 'Ask about legal rights, overtime, deductions or DLSA legal aid...'
              }
              disabled={sending}
              className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:bg-white text-slate-900 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              aria-label="Send message"
              className="shrink-0 px-3.5 sm:px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 transition-all disabled:cursor-not-allowed shadow-xs"
            >
              <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
              <Send className="w-4 h-4 shrink-0" />
            </button>
          </form>
        </div>
      </div>

      {/* Statutory Legal Disclaimer */}
      <div className="mt-4 bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
        <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-950">Statutory Legal Awareness Disclaimer</p>
          <p className="text-amber-800 leading-relaxed">
            ShramShield AI delivers general legal awareness grounded in official Indian statutes (Code on Wages 2019 &amp; OSH Code 2020, commenced Nov 21, 2025, and Legal Services Authorities Act 1987). This tool does not constitute formal legal advice or substitute for an advocate. Legal aid through the District Legal Services Authority (<strong>DLSA Helpline 15100</strong>) depends on Section 12 eligibility categories and a prima facie case under Section 13. Central Sphere disputes may use <strong>SAMADHAN</strong>, while State Sphere disputes are generally filed with the respective State Labour Office.
          </p>
        </div>
      </div>
    </div>
  );
};
