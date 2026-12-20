import React, { useState } from 'react';
import { WorkspaceTemplate } from '../../components/WorkspaceTemplate';

export function HooksPage() {
  const [topic, setTopic] = useState('لماذا لا توجد جسور طويلة عبر مضيق جبل طارق حتى الآن؟');
  const [platform, setPlatform] = useState('فيديو قصير (Shorts / Reels)');
  const [factAnchor, setFactAnchor] = useState('أضيق نقطة نحو 14 كم وعمق يصل إلى أكثر من 900 متر');

  return (
    <WorkspaceTemplate
      pageRoute="/scripts/hooks"
      section="scripts"
      pageTitle="هوكّات الخرائط"
      pageDescription="ابتكر زوايا افتتاحية قصيرة مشدودة تمنح المشاهد سبباً بصرياً ومكانياً للبقاء منذ أول ثانيتين."
      defaultSkillId="scripts_map_hooks"
      defaultTags={['هوكات', 'سكريبت']}
      submitLabel="توليد 3 زوايا هوك"
      buildPrompt={() => {
        if (topic.trim().length < 5) {
          return { prompt: '', title: '', validationError: 'أدخل فكرة الحلقة أو السؤال الجغرافي.' };
        }
        return {
          prompt: `موضوع الحلقة: ${topic.trim()}\nالمنصة: ${platform}\nأهم رقم أو حقيقة ارتكاز: ${factAnchor.trim() || 'غير محدد'}\n\nاكتب 3 زوايا افتتاحية (Hooks) قصيرة ومختلفة مع تقدير زمن الإلقاء بالثواني ولقطة الخريطة المقترحة لكل زاوية.`,
          title: `هوك: ${topic.trim().slice(0, 52)}`,
          tags: ['هوكات', platform],
        };
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="hk-topic" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          فكرة الحلقة أو السؤال الجغرافي
        </label>
        <textarea
          id="hk-topic"
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="مثال: لماذا يمر خط التاريخ الدولي متعرجاً في المحيط الهادئ؟"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="hk-platform" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          طول الفيديو / المنصة
        </label>
        <select
          id="hk-platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option>فيديو قصير (Shorts / Reels)</option>
          <option>وثائقي يوتيوب (8–15 دقيقة)</option>
          <option>بداية فصل / مقطع انتقالي</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="hk-fact" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          حقيقة أو رقم ارتكاز (اختياري)
        </label>
        <input
          id="hk-fact"
          type="text"
          value={factAnchor}
          onChange={(e) => setFactAnchor(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </WorkspaceTemplate>
  );
}
