import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { AppShell } from './components/layout/AppShell';
import { LoginView } from './pages/LoginView';
import { RegisterView } from './pages/RegisterView';
import { ForgotPasswordView } from './pages/ForgotPasswordView';
import { ProfileView } from './pages/ProfileView';
import { DashboardView } from './pages/DashboardView';
import { DiagnosticsView } from './pages/DiagnosticsView';
import { VoiceLoggingView } from './pages/VoiceLoggingView';
import { RecordsView } from './pages/RecordsView';
import { EvidenceView } from './pages/EvidenceView';
import { WageProtectionView } from './pages/WageProtectionView';
import { AssistantView } from './pages/AssistantView';
import { GrievanceView } from './pages/GrievanceView';
import { LandingView } from './pages/LandingView';
import { Shield, Loader2 } from 'lucide-react';

const ALL_VIEWS = [
  'landing',
  'login',
  'register',
  'forgot-password',
  'profile',
  'dashboard',
  'diagnostics',
  'voice-log',
  'records',
  'evidence',
  'wages',
  'assistant',
  'grievance',
];

const PROTECTED_VIEWS = [
  'dashboard',
  'profile',
  'voice-log',
  'records',
  'evidence',
  'wages',
  'assistant',
  'grievance',
];

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  const getViewFromHash = (): string => {
    const hash = window.location.hash.replace('#/', '').replace('#', '');
    if (ALL_VIEWS.includes(hash)) {
      return hash;
    }
    return user ? 'dashboard' : 'landing';
  };

  const [currentView, setCurrentView] = useState<string>(getViewFromHash);

  const navigateTo = (view: string) => {
    window.location.hash = `#/${view}`;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentView(getViewFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [user]);

  // Auth routing enforcement
  useEffect(() => {
    if (!loading) {
      if (!user && PROTECTED_VIEWS.includes(currentView)) {
        const exitingDemo = sessionStorage.getItem('shramshield_exiting_demo') === '1';
        if (exitingDemo) {
          sessionStorage.removeItem('shramshield_exiting_demo');
          navigateTo('landing');
        } else {
          navigateTo('login');
        }
      } else if (user && (currentView === 'login' || currentView === 'register' || currentView === 'landing')) {
        navigateTo('dashboard');
      }
    }
  }, [user, loading, currentView]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] bg-grid-subtle flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-lg px-8 py-7 flex flex-col items-center gap-4 max-w-sm w-full animate-ss-fade-in">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md animate-ss-pulse-soft">
            <Shield className="w-6 h-6" />
          </div>
          <div className="text-center">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">ShramShield AI</h1>
            <p className="text-xs text-slate-500 mt-0.5">Restoring your secure worker session...</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-indigo-600 font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying credentials</span>
          </div>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentView) {
      case 'landing':
        return <LandingView onNavigate={navigateTo} />;
      case 'login':
        return <LoginView onNavigate={navigateTo} />;
      case 'register':
        return <RegisterView onNavigate={navigateTo} />;
      case 'forgot-password':
        return <ForgotPasswordView onNavigate={navigateTo} />;
      case 'profile':
        return <ProfileView onNavigate={navigateTo} />;
      case 'dashboard':
        return <DashboardView onNavigate={navigateTo} />;
      case 'voice-log':
        return <VoiceLoggingView onNavigate={navigateTo} />;
      case 'records':
        return <RecordsView onNavigate={navigateTo} />;
      case 'evidence':
        return <EvidenceView onNavigate={navigateTo} />;
      case 'wages':
        return <WageProtectionView onNavigate={navigateTo} />;
      case 'assistant':
        return <AssistantView onNavigate={navigateTo} />;
      case 'grievance':
        return <GrievanceView onNavigate={navigateTo} />;
      case 'diagnostics':
        return <DiagnosticsView onNavigate={navigateTo} />;
      default:
        return user ? <DashboardView onNavigate={navigateTo} /> : <LandingView onNavigate={navigateTo} />;
    }
  };

  // Authenticated app uses professional responsive sidebar + compact top header
  if (user) {
    return (
      <AppShell currentView={currentView} onNavigate={navigateTo}>
        {renderPage()}
      </AppShell>
    );
  }

  // Public & auth pages use clean sticky top navbar + footer
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col overflow-x-clip">
      <Navbar currentView={currentView} onNavigate={navigateTo} />

      <main className="flex-1 animate-ss-fade-in">
        {renderPage()}
      </main>

      <footer className="bg-white border-t border-slate-200/80 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-slate-800">ShramShield AI</span>
              <span className="mx-2 text-slate-300">•</span>
              <span>Powered by Google Gemini</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-slate-500">
            <button
              type="button"
              onClick={() => navigateTo('landing')}
              className="hover:text-indigo-700 transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateTo('diagnostics')}
              className="hover:text-indigo-700 transition-colors"
            >
              System Status
            </button>
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="hover:text-indigo-700 transition-colors"
            >
              Sign In
            </button>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span>English • हिंदी • मराठी</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
