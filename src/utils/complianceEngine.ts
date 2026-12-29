import {
  OFFICIAL_KNOWLEDGE_BASE,
  VERIFICATION_REQUIRED_TEXT,
} from '../data/knowledgeBase';
import type {
  ApplicabilityStatus,
  BusinessCategory,
  BusinessProfile,
  ChecklistItemState,
  ComplianceAssessment,
  ComplianceRequirement,
  DiscoveryQuestion,
  MockApplicationDraft,
  OwnershipType,
  PremisesType,
  SupportedLanguage,
  TurnoverRange,
} from '../types/compliance';
import { retrieveRelevantRegulations } from './ragRetriever';

export interface ParsedBusinessIntent {
  category: BusinessCategory;
  categoryLabel: string;
  state: string;
  city: string;
  involvesFood: boolean;
  involvesManufacturing: boolean;
  involvesImportExport: boolean;
  sellsViaPlatforms: boolean;
  suggestedBusinessName: string;
  suggestedActivities: string[];
  foodPreparationType: BusinessProfile['foodPreparationType'];
}

export function detectLanguageFromText(text: string): SupportedLanguage {
  if (/[\u0980-\u09FF]/.test(text)) {
    return 'bn-IN';
  }
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi-IN';
  }
  const lower = text.toLowerCase();
  if (/\b(ami|ekta|lagbe|korte chai|kolkata te|bangla|khulbo)\b/.test(lower)) {
    return 'bn-IN';
  }
  if (/\b(mujhe|karna hai|kholna|chahiye|kaunsi|license chahiye|meri|dukan)\b/.test(lower)) {
    return 'hi-IN';
  }
  return 'en-IN';
}

export function parseBusinessDescription(description: string): ParsedBusinessIntent {
  const lower = description.toLowerCase();

  let state = '';
  let city = '';

  if (lower.includes('kolkata') || lower.includes('calcutta') || lower.includes('howrah') || lower.includes('siliguri')) {
    state = 'West Bengal';
    city = lower.includes('howrah') ? 'Howrah' : lower.includes('siliguri') ? 'Siliguri' : 'Kolkata';
  } else if (lower.includes('bengaluru') || lower.includes('bangalore') || lower.includes('mysuru')) {
    state = 'Karnataka';
    city = lower.includes('mysuru') ? 'Mysuru' : 'Bengaluru';
  } else if (lower.includes('karnataka')) {
    state = 'Karnataka';
    city = 'Bengaluru';
  } else if (lower.includes('west bengal') || /\bbengal\b/.test(lower)) {
    state = 'West Bengal';
    city = 'Kolkata';
  } else if (lower.includes('delhi') || lower.includes('new delhi')) {
    state = 'Delhi';
    city = 'New Delhi';
  } else if (lower.includes('mumbai') || lower.includes('pune') || lower.includes('nagpur') || lower.includes('maharashtra')) {
    state = 'Maharashtra';
    city = lower.includes('pune') ? 'Pune' : lower.includes('nagpur') ? 'Nagpur' : 'Mumbai';
  } else if (lower.includes('chennai') || lower.includes('tamil nadu')) {
    state = 'Tamil Nadu';
    city = 'Chennai';
  } else if (lower.includes('hyderabad') || lower.includes('telangana')) {
    state = 'Telangana';
    city = 'Hyderabad';
  } else if (lower.includes('ahmedabad') || lower.includes('surat') || lower.includes('gujarat')) {
    state = 'Gujarat';
    city = lower.includes('surat') ? 'Surat' : 'Ahmedabad';
  }

  let category: BusinessCategory = 'professional_services';
  let categoryLabel = 'General Business / Services';
  let involvesFood = false;
  let involvesManufacturing = false;
  let involvesImportExport = false;
  let sellsViaPlatforms = false;
  let foodPreparationType: BusinessProfile['foodPreparationType'] = 'Not applicable';
  let suggestedBusinessName = '';
  let suggestedActivities: string[] = [];

  if (lower.includes('cloud kitchen') || lower.includes('ghost kitchen') || lower.includes('delivery kitchen') || lower.includes('tiffin')) {
    category = 'cloud_kitchen';
    categoryLabel = 'Cloud Kitchen';
    involvesFood = true;
    sellsViaPlatforms = true;
    foodPreparationType = 'Cloud kitchen / Delivery only';
    suggestedBusinessName = city ? `${city} Kitchen Collective` : 'My Cloud Kitchen';
    suggestedActivities = ['Commercial meal preparation', 'Delivery-only orders via online food aggregators'];
  } else if (lower.includes('packaged food') || lower.includes('food manufactur') || lower.includes('snack') || lower.includes('pickle') || lower.includes('spice')) {
    category = 'food_manufacturing';
    categoryLabel = 'Packaged Food Manufacturing';
    involvesFood = true;
    involvesManufacturing = true;
    foodPreparationType = 'Packaged food manufacturing';
    suggestedBusinessName = 'PureCraft Foods';
    suggestedActivities = ['Processing & packaging food products', 'Wholesale & retail distribution'];
  } else if (lower.includes('restaurant') || lower.includes('cafe') || lower.includes('bakery') || lower.includes('food') || lower.includes('sweet shop') || lower.includes('catering')) {
    category = 'restaurant_food';
    categoryLabel = lower.includes('bakery') ? 'Bakery & Confectionery' : 'Restaurant / Cafe';
    involvesFood = true;
    foodPreparationType = lower.includes('bakery') ? 'Bakery / Catering' : 'Dine-in restaurant';
    suggestedBusinessName = lower.includes('bakery') ? 'Artisan Bakehouse' : 'Local Spice Bistro';
    suggestedActivities = ['Food preparation & dine-in/takeaway service', 'Direct consumer food sales'];
  } else if (lower.includes('clothing') || lower.includes('apparel') || lower.includes('boutique') || lower.includes('garment') || lower.includes('saree') || lower.includes('fashion shop')) {
    category = 'retail_clothing';
    categoryLabel = 'Clothing & Apparel Retail';
    suggestedBusinessName = 'Thread & Loom Apparel';
    suggestedActivities = ['Retail sale of garments and textiles', 'In-store customer billing'];
  } else if (lower.includes('it company') || lower.includes('software') || lower.includes('saas') || lower.includes('tech') || lower.includes('web dev') || lower.includes('app dev') || lower.includes('ai startup')) {
    category = 'it_software';
    categoryLabel = 'IT & Software Services';
    suggestedBusinessName = 'IndiStack Software';
    suggestedActivities = ['Software development & IT consulting', 'Digital service delivery to clients'];
  } else if (lower.includes('salon') || lower.includes('beauty') || lower.includes('parlour') || lower.includes('spa') || lower.includes('hair')) {
    category = 'beauty_salon';
    categoryLabel = 'Beauty Salon & Personal Care';
    suggestedBusinessName = 'Glow & Grace Studio';
    suggestedActivities = ['Salon, grooming & personal care services', 'Retail sale of beauty care products'];
  } else if (lower.includes('manufactur') || lower.includes('factory') || lower.includes('workshop') || lower.includes('plant')) {
    category = 'general_manufacturing';
    categoryLabel = 'Manufacturing Unit';
    involvesManufacturing = true;
    suggestedBusinessName = 'Bharat Precision Works';
    suggestedActivities = ['Manufacturing & assembly operations', 'B2B supply and distribution'];
  } else if (lower.includes('ecommerce') || lower.includes('e-commerce') || lower.includes('online store') || lower.includes('dropship') || lower.includes('amazon') || lower.includes('flipkart')) {
    category = 'ecommerce_trading';
    categoryLabel = 'E-Commerce & Online Trading';
    sellsViaPlatforms = true;
    suggestedBusinessName = 'CartCraft Online';
    suggestedActivities = ['Online product retail via marketplaces', 'Pan-India courier dispatch'];
  }

  if (lower.includes('import') || lower.includes('export') || lower.includes('global') || lower.includes('overseas')) {
    involvesImportExport = true;
  }

  return {
    category,
    categoryLabel,
    state,
    city,
    involvesFood,
    involvesManufacturing,
    involvesImportExport,
    sellsViaPlatforms,
    suggestedBusinessName,
    suggestedActivities,
    foodPreparationType,
  };
}

