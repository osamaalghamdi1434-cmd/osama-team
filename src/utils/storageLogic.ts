import type {
  InboxNote,
  SavedRecord,
  SkillDefinition,
  UsageMetrics,
  WorkspaceBackup,
} from '../types/workspace';
import { ALLOWED_SECTIONS, ALLOWED_INBOX_STATUS, ID_PATTERN } from './validation';

/**
 * Deterministic lightweight hash (FNV-1a 32-bit hex) for browser-side cache keys.
 * Safe in both browser and Node unit tests without Web Crypto async overhead.
 */
export function computeClientCacheKey(input: {
  route: string;
  skillId: string;
  prompt: string;
  systemPrompt: string;
  forbiddenRules: string;
  outputFormat: string;
  thinkingMode: boolean;
}): string {
  const payload = JSON.stringify({
    route: input.route,
    skillId: input.skillId,
    prompt: input.prompt.trim(),
    systemPrompt: input.systemPrompt.trim(),
    forbiddenRules: input.forbiddenRules.trim(),
    outputFormat: input.outputFormat.trim(),
    thinkingMode: input.thinkingMode,
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `c_${(hash >>> 0).toString(16)}`;
}

export function formatRecordAsMarkdown(record: SavedRecord, sectionLabel: string): string {
  const tagsLine = record.tags.length > 0 ? record.tags.map((t) => `#${t}`).join(' ') : 'بدون وسوم';
  return [
    `# ${record.title}`,
    '',
    `- **القسم:** ${sectionLabel}`,
    `- **الصفحة:** \`${record.pageRoute}\``,
    `- **المهارة (skill_id):** \`${record.skillId}\``,
    `- **التاريخ:** ${record.createdAt}`,
    `- **الوسوم:** ${tagsLine}`,
    '',
    '---',
    '',
    record.content,
    '',
  ].join('\n');
}

export function estimateVoiceoverSeconds(text: string, lang: 'ar' | 'en' = 'ar'): {
  wordCount: number;
  estimatedSeconds: number;
  formatted: string;
} {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const wordCount = words.length;
  const wpm = lang === 'ar' ? 128 : 145;
  const estimatedSeconds = wordCount === 0 ? 0 : Math.max(1, Math.round((wordCount / wpm) * 60));
  const mins = Math.floor(estimatedSeconds / 60);
  const secs = estimatedSeconds % 60;
  const formatted = mins > 0 ? `${mins}د ${secs}ث` : `${secs}ث`;
  return { wordCount, estimatedSeconds, formatted };
}

const ARABIC_FILLER_PHRASES = [
  'في الحقيقة',
  'بشكل عام',
  'كما نعلم',
  'من الجدير بالذكر',
  'تجدر الإشارة',
  'في نهاية المطاف',
  'يعني',
  'بصراحة',
  'تقريباً',
  'الآن دعونا',
];

export interface ScriptAuditMetrics {
  wordCount: number;
  sentenceCount: number;
  longSentences: string[];
  detectedFillers: { phrase: string; count: number }[];
  estimatedSeconds: number;
}

export function analyzeScriptLocally(text: string): ScriptAuditMetrics {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      longSentences: [],
      detectedFillers: [],
      estimatedSeconds: 0,
    };
  }
  const sentences = trimmed
    .split(/[.!؟?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const longSentences = sentences.filter((s) => s.split(/\s+/).length >= 22);
  const detectedFillers = ARABIC_FILLER_PHRASES.map((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = trimmed.match(new RegExp(escaped, 'g'));
    return { phrase, count: matches ? matches.length : 0 };
  }).filter((item) => item.count > 0);

  const vo = estimateVoiceoverSeconds(trimmed, 'ar');
  return {
    wordCount: vo.wordCount,
    sentenceCount: sentences.length,
    longSentences,
    detectedFillers,
    estimatedSeconds: vo.estimatedSeconds,
  };
}

export function validateWorkspaceBackup(raw: unknown): {
  valid: boolean;
  backup?: WorkspaceBackup;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'الملف لا يحتوي على كائن JSON صالح.' };
  }
  const obj = raw as Partial<WorkspaceBackup>;
  if (!Array.isArray(obj.records) || !Array.isArray(obj.skills) || !Array.isArray(obj.inbox)) {
    return { valid: false, error: 'الملف يفتقد إلى الحقول الأساسية (records, skills, inbox).' };
  }

  const validRecords: SavedRecord[] = obj.records.filter(
    (r): r is SavedRecord =>
      Boolean(r) &&
      typeof r.id === 'string' &&
      ID_PATTERN.test(r.id) &&
      typeof r.title === 'string' &&
      typeof r.content === 'string' &&
      ALLOWED_SECTIONS.includes(r.section)
  );

  const validSkills: SkillDefinition[] = obj.skills.filter(
    (s): s is SkillDefinition =>
      Boolean(s) &&
      typeof s.id === 'string' &&
      ID_PATTERN.test(s.id) &&
      typeof s.name === 'string' &&
      typeof s.systemPrompt === 'string' &&
      ALLOWED_SECTIONS.includes(s.category)
  );

  const validInbox: InboxNote[] = obj.inbox.filter(
    (n): n is InboxNote =>
      Boolean(n) &&
      typeof n.id === 'string' &&
      ID_PATTERN.test(n.id) &&
      typeof n.text === 'string' &&
      ALLOWED_SECTIONS.includes(n.category) &&
      ALLOWED_INBOX_STATUS.includes(n.status)
  );

  const usage: UsageMetrics = {
    totalCalls: Number(obj.usage?.totalCalls || 0),
    cachedCalls: Number(obj.usage?.cachedCalls || 0),
    thinkingCalls: Number(obj.usage?.thinkingCalls || 0),
    rateLimitedCount: Number(obj.usage?.rateLimitedCount || 0),
    estimatedSavedTokens: Number(obj.usage?.estimatedSavedTokens || 0),
    lastCallAt: typeof obj.usage?.lastCallAt === 'string' ? obj.usage.lastCallAt : null,
  };

  return {
    valid: true,
    backup: {
      version: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      records: validRecords,
      skills: validSkills,
      inbox: validInbox,
      usage,
    },
  };
}
