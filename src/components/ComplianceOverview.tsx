import {
  AlertTriangle,
  ArrowRight,
  Download,
  ExternalLink,
  FileDown,
  Mic,
  Printer,
} from 'lucide-react';
import type {
  BusinessProfile,
  ChecklistItemState,
  ComplianceAssessment,
  DashboardTab,
} from '../types/compliance';
import { ComplianceChartsPanel } from './ComplianceChartsPanel';
import { DisclaimerBanner } from './DisclaimerBanner';
import { StatusBadge } from './StatusBadge';

interface ComplianceOverviewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  checklist: ChecklistItemState[];
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenRequirement: (reqId: string) => void;
  onDownloadChecklistPdf: () => void;
  onExportJson: () => void;
  onPrintReport: () => void;
}

export function ComplianceOverview({
  profile,
  assessment,
  checklist,
  onNavigateTab,
  onOpenRequirement,
  onDownloadChecklistPdf,
  onExportJson,
  onPrintReport,
}: ComplianceOverviewProps) {
  const applicable = assessment.requirements.filter((r) => r.status === 'Applicable');
  const potential = assessment.requirements.filter((r) => r.status === 'Potentially applicable');
  const needsReview = assessment.requirements.filter(
    (r) => r.status === 'Verification required' || r.status === 'Additional information required'
  );
  const completedDocs = checklist.filter((c) => c.checked).length;
  const totalDocs = checklist.length;
  const docProgressPct = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Executive Profile Header */}
      <section className="rounded-2xl border border-[#EAD8DD] bg-white p-6 md:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-medium text-[#6E4A56]">
              {profile.categoryLabel} · {profile.city ? `${profile.city}, ` : ''}{profile.state} · {profile.ownershipType}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#3B0A1A]">
              {profile.businessName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6E4A56]">
              {assessment.summary}
            </p>
            <p className="mt-3 text-xs text-[#6E4A56]">
              Source Engine: <span className="font-medium text-[#3B0A1A]">{assessment.engineLabel}</span>
              {profile.isDemo ? ' · Preloaded Demo Business Profile' : ''}
            </p>
          </div>

          <div className="print:hidden flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onDownloadChecklistPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] bg-[#FDF2F4] px-3 py-2 text-xs font-medium text-[#3B0A1A] whitespace-nowrap transition-colors hover:bg-[#FCE8EC] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              title="Download JSON backup of your assessment"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] bg-white px-3 py-2 text-xs font-medium text-[#3B0A1A] whitespace-nowrap transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={onPrintReport}
              title="Print compliance summary"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC2C9] bg-white px-3 py-2 text-xs font-medium text-[#3B0A1A] whitespace-nowrap transition-colors hover:bg-[#FDF2F4] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('application')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C3C] px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#961530] cursor-pointer"
            >
              <span>Prepare Mock Draft</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Profile quick specs */}
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EAD8DD] pt-5 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-[#6E4A56]">Annual Turnover</dt>
            <dd className="mt-0.5 font-medium text-[#3B0A1A]">{profile.turnoverRange}</dd>
          </div>
          <div>
            <dt className="text-[#6E4A56]">Team Size</dt>
            <dd className="mt-0.5 font-mono font-medium text-[#3B0A1A] tabular-nums">
              {profile.employeeCount !== null ? `${profile.employeeCount} staff` : 'Not provided'}
            </dd>
          </div>
          <div>
            <dt className="text-[#6E4A56]">Premises</dt>
            <dd className="mt-0.5 font-medium text-[#3B0A1A]">{profile.premisesType}</dd>
          </div>
          <div>
            <dt className="text-[#6E4A56]">Activity Scope</dt>
            <dd className="mt-0.5 font-medium text-[#3B0A1A]">
              {profile.involvesFood
                ? profile.involvesManufacturing
                  ? 'Food · Manufacturing'
                  : 'Food · Kitchen / Service'
                : profile.involvesManufacturing
                  ? 'Non-food · Manufacturing'
                  : 'Service / Retail'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Factual Interactive Compliance Counters (no fake scores) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateTab('compliance')}
          className="layer-hover-lift rounded-xl border border-[#EAD8DD] bg-white p-5 text-left transition-colors hover:border-[#B91C3C] cursor-pointer"
        >
          <p className="text-xs text-[#6E4A56]">Applicable Registrations</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#3B0A1A] tabular-nums">
            {applicable.length}
          </p>
          <p className="mt-1 text-xs text-[#6E4A56]">
            +{potential.length} potentially applicable →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('compliance')}
          className="layer-hover-lift rounded-xl border border-[#EAD8DD] bg-white p-5 text-left transition-colors hover:border-[#B91C3C] cursor-pointer"
        >
          <p className="text-xs text-[#6E4A56]">Needs Verification / Info</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#881337] tabular-nums">
            {needsReview.length}
          </p>
          <p className="mt-1 text-xs text-[#6E4A56]">
            Confirm state/local authority rules →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('documents')}
          className="layer-hover-lift rounded-xl border border-[#EAD8DD] bg-white p-5 text-left transition-colors hover:border-[#B91C3C] cursor-pointer"
        >
          <p className="text-xs text-[#6E4A56]">Document Readiness</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#3B0A1A] tabular-nums">
            {completedDocs}/{totalDocs}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#FCE8EC]">
            <div
              className="h-full bg-[#B91C3C] transition-all duration-300"
              style={{ width: `${docProgressPct}%` }}
            />
          </div>
        </button>

        <div className="rounded-xl border border-[#EAD8DD] bg-white p-5">
          <p className="text-xs text-[#6E4A56]">Verified Statutory Fees</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#3B0A1A] tabular-nums">
            ₹{assessment.verifiedTotalFeeMin.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#6E4A56]">
            {assessment.unverifiedFeeCount > 0
              ? `Excludes ${assessment.unverifiedFeeCount} state-specific fee(s)`
              : 'All applicable fees verified'}
          </p>
        </div>
      </section>

      {/* Percentage Circles, Donut Breakdown, Phase Bar Graph & Category Column Graph */}
      <ComplianceChartsPanel
        assessment={assessment}
        checklist={checklist}
        onNavigateTab={onNavigateTab}
      />

      {/* Pending Info Alert */}
      {assessment.pendingInformation.length > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm text-[#3730A3]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Additional information required</p>
              <p className="text-xs">
                Pending details: {assessment.pendingInformation.join(', ')}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Priority Registrations Table + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#EAD8DD] bg-white p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[#3B0A1A]">
              Key registrations to review
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('compliance')}
              className="text-xs font-medium text-[#B91C3C] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              View all ({assessment.requirements.length}) →
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#EAD8DD]">
            {assessment.requirements
              .filter((r) => r.status !== 'Not applicable')
              .slice(0, 6)
              .map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenRequirement(req.id)}
                      className="text-left text-sm font-semibold text-[#3B0A1A] transition-colors hover:text-[#B91C3C] cursor-pointer"
                    >
                      {req.name}
                    </button>
                    <p className="mt-0.5 text-xs text-[#6E4A56]">
                      {req.category} · {req.statutoryFeeVerified ? req.statutoryFeeText.split('(')[0].trim() : 'Verification required'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={req.status} compact />
                    <a
                      href={req.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Open official portal for ${req.shortName}`}
                      className="text-[#6E4A56] transition-colors hover:text-[#B91C3C]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </section>

        <section className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#EAD8DD] bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#3B0A1A]">
              Quick tools
            </h2>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('voice')}
                className="flex w-full items-center justify-between rounded-xl border border-[#EAD8DD] bg-[#FDF2F4] px-4 py-3 text-left text-sm font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Mic className="h-4 w-4 text-[#B91C3C]" aria-hidden="true" />
                  <span>Voice Assistant (BN / HI / EN)</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#6E4A56]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('documents')}
                className="flex w-full items-center justify-between rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] px-4 py-3 text-left text-sm font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] cursor-pointer"
              >
                <span>Open Document Checklist</span>
                <ArrowRight className="h-4 w-4 text-[#6E4A56]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('roadmap')}
                className="flex w-full items-center justify-between rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] px-4 py-3 text-left text-sm font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] cursor-pointer"
              >
                <span>View Phased Roadmap</span>
                <ArrowRight className="h-4 w-4 text-[#6E4A56]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('assistant')}
                className="flex w-full items-center justify-between rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] px-4 py-3 text-left text-sm font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] cursor-pointer"
              >
                <span>Ask Contextual AI Assistant</span>
                <ArrowRight className="h-4 w-4 text-[#6E4A56]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <DisclaimerBanner compact />
        </section>
      </div>
    </div>
  );
}
