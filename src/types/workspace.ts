export type WorkspaceSection = 'hub' | 'english' | 'scripts' | 'geo' | 'skills';

export type InboxStatus = 'new' | 'routed' | 'archived';

export interface SavedRecord {
  id: string;
  ownerId: string;
  title: string;
  section: WorkspaceSection;
  pageRoute: string;
  skillId: string;
  content: string;
  summary: string;
  tags: string[];
  isExample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SkillDefinition {
  id: string;
  ownerId: string;
  name: string;
  category: WorkspaceSection;
  description: string;
  systemPrompt: string;
  forbiddenRules: string;
  outputFormat: string;
  defaultRoutes: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InboxNote {
  id: string;
  ownerId: string;
  text: string;
  category: WorkspaceSection;
  targetRoute: string;
  status: InboxStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UsageMetrics {
  totalCalls: number;
  cachedCalls: number;
  thinkingCalls: number;
  rateLimitedCount: number;
  estimatedSavedTokens: number;
  lastCallAt: string | null;
}

export interface CachedGeneration {
  key: string;
  content: string;
  thoughtSummary?: string;
  model: string;
  thinkingMode: boolean;
  createdAt: string;
}

export interface WorkspaceBackup {
  version: 1;
  exportedAt: string;
  records: SavedRecord[];
  skills: SkillDefinition[];
  inbox: InboxNote[];
  usage: UsageMetrics;
}

export interface RouteMeta {
  path: string;
  title: string;
  shortLabel: string;
  section: WorkspaceSection;
  sectionLabel: string;
  description: string;
  defaultSkillId: string;
}
