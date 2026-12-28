import { describe, expect, it } from 'vitest';
import {
  buildBackupEnvelope,
  clearStorage,
  createInitialAppData,
  CURRENT_SCHEMA_VERSION,
  loadFromStorage,
  mergeAppData,
  parseAndValidateBackupJson,
  saveToStorage,
  STORAGE_KEY,
} from './storage';
import {
  awardXPForQuestCompletion,
  awardXPForWeeklyReview,
  computeTotalXPFromEvents,
  getLevelInfo,
  XP_VALUES,
} from './xp';
import {
  calculateProjectProgress,
  calculateReflectionProgress,
  calculateWeeklySummary,
  compileBlueprintFromReflections,
  getDayActivitySummary,
} from './progress';
import { getWeekStart, buildMonthGrid, addDays } from './dates';
import type { ProjectItem, QuestItem } from '../types/app';

function makeMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

describe('storage & backup validation', () => {
  it('initializes defaults when storage is empty', () => {
    const store = makeMemoryStorage();
    const result = loadFromStorage(store);
    expect(result.error).toBeNull();
    expect(result.corruptedRaw).toBeNull();
    expect(result.data.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(result.data.checkpoints.length).toBe(6);
  });

  it('persists and reloads app data cleanly', () => {
    const store = makeMemoryStorage();
    const initial = createInitialAppData('2026-12-28');
    initial.profile.nickname = 'Sam';
    initial.reflections['a1_q1'] = {
      answer: 'Feeling scattered in the mornings.',
      updatedAt: '2026-12-28T10:00:00.000Z',
    };
    const saveRes = saveToStorage(initial, store);
    expect(saveRes.ok).toBe(true);

    const loaded = loadFromStorage(store);
    expect(loaded.error).toBeNull();
    expect(loaded.data.profile.nickname).toBe('Sam');
    expect(loaded.data.reflections['a1_q1'].answer).toBe('Feeling scattered in the mornings.');

    clearStorage(store);
    expect(store.getItem(STORAGE_KEY)).toBeNull();
  });

  it('preserves corrupted raw data instead of silently overwriting', () => {
    const store = makeMemoryStorage();
    store.setItem(STORAGE_KEY, '{broken json');
    const loaded = loadFromStorage(store);
    expect(loaded.error).not.toBeNull();
    expect(loaded.corruptedRaw).toBe('{broken json');
  });

  it('reports quota/storage errors clearly', () => {
    const failingStore = {
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      },
    };
    const res = saveToStorage(createInitialAppData('2026-12-28'), failingStore);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.toLowerCase()).toContain('full');
    }
  });

  it('exports and validates a versioned JSON backup envelope', () => {
    const data = createInitialAppData('2026-12-28');
    data.profile.nickname = 'Jordan';
    data.reflections['a2_summary'] = {
      answer: 'Drifting without focus.',
      updatedAt: '2026-12-28T10:00:00.000Z',
    };
    data.quests.push({
      id: 'q1',
      date: '2026-12-28',
      title: 'Deep work',
      priority: 'high',
      completed: true,
      completedAt: '2026-12-28T11:00:00.000Z',
      createdAt: '2026-12-28T09:00:00.000Z',
    });

    const json = JSON.stringify(buildBackupEnvelope(data));
    const parsed = parseAndValidateBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.summary.nickname).toBe('Jordan');
      expect(parsed.data.summary.reflectionCount).toBe(1);
      expect(parsed.data.summary.questCount).toBe(1);
      expect(parsed.data.summary.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    }
  });

  it('rejects malformed or unsupported-version JSON backups safely', () => {
    expect(parseAndValidateBackupJson('').ok).toBe(false);
    expect(parseAndValidateBackupJson('not json').ok).toBe(false);
    expect(parseAndValidateBackupJson(JSON.stringify({ hello: 'world' })).ok).toBe(false);

    const futureBackup = JSON.stringify({
      app: 'the-life-reset',
      schemaVersion: 99,
      exportedAt: '2030-01-01T00:00:00.000Z',
      data: createInitialAppData(),
    });
    const futureResult = parseAndValidateBackupJson(futureBackup);
    expect(futureResult.ok).toBe(false);
    if (!futureResult.ok) {
      expect(futureResult.error).toContain('99');
    }
  });

  it('merges imported backups without losing newer data or double-counting XP', () => {
    const existing = createInitialAppData('2026-12-28');
    existing.reflections['a1_q1'] = {
      answer: 'Older answer',
      updatedAt: '2026-12-28T09:00:00.000Z',
    };
    existing.xp = { total: 10, awardedEventIds: ['quest:q1'] };

    const incoming = createInitialAppData('2026-12-28');
    incoming.reflections['a1_q1'] = {
      answer: 'Newer answer',
      updatedAt: '2026-12-28T12:00:00.000Z',
    };
    incoming.reflections['a1_q2'] = {
      answer: 'Second answer',
      updatedAt: '2026-12-28T12:00:00.000Z',
    };
    incoming.xp = { total: 40, awardedEventIds: ['quest:q1', 'weekly-review:2026-12-28'] };

    const merged = mergeAppData(existing, incoming);
    expect(merged.reflections['a1_q1'].answer).toBe('Newer answer');
    expect(merged.reflections['a1_q2'].answer).toBe('Second answer');
    expect(merged.xp.awardedEventIds).toHaveLength(2);
    expect(merged.xp.total).toBe(XP_VALUES.questComplete + XP_VALUES.weeklyReviewComplete);
  });
});

