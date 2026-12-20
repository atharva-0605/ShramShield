import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  LayoutDashboard,
  Mic,
  Layers,
  FileText,
  ShieldAlert,
  Scale,
  FileSignature,
  User as UserIcon,
  Activity,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { OnboardingGuideModal } from '../onboarding/OnboardingGuideModal';
import { DemoWalkthrough } from '../demo/DemoWalkthrough';

interface AppShellProps {
  currentView: string;
  onNavigate: (view: string) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  group: 'main' | 'tools' | 'account';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'voice-log', label: 'Voice Logging', shortLabel: 'Voice Log', icon: Mic, group: 'main' },
  { id: 'records', label: 'Employment Records', shortLabel: 'Records', icon: Layers, group: 'main' },
  { id: 'evidence', label: 'Evidence Vault', shortLabel: 'Evidence', icon: FileText, group: 'tools' },
  { id: 'wages', label: 'Wage Protection', shortLabel: 'Wages', icon: ShieldAlert, group: 'tools' },
  { id: 'assistant', label: 'Labour Rights Assistant', shortLabel: 'AI Assistant', icon: Scale, group: 'tools' },
  { id: 'grievance', label: 'Grievance Assistance', shortLabel: 'Grievance', icon: FileSignature, group: 'tools' },
  { id: 'profile', label: 'Worker Profile', shortLabel: 'Profile', icon: UserIcon, group: 'account' },
  { id: 'diagnostics', label: 'System Status', shortLabel: 'Status', icon: Activity, group: 'account' },
];

const VIEW_META: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your live wage protection overview' },
  'voice-log': { title: 'Voice Logging', subtitle: 'Record work & wages in EN, हिंदी or मराठी' },
  records: { title: 'Employment Records', subtitle: 'Agreements, attendance & payment history' },
  evidence: { title: 'Evidence Vault', subtitle: 'AI-extracted document metadata & SHA-256 hashes' },
  wages: { title: 'Wage Protection', subtitle: 'Deterministic reconciliation & discrepancy alerts' },
  assistant: { title: 'Labour Rights Assistant', subtitle: 'Source-grounded Indian labour law Q&A' },
  grievance: { title: 'Grievance Assistance', subtitle: 'Draft petitions & Unicode PDF downloads' },
  profile: { title: 'Worker Profile', subtitle: 'Personal details & language preferences' },
  diagnostics: { title: 'System Status', subtitle: 'Live Gemini, Auth & Firestore readiness' },
};

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'हिंदी',
  mr: 'मराठी',
};

