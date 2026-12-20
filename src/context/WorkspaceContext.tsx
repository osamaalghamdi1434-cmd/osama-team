import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import { INITIAL_USAGE, SEED_INBOX, SEED_RECORDS, SEED_SKILLS } from '../data/seedData';
import type {
  CachedGeneration,
  InboxNote,
  InboxStatus,
  SavedRecord,
  SkillDefinition,
  UsageMetrics,
  WorkspaceBackup,
  WorkspaceSection,
} from '../types/workspace';
import { clampText, LIMITS, sanitizeId, sanitizeTags } from '../utils/validation';
import { computeClientCacheKey } from '../utils/storageLogic';

const STORAGE_KEYS = {
  RECORDS: 'osama_hub_records_v1',
  SKILLS: 'osama_hub_skills_v1',
  INBOX: 'osama_hub_inbox_v1',
  USAGE: 'osama_hub_usage_v1',
  CACHE: 'osama_hub_gen_cache_v1',
  THEME: 'osama_hub_theme_v1',
} as const;

const MAX_CLIENT_CACHE = 40;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors on localStorage gracefully
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeUid(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}_${Date.now().toString(36)}_${rand}`, LIMITS.ID_MAX);
}

export interface GenerateOptions {
  pageRoute: string;
  section: WorkspaceSection;
  skill: SkillDefinition;
  prompt: string;
  thinkingMode?: boolean;
  bypassCache?: boolean;
  maxOutputTokens?: number;
}

export interface GenerateResult {
  content: string;
  thoughtSummary?: string;
  model: string;
  thinkingMode: boolean;
  cached: boolean;
  cacheSource?: 'local' | 'server';
  generatedAt: string;
}

interface WorkspaceContextValue {
  user: User | null;
  authReady: boolean;
  syncing: boolean;
  authError: string | null;
  serverHealth: { model: string; hasApiKey: boolean; rateLimitPerMin: number } | null;
  darkMode: boolean;
  toggleDarkMode: () => void;
  records: SavedRecord[];
  skills: SkillDefinition[];
  inbox: InboxNote[];
  usage: UsageMetrics;
  toast: { message: string; type: 'info' | 'success' | 'error' } | null;
  showToast: (message: string, type?: 'info' | 'success' | 'error') => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  syncLocalToCloud: () => Promise<void>;
  saveRecord: (input: Omit<SavedRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<SavedRecord>;
  deleteRecord: (id: string) => Promise<void>;
  upsertSkill: (input: Omit<SkillDefinition, 'ownerId' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }) => Promise<SkillDefinition>;
  deleteSkill: (id: string) => Promise<void>;
  addInboxNote: (input: { text: string; category: WorkspaceSection; targetRoute: string }) => Promise<InboxNote>;
  updateInboxStatus: (id: string, status: InboxStatus, targetRoute?: string, category?: WorkspaceSection) => Promise<void>;
  deleteInboxNote: (id: string) => Promise<void>;
  generateWithGemini: (opts: GenerateOptions) => Promise<GenerateResult>;
  exportBackupData: () => WorkspaceBackup;
  importBackupData: (backup: WorkspaceBackup) => Promise<void>;
  clearExampleData: () => Promise<void>;
  resetAllLocalData: () => void;
  clearClientCache: () => void;
  cacheCount: number;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [serverHealth, setServerHealth] = useState<{
    model: string;
    hasApiKey: boolean;
    rateLimitPerMin: number;
  } | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => readStorage(STORAGE_KEYS.THEME, false));
  const [records, setRecords] = useState<SavedRecord[]>(() =>
    readStorage(STORAGE_KEYS.RECORDS, SEED_RECORDS)
  );
  const [skills, setSkills] = useState<SkillDefinition[]>(() =>
    readStorage(STORAGE_KEYS.SKILLS, SEED_SKILLS)
  );
  const [inbox, setInbox] = useState<InboxNote[]>(() =>
    readStorage(STORAGE_KEYS.INBOX, SEED_INBOX)
  );
  const [usage, setUsage] = useState<UsageMetrics>(() =>
    readStorage(STORAGE_KEYS.USAGE, INITIAL_USAGE)
  );
  const [clientCache, setClientCache] = useState<Record<string, CachedGeneration>>(() =>
    readStorage(STORAGE_KEYS.CACHE, {})
  );
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    writeStorage(STORAGE_KEYS.THEME, darkMode);
  }, [darkMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.RECORDS, records);
  }, [records]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SKILLS, skills);
  }, [skills]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.INBOX, inbox);
  }, [inbox]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USAGE, usage);
  }, [usage]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CACHE, clientCache);
  }, [clientCache]);

  // Boot check: Firebase connection + server health endpoint
  useEffect(() => {
    void testConnection();
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.model === 'string') {
          setServerHealth({
            model: data.model,
            hasApiKey: Boolean(data.hasApiKey),
            rateLimitPerMin: Number(data.rateLimitPerMin || 12),
          });
        }
      })
      .catch(() => {
        // Non-blocking health check
      });

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live Firestore sync strictly gated on authReady && user?.uid
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const ensureProfile = async () => {
      const profileRef = doc(db, 'users', uid);
      try {
        await setDoc(
          profileRef,
          {
            uid,
            displayName: clampText(user?.displayName || 'أسامة', LIMITS.DISPLAY_NAME_MAX) || 'أسامة',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {
        // If profile already exists, avoid overwriting createdAt with a merge failure; do silent check
      }
    };
    void ensureProfile();

    const recordsPath = `users/${uid}/records`;
    const recordsQ = query(
      collection(db, recordsPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubRecords = onSnapshot(
      recordsQ,
      (snap) => {
        if (!snap.empty) {
          const cloudRecords: SavedRecord[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerId: String(data.ownerId || uid),
              title: String(data.title || ''),
              section: data.section,
              pageRoute: String(data.pageRoute || '/'),
              skillId: String(data.skillId || 'hub_daily_brief'),
              content: String(data.content || ''),
              summary: String(data.summary || ''),
              tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
              isExample: Boolean(data.isExample),
              createdAt: toIsoString(data.createdAt),
              updatedAt: toIsoString(data.updatedAt),
            };
          });
          cloudRecords.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setRecords(cloudRecords);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, recordsPath);
      }
    );

    const skillsPath = `users/${uid}/skills`;
    const skillsQ = query(
      collection(db, skillsPath),
      where('ownerId', '==', uid),
      limit(60)
    );
    const unsubSkills = onSnapshot(
      skillsQ,
      (snap) => {
        if (!snap.empty) {
          const cloudSkills: SkillDefinition[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerId: String(data.ownerId || uid),
              name: String(data.name || ''),
              category: data.category,
              description: String(data.description || ''),
              systemPrompt: String(data.systemPrompt || ''),
              forbiddenRules: String(data.forbiddenRules || ''),
              outputFormat: String(data.outputFormat || ''),
              defaultRoutes: Array.isArray(data.defaultRoutes) ? data.defaultRoutes.map(String) : [],
              isDefault: Boolean(data.isDefault),
              createdAt: toIsoString(data.createdAt),
              updatedAt: toIsoString(data.updatedAt),
            };
          });
          setSkills(cloudSkills);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, skillsPath);
      }
    );

    const inboxPath = `users/${uid}/inbox`;
    const inboxQ = query(
      collection(db, inboxPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubInbox = onSnapshot(
      inboxQ,
      (snap) => {
        if (!snap.empty) {
          const cloudInbox: InboxNote[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerId: String(data.ownerId || uid),
              text: String(data.text || ''),
              category: data.category,
              targetRoute: String(data.targetRoute || '/inbox'),
              status: data.status,
              createdAt: toIsoString(data.createdAt),
              updatedAt: toIsoString(data.updatedAt),
            };
          });
          cloudInbox.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setInbox(cloudInbox);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, inboxPath);
      }
    );

    return () => {
      unsubRecords();
      unsubSkills();
      unsubInbox();
    };
  }, [authReady, uid, user?.displayName]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('تم تسجيل الدخول بحساب Google بنجاح. يمكنك الآن مزامنة بياناتك مع السحابة.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تسجيل الدخول';
      setAuthError(msg);
      showToast('تعذر إتمام تسجيل الدخول بحساب Google.', 'error');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('تم تسجيل الخروج. بياناتك لا تزال محفوظة محلياً.', 'info');
  }, [showToast]);

  const syncLocalToCloud = useCallback(async () => {
    if (!uid) {
      showToast('سجّل الدخول بحساب Google أولاً لتفعيل المزامنة السحابية.', 'error');
      return;
    }
    setSyncing(true);
    try {
      const batch = writeBatch(db);
      const profileRef = doc(db, 'users', uid);
      const existingProfileSnap = await getDocs(
        query(collection(db, `users/${uid}/records`), where('ownerId', '==', uid), limit(1))
      );
      if (existingProfileSnap.empty) {
        batch.set(profileRef, {
          uid,
          displayName: clampText(user?.displayName || 'أسامة', LIMITS.DISPLAY_NAME_MAX) || 'أسامة',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const maxSkills = skills.slice(0, 40);
      for (const s of maxSkills) {
        const cleanId = sanitizeId(s.id, LIMITS.SKILL_ID_MAX);
        if (!cleanId) continue;
        batch.set(doc(db, `users/${uid}/skills`, cleanId), {
          id: cleanId,
          ownerId: uid,
          name: clampText(s.name, LIMITS.SKILL_NAME_MAX),
          category: s.category,
          description: clampText(s.description, LIMITS.SKILL_DESC_MAX),
          systemPrompt: clampText(s.systemPrompt, LIMITS.SKILL_PROMPT_MAX),
          forbiddenRules: clampText(s.forbiddenRules, LIMITS.SKILL_FORBIDDEN_MAX),
          outputFormat: clampText(s.outputFormat, LIMITS.SKILL_FORMAT_MAX),
          defaultRoutes: s.defaultRoutes.slice(0, LIMITS.DEFAULT_ROUTES_MAX_COUNT),
          isDefault: Boolean(s.isDefault),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const maxRecords = records.slice(0, 50);
      for (const r of maxRecords) {
        const cleanId = sanitizeId(r.id, LIMITS.ID_MAX);
        if (!cleanId) continue;
        batch.set(doc(db, `users/${uid}/records`, cleanId), {
          id: cleanId,
          ownerId: uid,
          title: clampText(r.title, LIMITS.RECORD_TITLE_MAX),
          section: r.section,
          pageRoute: clampText(r.pageRoute, LIMITS.PAGE_ROUTE_MAX),
          skillId: sanitizeId(r.skillId, LIMITS.SKILL_ID_MAX) || 'hub_daily_brief',
          content: clampText(r.content, LIMITS.RECORD_CONTENT_MAX),
          summary: clampText(r.summary, LIMITS.RECORD_SUMMARY_MAX),
          tags: sanitizeTags(r.tags),
          isExample: Boolean(r.isExample),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const maxInbox = inbox.slice(0, 50);
      for (const n of maxInbox) {
        const cleanId = sanitizeId(n.id, LIMITS.ID_MAX);
        if (!cleanId) continue;
        batch.set(doc(db, `users/${uid}/inbox`, cleanId), {
          id: cleanId,
          ownerId: uid,
          text: clampText(n.text, LIMITS.INBOX_TEXT_MAX),
          category: n.category,
          targetRoute: clampText(n.targetRoute, LIMITS.PAGE_ROUTE_MAX),
          status: n.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      showToast('تمت مزامنة السجلات والمهارات والأفكار مع Firestore بنجاح.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    } finally {
      setSyncing(false);
    }
  }, [inbox, records, showToast, skills, uid, user?.displayName]);

  const saveRecord = useCallback(
    async (input: Omit<SavedRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      const id = input.id ? sanitizeId(input.id, LIMITS.ID_MAX) : makeUid('rec');
      const ownerId = uid || 'local';
      const newRecord: SavedRecord = {
        id,
        ownerId,
        title: clampText(input.title, LIMITS.RECORD_TITLE_MAX) || 'مرجع بدون عنوان',
        section: input.section,
        pageRoute: clampText(input.pageRoute, LIMITS.PAGE_ROUTE_MAX) || '/',
        skillId: sanitizeId(input.skillId, LIMITS.SKILL_ID_MAX) || 'hub_daily_brief',
        content: clampText(input.content, LIMITS.RECORD_CONTENT_MAX),
        summary: clampText(input.summary || input.content.replace(/[#*`]/g, '').slice(0, 180), LIMITS.RECORD_SUMMARY_MAX),
        tags: sanitizeTags(input.tags),
        isExample: Boolean(input.isExample),
        createdAt: now,
        updatedAt: now,
      };
      setRecords((prev) => [newRecord, ...prev.filter((r) => r.id !== id)]);

      if (uid) {
        const path = `users/${uid}/records/${id}`;
        try {
          await setDoc(doc(db, `users/${uid}/records`, id), {
            id: newRecord.id,
            ownerId: uid,
            title: newRecord.title,
            section: newRecord.section,
            pageRoute: newRecord.pageRoute,
            skillId: newRecord.skillId,
            content: newRecord.content,
            summary: newRecord.summary,
            tags: newRecord.tags,
            isExample: newRecord.isExample,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
      showToast('تم حفظ المرجع في الأرشيف.', 'success');
      return newRecord;
    },
    [showToast, uid]
  );

  const deleteRecord = useCallback(
    async (id: string) => {
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (uid) {
        const path = `users/${uid}/records/${id}`;
        try {
          await deleteDoc(doc(db, `users/${uid}/records`, id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
      showToast('تم حذف المرجع.', 'info');
    },
    [showToast, uid]
  );

  const upsertSkill = useCallback(
    async (input: Omit<SkillDefinition, 'ownerId' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }) => {
      const now = new Date().toISOString();
      const id = sanitizeId(input.id, LIMITS.SKILL_ID_MAX);
      const existing = skills.find((s) => s.id === id);
      const skill: SkillDefinition = {
        id,
        ownerId: uid || 'local',
        name: clampText(input.name, LIMITS.SKILL_NAME_MAX),
        category: input.category,
        description: clampText(input.description, LIMITS.SKILL_DESC_MAX),
        systemPrompt: clampText(input.systemPrompt, LIMITS.SKILL_PROMPT_MAX),
        forbiddenRules: clampText(input.forbiddenRules, LIMITS.SKILL_FORBIDDEN_MAX),
        outputFormat: clampText(input.outputFormat, LIMITS.SKILL_FORMAT_MAX),
        defaultRoutes: input.defaultRoutes.slice(0, LIMITS.DEFAULT_ROUTES_MAX_COUNT),
        isDefault: Boolean(input.isDefault),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      setSkills((prev) => {
        // Ensure a route is mapped to this skill exclusively if assigned
        const mappedSet = new Set(skill.defaultRoutes);
        const cleaned = prev
          .filter((s) => s.id !== id)
          .map((s) => ({
            ...s,
            defaultRoutes: s.defaultRoutes.filter((r) => !mappedSet.has(r)),
          }));
        return [skill, ...cleaned];
      });

      if (uid) {
        const path = `users/${uid}/skills/${id}`;
        try {
          await setDoc(doc(db, `users/${uid}/skills`, id), {
            id: skill.id,
            ownerId: uid,
            name: skill.name,
            category: skill.category,
            description: skill.description,
            systemPrompt: skill.systemPrompt,
            forbiddenRules: skill.forbiddenRules,
            outputFormat: skill.outputFormat,
            defaultRoutes: skill.defaultRoutes,
            isDefault: skill.isDefault,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
      showToast(`تم حفظ المهارة «${skill.id}» وانعكاسها على الصفحات المرتبطة.`, 'success');
      return skill;
    },
    [showToast, skills, uid]
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      setSkills((prev) => prev.filter((s) => s.id !== id));
      if (uid) {
        const path = `users/${uid}/skills/${id}`;
        try {
          await deleteDoc(doc(db, `users/${uid}/skills`, id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
      showToast(`تم حذف المهارة «${id}».`, 'info');
    },
    [showToast, uid]
  );

  const addInboxNote = useCallback(
    async (input: { text: string; category: WorkspaceSection; targetRoute: string }) => {
      const now = new Date().toISOString();
      const id = makeUid('inb');
      const note: InboxNote = {
        id,
        ownerId: uid || 'local',
        text: clampText(input.text, LIMITS.INBOX_TEXT_MAX),
        category: input.category,
        targetRoute: clampText(input.targetRoute, LIMITS.PAGE_ROUTE_MAX),
        status: 'new',
        createdAt: now,
        updatedAt: now,
      };
      setInbox((prev) => [note, ...prev]);

      if (uid) {
        const path = `users/${uid}/inbox/${id}`;
        try {
          await setDoc(doc(db, `users/${uid}/inbox`, id), {
            id: note.id,
            ownerId: uid,
            text: note.text,
            category: note.category,
            targetRoute: note.targetRoute,
            status: note.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
      showToast('تم التقاط الفكرة وإضافتها للصندوق الوارد.', 'success');
      return note;
    },
    [showToast, uid]
  );

  const updateInboxStatus = useCallback(
    async (id: string, status: InboxStatus, targetRoute?: string, category?: WorkspaceSection) => {
      const now = new Date().toISOString();
      setInbox((prev) =>
        prev.map((n) =>
          n.id === id
            ? {
                ...n,
                status,
                targetRoute: targetRoute ?? n.targetRoute,
                category: category ?? n.category,
                updatedAt: now,
              }
            : n
        )
      );
      if (uid) {
        const existing = inbox.find((n) => n.id === id);
        if (existing && existing.status !== 'archived') {
          const path = `users/${uid}/inbox/${id}`;
          try {
            await setDoc(doc(db, `users/${uid}/inbox`, id), {
              id: existing.id,
              ownerId: uid,
              text: existing.text,
              category: category ?? existing.category,
              targetRoute: targetRoute ?? existing.targetRoute,
              status,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }
      }
    },
    [inbox, uid]
  );

  const deleteInboxNote = useCallback(
    async (id: string) => {
      setInbox((prev) => prev.filter((n) => n.id !== id));
      if (uid) {
        const path = `users/${uid}/inbox/${id}`;
        try {
          await deleteDoc(doc(db, `users/${uid}/inbox`, id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
      showToast('تم حذف الملاحظة.', 'info');
    },
    [showToast, uid]
  );

  const generateWithGemini = useCallback(
    async (opts: GenerateOptions): Promise<GenerateResult> => {
      const cacheKey = computeClientCacheKey({
        route: opts.pageRoute,
        skillId: opts.skill.id,
        prompt: opts.prompt,
        systemPrompt: opts.skill.systemPrompt,
        forbiddenRules: opts.skill.forbiddenRules,
        outputFormat: opts.skill.outputFormat,
        thinkingMode: Boolean(opts.thinkingMode),
      });

      if (!opts.bypassCache && clientCache[cacheKey]) {
        const hit = clientCache[cacheKey];
        setUsage((prev) => ({
          ...prev,
          totalCalls: prev.totalCalls + 1,
          cachedCalls: prev.cachedCalls + 1,
          estimatedSavedTokens: prev.estimatedSavedTokens + 750,
          lastCallAt: new Date().toISOString(),
        }));
        return {
          content: hit.content,
          thoughtSummary: hit.thoughtSummary,
          model: hit.model,
          thinkingMode: hit.thinkingMode,
          cached: true,
          cacheSource: 'local',
          generatedAt: hit.createdAt,
        };
      }

      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageRoute: opts.pageRoute,
          section: opts.section,
          skillId: opts.skill.id,
          prompt: opts.prompt,
          systemPrompt: opts.skill.systemPrompt,
          forbiddenRules: opts.skill.forbiddenRules,
          outputFormat: opts.skill.outputFormat,
          thinkingMode: Boolean(opts.thinkingMode),
          bypassCache: Boolean(opts.bypassCache),
          maxOutputTokens: opts.maxOutputTokens,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429) {
          setUsage((prev) => ({ ...prev, rateLimitedCount: prev.rateLimitedCount + 1 }));
        }
        throw new Error(data?.error || 'تعذر الاتصال بخادم التوليد.');
      }

      const result: GenerateResult = {
        content: String(data.content || ''),
        thoughtSummary: typeof data.thoughtSummary === 'string' ? data.thoughtSummary : undefined,
        model: String(data.model || 'gemini-helium'),
        thinkingMode: Boolean(data.thinkingMode),
        cached: Boolean(data.cached),
        cacheSource: data.cached ? 'server' : undefined,
        generatedAt: String(data.generatedAt || new Date().toISOString()),
      };

      setClientCache((prev) => {
        const next: Record<string, CachedGeneration> = {
          ...prev,
          [cacheKey]: {
            key: cacheKey,
            content: result.content,
            thoughtSummary: result.thoughtSummary,
            model: result.model,
            thinkingMode: result.thinkingMode,
            createdAt: result.generatedAt,
          },
        };
        const keys = Object.keys(next);
        if (keys.length > MAX_CLIENT_CACHE) {
          const toDrop = keys.sort((a, b) => next[a].createdAt.localeCompare(next[b].createdAt));
          for (let i = 0; i < keys.length - MAX_CLIENT_CACHE; i++) {
            delete next[toDrop[i]];
          }
        }
        return next;
      });

      setUsage((prev) => ({
        ...prev,
        totalCalls: prev.totalCalls + 1,
        cachedCalls: prev.cachedCalls + (result.cached ? 1 : 0),
        thinkingCalls: prev.thinkingCalls + (result.thinkingMode && !result.cached ? 1 : 0),
        estimatedSavedTokens: prev.estimatedSavedTokens + (result.cached ? 750 : 0),
        lastCallAt: new Date().toISOString(),
      }));

      return result;
    },
    [clientCache]
  );

  const exportBackupData = useCallback((): WorkspaceBackup => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      records,
      skills,
      inbox,
      usage,
    };
  }, [inbox, records, skills, usage]);

  const importBackupData = useCallback(
    async (backup: WorkspaceBackup) => {
      setRecords(backup.records);
      setSkills(backup.skills.length > 0 ? backup.skills : SEED_SKILLS);
      setInbox(backup.inbox);
      setUsage(backup.usage);
      showToast(
        `تم استيراد ${backup.records.length} مرجع، ${backup.skills.length} مهارة، و${backup.inbox.length} ملاحظة.`,
        'success'
      );
    },
    [showToast]
  );

  const clearExampleData = useCallback(async () => {
    setRecords((prev) => prev.filter((r) => !r.isExample));
    showToast('تم مسح البطاقات التجريبية (الأمثلة) مع إبقاء سجلاتك الخاصة.', 'info');
  }, [showToast]);

  const resetAllLocalData = useCallback(() => {
    setRecords(SEED_RECORDS);
    setSkills(SEED_SKILLS);
    setInbox(SEED_INBOX);
    setUsage(INITIAL_USAGE);
    setClientCache({});
    showToast('تمت استعادة البيانات الأولية الافتراضية محلياً.', 'info');
  }, [showToast]);

  const clearClientCache = useCallback(() => {
    setClientCache({});
    showToast('تم تفريغ ذاكرة التخزين المؤقت المحلية.', 'info');
  }, [showToast]);

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      user,
      authReady,
      syncing,
      authError,
      serverHealth,
      darkMode,
      toggleDarkMode,
      records,
      skills,
      inbox,
      usage,
      toast,
      showToast,
      signInWithGoogle,
      signOutUser,
      syncLocalToCloud,
      saveRecord,
      deleteRecord,
      upsertSkill,
      deleteSkill,
      addInboxNote,
      updateInboxStatus,
      deleteInboxNote,
      generateWithGemini,
      exportBackupData,
      importBackupData,
      clearExampleData,
      resetAllLocalData,
      clearClientCache,
      cacheCount: Object.keys(clientCache).length,
    }),
    [
      user,
      authReady,
      syncing,
      authError,
      serverHealth,
      darkMode,
      toggleDarkMode,
      records,
      skills,
      inbox,
      usage,
      toast,
      showToast,
      signInWithGoogle,
      signOutUser,
      syncLocalToCloud,
      saveRecord,
      deleteRecord,
      upsertSkill,
      deleteSkill,
      addInboxNote,
      updateInboxStatus,
      deleteInboxNote,
      generateWithGemini,
      exportBackupData,
      importBackupData,
      clearExampleData,
      resetAllLocalData,
      clearClientCache,
      clientCache,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
