import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function ShrinkingPage() {
  const [waterBody, setWaterBody] = useState('بحيرة تشاد (Lake Chad)');
  const [timeframe, setTimeframe] = useState('1963 – 2025');
  const [focusAngle, setFocusAngle] = useState('التوازن بين الأسباب المناخية وسحب المياه البشري');

  return (
    <WorkspaceTemplate
      pageRoute="/geo/shrinking"
      section="geo"
      pageTitle="تحولات البحار والأنهار"
      pageDescription="ابنِ بطاقات مرجعية طويلة للبحار والأنهار والبحيرات المتقلصة أو المتغيرة مساراتها: الخط الزمني، السبب، والأثر."
      defaultSkillId="geo_water_chronicle"
      defaultTags={['بحار وأنهار', 'جغرافيا']}
      submitLabel="إنشاء بطاقة مرجعية"
      buildPrompt={() => {
        if (waterBody.trim().length < 3) {
          return { prompt: '', title: '', validationError: 'أدخل اسم البحر أو النهر أو البحيرة.' };
        }
        return {
          prompt: `الظاهرة المائية: ${waterBody.trim()}\nالإطار الزمني: ${timeframe.trim() || 'القرن العشرون حتى اليوم'}\nزاوية التركيز: ${focusAngle.trim() || 'شاملة'}\n\nأعدّ بطاقة مرجعية طويلة ومنظمة تشمل: التعريف والموقع، الخط الزمني للتحول، الأسباب الطبيعية والبشرية، الأثر البيئي والبشري، وزاوية بصرية مقترحة للخريطة.`,
          title: `تحول مائي: ${waterBody.trim()}`,
          tags: ['مياه', timeframe.trim() || 'تغير خرائطي'],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="geo-water" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          اسم البحر / النهر / البحيرة
        </label>
        <input
          id="geo-water"
          type="text"
          value={waterBody}
          onChange={(e) => setWaterBody(e.target.value)}
          placeholder="مثال: البحر الميت، بحر آرال، نهر كولورادو..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="geo-time" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الإطار الزمني
        </label>
        <input
          id="geo-time"
          type="text"
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="geo-angle" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          زاوية التركيز التوثيقية
        </label>
        <textarea
          id="geo-angle"
          rows={3}
          value={focusAngle}
          onChange={(e) => setFocusAngle(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
