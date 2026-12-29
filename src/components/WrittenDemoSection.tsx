import { ArrowRight, CheckSquare, ExternalLink, FileText, Landmark, Route } from 'lucide-react';
import type { AppStrings } from '../data/translations';
import { StatusBadge } from './StatusBadge';

interface WrittenDemoSectionProps {
  strings: AppStrings['demo'];
  onStartOwn: () => void;
}

const DEMO_QA = [
  {
    q: 'Business name & ownership structure?',
    a: "Mussy's Kitchen · Sole Proprietorship",
  },
  {
    q: 'Operating state & municipal area?',
    a: 'Kolkata, West Bengal (KMC jurisdiction)',
  },
  {
    q: 'What kind of food handling is involved?',
    a: 'Cloud kitchen / Delivery only (via food aggregators & direct local orders)',
  },
  {
    q: 'Expected annual turnover & team size?',
    a: 'Below ₹12 lakh · 4 staff members',
  },
  {
    q: 'Premises & commercial cooking equipment?',
    a: 'Rented commercial space · Commercial LPG / kitchen exhaust',
  },
  {
    q: 'Imports or exports planned?',
    a: 'No (purely domestic sales — DGFT IEC skipped automatically)',
  },
];

const DEMO_PATHWAY = [
  {
    name: 'FSSAI Basic Registration',
    status: 'Applicable' as const,
    fee: '₹100 / year',
    source: 'https://foscos.fssai.gov.in',
    sourceLabel: 'foscos.fssai.gov.in',
    why: 'Mandatory food safety approval for food businesses up to ₹12 lakh annual turnover.',
  },
  {
    name: 'Municipal Trade License (KMC Certificate of Enlistment)',
    status: 'Applicable' as const,
    fee: 'Verification required',
    source: 'https://www.kmcgov.in',
    sourceLabel: 'kmcgov.in',
    why: 'Required for commercial trade operations inside Kolkata Municipal Corporation limits.',
  },
  {
    name: 'Shops & Establishments Registration',
    status: 'Applicable' as const,
    fee: 'Verification required',
    source: 'https://www.nsws.gov.in',
    sourceLabel: 'nsws.gov.in',
    why: 'Applicable to commercial establishments employing 4 staff in West Bengal.',
  },
  {
    name: 'Professional Tax (PTEC / PTRC)',
    status: 'Applicable' as const,
    fee: 'Verification required',
    source: 'https://wbptax.gov.in',
    sourceLabel: 'wbptax.gov.in',
    why: 'Levied under West Bengal state law on professions, trades, and salaried employees.',
  },
  {
    name: 'GST Registration',
    status: 'Potentially applicable' as const,
    fee: '₹0 (official portal)',
    source: 'https://www.gst.gov.in',
    sourceLabel: 'gst.gov.in',
    why: 'Below ₹20 lakh service threshold; verify food-aggregator onboarding requirements.',
  },
  {
    name: 'Udyam / MSME Registration',
    status: 'Potentially applicable' as const,
    fee: '₹0 (free on portal)',
    source: 'https://udyamregistration.gov.in',
    sourceLabel: 'udyamregistration.gov.in',
    why: 'Voluntary registration for MSME credit, tender, and delayed-payment benefits.',
  },
  {
    name: 'Pollution Control Board (WBPCB) & Fire Safety NOC',
    status: 'Verification required' as const,
    fee: 'Verification required',
    source: 'https://www.wbpcb.gov.in',
    sourceLabel: 'wbpcb.gov.in',
    why: 'Confirm exhaust, floor area, and commercial LPG thresholds with local authorities.',
  },
  {
    name: 'MCA Incorporation / DGFT IEC / EPFO',
    status: 'Not applicable' as const,
    fee: 'Not needed at launch',
    source: 'https://www.mca.gov.in',
    sourceLabel: 'mca.gov.in',
    why: 'Sole Proprietorship, domestic only, and fewer than 10 employees.',
  },
];

const DEMO_DOCS = [
  'Passport-size photograph of proprietor',
  'Government photo ID (Aadhaar / PAN / Voter ID)',
  'Rent / lease agreement for South Kolkata premises',
  'Landlord No Objection Certificate (NOC)',
  'Latest electricity bill / municipal property receipt',
  'Cancelled cheque & business bank account IFSC',
  'Signed FoSCoS Form A declaration & food category list',
  'Employee list with roles & working hours (4 staff)',
];

const DEMO_ROADMAP = [
  { phase: 'Phase 01', label: 'Foundation', text: 'Prepare proprietor PAN, bank account, and optional free Udyam MSME registration.' },
  { phase: 'Phase 02', label: 'Tax & Labour', text: 'Apply for West Bengal Shops & Establishments, Professional Tax (PTEC/PTRC), and verify GST need.' },
  { phase: 'Phase 03', label: 'Premises & Food Safety', text: 'Secure FSSAI Basic Registration (₹100/yr) and KMC Certificate of Enlistment before accepting orders.' },
  { phase: 'Phase 04', label: 'Safety Verification', text: 'Check WBPCB exhaust guidance and State Fire Services applicability based on unit area and LPG setup.' },
];