export function getAdaptiveQuestionsForIntent(intent: ParsedBusinessIntent): DiscoveryQuestion[] {
  const questions: DiscoveryQuestion[] = [
    {
      id: 'q-business-name',
      field: 'businessName',
      prompt: 'What would you like to call your business?',
      helperText: 'You can use a working name and change it later in your dashboard or draft application.',
      inputType: 'text',
      placeholder: intent.suggestedBusinessName || 'e.g., Sunrise Ventures',
      required: true,
    },
    {
      id: 'q-state',
      field: 'state',
      prompt: 'Which state or union territory will your business operate from?',
      helperText: 'Trade licenses, Shops & Establishments, and Professional Tax rules differ sharply by state.',
      inputType: 'select',
      required: true,
      options: [
        'West Bengal',
        'Maharashtra',
        'Karnataka',
        'Delhi',
        'Tamil Nadu',
        'Telangana',
        'Gujarat',
        'Uttar Pradesh',
        'Rajasthan',
        'Kerala',
        'Haryana',
        'Madhya Pradesh',
        'Odisha',
      ].map((s) => ({ value: s, label: s })),
    },
    {
      id: 'q-city',
      field: 'city',
      prompt: 'Which city or municipal area is it located in?',
      helperText: 'Used to identify municipal enlistment / trade licensing authorities.',
      inputType: 'text',
      placeholder: intent.city || 'e.g., Kolkata, Pune, Bengaluru',
      required: true,
    },
    {
      id: 'q-ownership',
      field: 'ownershipType',
      prompt: 'What ownership structure are you planning?',
      helperText: 'Sole Proprietorships do not need MCA incorporation, whereas Private Limited Companies and LLPs do.',
      inputType: 'select',
      required: true,
      options: [
        { value: 'Sole Proprietorship', label: 'Sole Proprietorship', description: 'Single owner, simplest setup' },
        { value: 'Partnership', label: 'Partnership', description: '2+ co-owners with partnership deed' },
        { value: 'LLP', label: 'LLP', description: 'Limited liability partnership under MCA' },
        { value: 'Private Limited Company', label: 'Private Limited Company', description: 'Investor-ready corporate entity' },
        { value: 'One Person Company', label: 'One Person Company (OPC)', description: 'Single-founder corporate entity' },
        { value: 'Undecided', label: 'Not decided yet', description: 'We will flag entity options for review' },
      ],
    },
    {
      id: 'q-turnover',
      field: 'turnoverRange',
      prompt: 'What is your expected annual turnover in the first year?',
      helperText: 'Directly determines GST registration thresholds and FSSAI Basic vs State vs Central licensing tiers.',
      inputType: 'select',
      required: true,
      options: [
        { value: 'Below ₹12 lakh', label: 'Below ₹12 lakh' },
        { value: '₹12 lakh – ₹20 lakh', label: '₹12 lakh – ₹20 lakh' },
        { value: '₹20 lakh – ₹40 lakh', label: '₹20 lakh – ₹40 lakh' },
        { value: '₹40 lakh – ₹1.5 crore', label: '₹40 lakh – ₹1.5 crore' },
        { value: '₹1.5 crore – ₹20 crore', label: '₹1.5 crore – ₹20 crore' },
        { value: 'Above ₹20 crore', label: 'Above ₹20 crore' },
        { value: 'Unsure', label: 'Unsure / Not estimated yet' },
      ],
    },
    {
      id: 'q-employees',
      field: 'employeeCount',
      prompt: 'How many employees or team members will you start with?',
      helperText: 'Determines Shops & Establishments, PTRC Professional Tax, ESIC (10+), and EPFO (20+) thresholds.',
      inputType: 'number',
      placeholder: 'e.g., 4',
      required: true,
    },
    {
      id: 'q-premises',
      field: 'premisesType',
      prompt: 'Where will you operate the business from?',
      helperText: 'Home-based vs rented commercial premises affects landlord NOC, municipal trade license, and fire rules.',
      inputType: 'select',
      required: true,
      options: [
        { value: 'Home-based', label: 'Home-based' },
        { value: 'Rented commercial space', label: 'Rented commercial space' },
        { value: 'Owned commercial space', label: 'Owned commercial space' },
        { value: 'Co-working / Shared kitchen', label: 'Co-working / Shared kitchen' },
        { value: 'Online / No fixed premises', label: 'Online / No fixed premises' },
      ],
    },
  ];

  // Conditional food-specific questions ONLY for food businesses
  if (intent.involvesFood) {
    questions.push({
      id: 'q-food-type',
      field: 'foodPreparationType',
      prompt: 'What kind of food handling or preparation is involved?',
      helperText: 'FSSAI licensing categories differ between delivery-only kitchens, dine-in, and packaged food manufacturing.',
      inputType: 'select',
      required: true,
      options: [
        { value: 'Cloud kitchen / Delivery only', label: 'Cloud kitchen / Delivery only' },
        { value: 'Dine-in restaurant', label: 'Dine-in restaurant / Cafe' },
        { value: 'Packaged food manufacturing', label: 'Packaged food manufacturing' },
        { value: 'Bakery / Catering', label: 'Bakery / Catering' },
        { value: 'Retail food sales', label: 'Retail food sales (no cooking)' },
      ],
    });
    questions.push({
      id: 'q-commercial-gas',
      field: 'usesCommercialGasOrPower',
      prompt: 'Will you use commercial LPG cylinders, heavy chimneys, or industrial cooking equipment?',
      helperText: 'Helps determine whether Fire Safety NOC and Pollution Control Board review apply.',
      inputType: 'boolean',
    });
  }

  // Conditional platform / e-commerce question for food, retail, e-commerce
  if (
    intent.involvesFood ||
    intent.category === 'retail_clothing' ||
    intent.category === 'ecommerce_trading' ||
    intent.category === 'food_manufacturing'
  ) {
    questions.push({
      id: 'q-platforms',
      field: 'sellsViaPlatforms',
      prompt: intent.involvesFood
        ? 'Will you list on food delivery aggregators (like Zomato or Swiggy)?'
        : 'Will you sell products through online e-commerce marketplaces?',
      helperText: 'Aggregator onboarding often triggers FSSAI/GST verification or Section 24 marketplace considerations.',
      inputType: 'boolean',
    });
  }

  // Conditional interstate / import-export question for IT, manufacturing, retail, e-commerce
  if (
    intent.category === 'it_software' ||
    intent.category === 'ecommerce_trading' ||
    intent.involvesManufacturing ||
    intent.category === 'retail_clothing'
  ) {
    questions.push({
      id: 'q-interstate',
      field: 'interstateSupply',
      prompt: 'Will you bill clients or ship products to customers in other Indian states?',
      helperText: 'Inter-state supply of taxable goods generally triggers mandatory GST registration regardless of turnover.',
      inputType: 'boolean',
    });
    questions.push({
      id: 'q-import-export',
      field: 'involvesImportExport',
      prompt: 'Does your business plan to import or export goods or claim export incentives?',
      helperText: 'Import Export Code (IEC) from DGFT is required ONLY for cross-border trade.',
      inputType: 'boolean',
    });
  }

  return questions;
}

