import type { RouteMeta, WorkspaceSection } from '../types/workspace';

export const SECTION_LABELS: Record<WorkspaceSection, string> = {
  hub: 'المركز',
  english: 'الإنجليزي — تعلّم',
  scripts: 'مختبر السكريبتات',
  geo: 'الظواهر الجغرافية',
  skills: 'المهارات — Skills',
};

export interface NavGroup {
  id: WorkspaceSection;
  label: string;
  routes: RouteMeta[];
}

export const WORKSPACE_ROUTES: RouteMeta[] = [
  // 1. المركز (2)
  {
    path: '/',
    title: 'لوحة اليوم',
    shortLabel: 'لوحة اليوم',
    section: 'hub',
    sectionLabel: SECTION_LABELS.hub,
    description: 'ملخص سريع للنشاط، آخر العناصر المحفوظة، اختصارات الأقسام، ومؤشر الاستهلاك المحلي.',
    defaultSkillId: 'hub_daily_brief',
  },
  {
    path: '/inbox',
    title: 'التقاط سريع للأفكار',
    shortLabel: 'الالتقاط السريع',
    section: 'hub',
    sectionLabel: SECTION_LABELS.hub,
    description: 'التقاط فوري للأفكار والملاحظات مع تصنيف وإرسال مباشر لأي قسم في المركز.',
    defaultSkillId: 'hub_daily_brief',
  },
  // 2. الإنجليزي — تعلّم (3)
  {
    path: '/en/shadowing',
    title: 'تدريب الظل والنطق',
    shortLabel: 'تدريب الظل والنطق',
    section: 'english',
    sectionLabel: SECTION_LABELS.english,
    description: 'توليد وتفكيك نصوص إنجليزية قصيرة مع تقسيم مقاطع النبر والوقفات وملاحظات الإلقاء.',
    defaultSkillId: 'en_shadowing_coach',
  },
  {
    path: '/en/errors',
    title: 'دفتر الأخطاء',
    shortLabel: 'دفتر الأخطاء',
    section: 'english',
    sectionLabel: SECTION_LABELS.english,
    description: 'توثيق الخطأ اللغوي مع السبب الدقيق، التصحيح الطبيعي، وتمرين قصير لترسيخه.',
    defaultSkillId: 'en_error_diagnostician',
  },
  {
    path: '/en/ielts',
    title: 'تمارين IELTS',
    shortLabel: 'تمارين IELTS',
    section: 'english',
    sectionLabel: SECTION_LABELS.english,
    description: 'أسئلة ومهام منظمة للمحادثة والكتابة مع تقييم معياري وملاحظات رفع الدرجة.',
    defaultSkillId: 'en_ielts_evaluator',
  },
  // 3. مختبر السكريبتات (4)
  {
    path: '/scripts/hooks',
    title: 'هوكّات الخرائط',
    shortLabel: 'هوكّات الخرائط',
    section: 'scripts',
    sectionLabel: SECTION_LABELS.scripts,
    description: 'صياغة زوايا افتتاحية قصيرة مشوّقة لفيديوهات الخرائط مع تقدير زمن الإلقاء بالثانية.',
    defaultSkillId: 'scripts_map_hooks',
  },
  {
    path: '/scripts/audit',
    title: 'تدقيق النص والإيقاع',
    shortLabel: 'تدقيق النص والإيقاع',
    section: 'scripts',
    sectionLabel: SECTION_LABELS.scripts,
    description: 'فحص محلي وفوري للحشو والجمل الطويلة، مع اقتراحات ذكية لشد الإيقاع السردي.',
    defaultSkillId: 'scripts_pacing_auditor',
  },
  {
    path: '/scripts/sources',
    title: 'فحص المصادر والتواريخ',
    shortLabel: 'فحص المصادر والتواريخ',
    section: 'scripts',
    sectionLabel: SECTION_LABELS.scripts,
    description: 'قائمة تحقق دقيقة للوقائع والتواريخ، تنبيهات التناقض، وصياغة إسناد موثوقة.',
    defaultSkillId: 'scripts_source_verifier',
  },
  {
    path: '/scripts/ctas',
    title: 'نهايات وربط السلاسل',
    shortLabel: 'نهايات وربط السلاسل',
    section: 'scripts',
    sectionLabel: SECTION_LABELS.scripts,
    description: 'بناء خواتيم سكريبت تربط الحلقة الحالية بالتي تليها أو بقائمة تشغيل جغرافية.',
    defaultSkillId: 'scripts_series_cta',
  },
  // 4. الظواهر الجغرافية (4)
  {
    path: '/geo/shrinking',
    title: 'تحولات البحار والأنهار',
    shortLabel: 'البحار والأنهار',
    section: 'geo',
    sectionLabel: SECTION_LABELS.geo,
    description: 'بطاقات مرجعية طويلة توثق الخط الزمني، الأسباب الهيدرولوجية، والأثر البشري والبيئي.',
    defaultSkillId: 'geo_water_chronicle',
  },
  {
    path: '/geo/borders',
    title: 'الحدود والمناطق العازلة',
    shortLabel: 'الحدود والعوازل',
    section: 'geo',
    sectionLabel: SECTION_LABELS.geo,
    description: 'توثيق منظم للنزاعات الحدودية، الاتفاقيات التاريخية، والوضع الجغرافي الراهن.',
    defaultSkillId: 'geo_border_dossier',
  },
  {
    path: '/geo/comparisons',
    title: 'مقارنات خرائطية',
    shortLabel: 'مقارنات خرائطية',
    section: 'geo',
    sectionLabel: SECTION_LABELS.geo,
    description: 'مقارنات جدولية وسردية دقيقة بين دول أو مضايق أو مساحات متشابهة بصرياً.',
    defaultSkillId: 'geo_carto_compare',
  },
  {
    path: '/geo/archive',
    title: 'الأرشيف المرجعي',
    shortLabel: 'الأرشيف المرجعي',
    section: 'geo',
    sectionLabel: SECTION_LABELS.geo,
    description: 'عرض وبحث وفلترة وتصدير جميع البطاقات والنتائج المحفوظة في المركز.',
    defaultSkillId: 'geo_water_chronicle',
  },
  // 5. المهارات — Skills (2)
  {
    path: '/skills/builder',
    title: 'منشئ ومختبر المهارات',
    shortLabel: 'منشئ المهارات',
    section: 'skills',
    sectionLabel: SECTION_LABELS.skills,
    description: 'إنشاء وتعديل مهارة جديدة (skill_id، System Prompt، قواعد الحظر، صيغة الإخراج) مع اختبار سريع.',
    defaultSkillId: 'scripts_map_hooks',
  },
  {
    path: '/skills/library',
    title: 'مكتبة النسخ والربط',
    shortLabel: 'مكتبة المهارات',
    section: 'skills',
    sectionLabel: SECTION_LABELS.skills,
    description: 'استعراض المهارات المحفوظة، نسخها، تصدير/استيراد JSON، وربطها مباشرة بصفحات التوليد.',
    defaultSkillId: 'scripts_map_hooks',
  },
];

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'hub',
    label: SECTION_LABELS.hub,
    routes: WORKSPACE_ROUTES.filter((r) => r.section === 'hub'),
  },
  {
    id: 'english',
    label: SECTION_LABELS.english,
    routes: WORKSPACE_ROUTES.filter((r) => r.section === 'english'),
  },
  {
    id: 'scripts',
    label: SECTION_LABELS.scripts,
    routes: WORKSPACE_ROUTES.filter((r) => r.section === 'scripts'),
  },
  {
    id: 'geo',
    label: SECTION_LABELS.geo,
    routes: WORKSPACE_ROUTES.filter((r) => r.section === 'geo'),
  },
  {
    id: 'skills',
    label: SECTION_LABELS.skills,
    routes: WORKSPACE_ROUTES.filter((r) => r.section === 'skills'),
  },
];

export function getRouteMeta(pathname: string): RouteMeta {
  return WORKSPACE_ROUTES.find((r) => r.path === pathname) || WORKSPACE_ROUTES[0];
}
