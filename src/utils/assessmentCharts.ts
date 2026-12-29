import type {
  ApplicabilityStatus,
  ChecklistItemState,
  ComplianceAssessment,
} from '../types/compliance';

export interface StatusSegment {
  status: ApplicabilityStatus;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface PhaseBar {
  phase: 1 | 2 | 3 | 4;
  label: string;
  count: number;
  applicableCount: number;
}

export interface CategoryBar {
  category: string;
  count: number;
}

export interface AssessmentChartData {
  totalRequirements: number;
  activeCount: number;
  documentReadiness: {
    ready: number;
    total: number;
    percentage: number;
  };
  statusSegments: StatusSegment[];
  phaseBars: PhaseBar[];
  categoryBars: CategoryBar[];
  feeCoverage: {
    verifiedCount: number;
    unverifiedCount: number;
    verifiedPct: number;
  };
}

const PHASE_NAMES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Foundation',
  2: 'Tax & Identity',
  3: 'Sector & Premises',
  4: 'Growth',
};

/**
 * Pure chart computation module transforming a ComplianceAssessment and
 * Document Checklist into factual, non-fabricated visualization data.
 */
export function computeAssessmentChartData(
  assessment: ComplianceAssessment,
  checklist: ChecklistItemState[]
): AssessmentChartData {
  const reqs = assessment.requirements;
  const totalRequirements = reqs.length;

  const readyDocs = checklist.filter((c) => c.checked).length;
  const totalDocs = checklist.length;
  const docPct = totalDocs > 0 ? Math.round((readyDocs / totalDocs) * 100) : 0;

  const applicableCount = reqs.filter((r) => r.status === 'Applicable').length;
  const potentialCount = reqs.filter((r) => r.status === 'Potentially applicable').length;
  const reviewCount = reqs.filter(
    (r) =>
      r.status === 'Verification required' ||
      r.status === 'Additional information required'
  ).length;
  const notApplicableCount = reqs.filter((r) => r.status === 'Not applicable').length;

  const pctOf = (count: number) =>
    totalRequirements > 0 ? Math.round((count / totalRequirements) * 100) : 0;

  const statusSegments: StatusSegment[] = [
    {
      status: 'Applicable',
      label: 'Applicable',
      count: applicableCount,
      percentage: pctOf(applicableCount),
      color: '#166534',
    },
    {
      status: 'Potentially applicable',
      label: 'Potentially Applicable',
      count: potentialCount,
      percentage: pctOf(potentialCount),
      color: '#D97706',
    },
    {
      status: 'Verification required',
      label: 'Needs Verification / Info',
      count: reviewCount,
      percentage: pctOf(reviewCount),
      color: '#B91C3C',
    },
    {
      status: 'Not applicable',
      label: 'Not Applicable',
      count: notApplicableCount,
      percentage: pctOf(notApplicableCount),
      color: '#D8C3CA',
    },
  ];

  const activeReqs = reqs.filter((r) => r.status !== 'Not applicable');

  const phaseBars: PhaseBar[] = ([1, 2, 3, 4] as const).map((phase) => {
    const inPhase = activeReqs.filter((r) => r.phase === phase);
    return {
      phase,
      label: PHASE_NAMES[phase],
      count: inPhase.length,
      applicableCount: inPhase.filter((r) => r.status === 'Applicable').length,
    };
  });

  const catMap = new Map<string, number>();
  for (const req of activeReqs) {
    const key = req.category || 'General';
    catMap.set(key, (catMap.get(key) ?? 0) + 1);
  }
  const categoryBars: CategoryBar[] = Array.from(catMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const verifiedCount = activeReqs.filter((r) => r.statutoryFeeVerified).length;
  const unverifiedCount = activeReqs.length - verifiedCount;
  const verifiedPct =
    activeReqs.length > 0 ? Math.round((verifiedCount / activeReqs.length) * 100) : 0;

  return {
    totalRequirements,
    activeCount: activeReqs.length,
    documentReadiness: {
      ready: readyDocs,
      total: totalDocs,
      percentage: docPct,
    },
    statusSegments,
    phaseBars,
    categoryBars,
    feeCoverage: {
      verifiedCount,
      unverifiedCount,
      verifiedPct,
    },
  };
}
