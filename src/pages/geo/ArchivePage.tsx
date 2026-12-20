import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Download, Search } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { SECTION_LABELS } from '../../config/routes';
import { ExportButtons } from '../../components/ExportButtons';
import { StorageManager } from '../../components/StorageManager';
import { formatRecordAsMarkdown } from '../../utils/storageLogic';
import type { WorkspaceSection } from '../../types/workspace';

export function ArchivePage() {
  const { records, deleteRecord } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<'all' | WorkspaceSection>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(records[0]?.id || null);

  const usedSkillIds = useMemo(
    () => Array.from(new Set(records.map((r) => r.skillId))),
    [records]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (sectionFilter !== 'all' && r.section !== sectionFilter) return false;
      if (skillFilter !== 'all' && r.skillId !== skillFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.content.toLowerCase().includes(q) ||
        r.skillId.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [records, searchQuery, sectionFilter, skillFilter]);

  const handleExportAllMarkdown = () => {
    const combined = filtered
      .map((r) => formatRecordAsMarkdown(r, SECTION_LABELS[r.section]))
      .join('\n\n========================================\n\n');
    const blob = new Blob([combined], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osama-hub-archive-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>الظواهر الجغرافية</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="font-mono">/geo/archive</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              الأرشيف المرجعي الشامل
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              ابحث وفلتر وصدّر كل البطاقات الجغرافية والسكريبتات وملاحظات الإنجليزية المحفوظة.
            </p>
          </div>
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleExportAllMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              تصدير المفلتر (Markdown · {filtered.length})
            </button>
          )}
        </div>
      </header>

      {/* Filter Bar */}
      <section className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="بحث في الأرشيف المرجعي"
            placeholder="ابحث بالعنوان، المحتوى، الوسم، أو skill_id..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] pr-9 pl-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="تصفية حسب القسم"
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value as 'all' | WorkspaceSection)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">كل الأقسام ({records.length})</option>
            <option value="geo">الظواهر الجغرافية</option>
            <option value="scripts">مختبر السكريبتات</option>
            <option value="english">الإنجليزي — تعلّم</option>
            <option value="hub">المركز والأفكار</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="تصفية حسب المهارة"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">كل المهارات ({usedSkillIds.length})</option>
            {usedSkillIds.map((sid) => (
              <option key={sid} value={sid}>
                {sid}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#141b23] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          لا توجد مراجع مطابقة لمعايير البحث الحالية.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rec) => {
            const isOpen = expandedId === rec.id;
            return (
              <article
                key={rec.id}
                className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : rec.id)}
                  aria-expanded={isOpen}
                  className="w-full text-right p-5 hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{SECTION_LABELS[rec.section]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{rec.pageRoute}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{rec.skillId}</span>
                      {rec.isExample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>مثال قابل للحذف</span>
                        </>
                      )}
                    </div>
                    <span className="tabular-nums">
                      {new Date(rec.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {rec.title}
                  </h2>
                  {!isOpen && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {rec.summary}
                    </p>
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="markdown-body text-slate-800 dark:text-slate-200">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{rec.content}</ReactMarkdown>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {rec.tags.length > 0 ? rec.tags.join(' · ') : 'بدون وسوم'}
                      </div>
                      <ExportButtons
                        compact
                        record={rec}
                        onDelete={() => void deleteRecord(rec.id)}
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <StorageManager />
    </div>
  );
}
