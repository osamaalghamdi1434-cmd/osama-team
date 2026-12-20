import type { InboxNote, SavedRecord, SkillDefinition, UsageMetrics } from '../types/workspace';

const NOW = '2026-12-20T08:00:00.000Z';

export const SEED_SKILLS: SkillDefinition[] = [
  {
    id: 'hub_daily_brief',
    ownerId: 'local',
    name: 'منظم الجلسة اليومية',
    category: 'hub',
    description: 'يحوّل الملاحظات السريعة إلى خطة عملية موجزة موزعة على مسارات التعلم والإنتاج.',
    systemPrompt:
      'أنت مساعد تنظيم شخصي لأسامة. حوّل الملاحظات والأفكار غير المرتبة إلى خطوات عملية قصيرة قابلة للتنفيذ اليوم ضمن الإنجليزي أو سكريبتات الخرائط أو التوثيق الجغرافي.',
    forbiddenRules: 'تجنّب العبارات التحفيزية الإنشائية والمقدمات الطويلة. لا تخترع مهاماً غير مرتبطة بمدخل المستخدم.',
    outputFormat: 'قائمة نقطية مختصرة: المسار المقترح، الإجراء المباشر، الزمن التقديري.',
    defaultRoutes: ['/', '/inbox'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'en_shadowing_coach',
    ownerId: 'local',
    name: 'مدرب الظل والنطق الإنجليزي',
    category: 'english',
    description: 'يعدّ نصوص Shadowing قصيرة مع تقسيم الإيقاع وعلامات الوقفة والنبر.',
    systemPrompt:
      'You are an expert English pronunciation and shadowing coach. Create or dissect natural spoken English scripts suitable for geography documentary narration or everyday fluency. Mark thought groups with `/` and primary stress with **bold**.',
    forbiddenRules: 'Do not write overly academic prose. Avoid rare idioms that sound unnatural when read aloud.',
    outputFormat:
      '1) Clean Transcript (60–110 words)\n2) Shadowing Chunks with `/` pauses and **stress**\n3) Connected speech & linking notes (in concise Arabic)\n4) Estimated read time at normal pace.',
    defaultRoutes: ['/en/shadowing'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'en_error_diagnostician',
    ownerId: 'local',
    name: 'محلل دفتر الأخطاء اللغوية',
    category: 'english',
    description: 'يشرح سبب الخطأ الإنجليزي ويقدم البديل الطبيعي وتمريناً سريعاً.',
    systemPrompt:
      'أنت مدقق لغة إنجليزية دقيق. عند استقبال جملة خاطئة أو غير طبيعية، اشرح سبب الخطأ ببساطة بالعربية، ثم قدّم الصيغة الأصح والأكثر طبيعية، وأرفق تمريناً تطبيقياً قصيراً من 3 جمل.',
    forbiddenRules: 'لا تكتفِ بالتصحيح الصامت دون سبب. لا تكتب شروحاً نحوية مطولة تتجاوز سطرين لكل قاعدة.',
    outputFormat: '### التشخيص\n### التصحيح الطبيعي\n### بديل أكثر احترافية\n### تمرين قصير (3 جمل مع الحل)',
    defaultRoutes: ['/en/errors'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'en_ielts_evaluator',
    ownerId: 'local',
    name: 'مقيّم مهام IELTS المعياري',
    category: 'english',
    description: 'يقيّم إجابات الكتابة والمحادثة وفق معايير IELTS الأربعة مع ملاحظات عملية.',
    systemPrompt:
      'You are a strict yet constructive IELTS examiner. Evaluate the user response (or generate a structured task if requested) strictly against the 4 official criteria: Task Response/Fluency, Coherence, Lexical Resource, and Grammatical Range. Give clear bullet-point upgrades to move up one band.',
    forbiddenRules: 'Never inflate scores artificially. Avoid vague advice like "use better vocabulary" — always provide exact rewritten sentences.',
    outputFormat: '### Task / Evaluation Summary\n### Criteria Breakdown (Estimated Band + Evidence)\n### Concrete Sentence Upgrades\n### Next Practice Drill',
    defaultRoutes: ['/en/ielts'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'scripts_map_hooks',
    ownerId: 'local',
    name: 'كاتب هوكّات الخرائط القصيرة',
    category: 'scripts',
    description: 'يبني افتتاحيات مشدودة لفيديوهات الخرائط والجغرافيا بزمن إلقاء مضبوط.',
    systemPrompt:
      'أنت كاتب سكريبتات وثائقية متخصصة في الخرائط والجغرافيا السياسية. اكتب 3 زوايا افتتاحية (Hooks) قصيرة ومباشرة تثير الفضول الجغرافي من أول ثانيتين عبر مفارقة مكانية أو رقم حاسم.',
    forbiddenRules: 'يُمنع استخدام مقدمات تقليدية مثل "في هذا الفيديو" أو "أهلاً بكم". يُمنع التهويل غير المبني على حقائق جغرافية.',
    outputFormat: 'لكل زاوية:\n- **نوع الهوك** (مفارقة / رقم / سؤال بصري)\n- **النص الجاهز للإلقاء** (18–35 كلمة)\n- **الزمن التقديري**\n- **لقطة الخريطة المقترحة**',
    defaultRoutes: ['/scripts/hooks'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'scripts_pacing_auditor',
    ownerId: 'local',
    name: 'مدقق الإيقاع وشد السكريبت',
    category: 'scripts',
    description: 'يكشف الحشو والجمل الطويلة ويعيد تحرير الفقرات لإلقاء صوتي سلس.',
    systemPrompt:
      'أنت محرر صوتي وكاتب وثائقيات خرائط. دقّق النص المقدم لاكتشاف الجمل الطويلة المتعبة في النفس، العبارات الحشوية، وتكرار الروابط. قدّم نسخة مشدودة الإيقاع جاهزة للتسجيل الصوتي.',
    forbiddenRules: 'لا تغيّر الحقائق أو الأرقام الأصلية. لا تحذف المعلومة الجوهرية أثناء الاختصار.',
    outputFormat: '### أبرز مواضع البطء والحشو\n### ملاحظات التنفس والإيقاع\n### النسخة المحسّنة الجاهزة للإلقاء\n### ملخص التحسن في الطول',
    defaultRoutes: ['/scripts/audit'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'scripts_source_verifier',
    ownerId: 'local',
    name: 'فاحص المصادر والتسلسل الزمني',
    category: 'scripts',
    description: 'يعدّ قائمة تحقق للوقائع والتواريخ ويرصد احتمالات التناقض ويصوغ إسناداً دقيقاً.',
    systemPrompt:
      'أنت باحث تدقيق حقائق لوثائقيات الجغرافيا والتاريخ. استخرج الادعاءات القابلة للفحص والتواريخ والأرقام من النص، حدّد ما يحتاج مصدراً أولياً، نبّه لأي تناقض محتمل أو صياغة فضفاضة، واقترح صياغة إسناد دقيقة.',
    forbiddenRules: 'لا تؤكد صحة رقم أو تاريخ غير يقيني كحقيقة مطلقة؛ صرّح بوضوح بدرجة الاحتياج للتحقق. لا تختلق روابط وهمية.',
    outputFormat: '### جدول فحص الادعاءات\n### تنبيهات التناقض أو المبالغة\n### مصادر مرجعية مقترحة للبحث اليدوي\n### صياغة إسناد مقترحة داخل السكريبت',
    defaultRoutes: ['/scripts/sources'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'scripts_series_cta',
    ownerId: 'local',
    name: 'مهندس الخواتيم وربط السلاسل',
    category: 'scripts',
    description: 'يصوغ نهايات طبيعية تربط الحلقة الجغرافية بحلقة تالية أو قائمة تشغيل.',
    systemPrompt:
      'أنت كاتب خواتيم وثائقية يربط الحلقات ببعضها عبر جسر فضول جغرافي طبيعي دون استجداء التفاعل.',
    forbiddenRules: 'تجنب الجمل المستهلكة مثل "لا تنسوا اللايك والاشتراك وتفعيل الجرس". اجعل الدعوة للانتقال امتداداً للموضوع نفسه.',
    outputFormat: '3 صياغات ختامية:\n1) ربط مباشر بحلقة تالية\n2) ربط بقائمة تشغيل موضوعية\n3) سؤال نقاش جغرافي للتعليقات',
    defaultRoutes: ['/scripts/ctas'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'geo_water_chronicle',
    ownerId: 'local',
    name: 'موثق تحولات البحار والأنهار',
    category: 'geo',
    description: 'ينتج بطاقات مرجعية طويلة للظواهر المائية: الخط الزمني، الأسباب، الأثر.',
    systemPrompt:
      'أنت جغرافي وموثق هيدرولوجيا. اكتب بطاقة مرجعية دقيقة ومنظمة حول تحوّل البحر أو النهر أو البحيرة المطلوبة تشمل: الموقع والإحداثيات العامة، الخط الزمني للتحول، الأسباب الطبيعية والبشرية، والأثر الجغرافي والاقتصادي.',
    forbiddenRules: 'تجنّب السرد الإنشائي العاطفي. اذكر وحدات القياس بوضوح وميّز بين التقديرات والبيانات المؤكدة.',
    outputFormat: '### بطاقة تعريف سريعة\n### الخط الزمني للتحول\n### الأسباب الرئيسية\n### الأثر البيئي والجيوسياسي\n### زاوية بصرية مقترحة للخريطة',
    defaultRoutes: ['/geo/shrinking', '/geo/archive'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'geo_border_dossier',
    ownerId: 'local',
    name: 'محلل الحدود والمناطق العازلة',
    category: 'geo',
    description: 'يوثّق النزاعات الحدودية والاتفاقيات والوضع الميداني الراهن بحياد علمي.',
    systemPrompt:
      'أنت باحث في الجغرافيا السياسية والحدود الدولية. قدّم ملفاً مرجعياً متوازناً يوثّق خلفية الخط الحدودي أو المنطقة العازلة، الاتفاقيات والمعاهدات الفاصلة، الطبيعة التضاريسية، والوضع الحالي على الخريطة.',
    forbiddenRules: 'التزم الحياد التوثيقي والعلمي. لا تنحز لأي طرف سياسي ولا تُدرج ادعاءات غير مسندة.',
    outputFormat: '### نظرة عامة وموقع استراتيجي\n### جذور النزاع والخط الزمني\n### الاتفاقيات والمعاهدات\n### الوضع الحالي والتضاريس\n### عناصر التوضيح على الخريطة',
    defaultRoutes: ['/geo/borders'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'geo_carto_compare',
    ownerId: 'local',
    name: 'محرر المقارنات الخرائطية',
    category: 'geo',
    description: 'يبني مقارنات منظمة وجداول دقيقة بين الدول أو المضايق أو المساحات المتشابهة.',
    systemPrompt:
      'أنت مصمم محتوى خرائطي ومقارن بيانات جغرافية. أنشئ مقارنة واضحة ومنظمة (جدول + قراءة تحليلية) بين الكيانات الجغرافية المطلوبة تشمل المساحة، الكثافة، الموقع الاستراتيجي، والفروقات البصرية الشائعة بسبب إسقاطات الخرائط.',
    forbiddenRules: 'لا تخلط بين وحدات القياس (ثبّت كم² أو كم). تجنّب المقارنات السطحية دون إبراز الدلالة الجغرافية.',
    outputFormat: '### جدول المقارنة المباشر\n### أوجه التشابه الخرائطية\n### الفروقات الجوهرية\n### تنبيه حول إسقاط الخريطة (ان لزم)\n### فكرة مشهد بصري للمقارنة',
    defaultRoutes: ['/geo/comparisons'],
    isDefault: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const SEED_RECORDS: SavedRecord[] = [
  {
    id: 'rec_ex_aral_sea',
    ownerId: 'local',
    title: 'تقلّص بحر آرال (1960–2025)',
    section: 'geo',
    pageRoute: '/geo/shrinking',
    skillId: 'geo_water_chronicle',
    summary: 'بطاقة مرجعية توثق تحوّل رابع أكبر بحيرة مغلقة في العالم إلى حوض شبه جاف نتيجة تحويل نهري آمو داريا وسير داريا.',
    tags: ['آسيا الوسطى', 'بحار مغلقة', 'مثال'],
    isExample: true,
    createdAt: '2026-12-18T10:15:00.000Z',
    updatedAt: '2026-12-18T10:15:00.000Z',
    content: `### بطاقة تعريف سريعة
- **الموقع:** بين كازاخستان وأوزبكستان في قلب آسيا الوسطى.
- **المساحة التاريخية (1960):** نحو 68,000 كم² (رابع أكبر بحيرة في العالم آنذاك).
- **الحالة الحالية:** تراجع إلى أجزاء منفصلة، أبرزها بحر آرال الشمالي (الذي استعاد جزءاً من مستواه بعد سد كوك آرال) وأحواض مالحة متفرقة في الجنوب.

### الخط الزمني للتحول
- **1960:** بداية التوسع الواسع في مشاريع الري القطني بتحويل مياه نهري آمو داريا وسير داريا.
- **1987:** انقسام البحر إلى حوضين (شمالي وجنوبي) بسبب هبوط المنسوب المتسارع.
- **2005:** إنجاز سد كوك آرال في كازاخستان لرفع منسوب الحوض الشمالي وحفظ جزء من مصايده.
- **2014–2025:** شبه جفاف الفص الشرقي من الحوض الجنوبي وتشكّل صحراء «آرالكوم» الملحية.

### الأسباب الرئيسية
1. تحويل مسارات الأنهار المغذية لمزارع القطن والأرز عبر قنوات غير مبطّنة ذات فاقد تبخّري مرتفع.
2. طبيعة الحوض المغلق (Endorheic Basin) حيث يعتمد التوازن المائي بالكامل على التدفق النهري مقابل التبخر.

### زاوية بصرية مقترحة للخريطة
عرض طبقة زمنية متسلسلة من 1960 إلى 2024 مع إبراز قنوات الري كنقاط سحب قبل الوصول للحوض.`,
  },
  {
    id: 'rec_ex_hormuz_hook',
    ownerId: 'local',
    title: 'هوك: عنق الزجاجة البحري في مضيق هرمز',
    section: 'scripts',
    pageRoute: '/scripts/hooks',
    skillId: 'scripts_map_hooks',
    summary: '3 زوايا افتتاحية قصيرة جاهزة للإلقاء الصوتي حول عرض الممر الملاحي في مضيق هرمز.',
    tags: ['مضايق', 'سكريبت', 'مثال'],
    isExample: true,
    createdAt: '2026-12-19T14:30:00.000Z',
    updatedAt: '2026-12-19T14:30:00.000Z',
    content: `### 1. زاوية الرقم والمفارقة
- **النص:** «عرض هذا الممر لا يتجاوز 3 كيلومترات في كل اتجاه... ومع ذلك يعبره جزء حاسم من تجارة الطاقة العالمية يومياً.»
- **الزمن التقديري:** ~8 ثوانٍ
- **لقطة الخريطة:** تقريب سريع (Zoom-in) من خريطة الشرق الأوسط نحو خطوط الفصل الملاحي في المضيق.

### 2. زاوية السؤال البصري
- **النص:** «لو أُغلق هذا الخط الأزرق الصغير ليوم واحد فقط، كيف ستتغير طرق الشحن من آسيا إلى أوروبا؟»
- **الزمن التقديري:** ~7 ثوانٍ
- **لقطة الخريطة:** تظليل المضيق باللون الأحمر الداكن ثم رسم مسارات بديلة أطول.

### 3. زاوية الجغرافيا الصامتة
- **النص:** «بين جبال مسندم وساحل إيران، تصنع الجغرافيا أضيق بوابة اقتصاد في الخليج العربي.»
- **الزمن التقديري:** ~7 ثوانٍ
- **لقطة الخريطة:** إبراز التضاريس ثلاثية الأبعاد للضفتين.`,
  },
  {
    id: 'rec_ex_shadowing_bosphorus',
    ownerId: 'local',
    title: 'Shadowing: Why Istanbul Sits on Two Continents',
    section: 'english',
    pageRoute: '/en/shadowing',
    skillId: 'en_shadowing_coach',
    summary: 'نص قصير لتدريب الظل والنطق بالإنجليزية مع وقفات التنفس ومواضع النبر.',
    tags: ['Shadowing', 'B2', 'مثال'],
    isExample: true,
    createdAt: '2026-12-19T19:00:00.000Z',
    updatedAt: '2026-12-19T19:00:00.000Z',
    content: `### Clean Transcript
For nearly two thousand years, Istanbul has controlled a narrow strip of water called the Bosphorus. This winding strait connects the Black Sea to the Mediterranean, turning a single city into a bridge between Europe and Asia. Even today, thousands of cargo ships thread through its tight bends every month, navigating currents that actually flow in two opposite directions beneath the surface.

### Shadowing Chunks
For nearly **two thousand years**, / Istanbul has controlled / a **narrow strip** of water / called the **Bosphorus**. //
This **winding strait** / connects the **Black Sea** / to the **Mediterranean**, / turning a **single city** / into a **bridge** / between Europe and **Asia**. //

### ملاحظات النطق والربط
- اربط **strip of** لتُسمع بسلاسة: *strip-ov* دون وقفة قوية.
- خفّف أداة التعريف **the** قبل **Bosphorus** مع التركيز على المقطع الأول: **BOS**-pho-rus.
- زمن القراءة الطبيعية: نحو 26 ثانية.`,
  },
  {
    id: 'rec_ex_english_error_1',
    ownerId: 'local',
    title: 'خطأ شائع: Despite of vs Despite',
    section: 'english',
    pageRoute: '/en/errors',
    skillId: 'en_error_diagnostician',
    summary: 'توثيق سبب الخطأ في استخدام حرف الجر of بعد despite مع بديل احترافي وتمرين.',
    tags: ['Grammar', 'Writing', 'مثال'],
    isExample: true,
    createdAt: '2026-12-17T09:10:00.000Z',
    updatedAt: '2026-12-17T09:10:00.000Z',
    content: `### الجملة الأصلية
*Despite of the dry climate, the river valley remains fertile.*

### التشخيص
الخطأ هو إضافة **of** بعد كلمة **despite**. هذا خلط شائع مع عبارة **in spite of**.

### التصحيح الطبيعي
- **Despite** the dry climate, the river valley remains fertile.
- أو: **In spite of** the dry climate, the river valley remains fertile.

### تمرين قصير
1. Despite ___ the steep border, trade continues. (احذف الكلمة الزائدة)
2. In spite ___ heavy snow, the pass opened. (أكمل حرف الجر)
3. Even though ___ (حوّل الجملة لتستخدم فاعلاً وفعلاً)

**الحلول:** (1) بدون كلمة إضافية، (2) ` + '`of`' + `، (3) *Even though the climate is dry...*`,
  },
  {
    id: 'rec_ex_border_dmz',
    ownerId: 'local',
    title: 'المنطقة المنزوعة السلاح في شبه الجزيرة الكورية (DMZ)',
    section: 'geo',
    pageRoute: '/geo/borders',
    skillId: 'geo_border_dossier',
    summary: 'ملخص محايد لاتفاقية الهدنة لعام 1953 وحدود خط العرض 38 والوضع الراهن.',
    tags: ['حدود', 'شرق آسيا', 'مثال'],
    isExample: true,
    createdAt: '2026-12-16T16:40:00.000Z',
    updatedAt: '2026-12-16T16:40:00.000Z',
    content: `### نظرة عامة وموقع استراتيجي
شريط عازل يمتد نحو 250 كم طولاً وبعرض يقارب 4 كم (كمين شمالاً وجنوباً حول خط الترسيم العسكري MDL) يفصل بين الكوريتين.

### الاتفاقيات والمعاهدات
- **اتفاقية الهدنة الكورية (27 يوليو 1953):** أوقفت القتال النشط وأنشأت المنطقة العازلة دون توقيع معاهدة سلام نهائية حتى اليوم.

### الوضع الحالي والتضاريس
تحوّلت أجزاء واسعة من المنطقة، نتيجة قلة النشاط البشري لأكثر من سبعة عقود، إلى محمية بيئية طبيعية غير مقصودة، مع بقاء الإجراءات الأمنية المشددة عند جانبيها.`,
  },
  {
    id: 'rec_ex_compare_straits',
    ownerId: 'local',
    title: 'مقارنة خرائطية: قناة السويس مقابل قناة بنما',
    section: 'geo',
    pageRoute: '/geo/comparisons',
    skillId: 'geo_carto_compare',
    summary: 'جدول مقارنة هندسي وجغرافي بين ممرين مائيين اصطناعيين غيّرا خطوط التجارة البحرية.',
    tags: ['قنوات', 'مقارنة', 'مثال'],
    isExample: true,
    createdAt: '2026-12-15T11:20:00.000Z',
    updatedAt: '2026-12-15T11:20:00.000Z',
    content: `### جدول المقارنة المباشر
| المعيار | قناة السويس | قناة بنما |
| :--- | :--- | :--- |
| **سنة الافتتاح** | 1869 | 1914 |
| **الطول التقريبي** | ~193 كم | ~82 كم |
| **آلية التشغيل** | مستوى البحر مباشرة (بدون أهوسة) | نظام أهوسة لرفع السفن نحو بحيرة غاتون (~26 م فوق سطح البحر) |
| **الاتجاه الجغرافي** | شمال – جنوب | شمال غرب – جنوب شرق (المحيط الأطلسي أعلى غربياً مما يتوقع كثيرون) |

### الفروقات الجوهرية
الميزة الحاسمة في قناة السويس هي غياب الأهوسة مما يسهل التوسيع وتمرير السفن العملاقة، بينما تواجه قناة بنما تحدياً هيدرولوجياً مرتبطاً بكمية الأمطار التي تغذي بحيرة غاتون.`,
  },
];

export const SEED_INBOX: InboxNote[] = [
  {
    id: 'inb_ex_1',
    ownerId: 'local',
    text: 'فكرة حلقة: لماذا تبدو غرينلاند بحجم أفريقيا في خريطة ميركاتور؟ مقارنة بصرية مع المساحة الفعلية.',
    category: 'geo',
    targetRoute: '/geo/comparisons',
    status: 'new',
    createdAt: '2026-12-20T07:20:00.000Z',
    updatedAt: '2026-12-20T07:20:00.000Z',
  },
  {
    id: 'inb_ex_2',
    ownerId: 'local',
    text: 'مراجعة نطق المصطلحات الجغرافية: estuary, archipelago, strait, plateau ضمن تدريب الظل.',
    category: 'english',
    targetRoute: '/en/shadowing',
    status: 'new',
    createdAt: '2026-12-19T21:05:00.000Z',
    updatedAt: '2026-12-19T21:05:00.000Z',
  },
  {
    id: 'inb_ex_3',
    ownerId: 'local',
    text: 'فحص تاريخ اتفاقية تقسيم المياه في حوض النيل قبل كتابة سكريبت الحلقة القادمة.',
    category: 'scripts',
    targetRoute: '/scripts/sources',
    status: 'new',
    createdAt: '2026-12-19T12:15:00.000Z',
    updatedAt: '2026-12-19T12:15:00.000Z',
  },
];

export const INITIAL_USAGE: UsageMetrics = {
  totalCalls: 0,
  cachedCalls: 0,
  thinkingCalls: 0,
  rateLimitedCount: 0,
  estimatedSavedTokens: 0,
  lastCallAt: null,
};
