export type AppRoute =
  | 'landing'
  | 'discover'
  | 'dashboard';

export type DashboardTab =
  | 'overview'
  | 'compliance'
  | 'documents'
  | 'roadmap'
  | 'voice'
  | 'application'
  | 'assistant'
  | 'history';

export type ApplicabilityStatus =
  | 'Applicable'
  | 'Potentially applicable'
  | 'Additional information required'
  | 'Verification required'
  | 'Not applicable';

export type BusinessCategory =
  | 'cloud_kitchen'
  | 'restaurant_food'
  | 'food_manufacturing'
  | 'retail_clothing'
  | 'it_software'
  | 'beauty_salon'
  | 'general_manufacturing'
  | 'ecommerce_trading'
  | 'professional_services';

export type OwnershipType =
  | 'Sole Proprietorship'
  | 'Partnership'
  | 'LLP'
  | 'Private Limited Company'
  | 'One Person Company'
  | 'Undecided';

export type TurnoverRange =
  | 'Below ₹12 lakh'
  | '₹12 lakh – ₹20 lakh'
  | '₹20 lakh – ₹40 lakh'
  | '₹40 lakh – ₹1.5 crore'
  | '₹1.5 crore – ₹20 crore'
  | 'Above ₹20 crore'
  | 'Unsure';

export type PremisesType =
  | 'Home-based'
  | 'Rented commercial space'
  | 'Owned commercial space'
  | 'Co-working / Shared kitchen'
  | 'Online / No fixed premises';

export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'bn-IN';

export interface BusinessProfile {
  id: string;
  businessName: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  description: string;
  category: BusinessCategory;
  categoryLabel: string;
  state: string;
  city: string;
  activities: string[];
  ownershipType: OwnershipType;
  employeeCount: number | null;
  turnoverRange: TurnoverRange;
  premisesType: PremisesType;
  involvesFood: boolean;
  foodPreparationType?: 'Cloud kitchen / Delivery only' | 'Dine-in restaurant' | 'Packaged food manufacturing' | 'Bakery / Catering' | 'Retail food sales' | 'Not applicable';
  involvesManufacturing: boolean;
  involvesImportExport: boolean;
  interstateSupply: boolean;
  sellsViaPlatforms: boolean;
  usesCommercialGasOrPower?: boolean;
  isDemo?: boolean;
  updatedAt: string;
}

export interface OfficialDocumentItem {
  id: string;
  label: string;
  note?: string;
  conditional?: string;
}

export interface RegulatoryKnowledgeEntry {
  id: string;
  name: string;
  shortName: string;
  category: string;
  authority: string;
  officialPortalUrl: string;
  sourceLabel: string;
  lastVerifiedDate: string;
  summary: string;
  eligibilityConditions: string[];
  statutoryFeeText: string;
  statutoryFeeNumeric: number | null;
  statutoryFeeVerified: boolean;
  processingInfo: string;
  phase: 1 | 2 | 3 | 4;
  phaseLabel: string;
  keywords: string[];
  states?: string[];
  applicableCategories?: BusinessCategory[];
  documents: OfficialDocumentItem[];
}

export interface ComplianceRequirement {
  id: string;
  knowledgeId: string;
  name: string;
  shortName: string;
  category: string;
  authority: string;
  status: ApplicabilityStatus;
  reasonForApplicability: string;
  plainLanguageExplanation: string;
  eligibilityConditions: string[];
  requiredDocuments: OfficialDocumentItem[];
  statutoryFeeText: string;
  statutoryFeeNumeric: number | null;
  statutoryFeeVerified: boolean;
  processingInfo: string;
  officialSourceUrl: string;
  sourceLabel: string;
  lastVerifiedDate: string;
  phase: 1 | 2 | 3 | 4;
  phaseLabel: string;
  missingFields?: string[];
  isSimulatedNotice?: string;
}

export interface RagRetrievedChunk {
  entryId: string;
  name: string;
  authority: string;
  officialPortalUrl: string;
  snippet: string;
  score: number;
  lastVerifiedDate: string;
}

export interface ComplianceAssessment {
  id: string;
  profileId: string;
  generatedAt: string;
  engineMode: 'gemini-rag' | 'rule-engine-demo';
  engineLabel: string;
  summary: string;
  requirements: ComplianceRequirement[];
  retrievedSources: RagRetrievedChunk[];
  verifiedTotalFeeMin: number;
  unverifiedFeeCount: number;
  pendingInformation: string[];
}

export interface DiscoveryQuestion {
  id: string;
  field: keyof BusinessProfile;
  prompt: string;
  helperText: string;
  inputType: 'text' | 'select' | 'number' | 'boolean' | 'multiselect';
  options?: { value: string; label: string; description?: string }[];
  required?: boolean;
  placeholder?: string;
}

export interface ChecklistItemState {
  id: string;
  requirementId: string;
  requirementName: string;
  label: string;
  note?: string;
  checked: boolean;
  requiredForStatus: ApplicabilityStatus;
}

export interface MockApplicationDraft {
  id: string;
  requirementId: string;
  registrationCategory: string;
  authority: string;
  officialPortalUrl: string;
  businessName: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  state: string;
  city: string;
  ownershipType: string;
  premisesType: string;
  turnoverRange: string;
  employeeCount: string;
  businessActivities: string;
  missingInformation: string[];
  supportingDocuments: string[];
  nextSteps: string[];
  additionalNotes: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language?: SupportedLanguage;
  engineMode?: 'gemini-rag' | 'rule-engine-demo';
  citations?: Array<{ title: string; url: string; authority: string }>;
  error?: boolean;
}

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  isGuestDemo: boolean;
}

export interface HistoryEntry {
  id: string;
  userEmail: string;
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  checklistChecks: Record<string, boolean>;
  chatMessages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}
