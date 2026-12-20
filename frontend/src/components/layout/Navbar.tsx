import React, { useState } from 'react';
import { Shield, Activity, Menu, X, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { startDemo, demoLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleTryDemo = async () => {
    setMobileOpen(false);
    try {
      await startDemo();
      onNavigate('dashboard');
    } catch {
      // Error surfaced via AuthContext / LandingView
    }
  };

  const go = (view: string) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const scrollToFeatures = () => {
    setMobileOpen(false);
    if (currentView !== 'landing') {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <button
            type="button"
            onClick={() => go('landing')}
            className="flex items-center gap-2.5 group shrink-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
                  ShramShield AI
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full whitespace-nowrap">
                  Gemini AI
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Navigation (switches at lg: 1024px so Tablet 768px never clips) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Public navigation">
            <button
              type="button"
              onClick={() => go('landing')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                currentView === 'landing'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={scrollToFeatures}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 whitespace-nowrap transition-colors"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => go('diagnostics')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                currentView === 'diagnostics'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Status</span>
            </button>

            <div className="h-5 w-px bg-slate-200 mx-1.5" />

            <button
              type="button"
              onClick={handleTryDemo}
              disabled={demoLoading}
              className="px-3.5 py-1.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 whitespace-nowrap transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {demoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Try Demo</span>
            </button>

            <button
              type="button"
              onClick={() => go('login')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                currentView === 'login'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50/50'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => go('register')}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </nav>

          {/* Mobile & Tablet Hamburger Controls (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('login')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 whitespace-nowrap"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1.5 shadow-lg animate-ss-fade-in">
          <button
            type="button"
            onClick={() => go('landing')}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              currentView === 'landing' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={scrollToFeatures}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => go('diagnostics')}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
              currentView === 'diagnostics' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>System Status</span>
          </button>
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={demoLoading}
              className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {demoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Try Interactive Demo</span>
            </button>
            <button
              type="button"
              onClick={() => go('register')}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>Create Free Worker Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
