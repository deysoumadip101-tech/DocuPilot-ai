import { useState, type FormEvent } from 'react';
import { ExternalLink, Loader2, Send } from 'lucide-react';
import type {
  BusinessProfile,
  ChatMessage,
  ComplianceAssessment,
} from '../types/compliance';
import { chatWithGeminiApi } from '../utils/api';
import { generateDemoContextualAnswer } from '../utils/complianceEngine';

interface ContextualChatViewProps {
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
  messages: ChatMessage[];
  aiConfigured: boolean;
  onAddMessage: (msg: ChatMessage) => void;
}

const SUGGESTED_QUESTIONS = [
  'Why do I need FSSAI or sector registrations?',
  'Is GST mandatory for my business?',
  'What documents am I missing?',
  'Where can I apply officially?',
  'What should I do next?',
];

export function ContextualChatView({
  profile,
  assessment,
  messages,
  aiConfigured,
  onAddMessage,
}: ContextualChatViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [preferDemo, setPreferDemo] = useState(!aiConfigured);

  const handleAsk = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setInput('');
    setErrorBanner('');

    onAddMessage({
      id: `chat-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    });

    setLoading(true);
    try {
      if (!preferDemo && aiConfigured) {
        const res = await chatWithGeminiApi({
          question: trimmed,
          language: 'en-IN',
          profile,
          assessment,
        });
        onAddMessage({
          id: `chat-a-${Date.now()}`,
          role: 'assistant',
          content: res.content,
          timestamp: new Date().toISOString(),
          engineMode: 'gemini-rag',
          citations: res.citations,
        });
      } else {
        const demo = generateDemoContextualAnswer(trimmed, profile, assessment);
        onAddMessage({
          id: `chat-a-${Date.now()}`,
          role: 'assistant',
          content: demo.content,
          timestamp: new Date().toISOString(),
          engineMode: 'rule-engine-demo',
          citations: demo.citations,
        });
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Live AI assistant failed. Switch to Demo Mode to get grounded answers from the official-source knowledge base.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleAsk(input);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#3B0A1A]">
            Contextual Compliance Assistant
          </h1>
          <p className="mt-1 text-sm text-[#6E4A56]">
            Answers are grounded in your active profile ({profile.businessName}, {profile.city || profile.state}) and retrieved official sources.
          </p>
        </div>

        {aiConfigured && (
          <div className="flex rounded-lg bg-[#FDF2F4] p-1 self-start">
            <button
              type="button"
              onClick={() => setPreferDemo(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                !preferDemo ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
              }`}
            >
              Live Gemini RAG
            </button>
            <button
              type="button"
              onClick={() => setPreferDemo(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                preferDemo ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
              }`}
            >
              Official-Source Demo
            </button>
          </div>
        )}
      </div>

      {/* Prompt starters */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void handleAsk(q)}
            disabled={loading}
            className="rounded-lg border border-[#EAD8DD] bg-white px-3 py-1.5 text-xs font-medium text-[#3B0A1A] transition-colors hover:border-[#B91C3C] hover:bg-[#FDF2F4] cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {errorBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-xs text-[#881337]" role="alert">
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => {
              setPreferDemo(true);
              setErrorBanner('');
            }}
            className="font-semibold underline cursor-pointer"
          >
            Use Official-Source Demo Mode
          </button>
        </div>
      )}

      {/* Conversation panel */}
      <div className="flex min-h-[420px] flex-col rounded-2xl border border-[#EAD8DD] bg-white">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6E4A56]">
              Ask any question about registrations, missing documents, fees, or official portal links for{' '}
              <span className="font-medium text-[#3B0A1A]">{profile.businessName}</span>.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#3B0A1A] text-white'
                      : 'border border-[#EAD8DD] bg-[#FDF2F4]/60 text-[#3B0A1A]'
                  }`}
                >
                  <p>{msg.content}</p>
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3 border-t border-[#EAD8DD] pt-2 text-xs">
                      {msg.citations.map((c, idx) => (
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
                {msg.engineMode && (
                  <span className="mt-1 text-[11px] text-[#6E4A56]">
                    {msg.engineMode === 'gemini-rag'
                      ? 'Gemini AI + Official-Source RAG'
                      : 'Official-Source Rule Engine (Demo Mode)'}
                  </span>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#6E4A56]">
              <Loader2 className="h-4 w-4 animate-spin text-[#B91C3C]" />
              <span>Retrieving official sources...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#EAD8DD] p-4">
          <label htmlFor="chat-input" className="sr-only">
            Ask a compliance question
          </label>
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask: Why do I need this license? Where can I apply?"
            className="flex-1 rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