const PT_STATES = new Set([
  'West Bengal',
  'Maharashtra',
  'Karnataka',
  'Telangana',
  'Andhra Pradesh',
  'Tamil Nadu',
  'Gujarat',
  'Assam',
  'Madhya Pradesh',
  'Odisha',
  'Kerala',
]);

function turnoverAtLeast(range: TurnoverRange, level: '12l' | '20l' | '40l' | '20cr'): boolean {
  const rank: Record<TurnoverRange, number> = {
    Unsure: -1,
    'Below ₹12 lakh': 0,
    '₹12 lakh – ₹20 lakh': 1,
    '₹20 lakh – ₹40 lakh': 2,
    '₹40 lakh – ₹1.5 crore': 3,
    '₹1.5 crore – ₹20 crore': 4,
    'Above ₹20 crore': 5,
  };
  const target = { '12l': 1, '20l': 2, '40l': 3, '20cr': 5 }[level];
  return rank[range] >= target;
}

export function evaluateComplianceAssessment(
  profile: BusinessProfile,
  engineMode: 'gemini-rag' | 'rule-engine-demo' = 'rule-engine-demo'
): ComplianceAssessment {
  const requirements: ComplianceRequirement[] = [];
  const pendingInformation: string[] = [];

  if (!profile.state) pendingInformation.push('Operating state / UT');
  if (!profile.city) pendingInformation.push('City / municipal corporation');
  if (profile.turnoverRange === 'Unsure') pendingInformation.push('Expected annual turnover range');
  if (profile.employeeCount === null || Number.isNaN(profile.employeeCount)) {
    pendingInformation.push('Expected employee headcount');
  }
  if (profile.ownershipType === 'Undecided') {
    pendingInformation.push('Preferred legal ownership structure');
  }

  const isServiceBusiness =
    profile.category === 'it_software' ||
    profile.category === 'beauty_salon' ||
    profile.category === 'professional_services';

  const makeReq = (
    knowledgeId: string,
    status: ApplicabilityStatus,
    reasonForApplicability: string,
    plainLanguageExplanation: string,
    missingFields?: string[]
  ): ComplianceRequirement => {
    const entry = OFFICIAL_KNOWLEDGE_BASE.find((e) => e.id === knowledgeId)!;
    return {
      id: `req-${knowledgeId}`,
      knowledgeId: entry.id,
      name: entry.name,
      shortName: entry.shortName,
      category: entry.category,
      authority: entry.authority,
      status,
      reasonForApplicability,
      plainLanguageExplanation,
      eligibilityConditions: entry.eligibilityConditions,
      requiredDocuments: entry.documents,
      statutoryFeeText: entry.statutoryFeeText,
      statutoryFeeNumeric: entry.statutoryFeeNumeric,
      statutoryFeeVerified: entry.statutoryFeeVerified,
      processingInfo: entry.processingInfo,
      officialSourceUrl: entry.officialPortalUrl,
      sourceLabel: entry.sourceLabel,
      lastVerifiedDate: entry.lastVerifiedDate,
      phase: entry.phase,
      phaseLabel: entry.phaseLabel,
      missingFields,
      isSimulatedNotice:
        engineMode === 'rule-engine-demo'
          ? 'Assessed using the deterministic Official-Source Rule Engine (Demo Mode). Confirm final applicability with the respective authority.'
          : undefined,
    };
  };

  // 1. Entity Registration (MCA)
  if (
    profile.ownershipType === 'Private Limited Company' ||
    profile.ownershipType === 'LLP' ||
    profile.ownershipType === 'One Person Company'
  ) {
    requirements.push(
      makeReq(
        'entity-mca',
        'Applicable',
        `You selected ${profile.ownershipType}, which must be formally incorporated with the Ministry of Corporate Affairs.`,
        'This legally creates your business as a separate entity, assigns your CIN/LLPIN, and enables business bank accounts and formal contracts.'
      )
    );
  } else if (profile.ownershipType === 'Undecided') {
    requirements.push(
      makeReq(
        'entity-mca',
        'Additional information required',
        'Ownership structure has not been decided yet. Incorporation is mandatory only for Pvt Ltd, OPC, or LLP structures.',
        'If you plan to launch solo with minimal paperwork, a Sole Proprietorship avoids MCA incorporation. If raising investment or limiting liability, choose LLP or Pvt Ltd.',
        ['Preferred ownership structure']
      )
    );
  } else {
    requirements.push(
      makeReq(
        'entity-mca',
        'Not applicable',
        `You selected ${profile.ownershipType}. Sole Proprietorships and unregistered Partnerships do not incorporate under the MCA SPICe+ framework.`,
        'You can start using your PAN and relevant sector/local registrations without registering a company on the MCA portal.'
      )
    );
  }

  // 2. Udyam / MSME
  requirements.push(
    makeReq(
      'udyam-msme',
      'Potentially applicable',
      `As a ${profile.ownershipType === 'Undecided' ? 'small business' : profile.ownershipType} in ${profile.categoryLabel}, Udyam recognition is voluntary but strongly recommended.`,
      'Udyam is a free, paperless government certificate on the official portal. It unlocks priority MSME loans, subsidy eligibility, and delayed-payment protection.'
    )
  );

  // 3. GST Registration
  if (profile.turnoverRange === 'Unsure') {
    requirements.push(
      makeReq(
        'gst-registration',
        'Additional information required',
        'Your expected annual turnover is marked as unsure, so threshold-based GST applicability cannot be finalised yet.',
        'GST registration is free online. It becomes mandatory above ₹20 lakh (services) or ₹40 lakh (exclusive goods) in most states, or earlier for inter-state goods supply.',
        ['Expected annual turnover range']
      )
    );
  } else if (
    (isServiceBusiness && turnoverAtLeast(profile.turnoverRange, '20l')) ||
    (!isServiceBusiness && turnoverAtLeast(profile.turnoverRange, '40l')) ||
    (!isServiceBusiness && profile.interstateSupply)
  ) {
    requirements.push(
      makeReq(
        'gst-registration',
        'Applicable',
        profile.interstateSupply && !isServiceBusiness
          ? 'Inter-state supply of taxable goods generally triggers mandatory GST registration regardless of turnover.'
          : `Your expected annual turnover (${profile.turnoverRange}) crosses the standard GST threshold for ${isServiceBusiness ? 'service providers (₹20 lakh)' : 'suppliers (₹20–40 lakh)'}.`,
        'You must collect GST on taxable invoices and file periodic GST returns. Registration on gst.gov.in carries no government fee.'
      )
    );
  } else if (profile.sellsViaPlatforms && profile.category === 'ecommerce_trading') {
    requirements.push(
      makeReq(
        'gst-registration',
        'Potentially applicable',
        'Selling goods through online e-commerce marketplaces often requires GST registration depending on TCS applicability and state notification rules.',
        'Check with your chosen marketplace and GST rules under Section 24 before listing products.'
      )
    );
  } else if (profile.involvesFood && profile.sellsViaPlatforms) {
    requirements.push(
      makeReq(
        'gst-registration',
        'Potentially applicable',
        `Your turnover (${profile.turnoverRange}) is below the standard mandatory threshold, so GST may not be legally compulsory initially — though some food aggregators request GST or an exemption declaration.`,
        'For restaurant/cloud kitchen services supplied through e-commerce operators, verify Section 9(5) GST rules and current Zomato/Swiggy onboarding requirements.'
      )
    );
  } else {
    requirements.push(
      makeReq(
        'gst-registration',
        'Potentially applicable',
        `With expected turnover of ${profile.turnoverRange} and domestic supply, GST is generally optional until you cross statutory state thresholds (typically ₹20 lakh for services or ₹40 lakh for goods).`,
        'You may register voluntarily if B2B clients request GST input tax credit or to prepare for growth.'
      )
    );
  }

  // 4. FSSAI (strictly conditioned on food involvement)
  if (profile.involvesFood) {
    if (
      turnoverAtLeast(profile.turnoverRange, '20cr') ||
      profile.involvesImportExport
    ) {
      requirements.push(
        makeReq(
          'fssai-central',
          'Applicable',
          profile.involvesImportExport
            ? 'Food businesses engaging in import or export require an FSSAI Central License regardless of turnover.'
            : `Turnover (${profile.turnoverRange}) exceeds the ₹20 crore threshold for State licensing.`,
          'Apply via FoSCoS under Central Licensing before commencing food operations.'
        )
      );
    } else if (
      profile.category === 'food_manufacturing' ||
      turnoverAtLeast(profile.turnoverRange, '12l')
    ) {
      requirements.push(
        makeReq(
          'fssai-state',
          'Applicable',
          profile.category === 'food_manufacturing'
            ? 'Packaged food manufacturing generally requires an FSSAI State License (unless qualifying strictly as a petty cottage manufacturer).'
            : `Expected turnover (${profile.turnoverRange}) exceeds ₹12 lakh, moving beyond Basic Registration into State License territory.`,
          'An FSSAI State License verifies hygiene, layout, and food safety documentation. Official annual fee ranges from ₹2,000–₹5,000 depending on food category.'
        )
      );
    } else if (profile.turnoverRange === 'Unsure') {
      requirements.push(
        makeReq(
          'fssai-basic',
          'Additional information required',
          'FSSAI registration or licensing is mandatory for food businesses, but exact tier (Basic vs State) depends on your estimated annual turnover.',
          'Under ₹12 lakh requires Basic Registration (₹100/year); above ₹12 lakh requires a State License.',
          ['Expected annual turnover range']
        )
      );
    } else {
      requirements.push(
        makeReq(
          'fssai-basic',
          'Applicable',
          `Every food business must hold FSSAI approval. At turnover ${profile.turnoverRange} (within ₹12 lakh), ${profile.categoryLabel} typically begins with FSSAI Basic Registration.`,
          'This gives you a 14-digit FSSAI registration number required for legal food preparation, packaging, and listing on delivery apps.'
        )
      );
    }
  } else {
    requirements.push(
      makeReq(
        'fssai-basic',
        'Not applicable',
        `Your ${profile.categoryLabel} business does not prepare, pack, store, or sell food products.`,
        'FSSAI registration applies exclusively to Food Business Operators.'
      )
    );
  }

  // 5. Municipal Trade License
  if (profile.premisesType === 'Online / No fixed premises') {
    requirements.push(
      makeReq(
        'trade-license-municipal',
        'Verification required',
        'Rules for purely online or home-based businesses with no commercial premises vary by municipal corporation.',
        'Confirm with your local municipality whether a trade license or Certificate of Enlistment is required at your registered address.'
      )
    );
  } else {
    const cityNote =
      profile.state === 'West Bengal' && profile.city.toLowerCase().includes('kolkata')
        ? 'In Kolkata, this is issued as a Certificate of Enlistment (CE) via KMC (kmcgov.in) or Silpasathi.'
        : `Operating from ${profile.premisesType.toLowerCase()} in ${profile.city || profile.state} requires verifying local municipal trade license rules.`;
    requirements.push(
      makeReq(
        'trade-license-municipal',
        'Applicable',
        `${cityNote} Commercial activity at a physical premises generally requires municipal clearance.`,
        'This confirms your local municipal body permits running this specific trade at your business address. Exact fees vary by ward and trade category.'
      )
    );
  }

  // 6. Shops and Establishments
  requirements.push(
    makeReq(
      'shops-establishments',
      profile.employeeCount === null
        ? 'Additional information required'
        : profile.premisesType === 'Home-based' && profile.employeeCount === 0
          ? 'Verification required'
          : 'Applicable',
      profile.employeeCount === null
        ? 'Exact Shops & Establishments requirement depends on your employee headcount and state rules.'
        : `Most Indian states require commercial establishments in ${profile.state || 'your state'} (especially with ${profile.employeeCount} staff or commercial premises) to register under the state Shops & Establishments Act.`,
      'This protects working-hour compliance and is widely accepted by banks as proof of business existence.',
      profile.employeeCount === null ? ['Employee headcount'] : undefined
    )
  );

  // 7. Professional Tax (strictly state-dependent!)
  if (profile.state && PT_STATES.has(profile.state)) {
    requirements.push(
      makeReq(
        'professional-tax',
        profile.employeeCount && profile.employeeCount > 0 ? 'Applicable' : 'Potentially applicable',
        `${profile.state} levies Professional Tax under state law. ${profile.employeeCount && profile.employeeCount > 0 ? 'Hiring salaried staff may trigger PTRC deduction in addition to entity enrolment (PTEC).' : 'Verify PTEC enrolment applicability for your trade.'}`,
        'Check your State Commercial Taxes portal for current annual slabs and exempt salary thresholds.'
      )
    );
  } else if (profile.state) {
    requirements.push(
      makeReq(
        'professional-tax',
        'Not applicable',
        `${profile.state} currently does not levy Professional Tax (verify if you hire staff or open offices in other states).`,
        'Unlike West Bengal, Maharashtra, or Karnataka, Delhi and select states have no Professional Tax Act.'
      )
    );
  }

  // 8. Pollution Control Board (CTE/CTO)
  if (profile.involvesManufacturing || profile.category === 'food_manufacturing') {
    requirements.push(
      makeReq(
        'pollution-pcb',
        'Applicable',
        `Manufacturing operations (${profile.categoryLabel}) require classification and Consent to Establish / Operate (CTE/CTO) under the State Pollution Control Board.`,
        'Confirm your CPCB colour category (White, Green, Orange, or Red) and effluent/emission treatment obligations before launching production.'
      )
    );
  } else if (profile.involvesFood && profile.usesCommercialGasOrPower) {
    requirements.push(
      makeReq(
        'pollution-pcb',
        'Verification required',
        'Commercial kitchens using cooking exhaust, chimneys, grease traps, or bulk LPG may require Consent to Operate depending on State PCB thresholds and seating/capacity rules.',
        'In West Bengal and several states, verify with the State Pollution Control Board (e.g., WBPCB) whether small delivery-only kitchens are exempt or fall under Green/Orange categories.'
      )
    );
  } else if (profile.category === 'it_software') {
    requirements.push(
      makeReq(
        'pollution-pcb',
        'Not applicable',
        'Pure IT and software development offices generally involve no industrial emissions or polluting manufacturing activity.',
        'No Pollution Control Board consent is typically needed for a standard software office.'
      )
    );
  }

  // 9. Fire Safety NOC
  if (
    profile.involvesManufacturing ||
    (profile.involvesFood && profile.usesCommercialGasOrPower && profile.premisesType !== 'Home-based')
  ) {
    requirements.push(
      makeReq(
        'fire-safety-noc',
        'Verification required',
        `Premises using commercial gas/cooking equipment or manufacturing processes must verify State Fire Services thresholds based on floor area and building height.`,
        'Small kitchens may only need basic extinguisher and electrical safety compliance; verify whether a formal Fire NOC applies to your specific unit area.'
      )
    );
  } else if (profile.category === 'retail_clothing' || profile.category === 'beauty_salon') {
    requirements.push(
      makeReq(
        'fire-safety-noc',
        'Potentially applicable',
        'Depending on showroom/salon floor area and building height, state fire safety regulations or landlord NOCs may require compliance.',
        'Confirm with the building management and State Fire Services department before public opening.'
      )
    );
  }

  // 10. Legal Metrology (strictly for pre-packaged retail goods)
  if (profile.category === 'food_manufacturing') {
    requirements.push(
      makeReq(
        'legal-metrology',
        'Applicable',
        'Manufacturing and selling pre-packaged retail food commodities triggers mandatory Legal Metrology declarations (MRP, net weight, packer address, consumer care).',
        'Ensure your product label complies with Packaged Commodities Rules and register as a manufacturer/packer with your State Legal Metrology Controller.'
      )
    );
  }

  // 11. DGFT Import Export Code (strictly import/export)
  if (profile.involvesImportExport) {
    requirements.push(
      makeReq(
        'dgft-iec',
        'Applicable',
        'You indicated plans to import or export goods/services requiring cross-border registration.',
        'An Import Export Code (IEC) from DGFT costs ₹500 and is required for customs clearance and export benefits.'
      )
    );
  } else {
    requirements.push(
      makeReq(
        'dgft-iec',
        'Not applicable',
        'You indicated purely domestic operations with no imports or exports planned.',
        'Skip DGFT IEC unless you begin importing raw materials/packaging or exporting goods/services.'
      )
    );
  }

  // 12. Startup India DPIIT (tech & scalable corporate entities)
  if (
    profile.category === 'it_software' ||
    profile.ownershipType === 'Private Limited Company' ||
    profile.ownershipType === 'LLP'
  ) {
    requirements.push(
      makeReq(
        'startup-india-dpiit',
        profile.ownershipType === 'Sole Proprietorship' ? 'Not applicable' : 'Potentially applicable',
        profile.ownershipType === 'Sole Proprietorship'
          ? 'DPIIT Startup India recognition is open only to Pvt Ltd Companies, LLPs, and Registered Partnerships — not Sole Proprietorships.'
          : 'Eligible incorporated entities pursuing innovation or scalable models can apply voluntarily for DPIIT Startup India recognition.',
        'Recognition is free and unlocks eligible startup incentives, faster IP examination, and self-certification schemes.'
      )
    );
  }

  // 13. EPFO / ESIC (strictly headcount)
  if (profile.employeeCount !== null && profile.employeeCount >= 20) {
    requirements.push(
      makeReq(
        'epfo-esic',
        'Applicable',
        `With ${profile.employeeCount} employees, your establishment crosses standard statutory thresholds for EPFO (20+) and ESIC (10+, subject to wage ceilings).`,
        'Register promptly through the unified Shram Suvidha portal to stay compliant with employee provident fund and insurance contributions.'
      )
    );
  } else if (profile.employeeCount !== null && profile.employeeCount >= 10) {
    requirements.push(
      makeReq(
        'epfo-esic',
        'Potentially applicable',
        `With ${profile.employeeCount} employees, ESIC generally becomes applicable (subject to wage ceilings and state coverage), while EPFO is voluntary below 20 staff.`,
        'Verify exact wage ceiling limits on esic.gov.in and epfindia.gov.in.'
      )
    );
  } else {
    requirements.push(
      makeReq(
        'epfo-esic',
        'Not applicable',
        `With ${profile.employeeCount ?? 0} employees, mandatory EPFO (20+) and ESIC (10+) thresholds are not currently reached.`,
        'Monitor headcount as your team grows — statutory social security applies automatically once thresholds are met.'
      )
    );
  }

  // Verify statutory fee totals honestly (ONLY verified numeric fees for Applicable items!)
  const applicableAndPotential = requirements.filter(
    (r) => r.status === 'Applicable' || r.status === 'Potentially applicable'
  );
  const applicableOnly = requirements.filter((r) => r.status === 'Applicable');

  const verifiedTotalFeeMin = applicableOnly.reduce((sum, item) => {
    if (item.statutoryFeeVerified && typeof item.statutoryFeeNumeric === 'number') {
      return sum + item.statutoryFeeNumeric;
    }
    return sum;
  }, 0);

  const unverifiedFeeCount = applicableAndPotential.filter(
    (item) => !item.statutoryFeeVerified || item.statutoryFeeNumeric === null
  ).length;

  const retrievedSources = retrieveRelevantRegulations(
    `${profile.description} ${profile.categoryLabel} ${profile.state} ${profile.city}`,
    profile,
    8
  );

  const applicableNames = applicableOnly.map((r) => r.shortName).join(', ');
  const summary = `Based on your ${profile.ownershipType === 'Undecided' ? 'planned' : profile.ownershipType} profile for ${profile.businessName} (${profile.categoryLabel}) in ${profile.city ? `${profile.city}, ` : ''}${profile.state || 'India'}, ${applicableOnly.length} registration${applicableOnly.length === 1 ? '' : 's'} appear directly applicable (${applicableNames || 'review items below'}).${unverifiedFeeCount > 0 ? ` ${unverifiedFeeCount} item${unverifiedFeeCount === 1 ? '' : 's'} have state- or municipality-specific fees marked for official verification.` : ''}`;

  return {
    id: `assess-${profile.id}`,
    profileId: profile.id,
    generatedAt: new Date().toISOString(),
    engineMode,
    engineLabel:
      engineMode === 'gemini-rag'
        ? 'Gemini AI + Official-Source RAG'
        : 'Official-Source Rule Engine (Demo Mode)',
    summary,
    requirements,
    retrievedSources,
    verifiedTotalFeeMin,
    unverifiedFeeCount,
    pendingInformation,
  };
}