export function WrittenDemoSection({ strings, onStartOwn }: WrittenDemoSectionProps) {
  return (
    <section
      id="demo-walkthrough"
      className="relative overflow-hidden border-y border-[#EAD8DD] bg-[#FFFBFA]/68 py-20"
    >
      {/* Subtle layered backdrop panel */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(252,232,236,0.72) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#B91C3C]">
              {strings.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-balance sm:text-4xl">
              {strings.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E4A56]">
              {strings.subtitle}
            </p>
            <p className="mt-2 text-xs font-medium text-[#5A1E31]">
              {strings.caseLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartOwn}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C3C] px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#961530] cursor-pointer self-start lg:self-auto"
          >
            <span>{strings.startOwnCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Multi-layer fanned 3-sheet dossier stack */}
        <div className="relative mt-12">
          {/* Decorative back sheet 1 (tilted left) */}
          <div
            className="pointer-events-none absolute -inset-x-1 top-5 -bottom-5 hidden -rotate-1 rounded-3xl border border-[#E2C2CB] bg-[#F8DFE6]/80 shadow-layer-sm md:block"
            aria-hidden="true"
          />
          {/* Decorative back sheet 2 (tilted right) */}
          <div
            className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 hidden rotate-[0.8deg] rounded-3xl border border-[#E9D1D7] bg-[#FDF2F4] shadow-layer-sm md:block"
            aria-hidden="true"
          />
          {/* Primary foreground dossier */}
          <div className="shadow-layer-lg relative rounded-3xl border border-[#DCC2C9] bg-white p-6 md:p-10 space-y-10">
            {/* Step 1: Business Description */}
            <div className="border-b border-[#EAD8DD] pb-8">
              <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                {strings.steps.descriptionTitle}
              </h3>
              <blockquote className="mt-3 rounded-xl border border-[#EAD8DD] bg-[#FDF2F4]/70 px-5 py-4 text-sm italic leading-relaxed text-[#3B0A1A]">
                &ldquo;I want to start a delivery-only cloud kitchen in South Kolkata called Mussy&apos;s Kitchen preparing home-style Bengali and North Indian meal boxes, selling primarily through online food aggregators and direct local orders.&rdquo;
              </blockquote>
            </div>

            {/* Step 2: Adaptive Questions & Answers */}
            <div className="border-b border-[#EAD8DD] pb-8">
              <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                {strings.steps.questionsTitle}
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DEMO_QA.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] p-4"
                  >
                    <dt className="text-xs font-medium text-[#6E4A56]">{item.q}</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#3B0A1A]">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Step 3: Regulatory Pathway Table */}
            <div className="border-b border-[#EAD8DD] pb-8">
              <div className="flex items-center gap-2">
                <Landmark className="h-5 w-5 text-[#B91C3C]" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                  {strings.steps.pathwayTitle}
                </h3>
              </div>
              <div className="mt-4 overflow-x-auto rounded-xl border border-[#EAD8DD]">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="bg-[#FDF2F4] text-xs font-semibold text-[#5A1E31]">
                    <tr>
                      <th className="px-4 py-3">Registration / Approval</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Statutory Fee</th>
                      <th className="px-4 py-3">Official Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAD8DD]">
                    {DEMO_PATHWAY.map((row) => (
                      <tr key={row.name} className="align-top hover:bg-[#FFFBFA]">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-[#3B0A1A]">{row.name}</p>
                          <p className="mt-0.5 text-xs text-[#6E4A56]">{row.why}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={row.status} compact />
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-[#3B0A1A] tabular-nums whitespace-nowrap">
                          {row.fee}
                        </td>
                        <td className="px-4 py-3.5">
                          <a
                            href={row.source}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#B91C3C] hover:underline whitespace-nowrap"
                          >
                            <span>{row.sourceLabel}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Steps 4 & 5 side by side */}
            <div className="grid gap-8 border-b border-[#EAD8DD] pb-8 lg:grid-cols-2">
              <div>
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5 text-[#B91C3C]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                    {strings.steps.checklistTitle}
                  </h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-[#3B0A1A]">
                  {DEMO_DOCS.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-start gap-2.5 border-b border-[#EAD8DD]/70 pb-2 text-xs leading-relaxed sm:text-sm"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#B91C3C] shrink-0" aria-hidden="true" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#B91C3C]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                    {strings.steps.draftTitle}
                  </h3>
                </div>
                <div className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2]/70 p-5 text-xs leading-relaxed text-[#3B0A1A] space-y-2">
                  <p className="font-mono font-semibold text-[#B91C3C]">
                    DRAFT PREPARATION COPY — NOT AN OFFICIAL SUBMISSION
                  </p>
                  <p><strong>Category:</strong> FSSAI Basic Registration (Form A)</p>
                  <p><strong>Business Name:</strong> Mussy&apos;s Kitchen</p>
                  <p><strong>Applicant:</strong> Ananya Chatterjee (Sole Proprietor)</p>
                  <p><strong>Jurisdiction:</strong> Kolkata, West Bengal (Rented commercial space)</p>
                  <p><strong>Reference Fee:</strong> ₹100/year (verify current slab on foscos.fssai.gov.in)</p>
                  <p><strong>Next Action:</strong> Upload premises proof, photo ID, and signed declaration directly on the official FoSCoS portal.</p>
                </div>
              </div>
            </div>

            {/* Step 6: Final Roadmap */}
            <div>
              <div className="flex items-center gap-2">
                <Route className="h-5 w-5 text-[#B91C3C]" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                  {strings.steps.roadmapTitle}
                </h3>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DEMO_ROADMAP.map((phase) => (
                  <div
                    key={phase.phase}
                    className="rounded-xl border border-[#EAD8DD] bg-[#FDF2F4]/60 p-4"
                  >
                    <p className="font-mono text-xs font-medium text-[#B91C3C]">{phase.phase}</p>
                    <p className="mt-1 font-display text-base font-semibold text-[#3B0A1A]">
                      {phase.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6E4A56]">
                      {phase.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
