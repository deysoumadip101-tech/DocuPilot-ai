import { jsPDF } from 'jspdf';
import { MANDATORY_DISCLAIMER } from '../data/knowledgeBase';
import type {
  BusinessProfile,
  ChecklistItemState,
  ComplianceAssessment,
  MockApplicationDraft,
} from '../types/compliance';

const BURGUNDY = [59, 10, 26] as const;
const CRIMSON = [185, 28, 60] as const;
const MUTED = [110, 74, 86] as const;
const LINE = [234, 216, 221] as const;

function drawHeader(doc: jsPDF, title: string, subtitle: string, badge?: string): number {
  doc.setFillColor(...BURGUNDY);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('DocuPilot', 14, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Your Business. Every Rule. One Smart Guide.', 14, 18);

  if (badge) {
    doc.setFillColor(...CRIMSON);
    doc.roundedRect(142, 7, 54, 10, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(badge, 169, 13.5, { align: 'center' });
  }

  let y = 38;
  doc.setTextColor(...BURGUNDY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 14, y);
  y += 6;

  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const subLines = doc.splitTextToSize(subtitle, 182);
  doc.text(subLines, 14, y);
  y += subLines.length * 4.5 + 4;

  doc.setDrawColor(...LINE);
  doc.line(14, y, 196, y);
  return y + 7;
}

function drawFooter(doc: jsPDF): void {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LINE);
    doc.line(14, 276, 196, 276);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    const lines = doc.splitTextToSize(MANDATORY_DISCLAIMER, 164);
    doc.text(lines, 14, 281);
    doc.text(`Page ${i} of ${pageCount}`, 196, 285, { align: 'right' });
  }
}

function ensureSpace(doc: jsPDF, y: number, needed = 18): number {
  if (y + needed > 268) {
    doc.addPage();
    return 20;
  }
  return y;
}

export function downloadChecklistPdf(
  profile: BusinessProfile,
  assessment: ComplianceAssessment,
  checklist: ChecklistItemState[]
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = drawHeader(
    doc,
    'Personalised Document Checklist',
    `${profile.businessName} · ${profile.categoryLabel} · ${profile.city}, ${profile.state} · ${profile.ownershipType}`,
    'PREPARATION GUIDE'
  );

  const completed = checklist.filter((c) => c.checked).length;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...BURGUNDY);
  doc.text(
    `Checklist Progress: ${completed} of ${checklist.length} documents ready   |   Turnover: ${profile.turnoverRange}   |   Staff: ${profile.employeeCount ?? 'Unspecified'}`,
    14,
    y
  );
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(`Assessment mode: ${assessment.engineLabel}`, 14, y);
  y += 8;

  // Group by requirementId
  const groups = new Map<string, ChecklistItemState[]>();
  for (const item of checklist) {
    const existing = groups.get(item.requirementId) ?? [];
    existing.push(item);
    groups.set(item.requirementId, existing);
  }

  for (const [reqId, items] of groups.entries()) {
    const req = assessment.requirements.find((r) => r.id === reqId);
    y = ensureSpace(doc, y, 22);

    doc.setFillColor(253, 242, 244);
    doc.rect(14, y - 4, 182, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BURGUNDY);
    doc.text(req ? `${req.name} (${req.status})` : items[0].requirementName, 17, y + 1.5);
    y += 9;

    if (req) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(`Official Portal: ${req.officialSourceUrl}  ·  Fee: ${req.statutoryFeeVerified ? req.statutoryFeeText : 'Verification required'}`, 17, y);
      y += 5.5;
    }

    for (const item of items) {
      y = ensureSpace(doc, y, 10);
      doc.setDrawColor(...BURGUNDY);
      doc.rect(17, y - 3, 3.2, 3.2);
      if (item.checked) {
        doc.setFillColor(...CRIMSON);
        doc.rect(17.6, y - 2.4, 2, 2, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...BURGUNDY);
      const wrapped = doc.splitTextToSize(item.label, 168);
      doc.text(wrapped, 23, y);
      y += wrapped.length * 4.5 + 1.8;
    }
    y += 4;
  }

  drawFooter(doc);
  const safeName = (profile.businessName || 'business').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`docupilot-checklist-${safeName}.pdf`);
}

