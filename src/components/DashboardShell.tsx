import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  FileText,
  Flag,
  Globe,
  History,
  Home,
  LayoutDashboard,
  LogIn,
  Menu,
  MessageSquare,
  Mic,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  BusinessProfile,
  DashboardTab,
  LocalUser,
  SupportedLanguage,
} from '../types/compliance';

interface DashboardShellProps {
  user: LocalUser | null;
  profile: BusinessProfile;
  activeTab: DashboardTab;
  language: SupportedLanguage;
  canGoBack: boolean;
  soundEnabled: boolean;
  historyCount?: number;
  allowReturnHome?: boolean;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onGoBack: () => void;
  onOpenIntro: () => void;
  onToggleSound: () => void;
  onSelectTab: (tab: DashboardTab) => void;
  onNewAssessment: () => void;
  onReturnHome: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenQuickJump: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: DashboardTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'compliance', label: 'Compliance Pathway', icon: ShieldCheck },
  { id: 'documents', label: 'Document Checklist', icon: ClipboardCheck },
  { id: 'roadmap', label: 'Compliance Roadmap', icon: Route },
  { id: 'voice', label: 'Voice Assistant', icon: Mic },
  { id: 'application', label: 'Mock Application', icon: FileText },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  { id: 'history', label: 'History', icon: History },
];

export function DashboardShell({
  user,
  profile,
  activeTab,
  language,
  canGoBack,
  soundEnabled,
  historyCount = 0,
  allowReturnHome = true,
  onChangeLanguage,
  onGoBack,
  onOpenIntro,
  onToggleSound,
  onSelectTab,
  onNewAssessment,
  onReturnHome,
  onOpenAuth,
  onSignOut,
  onOpenQuickJump,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label ?? 'Overview';

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[#EAD8DD] px-5">
        <button
          type="button"
          onClick={() => (allowReturnHome ? onReturnHome() : onSelectTab('overview'))}
          className="font-display text-lg font-semibold tracking-tight text-[#3B0A1A] cursor-pointer"
        >
          DocuPilot
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-[#6E4A56] lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-[#EAD8DD] px-5 py-4">
        <p className="text-[11px] font-medium text-[#6E4A56]">ACTIVE BUSINESS</p>
        <p className="mt-0.5 truncate text-sm font-semibold text-[#3B0A1A]">
          {profile.businessName}
        </p>
        <p className="truncate text-xs text-[#6E4A56]">
          {profile.city ? `${profile.city}, ` : ''}{profile.state}
        </p>
      </div>

      <nav aria-label="Dashboard sections" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setSidebarOpen(false);
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FCE8EC] text-[#3B0A1A]'
                  : 'text-[#6E4A56] hover:bg-[#FDF2F4] hover:text-[#3B0A1A]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${active ? 'text-[#B91C3C]' : 'text-[#9A7A84]'}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
              {item.id === 'history' && historyCount > 0 && (
                <span className="ml-auto rounded-full bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-semibold text-[#B91C3C]">
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#EAD8DD] p-4">
        <button
          type="button"
          onClick={onNewAssessment}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C3C] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#961530] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Business Assessment</span>
        </button>
        {allowReturnHome && (
          <button
            type="button"
            onClick={onReturnHome}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCC2C9] px-3 py-2 text-xs font-medium text-[#3B0A1A] transition-colors hover:bg-[#FDF2F4] cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Landing Page</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            onOpenIntro();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCC2C9] bg-[#FDF2F4]/60 px-3 py-2 text-xs font-medium text-[#3B0A1A] transition-colors hover:bg-[#FCE8EC] cursor-pointer"
        >
          <Flag className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
          <span>Back to Intro</span>
        </button>
        {user && !user.isGuestDemo ? (
          <button
            type="button"
            onClick={onSignOut}
            className="w-full pt-1 text-center text-[11px] text-[#6E4A56] truncate transition-colors hover:text-[#B91C3C] cursor-pointer"
          >
            {user.email} · Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full pt-1 text-center text-[11px] font-medium text-[#B91C3C] hover:underline cursor-pointer"
          >
            {user?.isGuestDemo ? 'Demo Mode · Sign In to save' : 'Sign In'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent">
      {/* Desktop sidebar */}
      <aside className="print:hidden hidden w-64 shrink-0 border-r border-[#EAD8DD] bg-white/97 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile slide-in sidebar */}
      {sidebarOpen && (
        <div className="print:hidden fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#3B0A1A]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#EAD8DD] bg-white">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#EAD8DD] bg-[#FFFBFA]/97 px-4 md:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-lg border border-[#EAD8DD] bg-white p-2 text-[#3B0A1A] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                aria-label="Go back to previous page"
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDF2F4] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenIntro}
              aria-label="Go back to intro page"
              title="Go back to intro page"
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
              <span>Intro</span>
            </button>
            <div className="truncate text-sm text-[#6E4A56]">
              <span className="hidden sm:inline">{profile.businessName} / </span>
              <span className="font-semibold text-[#3B0A1A]">{activeLabel}</span>
            </div>
          </div>

          {/* Top-right corner: Quick Jump, Sound toggle, New Business, and prominent Sign In / Account */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenQuickJump}
              aria-label="Open quick search menu (Ctrl+K)"
              title="Quick Jump (Ctrl+K)"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1.5 text-xs text-[#6E4A56] transition-colors hover:border-[#B91C3C] hover:text-[#3B0A1A] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Jump</span>
              <kbd className="rounded border border-[#EAD8DD] bg-[#FDF2F4] px-1 font-mono text-[10px] text-[#3B0A1A]">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute touch sounds' : 'Enable touch sounds'}
              title={soundEnabled ? 'Sound On' : 'Sound Off'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCC2C9] bg-white text-[#3B0A1A] transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#6E4A56]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onNewAssessment}
              className="hidden sm:inline-flex rounded-lg border border-[#DCC2C9] bg-white px-3 py-1.5 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              New Business
            </button>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#EAD8DD] bg-[#FDF2F4]/70 p-1">
              <div className="relative flex items-center">
                <Globe
                  className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-[#6E4A56]"
                  aria-hidden="true"
                />
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
                  className="rounded-lg border border-[#DCC2C9] bg-white py-1 pl-7 pr-2 text-xs font-medium text-[#3B0A1A] focus:border-[#B91C3C] focus:outline-none cursor-pointer"
                >
                  <option value="en-IN">EN</option>
                  <option value="hi-IN">हि</option>
                  <option value="bn-IN">বাং</option>
                </select>
              </div>
              {!user || user.isGuestDemo ? (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="shadow-layer-sm inline-flex items-center gap-1.5 rounded-lg bg-[#B91C3C] px-3 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#961530] cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FCE8EC] cursor-pointer"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B91C3C] text-[10px] font-semibold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden md:inline max-w-[90px] truncate">{user.name}</span>
                  <span className="text-[#B91C3C]">Sign Out</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-7 md:px-8">
          <div key={activeTab} className="anim-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
