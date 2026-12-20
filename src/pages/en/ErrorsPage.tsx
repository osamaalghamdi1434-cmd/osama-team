import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function ErrorsPage() {
  const [wrongSentence, setWrongSentence] = useState(
    'Despite of the border was closed, the trucks found another route.'
  );
  const [contextNote, setContextNote] = useState('كتابة وصف جغرافي سريع');
  const [errorType, setErrorType] = useState('قواعد (Grammar)');

  return (
    <WorkspaceTemplate
      pageRoute="/en/errors"
      section="english"
      pageTitle="دفتر الأخطاء اللغوية"
      pageDescription="سجّل الجملة الخاطئة واحصل على سبب الخطأ، التصحيح الطبيعي، بديل أكثر احترافية، وتمرين قصير للترسيخ."
      defaultSkillId="en_error_diagnostician"
      defaultTags={['دفتر الأخطاء', errorType]}
      submitLabel="تشخيص الخطأ وبناء تمرين"
      buildPrompt={() => {
        if (wrongSentence.trim().length < 5) {
          return { prompt: '', title: '', validationError: 'أدخل الجملة الإنجليزية المراد فحصها.' };
        }
        return {
          prompt: `الجملة الأصلية:\n"${wrongSentence.trim()}"\n\nنوع الخطأ المحتمل: ${errorType}\nالسياق: ${contextNote.trim() || 'عام'}\n\nشخّص الخطأ، وضّح السبب باختصار، أعطني الصيغة الطبيعية والبديل الاحترافي، ثم تمرين قصير من 3 جمل مع الحل.`,
          title: `تصحيح: ${wrongSentence.trim().slice(0, 48)}`,
          tags: ['Grammar', errorType],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="err-sentence" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الجملة التي وقعت فيها أو تشك بصحتها
        </label>
        <textarea
          id="err-sentence"
          dir="ltr"
          rows={3}
          value={wrongSentence}
          onChange={(e) => setWrongSentence(e.target.value)}
          placeholder="Type the English sentence..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="err-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            الفئة
          </label>
          <select
            id="err-type"
            value={errorType}
            onChange={(e) => setErrorType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option>قواعد (Grammar)</option>
            <option>حروف الجر (Prepositions)</option>
            <option>اختيار المفردات (Word Choice)</option>
            <option>الأسلوب والطبيعية (Collocation)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="err-ctx" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            السياق (اختياري)
          </label>
          <input
            id="err-ctx"
            type="text"
            value={contextNote}
            onChange={(e) => setContextNote(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </WorkspaceTemplate>
  );
}
