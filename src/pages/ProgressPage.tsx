import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildMonthGrid,
  formatLongDate,
  formatMonthYear,
  toLocalDateString,
} from '../lib/dates';
import {
  calculateProjectProgress,
  calculateReflectionProgress,
  getDayActivitySummary,
} from '../lib/progress';
import { getLevelInfo, LEVEL_THRESHOLDS, XP_VALUES } from '../lib/xp';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ProgressPage() {
  const { data } = useApp();
  const now = new Date();
  const today = toLocalDateString(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const levelInfo = getLevelInfo(data.xp.total);
  const reflectionProg = calculateReflectionProgress(data.reflections);
  const completedQuestsTotal = data.quests.filter((q) => q.completed).length;
  const completedReviewsTotal = data.weeklyReviews.filter((r) => r.completed).length;

  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedQuests = data.quests.filter((q) => q.date === selectedDate);
  const selectedCheckpoints = data.checkpoints.filter(
    (c) => c.date === selectedDate && (c.answer.trim() || c.status === 'completed')
  );
  const selectedLog = data.dailyLogs[selectedDate];
  const selectedSummary = getDayActivitySummary(data, selectedDate);

  return (
    <div className="space-y-8 animate-soft-in">
      <header className="border-b border-[var(--border)] pb-5">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
          Consistency without shame
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
          Progress
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          A quiet day is still part of your story. XP is playful feedback — never deducted for
          missed days, and never a measure of your worth.
        </p>
      </header>

      {/* Level & summary metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-muted)]">Level {levelInfo.level}</span>
            <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <p className="font-editorial text-2xl text-[var(--text)]">{levelInfo.title}</p>
          <p className="text-xs text-[var(--accent)] tabular-nums font-medium">{data.xp.total} XP</p>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Quests completed</span>
          <p className="font-editorial text-3xl text-[var(--text)] tabular-nums">
            {completedQuestsTotal}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {data.quests.length} recorded total
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Reflections answered</span>
          <p className="font-editorial text-3xl text-[var(--text)] tabular-nums">
            {reflectionProg.answered}
            <span className="text-lg text-[var(--text-muted)]">/{reflectionProg.total}</span>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {reflectionProg.skipped} skipped for now
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Weekly reviews</span>
          <p className="font-editorial text-3xl text-[var(--text)] tabular-nums">
            {completedReviewsTotal}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Completed check-ins
          </p>
        </div>
      </div>

      {/* Calendar + Day detail */}
      <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[var(--text)]">
              {formatMonthYear(viewYear, viewMonth)}
            </h2>
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="secondary" onClick={goPrevMonth} aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="quiet"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDate(today);
                }}
              >
                Today
              </Button>
              <Button size="sm" variant="secondary" onClick={goNextMonth} aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[var(--text-muted)]">
            {WEEKDAY_HEADERS.map((h) => (
              <div key={h} className="py-1">
                {h}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {grid.map((cell) => {
              const summary = getDayActivitySummary(data, cell.date);
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === today;

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  aria-label={`${formatLongDate(cell.date)}: ${
                    summary.state === 'completed'
                      ? 'all quests completed'
                      : summary.state === 'partial'
                      ? 'activity recorded'
                      : 'no recorded activity'
                  }`}
                  aria-pressed={isSelected}
                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 text-xs sm:text-sm transition-colors ${
                    !cell.inCurrentMonth ? 'opacity-40' : ''
                  } ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-semibold'
                      : isToday
                      ? 'border-[var(--border-strong)] bg-[var(--surface-sunken)] text-[var(--text)]'
                      : 'border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="tabular-nums">{cell.dayOfMonth}</span>
                  {/* Non-color-only shape indicator */}
                  <span
                    aria-hidden="true"
                    className={
                      summary.state === 'completed'
                        ? 'h-2 w-2 rounded-full bg-[var(--success)]'
                        : summary.state === 'partial'
                        ? 'h-2 w-2 rounded-sm border border-[var(--accent)] bg-[var(--accent)]/60'
                        : 'h-1 w-1 rounded-full bg-transparent'
                    }
                  />
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
              All quests completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm border border-[var(--accent)] bg-[var(--accent)]/60"
                aria-hidden="true"
              />
              Partial activity / reflection
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)]" aria-hidden="true" />
              No recorded activity
            </span>
          </div>
        </section>

        {/* Selected day detail panel */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
              Selected day
            </p>
            <h2 className="font-editorial text-2xl text-[var(--text)] mt-0.5">
              {formatLongDate(selectedDate)}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {selectedSummary.state === 'completed'
                ? 'All scheduled quests completed.'
                : selectedSummary.state === 'partial'
                ? 'Activity recorded for this day.'
                : 'No activity recorded — rest and quiet days are completely fine.'}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] font-sans">
              Quests ({selectedSummary.completedQuests}/{selectedSummary.totalQuests})
            </h3>
            {selectedQuests.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic">No quests recorded for this date.</p>
            ) : (
              <ul className="space-y-1.5">
                {selectedQuests.map((q) => (
                  <li key={q.id} className="flex items-center gap-2 text-sm">
                    {q.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--success)] shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className={q.completed ? 'line-through text-[var(--text-muted)]' : ''}>
                      {q.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selectedCheckpoints.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-[var(--border)]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] font-sans">
                Checkpoints ({selectedCheckpoints.length})
              </h3>
              <ul className="space-y-2">
                {selectedCheckpoints.map((cp) => (
                  <li key={cp.id} className="text-xs text-[var(--text-secondary)] space-y-0.5">
                    <span className="font-medium text-[var(--text)] tabular-nums">{cp.time}</span> —{' '}
                    {cp.prompt}
                    {cp.answer.trim() && (
                      <p className="text-[var(--text-muted)] italic pl-3 border-l border-[var(--border-strong)] mt-1">
                        {cp.answer}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selectedLog && selectedSummary.hasDailyLog && (
            <div className="space-y-2 pt-3 border-t border-[var(--border)] text-xs text-[var(--text-secondary)]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] font-sans">
                Daily reflection notes
              </h3>
              {selectedLog.morning.mattersMost.trim() && (
                <p>
                  <strong className="text-[var(--text)]">Mattered most:</strong>{' '}
                  {selectedLog.morning.mattersMost}
                </p>
              )}
              {selectedLog.evening.wentWell.trim() && (
                <p>
                  <strong className="text-[var(--text)]">Went well:</strong>{' '}
                  {selectedLog.evening.wentWell}
                </p>
              )}
              {selectedLog.evening.learned.trim() && (
                <p>
                  <strong className="text-[var(--text)]">Learned:</strong>{' '}
                  {selectedLog.evening.learned}
                </p>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-[var(--border)]">
            <Link
              to="/missions"
              className="text-xs font-medium text-[var(--accent)] hover:underline underline-offset-4"
            >
              Open Daily Missions →
            </Link>
          </div>
        </section>
      </div>

      {/* Active Projects Progress */}
      {data.projects.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl text-[var(--text)]">Projects</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {data.projects.map((p) => {
              const prog = calculateProjectProgress(p);
              return (
                <div key={p.id} className="surface-card rounded-2xl p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-editorial text-xl text-[var(--text)]">{p.title}</h3>
                    <span className="text-xs capitalize text-[var(--text-muted)]">{p.status}</span>
                  </div>
                  <ProgressBar value={prog.percent} max={100} tone="success" />
                  <p className="text-xs text-[var(--text-muted)]">
                    {prog.percent}%
                    {prog.source === 'milestones'
                      ? ` · ${prog.completedMilestones}/${prog.totalMilestones} milestones`
                      : ''}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Transparent XP & level thresholds */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl text-[var(--text)]">
            How XP and levels work
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            +{XP_VALUES.questComplete} XP per quest · +{XP_VALUES.dailyPriorityBonus} bonus XP once
            per day when all high-priority quests finish · +{XP_VALUES.weeklyReviewComplete} XP per
            completed weekly review. Toggling a quest never double-awards XP.
          </p>
        </div>

        <ProgressBar
          value={levelInfo.progressPercent}
          max={100}
          size="md"
          label={`Progress to next level: ${levelInfo.progressPercent}%`}
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {LEVEL_THRESHOLDS.map((lvl) => {
            const reached = data.xp.total >= lvl.minXP;
            const current = lvl.level === levelInfo.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-xl border px-3 py-2.5 text-xs ${
                  current
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                    : reached
                    ? 'border-[var(--success)]/35 bg-[var(--success-soft)] text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--text-muted)]'
                }`}
              >
                <div className="font-semibold">Lvl {lvl.level}</div>
                <div className="truncate mt-0.5">{lvl.title}</div>
                <div className="tabular-nums opacity-80 mt-0.5">{lvl.minXP} XP</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
