import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function ComparisonsPage() {
  const [entityA, setEntityA] = useState('مضيق باب المندب');
  const [entityB, setEntityB] = useState('مضيق هرمز');
  const [criteria, setCriteria] = useState('العرض الأدنى، العمق، الأهمية الملاحية، والتحديات الجغرافية');

  return (
    <WorkspaceTemplate
      pageRoute="/geo/comparisons"
      section="geo"
      pageTitle="مقارنات خرائطية"
      pageDescription="قارن بين دولتين أو مضيقين أو مساحتين متشابهتين بصرياً مع جداول دقيقة وتنبيهات إسقاطات الخرائط."
      defaultSkillId="geo_carto_compare"
      defaultTags={['مقارنة', 'خرائط']}
      submitLabel="إنشاء مقارنة خرائطية"
      buildPrompt={() => {
        if (entityA.trim().length < 2 || entityB.trim().length < 2) {
          return { prompt: '', title: '', validationError: 'أدخل الكيانين الجغرافيين للمقارنة.' };
        }
        return {
          prompt: `الكيان الأول: ${entityA.trim()}\nالكيان الثاني: ${entityB.trim()}\nمعايير المقارنة: ${criteria.trim() || 'شاملة'}\n\nأنشئ مقارنة خرائطية منظمة تتضمن جدول مقارنة بوحدات قياس موحدة، أوجه التشابه، الفروقات الجوهرية، وتنبيه حول خداع الإسقاط الخرائطي إن وجد.`,
          title: `مقارنة: ${entityA.trim()} × ${entityB.trim()}`,
          tags: ['مقارنة', entityA.trim()],
        };
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="cmp-a" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
            الكيان الأول
          </label>
          <input
            id="cmp-a"
            type="text"
            value={entityA}
            onChange={(e) => setEntityA(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cmp-b" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
            الكيان الثاني
          </label>
          <input
            id="cmp-b"
            type="text"
            value={entityB}
            onChange={(e) => setEntityB(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cmp-crit" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          محاور ومعايير المقارنة
        </label>
        <textarea
          id="cmp-crit"
          rows={3}
          value={criteria}
          onChange={(e) => setCriteria(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