export function downloadMockApplicationPdf(draft: MockApplicationDraft): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = drawHeader(
    doc,
    'Mock Application Draft',
    `${draft.registrationCategory} · ${draft.authority}`,
    'DRAFT — NOT FILED'
  );

  // Clear draft warning box
  doc.setFillColor(255, 241, 242);
  doc.setDrawColor(...CRIMSON);
  doc.rect(14, y, 182, 13, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...CRIMSON);
  doc.text('IMPORTANT: DRAFT PREPARATION COPY — NOT AN OFFICIAL GOVERNMENT SUBMISSION', 18, y + 5.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...BURGUNDY);
  doc.text(`This draft has NOT been submitted to any government portal. File directly at ${draft.officialPortalUrl}.`, 18, y + 9.8);
  y += 20;

  const section = (heading: string, rows: Array<[string, string]>) => {
    y = ensureSpace(doc, y, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...BURGUNDY);
    doc.text(heading, 14, y);
    y += 3;
    doc.setDrawColor(...LINE);
    doc.line(14, y, 196, y);
    y += 5.5;

    for (const [k, v] of rows) {
      y = ensureSpace(doc, y, 10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(k, 14, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...BURGUNDY);
      const wrapped = doc.splitTextToSize(v || '—', 132);
      doc.text(wrapped, 62, y);
      y += Math.max(wrapped.length * 4.5, 5.5) + 1.2;
    }
    y += 4;
  };

  section('1. Business & Applicant Details', [
    ['Business / Trade Name', draft.businessName],
    ['Applicant Name', draft.applicantName],
    ['Email Address', draft.applicantEmail || 'Not provided'],
    ['Phone Number', draft.applicantPhone || 'Not provided'],
    ['Location', `${draft.city}, ${draft.state}`],
    ['Ownership Type', draft.ownershipType],
    ['Premises Type', draft.premisesType],
    ['Annual Turnover Range', draft.turnoverRange],
    ['Employee Count', draft.employeeCount],
    ['Business Activities', draft.businessActivities],
  ]);

  if (draft.missingInformation.length > 0) {
    y = ensureSpace(doc, y, 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...CRIMSON);
    doc.text('2. Missing Information to Complete Before Filing', 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BURGUNDY);
    for (const item of draft.missingInformation) {
      y = ensureSpace(doc, y, 7);
      doc.text(`• ${item}`, 18, y);
      y += 5;
    }
    y += 4;
  }

  y = ensureSpace(doc, y, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...BURGUNDY);
  doc.text('3. Supporting Document Checklist', 14, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  for (const docLine of draft.supportingDocuments) {
    y = ensureSpace(doc, y, 7);
    const wrapped = doc.splitTextToSize(`• ${docLine}`, 176);
    doc.text(wrapped, 18, y);
    y += wrapped.length * 4.5 + 1;
  }
  y += 4;

  y = ensureSpace(doc, y, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...BURGUNDY);
  doc.text('4. Recommended Next Steps', 14, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  draft.nextSteps.forEach((step, idx) => {
    y = ensureSpace(doc, y, 8);
    const wrapped = doc.splitTextToSize(`${idx + 1}. ${step}`, 176);
    doc.text(wrapped, 18, y);
    y += wrapped.length * 4.5 + 1.2;
  });

  if (draft.additionalNotes) {
    y = ensureSpace(doc, y, 14);
    y += 3;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    const noteLines = doc.splitTextToSize(`Notes: ${draft.additionalNotes}`, 182);
    doc.text(noteLines, 14, y);
  }

  drawFooter(doc);
  const safeName = (draft.businessName || 'draft').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`docupilot-mock-draft-${safeName}.pdf`);
}
