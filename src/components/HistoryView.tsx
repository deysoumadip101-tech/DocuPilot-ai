import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { HistoryEntry } from '../types/compliance';
import { buildDocumentChecklist } from '../utils/complianceEngine';

interface HistoryViewProps {
  userEmail: string;
  entries: HistoryEntry[];
  activeEntryId: string | null;
  onOpenEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  onNewAssessment: () => void;
}

function formatDateTime(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return 'Saved';
    return dt.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved';
  }
}

export function HistoryView({
  userEmail,
  entries,
  activeEntryId,
  onOpenEntry,
  onDeleteEntry,
  onNewAssessment,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => {
      const p = entry.profile;
      return (
        p.businessName.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [entries, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EAD8DD] bg-white/95 p-6 shadow-layer-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B91C3C]">
            <History className="h-4 w-4" aria-hidden="true" />
            <span>Saved Account History</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#3B0A1A]">
            Your Compliance History
          </h1>
          <p className="mt-1 text-sm text-[#6E4A56]">
            Saved in this browser for <span className="font-medium text-[#3B0A1A]">{userEmail}</span>.
            Your past plans, checklists, and chats remain saved even after you sign out.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewAssessment}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B91C3C] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#961530] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Search bar */}
      {entries.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7A84]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business name, category, city, or state..."
              aria-label="Search saved compliance history"
              className="w-full rounded-xl border border-[#DCC2C9] bg-white py-2.5 pl-10 pr-4 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
            />
          </div>
          <p className="text-xs font-medium text-[#6E4A56]">
            Showing <span className="font-semibold text-[#3B0A1A]">{filtered.length}</span> of{' '}
            <span className="font-semibold text-[#3B0A1A]">{entries.length}</span> saved{' '}
            {entries.length === 1 ? 'plan' : 'plans'}
          </p>
        </div>
      )}

      {/* History list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCC2C9] bg-white/90 px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#B91C3C]">
            <History className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-[#3B0A1A]">
            {entries.length === 0 ? 'No saved assessments yet' : 'No matching saved plans'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#6E4A56]">
            {entries.length === 0
              ? 'Create your first business compliance roadmap and it will be saved here automatically.'
              : 'Try clearing your search term to see all saved compliance assessments.'}
          </p>
          {entries.length === 0 && (
            <button
              type="button"
              onClick={onNewAssessment}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B91C3C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#961530] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create First Assessment</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((entry) => {
            const isActive = entry.id === activeEntryId;
            const checklist = buildDocumentChecklist(entry.assessment, entry.checklistChecks);
            const readyCount = checklist.filter((i) => i.checked).length;
            const readinessPct =
              checklist.length > 0 ? Math.round((readyCount / checklist.length) * 100) : 0;
            const applicableCount = entry.assessment.requirements.filter(
              (r) => r.status === 'Applicable' || r.status === 'Potentially applicable'
            ).length;
            const isConfirming = confirmDeleteId === entry.id;

            return (
              <article
                key={entry.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white/95 p-5 transition-colors ${
                  isActive
                    ? 'border-[#B91C3C] ring-1 ring-[#B91C3C]/15 shadow-layer-md'
                    : 'border-[#EAD8DD] hover:border-[#DCC2C9] shadow-layer-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-lg font-semibold text-[#3B0A1A]">
                          {entry.profile.businessName}
                        </h2>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE8EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#B91C3C]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#6E4A56]">
                        {entry.profile.categoryLabel} · {entry.profile.ownershipType}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#6E4A56]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#B91C3C]" aria-hidden="true" />
                      {entry.profile.city ? `${entry.profile.city}, ` : ''}
                      {entry.profile.state}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#9A7A84]" aria-hidden="true" />
                      {formatDateTime(entry.updatedAt)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#FDF2F4]/70 p-3">
                    <div>
                      <p className="text-[11px] text-[#6E4A56]">Active Rules</p>
                      <p className="text-sm font-semibold text-[#3B0A1A]">{applicableCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6E4A56]">Documents Ready</p>
                      <p className="text-sm font-semibold text-[#3B0A1A]">
                        {readyCount}/{checklist.length} ({readinessPct}%)
                      </p>
                    </div>
                    <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-[#EAD8DD]">
                      <div
                        className="h-full rounded-full bg-[#B91C3C] transition-[width] duration-300"
                        style={{ width: `${readinessPct}%` }}
                      />
                    </div>
                  </div>

                  {entry.chatMessages.length > 0 && (
                    <p className="mt-2.5 text-[11px] text-[#6E4A56]">
                      Includes {entry.chatMessages.length} saved assistant{' '}
                      {entry.chatMessages.length === 1 ? 'message' : 'messages'}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F2E4E8] pt-3.5">
                  {isConfirming ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#B91C3C]">
                        Delete this saved plan?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-[#DCC2C9] bg-white px-2.5 py-1 text-xs font-medium text-[#3B0A1A] hover:bg-[#FDF2F4] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEntry(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-[#B91C3C] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#961530] cursor-pointer"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenEntry(entry)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'border border-[#B91C3C] bg-[#FCE8EC] text-[#3B0A1A] hover:bg-[#FAD6DE]'
                            : 'bg-[#B91C3C] text-white hover:bg-[#961530]'
                        }`}
                      >
                        <span>{isActive ? 'Open Overview' : 'Restore Plan'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete saved plan for ${entry.profile.businessName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#EAD8DD] px-2.5 py-2 text-xs font-medium text-[#6E4A56] transition-colors hover:border-[#B91C3C]/40 hover:bg-[#FFF1F2] hover:text-[#B91C3C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
