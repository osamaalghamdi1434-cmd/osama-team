import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertCircle, Brain, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { resolveDefaultSkillForRoute } from '../utils/skillsLogic';
import type { SavedRecord, WorkspaceSection } from '../types/workspace';
import { SECTION_LABELS } from '../config/routes';
import { SkillSelector } from './SkillSelector';
import { ExportButtons } from './ExportButtons';

export interface WorkspaceTemplateProps {
  pageRoute: string;
  section: WorkspaceSection;
  pageTitle: string;
  pageDescription: string;
  defaultSkillId: string;
  outputPlaceholderTitle?: string;
  defaultTags?: string[];
  formTitle?: string;
  submitLabel?: string;
  buildPrompt: () => { prompt: string; title: string; tags?: string[]; validationError?: string };
  children: React.ReactNode;
  secondaryPanel?: React.ReactNode;
  onApplySavedRecord?: (record: SavedRecord) => void;
}

export function WorkspaceTemplate({
  pageRoute,
  section,
  pageTitle,
  pageDescription,
  defaultSkillId,
  defaultTags = [],
  formTitle = 'مدخلات العمل',
  submitLabel = 'توليد الآن',
  buildPrompt,
  children,
  secondaryPanel,
}: WorkspaceTemplateProps) {
  const { skills, records, saveRecord, deleteRecord, generateWithGemini, serverHealth } = useWorkspace();
  const resolvedDefault = resolveDefaultSkillForRoute(skills, pageRoute, defaultSkillId);

  const [selectedSkillId, setSelectedSkillId] = useState<string>(resolvedDefault?.id || defaultSkillId);
  const [thinkingMode, setThinkingMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showThoughts, setShowThoughts] = useState(false);
  const [currentResult, setCurrentResult] = useState<{
    record: SavedRecord;
    cached: boolean;
    cacheSource?: 'local' | 'server';
    model: string;
    thinkingMode: boolean;
    thoughtSummary?: string;
  } | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  // Re-sync default skill automatically if a skill was reassigned in /skills/library
  useEffect(() => {
    const mapped = resolveDefaultSkillForRoute(skills, pageRoute, defaultSkillId);
    if (mapped && !skills.some((s) => s.id === selectedSkillId)) {
      setSelectedSkillId(mapped.id);
    }
  }, [skills, pageRoute, defaultSkillId, selectedSkillId]);

  const pageRecords = records.filter((r) => r.pageRoute === pageRoute).slice(0, 6);

  const runGeneration = async (bypassCache = false) => {
    setErrorMsg(null);
    const built = buildPrompt();
    if (built.validationError) {
      setErrorMsg(built.validationError);
      return;
    }
    const skill = skills.find((s) => s.id === selectedSkillId) || resolvedDefault || skills[0];
    if (!skill) {
      setErrorMsg('لا توجد مهارة نشطة محددة. أضف مهارة من قسم المهارات أولاً.');
      return;
    }

    setLoading(true);
    try {
      const res = await generateWithGemini({
        pageRoute,
        section,
        skill,
        prompt: built.prompt,
        thinkingMode,
        bypassCache,
      });

      const tempId = `gen_${Date.now().toString(36)}`;
      const mergedTags = Array.from(new Set([...defaultTags, ...(built.tags || [])])).slice(0, 10);
      const record: SavedRecord = {
        id: tempId,
        ownerId: 'local',
        title: built.title || pageTitle,
        section,
        pageRoute,
        skillId: skill.id,
        content: res.content,
        summary: res.content.replace(/[#*`|>]/g, '').slice(0, 180),
        tags: mergedTags,
        isExample: false,
        createdAt: res.generatedAt,
        updatedAt: res.generatedAt,
      };
      setCurrentResult({
        record,
        cached: res.cached,
        cacheSource: res.cacheSource,
        model: res.model,
        thinkingMode: res.thinkingMode,
        thoughtSummary: res.thoughtSummary,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء التوليد.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCurrent = async () => {
    if (!currentResult || savedIds.has(currentResult.record.id)) return;
    const saved = await saveRecord({
      title: currentResult.record.title,
      section: currentResult.record.section,
      pageRoute: currentResult.record.pageRoute,
      skillId: currentResult.record.skillId,
      content: currentResult.record.content,
      summary: currentResult.record.summary,
      tags: currentResult.record.tags,
      isExample: false,
    });
    setSavedIds((prev) => new Set(prev).add(currentResult.record.id));
    setCurrentResult((prev) => (prev ? { ...prev, record: saved } : null));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>{SECTION_LABELS[section]}</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="font-mono">{pageRoute}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {pageTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {pageDescription}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form column */}
        <section className="xl:col-span-5 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {formTitle}
            </h2>
            {serverHealth && (
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {serverHealth.model}
              </span>
            )}
          </div>

          <SkillSelector
            selectedSkillId={selectedSkillId}
            onChange={setSelectedSkillId}
            pageRoute={pageRoute}
          />

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
            {children}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={thinkingMode}
                onChange={(e) => setThinkingMode(e.target.checked)}
                className="mt-1 rounded border-slate-300 text-[#0f5c5c] focus:ring-[#0f5c5c]"
              />
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-[#0f5c5c] dark:text-[#66c7c7]" aria-hidden="true" />
                  وضع التفكير العميق (High Thinking)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  يستخدم مستوى تفكير عالٍ دون تقييد حد المخرجات للاستفسارات المعقدة (قد يستهلك حصة أكبر).
                </p>
              </div>
            </label>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => void runGeneration(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f5c5c] text-white text-sm font-medium hover:bg-[#0b4a4a] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                {loading ? 'جارٍ التوليد...' : submitLabel}
              </button>
              {currentResult && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void runGeneration(true)}
                  title="تجاوز الكاش وإعادة التوليد"
                  aria-label="إعادة التوليد مع تجاوز الكاش"
                  className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 dark:border-red-900/70 bg-red-50/80 dark:bg-red-950/30 p-3.5 text-sm text-red-800 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}
        </section>

        {/* Output + secondary panel column */}
        <section className="xl:col-span-7 space-y-5">
          {secondaryPanel}

          {loading && (
            <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3 animate-pulse">
              <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
              <div className="h-3.5 w-11/12 bg-slate-100 dark:bg-slate-800/70 rounded" />
              <div className="h-3.5 w-4/5 bg-slate-100 dark:bg-slate-800/70 rounded" />
              <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
            </div>
          )}

          {!loading && currentResult && (
            <article className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>{SECTION_LABELS[currentResult.record.section]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{currentResult.record.skillId}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(currentResult.record.createdAt).toLocaleString('ar-SA')}
                  </span>
                  {currentResult.cached && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0f5c5c] dark:text-[#66c7c7] font-medium">
                        {currentResult.cacheSource === 'local' ? 'من الكاش المحلي' : 'من كاش الخادم'}
                      </span>
                    </>
                  )}
                  {currentResult.thinkingMode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>تفكير عميق</span>
                    </>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentResult.record.title}
                </h2>
              </div>

              {currentResult.thoughtSummary && (
                <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowThoughts((p) => !p)}
                    className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0f151c] cursor-pointer"
                  >
                    <span>ملخص خطوات التفكير العميق</span>
                    <span>{showThoughts ? 'إخفاء' : 'عرض'}</span>
                  </button>
                  {showThoughts && (
                    <div className="p-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                      {currentResult.thoughtSummary}
                    </div>
                  )}
                </div>
              )}

              <div className="markdown-body text-slate-800 dark:text-slate-200">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {currentResult.record.content}
                </ReactMarkdown>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <ExportButtons
                  record={currentResult.record}
                  onSave={() => void handleSaveCurrent()}
                  isSaved={savedIds.has(currentResult.record.id)}
                />
              </div>
            </article>
          )}

          {/* Saved records scoped to this route */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                السجلات المحفوظة في هذه الصفحة ({pageRecords.length})
              </h2>
            </div>

            {pageRecords.length === 0 ? (
              <div className="bg-white dark:bg-[#141b23] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                لا توجد مراجع محفوظة لهذه الصفحة بعد. ولّد نتيجة جديدة ثم اضغط «حفظ كمرجع».
              </div>
            ) : (
              <div className="space-y-3">
                {pageRecords.map((rec) => (
                  <article
                    key={rec.id}
                    className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{rec.skillId}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(rec.createdAt).toLocaleDateString('ar-SA')}
                        </span>
                        {rec.isExample && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>مثال قابل للحذف</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {rec.title}
                      </h3>
                    </div>

                    <div className="markdown-body text-slate-700 dark:text-slate-300 text-sm">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{rec.content}</ReactMarkdown>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <ExportButtons
                        compact
                        record={rec}
                        onDelete={() => void deleteRecord(rec.id)}
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
