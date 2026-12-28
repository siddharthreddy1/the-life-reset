import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearStorage,
  createDefaultCheckpointsForDate,
  createEmptyDailyLog,
  createId,
  createInitialAppData,
  loadFromStorage,
  mergeAppData,
  saveToStorage,
} from '../lib/storage';
import { toLocalDateString } from '../lib/dates';
import { compileBlueprintFromReflections } from '../lib/progress';
import { awardXPForQuestCompletion, awardXPForWeeklyReview } from '../lib/xp';
import type {
  AppData,
  CheckpointItem,
  CheckpointStatus,
  DailyReflectionLog,
  LifeBlueprint,
  ProjectItem,
  QuestItem,
  SaveStatus,
  ThemeMode,
  UserProfile,
  WeeklyReview,
} from '../types/app';

export interface ToastMessage {
  id: string;
  tone: 'neutral' | 'success' | 'warning' | 'error';
  text: string;
}

interface AppContextValue {
  data: AppData;
  saveStatus: SaveStatus;
  storageLoadError: string | null;
  corruptedRaw: string | null;
  resolvedTheme: 'dark' | 'light';
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  retrySave: () => void;
  dismissStorageError: () => void;
  clearCorruptedAndStartFresh: () => void;

  // Onboarding & Profile
  completeOnboarding: (patch: Partial<UserProfile>) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  setTheme: (theme: ThemeMode) => void;

  // Reflections (Morning, Evening, Quiet prompts)
  setReflectionAnswer: (promptId: string, answer: string) => void;
  toggleReflectionSkipped: (promptId: string) => void;

  // Checkpoints (Phase B)
  ensureCheckpointsForDate: (date: string) => void;
  updateCheckpoint: (
    id: string,
    patch: Partial<Pick<CheckpointItem, 'time' | 'prompt' | 'answer' | 'status'>>
  ) => void;
  setCheckpointStatus: (id: string, status: CheckpointStatus) => void;
  addCustomCheckpoint: (date: string, time: string, prompt: string) => void;
  deleteCheckpoint: (id: string) => void;

  // Blueprint
  updateBlueprint: (patch: Partial<LifeBlueprint>) => void;
  compileBlueprint: (mode: 'fill-blanks' | 'overwrite-matching') => number;

  // Quests
  addQuest: (quest: Omit<QuestItem, 'id' | 'completed' | 'completedAt' | 'createdAt'>) => QuestItem;
  updateQuest: (id: string, patch: Partial<Omit<QuestItem, 'id' | 'createdAt'>>) => void;
  toggleQuestCompleted: (id: string) => void;
  deleteQuest: (id: string) => void;

  // Daily Reflection Logs
  updateDailyLog: (
    date: string,
    section: 'morning' | 'evening',
    field: string,
    value: string
  ) => void;

  // Projects (Boss fights)
  addProject: (
    project: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => ProjectItem;
  updateProject: (id: string, patch: Partial<Omit<ProjectItem, 'id' | 'createdAt'>>) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string) => void;

  // Weekly Reviews
  saveWeeklyReviewAnswer: (weekStart: string, promptId: string, value: string) => void;
  completeWeeklyReview: (weekStart: string) => void;
  reopenWeeklyReview: (weekStart: string) => void;

