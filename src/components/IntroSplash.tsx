import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import type { SupportedLanguage } from '../types/compliance';
import { AshokaStambhaEmblem } from './AshokaStambhaEmblem';
import { IndianFlagWithAshoka } from './IndianFlagWithAshoka';

interface IntroSplashProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onEnter: () => void;
}

const INTRO_COPY: Record<
  SupportedLanguage,
  {
    eyebrow: string;
    tagline: string;
    subtitle: string;
    pressHint: string;
    enterBtn: string;
    popupTitle: string;
    popupSubtitle: string;
    popupItems: [string, string, string];
    popupEnterBtn: string;
  }
> = {
  'en-IN': {
    eyebrow: "INDIA'S AI-POWERED BUSINESS COMPLIANCE NAVIGATOR",
    tagline: 'Your Business. Every Rule. One Smart Guide.',
    subtitle:
      'Discover applicable licenses, government registrations, verified fees, document checklists, and your personalised roadmap.',
    pressHint: 'Press Enter key to enter the website',
    enterBtn: 'Enter Website',
    popupTitle: 'Enter',
    popupSubtitle: 'Press Enter to continue',
    popupItems: ['Official-Source RAG', 'English · हिन्दी · বাংলা', 'Roadmaps & PDFs'],
    popupEnterBtn: 'Enter',
  },
  'hi-IN': {
    eyebrow: 'भारत का एआई-संचालित बिज़नेस अनुपालन मार्गदर्शक',
    tagline: 'आपका व्यवसाय। हर नियम। एक स्मार्ट गाइड।',
    subtitle:
      'लागू लाइसेंस, सरकारी पंजीकरण, सत्यापित शुल्क, दस्तावेज़ चेकलिस्ट और अपना व्यक्तिगत रोडमैप जानें।',
    pressHint: 'वेबसाइट में प्रवेश करने के लिए Enter दबाएं',
    enterBtn: 'वेबसाइट खोलें',
    popupTitle: 'Enter',
    popupSubtitle: 'आगे बढ़ने के लिए Enter दबाएं',
    popupItems: ['आधिकारिक स्रोत RAG', 'English · हिन्दी · বাংলা', 'रोडमैप और PDF'],
    popupEnterBtn: 'Enter',
  },
  'bn-IN': {
    eyebrow: 'ভারতের এআই-চালিত ব্যবসায়িক কমপ্লায়েন্স গাইড',
    tagline: 'আপনার ব্যবসা। প্রতিটি নিয়ম। এক স্মার্ট গাইড।',
    subtitle:
      'প্রযোজ্য লাইসেন্স, সরকারি রেজিস্ট্রেশন, যাচাইকৃত ফি, ডকুমেন্ট চেকলিস্ট এবং ব্যক্তিগত রোডম্যাপ জানুন।',
    pressHint: 'ওয়েবসাইটে প্রবেশ করতে Enter চাপুন',
    enterBtn: 'ওয়েবসাইটে প্রবেশ করুন',
    popupTitle: 'Enter',
    popupSubtitle: 'এগিয়ে যেতে Enter চাপুন',
    popupItems: ['অফিসিয়াল সোর্স RAG', 'English · हिन्दी · বাংলা', 'রোডম্যাপ ও PDF'],
    popupEnterBtn: 'Enter',
  },
};

export function IntroSplash({
  language,
  onChangeLanguage,
  onEnter,
}: IntroSplashProps) {
  const [showEnterPopup, setShowEnterPopup] = useState(false);
  const [exiting, setExiting] = useState(false);
  const copy = INTRO_COPY[language];

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 220);
  };

  const enterRef = useRef(handleEnter);
  enterRef.current = handleEnter;

  useEffect(() => {
    // Show floating mini-dashboard "Enter" popup if user doesn't press Enter within 3.2s
    const timer = window.setTimeout(() => {
      setShowEnterPopup(true);
    }, 3200);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        enterRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col items-center justify-start overflow-y-auto px-5 pt-10 pb-52 transition-opacity duration-250 sm:pt-12 sm:pb-52 ${
        exiting ? 'opacity-0 scale-[1.01]' : 'opacity-100'
      }`}
    >
      {/* Top-right compact language switcher */}
      <div className="absolute top-5 right-5 flex items-center gap-1.5 rounded-xl border border-[#EAD8DD] bg-white p-1 shadow-layer-sm">
        <Globe className="ml-1.5 h-3.5 w-3.5 text-[#6E4A56]" aria-hidden="true" />
        {(
          [
            { code: 'en-IN', label: 'EN' },
            { code: 'hi-IN', label: 'हि' },
            { code: 'bn-IN', label: 'বাং' },
          ] as const
        ).map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => onChangeLanguage(item.code)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              language === item.code
                ? 'bg-[#B91C3C] text-white'
                : 'text-[#6E4A56] hover:bg-[#FDF2F4] hover:text-[#3B0A1A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Intro Content kept gracefully above the bottom third */}
      <div className="anim-page-enter relative mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Moving Ashoka Stambha flowing with Indian National Flag & Vande Mataram underneath */}
        <IndianFlagWithAshoka language={language} />

        <p className="mt-4 text-[11px] font-semibold tracking-[0.14em] text-[#B91C3C]">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#3B0A1A] sm:text-5xl">
          DocuPilot
        </h1>
        <p className="mt-1 font-display text-lg text-[#5A1E31] sm:text-xl">
          {copy.tagline}
        </p>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6E4A56]">
          {copy.subtitle}
        </p>

        <div className="mt-5 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleEnter}
            className="shadow-layer-md inline-flex items-center gap-2 rounded-xl bg-[#B91C3C] px-7 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#961530] cursor-pointer"
          >
            <span>{copy.enterBtn}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="inline-flex items-center gap-2 text-xs text-[#6E4A56]">
            <span>{copy.pressHint}</span>
            <kbd className="rounded-md border border-[#DCC2C9] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3B0A1A] shadow-xs">
              Enter ↵
            </kbd>
          </p>
        </div>
      </div>

      {/* Subtle footer disclaimer pinned low so the bottom-third Enter popup floats cleanly */}
      <p className="pointer-events-none fixed inset-x-0 bottom-5 z-30 px-4 text-center text-[11px] text-[#6E4A56]">
        Independent informational guide · Not affiliated with any government authority
      </p>

      {/* Compact small "Enter" popup positioned at 1/3 of the page from the bottom */}
      {showEnterPopup && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="intro-enter-popup-title"
          className="enter-pill-rise fixed bottom-[33.333vh] left-1/2 z-50 w-auto max-w-[92vw]"
        >
          <div className="relative">
            {/* Subtle offset backing plate */}
            <div
              className="pointer-events-none absolute inset-x-1.5 top-1 -bottom-1 rounded-2xl border border-[#E6CCD3] bg-[#FDF2F4]"
              aria-hidden="true"
            />
            <div className="shadow-layer-md relative flex items-center gap-3 rounded-2xl border border-[#DCC2C9] bg-white/98 px-3.5 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#F2D5DD] bg-[#FDF2F4]">
                <AshokaStambhaEmblem size={20} variant="compact" />
              </div>
              <div className="text-left leading-tight">
                <h2
                  id="intro-enter-popup-title"
                  className="font-display text-sm font-semibold text-[#3B0A1A]"
                >
                  {copy.popupTitle}
                </h2>
                <p className="text-[11px] text-[#6E4A56] whitespace-nowrap">
                  {copy.popupSubtitle}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={handleEnter}
                className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#B91C3C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#961530] focus-visible:outline-[#3B0A1A] cursor-pointer"
              >
                <span>{copy.popupEnterBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
