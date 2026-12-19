import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, User as UserIcon, LogOut, CheckCircle2, Globe, Activity, Mic, Layers, FileText, ShieldAlert, Scale, FileSignature, Home } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { user, profile, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      onNavigate('login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const languageLabels: Record<string, string> = {
    en: 'English',
    hi: 'हिंदी (Hindi)',
    mr: 'मराठी (Marathi)',
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-500 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900 tracking-tight">ShramShield AI</span>
                <span className="px-2 py-0.5 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                  Gemini 4
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">AI Wage Protection for Informal & Migrant Workers</p>
            </div>
          </div>

          {/* Navigation Links & Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <>
                <nav className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      currentView === 'dashboard'
                        ? 'bg-amber-50 text-amber-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Dashboard
                  </button>

                  <button
                    onClick={() => onNavigate('voice-log')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'voice-log'
                        ? 'bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Mic className="w-4 h-4 text-emerald-600" />
                    <span>Voice Log</span>
                  </button>

                  <button
                    onClick={() => onNavigate('records')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'records'
                        ? 'bg-amber-50 text-amber-900 font-semibold border border-amber-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-amber-700" />
                    <span>Records</span>
                  </button>

                  <button
                    onClick={() => onNavigate('evidence')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'evidence'
                        ? 'bg-blue-50 text-blue-900 font-semibold border border-blue-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Evidence</span>
                  </button>

                  <button
                    onClick={() => onNavigate('wages')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'wages'
                        ? 'bg-rose-50 text-rose-900 font-semibold border border-rose-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>Wage Protection</span>
                  </button>

                  <button
                    onClick={() => onNavigate('assistant')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'assistant'
                        ? 'bg-amber-50 text-amber-900 font-semibold border border-amber-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Scale className="w-4 h-4 text-amber-700" />
                    <span>AI Assistant</span>
                  </button>

                  <button
                    onClick={() => onNavigate('grievance')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'grievance'
                        ? 'bg-purple-50 text-purple-900 font-semibold border border-purple-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileSignature className="w-4 h-4 text-purple-700" />
                    <span>Grievance</span>
                  </button>

                  <button
                    onClick={() => onNavigate('profile')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'profile'
                        ? 'bg-amber-50 text-amber-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Profile</span>
                  </button>

                  <button
                    onClick={() => onNavigate('diagnostics')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      currentView === 'diagnostics'
                        ? 'bg-amber-50 text-amber-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    <span className="hidden sm:inline">System Status</span>
                  </button>
                </nav>

                {/* Worker badge & Preferred Language */}
                <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
                  {profile && (
                    <div className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-700">
                      <Globe className="w-3.5 h-3.5 text-slate-500" />
                      <span>{languageLabels[profile.preferredLanguage] || profile.preferredLanguage}</span>
                    </div>
                  )}
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">
                      {profile?.fullName || user.email?.split('@')[0] || 'Worker'}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Session</span>
                    </div>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  title="Sign out of ShramShield"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1.5 text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  onClick={() => onNavigate('landing')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    currentView === 'landing'
                      ? 'bg-amber-50 text-amber-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </button>

                <button
                  onClick={() => onNavigate('diagnostics')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    currentView === 'diagnostics'
                      ? 'bg-amber-50 text-amber-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span className="hidden sm:inline">System Status</span>
                  <span className="sm:hidden">Status</span>
                </button>

                <button
                  onClick={() => onNavigate('login')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'login'
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>

                <button
                  onClick={() => onNavigate('register')}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
