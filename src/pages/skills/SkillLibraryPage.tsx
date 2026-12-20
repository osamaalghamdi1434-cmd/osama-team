import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { SECTION_LABELS } from '../../config/routes';
import { isValidSkillIdFormat } from '../../utils/skillsLogic';
import type { SkillDefinition } from '../../types/workspace';

export function SkillLibraryPage() {
  const { skills, upsertSkill, deleteSkill, showToast } = useWorkspace();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<string>('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const visibleSkills = skills.filter((s) => (filterCat === 'all' ? true : s.category === filterCat));

  const handleCopyPrompt = async (skill: SkillDefinition) => {
    const bundle = JSON.stringify(skill, null, 2);
    try {
      await navigator.clipboard.writeText(bundle);
      setCopiedId(skill.id);
      window.setTimeout(() => setCopiedId(null), 1800);
      showToast(`تم نسخ المهارة ${skill.id} بصيغة JSON.`, 'success');
    } catch {
      // ignore
    }
  };

  const handleExportSkillsJson = () => {
    const blob = new Blob([JSON.stringify(skills, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osama-skills-library-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('تم تصدير مكتبة المهارات JSON.', 'success');
  };

  const handleImportSkills = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const items: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
      let imported = 0;
      for (const raw of items) {
        if (!raw || typeof raw !== 'object') continue;
        const s = raw as Partial<SkillDefinition>;
        if (
          typeof s.id === 'string' &&
          isValidSkillIdFormat(s.id) &&
          typeof s.name === 'string' &&
          typeof s.systemPrompt === 'string'
        ) {
          await upsertSkill({
            id: s.id,
            name: s.name,
            category: s.category || 'scripts',
            description: s.description || '',
            systemPrompt: s.systemPrompt,
            forbiddenRules: s.forbiddenRules || '',
            outputFormat: s.outputFormat || '',
            defaultRoutes: Array.isArray(s.defaultRoutes) ? s.defaultRoutes : [],
            isDefault: Boolean(s.isDefault),
          });
          imported++;
        }
      }
      showToast(`تم استيراد ${imported} مهارة بنجاح.`, imported > 0 ? 'success' : 'info');
    } catch {
      showToast('ملف JSON غير صالح لاستيراد المهارات.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>المهارات — Skills</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="font-mono">/skills/library</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              مكتبة النسخ والربط
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              جميع المهارات المحفوظة. أي تعديل هنا ينعكس فوراً على صفحات التوليد المرتبطة بنفس <span className="font-mono">skill_id</span>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/skills/builder"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              مهارة جديدة
            </Link>
            <button
              type="button"
              onClick={handleExportSkillsJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141b23] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              تصدير JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141b23] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              استيراد JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportSkills}
              aria-label="استيراد ملف مهارات JSON"
            />
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        {(['all', 'scripts', 'english', 'geo', 'hub'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              filterCat === cat
                ? 'bg-white dark:bg-[#141b23] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {cat === 'all' ? `الكل (${skills.length})` : SECTION_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleSkills.map((skill) => (
          <article
            key={skill.id}
            className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono text-[#0f5c5c] dark:text-[#6fd1d1] font-medium">
                  {skill.id}
                </span>
                <span>{SECTION_LABELS[skill.category]}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {skill.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {skill.description || skill.systemPrompt.slice(0, 140)}
              </p>
              {skill.defaultRoutes.length > 0 && (
                <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                  مرتبطة تلقائياً بـ:{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {skill.defaultRoutes.join(' · ')}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Link
                to={`/skills/builder?edit=${encodeURIComponent(skill.id)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                تعديل
              </Link>
              <button
                type="button"
                onClick={() => void handleCopyPrompt(skill)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                {copiedId === skill.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copiedId === skill.id ? 'تم النسخ' : 'نسخ JSON'}
              </button>
              {skills.length > 1 && (
                <button
                  type="button"
                  onClick={() => void deleteSkill(skill.id)}
                  aria-label={`حذف مهارة ${skill.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  حذف
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
