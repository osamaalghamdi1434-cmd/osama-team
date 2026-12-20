import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';
import { estimateVoiceoverSeconds } from '../../utils/storageLogic';

export function ShadowingPage() {
  const [topic, setTopic] = useState('Why the Strait of Malacca matters to global trade');
  const [level, setLevel] = useState<'B1' | 'B2' | 'C1'>('B2');
  const [mode, setMode] = useState<'generate' | 'dissect'>('generate');
  const [customScript, setCustomScript] = useState('');

  const estimate = estimateVoiceoverSeconds(customScript, 'en');

  return (
    <WorkspaceTemplate
      pageRoute="/en/shadowing"
      section="english"
      pageTitle="تدريب الظل والنطق (Shadowing)"
      pageDescription="حضّر نصوصاً إنجليزية طبيعية مع تقسيم مقاطع التنفس، مواضع النبر الصوتي، وملاحظات الربط السلس."
      defaultSkillId="en_shadowing_coach"
      defaultTags={['Shadowing', level]}
      submitLabel={mode === 'generate' ? 'توليد تمرين Shadowing' : 'تفكيك النص وتحديد الوقفات'}
      buildPrompt={() => {
        if (mode === 'dissect' && customScript.trim().length < 15) {
          return {
            prompt: '',
            title: '',
            validationError: 'ألصق نصاً إنجليزياً لا يقل عن 15 حرفاً لتفكيكه.',
          };
        }
        if (mode === 'generate' && topic.trim().length < 3) {
          return { prompt: '', title: '', validationError: 'أدخل موضوعاً واضحاً للتمرين.' };
        }
        const prompt =
          mode === 'generate'
            ? `Create a ${level} level English shadowing practice script (75–105 words) about: "${topic.trim()}". Break it into natural thought groups with / and bold stressed words. Include brief connected-speech notes in Arabic.`
            : `Dissect this English transcript for shadowing practice (level ${level}):\n\n"${customScript.trim()}"\n\nSplit into thought groups with /, mark stressed syllables/words in **bold**, and add concise Arabic pronunciation & linking tips.`;
        return {
          prompt,
          title: `Shadowing (${level}): ${(mode === 'generate' ? topic : customScript).slice(0, 52)}`,
          tags: ['Shadowing', level],
        };
      }}
    >
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
        <button
          type="button"
          onClick={() => setMode('generate')}
          className={`flex-1 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
            mode === 'generate'
              ? 'bg-white dark:bg-[#141b23] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          توليد نص جديد
        </button>
        <button
          type="button"
          onClick={() => setMode('dissect')}
          className={`flex-1 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
            mode === 'dissect'
              ? 'bg-white dark:bg-[#141b23] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          تفكيك نص جاهز
        </button>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sh-level" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          المستوى المستهدف
        </label>
        <select
          id="sh-level"
          value={level}
          onChange={(e) => setLevel(e.target.value as 'B1' | 'B2' | 'C1')}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option value="B1">B1 — متوسط واضح</option>
          <option value="B2">B2 — فوق المتوسط وثائقي</option>
          <option value="C1">C1 — متقدم طبيعي</option>
        </select>
      </div>

      {mode === 'generate' ? (
        <div className="space-y-1.5">
          <label htmlFor="sh-topic" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
            موضوع النص الإنجليزي
          </label>
          <input
            id="sh-topic"
            type="text"
            dir="ltr"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. How the Panama Canal lifts ships"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="sh-script" className="text-sm font-medium text-slate-800 dark:text-slate-200">
              النص الإنجليزي
            </label>
            <span className="text-xs text-slate-500 tabular-nums">
              {estimate.wordCount} كلمة · ~{estimate.formatted}
            </span>
          </div>
          <textarea
            id="sh-script"
            dir="ltr"
            rows={5}
            value={customScript}
            onChange={(e) => setCustomScript(e.target.value)}
            placeholder="Paste a short English paragraph to split into shadowing chunks..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      )}
    </WorkspaceTemplate>
  );
}