describe('idempotent XP and levels', () => {
  const baseQuest = (id: string, priority: QuestItem['priority'], completed: boolean): QuestItem => ({
    id,
    date: '2026-12-28',
    title: `Quest ${id}`,
    priority,
    completed,
    createdAt: '2026-12-28T08:00:00.000Z',
  });

  it('never double-awards XP when toggling a quest repeatedly', () => {
    const q1 = baseQuest('q1', 'normal', true);
    const first = awardXPForQuestCompletion({ total: 0, awardedEventIds: [] }, q1, [q1]);
    expect(first.awardedQuestXP).toBe(true);
    expect(first.totalDelta).toBe(XP_VALUES.questComplete);

    // Simulate reopen & re-complete
    const second = awardXPForQuestCompletion(first.xp, q1, [q1]);
    expect(second.awardedQuestXP).toBe(false);
    expect(second.totalDelta).toBe(0);
    expect(second.xp.total).toBe(XP_VALUES.questComplete);
  });

  it('awards daily priority bonus only once when all high-priority quests finish', () => {
    const q1 = baseQuest('q1', 'high', true);
    const q2 = baseQuest('q2', 'high', false);
    const step1 = awardXPForQuestCompletion({ total: 0, awardedEventIds: [] }, q1, [q1, q2]);
    expect(step1.awardedBonusXP).toBe(false);
    expect(step1.xp.total).toBe(10);

    const q2Done = { ...q2, completed: true };
    const step2 = awardXPForQuestCompletion(step1.xp, q2Done, [q1, q2Done]);
    expect(step2.awardedBonusXP).toBe(true);
    expect(step2.totalDelta).toBe(30); // +10 quest +20 bonus
    expect(step2.xp.total).toBe(40);

    // Re-running does not award bonus again
    const step3 = awardXPForQuestCompletion(step2.xp, q2Done, [q1, q2Done]);
    expect(step3.totalDelta).toBe(0);
    expect(step3.xp.total).toBe(40);
  });

  it('awards weekly review XP only once per weekStart', () => {
    const first = awardXPForWeeklyReview({ total: 0, awardedEventIds: [] }, '2026-12-28');
    expect(first.awarded).toBe(true);
    expect(first.xp.total).toBe(30);

    const second = awardXPForWeeklyReview(first.xp, '2026-12-28');
    expect(second.awarded).toBe(false);
    expect(second.xp.total).toBe(30);
  });

  it('computes transparent level thresholds and total from event IDs', () => {
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(50).level).toBe(2);
    expect(getLevelInfo(70).xpToNext).toBe(60);
    expect(computeTotalXPFromEvents(['quest:a', 'quest:a', 'day-priority:2026-12-28', 'weekly-review:2026-12-28'])).toBe(60);
  });
});

describe('progress, blueprint compilation, and dates', () => {
  it('tracks skipped reflection questions separately from answered', () => {
    const prog = calculateReflectionProgress({
      a1_q1: { answer: 'Honest answer', updatedAt: '2026-12-28T10:00:00.000Z' },
      a1_q2: { answer: '', updatedAt: '2026-12-28T10:00:00.000Z', skipped: true },
    }, 'morning');
    expect(prog.answered).toBe(1);
    expect(prog.skipped).toBe(1);
    expect(prog.remaining).toBe(prog.total - 2);
  });

  it('compiles blueprint purely from user answers without inventing blanks', () => {
    const compiled = compileBlueprintFromReflections({
      a2_summary: { answer: 'Stay stagnant', updatedAt: '2026-12-28T10:00:00.000Z' },
      c_q7: {
        answer: '- Walk 20 min\n1. 90-minute deep work block before noon\n2. 30-minute walk without phone',
        updatedAt: '2026-12-28T20:00:00.000Z',
      },
    });
    expect(compiled.antiVision).toBe('Stay stagnant');
    expect(compiled.vision).toBe('');
    expect(compiled.yearlyMission).toBe('');
    expect(compiled.dailyLevers).toEqual([
      'Walk 20 min',
      '90-minute deep work block before noon',
      '30-minute walk without phone',
    ]);
  });

  it('calculates project progress from milestones cleanly', () => {
    const project: ProjectItem = {
      id: 'p1',
      title: 'Build portfolio',
      desiredOutcome: 'Live site',
      skills: ['Writing'],
      milestones: [
        { id: 'm1', title: 'Outline', completed: true },
        { id: 'm2', title: 'Draft', completed: true },
        { id: 'm3', title: 'Publish', completed: false },
        { id: 'm4', title: 'Share', completed: false },
      ],
      tasks: [],
      status: 'active',
      isActive: true,
      createdAt: '2026-12-28T09:00:00.000Z',
      updatedAt: '2026-12-28T09:00:00.000Z',
    };
    const res = calculateProjectProgress(project);
    expect(res.percent).toBe(50);
    expect(res.source).toBe('milestones');
  });

  it('summarizes day and weekly activity and builds calendar grids', () => {
    const data = createInitialAppData('2026-12-28');
    data.quests.push({
      id: 'q1',
      date: '2026-12-28',
      title: 'Write',
      priority: 'normal',
      completed: true,
      createdAt: '2026-12-28T08:00:00.000Z',
    });
    expect(getDayActivitySummary(data, '2026-12-28').state).toBe('completed');
    expect(getDayActivitySummary(data, '2026-12-27').state).toBe('none');

    const weekStart = getWeekStart('2026-12-28');
    expect(weekStart).toBe('2026-12-28'); // Monday
    expect(addDays(weekStart, 6)).toBe('2027-01-03');
    const summary = calculateWeeklySummary(data, weekStart);
    expect(summary.questsCompleted).toBe(1);
    expect(summary.daysWithActivity).toBe(1);

    const grid = buildMonthGrid(2026, 11); // December 2026
    expect(grid.length % 7).toBe(0);
    expect(grid.some((c) => c.date === '2026-12-28' && c.inCurrentMonth)).toBe(true);
  });
});
