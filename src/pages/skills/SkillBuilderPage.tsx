import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertCircle, Loader2, Play, Save } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { WORKSPACE_ROUTES } from '../../config/routes';
import { validateSkillInput } from '../../utils/skillsLogic';
import { sanitizeId, LIMITS } from '../../utils/validation';
import type { WorkspaceSection } from '../../types/workspace';

export function SkillBuilderPage() {
  const { skills, upsertSkill, generateWithGemini } = useWorkspace();
  const [searchParams] = useSearchParams();
  const editIdParam = searchParams.get('edit');

  const [skillId, setSkillId] = useState('custom_geo_story');
  const [name, setName] = useState('مهارة سرد جغرافي مكثف');
  const [category, setCategory] = useState<WorkspaceSection>('scripts');
  const [description, setDescription] = useState('تحوّل الفكرة الجغرافية إلى سرد سريع مناسب للفيديو القصير.');
  const [systemPrompt, setSystemPrompt] = useState(
    'أنت كاتب محتوى خرائط متخصص. قدّم الإجابة بلغة عربية سلسة ومكثفة تعتمد على المفارقة المكانية والأرقام الدقيقة.'
  );
  const [forbiddenRules, setForbiddenRules] = useState('ممنوع المقدمات الإنشائية الطويلة أو التهويل غير المسند.');
  const [outputFormat, setOutputFormat] = useState('عنوان + 3 نقاط تنفيذية + لقطة خريطة مقترحة.');
  const [defaultRoutes, setDefaultRoutes] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const [testPrompt, setTestPrompt] = useState('اختبر المهارة على موضوع: لماذا يضيق البحر الأحمر عند باب المندب؟');
  const [testing, setTesting] = useState(false);
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  useEffect(() => {
    if (!editIdParam) return;
    const found = skills.find((s) => s.id === editIdParam);
    if (found) {
      setSkillId(found.id);
      setName(found.name);
      setCategory(found.category);
      setDescription(found.description);
      setSystemPrompt(found.systemPrompt);
      setForbiddenRules(found.forbiddenRules);
      setOutputFormat(found.outputFormat);
      setDefaultRoutes(found.defaultRoutes);
    }
  }, [editIdParam, skills]);

  const toggleRoute = (routePath: string) => {
    setDefaultRoutes((prev) =>
      prev.includes(routePath) ? prev.filter((r) => r !== routePath) : [...prev, routePath]
    );
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = sanitizeId(skillId, LIMITS.SKILL_ID_MAX);
    const check = validateSkillInput({ id: cleanedId, name, systemPrompt });
    if (!check.valid) {
      setFormError(check.error || 'بيانات المهارة غير مكتملة.');
      return;
    }
    setFormError(null);
    setSkillId(cleanedId);
    await upsertSkill({
      id: cleanedId,
      name: name.trim(),
      category,
      description: description.trim(),
      systemPrompt: systemPrompt.trim(),
      forbiddenRules: forbiddenRules.trim(),
      outputFormat: outputFormat.trim(),
      defaultRoutes,
      isDefault: defaultRoutes.length > 0,
    });
  };

  const handleQuickTest = async () => {
    setTestError(null);
    setTestOutput(null);
    const cleanedId = sanitizeId(skillId, LIMITS.SKILL_ID_MAX) || 'sandbox_skill';
    const check = validateSkillInput({ id: cleanedId, name, systemPrompt });
    if (!check.valid) {
      setTestError(check.error || 'أكمل حقول المهارة أولاً.');
      return;
    }
    if (testPrompt.trim().length < 5) {
      setTestError('أدخل نص اختبار واضح.');
      return;
    }
    setTesting(true);
    try {
      const res = await generateWithGemini({
        pageRoute: '/skills/builder',
        section: 'skills',
        skill: {
          id: cleanedId,
          ownerId: 'local',
          name,
          category,
          description,
          systemPrompt,
          forbiddenRules,
          outputFormat,
          defaultRoutes,
          isDefault: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        prompt: testPrompt.trim(),
        bypassCache: true,
      });
      setTestOutput(res.content);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'تعذر إجراء الاختبار السريع.');
    } finally {
      setTesting(false);
    }
  };

  const assignableRoutes = WORKSPACE_ROUTES.filter(
    (r) => r.path !== '/' && r.path !== '/skills/builder' && r.path !== '/skills/library'
  );

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>المهارات — Skills</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="font-mono">/skills/builder</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          منشئ ومختبر المهارات
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          أنشئ مهارة جديدة أو عدّل مهارة قائمة مع تحديد قواعد الحظر وصيغة الإخراج والصفحات المرتبطة بها تلقائياً.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveSkill}
          className="xl:col-span-7 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {editIdParam ? `تعديل المهارة: ${editIdParam}` : 'تعريف مهارة (Skill)'}
            </h2>
            <select
              aria-label="تحميل مهارة قائمة للتعديل"
              defaultValue=""
              onChange={(e) => {
                const s = skills.find((item) => item.id === e.target.value);
                if (s) {
                  setSkillId(s.id);
                  setName(s.name);
                  setCategory(s.category);
                  setDescription(s.description);
                  setSystemPrompt(s.systemPrompt);
                  setForbiddenRules(s.forbiddenRules);
                  setOutputFormat(s.outputFormat);
                  setDefaultRoutes(s.defaultRoutes);
                }
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0f151c] px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="">تحميل مهارة قائمة للتعديل...</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="sk-id" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                معرّف المهارة (skill_id — إنجليزي فقط)
              </label>
              <input
                id="sk-id"
                type="text"
                dir="ltr"
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                placeholder="geo_hooks_v2"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sk-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                القسم الأساسي
              </label>
              <select
                id="sk-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkspaceSection)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="scripts">مختبر السكريبتات</option>
                <option value="english">الإنجليزي — تعلّم</option>
                <option value="geo">الظواهر الجغرافية</option>
                <option value="hub">المركز</option>
                <option value="skills">عام</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sk-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              اسم المهارة
            </label>
            <input
              id="sk-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sk-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              وصف مختصر
            </label>
            <input
              id="sk-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sk-sys" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              التعليمات الأساسية (System Prompt)
            </label>
            <textarea
              id="sk-sys"
              rows={5}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="sk-forb" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                قواعد الحظر والقيود
              </label>
              <textarea
                id="sk-forb"
                rows={3}
                value={forbiddenRules}
                onChange={(e) => setForbiddenRules(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sk-fmt" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                صيغة الإخراج المطلوبة
              </label>
              <textarea
                id="sk-fmt"
                rows={3}
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <fieldset className="space-y-2 pt-2">
            <legend className="text-xs font-medium text-slate-700 dark:text-slate-300">
              تعيين كمهارة افتراضية للصفحات (اختياري)
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {assignableRoutes.map((route) => {
                const checked = defaultRoutes.includes(route.path);
                return (
                  <label
                    key={route.path}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#0f5c5c] bg-[#f0f7f7] dark:bg-[#0f5c5c]/20 text-[#0f5c5c] dark:text-[#6fd1d1]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRoute(route.path)}
                      className="rounded border-slate-300 text-[#0f5c5c]"
                    />
                    <span className="truncate">{route.shortLabel}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {formError && (
            <div role="alert" className="text-xs text-red-700 dark:text-red-400">
              {formError}
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f5c5c] text-white text-sm font-medium hover:bg-[#0b4a4a] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            حفظ المهارة وتحديث الربط تلقائياً
          </button>
        </form>

        {/* Quick Sandbox Tester */}
        <section className="xl:col-span-5 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-100 dark:border-slate-800">
            اختبار سريع للمهارة
          </h2>
          <div className="space-y-1.5">
            <label htmlFor="sk-test" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              مثال إدخال تجريبي
            </label>
            <textarea
              id="sk-test"
              rows={4}
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            disabled={testing}
            onClick={() => void handleQuickTest()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#0f5c5c] text-[#0f5c5c] dark:text-[#6fd1d1] text-sm font-medium hover:bg-[#f0f7f7] dark:hover:bg-[#0f5c5c]/20 transition-colors cursor-pointer disabled:opacity-60"
          >
            {testing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            {testing ? 'جارٍ الاختبار...' : 'تشغيل اختبار حي'}
          </button>

          {testError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{testError}</span>
            </div>
          )}

          {testOutput && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-[#0f151c] p-4 markdown-body text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{testOutput}</ReactMarkdown>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
