import type { BusinessProfile } from '../types/compliance';

export const HERO_IMAGE = '/src/assets/images/hero_govtech_entrepreneur_1798550216509.jpg';

export const SERVICE_IMAGES = {
  cloudKitchen: '/src/assets/images/service_cloud_kitchen_1798550215197.jpg',
  retailBoutique: '/src/assets/images/service_retail_boutique_1798550215558.jpg',
  techStudio: '/src/assets/images/service_tech_studio_1798550214797.jpg',
  foodMfg: '/src/assets/images/service_food_mfg_1798550218977.jpg',
};

export const INDIAN_STATES = [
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
  'Assam',
  'Punjab',
  'Bihar',
  'Andhra Pradesh',
  'Jharkhand',
  'Chhattisgarh',
  'Uttarakhand',
  'Goa',
];

export const EXAMPLE_PROMPTS = [
  {
    label: 'Cloud kitchen in Kolkata',
    prompt: 'I want to start a cloud kitchen in Kolkata.',
    sector: 'Food & Delivery',
    state: 'West Bengal',
  },
  {
    label: 'Clothing shop in Delhi',
    prompt: 'I want to open a clothing shop in Delhi.',
    sector: 'Retail & Apparel',
    state: 'Delhi',
  },
  {
    label: 'Packaged food in Maharashtra',
    prompt: 'I want to manufacture packaged food in Maharashtra.',
    sector: 'Manufacturing',
    state: 'Maharashtra',
  },
  {
    label: 'IT company in Bengaluru',
    prompt: 'I want to start a small IT company in Bengaluru.',
    sector: 'Software & Services',
    state: 'Karnataka',
  },
  {
    label: 'Beauty salon in West Bengal',
    prompt: 'I want to open a beauty salon in West Bengal.',
    sector: 'Personal Care',
    state: 'West Bengal',
  },
];

export const DEMO_BUSINESS_PROFILE: BusinessProfile = {
  id: 'demo-mussys-kitchen',
  businessName: "Mussy's Kitchen",
  applicantName: 'Ananya Chatterjee',
  applicantEmail: 'owner@mussyskitchen.example',
  applicantPhone: '+91 98300 00142',
  description:
    'A delivery-only cloud kitchen in South Kolkata preparing home-style Bengali and North Indian meal boxes, selling primarily through online food aggregators and direct local orders.',
  category: 'cloud_kitchen',
  categoryLabel: 'Cloud Kitchen',
  state: 'West Bengal',
  city: 'Kolkata',
  activities: [
    'Commercial meal preparation & cooking',
    'Delivery-only orders via online food aggregators',
    'Direct packaged meal boxes for local consumers',
  ],
  ownershipType: 'Sole Proprietorship',
  employeeCount: 4,
  turnoverRange: 'Below ₹12 lakh',
  premisesType: 'Rented commercial space',
  involvesFood: true,
  foodPreparationType: 'Cloud kitchen / Delivery only',
  involvesManufacturing: false,
  involvesImportExport: false,
  interstateSupply: false,
  sellsViaPlatforms: true,
  usesCommercialGasOrPower: true,
  isDemo: true,
  updatedAt: '2026-12-29T05:00:00.000Z',
};
