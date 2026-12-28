import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { computeWorkspaceVersion, readDistBuildVersion } from './appVersion';

if (process.env.DISABLE_HMR === undefined) {
  process.env.DISABLE_HMR = 'true';
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Also load .env.local if present (common in Vite apps)
const envLocalPath = path.resolve(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath, override: false });
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatConversationPrompt(
  question: string,
  history: ChatTurn[],
  clinicContext: string
): string {
  const sections: string[] = [];

  if (clinicContext.trim()) {
    sections.push(`Live Clinic Details (use when the question relates to Dr. Saleem Tabani Clinic):\n${clinicContext.trim()}`);
  }

  if (history.length > 0) {
    const formattedHistory = history
      .slice(-10)
      .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.text.trim()}`)
      .join('\n\n');
    sections.push(`Recent Conversation:\n${formattedHistory}`);
  }

  sections.push(`Current User Question:\n${question.trim()}`);
  return sections.join('\n\n---\n\n');
}

function mapGeminiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key permission error. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'AI quota limit reached right now. Please wait a moment and try again.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'AI model endpoint could not be reached. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to generate an answer right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/chat', async (req, res) => {
    const body = (req.body ?? {}) as {
      question?: unknown;
      history?: unknown;
      clinicContext?: unknown;
    };

    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }
    if (question.length > 4000) {
      res.status(400).json({ error: 'Question is too long (maximum 4000 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI assistant is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const history: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is ChatTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
              typeof (item as ChatTurn).text === 'string' &&
              (item as ChatTurn).text.trim().length > 0
          )
          .slice(-10)
          .map((item) => ({
            role: item.role,
            text: item.text.slice(0, 3000),
          }))
      : [];

    const clinicContext =
      typeof body.clinicContext === 'string' ? body.clinicContext.slice(0, 6000) : '';

    const systemInstruction = [
      'You are the intelligent, helpful AI Assistant built into Dr. Saleem Tabani Clinic (TabaniCare).',
      'You answer ANY question accurately and clearly — including general knowledge, science, math, coding, education, writing, translation, daily life, health awareness, and questions about Dr. Saleem Tabani Clinic (appointments, doctor info, services, medicines, syrups, injections, timings, contact).',
      'Reply in the same language and tone the user uses (for example English, Urdu, or Roman Urdu).',
      'If the user asks about personal symptoms, medications, or treatments, provide clear general educational guidance and kindly remind them to consult Dr. Saleem Tabani (or seek immediate emergency care for urgent symptoms).',
      'Format answers cleanly with short paragraphs or concise bullet points so they are easy to read on both phones and desktops.',
    ].join(' ');

    const inputPrompt = formatConversationPrompt(question, history, clinicContext);

    let closed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        closed = true;
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!closed) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const keepAliveTimer = setInterval(() => {
      if (!closed && !res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 10000);

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: inputPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      });

      let emittedText = false;
      for await (const event of stream) {
        if (closed) break;
        if (
          event.event_type === 'step.delta' &&
          event.delta?.type === 'text' &&
          event.delta.text
        ) {
          emittedText = true;
          writeEvent({ type: 'delta', text: event.delta.text });
        }
      }

      if (!closed && !emittedText) {
        writeEvent({
          type: 'error',
          message: 'No answer was returned. Please try rephrasing your question.',
        });
      } else {
        writeEvent({ type: 'done' });
      }
    } catch (err) {
      const mapped = mapGeminiErrorMessage(err);
      writeEvent({ type: 'error', message: mapped.message });
    } finally {
      clearInterval(keepAliveTimer);
      if (!closed) {
        res.end();
      }
    }
  });

  let viteServer: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;
  let lastInvalidatedDevVersion = computeWorkspaceVersion(__dirname);

  app.get('/api/app-version', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    if (process.env.NODE_ENV === 'production') {
      const distDir = path.resolve(__dirname, 'dist');
      res.json({ version: readDistBuildVersion(distDir) });
      return;
    }

    const version = computeWorkspaceVersion(__dirname);
    if (viteServer && version !== lastInvalidatedDevVersion) {
      viteServer.moduleGraph.invalidateAll();
      lastInvalidatedDevVersion = version;
    }
    res.json({ version });
  });

  app.post('/api/app-prepare-update', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (viteServer) {
      viteServer.moduleGraph.invalidateAll();
      lastInvalidatedDevVersion = computeWorkspaceVersion(__dirname);
    }
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    viteServer = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
