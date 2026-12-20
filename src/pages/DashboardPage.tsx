import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Inbox, Map, PenTool, Wrench } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SECTION_LABELS } from '../config/routes';
import { StorageManager } from '../components/StorageManager';

export function DashboardPage() {
  const { records, skills, inbox, usage, serverHealth, cacheCount } = useWorkspace();

  const recentRecords = records.slice(0, 5);
  const newInboxCount = inbox.filter((n) => n.status === 'new').length;
  const cacheHitRate =
    usage.totalCalls > 0 ? Math.round((usage.cachedCalls / usage.totalCalls) * 100) : 0;

  const shortcuts = [
    {
      to: '/inbox',
      title: 'الالتقاط السريع',
      desc: `${newInboxCount} فكرة جاهزة للتصنيف والإرسال`,
      icon: Inbox,
    },
    {
      to: '/en/shadowing',
      title: 'الإنجليزي — تعلّم',
      desc: 'تدريب الظل والنطق، دفتر الأخطاء، وIELTS',
      icon: BookOpen,
    },
    {
      to: '/scripts/hooks',
      title: 'مختبر السكريبتات',
      desc: 'هوكّات، تدقيق الإيقاع، فحص المصادر، والخواتيم',
      icon: PenTool,
    },
    {
      to: '/geo/shrinking',
      title: 'الظواهر الجغرافية',
      desc: 'تحولات البحار، الحدود، المقارنات، والأرشيف',
      icon: Map,
    },
    {
      to: '/skills/builder',
      title: 'المهارات — Skills',
      desc: `${skills.length} مهارة مرتبطة بصفحات التوليد`,
      icon: Wrench,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Top Banner Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              المركز الشخصي <span aria-hidden="true">·</span> {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold text-slate-900 dark:text-slate-100 leading-tight">
              مساحة واحدة لتعلّم الإنجليزية وصناعة سكريبتات الخرائط
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              كل نتيجة توليد تُحفظ كمرجع طويل مع معرّف المهارة المستخدمة، وتُخزَّن محلياً مع دعم المزامنة السحابية عبر حساب Google لتقليل استهلاك حصة Gemini API المجانية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/scripts/hooks"
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#0f5c5c] text-white text-xs sm:text-sm font-medium hover:bg-[#0b4a4a] transition-colors whitespace-nowrap"
            >
              ابدأ هوك خرائط جديد
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/geo/archive"
              className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              فتح الأرشيف ({records.length})
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[190px] lg:min-h-full bg-[#e9eef0] dark:bg-[#1a222a]">
          <img
            src="/src/assets/images/cartography_atlas_banner_1797784165648.jpg"
            alt="خريطة طبوغرافية بخطوط كنتور دقيقة"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-3 right-4 left-4 flex items-center justify-between text-xs text-white font-medium">
            <span>
              النموذج: <span dir="ltr" className="font-mono">{serverHealth?.model || 'gemini-helium'}</span>
            </span>
            <span className="tabular-nums">{serverHealth?.rateLimitPerMin || 12} طلب/دقيقة</span>
          </div>
        </div>
      </section>

      {/* Single-elevation 4-column flat stats row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">المراجع المحفوظة</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {records.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            جاهزة للتصدير والبحث
          </div>
        </div>

        <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">أفكار الصندوق الوارد</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {newInboxCount}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            من إجمالي {inbox.length} ملاحظة
          </div>
        </div>

        <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">المهارات المربوطة</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {skills.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            تنعكس تلقائياً عند التعديل
          </div>
        </div>

        <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">مؤشر الاستهلاك المحلي</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {usage.totalCalls}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            كاش: {usage.cachedCalls} ({cacheHitRate}%) · مخبأ: {cacheCount}
          </div>
        </div>
      </section>

      {/* Main Split: Shortcuts + Recent Saved Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-100 dark:border-slate-800">
            اختصارات الأقسام
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center justify-between gap-3 py-3 group hover:opacity-90 transition-opacity"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className="w-4 h-4 text-[#0f5c5c] dark:text-[#66c7c7] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#0f5c5c] dark:group-hover:text-[#66c7c7] transition-colors">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft
                    className="w-4 h-4 text-slate-400 group-hover:text-[#0f5c5c] shrink-0 transition-transform group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              آخر العناصر المحفوظة
            </h2>
            <Link
              to="/geo/archive"
              className="text-xs font-medium text-[#0f5c5c] dark:text-[#66c7c7] hover:underline whitespace-nowrap"
            >
              عرض الكل
            </Link>
          </div>

          {recentRecords.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              الأرشيف فارغ حالياً. ابدأ من أي صفحة توليد واحفظ أول مرجع.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentRecords.map((rec) => (
                <div key={rec.id} className="py-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{SECTION_LABELS[rec.section]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{rec.skillId}</span>
                      {rec.isExample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>مثال</span>
                        </>
                      )}
                    </div>
                    <span className="tabular-nums">
                      {new Date(rec.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <Link
                    to={rec.pageRoute}
                    className="block text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0f5c5c] dark:hover:text-[#66c7c7] transition-colors"
                  >
                    {rec.title}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {rec.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Backup & Storage Controls */}
      <StorageManager />
    </div>
  );
}
