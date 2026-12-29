import { useMemo, useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  FileText,
  Search,
  Square,
  X,
} from 'lucide-react';
import type {
  ApplicabilityStatus,
  ChecklistItemState,
  ComplianceAssessment,
  ComplianceRequirement,
} from '../types/compliance';
import { StatusBadge } from './StatusBadge';

interface ComplianceListAndDetailProps {
  assessment: ComplianceAssessment;
  checklist: ChecklistItemState[];
  selectedRequirementId: string | null;
  onSelectRequirement: (id: string | null) => void;
  onToggleChecklistItem: (itemId: string) => void;
  onPrepareDraft: (reqId: string) => void;
}

const FILTER_OPTIONS: Array<{ value: 'all' | ApplicabilityStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'Applicable', label: 'Applicable' },
  { value: 'Potentially applicable', label: 'Potential' },
  { value: 'Verification required', label: 'Needs Verification' },
  { value: 'Additional information required', label: 'Needs Info' },
  { value: 'Not applicable', label: 'Not Applicable' },
];

export function ComplianceListAndDetail({
  assessment,
  checklist,
  selectedRequirementId,
  onSelectRequirement,
  onToggleChecklistItem,
  onPrepareDraft,
}: ComplianceListAndDetailProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicabilityStatus>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return assessment.requirements.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.authority.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assessment.requirements, statusFilter, search]);

  const activeReq: ComplianceRequirement | undefined = assessment.requirements.find(
    (r) => r.id === selectedRequirementId
  );

  const activeDocs = activeReq
    ? checklist.filter((c) => c.requirementId === activeReq.id)
    : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
          Compliance Pathway Assessment
        </h1>
        <p className="mt-1 text-sm text-[#6E4A56]">
          Select any registration below to inspect applicability logic, verified statutory fees, required documents, and official source links.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EAD8DD] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-[#FDF2F4] p-1">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#3B0A1A] shadow-xs'
                    : 'text-[#6E4A56] hover:text-[#3B0A1A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6E4A56]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter registrations..."
            aria-label="Filter registrations"
            className="w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] py-2 pr-3 pl-9 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
          />
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EAD8DD] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#3B0A1A]">No matching registrations found.</p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSearch('');
              }}
              className="mt-3 text-xs font-semibold text-[#B91C3C] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filtered.map((req) => (
            <article
              key={req.id}
              className="rounded-2xl border border-[#EAD8DD] bg-white p-5 transition-colors hover:border-[#DCC2C9]"
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E4A56]">
                    <span>{req.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{req.phaseLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Verified {req.lastVerifiedDate}</span>
                  </div>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#3B0A1A]">
                    <button
                      type="button"
                      onClick={() => onSelectRequirement(req.id)}
                      className="text-left transition-colors hover:text-[#B91C3C] cursor-pointer"
                    >
                      {req.name}
                    </button>
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E4A56]">
                    {req.reasonForApplicability}
                  </p>
                </div>

                <div className="shrink-0">
                  <StatusBadge status={req.status} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAD8DD] pt-3.5 text-xs">
                <div className="text-[#6E4A56]">
                  <span className="font-medium text-[#3B0A1A]">Statutory Fee: </span>
                  <span>
                    {req.statutoryFeeVerified
                      ? req.statutoryFeeText
                      : 'Verification required — consult the relevant government authority.'}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <a
                    href={req.officialSourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-medium text-[#6E4A56] transition-colors hover:text-[#B91C3C]"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectRequirement(req.id)}
                    className="font-semibold text-[#B91C3C] hover:underline hover:underline-offset-4 cursor-pointer"
                  >
                    Open details →
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Requirement Detail Slide-over Drawer */}
      {activeReq && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#3B0A1A]/35 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="req-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectRequirement(null);
          }}
        >
          <div className="flex h-full w-full max-w-xl flex-col bg-[#FFFBFA] border-l border-[#EAD8DD]">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAD8DD] bg-white px-6 py-5">
              <div>
                <StatusBadge status={activeReq.status} compact />
                <h2
                  id="req-drawer-title"
                  className="mt-2 font-display text-2xl font-semibold text-[#3B0A1A]"
                >
                  {activeReq.name}
                </h2>
                <p className="mt-1 text-xs text-[#6E4A56]">{activeReq.authority}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectRequirement(null)}
                aria-label="Close detail drawer"
                className="rounded-lg p-1.5 text-[#6E4A56] hover:bg-[#FDF2F4] hover:text-[#3B0A1A] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {activeReq.isSimulatedNotice && (
                <p className="rounded-lg border border-[#EAD8DD] bg-[#FDF2F4] px-3.5 py-2.5 text-xs text-[#5A1E31]">
                  {activeReq.isSimulatedNotice}
                </p>
              )}

              <div>
                <h3 className="text-xs font-semibold tracking-[0.1em] text-[#6E4A56]">
                  IN SIMPLE LANGUAGE
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3B0A1A]">
                  {activeReq.plainLanguageExplanation}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-[0.1em] text-[#6E4A56]">
                  WHY THIS STATUS APPLIES
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3B0A1A]">
                  {activeReq.reasonForApplicability}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-[0.1em] text-[#6E4A56]">
                  ELIGIBILITY CONDITIONS
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#3B0A1A]">
                  {activeReq.eligibilityConditions.map((cond) => (
                    <li key={cond} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#B91C3C] shrink-0" aria-hidden="true" />
                      <span>{cond}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-4 rounded-xl border border-[#EAD8DD] bg-white p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#6E4A56]">Statutory Fee</p>
                  <p className="mt-1 text-sm font-medium text-[#3B0A1A]">
                    {activeReq.statutoryFeeText}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6E4A56]">Processing Information</p>
                  <p className="mt-1 text-sm text-[#3B0A1A]">{activeReq.processingInfo}</p>
                </div>
                <div className="sm:col-span-2 border-t border-[#EAD8DD] pt-3">
                  <p className="text-xs text-[#6E4A56]">
                    Official Source · Last Verified{' '}
                    <span className="font-mono tabular-nums">{activeReq.lastVerifiedDate}</span>
                  </p>
                  <a
                    href={activeReq.officialSourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#B91C3C] hover:underline"
                  >
                    <span>{activeReq.sourceLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {activeDocs.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.1em] text-[#6E4A56]">
                    REQUIRED DOCUMENTS ({activeDocs.filter((d) => d.checked).length}/{activeDocs.length} READY)
                  </h3>
                  <ul className="mt-2.5 divide-y divide-[#EAD8DD] rounded-xl border border-[#EAD8DD] bg-white">
                    {activeDocs.map((doc) => (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => onToggleChecklistItem(doc.id)}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-[#FDF2F4] cursor-pointer"
                        >
                          {doc.checked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C3C]" aria-hidden="true" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7A84]" aria-hidden="true" />
                          )}
                          <span className={doc.checked ? 'text-[#6E4A56] line-through' : 'text-[#3B0A1A]'}>
                            {doc.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAD8DD] bg-white px-6 py-4">
              <a
                href={activeReq.officialSourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] px-4 py-2 text-xs font-medium text-[#3B0A1A] hover:bg-[#FDF2F4]"
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  const id = activeReq.id;
                  onSelectRequirement(null);
                  onPrepareDraft(id);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C3C] px-4 py-2 text-xs font-medium text-white hover:bg-[#961530] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prepare Mock Application Draft</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
