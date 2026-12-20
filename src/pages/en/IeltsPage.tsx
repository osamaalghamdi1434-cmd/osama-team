import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function IeltsPage() {
  const [taskType, setTaskType] = useState<'Writing Task 2' | 'Writing Task 1' | 'Speaking Part 2'>(
    'Writing Task 2'
  );
  const [question, setQuestion] = useState(
    'Some people believe climate change will force major cities to relocate. To what extent do you agree or disagree?'
  );
  const [userAnswer, setUserAnswer] = useState('');

  const words = userAnswer.trim() ? userAnswer.trim().split(/\s+/).length : 0;

  return (
    <WorkspaceTemplate
      pageRoute="/en/ielts"
      section="english"
      pageTitle="تمارين IELTS وتقييم معياري"
      pageDescription="تدرّب على مهام الكتابة والمحادثة أو أدخل إجابتك لتقييمها وفق معايير IELTS الأربعة مع جمل محسّنة."
      defaultSkillId="en_ielts_evaluator"
      defaultTags={['IELTS', taskType]}
      submitLabel={userAnswer.trim() ? 'تقييم إجابتي معيارياً' : 'بناء خطة إجابة ونموذج'}
      buildPrompt={() => {
        if (question.trim().length < 10) {
          return { prompt: '', title: '', validationError: 'أدخل نص سؤال IELTS بوضوح.' };
        }
        const prompt = userAnswer.trim()
          ? `IELTS Module: ${taskType}\nPrompt: ${question.trim()}\n\nCandidate Answer (${words} words):\n${userAnswer.trim()}\n\nEvaluate strictly by the 4 official criteria, estimate band range honestly, and provide exact sentence-by-sentence upgrades.`
          : `IELTS Module: ${taskType}\nPrompt: ${question.trim()}\n\nProvide a high-band structured outline, key cohesive phrases, topic vocabulary, and a short model paragraph (80–120 words).`;
        return {
          prompt,
          title: `IELTS ${taskType}: ${question.trim().slice(0, 44)}`,
          tags: ['IELTS', taskType],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="ielts-type" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          نوع المهمة
        </label>
        <select
          id="ielts-type"
          value={taskType}
          onChange={(e) => setTaskType(e.target.value as typeof taskType)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option value="Writing Task 2">Writing Task 2 (مقال)</option>
          <option value="Writing Task 1">Writing Task 1 (وصف بيانات/خريطة)</option>
          <option value="Speaking Part 2">Speaking Part 2 (Cue Card)</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ielts-q" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          السؤال أو المهمة
        </label>
        <textarea
          id="ielts-q"
          dir="ltr"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="ielts-ans" className="text-sm font-medium text-slate-800 dark:text-slate-200">
            إجابتك للتقييم (اختياري)
          </label>
          <span className="text-xs text-slate-500 tabular-nums">{words} كلمة</span>
        </div>
        <textarea
          id="ielts-ans"
          dir="ltr"
          rows={5}
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Paste your draft answer here for criteria-based evaluation, or leave empty for an outline & model paragraph..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
