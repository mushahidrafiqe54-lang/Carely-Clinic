import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  Maximize2,
  MessageCircle,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import { useClinicAI } from '../context/ClinicAIContext';
import { AIMessageText } from './AIMessageText';
import type { PageId } from '../types';

interface ClinicAIAssistantProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const QUICK_PROMPTS = [
  "What are Dr. Saleem Tabani's timings & fee?",
  'Which medicines or syrups help with fever & cough?',
  'How do I book an appointment?',
  'Help me with a general question',
];

export function ClinicAIAssistant({
  activePage,
  onNavigate,
}: ClinicAIAssistantProps) {
  const {
    messages,
    isStreaming,
    error,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    sendMessage,
    stopStreaming,
    clearMessages,
  } = useClinicAI();

  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isDrawerOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isDrawerOpen, messages]);

  // Avoid duplicate floating controls when already on the dedicated full Ask AI page
  if (activePage === 'ai') {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    await sendMessage(trimmed);
  };

  return (
    <>
      {!isDrawerOpen && (
        <button
          type="button"
          onClick={() => openDrawer()}
          aria-label="Open AI Assistant"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold shadow-[0_14px_30px_-10px_rgba(29,55,41,0.55)] border border-white/15 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Ask AI</span>
        </button>
      )}

      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-end justify-end bg-[#0F1813]/35 backdrop-blur-[2px] sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clinic-ai-drawer-title"
          onClick={closeDrawer}
        >
          <div
            className="w-full sm:w-[430px] h-[88dvh] sm:h-[620px] max-h-[92dvh] bg-[#FBFDF9] sm:rounded-[28px] rounded-t-[26px] border border-[#DCE3DD] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#1D3729] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <Bot className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="clinic-ai-drawer-title"
                    className="text-[15.5px] font-bold leading-tight truncate"
                  >
                    TabaniCare AI Assistant
                  </h2>
                  <p className="text-[12px] text-[#C8DACF] truncate">
                    Ask any question — clinic, health, or general
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearMessages}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onNavigate('ai');
                  }}
                  title="Open full AI page"
                  aria-label="Open full AI page"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close AI assistant"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F6F7F4]">
              {messages.length === 0 ? (
                <div className="space-y-4 pt-1">
                  <div className="rounded-2xl bg-white border border-[#DCE3DD] p-4">
                    <p className="text-[14.5px] font-bold text-[#0F1813] mb-1">
                      Assalam-o-Alaikum! Ask me anything.
                    </p>
                    <p className="text-[13.5px] text-[#526158] leading-relaxed">
                      Ask about Dr. Saleem Tabani Clinic, medicines, health tips, or any general question in English, Urdu, or Roman Urdu.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[12px] font-semibold text-[#5F6F65] px-1">
                      Suggested questions
                    </p>
                    <div className="flex flex-col gap-2">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendMessage(q)}
                          className="text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#EDF3EE] border border-[#DCE3DD] text-[13px] font-medium text-[#1D3729] transition-colors cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                          isUser
                            ? 'bg-[#1D3729] text-white rounded-br-sm'
                            : 'bg-white border border-[#DCE3DD] text-[#0F1813] rounded-bl-sm'
                        }`}
                      >
                        {msg.text ? (
                          <AIMessageText text={msg.text} invert={isUser} />
                        ) : (
                          <span className="text-[13.5px] text-[#5F6F65]">
                            Thinking...
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {error && (
                <div className="rounded-xl border border-[#C62828]/25 bg-[#FFF5F5] px-3.5 py-2.5 text-[13px] text-[#991B1B] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 sm:p-3.5 bg-white border-t border-[#DCE3DD] flex items-end gap-2 shrink-0"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit(e);
                  }
                }}
                placeholder="Type any question..."
                className="flex-1 min-h-[44px] max-h-28 resize-none rounded-2xl border border-[#DCE3DD] bg-[#F6F7F4] px-3.5 py-2.5 text-[14px] text-[#0F1813] placeholder:text-[#6F7D74] focus:bg-white focus:border-[#1D3729] focus:outline-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop response"
                  className="w-11 h-11 rounded-full bg-[#35463C] hover:bg-[#1D3729] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send question"
                  className="w-11 h-11 rounded-full bg-[#1D3729] hover:bg-[#14271D] disabled:opacity-45 text-white flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