export function buildDocumentChecklist(
  assessment: ComplianceAssessment,
  existingChecks: Record<string, boolean> = {}
): ChecklistItemState[] {
  const items: ChecklistItemState[] = [];
  for (const req of assessment.requirements) {
    if (req.status === 'Not applicable') continue;
    for (const doc of req.requiredDocuments) {
      const id = `${req.id}::${doc.id}`;
      items.push({
        id,
        requirementId: req.id,
        requirementName: req.shortName,
        label: doc.label,
        note: doc.note,
        checked: Boolean(existingChecks[id]),
        requiredForStatus: req.status,
      });
    }
  }
  return items;
}

export function buildMockApplicationDraft(
  profile: BusinessProfile,
  requirement: ComplianceRequirement,
  checklist: ChecklistItemState[]
): MockApplicationDraft {
  const relatedDocs = checklist.filter((c) => c.requirementId === requirement.id);
  const missingInformation: string[] = [];

  if (!profile.applicantName.trim()) missingInformation.push('Applicant / Proprietor full legal name');
  if (!profile.applicantEmail.trim()) missingInformation.push('Applicant contact email');
  if (!profile.applicantPhone.trim()) missingInformation.push('Applicant mobile number');
  if (!profile.businessName.trim()) missingInformation.push('Proposed legal business / trade name');
  if (!profile.state.trim()) missingInformation.push('Operating state / UT');
  if (!profile.city.trim()) missingInformation.push('City / municipal corporation');
  if (profile.turnoverRange === 'Unsure') missingInformation.push('Expected annual turnover range');
  if (profile.employeeCount === null) missingInformation.push('Estimated employee count');
  if (profile.ownershipType === 'Undecided') missingInformation.push('Ownership / entity structure');

  const uncheckedDocs = relatedDocs.filter((d) => !d.checked).map((d) => d.label);

  return {
    id: `draft-${requirement.id}`,
    requirementId: requirement.id,
    registrationCategory: requirement.name,
    authority: requirement.authority,
    officialPortalUrl: requirement.officialSourceUrl,
    businessName: profile.businessName || '[Business Name Required]',
    applicantName: profile.applicantName || '[Applicant Name Required]',
    applicantEmail: profile.applicantEmail || '',
    applicantPhone: profile.applicantPhone || '',
    state: profile.state || '[State Required]',
    city: profile.city || '[City Required]',
    ownershipType: profile.ownershipType,
    premisesType: profile.premisesType,
    turnoverRange: profile.turnoverRange,
    employeeCount: profile.employeeCount !== null ? String(profile.employeeCount) : 'Not provided',
    businessActivities: profile.activities.length > 0 ? profile.activities.join('; ') : profile.description,
    missingInformation,
    supportingDocuments: relatedDocs.map((d) => `${d.checked ? '[Ready]' : '[Pending]'} ${d.label}`),
    nextSteps: [
      `Verify current eligibility and official fee schedule on ${requirement.officialSourceUrl}.`,
      uncheckedDocs.length > 0
        ? `Collect ${uncheckedDocs.length} remaining supporting document${uncheckedDocs.length === 1 ? '' : 's'} before starting online filing.`
        : 'All listed supporting documents are marked ready for submission preparation.',
      `Create or log into your official portal account directly on ${requirement.officialSourceUrl} (DocuPilot does not submit applications).`,
      'Keep acknowledged ARN / reference number securely for status tracking and future renewals.',
    ],
    additionalNotes:
      requirement.statutoryFeeVerified
        ? `Reference statutory fee: ${requirement.statutoryFeeText}.`
        : `${VERIFICATION_REQUIRED_TEXT}`,
    updatedAt: new Date().toISOString(),
  };
}

