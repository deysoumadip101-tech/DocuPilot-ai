import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Mic,
  MicOff,
} from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../data/demoProfile';
import { APP_STRINGS } from '../data/translations';
import type {
  BusinessProfile,
  DiscoveryQuestion,
  OwnershipType,
  PremisesType,
  SupportedLanguage,
  TurnoverRange,
} from '../types/compliance';
import {
  getAdaptiveQuestionsForIntent,
  parseBusinessDescription,
  type ParsedBusinessIntent,
} from '../utils/complianceEngine';
import { DisclaimerBanner } from './DisclaimerBanner';

interface BusinessDiscoveryProps {
  initialPrompt?: string;
  language?: SupportedLanguage;
  aiConfigured: boolean;
  onComplete: (profile: BusinessProfile, mode: 'gemini-rag' | 'rule-engine-demo') => Promise<void>;
  onCancel: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function BusinessDiscovery({
  initialPrompt = '',
  language = 'en-IN',
  aiConfigured,
  onComplete,
  onCancel,
}: BusinessDiscoveryProps) {
  const t = APP_STRINGS[language].discovery;
  const [step, setStep] = useState<'describe' | 'questions' | 'review'>('describe');
  const [description, setDescription] = useState(initialPrompt);
  const [descError, setDescError] = useState('');
  const [intent, setIntent] = useState<ParsedBusinessIntent | null>(null);
  const [questions, setQuestions] = useState<DiscoveryQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | number | boolean>>({});
  const [questionError, setQuestionError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim().length > 0) {
      setDescription(initialPrompt);
    }
  }, [initialPrompt]);

  const handleVoiceToggle = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('Microphone speech recognition is not supported in this browser. Please type your description.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setVoiceNote('Voice captured. Review your description and click Continue.');
        }
      };
      recognition.onerror = () => {
        setVoiceNote('Could not access microphone. Please use text input.');
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setVoiceNote('Listening... Describe your business and city.');
      setIsListening(true);
      recognition.start();
    } catch {
      setVoiceNote('Microphone access unavailable. Please type your description.');
      setIsListening(false);
    }
  };

  const handleDescribeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < 10) {
      setDescError('Please describe your business idea in at least a short sentence (e.g., business type and city).');
      return;
    }
    setDescError('');
    const parsed = parseBusinessDescription(trimmed);
    const adaptive = getAdaptiveQuestionsForIntent(parsed);
    setIntent(parsed);
    setQuestions(adaptive);
    setAnswers({
      businessName: parsed.suggestedBusinessName,
      state: parsed.state || 'West Bengal',
      city: parsed.city || '',
      ownershipType: 'Sole Proprietorship',
      turnoverRange: 'Below ₹12 lakh',
      employeeCount: 2,
      premisesType: parsed.category === 'it_software' ? 'Co-working / Shared kitchen' : 'Rented commercial space',
      foodPreparationType: parsed.foodPreparationType || 'Cloud kitchen / Delivery only',
      usesCommercialGasOrPower: parsed.involvesFood,
      sellsViaPlatforms: parsed.sellsViaPlatforms,
      interstateSupply: parsed.category === 'it_software' || parsed.category === 'ecommerce_trading',
      involvesImportExport: parsed.involvesImportExport,
    });
    setStep('questions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuestionsSubmit = (e: FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    for (const q of questions) {
      if (!q.required) continue;
      const val = answers[q.field];
      if (val === undefined || val === null || String(val).trim() === '') {
        missing.push(q.prompt);
      }
      if (q.inputType === 'number' && (Number.isNaN(Number(val)) || Number(val) < 0)) {
        missing.push('Valid employee count (0 or higher)');
      }
    }
    if (missing.length > 0) {
      setQuestionError(`Please complete required details: ${missing.slice(0, 2).join(' · ')}`);
      return;
    }
    setQuestionError('');
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildProfile = (isDemo: boolean): BusinessProfile => {
    const safeIntent = intent ?? parseBusinessDescription(description);
    const rawCount = answers.employeeCount;
    const empCount =
      rawCount === '' || rawCount === undefined || rawCount === null
        ? null
        : Math.max(0, Math.floor(Number(rawCount)));

    return {
      id: `biz-${Date.now()}`,
      businessName: String(answers.businessName || safeIntent.suggestedBusinessName || 'My Business').trim(),
      applicantName: '',
      applicantEmail: '',
      applicantPhone: '',
      description: description.trim(),
      category: safeIntent.category,
      categoryLabel: safeIntent.categoryLabel,
      state: String(answers.state || safeIntent.state || 'West Bengal'),
      city: String(answers.city || safeIntent.city || '').trim(),
      activities: safeIntent.suggestedActivities,
      ownershipType: (answers.ownershipType as OwnershipType) || 'Undecided',
      employeeCount: Number.isNaN(empCount) ? null : empCount,
      turnoverRange: (answers.turnoverRange as TurnoverRange) || 'Unsure',
      premisesType: (answers.premisesType as PremisesType) || 'Rented commercial space',
      involvesFood: safeIntent.involvesFood,
      foodPreparationType: safeIntent.involvesFood
        ? (answers.foodPreparationType as BusinessProfile['foodPreparationType'])
        : 'Not applicable',
      involvesManufacturing: safeIntent.involvesManufacturing,
      involvesImportExport: Boolean(answers.involvesImportExport),
      interstateSupply: Boolean(answers.interstateSupply),
      sellsViaPlatforms: Boolean(answers.sellsViaPlatforms),
      usesCommercialGasOrPower: Boolean(answers.usesCommercialGasOrPower),
      isDemo,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleGenerate = async (mode: 'gemini-rag' | 'rule-engine-demo') => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const profile = buildProfile(mode === 'rule-engine-demo');
      await onComplete(profile, mode);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to complete compliance assessment right now. You can retry or use the Official-Source Rule Engine.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={step === 'describe' ? onCancel : () => setStep(step === 'review' ? 'questions' : 'describe')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E4A56] transition-colors hover:text-[#3B0A1A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{step === 'describe' ? t.backHome : 'Previous step'}</span>
        </button>

        {/* Step Indicator */}
        <ol className="flex items-center gap-3 text-xs font-medium text-[#6E4A56]" aria-label="Discovery progress">
          {[
            { id: 'describe', label: '1. Describe' },
            { id: 'questions', label: '2. Questions' },
            { id: 'review', label: '3. Assess' },
          ].map((item) => {
            const isCurrent = step === item.id;
            const isPast =
              (step === 'questions' && item.id === 'describe') ||
              (step === 'review' && item.id !== 'review');
            return (
              <li
                key={item.id}
                className={`flex items-center gap-1.5 ${
                  isCurrent ? 'text-[#B91C3C] font-semibold' : isPast ? 'text-[#3B0A1A]' : 'text-[#9A7A84]'
                }`}
              >
                {isPast && <Check className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />}
                <span>{item.label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step 1: Natural Language Description */}
      {step === 'describe' && (
        <div className="relative mt-8">
          <div
            className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 hidden -rotate-[0.6deg] rounded-3xl border border-[#E6CCD3] bg-[#FDF2F4] shadow-layer-sm sm:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-md relative rounded-3xl border border-[#DCC2C9] bg-white p-6 md:p-10">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#B91C3C]">
            {t.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#3B0A1A] text-balance">
            {t.heading}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
            {t.subheading}
          </p>

          <form onSubmit={handleDescribeSubmit} className="mt-6" noValidate>
            <label htmlFor="business-description" className="sr-only">
              Describe your business idea
            </label>
            <textarea
              id="business-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (descError) setDescError('');
              }}
              placeholder="Example: I want to start a cloud kitchen in Kolkata selling Bengali meal boxes via delivery apps..."
              className="w-full rounded-xl border border-[#DCC2C9] bg-[#FFFBFA] p-4 text-base text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
            />

            {descError && (
              <p className="mt-2 text-xs font-medium text-[#B91C3C]" role="alert">
                {descError}
              </p>
            )}

            {voiceNote && (
              <p className="mt-2 text-xs text-[#6E4A56]" role="status">
                {voiceNote}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isListening
                    ? 'border-[#B91C3C] bg-[#FFF1F2] text-[#B91C3C]'
                    : 'border-[#DCC2C9] bg-[#FDF2F4] text-[#3B0A1A] hover:bg-[#FCE8EC]'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>{t.stopBtn}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>{t.speakBtn}</span>
                  </>
                )}
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#B91C3C] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] cursor-pointer"
              >
                <span>{t.continueBtn}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Example prompts */}
          <div className="mt-8 border-t border-[#EAD8DD] pt-6">
            <p className="text-xs font-semibold tracking-[0.08em] text-[#6E4A56]">
              EXAMPLE BUSINESS PROMPTS
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setDescription(ex.prompt);
                    setDescError('');
                  }}
                  className="flex flex-col items-start rounded-xl border border-[#EAD8DD] bg-[#FFFBFA] px-4 py-3 text-left transition-colors hover:border-[#B91C3C] hover:bg-[#FDF2F4] cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#3B0A1A]">{ex.prompt}</span>
                  <span className="mt-0.5 text-xs text-[#6E4A56]">
                    {ex.sector} · {ex.state}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Step 2: Adaptive Questions */}
      {step === 'questions' && intent && (
        <div className="relative mt-8">
          <div
            className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 hidden -rotate-[0.6deg] rounded-3xl border border-[#E6CCD3] bg-[#FDF2F4] shadow-layer-sm sm:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-md relative rounded-3xl border border-[#DCC2C9] bg-white p-6 md:p-10">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#B91C3C]">
            DETECTED SECTOR: {intent.categoryLabel.toUpperCase()}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#3B0A1A]">
            Answer a few tailored questions
          </h1>
          <p className="mt-2 text-sm text-[#6E4A56]">
            We ask only questions relevant to{' '}
            <span className="font-medium text-[#3B0A1A]">{intent.categoryLabel}</span>
            {intent.state ? ` in ${intent.state}` : ''} — skipping unrelated licenses automatically.
          </p>

          <form onSubmit={handleQuestionsSubmit} className="mt-7 space-y-6" noValidate>
            {questions.map((q) => (
              <div key={q.id} className="border-b border-[#EAD8DD] pb-5 last:border-b-0">
                {q.inputType === 'boolean' ? (
                  <p id={q.id} className="block text-sm font-semibold text-[#3B0A1A]">
                    {q.prompt}
                    {q.required && <span className="ml-1 text-[#B91C3C]">*</span>}
                  </p>
                ) : (
                  <label
                    htmlFor={q.id}
                    className="block text-sm font-semibold text-[#3B0A1A]"
                  >
                    {q.prompt}
                    {q.required && <span className="ml-1 text-[#B91C3C]">*</span>}
                  </label>
                )}
                <p className="mt-1 text-xs text-[#6E4A56]">{q.helperText}</p>

                {q.inputType === 'text' && (
                  <input
                    id={q.id}
                    type="text"
                    value={String(answers[q.field] ?? '')}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.field]: e.target.value }))
                    }
                    placeholder={q.placeholder}
                    className="mt-3 w-full max-w-md rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] focus:border-[#B91C3C] focus:outline-none"
                  />
                )}

                {q.inputType === 'number' && (
                  <input
                    id={q.id}
                    type="number"
                    min={0}
                    max={50000}
                    value={String(answers[q.field] ?? '')}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.field]: e.target.value === '' ? '' : Number(e.target.value),
                      }))
                    }
                    placeholder={q.placeholder}
                    className="mt-3 w-40 rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 font-mono text-sm text-[#3B0A1A] tabular-nums focus:border-[#B91C3C] focus:outline-none"
                  />
                )}

                {q.inputType === 'select' && q.options && (
                  <select
                    id={q.id}
                    value={String(answers[q.field] ?? '')}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.field]: e.target.value }))
                    }
                    className="mt-3 w-full max-w-md rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] focus:border-[#B91C3C] focus:outline-none"
                  >
                    {q.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                        {opt.description ? ` — ${opt.description}` : ''}
                      </option>
                    ))}
                  </select>
                )}

                {q.inputType === 'boolean' && (
                  <div className="mt-3 flex gap-2" role="radiogroup" aria-labelledby={q.id}>
                    {[
                      { val: true, label: 'Yes' },
                      { val: false, label: 'No' },
                    ].map((choice) => {
                      const active = answers[q.field] === choice.val;
                      return (
                        <button
                          key={choice.label}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.field]: choice.val }))
                          }
                          aria-pressed={active}
                          className={`rounded-lg border px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#B91C3C] bg-[#FCE8EC] text-[#3B0A1A]'
                              : 'border-[#DCC2C9] bg-[#FFFBFA] text-[#6E4A56] hover:bg-[#FDF2F4]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {questionError && (
              <p className="rounded-lg bg-[#FFF1F2] px-4 py-2.5 text-xs font-medium text-[#B91C3C]" role="alert">
                {questionError}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#B91C3C] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] cursor-pointer"
              >
                <span>Review &amp; Generate Assessment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
        </div>
      )}

      {/* Step 3: Review & Choose Engine */}
      {step === 'review' && intent && (
        <div className="relative mt-8">
          <div
            className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 hidden -rotate-[0.6deg] rounded-3xl border border-[#E6CCD3] bg-[#FDF2F4] shadow-layer-sm sm:block"
            aria-hidden="true"
          />
          <div className="shadow-layer-md relative rounded-3xl border border-[#DCC2C9] bg-white p-6 md:p-10">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#B91C3C]">
            READY TO ASSESS
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#3B0A1A]">
            Confirm your business summary
          </h1>

          <dl className="mt-6 grid gap-4 border-y border-[#EAD8DD] py-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#6E4A56]">Business Name</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A]">{String(answers.businessName)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Category</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A]">{intent.categoryLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Location</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A]">
                {String(answers.city)}, {String(answers.state)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Ownership Structure</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A]">{String(answers.ownershipType)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Expected Annual Turnover</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A]">{String(answers.turnoverRange)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E4A56]">Employees &amp; Premises</dt>
              <dd className="mt-0.5 font-medium text-[#3B0A1A] tabular-nums">
                {String(answers.employeeCount)} staff · {String(answers.premisesType)}
              </dd>
            </div>
          </dl>

          {submitError && (
            <div className="mt-5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-sm text-[#881337]" role="alert">
              <p className="font-semibold">Live AI Assessment Unavailable</p>
              <p className="mt-1 text-xs leading-relaxed">{submitError}</p>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleGenerate('rule-engine-demo')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#B91C3C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#961530] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Generate Compliance Roadmap (Official-Source Engine)</span>
            </button>

            {aiConfigured && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleGenerate('gemini-rag')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3B0A1A] bg-white px-5 py-3 text-sm font-medium text-[#3B0A1A] transition-colors hover:bg-[#FDF2F4] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Enhance with Live Gemini AI</span>
              </button>
            )}
          </div>

          <p className="mt-3 text-xs text-[#6E4A56]">
            {aiConfigured
              ? 'Live Gemini AI is available for RAG synthesis grounded in our official Indian regulatory knowledge base.'
              : 'Running in zero-key Official-Source Rule Engine mode using curated Indian government portals (no API key required).'}
          </p>

          <div className="mt-6">
            <DisclaimerBanner compact />
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
