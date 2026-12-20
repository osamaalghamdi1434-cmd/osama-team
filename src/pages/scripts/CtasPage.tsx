import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function CtasPage() {
  const [currentEp, setCurrentEp] = useState('انهيار مساحة بحر آرال بسبب تحويل الأنهار');
  const [nextEp, setNextEp] = useState('كيف أنقذت كازاخستان الحوض الشمالي بسد كوك آرال؟');
  const [playlist, setPlaylist] = useState('سلسلة البحار المختفية وتغيّر الخرائط');

  return (
    <WorkspaceTemplate
      pageRoute="/scripts/ctas"
      section="scripts"
      pageTitle="نهايات وربط السلاسل"
      pageDescription="صياغة خواتيم ذكية تنقل المشاهد من الحلقة الحالية إلى الحلقة التالية أو قائمة التشغيل بجسر فضول طبيعي."
      defaultSkillId="scripts_series_cta"
      defaultTags={['خواتيم', 'CTA']}
      submitLabel="توليد 3 خواتيم ربط"
      buildPrompt={() => {
        if (currentEp.trim().length < 5) {
          return { prompt: '', title: '', validationError: 'أدخل موضوع الحلقة الحالية.' };
        }
        return {
          prompt: `الحلقة الحالية: ${currentEp.trim()}\nالحلقة التالية المقترحة: ${nextEp.trim() || 'غير محددة'}\nقائمة التشغيل: ${playlist.trim() || 'غير محددة'}\n\nاكتب 3 خواتيم طبيعية غير مبتذلة تربط المشاهد بالمحتوى التالي مع سؤال جغرافي للنقاش.`,
          title: `ختام: ${currentEp.trim().slice(0, 46)}`,
          tags: ['CTA', 'سلاسل'],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="cta-curr" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          موضوع الحلقة الحالية
        </label>
        <input
          id="cta-curr"
          type="text"
          value={currentEp}
          onChange={(e) => setCurrentEp(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cta-next" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الحلقة التالية المرتبطة
        </label>
        <input
          id="cta-next"
          type="text"
          value={nextEp}
          onChange={(e) => setNextEp(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cta-pl" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          اسم قائمة التشغيل
        </label>
        <input
          id="cta-pl"
          type="text"
          value={playlist}
          onChange={(e) => setPlaylist(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
