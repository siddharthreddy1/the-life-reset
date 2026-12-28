import type { QuestItem, XPState } from '../types/app';

export const XP_VALUES = {
  questComplete: 10,
  dailyPriorityBonus: 20,
  weeklyReviewComplete: 30,
} as const;

export interface LevelThreshold {
  level: number;
  title: string;
  minXP: number;
}

export const LEVEL_THRESHOLDS: LevelThreshold[] = [
  { level: 1, title: 'Observer', minXP: 0 },
  { level: 2, title: 'Seeker', minXP: 50 },
  { level: 3, title: 'Architect', minXP: 130 },
  { level: 4, title: 'Builder', minXP: 240 },
  { level: 5, title: 'Practitioner', minXP: 390 },
  { level: 6, title: 'Craftsperson', minXP: 580 },
  { level: 7, title: 'Steady Hand', minXP: 820 },
  { level: 8, title: 'Pathfinder', minXP: 1120 },
  { level: 9, title: 'Mentor', minXP: 1480 },
  { level: 10, title: 'Steward', minXP: 1900 },
];

export interface LevelInfo {
  level: number;
  title: string;
  currentMinXP: number;
  nextMinXP: number | null;
  progressPercent: number;
  xpToNext: number;
}

export function getLevelInfo(totalXP: number): LevelInfo {
  const safeXP = Math.max(0, Math.floor(totalXP));
  let current = LEVEL_THRESHOLDS[0];
  let next: LevelThreshold | null = LEVEL_THRESHOLDS[1] ?? null;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXP >= LEVEL_THRESHOLDS[i].minXP) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentMinXP: current.minXP,
      nextMinXP: null,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = next.minXP - current.minXP;
  const within = safeXP - current.minXP;
  return {
    level: current.level,
    title: current.title,
    currentMinXP: current.minXP,
    nextMinXP: next.minXP,
    progressPercent: Math.min(100, Math.max(0, Math.round((within / span) * 100))),
    xpToNext: Math.max(0, next.minXP - safeXP),
  };
}

export function questEventId(questId: string): string {
  return `quest:${questId}`;
}

export function dailyPriorityEventId(date: string): string {
  return `day-priority:${date}`;
}

export function weeklyReviewEventId(weekStart: string): string {
  return `weekly-review:${weekStart}`;
}

/**
 * Pure, idempotent XP award helper.
 * Never double-awards an event ID and never deducts XP.
 */
export function awardXP(
  xp: XPState,
  eventId: string,
  amount: number
): { xp: XPState; awarded: boolean; delta: number } {
  if (amount <= 0 || xp.awardedEventIds.includes(eventId)) {
    return { xp, awarded: false, delta: 0 };
  }
  return {
    xp: {
      total: xp.total + amount,
      awardedEventIds: [...xp.awardedEventIds, eventId],
    },
    awarded: true,
    delta: amount,
  };
}

/**
 * Awards XP for completing a quest and, if all high-priority quests for that date
 * are completed (at least one exists), awards the daily priority bonus once per date.
 */
export function awardXPForQuestCompletion(
  xp: XPState,
  quest: QuestItem,
  allQuests: QuestItem[]
): { xp: XPState; awardedQuestXP: boolean; awardedBonusXP: boolean; totalDelta: number } {
  let currentXP = xp;
  let totalDelta = 0;

  const qResult = awardXP(currentXP, questEventId(quest.id), XP_VALUES.questComplete);
  currentXP = qResult.xp;
  totalDelta += qResult.delta;

  let awardedBonusXP = false;
  const highPriorityForDate = allQuests.filter(
    (q) => q.date === quest.date && q.priority === 'high'
  );
  if (highPriorityForDate.length > 0 && highPriorityForDate.every((q) => q.completed)) {
    const bonusResult = awardXP(
      currentXP,
      dailyPriorityEventId(quest.date),
      XP_VALUES.dailyPriorityBonus
    );
    currentXP = bonusResult.xp;
    awardedBonusXP = bonusResult.awarded;
    totalDelta += bonusResult.delta;
  }

  return {
    xp: currentXP,
    awardedQuestXP: qResult.awarded,
    awardedBonusXP,
    totalDelta,
  };
}

export function awardXPForWeeklyReview(
  xp: XPState,
  weekStart: string
): { xp: XPState; awarded: boolean; delta: number } {
  return awardXP(xp, weeklyReviewEventId(weekStart), XP_VALUES.weeklyReviewComplete);
}

/**
 * Recomputes XP total strictly from unique awarded event IDs to guarantee consistency on import/merge.
 */
export function computeTotalXPFromEvents(eventIds: string[]): number {
  const unique = new Set(eventIds);
  let total = 0;
  for (const id of unique) {
    if (id.startsWith('quest:')) {
      total += XP_VALUES.questComplete;
    } else if (id.startsWith('day-priority:')) {
      total += XP_VALUES.dailyPriorityBonus;
    } else if (id.startsWith('weekly-review:')) {
      total += XP_VALUES.weeklyReviewComplete;
    }
  }
  return total;
}
