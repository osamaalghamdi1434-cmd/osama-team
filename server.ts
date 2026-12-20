import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_MODEL = (process.env.GEMINI_MODEL || 'gemini-helium').trim();
const DEFAULT_MAX_OUTPUT_TOKENS = Math.min(
  8192,
  Math.max(256, Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || 2048))
);
const RATE_LIMIT_PER_MIN = Math.min(
  120,
  Math.max(2, Number(process.env.RATE_LIMIT_PER_MIN || 12))
);
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_MAX_ENTRIES = 200;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const generateRequestSchema = z.object({
  pageRoute: z.string().min(1).max(80),
  section: z.enum(['hub', 'english', 'scripts', 'geo', 'skills']),
  skillId: z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/),
  prompt: z.string().min(1).max(16000),
  systemPrompt: z.string().min(1).max(8000),
  forbiddenRules: z.string().max(4000).optional().default(''),
  outputFormat: z.string().max(4000).optional().default(''),
  thinkingMode: z.boolean().optional().default(false),
  bypassCache: z.boolean().optional().default(false),
  maxOutputTokens: z.number().int().min(256).max(4096).optional(),
});

// Simple bounded in-memory cache to reduce Free Tier Gemini API consumption
interface CacheEntry {
  content: string;
  thoughtSummary?: string;
  model: string;
  thinkingMode: boolean;
  createdAt: number;
}

const responseCache = new Map<string, CacheEntry>();

function makeCacheKey(parts: Record<string, unknown>): string {
  return crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}

function getCached(key: string): CacheEntry | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  // Touch entry for simple LRU ordering
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry;
}

function setCached(key: string, entry: CacheEntry): void {
  if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, entry);
}

