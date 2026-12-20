import React, { useState } from 'react';
import { Bookmark, Check, Copy, Download, Trash2 } from 'lucide-react';
import type { SavedRecord } from '../types/workspace';
import { formatRecordAsMarkdown } from '../utils/storageLogic';
import { SECTION_LABELS } from '../config/routes';

interface ExportButtonsProps {
  record: SavedRecord;
  onSave?: () => void;
  isSaved?: boolean;
  onDelete?: () => void;
  compact?: boolean;
}

export function ExportButtons({
  record,
  onSave,
  isSaved = false,
  onDelete,
  compact = false,
}: ExportButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(record.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const handleExportMd = () => {
    const md = formatRecordAsMarkdown(record, SECTION_LABELS[record.section]);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const btnBase = compact
    ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer'
    : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onSave && (
        <button
          type="button"
          onClick={onSave}
          disabled={isSaved}
          className={`${btnBase} ${
            isSaved
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
              : 'bg-[#0f5c5c] text-white hover:bg-[#0b4a4a]'
          }`}
        >
          {isSaved ? (
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {isSaved ? 'تم الحفظ كمرجع' : 'حفظ كمرجع'}
        </button>
      )}
      <button
        type="button"
        onClick={handleCopy}
        className={`${btnBase} border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141b23] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        {copied ? 'تم النسخ' : 'نسخ'}
      </button>
      <button
        type="button"
        onClick={handleExportMd}
        className={`${btnBase} border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141b23] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        تصدير Markdown
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`حذف ${record.title}`}
          className={`${btnBase} border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#141b23] text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40`}
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          حذف
        </button>
      )}
    </div>
  );
}
