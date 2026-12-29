import { useRef, useState, type FormEvent } from 'react';
import {
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BusinessProfile,
  ComplianceAssessment,
  SupportedLanguage,
} from '../types/compliance';
import { chatWithGeminiApi } from '../utils/api';
import { generateDemoContextualAnswer } from '../utils/complianceEngine';

interface VoiceAssistantViewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  aiConfigured: boolean;
  initialLanguage?: SupportedLanguage;
}

interface VoiceTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: SupportedLanguage;
  engineLabel?: string;
  citations?: Array<{ title: string; url: string; authority: string }>;
}

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  native: string;
  samplePrompt: string;
  greeting: string;
}> = [
  {
    code: 'en-IN',
    label: 'English',
    native: 'English',
    samplePrompt: 'What licenses do I need first for my business?',
    greeting: 'Tap the microphone or type your question in English about your registrations, documents, or fees.',
  },
  {
    code: 'hi-IN',
    label: 'Hindi',
    native: 'हिन्दी',
    samplePrompt: 'Mere business ke liye kaunse license zaroori hain?',
    greeting: 'बोलकर या लिखकर अपने व्यवसाय के रजिस्ट्रेशन, दस्तावेज़ और सरकारी पोर्टल के बारे में पूछें।',
  },
  {
    code: 'bn-IN',
    label: 'Bengali',
    native: 'বাংলা',
    samplePrompt: 'Ami Kolkata te ekta cloud kitchen start korte chai. Ki ki license lagbe?',
    greeting: 'মাইক্রোফোন ব্যবহার করুন অথবা বাংলায় টাইপ করে আপনার ব্যবসার লাইসেন্স, কাগজপত্র এবং ফি সম্পর্কে জানুন।',
  },
];

