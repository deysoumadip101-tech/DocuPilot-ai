import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  Download,
  FileText,
  Flag,
  Globe,
  History,
  Home,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Printer,
  Route,
  Search,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import type {
  ComplianceAssessment,
  DashboardTab,
  SupportedLanguage,
} from '../types/compliance';

interface QuickJumpItem {
  id: string;
  label: string;
  hint: string;
  category: 'Navigation' | 'Registrations' | 'Actions';
  icon: typeof Search;
  onSelect: () => void;
}

interface QuickJumpModalProps {
  open: boolean;
  onClose: () => void;
  assessment: ComplianceAssessment | null;
  soundEnabled: boolean;
  allowReturnHome?: boolean;
  onSelectTab: (tab: DashboardTab) => void;
  onOpenRequirement: (reqId: string) => void;
  onOpenIntro: () => void;
  onReturnHome: () => void;
  onToggleSound: () => void;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onDownloadPdf: () => void;
  onExportJson: () => void;
  onPrintReport: () => void;
}

export function QuickJumpModal({
  open,
  onClose,
  assessment,
  soundEnabled,
  allowReturnHome = true,
  onSelectTab,
  onOpenRequirement,
  onOpenIntro,
  onReturnHome,
  onToggleSound,
  onChangeLanguage,
  onDownloadPdf,
  onExportJson,
  onPrintReport,
}: QuickJumpModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<QuickJumpItem[]>(() => {
    const base: QuickJumpItem[] = [
      { id: 'tab-overview', label: 'Overview', hint: 'Executive summary & specs', category: 'Navigation', icon: LayoutDashboard, onSelect: () => onSelectTab('overview') },
      { id: 'tab-compliance', label: 'Compliance Pathway', hint: 'All applicable registrations', category: 'Navigation', icon: ShieldCheck, onSelect: () => onSelectTab('compliance') },
      { id: 'tab-documents', label: 'Document Checklist', hint: 'Interactive checklist', category: 'Navigation', icon: ClipboardCheck, onSelect: () => onSelectTab('documents') },
      { id: 'tab-roadmap', label: 'Compliance Roadmap', hint: '4-phase filing sequence', category: 'Navigation', icon: Route, onSelect: () => onSelectTab('roadmap') },
      { id: 'tab-voice', label: 'Voice Assistant', hint: 'English, Hindi & Bengali', category: 'Navigation', icon: Mic, onSelect: () => onSelectTab('voice') },
      { id: 'tab-application', label: 'Mock Application', hint: 'Draft preparation copy', category: 'Navigation', icon: FileText, onSelect: () => onSelectTab('application') },
      { id: 'tab-assistant', label: 'AI Assistant', hint: 'Contextual compliance Q&A', category: 'Navigation', icon: MessageSquare, onSelect: () => onSelectTab('assistant') },
      { id: 'tab-history', label: 'History', hint: 'Saved compliance assessments', category: 'Navigation', icon: History, onSelect: () => onSelectTab('history') },
      { id: 'act-pdf', label: 'Export PDF Checklist', hint: 'Download ready PDF', category: 'Actions', icon: Download, onSelect: onDownloadPdf },
      { id: 'act-json', label: 'Export Workspace Backup (JSON)', hint: 'Save local snapshot', category: 'Actions', icon: Download, onSelect: onExportJson },
      { id: 'act-print', label: 'Print Compliance Summary', hint: 'Paper or Save as PDF', category: 'Actions', icon: Printer, onSelect: onPrintReport },
      { id: 'act-sound', label: soundEnabled ? 'Mute Touch Sounds' : 'Enable Touch Sounds', hint: 'Audio feedback toggle', category: 'Actions', icon: Volume2, onSelect: onToggleSound },
      { id: 'act-en', label: 'Switch Language: English', hint: 'Set UI to English', category: 'Actions', icon: Globe, onSelect: () => onChangeLanguage('en-IN') },
      { id: 'act-hi', label: 'Switch Language: हिन्दी', hint: 'Set UI to Hindi', category: 'Actions', icon: Globe, onSelect: () => onChangeLanguage('hi-IN') },
      { id: 'act-bn', label: 'Switch Language: বাংলা', hint: 'Set UI to Bengali', category: 'Actions', icon: Globe, onSelect: () => onChangeLanguage('bn-IN') },
      ...(allowReturnHome
        ? [{ id: 'act-home', label: 'Back to Landing Page', hint: 'Return home', category: 'Actions' as const, icon: Home, onSelect: onReturnHome }]
        : []),
      { id: 'act-intro', label: 'Back to Intro Page', hint: 'View flag & Ashok Stambh intro', category: 'Actions', icon: Flag, onSelect: onOpenIntro },
    ];

    if (assessment) {
      for (const req of assessment.requirements) {
        base.push({
          id: `req-${req.id}`,
          label: req.name,
          hint: `${req.status} · ${req.authority}`,
          category: 'Registrations',
          icon: ShieldCheck,
          onSelect: () => onOpenRequirement(req.id),
        });
      }
    }

    return base;
  }, [
    assessment,
    soundEnabled,
    allowReturnHome,
    onSelectTab,
    onOpenRequirement,
    onOpenIntro,
    onReturnHome,
    onToggleSound,
    onChangeLanguage,
    onDownloadPdf,
    onExportJson,
    onPrintReport,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.hint.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(0);
    }
  }, [filtered.length, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        onClose();
        chosen.onSelect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#3B0A1A]/35 px-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-page-enter shadow-layer-lg w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCC2C9] bg-white">
        <div className="flex items-center gap-3 border-b border-[#EAD8DD] px-4 py-3">
          <Search className="h-4 w-4 text-[#B91C3C] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to section, registration, or action..."
            aria-label="Jump to section, registration, or action"
            className="w-full bg-transparent text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump menu"
            className="rounded-lg p-1 text-[#6E4A56] hover:bg-[#FDF2F4] hover:text-[#3B0A1A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[#6E4A56]">
              No matching pages, registrations, or actions.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onClose();
                      item.onSelect();
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#FDF2F4] text-[#3B0A1A]' : 'text-[#5A1E31] hover:bg-[#FFFBFA]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isSelected ? 'text-[#B91C3C]' : 'text-[#9A7A84]'}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      <p className="truncate text-[11px] text-[#6E4A56]">{item.hint}</p>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-[#9A7A84]">
                      {item.category}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#B91C3C]/70" aria-hidden="true" />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[#EAD8DD] bg-[#FFFBFA] px-4 py-2 text-[11px] text-[#6E4A56]">
          <span>Use ↑ ↓ and Enter to navigate</span>
          <kbd className="rounded border border-[#DCC2C9] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#3B0A1A]">
            Esc
          </kbd>
        </div>
      </div>
    </div>
  );
}
