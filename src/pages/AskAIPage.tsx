import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  Copy,
  RotateCcw,
  Send,
  Square,
  Stethoscope,
  User,
} from 'lucide-react';
import { useClinicAI } from '../context/ClinicAIContext';
import { AIMessageText } from '../components/AIMessageText';
import type { PageId } from '../types';

interface AskAIPageProps {
  onNavigate: (page: PageId) => void;
}

const STARTER_TOPICS = [
  {
    title: 'Clinic Timings & Fee',
    question: "What are Dr. Saleem Tabani Clinic's timings, address, and consultation fee?",
  },
  {
    title: 'Clinic Services',
    question: 'Which medical services and checkups are available at Dr. Saleem Tabani Clinic?',
  },
  {
    title: 'Health Guidance',
    question: 'What are healthy daily habits to manage blood pressure and seasonal flu?',
  },
  {
    title: 'General & Study Help',
    question: 'Explain photosynthesis in simple words (or ask any general, math, or coding question).',
  },
];

export function AskAIPage({ onNavigate }: AskAIPageProps) {
  const {
    messages,
    isStreaming,
    error,
    sendMessage,
    stopStreaming,
    clearMessages,
  } = useClinicAI();

  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    await sendMessage(trimmed);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="pt-6 pb-16 sm:pt-10 sm:pb-20">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 xl:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-[13px] font-medium text-[#64736A] mb-2">
              TabaniCare AI Assistant
            </p>
            <h1 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F1813] text-balance">
              Ask Any Question, Anytime
            </h1>
            <p className="text-[15px] sm:text-[16px] text-[#526158] mt-2 max-w-2xl">
              Get instant answers about Dr. Saleem Tabani Clinic, medicines, health tips, study topics, coding, or any general question in English, Urdu, or Roman Urdu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearMessages}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#DCE3DD] bg-white hover:bg-[#EDF2EE] text-[#1D3729] text-[13.5px] font-semibold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer transition-colors"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Book Visit</span>
            </button>
          </div>
        </div>

        {/* Main Workspace Card */}
        <div className="rounded-[28px] bg-white border border-[#DCE3DD] overflow-hidden flex flex-col min-h-[540px] max-h-[78dvh]">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 bg-[#FBFDF9]">
            {messages.length === 0 ? (
              <div className="py-4 sm:py-6 space-y-6">
                <div className="flex items-start gap-3.5 max-w-2xl">
                  <span className="w-10 h-10 rounded-full bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[16px] font-bold text-[#0F1813]">
                      How can I help you today?
                    </p>
                    <p className="text-[14.5px] text-[#526158] mt-1 leading-relaxed">
                      Type any question below — whether it is about clinic hours, available medicines, medical guidance, general knowledge, or everyday problem solving.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_TOPICS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => void sendMessage(item.question)}
                      className="text-left p-4 rounded-2xl border border-[#DCE3DD] bg-[#F6F7F4] hover:bg-[#EAF1EC] hover:border-[#1D3729]/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[14px] font-bold text-[#1D3729]">
                          {item.title}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#6F7D74] group-hover:text-[#1D3729] transition-colors shrink-0" />
                      </div>
                      <p className="text-[13px] text-[#526158] leading-snug">
                        {item.question}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </span>
                    )}

                    <div
                      className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 ${
                        isUser
                          ? 'bg-[#1D3729] text-white rounded-tr-sm'
                          : 'bg-white border border-[#DCE3DD] text-[#0F1813] rounded-tl-sm'
                      }`}
                    >
                      {msg.text ? (
                        <>
                          <AIMessageText text={msg.text} invert={isUser} />
                          {!isUser && !isStreaming && (
                            <div className="mt-2.5 pt-2 border-t border-[#EDF1EE] flex items-center justify-between gap-3">
                              <span className="text-[11.5px] text-[#6F7D74]">
                                AI response · Consult Dr. Saleem Tabani for medical diagnosis
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D3729] hover:text-[#14271D] cursor-pointer shrink-0"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-[14px] text-[#5F6F65]">
                          Thinking...
                        </span>
                      )}
                    </div>

                    {isUser && (
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1D3729] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                );
              })
            )}

            {error && (
              <div className="rounded-2xl border border-[#C62828]/25 bg-[#FFF5F5] px-4 py-3 text-[13.5px] text-[#991B1B] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3.5 sm:p-5 bg-white border-t border-[#DCE3DD] flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit(e);
                }
              }}
              placeholder="Ask any question in English, Urdu, or Roman Urdu..."
              className="flex-1 min-h-[52px] max-h-36 resize-none rounded-2xl border border-[#DCE3DD] bg-[#F6F7F4] px-4 py-3 text-[14.5px] text-[#0F1813] placeholder:text-[#6F7D74] focus:bg-white focus:border-[#1D3729] focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2 shrink-0">
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#35463C] hover:bg-[#1D3729] text-white text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] disabled:opacity-45 text-white text-[14px] font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>Ask AI</span>
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Helpful Quick Clinic Links */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#526158]">
          <span>Need to explore clinic services or schedule an in-clinic checkup?</span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1D3729] hover:underline cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Browse Services</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1D3729] hover:underline cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
