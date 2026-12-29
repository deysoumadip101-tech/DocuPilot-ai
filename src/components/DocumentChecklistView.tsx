import { useMemo, useState } from 'react';
import { CheckSquare, FileDown, RotateCcw, Square } from 'lucide-react';
import type {
  BusinessProfile,
  ChecklistItemState,
  ComplianceAssessment,
} from '../types/compliance';
import { StatusBadge } from './StatusBadge';

interface DocumentChecklistViewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  checklist: ChecklistItemState[];
  onToggleItem: (itemId: string) => void;
  onResetAll: () => void;
  onDownloadPdf: () => void;
}

export function DocumentChecklistView({
  profile,
  assessment,
  checklist,
  onToggleItem,
  onResetAll,
  onDownloadPdf,
}: DocumentChecklistViewProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'ready'>('all');

  const completedCount = checklist.filter((c) => c.checked).length;
  const pct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const grouped = useMemo(() => {
    const map = new Map<string, ChecklistItemState[]>();
    for (const item of checklist) {
      if (filter === 'pending' && item.checked) continue;
      if (filter === 'ready' && !item.checked) continue;
      const list = map.get(item.requirementId) ?? [];
      list.push(item);
      map.set(item.requirementId, list);
    }
    return Array.from(map.entries());
  }, [checklist, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
            Personalised Document Checklist
          </h1>
          <p className="mt-1 text-sm text-[#6E4A56]">
            Tailored to <span className="font-medium text-[#3B0A1A]">{profile.businessName}</span> ({profile.premisesType}, {profile.ownershipType}). Check items as you gather them.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadPdf}
          className="inline-flex items-center gap-2 rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#961530] cursor-pointer"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>Download PDF Checklist</span>
        </button>
      </div>

      {/* Progress & Filter bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EAD8DD] bg-white p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex-1 max-w-md">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#3B0A1A]">Preparation Progress</span>
            <span className="font-mono text-[#6E4A56] tabular-nums">
              {completedCount} of {checklist.length} ready ({pct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FCE8EC]">
            <div
              className="h-full bg-[#B91C3C] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-[#FDF2F4] p-1">
            {[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'ready', label: 'Ready' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value as 'all' | 'pending' | 'ready')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  filter === opt.value
                    ? 'bg-white text-[#3B0A1A] shadow-xs'
                    : 'text-[#6E4A56] hover:text-[#3B0A1A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCC2C9] px-3 py-1.5 text-xs font-medium text-[#6E4A56] hover:bg-[#FDF2F4] hover:text-[#3B0A1A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Grouped Checklists */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-[#EAD8DD] bg-white p-10 text-center text-sm text-[#6E4A56]">
          No documents match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([reqId, items]) => {
            const req = assessment.requirements.find((r) => r.id === reqId);
            const doneHere = items.filter((i) => i.checked).length;

            return (
              <section
                key={reqId}
                className="overflow-hidden rounded-2xl border border-[#EAD8DD] bg-white"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-[#EAD8DD] bg-[#FDF2F4]/60 px-5 py-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#3B0A1A]">
                      {req?.name ?? items[0].requirementName}
                    </h2>
                    <p className="text-xs text-[#6E4A56] tabular-nums">
                      {doneHere} of {items.length} ready
                      {req ? ` · ${req.officialSourceUrl.replace('https://', '')}` : ''}
                    </p>
                  </div>
                  {req && <StatusBadge status={req.status} compact />}
                </div>

                <ul className="divide-y divide-[#EAD8DD]">
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onToggleItem(item.id)}
                        aria-pressed={item.checked}
                        className="flex w-full items-start gap-3.5 px-5 py-3.5 text-left text-sm transition-colors hover:bg-[#FFFBFA] cursor-pointer"
                      >
                        {item.checked ? (
                          <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C3C]" aria-hidden="true" />
                        ) : (
                          <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7A84]" aria-hidden="true" />
                        )}
                        <span
                          className={`leading-relaxed ${
                            item.checked ? 'text-[#6E4A56] line-through' : 'text-[#3B0A1A]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
