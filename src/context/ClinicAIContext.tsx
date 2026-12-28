import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useClinicData } from './ClinicDataContext';

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

interface ClinicAIContextValue {
  messages: AIChatMessage[];
  isStreaming: boolean;
  error: string | null;
  isDrawerOpen: boolean;
  openDrawer: (initialQuestion?: string) => void;
  closeDrawer: () => void;
  sendMessage: (question: string) => Promise<void>;
  stopStreaming: () => void;
  clearMessages: () => void;
}

const SESSION_STORAGE_KEY = 'tabanicare_ai_messages_v1';

const ClinicAIContext = createContext<ClinicAIContextValue | null>(null);

export function ClinicAIProvider({ children }: { children: ReactNode }) {
  const {
    doctors,
    services,
    medicineTablets,
    syrupBottles,
    injections,
    contact,
    homeContent,
  } = useClinicData();

  const [messages, setMessages] = useState<AIChatMessage[]>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as AIChatMessage[];
      return Array.isArray(parsed) ? parsed.slice(-24) : [];
    } catch {
      return [];
    }
  });
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<AIChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // ignore storage restrictions
    }
  }, [messages]);

  const clinicContext = useMemo(() => {
    const doctorSummary = doctors
      .map(
        (d) =>
          `${d.name} (${d.role}, ${d.specialty}, ${d.experienceYears} yrs exp, Fee: ${d.fee}, Availability: ${d.availability})`
      )
      .join('; ');
    const serviceSummary = services
      .filter((s) => !s.hidden)
      .map((s) => `${s.title} (${s.fee}, ${s.duration})`)
      .join('; ');
    const tabletSummary = medicineTablets
      .filter((m) => !m.hidden)
      .slice(0, 12)
      .map((m) => `${m.name} ${m.strength} (${m.price}, ${m.prescription})`)
      .join('; ');
    const syrupSummary = syrupBottles
      .filter((s) => !s.hidden)
      .slice(0, 10)
      .map((s) => `${s.name} ${s.volume} (${s.price}, ${s.purpose})`)
      .join('; ');
    const injectionSummary = injections
      .filter((i) => !i.hidden)
      .slice(0, 10)
      .map((i) => `${i.name} (${i.price}, ${i.route})`)
      .join('; ');
    const hoursSummary = contact.hours.map((h) => `${h.day}: ${h.time}`).join(' | ');

    return [
      `Clinic Name: ${contact.name} | Address: ${contact.address} | Phone: ${contact.phoneDisplay} | WhatsApp: ${contact.whatsappNumber} | Email: ${contact.email}`,
      `Hours: ${hoursSummary}`,
      `Next Available Appointment Slot: ${homeContent.nextAvailableTime}`,
      `Doctors: ${doctorSummary}`,
      `Services: ${serviceSummary}`,
      `Tablets/Capsules: ${tabletSummary}`,
      `Syrups: ${syrupSummary}`,
      `Injections: ${injectionSummary}`,
    ].join('\n');
  }, [
    contact,
    doctors,
    homeContent.nextAvailableTime,
    injections,
    medicineTablets,
    services,
    syrupBottles,
  ]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const clearMessages = useCallback(() => {
    stopStreaming();
    setMessages([]);
    setError(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [stopStreaming]);

  const sendMessage = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || isStreaming) return;

      setError(null);
      const userMsg: AIChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: question,
        createdAt: new Date().toISOString(),
      };
      const assistantId = `a-${Date.now() + 1}`;
      const assistantPlaceholder: AIChatMessage = {
        id: assistantId,
        role: 'assistant',
        text: '',
        createdAt: new Date().toISOString(),
      };

      const historySnapshot = messagesRef.current
        .filter((m) => m.text.trim().length > 0)
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            history: historySnapshot,
            clinicContext,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errMsg = 'Unable to reach the AI assistant right now.';
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errMsg = errJson.error;
          } catch {
            // keep default error text
          }
          throw new Error(errMsg);
        }

        if (!res.body) {
          throw new Error('Empty AI response stream.');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() ?? '';

          for (const chunk of chunks) {
            const line = chunk
              .split('\n')
              .find((l) => l.startsWith('data:'));
            if (!line) continue;
            const jsonText = line.slice(5).trim();
            if (!jsonText) continue;

            const payload = JSON.parse(jsonText) as {
              type?: 'delta' | 'done' | 'error';
              text?: string;
              message?: string;
            };

            if (payload.type === 'delta' && payload.text) {
              accumulated += payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: accumulated } : m
                )
              );
            } else if (payload.type === 'error') {
              throw new Error(
                payload.message || 'AI could not answer this question right now.'
              );
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error('No answer received from AI. Please try again.');
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setMessages((prev) =>
            prev.filter((m) => m.id !== assistantId || m.text.trim().length > 0)
          );
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to get an answer right now. Please try again.';
        setError(message);
        setMessages((prev) =>
          prev.filter((m) => m.id !== assistantId || m.text.trim().length > 0)
        );
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [clinicContext, isStreaming]
  );

  const openDrawer = useCallback(
    (initialQuestion?: string) => {
      setIsDrawerOpen(true);
      if (initialQuestion && initialQuestion.trim()) {
        void sendMessage(initialQuestion);
      }
    },
    [sendMessage]
  );

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      messages,
      isStreaming,
      error,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      sendMessage,
      stopStreaming,
      clearMessages,
    }),
    [
      clearMessages,
      closeDrawer,
      error,
      isDrawerOpen,
      isStreaming,
      messages,
      openDrawer,
      sendMessage,
      stopStreaming,
    ]
  );

  return (
    <ClinicAIContext.Provider value={value}>{children}</ClinicAIContext.Provider>
  );
}

export function useClinicAI(): ClinicAIContextValue {
  const ctx = useContext(ClinicAIContext);
  if (!ctx) {
    throw new Error('useClinicAI must be used within ClinicAIProvider');
  }
  return ctx;
}
