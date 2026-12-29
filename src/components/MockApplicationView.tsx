import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, FileDown, Pencil, Eye } from 'lucide-react';
import type {
  BusinessProfile,
  ChecklistItemState,
  ComplianceAssessment,
  MockApplicationDraft,
} from '../types/compliance';
import { buildMockApplicationDraft } from '../utils/complianceEngine';
import { downloadMockApplicationPdf } from '../utils/pdfGenerator';

interface MockApplicationViewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  checklist: ChecklistItemState[];
  initialRequirementId?: string | null;
}

export function MockApplicationView({
  profile,
  assessment,
  checklist,
  initialRequirementId,
}: MockApplicationViewProps) {
  const eligibleReqs = assessment.requirements.filter((r) => r.status !== 'Not applicable');
  const [selectedReqId, setSelectedReqId] = useState<string>(
    initialRequirementId && eligibleReqs.some((r) => r.id === initialRequirementId)
      ? initialRequirementId
      : eligibleReqs[0]?.id ?? assessment.requirements[0]?.id ?? ''
  );
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [draft, setDraft] = useState<MockApplicationDraft | null>(null);
  const [exportNotice, setExportNotice] = useState('');

  useEffect(() => {
    const req =
      assessment.requirements.find((r) => r.id === selectedReqId) ?? eligibleReqs[0];
    if (req) {
      setDraft(buildMockApplicationDraft(profile, req, checklist));
    }
  }, [selectedReqId, profile, assessment, checklist]);

  useEffect(() => {
    if (initialRequirementId && eligibleReqs.some((r) => r.id === initialRequirementId)) {
      setSelectedReqId(initialRequirementId);
    }
  }, [initialRequirementId]);

  if (!draft) {
    return null;
  }

  const updateField = <K extends keyof MockApplicationDraft>(
    key: K,
    value: MockApplicationDraft[K]
  ) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value, updatedAt: new Date().toISOString() } : prev));
  };

  const handleDownload = () => {
    downloadMockApplicationPdf(draft);
    setExportNotice('Draft PDF downloaded. Remember: this is a preparation draft, not an official submission.');
    window.setTimeout(() => setExportNotice(''), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
            Mock Application Generator
          </h1>
          <p className="mt-1 text-sm text-[#6E4A56]">
            Prepare, review, and export a structured application draft before filing directly on the official portal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#961530] cursor-pointer"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>Download Draft PDF</span>
        </button>
      </div>

      {/* Prominent draft disclaimer */}
      <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-sm text-[#881337]" role="alert">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">DRAFT — NOT AN OFFICIAL SUBMISSION</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              DocuPilot does not submit applications to any government department. Use this preparation copy to file directly at{' '}
              <a
                href={draft.officialPortalUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold underline"
              >
                {draft.officialPortalUrl}
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {exportNotice && (
        <p className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs font-medium text-[#166534]" role="status">
          {exportNotice}
        </p>
      )}

      {/* Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAD8DD] bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex-1 max-w-md">
          <label htmlFor="draft-category" className="block text-xs font-medium text-[#6E4A56]">
            Select Registration Category
          </label>
          <select
            id="draft-category"
            value={selectedReqId}
            onChange={(e) => setSelectedReqId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
          >
            {eligibleReqs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex rounded-lg bg-[#FDF2F4] p-1 self-start sm:self-end">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'edit' ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit Draft</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'preview' ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Edit Mode */}
      {mode === 'edit' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#EAD8DD] bg-white p-6 space-y-4 lg:col-span-8">
            <h2 className="font-display text-lg font-semibold text-[#3B0A1A]">
              Editable Draft Fields
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="draft-biz-name" className="block text-xs font-medium text-[#6E4A56]">
                  Business / Trade Name
                </label>
                <input
                  id="draft-biz-name"
                  type="text"
                  value={draft.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
              <div>
                <label htmlFor="draft-applicant" className="block text-xs font-medium text-[#6E4A56]">
                  Applicant / Proprietor Name
                </label>
                <input
                  id="draft-applicant"
                  type="text"
                  value={draft.applicantName}
                  onChange={(e) => updateField('applicantName', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
              <div>
                <label htmlFor="draft-email" className="block text-xs font-medium text-[#6E4A56]">
                  Email Address
                </label>
                <input
                  id="draft-email"
                  type="email"
                  value={draft.applicantEmail}
                  onChange={(e) => updateField('applicantEmail', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
              <div>
                <label htmlFor="draft-phone" className="block text-xs font-medium text-[#6E4A56]">
                  Mobile Number
                </label>
                <input
                  id="draft-phone"
                  type="tel"
                  value={draft.applicantPhone}
                  onChange={(e) => updateField('applicantPhone', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
              <div>
                <label htmlFor="draft-city" className="block text-xs font-medium text-[#6E4A56]">
                  City / Municipal Area
                </label>
                <input
                  id="draft-city"
                  type="text"
                  value={draft.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
              <div>
                <label htmlFor="draft-state" className="block text-xs font-medium text-[#6E4A56]">
                  State / UT
                </label>
                <input
                  id="draft-state"
                  type="text"
                  value={draft.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="draft-activities" className="block text-xs font-medium text-[#6E4A56]">
                Primary Business Activities
              </label>
              <textarea
                id="draft-activities"
                rows={3}
                value={draft.businessActivities}
                onChange={(e) => updateField('businessActivities', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
              />
            </div>

            <div>
              <label htmlFor="draft-notes" className="block text-xs font-medium text-[#6E4A56]">
                Additional Preparation Notes / Escalation Draft
              </label>
              <textarea
                id="draft-notes"
                rows={2}
                value={draft.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3 py-2 text-sm text-[#3B0A1A]"
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5">
              <h3 className="font-display text-base font-semibold text-[#3B0A1A]">
                Missing Information
              </h3>
              {draft.missingInformation.length === 0 ? (
                <p className="mt-2 text-xs text-[#166534]">
                  Core profile fields are complete.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-xs text-[#881337]">
                  {draft.missingInformation.map((m) => (
                    <li key={m}>• {m}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5">
              <h3 className="font-display text-base font-semibold text-[#3B0A1A]">
                Next Steps
              </h3>
              <ol className="mt-2 space-y-2 text-xs leading-relaxed text-[#6E4A56]">
                {draft.nextSteps.map((step, i) => (
                  <li key={step}>
                    <span className="font-mono font-medium text-[#3B0A1A]">{i + 1}. </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        /* Preview Mode */
        <article className="rounded-2xl border border-[#DCC2C9] bg-white p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAD8DD] pb-5">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#B91C3C]">
                DRAFT APPLICATION SUMMARY · NOT SUBMITTED
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#3B0A1A]">
                {draft.registrationCategory}
              </h2>
              <p className="mt-1 text-xs text-[#6E4A56]">{draft.authority}</p>
            </div>
            <a
              href={draft.officialPortalUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C3C] hover:underline"
            >
              <span>Official Filing Portal</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#6E4A56]">Business Name</dt>
              <dd className="font-medium text-[#3B0A1A]">{draft.businessName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Applicant Name</dt>
              <dd className="font-medium text-[#3B0A1A]">{draft.applicantName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Contact</dt>
              <dd className="text-[#3B0A1A]">
                {draft.applicantEmail || '—'} · {draft.applicantPhone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Jurisdiction</dt>
              <dd className="text-[#3B0A1A]">
                {draft.city}, {draft.state}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Ownership &amp; Premises</dt>
              <dd className="text-[#3B0A1A]">
                {draft.ownershipType} · {draft.premisesType}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Turnover &amp; Staff</dt>
              <dd className="text-[#3B0A1A]">
                {draft.turnoverRange} · {draft.employeeCount} staff
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#6E4A56]">Declared Activities</dt>
              <dd className="mt-0.5 text-[#3B0A1A]">{draft.businessActivities}</dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-[#EAD8DD] pt-5">
            <h3 className="text-xs font-semibold tracking-[0.1em] text-[#6E4A56]">
              SUPPORTING DOCUMENTS
            </h3>
            <ul className="mt-2 grid gap-1.5 text-sm text-[#3B0A1A] sm:grid-cols-2">
              {draft.supportingDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        </article>
      )}
    </div>
  );
}