export function generateDemoContextualAnswer(
  question: string,
  profile: BusinessProfile,
  assessment: ComplianceAssessment,
  preferredLang?: SupportedLanguage
): {
  content: string;
  language: SupportedLanguage;
  citations: Array<{ title: string; url: string; authority: string }>;
} {
  const lang = preferredLang ?? detectLanguageFromText(question);
  const lower = question.toLowerCase();
  const retrieved = retrieveRelevantRegulations(question, profile, 3);
  const citations = retrieved.map((r) => ({
    title: r.name,
    url: r.officialPortalUrl,
    authority: r.authority,
  }));

  if (lang === 'bn-IN' && (lower.includes('cloud kitchen') || lower.includes('kolkata') || lower.includes('ক্লাউড') || lower.includes('লাইসেন্স') || lower.includes('license'))) {
    return {
      language: 'bn-IN',
      content: `আপনার ${profile.city || 'কলকাতার'} ক্লাউড কিচেনের (${profile.businessName}) জন্য কিছু নির্দিষ্ট রেজিস্ট্রেশন ও লাইসেন্স প্রযোজ্য হতে পারে। বর্তমান প্রোফাইল অনুযায়ী প্রথমে FSSAI রেজিস্ট্রেশন (foscos.fssai.gov.in — বার্ষিক টার্নওভার ₹১২ লক্ষের নিচে হলে ₹১০০/বছর), KMC Certificate of Enlistment / ট্রেড লাইসেন্স (kmcgov.in), Shops & Establishments এবং পশ্চিমবঙ্গে প্রফেশনাল ট্যাক্স যাচাই করা প্রয়োজন। শুরু করার জন্য আপনার ব্যবসার ঠিকানা, খাদ্য প্রস্তুতির ধরন এবং আনুমানিক বার্ষিক টার্নওভার সম্পর্কে কিছু তথ্য নিশ্চিত করতে চাই। (দ্রষ্টব্য: চূড়ান্ত ফি ও নিয়মাবলি সংশ্লিষ্ট সরকারি পোর্টালে যাচাই করুন।)`,
      citations: citations.length > 0
        ? citations
        : [
            { title: 'FSSAI FoSCoS Portal', url: 'https://foscos.fssai.gov.in', authority: 'FSSAI' },
            { title: 'KMC Certificate of Enlistment', url: 'https://www.kmcgov.in', authority: 'Kolkata Municipal Corporation' },
          ],
    };
  }

  if (lang === 'hi-IN') {
    const applicableList = assessment.requirements
      .filter((r) => r.status === 'Applicable')
      .map((r) => r.shortName)
      .join(', ');
    return {
      language: 'hi-IN',
      content: `आपकी प्रोफ़ाइल (${profile.businessName}, ${profile.city || profile.state}, ${profile.categoryLabel}) के अनुसार अभी ये प्रमुख पंजीकरण लागू दिखाई दे रहे हैं: ${applicableList || 'ऊपर दी गई सूची देखें'}। कृपया ध्यान दें कि हर पंजीकरण अनिवार्य नहीं होता—यह आपके टर्नओवर (${profile.turnoverRange}), कर्मचारियों की संख्या (${profile.employeeCount ?? 'अज्ञात'}) और व्यवसाय के प्रकार पर निर्भर करता है। सटीक सरकारी शुल्क और अंतिम नियमों के लिए आधिकारिक पोर्टल पर सत्यापन जरूर करें।`,
      citations,
    };
  }

  if (lower.includes('missing') || lower.includes('pending') || lower.includes('document')) {
    const pending = assessment.pendingInformation;
    const reqDocs = assessment.requirements
      .filter((r) => r.status === 'Applicable')
      .slice(0, 3)
      .map((r) => `${r.shortName}: ${r.requiredDocuments.slice(0, 2).map((d) => d.label).join(', ')}`);
    return {
      language: 'en-IN',
      content: `For ${profile.businessName}, ${pending.length > 0 ? `you still have pending business profile information: ${pending.join(', ')}.` : 'your core business profile fields are filled in.'} Key documents for your applicable registrations include:\n• ${reqDocs.join('\n• ')}\nOpen the Documents tab to track checkboxes and download your personalised PDF checklist.`,
      citations,
    };
  }

  if (lower.includes('next') || lower.includes('first') || lower.includes('order') || lower.includes('start')) {
    const p1 = assessment.requirements.filter((r) => r.phase === 1 && r.status !== 'Not applicable').map((r) => r.shortName);
    const p2 = assessment.requirements.filter((r) => r.phase === 2 && r.status !== 'Not applicable').map((r) => r.shortName);
    const p3 = assessment.requirements.filter((r) => r.phase === 3 && r.status !== 'Not applicable').map((r) => r.shortName);
    return {
      language: 'en-IN',
      content: `Recommended sequence for ${profile.businessName} (${profile.city}, ${profile.state}):\n1. Foundation: ${p1.join(', ') || 'Keep PAN & bank account ready'}.\n2. Tax & Identity: ${p2.join(', ') || 'Verify state registrations'}.\n3. Sector & Premises: ${p3.join(', ') || 'Confirm local municipal approvals'}.\nStart by verifying statutory fees on the cited official portals before paying any agent or fee.`,
      citations,
    };
  }

  if (lower.includes('mandatory') || lower.includes('need') || lower.includes('why') || lower.includes('difference')) {
    const topMatch = assessment.requirements.find((r) =>
      lower.includes(r.shortName.toLowerCase().split(' ')[0]) ||
      lower.includes(r.knowledgeId.split('-')[0])
    );
    if (topMatch) {
      return {
        language: 'en-IN',
        content: `${topMatch.name} — Status: ${topMatch.status}.\n\nWhy: ${topMatch.reasonForApplicability}\n\nFee guidance: ${topMatch.statutoryFeeText}\n\nOfficial portal: ${topMatch.officialSourceUrl} (Last verified ${topMatch.lastVerifiedDate}). Always verify final rules with ${topMatch.authority}.`,
        citations: [
          {
            title: topMatch.name,
            url: topMatch.officialSourceUrl,
            authority: topMatch.authority,
          },
          ...citations.filter((c) => c.url !== topMatch.officialSourceUrl).slice(0, 2),
        ],
      };
    }
  }

  const topSnippet = retrieved[0];
  return {
    language: 'en-IN',
    content: topSnippet
      ? `Based on official source records for ${profile.businessName} (${profile.categoryLabel}, ${profile.state}):\n\n${topSnippet.name} (${topSnippet.authority}): ${topSnippet.snippet}\n\nOfficial portal: ${topSnippet.officialPortalUrl}. Ask about a specific license (e.g., FSSAI, GST, Udyam, Trade License, Professional Tax), missing documents, or what step to take next.`
      : `I reviewed your profile for ${profile.businessName} (${profile.categoryLabel} in ${profile.state}). Please ask about a specific registration, required document checklist, official portal link, or fee verification.`,
    citations,
  };
}
