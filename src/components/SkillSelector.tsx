import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface SkillSelectorProps {
  selectedSkillId: string;
  onChange: (skillId: string) => void;
  pageRoute: string;
}

export function SkillSelector({ selectedSkillId, onChange, pageRoute }: SkillSelectorProps) {
  const { skills } = useWorkspace();
  const activeSkill = skills.find((s) => s.id === selectedSkillId) || skills[0];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`skill-select-${pageRoute.replace(/\//g, '-')}`}
          className="text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          المهارة النشطة (skill_id)
        </label>
        <Link
          to="/skills/library"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0f5c5c] dark:text-[#5cc2c2] hover:underline whitespace-nowrap shrink-0"
        >
          إدارة المكتبة
          <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
      <select
        id={`skill-select-${pageRoute.replace(/\//g, '-')}`}
        value={activeSkill?.id || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f151c] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0f5c5c]/40"
      >
        {skills.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} ({s.id})
          </option>
        ))}
      </select>
      {activeSkill && (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {activeSkill.defaultRoutes.includes(pageRoute) ? 'مهارة افتراضية لهذا القسم · ' : ''}
          {activeSkill.description || 'مهارة مخصصة محفوظة في المكتبة.'}
        </p>
      )}
    </div>
  );
}
