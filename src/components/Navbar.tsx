import { useState } from 'react';
import { ArrowLeft, Flag, Globe, LogIn, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { APP_STRINGS } from '../data/translations';
import type { LocalUser, SupportedLanguage } from '../types/compliance';
import { AshokaStambhaEmblem } from './AshokaStambhaEmblem';

interface NavbarProps {
  user: LocalUser | null;
  language: SupportedLanguage;
  canGoBack: boolean;
  soundEnabled: boolean;
  onGoBack: () => void;
  onOpenIntro: () => void;
  onToggleSound: () => void;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onNavigateHome: () => void;
  onOpenAuth: () => void;
  onGetStarted: () => void;
  onSignOut: () => void;
  onOpenDashboard: () => void;
}

const LANGUAGE_CHOICES: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'bn-IN', label: 'বাংলা' },
];

export function Navbar({
  user,
  language,
  canGoBack,
  soundEnabled,
  onGoBack,
  onOpenIntro,
  onToggleSound,
  onChangeLanguage,
  onNavigateHome,
  onOpenAuth,
  onGetStarted,
  onSignOut,
  onOpenDashboard,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = APP_STRINGS[language].nav;

  const handleLinkClick = (hash: string) => {
    setMobileOpen(false);
    onNavigateHome();
    window.setTimeout(() => {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAD8DD] bg-[#FFFBFA]/97">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        {/* Zone 1: Optional Back button + Brand lockup */}
        <div className="flex items-center gap-2.5 shrink-0">
          {canGoBack && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onGoBack();
              }}
              aria-label="Go back to previous page"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenIntro();
            }}
            aria-label="Go back to intro page"
            title="Go back to intro page"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDF2F4] cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
            <span>{t.intro}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AshokaStambhaEmblem size={28} variant="compact" />
            <span className="font-display text-lg font-semibold tracking-tight text-[#3B0A1A] sm:text-xl">
              DocuPilot
            </span>
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-5 text-[13px] font-medium text-[#6E4A56] lg:flex xl:gap-6 xl:text-sm"
        >
          <button
            type="button"
            onClick={() => {
              onNavigateHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#3B0A1A] hover:underline hover:underline-offset-8 cursor-pointer"
          >
            {t.home}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('#explore-services')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#3B0A1A] hover:underline hover:underline-offset-8 cursor-pointer"
          >
            {t.services}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('#demo-walkthrough')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#3B0A1A] hover:underline hover:underline-offset-8 cursor-pointer"
          >
            {t.demo}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('#how-it-works')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#3B0A1A] hover:underline hover:underline-offset-8 cursor-pointer"
          >
            {t.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('#about')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#3B0A1A] hover:underline hover:underline-offset-8 cursor-pointer"
          >
            {t.about}
          </button>
        </nav>

        {/* Zone 3: Sound toggle + Language switcher + Sign In beside it + 1 primary action */}
        <div className="hidden items-center gap-2 shrink-0 lg:flex">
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
                className="rounded-lg border border-[#DCC2C9] bg-white py-1 pl-7 pr-2.5 text-xs font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] focus:border-[#B91C3C] focus:outline-none cursor-pointer"
              >
                {LANGUAGE_CHOICES.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-colors hover:bg-white hover:text-[#B91C3C] cursor-pointer"
              >
                {t.signOut}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#3B0A1A] border border-[#DCC2C9] whitespace-nowrap shrink-0 transition-colors hover:border-[#B91C3C] hover:text-[#B91C3C] cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
                <span>{t.signIn}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={user ? onOpenDashboard : onGetStarted}
            className="rounded-lg bg-[#B91C3C] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#961530] cursor-pointer"
          >
            {user ? t.openDashboard : t.getStarted}
          </button>
        </div>

        {/* Mobile controls: sound toggle + language switcher beside Sign In + menu trigger */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute touch sounds' : 'Enable touch sounds'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCC2C9] bg-white text-[#3B0A1A] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#B91C3C]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#6E4A56]" aria-hidden="true" />
            )}
          </button>
          <select
            aria-label="Language"
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
            className="rounded-lg border border-[#DCC2C9] bg-white px-2 py-2 text-xs font-medium text-[#3B0A1A] focus:border-[#B91C3C] focus:outline-none cursor-pointer"
          >
            {LANGUAGE_CHOICES.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={user ? onSignOut : onOpenAuth}
            aria-label={user ? t.signOut : t.signIn}
            title={user ? t.signOut : t.signIn}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DCC2C9] bg-[#FDF2F4] px-2.5 text-xs font-semibold text-[#3B0A1A] whitespace-nowrap cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
            <span className="hidden sm:inline">{user ? t.signOut : t.signIn}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAD8DD] text-[#3B0A1A] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EAD8DD] bg-[#FFFBFA] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-2.5 text-sm font-medium text-[#3B0A1A]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenIntro();
              }}
              className="flex items-center gap-2 py-2 text-left text-[#B91C3C]"
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              <span>{t.intro}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateHome();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="py-2 text-left"
            >
              {t.home}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('#explore-services')}
              className="py-2 text-left"
            >
              {t.services}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('#demo-walkthrough')}
              className="py-2 text-left"
            >
              {t.demo}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('#how-it-works')}
              className="py-2 text-left"
            >
              {t.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('#about')}
              className="py-2 text-left"
            >
              {t.about}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (user) {
                  onSignOut();
                } else {
                  onOpenAuth();
                }
              }}
              className="py-2 text-left text-[#6E4A56]"
            >
              {user ? t.signOut : t.signIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (user) {
                  onOpenDashboard();
                } else {
                  onGetStarted();
                }
              }}
              className="mt-1 w-full rounded-lg bg-[#B91C3C] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#961530]"
            >
              {user ? t.openDashboard : t.getStarted}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
