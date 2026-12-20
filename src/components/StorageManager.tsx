import React, { useRef, useState } from 'react';
import { CloudUpload, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { validateWorkspaceBackup } from '../utils/storageLogic';

export function StorageManager() {
  const {
    user,
    syncing,
    records,
    skills,
    inbox,
    cacheCount,
    exportBackupData,
    importBackupData,
    clearExampleData,
    resetAllLocalData,
    clearClientCache,
    syncLocalToCloud,
    showToast,
  } = useWorkspace();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportJson = () => {
    const data = exportBackupData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osama-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية JSON.', 'success');
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = validateWorkspaceBackup(parsed);
      if (!check.valid || !check.backup) {
        showToast(check.error || 'ملف JSON غير صالح.', 'error');
        return;
      }
      await importBackupData(check.backup);
    } catch {
      showToast('تعذر قراءة ملف JSON. تأكد من صحة تنسيق الملف.', 'error');
    } finally {
      event.target.value = '';
    }
  };

  const exampleCount = records.filter((r) => r.isExample).length;

  return (
    <div className="bg-white dark:bg-[#141b23] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            إدارة التخزين والنسخ الاحتياطي
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {records.length} مرجع · {skills.length} مهارة · {inbox.length} ملاحظة · {cacheCount} نتيجة مخبأة محلياً
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          تصدير JSON
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1a232d] text-slate-800 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          استيراد JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          aria-label="استيراد ملف نسخة احتياطية JSON"
          onChange={handleImportFile}
        />

        {user && (
          <button
            type="button"
            disabled={syncing}
            onClick={() => void syncLocalToCloud()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0f5c5c]/40 bg-[#f0f7f7] dark:bg-[#0f5c5c]/20 text-[#0f5c5c] dark:text-[#66c7c7] text-xs font-medium hover:bg-[#dcebeb] dark:hover:bg-[#0f5c5c]/30 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
            {syncing ? 'جارٍ المزامنة...' : 'مزامنة مع السحابة'}
          </button>
        )}

        <button
          type="button"
          onClick={clearClientCache}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          تفريغ الكاش ({cacheCount})
        </button>

        {exampleCount > 0 && (
          <button
            type="button"
            onClick={() => void clearExampleData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-medium hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            حذف الأمثلة ({exampleCount})
          </button>
        )}

        {confirmReset ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                resetAllLocalData();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer whitespace-nowrap"
            >
              تأكيد الاستعادة
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 cursor-pointer whitespace-nowrap"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            إعادة ضبط الأمثلة
          </button>
        )}
      </div>
    </div>
  );
}
