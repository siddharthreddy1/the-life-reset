import { RESET_PROMPTS, WEEKLY_REVIEW_PROMPTS } from '../content/prompts';
import type {
  AppData,
  LifeBlueprint,
  ProjectItem,
} from '../types/app';
import { getWeekDates } from './dates';

export interface ReflectionProgress {
  total: number;
  answered: number;
  skipped: number;
  remaining: number;
  addressedPercent: number;
  answeredPercent: number;
}

/**
 * Calculates reflection progress.
 * Skipped questions are counted separately so users see honest completion without shame.
 */
export function calculateReflectionProgress(
  reflections: AppData['reflections'],
  phase?: 'morning' | 'evening'
): ReflectionProgress {
  const prompts = phase
    ? RESET_PROMPTS.filter((p) => p.phase === phase)
    : RESET_PROMPTS;
  let answered = 0;
  let skipped = 0;

  for (const prompt of prompts) {
    const entry = reflections[prompt.id];
    const hasText = Boolean(entry?.answer && entry.answer.trim().length > 0);
    if (hasText) {
      answered++;
    } else if (entry?.skipped) {
      skipped++;
    }
  }

  const total = prompts.length;
  const remaining = Math.max(0, total - answered - skipped);
  const addressedPercent = total > 0 ? Math.round(((answered + skipped) / total) * 100) : 0;
  const answeredPercent = total > 0 ? Math.round((answered / total) * 100) : 0;

  return { total, answered, skipped, remaining, addressedPercent, answeredPercent };
}

export function calculateSectionProgress(
  reflections: AppData['reflections'],
  sectionId: string
): { total: number; answered: number; skipped: number } {
  const prompts = RESET_PROMPTS.filter((p) => p.sectionId === sectionId);
  let answered = 0;
  let skipped = 0;
  for (const prompt of prompts) {
    const entry = reflections[prompt.id];
    if (entry?.answer?.trim()) {
      answered++;
    } else if (entry?.skipped) {
      skipped++;
    }
  }
  return { total: prompts.length, answered, skipped };
}

/**
 * Calculates project progress strictly from completed milestones (or user-selected manualProgress if no milestones).
 * Never fabricates arbitrary progress values.
 */
export function calculateProjectProgress(project: ProjectItem): {
  percent: number;
  completedMilestones: number;
  totalMilestones: number;
  source: 'milestones' | 'manual' | 'empty';
} {
  const totalMilestones = project.milestones.length;
  if (totalMilestones > 0) {
    const completedMilestones = project.milestones.filter((m) => m.completed).length;
    return {
      percent: Math.round((completedMilestones / totalMilestones) * 100),
      completedMilestones,
      totalMilestones,
      source: 'milestones',
    };
  }
  if (typeof project.manualProgress === 'number') {
    const clamped = Math.min(100, Math.max(0, Math.round(project.manualProgress)));
    return {
      percent: clamped,
      completedMilestones: 0,
      totalMilestones: 0,
      source: 'manual',
    };
  }
  return {
    percent: 0,
    completedMilestones: 0,
    totalMilestones: 0,
    source: 'empty',
  };
}

/**
 * Compiles blueprint fields purely from existing user-entered reflection answers.
 * Never invents missing content.
 */
export function compileBlueprintFromReflections(
  reflections: AppData['reflections']
): Omit<LifeBlueprint, 'constraints' | 'updatedAt'> {
  const val = (id: string) => reflections[id]?.answer?.trim() ?? '';

  const antiVision = val('c_q3') || val('a2_summary');
  const vision = val('c_q4') || val('a3_summary');
  const yearlyMission = val('c_q5');
  const monthlyProject = val('c_q6');

  const rawLevers = val('c_q7');
  const dailyLevers = rawLevers
    ? rawLevers
        .split(/\r?\n/)
        .map((line) => line.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    antiVision,
    vision,
    yearlyMission,
    monthlyProject,
    dailyLevers,
  };
}

