// Validation constants synchronized verbatim with firebase-blueprint.json
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const SKILL_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const LIMITS = {
  ID_MAX: 128,
  SKILL_ID_MAX: 100,
  DISPLAY_NAME_MAX: 120,
  RECORD_TITLE_MAX: 200,
  PAGE_ROUTE_MAX: 80,
  RECORD_CONTENT_MAX: 30000,
  RECORD_SUMMARY_MAX: 500,
  TAGS_MAX_COUNT: 10,
  TAG_ITEM_MAX: 100,
  SKILL_NAME_MAX: 160,
  SKILL_DESC_MAX: 500,
  SKILL_PROMPT_MAX: 8000,
  SKILL_FORBIDDEN_MAX: 4000,
  SKILL_FORMAT_MAX: 4000,
  DEFAULT_ROUTES_MAX_COUNT: 15,
  INBOX_TEXT_MAX: 4000,
} as const;

export const ALLOWED_SECTIONS = ['hub', 'english', 'scripts', 'geo', 'skills'] as const;
export const ALLOWED_INBOX_STATUS = ['new', 'routed', 'archived'] as const;

export function sanitizeId(raw: string, maxLen: number = LIMITS.ID_MAX): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.slice(0, maxLen);
}

export function clampText(text: string, maxLen: number): string {
  const trimmed = text.trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

export function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => t.trim().slice(0, LIMITS.TAG_ITEM_MAX))
    .filter((t) => t.length > 0)
    .slice(0, LIMITS.TAGS_MAX_COUNT);
}
