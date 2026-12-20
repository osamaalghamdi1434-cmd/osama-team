import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidSkillIdFormat,
  buildEffectivePromptInstruction,
  resolveDefaultSkillForRoute,
  validateSkillInput,
} from './skillsLogic';
import type { SkillDefinition } from '../types/workspace';

const mockSkills: SkillDefinition[] = [
  {
    id: 'geo_hooks_ar',
    ownerId: 'local',
    name: 'هوكات جغرافية',
    category: 'scripts',
    description: 'desc',
    systemPrompt: 'اكتب هوك جغرافي قصير.',
    forbiddenRules: 'ممنوع المقدمات الطويلة.',
    outputFormat: 'ثلاث زوايا مرقمة.',
    defaultRoutes: ['/scripts/hooks'],
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'ielts_coach',
    ownerId: 'local',
    name: 'مدرب آيلتس',
    category: 'english',
    description: 'desc',
    systemPrompt: 'قيّم إجابة المتدرب.',
    forbiddenRules: '',
    outputFormat: '',
    defaultRoutes: ['/en/ielts'],
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

test('isValidSkillIdFormat accepts valid slugs and rejects invalid ones', () => {
  assert.equal(isValidSkillIdFormat('geo_hooks_ar-v2'), true);
  assert.equal(isValidSkillIdFormat('has spaces'), false);
  assert.equal(isValidSkillIdFormat('مهارة_عربية'), false);
  assert.equal(isValidSkillIdFormat(''), false);
});

test('buildEffectivePromptInstruction merges system prompt, forbidden rules, and output format', () => {
  const result = buildEffectivePromptInstruction(mockSkills[0]);
  assert.match(result, /اكتب هوك جغرافي قصير/);
  assert.match(result, /قواعد الحظر/);
  assert.match(result, /صيغة الإخراج/);
});

test('resolveDefaultSkillForRoute matches exact route first then fallback', () => {
  assert.equal(resolveDefaultSkillForRoute(mockSkills, '/scripts/hooks', 'ielts_coach')?.id, 'geo_hooks_ar');
  assert.equal(resolveDefaultSkillForRoute(mockSkills, '/unknown', 'ielts_coach')?.id, 'ielts_coach');
});

test('validateSkillInput catches short names and prompts', () => {
  assert.equal(validateSkillInput({ id: 'ok_id', name: 'A', systemPrompt: 'valid prompt text' }).valid, false);
  assert.equal(validateSkillInput({ id: 'ok_id', name: 'Valid Name', systemPrompt: 'short' }).valid, false);
  assert.equal(validateSkillInput({ id: 'ok_id', name: 'Valid Name', systemPrompt: 'This is a valid system prompt.' }).valid, true);
});
