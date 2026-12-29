import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  ChecklistItemState,
  ComplianceAssessment,
  DashboardTab,
} from '../types/compliance';
import { computeAssessmentChartData } from '../utils/assessmentCharts';

interface ComplianceChartsPanelProps {
  assessment: ComplianceAssessment;
  checklist: ChecklistItemState[];
  onNavigateTab: (tab: DashboardTab) => void;
}

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Interactive SVG visualization panel displaying factual compliance results:
 * - Document Readiness Percentage Circle
 * - Applicability Status Multi-Segment Donut Chart
 * - Fee Verification Percentage Ring
 * - Registrations by Phase Horizontal Bar Graph
 * - Active Registrations by Category Column Graph
 */
export function ComplianceChartsPanel({
  assessment,
  checklist,
  onNavigateTab,
}: ComplianceChartsPanelProps) {
  const charts = useMemo(
    () => computeAssessmentChartData(assessment, checklist),
    [assessment, checklist]
  );

  const docStrokeOffset =
    CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, charts.documentReadiness.percentage / 100)));

  const feeStrokeOffset =
    CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, charts.feeCoverage.verifiedPct / 100)));

  // Precompute sequential SVG dash offsets for the status donut chart
  const donutSegments = useMemo(() => {
    const total = Math.max(1, charts.totalRequirements);
    let cumulative = 0;
    return charts.statusSegments
      .filter((s) => s.count > 0)
      .map((seg) => {
        const fraction = seg.count / total;
        const length = fraction * CIRCUMFERENCE;
        const offset = -(cumulative * CIRCUMFERENCE);
        cumulative += fraction;
        return { ...seg, length, offset };
      });
  }, [charts]);

  const maxPhaseCount = Math.max(1, ...charts.phaseBars.map((p) => p.count));
  const maxCategoryCount = Math.max(1, ...charts.categoryBars.map((c) => c.count));

  return (
    <section
      aria-label="Compliance plan results visual analytics"
      className="space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B0A1A]">
            Visual Compliance Snapshot
          </h2>
          <p className="text-xs text-[#6E4A56]">
            Live percentages and breakdown charts based directly on your assessment results.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('roadmap')}
          className="print:hidden hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#B91C3C] hover:underline cursor-pointer"
        >
          <span>Open Roadmap</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Row 1: Percentage Circles (Donut Gauges) */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Circle 1: Applicability Breakdown Multi-Segment Donut */}
        <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5 md:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center self-center">
              <svg
                viewBox="0 0 112 112"
                className="h-32 w-32 -rotate-90"
                role="img"
                aria-label={`Applicability breakdown across ${charts.totalRequirements} evaluated registrations`}
              >
                <circle
                  cx="56"
                  cy="56"
                  r={RADIUS}
                  fill="none"
                  stroke="#FCE8EC"
                  strokeWidth="12"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.status}
                    cx="56"
                    cy="56"
                    r={RADIUS}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={`${seg.length} ${CIRCUMFERENCE}`}
                    strokeDashoffset={seg.offset}
                    strokeLinecap="butt"
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-semibold text-[#3B0A1A] tabular-nums">
                  {charts.totalRequirements > 0
                    ? `${Math.round((charts.activeCount / charts.totalRequirements) * 100)}%`
                    : '0%'}
                </span>
                <span className="text-[10px] font-medium text-[#6E4A56]">
                  Active rules
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              <p className="text-xs font-semibold tracking-wide text-[#3B0A1A] uppercase">
                Applicability Distribution ({charts.totalRequirements} Checked)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {charts.statusSegments.map((seg) => (
                  <button
                    key={seg.status}
                    type="button"
                    onClick={() => onNavigateTab('compliance')}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] px-3 py-2 text-left transition-colors hover:border-[#B91C3C] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs text-[#3B0A1A]">
                        {seg.label}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#3B0A1A] tabular-nums">
                      {seg.count} <span className="font-normal text-[#6E4A56]">({seg.percentage}%)</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Circle 2 & 3 Stacked: Document Readiness % + Fee Transparency % */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
          <button
            type="button"
            onClick={() => onNavigateTab('documents')}
            className="layer-hover-lift flex items-center gap-3.5 rounded-2xl border border-[#EAD8DD] bg-white p-4 text-left hover:border-[#B91C3C] cursor-pointer"
          >
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 112 112"
                className="h-16 w-16 -rotate-90"
                role="img"
                aria-label={`Document readiness ${charts.documentReadiness.percentage} percent`}
              >
                <circle
                  cx="56"
                  cy="56"
                  r={RADIUS}
                  fill="none"
                  stroke="#FCE8EC"
                  strokeWidth="12"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={RADIUS}
                  fill="none"
                  stroke="#B91C3C"
                  strokeWidth="12"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={docStrokeOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-xs font-semibold text-[#3B0A1A] tabular-nums">
                {charts.documentReadiness.percentage}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#3B0A1A]">
                Document Readiness
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#6E4A56] tabular-nums">
                {charts.documentReadiness.ready}/{charts.documentReadiness.total} ready
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('compliance')}
            className="layer-hover-lift flex items-center gap-3.5 rounded-2xl border border-[#EAD8DD] bg-white p-4 text-left hover:border-[#B91C3C] cursor-pointer"
          >
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 112 112"
                className="h-16 w-16 -rotate-90"
                role="img"
                aria-label={`Verified statutory fee coverage ${charts.feeCoverage.verifiedPct} percent`}
              >
                <circle
                  cx="56"
                  cy="56"
                  r={RADIUS}
                  fill="none"
                  stroke="#FEF3C7"
                  strokeWidth="12"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={RADIUS}
                  fill="none"
                  stroke="#138808"
                  strokeWidth="12"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={feeStrokeOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-xs font-semibold text-[#3B0A1A] tabular-nums">
                {charts.feeCoverage.verifiedPct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#3B0A1A]">
                Verified Fees
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#6E4A56] tabular-nums">
                {charts.feeCoverage.verifiedCount} verified · {charts.feeCoverage.unverifiedCount} local
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Row 2: Horizontal Bar Graph (Phases) + Vertical Column Graph (Categories) */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Horizontal Phase Bar Chart */}
        <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wide text-[#3B0A1A] uppercase">
              Registrations by Phase
            </p>
            <span className="font-mono text-[11px] text-[#6E4A56] tabular-nums">
              {charts.activeCount} active
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {charts.phaseBars.map((bar) => {
              const totalWidthPct = Math.round((bar.count / maxPhaseCount) * 100);
              const applicableWidthPct =
                bar.count > 0 ? Math.round((bar.applicableCount / bar.count) * 100) : 0;

              return (
                <button
                  key={bar.phase}
                  type="button"
                  onClick={() => onNavigateTab('roadmap')}
                  className="block w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#3B0A1A] group-hover:text-[#B91C3C]">
                      <span className="font-mono text-[#B91C3C]">P{bar.phase}</span> · {bar.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#6E4A56] tabular-nums">
                      {bar.count} {bar.count === 1 ? 'item' : 'items'}
                      {bar.applicableCount > 0 ? ` (${bar.applicableCount} direct)` : ''}
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#FDF2F4]">
                    <div
                      className="h-full overflow-hidden rounded-full bg-[#F5C5D1] transition-all duration-500"
                      style={{ width: `${bar.count > 0 ? Math.max(8, totalWidthPct) : 0}%` }}
                    >
                      <div
                        className="h-full rounded-full bg-[#B91C3C] transition-all duration-500"
                        style={{ width: `${applicableWidthPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[#6E4A56]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B91C3C]" aria-hidden="true" />
              Direct applicable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5C5D1]" aria-hidden="true" />
              Potential / needs verification
            </span>
          </div>
        </div>

        {/* Vertical Column Chart by Category */}
        <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wide text-[#3B0A1A] uppercase">
              Active Rules by Category
            </p>
            <span className="font-mono text-[11px] text-[#6E4A56]">
              Top {charts.categoryBars.length}
            </span>
          </div>

          {charts.categoryBars.length === 0 ? (
            <p className="mt-8 text-center text-xs text-[#6E4A56]">
              No active registrations to display.
            </p>
          ) : (
            <div className="mt-5 flex h-40 items-end justify-between gap-2.5 px-1">
              {charts.categoryBars.map((col, idx) => {
                const heightPct = Math.max(18, Math.round((col.count / maxCategoryCount) * 100));
                const barColors = [
                  '#B91C3C',
                  '#D97706',
                  '#3B0A1A',
                  '#138808',
                  '#961530',
                  '#6E4A56',
                ];
                return (
                  <button
                    key={col.category}
                    type="button"
                    onClick={() => onNavigateTab('compliance')}
                    title={`${col.category}: ${col.count}`}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 group cursor-pointer"
                  >
                    <span className="font-mono text-xs font-semibold text-[#3B0A1A] tabular-nums">
                      {col.count}
                    </span>
                    <div
                      className="w-full max-w-[44px] rounded-t-lg transition-all duration-500 group-hover:opacity-85"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: barColors[idx % barColors.length],
                      }}
                    />
                    <span className="w-full truncate text-center text-[10px] font-medium text-[#6E4A56] group-hover:text-[#3B0A1A]">
                      {col.category.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
