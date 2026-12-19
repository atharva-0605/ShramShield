import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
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

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  // Parse view from URL hash or default based on auth state
  const getViewFromHash = (): string => {
    const hash = window.location.hash.replace('#/', '').replace('#', '');
    if (['landing', 'login', 'register', 'forgot-password', 'profile', 'dashboard', 'diagnostics', 'voice-log', 'records', 'evidence', 'wages', 'assistant', 'grievance'].includes(hash)) {
      return hash;
    }
    return user ? 'dashboard' : 'landing';
  };

  const [currentView, setCurrentView] = useState<string>(getViewFromHash);

  // Sync state with browser URL hash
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
      if (!user && (currentView === 'dashboard' || currentView === 'profile' || currentView === 'voice-log' || currentView === 'records' || currentView === 'evidence' || currentView === 'wages' || currentView === 'assistant' || currentView === 'grievance')) {
        navigateTo('login');
      } else if (user && (currentView === 'login' || currentView === 'register' || currentView === 'landing')) {
        navigateTo('dashboard');
      }
    }
  }, [user, loading, currentView]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md animate-pulse">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">ShramShield AI</h1>
            <p className="text-xs text-slate-500">Restoring secure worker session...</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
          <span>Verifying Firebase authentication credentials...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between">
      <div>
        <Navbar currentView={currentView} onNavigate={navigateTo} />

        <main className="transition-opacity duration-200">
          {currentView === 'landing' && <LandingView onNavigate={navigateTo} />}
          {currentView === 'login' && <LoginView onNavigate={navigateTo} />}
          {currentView === 'register' && <RegisterView onNavigate={navigateTo} />}
          {currentView === 'forgot-password' && <ForgotPasswordView onNavigate={navigateTo} />}
          {currentView === 'profile' && <ProfileView onNavigate={navigateTo} />}
          {currentView === 'dashboard' && <DashboardView onNavigate={navigateTo} />}
          {currentView === 'voice-log' && <VoiceLoggingView />}
          {currentView === 'records' && <RecordsView onNavigate={navigateTo} />}
          {currentView === 'evidence' && <EvidenceView onNavigate={navigateTo} />}
          {currentView === 'wages' && <WageProtectionView onNavigate={navigateTo} />}
          {currentView === 'assistant' && <AssistantView onNavigate={navigateTo} />}
          {currentView === 'grievance' && <GrievanceView onNavigate={navigateTo} />}
          {currentView === 'diagnostics' && <DiagnosticsView onNavigate={navigateTo} />}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-slate-700">ShramShield AI</span>
            <span>•</span>
            <span>Google Gemini 4 Sprints</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Stage 8: Professional Website & Complete Frontend Integration</span>
            <span>•</span>
            <span>Google Gemini 4 Sprints Final MVP</span>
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