  // Data Management
  replaceAllData: (nextData: AppData) => void;
  mergeBackupData: (incoming: AppData) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialLoad = useMemo(() => loadFromStorage(), []);
  const [data, setData] = useState<AppData>(initialLoad.data);
  const [storageLoadError, setStorageLoadError] = useState<string | null>(initialLoad.error);
  const [corruptedRaw, setCorruptedRaw] = useState<string | null>(initialLoad.corruptedRaw);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    initialLoad.error
      ? { state: 'error', message: 'Previous data could not be loaded. Download a recovery copy before overwriting.' }
      : { state: 'idle' }
  );
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>(() =>
    resolveTheme(initialLoad.data.profile.theme)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isFirstRender = useRef(true);
  const dataRef = useRef(data);
  dataRef.current = data;
  const saveTimerRef = useRef<number | null>(null);
  // Protect corrupted data from being silently overwritten on load before user acts.
  const blockAutosaveRef = useRef(Boolean(initialLoad.corruptedRaw));

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'neutral') => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const performSave = useCallback((snapshot: AppData) => {
    if (blockAutosaveRef.current) return;
    const res = saveToStorage(snapshot);
    if (res.ok) {
      setSaveStatus({ state: 'saved', timestamp: new Date().toISOString() });
    } else {
      setSaveStatus({ state: 'error', message: res.error });
    }
  }, []);

  // Debounced autosave
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (blockAutosaveRef.current) return;

    setSaveStatus({ state: 'saving' });
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      performSave(data);
      saveTimerRef.current = null;
    }, 320);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [data, performSave]);

  // Flush pending save before page unload
  useEffect(() => {
    const handleUnload = () => {
      if (saveTimerRef.current !== null && !blockAutosaveRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveToStorage(dataRef.current);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  // Theme application & system preference listener
  useEffect(() => {
    const apply = () => {
      const next = resolveTheme(data.profile.theme);
      setResolvedTheme(next);
      document.documentElement.dataset.theme = next;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', next === 'light' ? '#f6f2ea' : '#101211');
      }
    };
    apply();

    if (data.profile.theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [data.profile.theme]);

  const mutate = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  const retrySave = useCallback(() => {
    blockAutosaveRef.current = false;
    performSave(dataRef.current);
  }, [performSave]);

  const dismissStorageError = useCallback(() => {
    setStorageLoadError(null);
  }, []);

  const clearCorruptedAndStartFresh = useCallback(() => {
    blockAutosaveRef.current = false;
    setCorruptedRaw(null);
    setStorageLoadError(null);
    const fresh = createInitialAppData(toLocalDateString());
    setData(fresh);
    saveToStorage(fresh);
    setSaveStatus({ state: 'saved', timestamp: new Date().toISOString() });
    notify('Started fresh on this device.', 'neutral');
  }, [notify]);

  const completeOnboarding = useCallback(
    (patch: Partial<UserProfile>) => {
      mutate((prev) => ({
        ...prev,
        onboardingCompleted: true,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [mutate]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      mutate((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [mutate]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      mutate((prev) => ({
        ...prev,
        profile: { ...prev.profile, theme },
      }));
    },
    [mutate]
  );

  const setReflectionAnswer = useCallback(
    (promptId: string, answer: string) => {
      mutate((prev) => ({
        ...prev,
        reflections: {
          ...prev.reflections,
          [promptId]: {
            answer,
            updatedAt: new Date().toISOString(),
            skipped: answer.trim().length > 0 ? false : prev.reflections[promptId]?.skipped,
          },
        },
      }));
    },
    [mutate]
  );

  const toggleReflectionSkipped = useCallback(
    (promptId: string) => {
      mutate((prev) => {
        const current = prev.reflections[promptId];
        const nextSkipped = !current?.skipped;
        return {
          ...prev,
          reflections: {
            ...prev.reflections,
            [promptId]: {
              answer: current?.answer ?? '',
              updatedAt: new Date().toISOString(),
              skipped: nextSkipped,
            },
          },
        };
      });
    },
    [mutate]
  );

  const ensureCheckpointsForDate = useCallback(
    (date: string) => {
      setData((prev) => {
        if (prev.checkpoints.some((c) => c.date === date)) {
          return prev;
        }
        return {
          ...prev,
          checkpoints: [...prev.checkpoints, ...createDefaultCheckpointsForDate(date)],
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const updateCheckpoint = useCallback(
    (
      id: string,
      patch: Partial<Pick<CheckpointItem, 'time' | 'prompt' | 'answer' | 'status'>>
    ) => {
      mutate((prev) => ({
        ...prev,
        checkpoints: prev.checkpoints.map((cp) => {
          if (cp.id !== id) return cp;
          const nextAnswer = patch.answer !== undefined ? patch.answer : cp.answer;
          let nextStatus = patch.status !== undefined ? patch.status : cp.status;
          if (patch.answer !== undefined && patch.status === undefined) {
            if (nextAnswer.trim().length > 0 && cp.status === 'skipped') {
              nextStatus = 'pending';
            }
          }
          return {
            ...cp,
            ...patch,
            answer: nextAnswer,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [mutate]
  );

  const setCheckpointStatus = useCallback(
    (id: string, status: CheckpointStatus) => {
      mutate((prev) => ({
        ...prev,
        checkpoints: prev.checkpoints.map((cp) =>
          cp.id === id ? { ...cp, status, updatedAt: new Date().toISOString() } : cp
        ),
      }));
    },
    [mutate]
  );

  const addCustomCheckpoint = useCallback(
    (date: string, time: string, prompt: string) => {
      mutate((prev) => ({
        ...prev,
        checkpoints: [
          ...prev.checkpoints,
          {
            id: createId('cp'),
            date,
            time: time || '12:00',
            prompt: prompt.trim(),
            answer: '',
            status: 'pending',
            isCustom: true,
            updatedAt: new Date().toISOString(),
          },
        ],
      }));
      notify('Checkpoint added.', 'success');
    },
    [mutate, notify]
  );

  const deleteCheckpoint = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        checkpoints: prev.checkpoints.filter((cp) => cp.id !== id),
      }));
      notify('Checkpoint removed.', 'neutral');
    },
    [mutate, notify]
  );

  const updateBlueprint = useCallback(
    (patch: Partial<LifeBlueprint>) => {
      mutate((prev) => ({
        ...prev,
        blueprint: {
          ...prev.blueprint,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [mutate]
  );

  const compileBlueprint = useCallback(
    (mode: 'fill-blanks' | 'overwrite-matching'): number => {
      let updatedCount = 0;
      const compiled = compileBlueprintFromReflections(dataRef.current.reflections);
      mutate((prev) => {
        const bp = { ...prev.blueprint };
        const shouldSet = (current: string, incoming: string) =>
          incoming.length > 0 && (mode === 'overwrite-matching' || current.trim().length === 0);

        if (shouldSet(bp.antiVision, compiled.antiVision)) {
          bp.antiVision = compiled.antiVision;
          updatedCount++;
        }
        if (shouldSet(bp.vision, compiled.vision)) {
          bp.vision = compiled.vision;
          updatedCount++;
        }
        if (shouldSet(bp.yearlyMission, compiled.yearlyMission)) {
          bp.yearlyMission = compiled.yearlyMission;
          updatedCount++;
        }
        if (shouldSet(bp.monthlyProject, compiled.monthlyProject)) {
          bp.monthlyProject = compiled.monthlyProject;
          updatedCount++;
        }
        if (
          compiled.dailyLevers.length > 0 &&
          (mode === 'overwrite-matching' || bp.dailyLevers.length === 0)
        ) {
          bp.dailyLevers = compiled.dailyLevers;
          updatedCount++;
        }
        bp.updatedAt = new Date().toISOString();
        return { ...prev, blueprint: bp };
      });
      return updatedCount;
    },
    [mutate]
  );

  const addQuest = useCallback(
    (questInput: Omit<QuestItem, 'id' | 'completed' | 'completedAt' | 'createdAt'>): QuestItem => {
      const quest: QuestItem = {
        ...questInput,
        id: createId('quest'),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      mutate((prev) => ({
        ...prev,
        quests: [...prev.quests, quest],
      }));
      return quest;
    },
    [mutate]
  );

  const updateQuest = useCallback(
    (id: string, patch: Partial<Omit<QuestItem, 'id' | 'createdAt'>>) => {
      mutate((prev) => ({
        ...prev,
        quests: prev.quests.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      }));
    },
    [mutate]
  );

  const toggleQuestCompleted = useCallback(
    (id: string) => {
      let toastText: string | null = null;
      mutate((prev) => {
        const target = prev.quests.find((q) => q.id === id);
        if (!target) return prev;
        const nextCompleted = !target.completed;
        const updatedQuests = prev.quests.map((q) =>
          q.id === id
            ? {
                ...q,
                completed: nextCompleted,
                completedAt: nextCompleted ? new Date().toISOString() : undefined,
              }
            : q
        );

        let nextXP = prev.xp;
        if (nextCompleted) {
          const updatedTarget = updatedQuests.find((q) => q.id === id)!;
          const xpRes = awardXPForQuestCompletion(prev.xp, updatedTarget, updatedQuests);
          nextXP = xpRes.xp;
          if (xpRes.awardedBonusXP) {
            toastText = `All priority quests complete! +${xpRes.totalDelta} XP`;
          } else if (xpRes.awardedQuestXP) {
            toastText = `Quest complete · +${xpRes.totalDelta} XP`;
          } else {
            toastText = 'Quest marked complete.';
          }
        }
        return {
          ...prev,
          quests: updatedQuests,
          xp: nextXP,
        };
      });
      if (toastText) notify(toastText, 'success');
    },
    [mutate, notify]
  );

  const deleteQuest = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        quests: prev.quests.filter((q) => q.id !== id),
      }));
      notify('Quest deleted.', 'neutral');
    },
    [mutate, notify]
  );

  const updateDailyLog = useCallback(
    (date: string, section: 'morning' | 'evening', field: string, value: string) => {
      mutate((prev) => {
        const current: DailyReflectionLog = prev.dailyLogs[date] ?? createEmptyDailyLog();
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: {
              ...current,
              [section]: {
                ...current[section],
                [field]: value,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  const addProject = useCallback(
    (projectInput: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>): ProjectItem => {
      const now = new Date().toISOString();
      const project: ProjectItem = {
        ...projectInput,
        id: createId('proj'),
        createdAt: now,
        updatedAt: now,
      };
      mutate((prev) => {
        const nextProjects = project.isActive
          ? prev.projects.map((p) => ({ ...p, isActive: false }))
          : prev.projects;
        return {
          ...prev,
          projects: [...nextProjects, project],
        };
      });
      return project;
    },
    [mutate]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<Omit<ProjectItem, 'id' | 'createdAt'>>) => {
      mutate((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
        ),
      }));
    },
    [mutate]
  );

  const deleteProject = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }));
      notify('Project removed.', 'neutral');
    },
    [mutate, notify]
  );

  const setActiveProject = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => ({
          ...p,
          isActive: p.id === id,
          updatedAt: p.id === id ? new Date().toISOString() : p.updatedAt,
        })),
      }));
    },
    [mutate]
  );

  const saveWeeklyReviewAnswer = useCallback(
    (weekStart: string, promptId: string, value: string) => {
      mutate((prev) => {
        const existingIndex = prev.weeklyReviews.findIndex((r) => r.weekStart === weekStart);
        const now = new Date().toISOString();
        if (existingIndex === -1) {
          const created: WeeklyReview = {
            weekStart,
            answers: { [promptId]: value },
            completed: false,
            updatedAt: now,
          };
          return {
            ...prev,
            weeklyReviews: [...prev.weeklyReviews, created],
          };
        }
        const next = prev.weeklyReviews.map((r, i) =>
          i === existingIndex
            ? { ...r, answers: { ...r.answers, [promptId]: value }, updatedAt: now }
            : r
        );
        return { ...prev, weeklyReviews: next };
      });
    },
    [mutate]
  );

  const completeWeeklyReview = useCallback(
    (weekStart: string) => {
      let awarded = false;
      mutate((prev) => {
        const now = new Date().toISOString();
        const existingIndex = prev.weeklyReviews.findIndex((r) => r.weekStart === weekStart);
        const nextReviews =
          existingIndex === -1
            ? [
                ...prev.weeklyReviews,
                { weekStart, answers: {}, completed: true, completedAt: now, updatedAt: now },
              ]
            : prev.weeklyReviews.map((r, i) =>
                i === existingIndex
                  ? { ...r, completed: true, completedAt: r.completedAt ?? now, updatedAt: now }
                  : r
              );
        const xpRes = awardXPForWeeklyReview(prev.xp, weekStart);
        awarded = xpRes.awarded;
        return {
          ...prev,
          weeklyReviews: nextReviews,
          xp: xpRes.xp,
        };
      });
      notify(
        awarded ? 'Weekly review completed · +30 XP' : 'Weekly review saved as complete.',
        'success'
      );
    },
    [mutate, notify]
  );

  const reopenWeeklyReview = useCallback(
    (weekStart: string) => {
      mutate((prev) => ({
        ...prev,
        weeklyReviews: prev.weeklyReviews.map((r) =>
          r.weekStart === weekStart
            ? { ...r, completed: false, updatedAt: new Date().toISOString() }
            : r
        ),
      }));
    },
    [mutate]
  );

  const replaceAllData = useCallback(
    (nextData: AppData) => {
      blockAutosaveRef.current = false;
      setCorruptedRaw(null);
      setStorageLoadError(null);
      const stamped = { ...nextData, updatedAt: new Date().toISOString() };
      setData(stamped);
      saveToStorage(stamped);
      setSaveStatus({ state: 'saved', timestamp: new Date().toISOString() });
      notify('Backup restored on this device.', 'success');
    },
    [notify]
  );

  const mergeBackupData = useCallback(
    (incoming: AppData) => {
      blockAutosaveRef.current = false;
      setCorruptedRaw(null);
      setStorageLoadError(null);
      const merged = mergeAppData(dataRef.current, incoming);
      setData(merged);
      saveToStorage(merged);
      setSaveStatus({ state: 'saved', timestamp: new Date().toISOString() });
      notify('Backup merged with your local data.', 'success');
    },
    [notify]
  );

  const resetAllData = useCallback(() => {
    blockAutosaveRef.current = false;
    setCorruptedRaw(null);
    setStorageLoadError(null);
    clearStorage();
    const fresh = createInitialAppData(toLocalDateString());
    setData(fresh);
    saveToStorage(fresh);
    setSaveStatus({ state: 'saved', timestamp: new Date().toISOString() });
    notify('All local data cleared.', 'neutral');
  }, [notify]);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      saveStatus,
      storageLoadError,
      corruptedRaw,
      resolvedTheme,
      toasts,
      dismissToast,
      notify,
      retrySave,
      dismissStorageError,
      clearCorruptedAndStartFresh,
      completeOnboarding,
      updateProfile,
      setTheme,
      setReflectionAnswer,
      toggleReflectionSkipped,
      ensureCheckpointsForDate,
      updateCheckpoint,
      setCheckpointStatus,
      addCustomCheckpoint,
      deleteCheckpoint,
      updateBlueprint,
      compileBlueprint,
      addQuest,
      updateQuest,
      toggleQuestCompleted,
      deleteQuest,
      updateDailyLog,
      addProject,
      updateProject,
      deleteProject,
      setActiveProject,
      saveWeeklyReviewAnswer,
      completeWeeklyReview,
      reopenWeeklyReview,
      replaceAllData,
      mergeBackupData,
      resetAllData,
    }),
    [
      data,
      saveStatus,
      storageLoadError,
      corruptedRaw,
      resolvedTheme,
      toasts,
      dismissToast,
      notify,
      retrySave,
      dismissStorageError,
      clearCorruptedAndStartFresh,
      completeOnboarding,
      updateProfile,
      setTheme,
      setReflectionAnswer,
      toggleReflectionSkipped,
      ensureCheckpointsForDate,
      updateCheckpoint,
      setCheckpointStatus,
      addCustomCheckpoint,
      deleteCheckpoint,
      updateBlueprint,
      compileBlueprint,
      addQuest,
      updateQuest,
      toggleQuestCompleted,
      deleteQuest,
      updateDailyLog,
      addProject,
      updateProject,
      deleteProject,
      setActiveProject,
      saveWeeklyReviewAnswer,
      completeWeeklyReview,
      reopenWeeklyReview,
      replaceAllData,
      mergeBackupData,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
