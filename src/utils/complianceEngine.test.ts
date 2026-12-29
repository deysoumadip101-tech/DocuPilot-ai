import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_BUSINESS_PROFILE } from '../data/demoProfile';
import {
  buildDocumentChecklist,
  buildMockApplicationDraft,
  detectLanguageFromText,
  evaluateComplianceAssessment,
  generateDemoContextualAnswer,
  getAdaptiveQuestionsForIntent,
  parseBusinessDescription,
} from './complianceEngine';
import { computeAssessmentChartData } from './assessmentCharts';
import { retrieveRelevantRegulations } from './ragRetriever';
import {
  normalizeUserEmail,
  removeHistoryEntry,
  sanitizeChecklistChecks,
  sanitizeHistoryEntries,
  upsertHistoryEntry,
} from './storage';

test('parseBusinessDescription detects cloud kitchen in Kolkata and IT company in Bengaluru accurately', () => {
  const intent = parseBusinessDescription('I want to start a cloud kitchen in Kolkata.');
  assert.equal(intent.category, 'cloud_kitchen');
  assert.equal(intent.state, 'West Bengal');
  assert.equal(intent.city, 'Kolkata');
  assert.equal(intent.involvesFood, true);
  assert.equal(intent.sellsViaPlatforms, true);

  const itIntent = parseBusinessDescription('I want to start a small IT company in Bengaluru.');
  assert.equal(itIntent.category, 'it_software');
  assert.equal(itIntent.state, 'Karnataka');
  assert.equal(itIntent.city, 'Bengaluru');
  assert.equal(itIntent.involvesFood, false);
});

test('adaptive questions exclude food questions for IT software company', () => {
  const itIntent = parseBusinessDescription('I want to start a small IT company in Bengaluru.');
  const foodIntent = parseBusinessDescription('I want to start a cloud kitchen in Kolkata.');

  const itQuestions = getAdaptiveQuestionsForIntent(itIntent);
  const foodQuestions = getAdaptiveQuestionsForIntent(foodIntent);

  assert.equal(itQuestions.some((q) => q.id === 'q-food-type'), false);
  assert.equal(itQuestions.some((q) => q.id === 'q-commercial-gas'), false);
  assert.equal(itQuestions.some((q) => q.id === 'q-import-export'), true);

  assert.equal(foodQuestions.some((q) => q.id === 'q-food-type'), true);
  assert.equal(foodQuestions.some((q) => q.id === 'q-commercial-gas'), true);
  assert.equal(foodQuestions.some((q) => q.id === 'q-platforms'), true);
});

test("Mussy's Kitchen demo assessment determines FSSAI Basic, Trade License, PT, and excludes MCA/IEC/EPFO", () => {
  const assessment = evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE, 'rule-engine-demo');
  const byId = (id: string) => assessment.requirements.find((r) => r.knowledgeId === id);

  assert.equal(byId('fssai-basic')?.status, 'Applicable');
  assert.equal(byId('fssai-basic')?.statutoryFeeNumeric, 100);
  assert.equal(byId('trade-license-municipal')?.status, 'Applicable');
  assert.equal(byId('professional-tax')?.status, 'Applicable');
  assert.equal(byId('entity-mca')?.status, 'Not applicable');
  assert.equal(byId('dgft-iec')?.status, 'Not applicable');
  assert.equal(byId('epfo-esic')?.status, 'Not applicable');
  assert.ok(assessment.verifiedTotalFeeMin >= 100);
  assert.ok(assessment.unverifiedFeeCount > 0);
});

test('Delhi clothing shop marks Professional Tax and FSSAI as Not applicable', () => {
  const assessment = evaluateComplianceAssessment({
    ...DEMO_BUSINESS_PROFILE,
    id: 'test-delhi-shop',
    businessName: 'Delhi Looms',
    category: 'retail_clothing',
    categoryLabel: 'Clothing & Apparel Retail',
    state: 'Delhi',
    city: 'New Delhi',
    involvesFood: false,
    involvesManufacturing: false,
    sellsViaPlatforms: false,
    turnoverRange: '₹40 lakh – ₹1.5 crore',
  });
  const byId = (id: string) => assessment.requirements.find((r) => r.knowledgeId === id);

  assert.equal(byId('fssai-basic')?.status, 'Not applicable');
  assert.equal(byId('professional-tax')?.status, 'Not applicable');
  assert.equal(byId('gst-registration')?.status, 'Applicable');
});

test('RAG retriever returns official https URLs with non-empty snippets', () => {
  const chunks = retrieveRelevantRegulations('cloud kitchen fssai license kolkata', DEMO_BUSINESS_PROFILE, 5);
  assert.ok(chunks.length >= 3);
  assert.ok(chunks.some((c) => c.entryId === 'fssai-basic' || c.entryId === 'fssai-state'));
  for (const chunk of chunks) {
    assert.ok(chunk.officialPortalUrl.startsWith('https://'));
    assert.ok(chunk.snippet.length > 20);
  }
});

test('checklist and mock application draft track missing details and unchecked items', () => {
  const assessment = evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE);
  const checklist = buildDocumentChecklist(assessment, {});
  assert.ok(checklist.length > 10);

  const fssaiReq = assessment.requirements.find((r) => r.knowledgeId === 'fssai-basic')!;
  const draft = buildMockApplicationDraft(
    { ...DEMO_BUSINESS_PROFILE, applicantPhone: '' },
    fssaiReq,
    checklist
  );
  assert.ok(draft.missingInformation.some((m) => m.toLowerCase().includes('mobile')));
  assert.ok(draft.supportingDocuments.length > 0);
  assert.equal(draft.officialPortalUrl, 'https://foscos.fssai.gov.in');
});

