import React, { useMemo, useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';
import { analyzeScriptLocally } from '../../utils/storageLogic';

export function AuditPage() {
  const [scriptText, setScriptText] = useState(
    'في الحقيقة، عندما ننظر إلى خريطة هذا النهر الطويل، نجد أنه كان يغذي آلاف الكيلومترات المربعة من الأراضي الزراعية قبل خمسين عاماً. كما نعلم من الجدير بالذكر أن السدود المتتالية وبشكل عام المشاريع الزراعية الضخمة غيّرت مسار التدفق المائي تماماً حتى وصل الأمر في نهاية المطاف إلى تراجع المنسوب عند الدلتا بشكل واضح وملموس.'
  );

  const localAudit = useMemo(() => analyzeScriptLocally(scriptText), [scriptText]);

  const secondaryPanel = (
    <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          فحص محلي فوري للإيقاع (بدون استهلاك Gemini)
        </h2>
        <span className="text-xs text-slate-500 tabular-nums">
          {localAudit.wordCount} كلمة · {localAudit.sentenceCount} جمل · ~{localAudit.estimatedSeconds}ث إلقاء
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f151c] p-3 space-y-1.5">
          <div className="font-medium text-slate-800 dark:text-slate-200">
            عبارات حشو مكتشفة ({localAudit.detectedFillers.length})
          </div>
          {localAudit.detectedFillers.length === 0 ? (
            <p className="text-slate-500">لا توجد عبارات حشو شائعة.</p>
          ) : (
            <ul className="space-y-1 text-amber-800 dark:text-amber-300">
              {localAudit.detectedFillers.map((f) => (
                <li key={f.phrase} className="tabular-nums">
                  «{f.phrase}» — تكرر {f.count} مرة
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f151c] p-3 space-y-1.5">
          <div className="font-medium text-slate-800 dark:text-slate-200">
            جمل طويلة (22+ كلمة): {localAudit.longSentences.length}
          </div>
          {localAudit.longSentences.length === 0 ? (
            <p className="text-slate-500">أطوال الجمل مريحة للتنفس الصوتي.</p>
          ) : (
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              توجد جمل يُفضّل تقسيمها لنقطتين لتفادي الإرهاق أثناء التسجيل.
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <WorkspaceTemplate
      pageRoute="/scripts/audit"
      section="scripts"
      pageTitle="تدقيق النص والإيقاع"
      pageDescription="يكشف محلياً عبارات الحشو والجمل الطويلة، ثم يستعين بالذكاء الاصطناعي لشد الإيقاع مع الحفاظ على الحقائق."
      defaultSkillId="scripts_pacing_auditor"
      defaultTags={['تدقيق', 'إيقاع']}
      submitLabel="إعادة تحرير وشد الإيقاع"
      secondaryPanel={secondaryPanel}
      buildPrompt={() => {
        if (scriptText.trim().length < 20) {
          return { prompt: '', title: '', validationError: 'ألصق فقرة سكريبت لا تقل عن 20 حرفاً.' };
        }
        return {
          prompt: `دقّق السكريبت التالي للإلقاء الصوتي في فيديو خرائط:\n\n"""\n${scriptText.trim()}\n"""\n\nعدد الجمل الطويلة المرصودة محلياً: ${localAudit.longSentences.length}\nعبارات الحشو المرصودة: ${localAudit.detectedFillers.map((f) => f.phrase).join('، ') || 'لا يوجد'}\n\nأعد كتابته بإيقاع وثائقي مشدود مع إبراز مواضع التحسين دون تغيير أي معلومة.`,
          title: `تدقيق إيقاع (${localAudit.wordCount} كلمة)`,
          tags: ['تدقيق', 'إيقاع'],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="audit-text" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          مسودة السكريبت
        </label>
        <textarea
          id="audit-text"
          rows={8}
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder="ألصق فقرة أو سكريبت كامل هنا..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