export function formatBlueprintAsText(blueprint: LifeBlueprint, nickname?: string): string {
  const heading = nickname?.trim()
    ? `${nickname.trim()}'s Life Blueprint — 2027`
    : 'My Life Blueprint — 2027';

  const block = (title: string, value: string) =>
    `${title}\n${value.trim() ? value.trim() : '(Not yet written)'}`;

  const listBlock = (title: string, items: string[]) => {
    const cleaned = items.map((s) => s.trim()).filter(Boolean);
    return `${title}\n${
      cleaned.length > 0
        ? cleaned.map((item) => `- ${item}`).join('\n')
        : '(Not yet written)'
    }`;
  };

  return [
    heading,
    '—'.repeat(Math.min(48, heading.length)),
    block('1. Anti-vision (Future I refuse to drift into)', blueprint.antiVision),
    block('2. Vision (Future I want to build)', blueprint.vision),
    block('3. One-year mission (Main mission)', blueprint.yearlyMission),
    block('4. One-month project (Boss fight)', blueprint.monthlyProject),
    listBlock('5. Daily levers (Daily quests)', blueprint.dailyLevers),
    listBlock('6. Constraints (Game rules)', blueprint.constraints),
    '—\nCreated privately with THE LIFE RESET — 2027',
  ].join('\n\n');
}

export type DayActivityState = 'none' | 'partial' | 'completed';

export interface DayActivitySummary {
  date: string;
  totalQuests: number;
  completedQuests: number;
  checkpointsCompleted: number;
  hasDailyLog: boolean;
  state: DayActivityState;
}

export function getDayActivitySummary(data: AppData, date: string): DayActivitySummary {
  const quests = data.quests.filter((q) => q.date === date);
  const completedQuests = quests.filter((q) => q.completed).length;
  const checkpointsCompleted = data.checkpoints.filter(
    (c) => c.date === date && c.status === 'completed'
  ).length;
  const log = data.dailyLogs[date];
  const hasDailyLog = Boolean(
    log &&
      (log.morning.mattersMost.trim() ||
        log.morning.distractors.trim() ||
        log.morning.futureSelfAction.trim() ||
        log.evening.wentWell.trim() ||
        log.evening.learned.trim() ||
        log.evening.adjustTomorrow.trim())
  );

  let state: DayActivityState = 'none';
  if (quests.length > 0 && completedQuests === quests.length) {
    state = 'completed';
  } else if (completedQuests > 0 || checkpointsCompleted > 0 || hasDailyLog) {
    state = 'partial';
  }

  return {
    date,
    totalQuests: quests.length,
    completedQuests,
    checkpointsCompleted,
    hasDailyLog,
    state,
  };
}

export interface WeeklySummary {
  weekStart: string;
  questsCompleted: number;
  questsTotal: number;
  checkpointsCompleted: number;
  daysWithActivity: number;
  dailyLogsWritten: number;
  reviewAnsweredCount: number;
  reviewTotalCount: number;
}

export function calculateWeeklySummary(data: AppData, weekStart: string): WeeklySummary {
  const dates = getWeekDates(weekStart);
  const dateSet = new Set(dates);

  const weekQuests = data.quests.filter((q) => dateSet.has(q.date));
  const questsCompleted = weekQuests.filter((q) => q.completed).length;
  const checkpointsCompleted = data.checkpoints.filter(
    (c) => dateSet.has(c.date) && c.status === 'completed'
  ).length;

  let daysWithActivity = 0;
  let dailyLogsWritten = 0;
  for (const d of dates) {
    const summary = getDayActivitySummary(data, d);
    if (summary.state !== 'none') daysWithActivity++;
    if (summary.hasDailyLog) dailyLogsWritten++;
  }

  const review = data.weeklyReviews.find((r) => r.weekStart === weekStart);
  const reviewAnsweredCount = review
    ? WEEKLY_REVIEW_PROMPTS.filter((p) => review.answers[p.id]?.trim()).length
    : 0;

  return {
    weekStart,
    questsCompleted,
    questsTotal: weekQuests.length,
    checkpointsCompleted,
    daysWithActivity,
    dailyLogsWritten,
    reviewAnsweredCount,
    reviewTotalCount: WEEKLY_REVIEW_PROMPTS.length,
  };
}
