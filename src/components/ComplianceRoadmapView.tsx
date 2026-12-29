import { ExternalLink } from 'lucide-react';
import type { BusinessProfile, ComplianceAssessment } from '../types/compliance';
import { StatusBadge } from './StatusBadge';

interface ComplianceRoadmapViewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  onOpenRequirement: (reqId: string) => void;
}

const PHASE_DESCRIPTIONS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Establish your legal business identity and optional MSME recognition before opening commercial accounts.',
  2: 'Set up tax and state labour registrations triggered by your entity type, state, turnover, and team size.',
  3: 'Obtain premises-specific and sector licenses before launching live operations or accepting customer orders.',
  4: 'Optional growth incentives and ongoing workforce thresholds to track as your business scales.',
};

export function ComplianceRoadmapView({
  profile,
  assessment,
  onOpenRequirement,
}: ComplianceRoadmapViewProps) {
  const phases: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
          Personalised Compliance Roadmap
        </h1>
        <p className="mt-1 text-sm text-[#6E4A56]">
          Recommended filing sequence for <span className="font-medium text-[#3B0A1A]">{profile.businessName}</span> in {profile.city ? `${profile.city}, ` : ''}{profile.state}.
        </p>
      </div>

      {/* Interactive 4-phase quick jump summary */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {phases.map((phase) => {
          const items = assessment.requirements.filter(
            (r) => r.phase === phase && r.status !== 'Not applicable'
          );
          const shortTitle =
            items[0]?.phaseLabel.replace(/^Phase \d:\s*/, '') ??
            (phase === 1
              ? 'Foundation'
              : phase === 2
                ? 'Tax & Labour'
                : phase === 3
                  ? 'Licenses'
                  : 'Growth');
          return (
            <button
              key={`jump-${phase}`}
              type="button"
              disabled={items.length === 0}
              onClick={() => {
                const el = document.getElementById(`roadmap-phase-${phase}`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                items.length > 0
                  ? 'border-[#EAD8DD] bg-white hover:border-[#B91C3C] cursor-pointer'
                  : 'border-[#EAD8DD]/60 bg-[#FFFBFA]/60 opacity-60 cursor-default'
              }`}
            >
              <p className="font-mono text-[10px] font-semibold tracking-wider text-[#B91C3C]">
                PHASE 0{phase}
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-[#3B0A1A]">
                {shortTitle}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#6E4A56] tabular-nums">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </p>
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {phases.map((phase) => {
          const items = assessment.requirements.filter((r) => r.phase === phase && r.status !== 'Not applicable');
          if (items.length === 0) return null;

          return (
            <section
              key={phase}
              id={`roadmap-phase-${phase}`}
              className="scroll-mt-20 rounded-2xl border border-[#EAD8DD] bg-white p-6"
            >
              <div className="flex flex-col gap-1 border-b border-[#EAD8DD] pb-4">
                <p className="font-mono text-xs font-medium text-[#B91C3C]">PHASE 0{phase}</p>
                <h2 className="font-display text-xl font-semibold text-[#3B0A1A]">
                  {items[0].phaseLabel.replace(/^Phase \d:\s*/, '')}
                </h2>
                <p className="text-xs text-[#6E4A56]">{PHASE_DESCRIPTIONS[phase]}</p>
              </div>

              <div className="mt-4 divide-y divide-[#EAD8DD]">
                {items.map((req, idx) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#DCC2C9] bg-[#FDF2F4] font-mono text-xs font-medium text-[#3B0A1A] tabular-nums">
                        {idx + 1}
                      </span>
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenRequirement(req.id)}
                          className="text-left text-sm font-semibold text-[#3B0A1A] transition-colors hover:text-[#B91C3C] cursor-pointer"
                        >
                          {req.name}
                        </button>
                        <p className="mt-1 text-xs leading-relaxed text-[#6E4A56]">
                          {req.processingInfo}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#6E4A56]">
                          <span>
                            Fee:{' '}
                            <span className="font-medium text-[#3B0A1A]">
                              {req.statutoryFeeVerified ? req.statutoryFeeText.split('(')[0].trim() : 'Verification required'}
                            </span>
                          </span>
                          <a
                            href={req.officialSourceUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 font-medium text-[#B91C3C] hover:underline"
                          >
                            <span>Portal</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 pl-9 sm:pl-0">
                      <StatusBadge status={req.status} compact />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