export function VoiceAssistantView({
  profile,
  assessment,
  aiConfigured,
  initialLanguage = 'bn-IN',
}: VoiceAssistantViewProps) {
  const [lang, setLang] = useState<SupportedLanguage>(initialLanguage);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [preferDemo, setPreferDemo] = useState(!aiConfigured);
  const [turns, setTurns] = useState<VoiceTurn[]>([
    {
      id: 'init-bn',
      role: 'assistant',
      language: 'bn-IN',
      text: `নমস্কার! আমি DocuPilot। আপনার ${profile.businessName} (${profile.city || profile.state}) সম্পর্কিত রেজিস্ট্রেশন, লাইসেন্স বা প্রয়োজনীয় নথি নিয়ে বাংলা, হিন্দি বা ইংরেজিতে প্রশ্ন করতে পারেন।`,
      engineLabel: 'Ready',
    },
  ]);
  const recognitionRef = useRef<SpeechRecInstance | null>(null);

  const currentLangObj = LANGUAGE_OPTIONS.find((l) => l.code === lang) ?? LANGUAGE_OPTIONS[0];

  const speakText = (text: string, speakLang: SupportedLanguage) => {
    if (!autoSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speakLang;
      utterance.rate = 0.96;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully skip TTS if unavailable in browser
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const sendQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    setInputText('');
    setStatusMessage('');
    const userTurn: VoiceTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      language: lang,
    };
    setTurns((prev) => [...prev, userTurn]);
    setLoading(true);

    try {
      if (!preferDemo && aiConfigured) {
        const live = await chatWithGeminiApi({
          question: trimmed,
          language: lang,
          profile,
          assessment,
        });
        const assistantTurn: VoiceTurn = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: live.content,
          language: lang,
          engineLabel: 'Gemini AI + Official-Source RAG',
          citations: live.citations,
        };
        setTurns((prev) => [...prev, assistantTurn]);
        speakText(live.content, lang);
      } else {
        const demo = generateDemoContextualAnswer(trimmed, profile, assessment, lang);
        const assistantTurn: VoiceTurn = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: demo.content,
          language: demo.language,
          engineLabel: 'Official-Source Rule Engine (Demo Mode)',
          citations: demo.citations,
        };
        setTurns((prev) => [...prev, assistantTurn]);
        speakText(demo.content, demo.language);
      }
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : 'Voice response failed. Switch to Demo Mode or retry.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatusMessage(
        'Browser speech recognition is not supported on this device. Please use the text input below.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          void sendQuestion(transcript);
        }
      };
      rec.onerror = () => {
        setStatusMessage('Microphone access unavailable. Please type your question below.');
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      setStatusMessage(`Listening in ${currentLangObj.label}...`);
      rec.start();
    } catch {
      setStatusMessage('Unable to start microphone. Please use the text input fallback.');
      setIsListening(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputText);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
            Multilingual Voice Assistant
          </h1>
          <p className="mt-1 text-sm text-[#6E4A56]">
            Speak or type in English, Hindi, or Bengali. Audio responses use browser text-to-speech when enabled.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {aiConfigured && (
            <div className="flex rounded-lg bg-[#FDF2F4] p-1">
              <button
                type="button"
                onClick={() => setPreferDemo(false)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  !preferDemo ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
                }`}
              >
                Live Gemini
              </button>
              <button
                type="button"
                onClick={() => setPreferDemo(true)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  preferDemo ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
                }`}
              >
                Demo Mode
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((prev) => !prev);
            }}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              autoSpeak
                ? 'border-[#B91C3C] bg-[#FCE8EC] text-[#3B0A1A]'
                : 'border-[#DCC2C9] bg-white text-[#6E4A56]'
            }`}
          >
            {autoSpeak ? <Volume2 className="h-4 w-4 text-[#B91C3C]" /> : <VolumeX className="h-4 w-4" />}
            <span>{autoSpeak ? 'Voice Reply On' : 'Voice Reply Muted'}</span>
          </button>
        </div>
      </div>

      {/* Language selector */}
      <div className="rounded-2xl border border-[#EAD8DD] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-lg bg-[#FDF2F4] p-1" role="tablist" aria-label="Voice language">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                role="tab"
                aria-selected={lang === opt.code}
                onClick={() => {
                  setLang(opt.code);
                  setStatusMessage('');
                }}
                className={`rounded-md px-4 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                  lang === opt.code
                    ? 'bg-white text-[#3B0A1A] shadow-xs'
                    : 'text-[#6E4A56] hover:text-[#3B0A1A]'
                }`}
              >
                {opt.native} ({opt.label})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void sendQuestion(currentLangObj.samplePrompt)}
            className="text-xs font-medium text-[#B91C3C] hover:underline hover:underline-offset-4 cursor-pointer"
          >
            Try sample: &ldquo;{currentLangObj.samplePrompt}&rdquo;
          </button>
        </div>

        <p className="mt-3 text-xs text-[#6E4A56]">{currentLangObj.greeting}</p>
      </div>

      {/* Mic action + Transcript */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAD8DD] bg-[#FDF2F4] p-8 text-center lg:col-span-4">
          <button
            type="button"
            onClick={handleToggleMic}
            aria-label={isListening ? 'Stop voice recording' : 'Start voice recording'}
            className={`flex h-24 w-24 items-center justify-center rounded-full border-2 transition-colors cursor-pointer ${
              isListening
                ? 'border-[#B91C3C] bg-[#B91C3C] text-white'
                : 'border-[#B91C3C] bg-white text-[#B91C3C] hover:bg-[#FCE8EC]'
            }`}
          >
            {isListening ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
          </button>
          <p className="mt-4 font-display text-lg font-semibold text-[#3B0A1A]">
            {isListening ? 'Listening...' : 'Tap to Speak'}
          </p>
          <p className="mt-1 text-xs text-[#6E4A56]">
            Language: {currentLangObj.native} · {currentLangObj.label}
          </p>
          {statusMessage && (
            <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-[#881337]" role="status">
              {statusMessage}
            </p>
          )}
        </div>

        <div className="flex flex-col rounded-2xl border border-[#EAD8DD] bg-white lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[540px]">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    turn.role === 'user'
                      ? 'bg-[#3B0A1A] text-white'
                      : 'border border-[#EAD8DD] bg-[#FDF2F4]/60 text-[#3B0A1A]'
                  }`}
                >
                  <p>{turn.text}</p>
                  {turn.citations && turn.citations.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3 border-t border-[#EAD8DD] pt-2 text-xs">
                      {turn.citations.map((c, idx) => (
                        <a
                          key={`${c.title}-${idx}`}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 font-medium text-[#B91C3C] hover:underline"
                        >
                          <span>{c.title}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                {turn.engineLabel && (
                  <span className="mt-1 text-[11px] text-[#6E4A56]">{turn.engineLabel}</span>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#6E4A56]">
                <Loader2 className="h-4 w-4 animate-spin text-[#B91C3C]" />
                <span>Preparing response...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="flex gap-2 border-t border-[#EAD8DD] p-4">
            <label htmlFor="voice-text-fallback" className="sr-only">
              Type your question as text fallback
            </label>
            <input
              id="voice-text-fallback"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Type in ${currentLangObj.label} (text fallback)...`}
              className="flex-1 rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              aria-label="Send voice question"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