// Sliding-window in-memory rate limiter per client IP
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const timestamps = (rateBuckets.get(clientKey) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= RATE_LIMIT_PER_MIN) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(clientKey, timestamps);
    return { allowed: false, retryAfterSeconds };
  }
  timestamps.push(now);
  rateBuckets.set(clientKey, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

function buildEffectiveSystemInstruction(
  systemPrompt: string,
  forbiddenRules: string,
  outputFormat: string
): string {
  const blocks: string[] = [systemPrompt.trim()];
  if (forbiddenRules.trim()) {
    blocks.push(`قواعد الحظر والقيود الصارمة:\n${forbiddenRules.trim()}`);
  }
  if (outputFormat.trim()) {
    blocks.push(`صيغة الإخراج المطلوبة:\n${outputFormat.trim()}`);
  }
  return blocks.join('\n\n---\n\n');
}

function extractThoughtSummary(steps: unknown): string | undefined {
  if (!Array.isArray(steps)) return undefined;
  const texts: string[] = [];
  for (const step of steps) {
    if (step && typeof step === 'object' && (step as { type?: string }).type === 'thought') {
      const summary = (step as { summary?: unknown }).summary;
      if (Array.isArray(summary)) {
        const joined = summary
          .filter((c) => c && typeof c === 'object' && (c as { type?: string }).type === 'text')
          .map((c) => String((c as { text?: string }).text || ''))
          .join('');
        if (joined.trim()) texts.push(joined.trim());
      }
    }
  }
  return texts.length > 0 ? texts.join('\n\n') : undefined;
}

function mapGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch = raw.match(/\b(400|401|403|404|429|500|503)\b/);
  const statusCode = statusMatch ? Number(statusMatch[1]) : 500;
  const lower = raw.toLowerCase();

  if (statusCode === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'تم تجاوز حصة Gemini API المجانية مؤقتاً (429). انتظر قليلاً ثم أعد المحاولة، أو اعتمد على النتائج المحفوظة محلياً والتخزين المؤقت.',
    };
  }
  if (statusCode === 403 || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'تعذر التحقق من مفتاح Gemini API في الخادم. تحقق من إعداد المفتاح في الإعدادات (Settings > Secrets).',
    };
  }
  if (statusCode === 404 || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `النموذج المحدد (${DEFAULT_MODEL}) غير متاح حالياً. تحقق من متغير البيئة GEMINI_MODEL في الإعدادات.`,
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    code: 'GENERATION_FAILED',
    message: 'تعذر إتمام التوليد من Gemini API حالياً. تأكد من الاتصال وحاول مجدداً.',
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      model: DEFAULT_MODEL,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
      rateLimitPerMin: RATE_LIMIT_PER_MIN,
      defaultMaxOutputTokens: DEFAULT_MAX_OUTPUT_TOKENS,
      cacheEntries: responseCache.size,
    });
  });

  app.post('/api/gemini/generate', async (req, res) => {
    const parsed = generateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'بيانات الطلب غير صالحة أو تتجاوز الحدود المسموحة.',
        code: 'INVALID_REQUEST',
      });
      return;
    }

    const {
      pageRoute,
      section,
      skillId,
      prompt,
      systemPrompt,
      forbiddenRules,
      outputFormat,
      thinkingMode,
      bypassCache,
      maxOutputTokens,
    } = parsed.data;

    const systemInstruction = buildEffectiveSystemInstruction(
      systemPrompt,
      forbiddenRules,
      outputFormat
    );

    const cacheKey = makeCacheKey({
      model: DEFAULT_MODEL,
      pageRoute,
      section,
      skillId,
      systemInstruction,
      prompt: prompt.trim(),
      thinkingMode,
    });

    if (!bypassCache) {
      const cached = getCached(cacheKey);
      if (cached) {
        res.json({
          content: cached.content,
          thoughtSummary: cached.thoughtSummary,
          model: cached.model,
          thinkingMode: cached.thinkingMode,
          cached: true,
          cacheKey,
          generatedAt: new Date(cached.createdAt).toISOString(),
        });
        return;
      }
    }

    if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
      res.status(503).json({
        error: 'مفتاح GEMINI_API_KEY غير مضبوط في بيئة الخادم. أضفه في Settings > Secrets لتفعيل التوليد المباشر.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'local';
    const rl = checkRateLimit(clientIp);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSeconds));
      res.status(429).json({
        error: `تم الوصول للحد المحلي (${RATE_LIMIT_PER_MIN} طلب/دقيقة). يرجى الانتظار ${rl.retryAfterSeconds} ثانية قبل إعادة المحاولة.`,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rl.retryAfterSeconds,
      });
      return;
    }

    try {
      // Per thinking mode requirement: when thinkingMode is enabled, set thinking_level to "high"
      // and do NOT set max_output_tokens so reasoning is never truncated.
      const generationConfig = thinkingMode
        ? { thinking_level: 'high' as const }
        : {
            thinking_level: 'low' as const,
            max_output_tokens: Math.min(maxOutputTokens || DEFAULT_MAX_OUTPUT_TOKENS, 4096),
          };

      const interaction = await ai.interactions.create({
        model: DEFAULT_MODEL,
        input: prompt.trim(),
        system_instruction: systemInstruction,
        generation_config: generationConfig,
        store: false,
      });

      const content = (interaction.output_text || '').trim();
      if (!content) {
        res.status(502).json({
          error: 'عاد النموذج بإجابة فارغة. جرّب صياغة الطلب بوضوح أكبر أو أعد المحاولة.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const thoughtSummary = thinkingMode ? extractThoughtSummary(interaction.steps) : undefined;
      const now = Date.now();
      setCached(cacheKey, {
        content,
        thoughtSummary,
        model: DEFAULT_MODEL,
        thinkingMode,
        createdAt: now,
      });

      res.json({
        content,
        thoughtSummary,
        model: DEFAULT_MODEL,
        thinkingMode,
        cached: false,
        cacheKey,
        generatedAt: new Date(now).toISOString(),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({
        error: mapped.message,
        code: mapped.code,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname);
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (model: ${DEFAULT_MODEL})`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
