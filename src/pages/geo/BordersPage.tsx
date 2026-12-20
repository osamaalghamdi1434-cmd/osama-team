import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function BordersPage() {
  const [region, setRegion] = useState('خط دوراند (Durand Line)');
  const [parties, setParties] = useState('أفغانستان وباكستان');
  const [angle, setAngle] = useState('جذور الاتفاقية التاريخية وأثر التضاريس القبلية على ترسيم الحدود');

  return (
    <WorkspaceTemplate
      pageRoute="/geo/borders"
      section="geo"
      pageTitle="الحدود والمناطق العازلة"
      pageDescription="وثّق النزاعات الحدودية والاتفاقيات الفاصلة والمناطق العازلة بحياد علمي ومنهج خرائطي واضح."
      defaultSkillId="geo_border_dossier"
      defaultTags={['حدود', 'جيوسياسة']}
      submitLabel="توثيق ملف حدودي"
      buildPrompt={() => {
        if (region.trim().length < 3) {
          return { prompt: '', title: '', validationError: 'أدخل اسم الخط الحدودي أو المنطقة العازلة.' };
        }
        return {
          prompt: `الخط الحدودي / المنطقة العازلة: ${region.trim()}\nالأطراف المعنية: ${parties.trim() || 'غير محددة'}\nزاوية التوثيق: ${angle.trim() || 'شاملة'}\n\nاكتب ملفاً مرجعياً متوازناً يغطي: الموقع الاستراتيجي، الجذور والخط الزمني، الاتفاقيات والمعاهدات، الوضع الحالي والتضاريس، وعناصر الإظهار على الخريطة.`,
          title: `ملف حدودي: ${region.trim()}`,
          tags: ['حدود', 'اتفاقيات'],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="brd-region" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          اسم الحدود أو المنطقة العازلة
        </label>
        <input
          id="brd-region"
          type="text"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="مثال: مثلث بير طويل، كشمير، جزيرة فازان..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="brd-parties" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الدول أو الأطراف
        </label>
        <input
          id="brd-parties"
          type="text"
          value={parties}
          onChange={(e) => setParties(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="brd-angle" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الأسئلة المفتاحية المطلوب تغطيتها
        </label>
        <textarea
          id="brd-angle"
          rows={3}
          value={angle}
          onChange={(e) => setAngle(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
