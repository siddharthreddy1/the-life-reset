import { DEFAULT_CHECKPOINTS } from '../content/prompts';
import type {
  AppData,
  BackupEnvelope,
  BackupSummary,
  CheckpointItem,
  DailyReflectionLog,
  ProjectItem,
  QuestItem,
  ReflectionEntry,
  ThemeMode,
  WeeklyReview,
} from '../types/app';
import { isValidIsoDate, toLocalDateString } from './dates';
import { computeTotalXPFromEvents } from './xp';

export const STORAGE_KEY = 'the-life-reset:v1:data';
export const CURRENT_SCHEMA_VERSION = 1;

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultCheckpointsForDate(date: string): CheckpointItem[] {
  return DEFAULT_CHECKPOINTS.map((cp, index) => ({
    id: `cp_${date}_${index + 1}`,
    time: cp.time,
    prompt: cp.prompt,
    answer: '',
    status: 'pending',
    date,
  }));
}

export function createEmptyDailyLog(): DailyReflectionLog {
  return {
    morning: {
      mattersMost: '',
      distractors: '',
      futureSelfAction: '',
    },
    evening: {
      wentWell: '',
      learned: '',
      adjustTomorrow: '',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function createInitialAppData(today: string = toLocalDateString()): AppData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    onboardingCompleted: false,
    profile: {
      theme: 'dark',
      startDate: today,
      remindersEnabled: false,
    },
    reflections: {},
    checkpoints: createDefaultCheckpointsForDate(today),
    blueprint: {
      antiVision: '',
      vision: '',
      yearlyMission: '',
      monthlyProject: '',
      dailyLevers: [],
      constraints: [],
    },
    quests: [],
    dailyLogs: {},
    projects: [],
    weeklyReviews: [],
    xp: {
      total: 0,
      awardedEventIds: [],
    },
  };
}

export interface LoadResult {
  data: AppData;
  corruptedRaw: string | null;
  error: string | null;
}

export function loadFromStorage(storage: Pick<Storage, 'getItem'> = localStorage): LoadResult {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: createInitialAppData(), corruptedRaw: null, error: null };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return {
        data: createInitialAppData(),
        corruptedRaw: raw,
        error:
          'Saved browser data could not be read. Your previous raw data has been preserved so you can download it before resetting.',
      };
    }

    const migrated = migrateAndValidateAppData(parsed);
    if (!migrated.ok) {
      return {
        data: createInitialAppData(),
        corruptedRaw: raw,
        error: `Saved browser data had an unexpected format (${migrated.error}). Your previous raw data has been preserved.`,
      };
    }

    return { data: migrated.data, corruptedRaw: null, error: null };
  } catch (err) {
    return {
      data: createInitialAppData(),
      corruptedRaw: null,
      error:
        err instanceof Error
          ? `Could not access local browser storage: ${err.message}`
          : 'Could not access local browser storage.',
    };
  }
}

export function saveToStorage(
  data: AppData,
  storage: Pick<Storage, 'setItem'> = localStorage
): { ok: true } | { ok: false; error: string } {
  try {
    const serialized = JSON.stringify(data);
    storage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage is full. Export a JSON backup and clear old space to continue saving.'
        : "Couldn't save just now. Your text is still on screen; try again.",
    };
  }
}

export function clearStorage(storage: Pick<Storage, 'removeItem'> = localStorage): void {
  storage.removeItem(STORAGE_KEY);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function normalizeTheme(value: unknown): ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'dark';
}

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Validates and migrates raw parsed data into the current AppData schema.
 * Handles direct AppData objects and future version migrations gracefully.
 */
