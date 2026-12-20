import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeClientCacheKey,
  estimateVoiceoverSeconds,
  analyzeScriptLocally,
  formatRecordAsMarkdown,
  validateWorkspaceBackup,
} from './storageLogic';

test('computeClientCacheKey is deterministic and changes when prompt or thinkingMode changes', () => {
  const base = {
    route: '/scripts/hooks',
    skillId: 'geo_hooks_ar',
    prompt: 'مضيق هرمز',
    systemPrompt: 'sys',
    forbiddenRules: '',
    outputFormat: '',
    thinkingMode: false,
  };
  assert.equal(computeClientCacheKey(base), computeClientCacheKey({ ...base }));
  assert.notEqual(computeClientCacheKey(base), computeClientCacheKey({ ...base, thinkingMode: true }));
  assert.notEqual(computeClientCacheKey(base), computeClientCacheKey({ ...base, prompt: 'قناة بنما' }));
});

test('estimateVoiceoverSeconds calculates Arabic and English duration', () => {
  const ar = estimateVoiceoverSeconds('كلمة '.repeat(64).trim(), 'ar');
  assert.equal(ar.wordCount, 64);
  assert.equal(ar.estimatedSeconds, 30);
  assert.equal(ar.formatted, '30ث');

  const empty = estimateVoiceoverSeconds('   ', 'en');
  assert.equal(empty.estimatedSeconds, 0);
});

test('analyzeScriptLocally detects Arabic fillers and long sentences', () => {
  const long =
    'في الحقيقة هذا البحر الداخلي كان يغطي مساحة شاسعة جداً قبل أكثر من خمسين عاماً ثم بدأت القنوات التحويلية بتجفيفه تدريجياً حتى تحول معظمه إلى صحراء ملحية قاحلة.';
  const result = analyzeScriptLocally(long);
  assert.equal(result.longSentences.length, 1);
  assert.equal(result.detectedFillers.length, 1);
  assert.equal(result.detectedFillers[0].phrase, 'في الحقيقة');
});

test('formatRecordAsMarkdown outputs title, skill_id, and content', () => {
  const md = formatRecordAsMarkdown(
    {
      id: 'rec_1',
      ownerId: 'local',
      title: 'تقلص بحر آرال',
      section: 'geo',
      pageRoute: '/geo/shrinking',
      skillId: 'geo_card_builder',
      content: 'ملخص تاريخي وجغرافي.',
      summary: 'ملخص',
      tags: ['آسيا'],
      isExample: false,
      createdAt: '2026-12-20T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z',
    },
    'الظواهر الجغرافية'
  );
  assert.match(md, /# تقلص بحر آرال/);
  assert.match(md, /geo_card_builder/);
  assert.match(md, /#آسيا/);
});

test('validateWorkspaceBackup filters malformed entries and validates required arrays', () => {
  assert.equal(validateWorkspaceBackup(null).valid, false);
  const res = validateWorkspaceBackup({
    version: 1,
    exportedAt: '2026-12-20T00:00:00.000Z',
    records: [
      { id: 'bad id spaces', title: 'x', content: 'y', section: 'geo' },
      { id: 'good_1', title: 'صحيح', content: 'محتوى', section: 'geo' },
    ],
    skills: [],
    inbox: [],
  });
  assert.equal(res.valid, true);
  assert.equal(res.backup?.records.length, 1);
  assert.equal(res.backup?.records[0].id, 'good_1');
});
