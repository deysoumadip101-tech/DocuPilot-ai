import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Landmark,
  Layers,
  Mic,
  Route,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { EXAMPLE_PROMPTS, HERO_IMAGE, SERVICE_IMAGES } from '../data/demoProfile';
import { APP_STRINGS } from '../data/translations';
import type { SupportedLanguage } from '../types/compliance';
import { AshokaStambhaEmblem } from './AshokaStambhaEmblem';
import { WrittenDemoSection } from './WrittenDemoSection';

interface LandingPageProps {
  language: SupportedLanguage;
  onStartDiscovery: (initialPrompt?: string) => void;
}

const SERVICE_CARDS = [
  {
    title: 'Cloud Kitchens & Food Delivery',
    location: 'West Bengal · Maharashtra · Delhi',
    description:
      'Navigate FSSAI Basic vs State tiers, Municipal Certificate of Enlistment, Professional Tax, and aggregator readiness.',
    prompt: 'I want to start a cloud kitchen in Kolkata.',
    image: SERVICE_IMAGES.cloudKitchen,
    alt: 'Modern Indian cloud kitchen prep counter with stainless steel tables and chef plating meal boxes',
  },
  {
    title: 'Retail Shops & Apparel Boutiques',
    location: 'Delhi · Mumbai · Jaipur',
    description:
      'Understand GST goods thresholds, Shops & Establishments rules, local trade licenses, and building fire norms.',
    prompt: 'I want to open a clothing shop in Delhi.',
    image: SERVICE_IMAGES.retailBoutique,
    alt: 'Contemporary Indian boutique clothing shop interior with garments on brushed brass racks',
  },
  {
    title: 'IT, SaaS & Consulting Studios',
    location: 'Bengaluru · Hyderabad · Pune',
    description:
      'Compare Sole Proprietorship vs LLP/Pvt Ltd incorporation, DPIIT Startup India recognition, and interstate billing GST.',
    prompt: 'I want to start a small IT company in Bengaluru.',
    image: SERVICE_IMAGES.techStudio,
    alt: 'Bright software startup office in Bengaluru with two Indian engineers collaborating on laptops',
  },
  {
    title: 'Packaged Food & Manufacturing',
    location: 'Maharashtra · Gujarat · Tamil Nadu',
    description:
      'Map FSSAI manufacturing licenses, State Pollution Control Board CTE/CTO consents, and Legal Metrology labelling.',
    prompt: 'I want to manufacture packaged food in Maharashtra.',
    image: SERVICE_IMAGES.foodMfg,
    alt: 'Hygienic small-batch packaged food manufacturing facility in India with amber glass jars',
  },
];

const FEATURE_ICONS = [Landmark, Route, ShieldCheck, ClipboardCheck, Mic, FileText];

const ARCHITECTURE_LAYERS: Record<
  SupportedLanguage,
  {
    floatingTitle: string;
    floatingSub: string;
    strip: Array<{ code: string; title: string; detail: string }>;
  }
> = {
  'en-IN': {
    floatingTitle: '4-Phase Roadmap',
    floatingSub: 'Adaptive sector guidance',
    strip: [
      {
        code: 'LAYER 01',
        title: 'Natural Intake & Voice',
        detail: 'Plain-language business description in English, Hindi, or Bengali',
      },
      {
        code: 'LAYER 02',
        title: 'Official-Source RAG',
        detail: 'Retrieves MCA, GST, Udyam, FSSAI, DGFT & state portal rules',
      },
      {
        code: 'LAYER 03',
        title: 'Checklists & Draft PDFs',
        detail: 'Downloadable document checklists and preparation forms',
      },
    ],
  },
  'hi-IN': {
    floatingTitle: '4-चरणीय रोडमैप',
    floatingSub: 'क्षेत्र-अनुकूल मार्गदर्शन',
    strip: [
      {
        code: 'स्तर 01',
        title: 'सरल विवरण और वॉयस',
        detail: 'अंग्रेज़ी, हिन्दी या बांग्ला में अपने व्यवसाय की जानकारी दें',
      },
      {
        code: 'स्तर 02',
        title: 'आधिकारिक स्रोत RAG',
        detail: 'MCA, GST, Udyam, FSSAI, DGFT व राज्य पोर्टल से नियम जांच',
      },
      {
        code: 'स्तर 03',
        title: 'चेकलिस्ट और ड्राफ्ट PDF',
        detail: 'डाउनलोड करने योग्य दस्तावेज़ सूची और तैयारी ड्राफ्ट',
      },
    ],
  },
  'bn-IN': {
    floatingTitle: '৪-ধাপের রোডম্যাপ',
    floatingSub: 'খাত-ভিত্তিক নির্দেশিকা',
    strip: [
      {
        code: 'স্তর ০১',
        title: 'সহজ বিবরণ ও ভয়েস',
        detail: 'ইংরেজি, হিন্দি বা বাংলায় আপনার ব্যবসার কথা জানান',
      },
      {
        code: 'স্তর ০২',
        title: 'অফিসিয়াল সোর্স RAG',
        detail: 'MCA, GST, Udyam, FSSAI, DGFT ও রাজ্য পোর্টাল থেকে তথ্য যাচাই',
      },
      {
        code: 'স্তর ০৩',
        title: 'চেকলিস্ট ও ড্রাফ্ট PDF',
        detail: 'ডাউনলোডযোগ্য নথির তালিকা ও প্রস্তুতি ফর্ম',
      },
    ],
  },
};

