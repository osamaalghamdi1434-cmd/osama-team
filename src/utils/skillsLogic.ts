import type { SkillDefinition } from '../types/workspace';
import { LIMITS, SKILL_ID_PATTERN } from './validation';

export function isValidSkillIdFormat(id: string): boolean {
  return id.length >= 1 && id.length <= LIMITS.SKILL_ID_MAX && SKILL_ID_PATTERN.test(id);
}

export function buildEffectivePromptInstruction(skill: Pick<
  SkillDefinition,
  'systemPrompt' | 'forbiddenRules' | 'outputFormat'
>): string {
  const parts: string[] = [skill.systemPrompt.trim()];
  if (skill.forbiddenRules.trim()) {
    parts.push(`قواعد الحظر:\n${skill.forbiddenRules.trim()}`);
  }
  if (skill.outputFormat.trim()) {
    parts.push(`صيغة الإخراج:\n${skill.outputFormat.trim()}`);
  }
  return parts.join('\n\n');
}

export function resolveDefaultSkillForRoute(
  skills: SkillDefinition[],
  route: string,
  fallbackSkillId: string
): SkillDefinition | undefined {
  const byRoute = skills.find((s) => s.defaultRoutes.includes(route));
  if (byRoute) return byRoute;
  const byFallback = skills.find((s) => s.id === fallbackSkillId);
  if (byFallback) return byFallback;
  return skills[0];
}

export function validateSkillInput(input: {
  id: string;
  name: string;
  systemPrompt: string;
}): { valid: boolean; error?: string } {
  if (!isValidSkillIdFormat(input.id.trim())) {
    return {
      valid: false,
      error: 'معرّف المهارة (skill_id) يجب أن يحتوي فقط على أحرف إنجليزية، أرقام، شرطة (-) أو شرطة سفلية (_) بحد أقصى 100 حرف.',
    };
  }
  if (input.name.trim().length < 2) {
    return {
      valid: false,
      error: 'يرجى إدخال اسم واضح للمهارة (حرفين على الأقل).',
    };
  }
  if (input.systemPrompt.trim().length < 10) {
    return {
      valid: false,
      error: 'يرجى كتابة System Prompt واضح لا يقل عن 10 أحرف.',
    };
  }
  return { valid: true };
}