export function migrateAndValidateAppData(raw: unknown): ValidationResult<AppData> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Root value must be a JSON object.' };
  }

  const version = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 1;
  if (!Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'Invalid schema version number.' };
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Backup uses schema version ${version}, which is newer than this app supports (v${CURRENT_SCHEMA_VERSION}).`,
    };
  }

  const defaults = createInitialAppData();

  const profileRaw = isRecord(raw.profile) ? raw.profile : {};
  const profile = {
    nickname: asOptionalString(profileRaw.nickname),
    startDate: isValidIsoDate(profileRaw.startDate) ? profileRaw.startDate : defaults.profile.startDate,
    theme: normalizeTheme(profileRaw.theme),
    availability: asOptionalString(profileRaw.availability),
    remindersEnabled: Boolean(profileRaw.remindersEnabled),
  };

  const reflections: Record<string, ReflectionEntry> = {};
  if (isRecord(raw.reflections)) {
    for (const [key, entry] of Object.entries(raw.reflections)) {
      if (isRecord(entry) && typeof entry.answer === 'string') {
        reflections[key] = {
          answer: entry.answer,
          updatedAt: asString(entry.updatedAt, new Date().toISOString()),
          ...(entry.skipped ? { skipped: true } : {}),
        };
      }
    }
  }

  const checkpoints: CheckpointItem[] = [];
  if (Array.isArray(raw.checkpoints)) {
    for (const item of raw.checkpoints) {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.prompt !== 'string') {
        continue;
      }
      const status =
        item.status === 'completed' || item.status === 'skipped' || item.status === 'pending'
          ? item.status
          : 'pending';
      checkpoints.push({
        id: item.id,
        time: asString(item.time, '12:00'),
        prompt: item.prompt,
        answer: asString(item.answer),
        status,
        date: isValidIsoDate(item.date) ? item.date : toLocalDateString(),
        updatedAt: asOptionalString(item.updatedAt),
        ...(item.isCustom ? { isCustom: true } : {}),
      });
    }
  }

  const bpRaw = isRecord(raw.blueprint) ? raw.blueprint : {};
  const blueprint = {
    antiVision: asString(bpRaw.antiVision),
    vision: asString(bpRaw.vision),
    yearlyMission: asString(bpRaw.yearlyMission),
    monthlyProject: asString(bpRaw.monthlyProject),
    dailyLevers: asStringArray(bpRaw.dailyLevers),
    constraints: asStringArray(bpRaw.constraints),
    updatedAt: asOptionalString(bpRaw.updatedAt),
  };

  const quests: QuestItem[] = [];
  if (Array.isArray(raw.quests)) {
    for (const item of raw.quests) {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.title !== 'string') {
        continue;
      }
      const priority =
        item.priority === 'low' || item.priority === 'normal' || item.priority === 'high'
          ? item.priority
          : 'normal';
      quests.push({
        id: item.id,
        date: isValidIsoDate(item.date) ? item.date : toLocalDateString(),
        title: item.title,
        description: asOptionalString(item.description),
        durationMinutes:
          typeof item.durationMinutes === 'number' && Number.isFinite(item.durationMinutes)
            ? Math.max(0, Math.round(item.durationMinutes))
            : undefined,
        priority,
        scheduledTime: asOptionalString(item.scheduledTime),
        completed: Boolean(item.completed),
        completedAt: asOptionalString(item.completedAt),
        createdAt: asString(item.createdAt, new Date().toISOString()),
      });
    }
  }

  const dailyLogs: Record<string, DailyReflectionLog> = {};
  if (isRecord(raw.dailyLogs)) {
    for (const [dateKey, entry] of Object.entries(raw.dailyLogs)) {
      if (!isValidIsoDate(dateKey) || !isRecord(entry)) continue;
      const m = isRecord(entry.morning) ? entry.morning : {};
      const e = isRecord(entry.evening) ? entry.evening : {};
      dailyLogs[dateKey] = {
        morning: {
          mattersMost: asString(m.mattersMost),
          distractors: asString(m.distractors),
          futureSelfAction: asString(m.futureSelfAction),
        },
        evening: {
          wentWell: asString(e.wentWell),
          learned: asString(e.learned),
          adjustTomorrow: asString(e.adjustTomorrow),
        },
        updatedAt: asString(entry.updatedAt, new Date().toISOString()),
      };
    }
  }

  const projects: ProjectItem[] = [];
  if (Array.isArray(raw.projects)) {
    for (const item of raw.projects) {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.title !== 'string') {
        continue;
      }
      const status =
        item.status === 'planning' ||
        item.status === 'active' ||
        item.status === 'paused' ||
        item.status === 'completed'
          ? item.status
          : 'active';
      const milestones = Array.isArray(item.milestones)
        ? item.milestones
            .filter((m): m is Record<string, unknown> => isRecord(m) && typeof m.title === 'string')
            .map((m) => ({
              id: typeof m.id === 'string' ? m.id : createId('ms'),
              title: asString(m.title),
              completed: Boolean(m.completed),
            }))
        : [];
      const tasks = Array.isArray(item.tasks)
        ? item.tasks
            .filter((t): t is Record<string, unknown> => isRecord(t) && typeof t.title === 'string')
            .map((t) => ({
              id: typeof t.id === 'string' ? t.id : createId('pt'),
              title: asString(t.title),
              completed: Boolean(t.completed),
            }))
        : [];
      projects.push({
        id: item.id,
        title: item.title,
        desiredOutcome: asString(item.desiredOutcome),
        whyItMatters: asOptionalString(item.whyItMatters),
        skills: asStringArray(item.skills),
        milestones,
        tasks,
        status,
        isActive: typeof item.isActive === 'boolean' ? item.isActive : status === 'active',
        manualProgress:
          typeof item.manualProgress === 'number' && Number.isFinite(item.manualProgress)
            ? Math.min(100, Math.max(0, Math.round(item.manualProgress)))
            : undefined,
        createdAt: asString(item.createdAt, new Date().toISOString()),
        updatedAt: asString(item.updatedAt, new Date().toISOString()),
      });
    }
  }

  const weeklyReviews: WeeklyReview[] = [];
  if (Array.isArray(raw.weeklyReviews)) {
    for (const item of raw.weeklyReviews) {
      if (!isRecord(item) || !isValidIsoDate(item.weekStart)) continue;
      const answers: Record<string, string> = {};
      if (isRecord(item.answers)) {
        for (const [k, v] of Object.entries(item.answers)) {
          if (typeof v === 'string') answers[k] = v;
        }
      }
      weeklyReviews.push({
        weekStart: item.weekStart,
        answers,
        completed: Boolean(item.completed),
        completedAt: asOptionalString(item.completedAt),
        updatedAt: asString(item.updatedAt, new Date().toISOString()),
      });
    }
  }

  const xpRaw = isRecord(raw.xp) ? raw.xp : {};
  const awardedEventIds = Array.from(new Set(asStringArray(xpRaw.awardedEventIds)));
  const totalFromEvents = computeTotalXPFromEvents(awardedEventIds);
  const xp = {
    total:
      awardedEventIds.length > 0
        ? totalFromEvents
        : typeof xpRaw.total === 'number' && Number.isFinite(xpRaw.total)
        ? Math.max(0, Math.round(xpRaw.total))
        : 0,
    awardedEventIds,
  };

  return {
    ok: true,
    data: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: asString(raw.updatedAt, new Date().toISOString()),
      onboardingCompleted: Boolean(raw.onboardingCompleted),
      profile,
      reflections,
      checkpoints,
      blueprint,
      quests,
      dailyLogs,
      projects,
      weeklyReviews,
      xp,
    },
  };
}

export function buildBackupEnvelope(data: AppData): BackupEnvelope {
  return {
    app: 'the-life-reset',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function getBackupFilename(date: string = toLocalDateString()): string {
  return `the-life-reset-backup-${date}.json`;
}

export interface ParsedBackup {
  envelope: BackupEnvelope;
  summary: BackupSummary;
}

export function parseAndValidateBackupJson(jsonText: string): ValidationResult<ParsedBackup> {
  if (!jsonText || !jsonText.trim()) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup file must contain a JSON object.' };
  }

  let exportedAt = new Date().toISOString();
  let schemaVersion = CURRENT_SCHEMA_VERSION;
  let candidate: unknown;

  if (parsed.app === 'the-life-reset' && isRecord(parsed.data)) {
    if (typeof parsed.schemaVersion === 'number') {
      if (!Number.isInteger(parsed.schemaVersion) || parsed.schemaVersion < 1) {
        return { ok: false, error: 'Backup schema version is invalid.' };
      }
      if (parsed.schemaVersion > CURRENT_SCHEMA_VERSION) {
        return {
          ok: false,
          error: `This backup uses schema version ${parsed.schemaVersion}, which is newer than this app supports (v${CURRENT_SCHEMA_VERSION}).`,
        };
      }
      schemaVersion = parsed.schemaVersion;
    }
    exportedAt = asString(parsed.exportedAt, exportedAt);
    candidate = parsed.data;
  } else if (
    typeof parsed.schemaVersion === 'number' &&
    ('reflections' in parsed || 'blueprint' in parsed || 'quests' in parsed)
  ) {
    // Allow importing raw AppData backups cleanly too.
    schemaVersion = parsed.schemaVersion;
    exportedAt = asString(parsed.updatedAt, exportedAt);
    candidate = parsed;
  } else {
    return {
      ok: false,
      error:
        'This file does not appear to be a valid THE LIFE RESET backup. Expected a versioned JSON backup exported from this app.',
    };
  }

  const validated = migrateAndValidateAppData(candidate);
  if (!validated.ok) {
    return validated;
  }

  const d = validated.data;
  const reflectionCount = Object.values(d.reflections).filter((r) => r.answer.trim().length > 0).length;
  const checkpointCount = d.checkpoints.filter(
    (c) => c.answer.trim().length > 0 || c.status !== 'pending'
  ).length;

  return {
    ok: true,
    data: {
      envelope: {
        app: 'the-life-reset',
        schemaVersion,
        exportedAt,
        data: d,
      },
      summary: {
        schemaVersion,
        exportedAt,
        nickname: d.profile.nickname,
        reflectionCount,
        checkpointCount,
        questCount: d.quests.length,
        projectCount: d.projects.length,
        weeklyReviewCount: d.weeklyReviews.length,
        xpTotal: d.xp.total,
      },
    },
  };
}

/**
 * Merges an imported backup into existing local data without duplicating IDs or losing newer edits.
 */
export function mergeAppData(existing: AppData, incoming: AppData): AppData {
  // Reflections: keep newer updatedAt (or non-empty answer over empty).
  const reflections: Record<string, ReflectionEntry> = { ...existing.reflections };
  for (const [key, entry] of Object.entries(incoming.reflections)) {
    const prev = reflections[key];
    if (!prev) {
      reflections[key] = entry;
      continue;
    }
    const prevHas = prev.answer.trim().length > 0;
    const nextHas = entry.answer.trim().length > 0;
    if (nextHas && !prevHas) {
      reflections[key] = entry;
    } else if (nextHas && prevHas && entry.updatedAt > prev.updatedAt) {
      reflections[key] = entry;
    }
  }

  // Checkpoints: deduplicate by id, keeping non-pending or newer entry.
  const cpMap = new Map<string, CheckpointItem>();
  for (const cp of existing.checkpoints) cpMap.set(cp.id, cp);
  for (const cp of incoming.checkpoints) {
    const prev = cpMap.get(cp.id);
    if (!prev) {
      cpMap.set(cp.id, cp);
    } else if (prev.status === 'pending' && cp.status !== 'pending') {
      cpMap.set(cp.id, cp);
    } else if ((cp.updatedAt ?? '') > (prev.updatedAt ?? '')) {
      cpMap.set(cp.id, cp);
    }
  }

  // Quests: deduplicate by id, preferring newer completion or existing.
  const questMap = new Map<string, QuestItem>();
  for (const q of existing.quests) questMap.set(q.id, q);
  for (const q of incoming.quests) {
    if (!questMap.has(q.id)) {
      questMap.set(q.id, q);
    }
  }

  // Projects: deduplicate by id, keeping newer updatedAt.
  const projectMap = new Map<string, ProjectItem>();
  for (const p of existing.projects) projectMap.set(p.id, p);
  for (const p of incoming.projects) {
    const prev = projectMap.get(p.id);
    if (!prev || p.updatedAt > prev.updatedAt) {
      projectMap.set(p.id, p);
    }
  }

  // Daily logs: keep newer updatedAt per date.
  const dailyLogs: Record<string, DailyReflectionLog> = { ...existing.dailyLogs };
  for (const [date, log] of Object.entries(incoming.dailyLogs)) {
    const prev = dailyLogs[date];
    if (!prev || log.updatedAt > prev.updatedAt) {
      dailyLogs[date] = log;
    }
  }

  // Weekly reviews: keep newer updatedAt per weekStart.
  const wrMap = new Map<string, WeeklyReview>();
  for (const r of existing.weeklyReviews) wrMap.set(r.weekStart, r);
  for (const r of incoming.weeklyReviews) {
    const prev = wrMap.get(r.weekStart);
    if (!prev || r.updatedAt > prev.updatedAt) {
      wrMap.set(r.weekStart, r);
    }
  }

  // Blueprint: fill blanks from incoming, keep existing non-empty fields unless incoming updatedAt is strictly newer.
  const bp = {
    antiVision: existing.blueprint.antiVision.trim() || incoming.blueprint.antiVision,
    vision: existing.blueprint.vision.trim() || incoming.blueprint.vision,
    yearlyMission: existing.blueprint.yearlyMission.trim() || incoming.blueprint.yearlyMission,
    monthlyProject: existing.blueprint.monthlyProject.trim() || incoming.blueprint.monthlyProject,
    dailyLevers:
      existing.blueprint.dailyLevers.length > 0
        ? existing.blueprint.dailyLevers
        : incoming.blueprint.dailyLevers,
    constraints: Array.from(
      new Set([...existing.blueprint.constraints, ...incoming.blueprint.constraints])
    ),
    updatedAt: new Date().toISOString(),
  };

  // XP: union unique event IDs and recompute total idempotently.
  const awardedEventIds = Array.from(
    new Set([...existing.xp.awardedEventIds, ...incoming.xp.awardedEventIds])
  );

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    onboardingCompleted: existing.onboardingCompleted || incoming.onboardingCompleted,
    profile: {
      ...incoming.profile,
      ...existing.profile,
      nickname: existing.profile.nickname || incoming.profile.nickname,
      availability: existing.profile.availability || incoming.profile.availability,
    },
    reflections,
    checkpoints: Array.from(cpMap.values()),
    blueprint: bp,
    quests: Array.from(questMap.values()),
    dailyLogs,
    projects: Array.from(projectMap.values()),
    weeklyReviews: Array.from(wrMap.values()),
    xp: {
      total: computeTotalXPFromEvents(awardedEventIds),
      awardedEventIds,
    },
  };
}