export function LandingPage({ language, onStartDiscovery }: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const t = APP_STRINGS[language];
  const arch = ARCHITECTURE_LAYERS[language];

  const scrollToWalkthrough = () => {
    const el = document.querySelector('#demo-walkthrough');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-transparent">
      {/* Multi-Layer Spatial Hero Section */}
      <section className="relative overflow-hidden border-b border-[#EAD8DD] bg-gradient-to-b from-[#FFFBFA]/60 via-[#FDF2F4]/55 to-[#F9DFE6]/45 pb-20 lg:pb-28">
        {/* Background Plane 0: Architectural grid + dot matrix accent */}
        <div
          className="bg-grid-layer pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div
          className="bg-dot-layer pointer-events-none absolute top-0 right-0 h-80 w-80 opacity-45"
          aria-hidden="true"
        />

        {/* Background Plane 1: Soft pre-softened radial ambient glow (zero blur filter) */}
        <div
          className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(249,206,217,0.58) 0%, rgba(252,232,236,0.22) 48%, transparent 72%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-[6%] h-[480px] w-[480px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(235,184,199,0.48) 0%, rgba(253,242,244,0.2) 50%, transparent 74%)',
          }}
          aria-hidden="true"
        />

        {/* Background Plane 2: Subtle diagonal architectural ribbon panel */}
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 hidden h-44 w-[120%] -rotate-2 border-t border-[#EAD8DD]/90 bg-[#FFFBFA]/80 lg:block"
          aria-hidden="true"
        />

        {/* Background Plane 3: Large moving Ashoka Stambha / Chakra emblem */}
        <div
          className="pointer-events-none absolute top-1/2 -right-24 hidden -translate-y-1/2 opacity-70 lg:block xl:-right-10"
          aria-hidden="true"
        >
          <AshokaStambhaEmblem size={440} variant="hero" imageOpacity={0.22} />
        </div>

        {/* Foreground Plane 4: Content Grid */}
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 md:px-8 lg:grid-cols-12 lg:gap-14 lg:pt-16">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#EAD8DD] bg-white/95 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#B91C3C] shadow-layer-sm">
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.hero.eyebrow}</span>
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.1vw,3.55rem)] leading-[1.08] font-semibold tracking-tight text-[#3B0A1A] text-balance">
              {t.hero.heading}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6E4A56]">
              {t.hero.description}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartDiscovery()}
                className="shadow-layer-md inline-flex items-center gap-2 rounded-xl bg-[#B91C3C] px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-transform hover:-translate-y-0.5 hover:bg-[#961530] cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={scrollToWalkthrough}
                className="shadow-layer-sm rounded-xl border border-[#DCC2C9] bg-white px-5 py-3 text-sm font-medium text-[#3B0A1A] whitespace-nowrap shrink-0 transition-transform hover:-translate-y-0.5 hover:bg-[#FCE8EC] cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>

            {/* Popular example links (starts after Sign In) */}
            <div className="relative mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6E4A56]">
              <span className="font-medium text-[#3B0A1A]">{t.hero.popularLabel}</span>
              {[
                {
                  prompt: EXAMPLE_PROMPTS[0].prompt,
                  label:
                    language === 'hi-IN'
                      ? 'कोलकाता में क्लाउड किचन'
                      : language === 'bn-IN'
                        ? 'কলকাতায় ক্লাউড কিচেন'
                        : EXAMPLE_PROMPTS[0].label,
                },
                {
                  prompt: EXAMPLE_PROMPTS[1].prompt,
                  label:
                    language === 'hi-IN'
                      ? 'दिल्ली में कपड़ों की दुकान'
                      : language === 'bn-IN'
                        ? 'দিল্লিতে পোশাকের দোকান'
                        : EXAMPLE_PROMPTS[1].label,
                },
                {
                  prompt: EXAMPLE_PROMPTS[2].prompt,
                  label:
                    language === 'hi-IN'
                      ? 'महाराष्ट्र में पैकेज्ड फ़ूड'
                      : language === 'bn-IN'
                        ? 'মহারাষ্ট্রে প্যাকেজড ফুড'
                        : EXAMPLE_PROMPTS[2].label,
                },
              ].map((ex) => (
                <button
                  key={ex.prompt}
                  type="button"
                  onClick={() => onStartDiscovery(ex.prompt)}
                  className="underline decoration-[#DCC2C9] underline-offset-4 transition-colors hover:text-[#B91C3C] hover:decoration-[#B91C3C] cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5-Layer Stacked Visual Card Deck */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            {/* Back Plate A: tilted rose card */}
            <div
              className="pointer-events-none absolute -top-4 -right-3 bottom-4 left-4 hidden -rotate-3 rounded-3xl border border-[#DFBCC6] bg-gradient-to-br from-[#F9D8E1] to-[#FCE8EC] shadow-layer-sm sm:block"
              aria-hidden="true"
            />
            {/* Back Plate B: counter-tilted warm white card */}
            <div
              className="pointer-events-none absolute top-3 -right-2 -bottom-4 left-2 hidden rotate-2 rounded-3xl border border-[#E7CFD6] bg-[#FFFBFA] shadow-layer-md sm:block"
              aria-hidden="true"
            />

            {/* Primary editorial photo frame */}
            <div className="shadow-layer-lg relative aspect-[4/4.3] overflow-hidden rounded-3xl border border-[#DCC2C9] bg-[#FCE8EC]">
              {!imgErrors.hero ? (
                <img
                  src={HERO_IMAGE}
                  alt="Indian entrepreneur reviewing business launch plans at a sunlit wooden desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, hero: true }))}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#FDF2F4] to-[#FCE8EC] p-8 text-center">
                  <Building2 className="h-12 w-12 text-[#B91C3C]" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl font-semibold text-[#3B0A1A]">
                    DocuPilot
                  </p>
                  <p className="mt-1 text-sm text-[#6E4A56]">{t.footer.tagline}</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#240610]/70 via-transparent to-transparent" />
            </div>

            {/* Foreground Floating Card 1: Top-left overlapping photo corner */}
            <div className="layer-float shadow-layer-md absolute -top-5 -left-2 hidden items-center gap-2.5 rounded-2xl border border-[#EAD8DD] bg-[#FFFBFA] px-3.5 py-2.5 sm:flex lg:-left-8">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF2F4] border border-[#EAD8DD]">
                <AshokaStambhaEmblem size={24} variant="compact" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#3B0A1A]">{arch.floatingTitle}</p>
                <p className="text-[11px] text-[#6E4A56]">{arch.floatingSub}</p>
              </div>
            </div>

            {/* Foreground Floating Card 2: Bottom overlapping card */}
            <div className="layer-float-delayed shadow-layer-lg absolute -bottom-6 inset-x-3 rounded-2xl border border-[#EAD8DD] bg-[#FFFBFA] p-4 sm:left-6 sm:-right-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#B91C3C]">
                  {t.hero.layerBadgeTitle}
                </p>
                <Route className="h-4 w-4 text-[#B91C3C] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-1 font-mono text-[11px] font-medium text-[#3B0A1A]">
                {t.hero.layerBadgeSub}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping 3-Layer Architecture Deck bridging Hero -> Features */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-5 md:px-8">
        <div className="relative">
          <div
            className="pointer-events-none absolute inset-x-5 top-3 -bottom-3 hidden rounded-3xl border border-[#E6CCD3] bg-[#FDF2F4] shadow-layer-sm md:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-md relative grid divide-y divide-[#EAD8DD] overflow-hidden rounded-3xl border border-[#DCC2C9] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {arch.strip.map((item) => (
              <div
                key={item.code}
                className="p-5 transition-colors hover:bg-[#FDF2F4]/60 md:p-6"
              >
                <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#B91C3C]">
                  {item.code}
                </p>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-[#3B0A1A]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6E4A56]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights on Elevated Layered Cards */}
      <section className="relative mx-auto max-w-6xl px-5 pt-20 pb-16 md:px-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#3B0A1A] sm:text-3xl">
          {t.features.title}
        </h2>
        <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((item, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            return (
              <div key={item.title} className="relative">
                {/* Back depth plate */}
                <div
                  className="pointer-events-none absolute inset-x-2 top-2 -bottom-2 rounded-2xl border border-[#EAD8DD] bg-[#FDF2F4]/80"
                  aria-hidden="true"
                />
                <div className="layer-hover-lift shadow-layer-sm relative h-full rounded-2xl border border-[#EAD8DD] bg-white p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F2D5DD] bg-[#FDF2F4]">
                    <Icon className="h-5 w-5 text-[#B91C3C]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#3B0A1A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explore Services with Fanned Double-Plate Backing */}
      <section
        id="explore-services"
        className="relative overflow-hidden border-y border-[#EAD8DD] bg-gradient-to-b from-[#FDF2F4]/72 via-[#FCE8EC]/48 to-[#FDF2F4]/72 py-20"
      >
        <div
          className="bg-dot-layer pointer-events-none absolute inset-0 opacity-35"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-balance">
                {t.services.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6E4A56]">
                {t.services.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartDiscovery('I want to open a beauty salon in West Bengal.')}
              className="shadow-layer-sm rounded-xl border border-[#DCC2C9] bg-white px-4 py-2 text-sm font-medium text-[#B91C3C] whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:bg-[#FFFBFA] cursor-pointer self-start md:self-auto"
            >
              {t.services.exploreSalon}
            </button>
          </div>

          <div className="mt-12 grid gap-9 md:grid-cols-2">
            {SERVICE_CARDS.map((card, idx) => (
              <div key={card.title} className="relative">
                {/* Fanned back sheet 1 */}
                <div
                  className={`pointer-events-none absolute -inset-x-1 top-3 -bottom-3 rounded-3xl border border-[#E5CBD2] bg-[#F7E0E6]/75 shadow-layer-sm ${
                    idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                  }`}
                  aria-hidden="true"
                />
                {/* Fanned back sheet 2 */}
                <div
                  className="pointer-events-none absolute inset-x-2 top-2 -bottom-2 rounded-3xl border border-[#EAD8DD] bg-[#FFF8F9]"
                  aria-hidden="true"
                />
                <article className="layer-hover-lift shadow-layer-md group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#DCC2C9] bg-white">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#FCE8EC]">
                    {!imgErrors[`svc-${idx}`] ? (
                      <img
                        src={card.image}
                        alt={card.alt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [`svc-${idx}`]: true }))}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#FDF2F4]">
                        <UtensilsCrossed className="h-8 w-8 text-[#B91C3C]" />
                      </div>
                    )}
                    {/* Subtle layered location badge */}
                    <p className="absolute bottom-3 left-3 rounded-lg border border-[#EAD8DD] bg-[#FFFBFA]/95 px-3 py-1 text-[11px] font-medium text-[#3B0A1A] shadow-layer-sm">
                      {card.location}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-semibold text-[#3B0A1A]">
                      {card.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6E4A56]">
                      {card.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#EAD8DD] pt-4">
                      <button
                        type="button"
                        onClick={() => onStartDiscovery(card.prompt)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B91C3C] transition-colors hover:text-[#961530] cursor-pointer"
                      >
                        <span>{t.services.startPathway}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-xs text-[#6E4A56]">{t.services.interactiveGuide}</span>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Written Demo Case Study Section (multi-sheet dossier) */}
      <WrittenDemoSection
        strings={t.demo}
        onStartOwn={() => onStartDiscovery()}
      />

      {/* How It Works — Staggered Multi-Layer Staircase */}
      <section id="how-it-works" className="relative overflow-hidden mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-balance">
            {t.howItWorks.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="relative mt-12">
          {/* Connecting guide rail on desktop */}
          <div
            className="pointer-events-none absolute top-14 inset-x-10 hidden h-px bg-gradient-to-r from-[#EAD8DD] via-[#B91C3C]/40 to-[#EAD8DD] lg:block"
            aria-hidden="true"
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:items-start">
            {t.howItWorks.steps.map((item, idx) => (
              <div
                key={item.step}
                className={`relative ${
                  idx === 1 ? 'lg:mt-5' : idx === 2 ? 'lg:mt-10' : idx === 3 ? 'lg:mt-14' : ''
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-x-2 top-2 -bottom-2 rounded-2xl border border-[#EAD8DD] bg-[#FDF2F4]"
                  aria-hidden="true"
                />
                <div className="layer-hover-lift shadow-layer-sm relative rounded-2xl border border-[#DCC2C9] bg-white p-6">
                  <p className="inline-flex rounded-lg border border-[#F2D5DD] bg-[#FDF2F4] px-2.5 py-1 font-mono text-xs font-semibold text-[#B91C3C] tabular-nums">
                    {item.step}
                  </p>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#3B0A1A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Official Sources — Layered Portal Dossier */}
      <section
        id="about"
        className="relative overflow-hidden border-y border-[#EAD8DD] bg-gradient-to-br from-[#FDF2F4] via-[#FCE8EC]/55 to-[#FFFBFA] py-20"
      >
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 opacity-45"
          aria-hidden="true"
        >
          <AshokaStambhaEmblem size={320} variant="hero" imageOpacity={0.18} />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 md:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-balance">
                {t.trust.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#6E4A56]">
                {t.trust.description}
              </p>
            </div>
            <div className="relative lg:col-span-7">
              <div
                className="pointer-events-none absolute -inset-x-1 top-3 -bottom-3 hidden -rotate-1 rounded-3xl border border-[#E5CBD2] bg-[#F8DFE6]/75 shadow-layer-sm sm:block"
                aria-hidden="true"
              />
              <div className="shadow-layer-md relative rounded-3xl border border-[#DCC2C9] bg-white p-6 md:p-8">
                <p className="text-xs font-semibold tracking-[0.12em] text-[#B91C3C]">
                  {t.trust.portalsLabel}
                </p>
                <div className="mt-4 grid gap-x-6 gap-y-2 text-sm text-[#3B0A1A] sm:grid-cols-2">
                  {[
                    { name: 'Ministry of Corporate Affairs', url: 'https://www.mca.gov.in' },
                    { name: 'GST Portal (CBIC)', url: 'https://www.gst.gov.in' },
                    { name: 'Udyam Registration (MSME)', url: 'https://udyamregistration.gov.in' },
                    { name: 'FSSAI FoSCoS Licensing', url: 'https://foscos.fssai.gov.in' },
                    { name: 'National Single Window System', url: 'https://www.nsws.gov.in' },
                    { name: 'DGFT (Import Export Code)', url: 'https://www.dgft.gov.in' },
                  ].map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex items-center justify-between border-b border-[#EAD8DD] py-3 transition-colors hover:border-[#B91C3C] hover:text-[#B91C3C]"
                    >
                      <span>{src.name}</span>
                      <span className="font-mono text-xs text-[#6E4A56]">↗</span>
                    </a>
                  ))}
                </div>
                <div className="mt-6 rounded-xl border border-[#EAD8DD] bg-[#FDF2F4]/80 px-4 py-3.5 text-xs leading-relaxed text-[#6E4A56]">
                  <span className="font-semibold text-[#3B0A1A]">{t.trust.disclaimerPrefix}</span>{' '}
                  {t.trust.disclaimer}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ on Stacked Panel */}
      <section className="mx-auto max-w-4xl px-5 pt-20 pb-24 md:px-8">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-center">
          {t.faq.title}
        </h2>
        <div className="relative mt-10">
          <div
            className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 hidden rounded-3xl border border-[#EAD8DD] bg-[#FDF2F4] shadow-layer-sm sm:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-md relative divide-y divide-[#EAD8DD] rounded-3xl border border-[#DCC2C9] bg-white px-6 md:px-8">
            {t.faq.items.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-[#3B0A1A] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#B91C3C] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#6E4A56]">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Overlapping Floating Final CTA Card bridging Footer */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 md:px-8">
        <div className="relative -mb-14">
          <div
            className="pointer-events-none absolute inset-x-4 top-3 -bottom-2.5 hidden rounded-3xl border border-[#B91C3C]/18 bg-[#5A1E31]/16 sm:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-lg relative overflow-hidden rounded-3xl border border-[#5A1E31] bg-[#3B0A1A] px-7 py-10 text-white md:flex md:items-center md:justify-between md:gap-8 md:px-12 md:py-12">
            <div
              className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(185,28,60,0.34) 0%, transparent 70%)',
              }}
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                {t.cta.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-white/80">
                {t.cta.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartDiscovery()}
              className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-[#B91C3C] px-6 py-3.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:bg-[#961530] cursor-pointer md:mt-0"
            >
              <span>{t.cta.button}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#EAD8DD] bg-[#FDF2F4]/60 pt-24 pb-10">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <AshokaStambhaEmblem size={24} variant="compact" />
              <div>
                <p className="font-display text-lg font-semibold text-[#3B0A1A]">DocuPilot</p>
                <p className="mt-0.5 text-xs text-[#6E4A56]">{t.footer.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-[#6E4A56]">{t.footer.independent}</p>
          </div>
          <p className="mt-5 border-t border-[#EAD8DD] pt-4 text-xs leading-relaxed text-[#6E4A56]">
            {t.trust.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
}
