import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SECTION_LABELS, WORKSPACE_ROUTES } from '../config/routes';
import type { InboxNote, InboxStatus, WorkspaceSection } from '../types/workspace';

export function InboxPage() {
  const { inbox, addInboxNote, updateInboxStatus, deleteInboxNote, saveRecord, showToast } =
    useWorkspace();
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [category, setCategory] = useState<WorkspaceSection>('scripts');
  const [targetRoute, setTargetRoute] = useState('/scripts/hooks');
  const [filter, setFilter] = useState<'all' | InboxStatus>('all');
  const [formError, setFormError] = useState<string | null>(null);

  const destinationRoutes = WORKSPACE_ROUTES.filter(
    (r) => r.path !== '/' && r.path !== '/inbox' && r.path !== '/geo/archive'
  );

  const handleCategoryChange = (next: WorkspaceSection) => {
    setCategory(next);
    const firstInCat = destinationRoutes.find((r) => r.section === next);
    if (firstInCat) setTargetRoute(firstInCat.path);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) {
      setFormError('يرجى كتابة فكرة أو ملاحظة واضحة (3 أحرف على الأقل).');
      return;
    }
    setFormError(null);
    await addInboxNote({ text: text.trim(), category, targetRoute });
    setText('');
  };

  const handleRouteIdea = async (note: InboxNote) => {
    await saveRecord({
      title: note.text.slice(0, 65) + (note.text.length > 65 ? '...' : ''),
      section: note.category,
      pageRoute: note.targetRoute,
      skillId:
        WORKSPACE_ROUTES.find((r) => r.path === note.targetRoute)?.defaultSkillId ||
        'hub_daily_brief',
      content: note.text,
      summary: note.text.slice(0, 160),
      tags: ['فكرة مرسلة', SECTION_LABELS[note.category]],
      isExample: false,
    });
    await updateInboxStatus(note.id, 'routed', note.targetRoute, note.category);
    showToast('تم إرسال الفكرة وحفظها كمسودة في القسم المختار.', 'success');
    navigate(note.targetRoute);
  };

  const filtered = inbox.filter((n) => (filter === 'all' ? true : n.status === filter));

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>المركز</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="font-mono">/inbox</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          التقاط سريع للأفكار والملاحظات
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          اكتب الفكرة فور ورودها، صنّفها مباشرة، ثم أرسلها كمرجع إلى أي صفحة داخل المركز.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            إضافة فكرة جديدة
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="inbox-text" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              نص الفكرة أو الملاحظة
            </label>
            <textarea
              id="inbox-text"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="مثال: فكرة سكريبت عن اختفاء بحر أرَال أو خطأ لغوي سمعته اليوم..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0f5c5c]/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="inbox-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                التصنيف
              </label>
              <select
                id="inbox-cat"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as WorkspaceSection)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="english">الإنجليزي — تعلّم</option>
                <option value="scripts">مختبر السكريبتات</option>
                <option value="geo">الظواهر الجغرافية</option>
                <option value="skills">المهارات — Skills</option>
                <option value="hub">عام (المركز)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inbox-target" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                الصفحة الوجهة
              </label>
              <select
                id="inbox-target"
                value={targetRoute}
                onChange={(e) => setTargetRoute(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {destinationRoutes.map((r) => (
                  <option key={r.path} value={r.path}>
                    {r.shortLabel} ({r.path})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-red-700 dark:text-red-400">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0f5c5c] text-white text-sm font-medium hover:bg-[#0b4a4a] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            التقاط وحفظ في الصندوق
          </button>
        </form>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              الأفكار الملتقطة ({filtered.length})
            </h2>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              {(['all', 'new', 'routed', 'archived'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    filter === status
                      ? 'bg-white dark:bg-[#141b23] text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {status === 'all'
                    ? 'الكل'
                    : status === 'new'
                    ? 'جديد'
                    : status === 'routed'
                    ? 'مُرسَل'
                    : 'مؤرشف'}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#141b23] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد ملاحظات ضمن هذا التصنيف حالياً.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((note) => (
                <article
                  key={note.id}
                  className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{SECTION_LABELS[note.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{note.targetRoute}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {note.status === 'new'
                          ? 'جديد'
                          : note.status === 'routed'
                          ? 'مُرسَل'
                          : 'مؤرشف'}
                      </span>
                    </div>
                    <span className="tabular-nums">
                      {new Date(note.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>

                  <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                    {note.text}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {note.status !== 'archived' && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleRouteIdea(note)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] cursor-pointer whitespace-nowrap"
                        >
                          إرسال للقسم وفتح الصفحة
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateInboxStatus(note.id, 'archived')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                        >
                          <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                          أرشفة
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteInboxNote(note.id)}
                      aria-label={`حذف ملاحظة ${note.text.slice(0, 20)}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      حذف
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