export const AppShell: React.FC<AppShellProps> = ({ currentView, onNavigate, children }) => {
  const { user, profile, logout, isDemo } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Auto-open onboarding guide once for first-time non-demo workers
  useEffect(() => {
    if (!user?.uid || isDemo) return;
    try {
      const storageKey = `shramshield_onboarding_seen_${user.uid}`;
      if (!localStorage.getItem(storageKey)) {
        setShowOnboarding(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, [user?.uid, isDemo]);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    if (user?.uid) {
      try {
        localStorage.setItem(`shramshield_onboarding_seen_${user.uid}`, '1');
      } catch {
        // ignore
      }
    }
  };

  // Close mobile drawer on route change or Escape key
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentView]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      onNavigate('landing');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleNavClick = (view: string) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  const meta = VIEW_META[currentView] || { title: 'ShramShield AI', subtitle: 'Wage Protection Platform' };
  const workerName = profile?.fullName || user?.email?.split('@')[0] || 'Worker';
  const workerInitial = workerName.charAt(0).toUpperCase();

  const renderGroup = (group: 'main' | 'tools' | 'account', label: string, collapsed: boolean) => {
    const items = NAV_ITEMS.filter((item) => item.group === group);
    return (
      <div className="space-y-1">
        {!collapsed && (
          <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
        )}
        {collapsed && <div className="my-2 border-t border-slate-100 mx-2" />}
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
              } ${
                active
                  ? 'bg-gradient-to-r from-indigo-50 to-blue-50/70 text-indigo-700 font-semibold border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                  active ? 'text-indigo-600' : 'text-slate-400'
                }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex overflow-x-clip">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200/80 sticky top-0 h-screen transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 border-b border-slate-100 flex items-center shrink-0 ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left min-w-0 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 tracking-tight truncate">
                  ShramShield AI
                </div>
                <div className="text-[11px] font-medium text-indigo-600 truncate">
                  Wage Protection
                </div>
              </div>
            )}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto ss-scroll px-3 py-3 space-y-1" aria-label="Main navigation">
          {renderGroup('main', 'Workspace', sidebarCollapsed)}
          {renderGroup('tools', 'Protection Tools', sidebarCollapsed)}
          {renderGroup('account', 'Account', sidebarCollapsed)}
        </nav>

        {/* Bottom Worker Card & Expand/Sign Out */}
        <div className="border-t border-slate-100 p-3 space-y-2 shrink-0 bg-slate-50/50">
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-200 transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {workerInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{workerName}</p>
                <p className={`text-[10px] font-medium flex items-center gap-1 ${isDemo ? 'text-amber-700' : 'text-indigo-600'}`}>
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span className="truncate">{isDemo ? 'Demo Session' : 'Signed In'}</span>
                </p>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowOnboarding(true)}
            title="Help / How to Use"
            className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors border border-transparent hover:border-indigo-100 ${
              sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2'
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Help / How to Use</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-100 ${
              sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop & Panel */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] animate-ss-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[280px] max-w-[84vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-ss-slide-in-left">
            <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-2.5 text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">ShramShield AI</div>
                  <div className="text-[11px] font-medium text-indigo-600 leading-tight">Wage Protection</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto ss-scroll px-3 py-3 space-y-1">
              {renderGroup('main', 'Workspace', false)}
              {renderGroup('tools', 'Protection Tools', false)}
              {renderGroup('account', 'Account', false)}
            </nav>

            <div className="p-3 border-t border-slate-100 bg-slate-50/70 space-y-2 shrink-0">
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {workerInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{workerName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowOnboarding(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Help / How to Use</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Isolated Evaluator Demo Banner & Guided Walkthrough */}
        <DemoWalkthrough currentView={currentView} onNavigate={onNavigate} />

        {/* Compact Top Header (sticky in regular mode; yields sticky top-0 to compact DemoWalkthrough in Demo mode) */}
        <header
          className={`h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 ${
            isDemo ? 'relative' : 'sticky top-0'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                {meta.title}
              </h2>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {profile?.preferredLanguage && (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-full text-xs font-medium text-slate-700 whitespace-nowrap">
                <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{LANGUAGE_LABELS[profile.preferredLanguage] || profile.preferredLanguage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-colors whitespace-nowrap"
              title="Open 7-step How to Use Guide"
              aria-label="Help and How to Use"
            >
              <HelpCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="hidden md:inline">Help</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('voice-log')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-xs transition-all whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Quick Log</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className="flex items-center gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-200 transition-colors shrink-0"
              title="View worker profile"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {workerInitial}
              </div>
              <span className="text-xs font-semibold text-slate-700 hidden md:inline max-w-[120px] truncate">
                {workerName}
              </span>
            </button>
          </div>
        </header>

        {/* Page Body (no opacity/transform animation here so child fixed modals never trap below header) */}
        <main className="flex-1 min-w-0">
          {children}
        </main>

        {/* Compact Authenticated Footer */}
        <footer className="bg-white border-t border-slate-200/80 py-4 px-4 sm:px-6 lg:px-8 mt-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="font-semibold text-slate-700">ShramShield AI</span>
              <span className="text-slate-300">•</span>
              <span>Powered by Google Gemini</span>
            </div>
            <div className="text-center sm:text-right">
              Worker-confirmed records & draft petitions — verify details before formal filing.
            </div>
          </div>
        </footer>
      </div>

      {/* First-Time Onboarding & Replayable Help Guide Modal (EN / HI / MR) */}
      <OnboardingGuideModal
        isOpen={showOnboarding}
        onClose={handleCloseOnboarding}
        onNavigate={onNavigate}
        defaultLanguage={
          profile?.preferredLanguage === 'hi' || profile?.preferredLanguage === 'mr'
            ? profile.preferredLanguage
            : 'en'
        }
      />
    </div>
  );
};
