import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function SourcesPage() {
  const [claimsText, setClaimsText] = useState(
    'افتُتحت قناة السويس عام 1869 بطول يقارب 193 كم، وتستغرق السفينة اليوم حوالي 11 إلى 16 ساعة لعبورها بالكامل.'
  );
  const [strictness, setStrictness] = useState('تدقيق تاريخي وجغرافي صارم');

  return (
    <WorkspaceTemplate
      pageRoute="/scripts/sources"
      section="scripts"
      pageTitle="فحص المصادر والتواريخ"
      pageDescription="حوّل ادعاءات السكريبت إلى قائمة تحقق عملية ترصد التواريخ والأرقام الحساسة وتقترح صياغات إسناد دقيقة."
      defaultSkillId="scripts_source_verifier"
      defaultTags={['مصادر', 'تدقيق']}
      submitLabel="إنشاء قائمة تحقق وتنبيهات"
      buildPrompt={() => {
        if (claimsText.trim().length < 15) {
          return { prompt: '', title: '', validationError: 'أدخل فقرة تحتوي على ادعاءات أو تواريخ لفحصها.' };
        }
        return {
          prompt: `مستوى التدقيق: ${strictness}\n\nالنص المراد فحصه:\n"""\n${claimsText.trim()}\n"""\n\nاستخرج كل رقم وتاريخ وادعاء قابل للتحقق، ونبّه لأي تعميم أو تناقض محتمل، واقترح مصادر مرجعية أولية للبحث اليدوي وصياغة إسناد محترفة.`,
          title: `فحص مصادر: ${claimsText.trim().slice(0, 46)}`,
          tags: ['مصادر', 'تواريخ'],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="src-text" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          الادعاءات أو الفقرة المراد تدقيقها
        </label>
        <textarea
          id="src-text"
          rows={6}
          value={claimsText}
          onChange={(e) => setClaimsText(e.target.value)}
          placeholder="ألصق فقرات السكريبت التي تحتوي على تواريخ، أطوال، مساحات، أو معاهدات..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="src-strict" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          طبيعة الفحص
        </label>
        <select
          id="src-strict"
          value={strictness}
          onChange={(e) => setStrictness(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option>تدقيق تاريخي وجغرافي صارم</option>
          <option>مراجعة تواريخ المعاهدات والحدود</option>
          <option>فحص دقة الأرقام والمقارنات المكانية</option>
        </select>
      </div>
    </WorkspaceTemplate>
  );
}