test('multilingual detector and Bengali cloud kitchen demo response', () => {
  assert.equal(detectLanguageFromText('Ami Kolkata te ekta cloud kitchen start korte chai.'), 'bn-IN');
  assert.equal(detectLanguageFromText('Mujhe Delhi mein dukan kholni hai'), 'hi-IN');
  assert.equal(detectLanguageFromText('What documents do I need?'), 'en-IN');

  const assessment = evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE);
  const reply = generateDemoContextualAnswer(
    'Ami Kolkata te ekta cloud kitchen start korte chai. Ki ki license lagbe?',
    DEMO_BUSINESS_PROFILE,
    assessment
  );
  assert.equal(reply.language, 'bn-IN');
  assert.ok(reply.content.includes('FSSAI'));
  assert.ok(reply.citations.length > 0);
});

test('packaged food manufacturing with imports triggers IEC, manufacturing food rules, and pollution check', () => {
  const assessment = evaluateComplianceAssessment({
    ...DEMO_BUSINESS_PROFILE,
    id: 'test-mfg-mh',
    businessName: 'Pune Harvest Foods',
    category: 'food_manufacturing',
    categoryLabel: 'Packaged Food Manufacturing',
    state: 'Maharashtra',
    city: 'Pune',
    ownershipType: 'Private Limited Company',
    involvesFood: true,
    foodPreparationType: 'Packaged food manufacturing',
    involvesManufacturing: true,
    involvesImportExport: true,
    turnoverRange: '₹1.5 crore – ₹20 crore',
  });
  const byId = (id: string) => assessment.requirements.find((r) => r.knowledgeId === id);

  assert.equal(byId('entity-mca')?.status, 'Applicable');
  assert.equal(byId('dgft-iec')?.status, 'Applicable');
  assert.equal(byId('gst-registration')?.status, 'Applicable');
  assert.notEqual(byId('pollution-pcb')?.status, 'Not applicable');
});

test('non-platform low-turnover service business marks GST as Potentially applicable rather than mandatory', () => {
  const assessment = evaluateComplianceAssessment({
    ...DEMO_BUSINESS_PROFILE,
    id: 'test-low-turnover',
    businessName: 'Studio Calm',
    category: 'beauty_salon',
    categoryLabel: 'Beauty Salon & Wellness',
    state: 'West Bengal',
    city: 'Howrah',
    involvesFood: false,
    involvesManufacturing: false,
    involvesImportExport: false,
    interstateSupply: false,
    sellsViaPlatforms: false,
    turnoverRange: 'Below ₹12 lakh',
  });
  const gst = assessment.requirements.find((r) => r.knowledgeId === 'gst-registration');
  assert.ok(gst && gst.status !== 'Applicable');
});

test('sanitizeChecklistChecks rejects invalid JSON shapes safely', () => {
  assert.deepEqual(sanitizeChecklistChecks(null), {});
  assert.deepEqual(sanitizeChecklistChecks([]), {});
  assert.deepEqual(sanitizeChecklistChecks('bad'), {});
  assert.deepEqual(
    sanitizeChecklistChecks({ doc1: true, doc2: false, doc3: 'yes', doc4: 1 }),
    { doc1: true, doc2: false }
  );
});

test('computeAssessmentChartData computes exact readiness percentage and phase counts', () => {
  const assessment = evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE, 'rule-engine-demo');
  const fullChecklist = buildDocumentChecklist(assessment, {});
  const partialChecks: Record<string, boolean> = {};
  for (let i = 0; i < 5; i += 1) {
    partialChecks[fullChecklist[i].id] = true;
  }
  const checklist = buildDocumentChecklist(assessment, partialChecks);
  const charts = computeAssessmentChartData(assessment, checklist);

  assert.equal(charts.totalRequirements, assessment.requirements.length);
  assert.equal(charts.documentReadiness.ready, 5);
  assert.equal(
    charts.documentReadiness.percentage,
    Math.round((5 / checklist.length) * 100)
  );
  const segSum = charts.statusSegments.reduce((acc, s) => acc + s.count, 0);
  assert.equal(segSum, assessment.requirements.length);
  const phaseSum = charts.phaseBars.reduce((acc, p) => acc + p.count, 0);
  assert.equal(phaseSum, charts.activeCount);
});

test('history helpers normalize emails, sanitize invalid records, upsert newest-first, and remove cleanly', () => {
  assert.equal(normalizeUserEmail('  Founder@DocuPilot.IN '), 'founder@docupilot.in');

  const assessment = evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE, 'rule-engine-demo');
  const older = {
    id: 'hist-1',
    userEmail: 'Founder@DocuPilot.IN',
    profile: { ...DEMO_BUSINESS_PROFILE, businessName: 'Older Kitchen' },
    assessment,
    checklistChecks: { a: true },
    chatMessages: [],
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  };
  const newer = {
    id: 'hist-2',
    userEmail: 'founder@docupilot.in',
    profile: { ...DEMO_BUSINESS_PROFILE, businessName: 'Newer Studio' },
    assessment,
    checklistChecks: { b: true },
    chatMessages: [],
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  };

  let list = sanitizeHistoryEntries([null, { id: 'broken' }, older, newer]);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'hist-2');
  assert.equal(list[1].userEmail, 'founder@docupilot.in');

  list = upsertHistoryEntry(list, {
    ...older,
    updatedAt: '2026-03-01T10:00:00.000Z',
    checklistChecks: { a: true, c: false },
  });
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'hist-1');
  assert.deepEqual(list[0].checklistChecks, { a: true, c: false });

  list = removeHistoryEntry(list, 'hist-1');
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'hist-2');
});
