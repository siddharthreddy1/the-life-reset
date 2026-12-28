import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKLY_REVIEW_PROMPTS } from '../content/prompts';
import {
  addDays,
  formatTimestamp,
  formatWeekRange,
  getWeekStart,
  toLocalDateString,
} from '../lib/dates';
import { calculateWeeklySummary } from '../lib/progress';
import { Button } from '../components/ui/Button';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';

export function WeeklyReviewPage() {
  const {
    data,
    saveWeeklyReviewAnswer,
    completeWeeklyReview,
    reopenWeeklyReview,
  } = useApp();

  const currentWeekStart = getWeekStart(toLocalDateString());
  const [selectedWeek, setSelectedWeek] = useState(currentWeekStart);

  const review = data.weeklyReviews.find((r) => r.weekStart === selectedWeek);
  const summary = useMemo(
    () => calculateWeeklySummary(data, selectedWeek),
    [data, selectedWeek]
  );

  const history = useMemo(() => {
    return data.weeklyReviews
      .slice()
      .sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  }, [data.weeklyReviews]);

  const isCompleted = Boolean(review?.completed);

  return (
    <div className="space-y-8 animate-soft-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Reflect &amp; Recalibrate
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            Weekly Review
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Pause once a week to look honestly at what moved forward, what got in the way, and what
            single priority deserves focus next week.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SaveStatusBadge />
        </div>
      </header>

      {/* Week selector */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedWeek(addDays(selectedWeek, -7))}
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="px-2 text-center sm:text-left">
            <div className="text-sm font-medium text-[var(--text)]">
              {formatWeekRange(selectedWeek)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {selectedWeek === currentWeekStart ? 'Current week' : `Week starting ${selectedWeek}`}
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedWeek(addDays(selectedWeek, 7))}
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          {selectedWeek !== currentWeekStart && (
            <Button
              size="sm"
              variant="quiet"
              onClick={() => setSelectedWeek(currentWeekStart)}
            >
              This week
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isCompleted ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success)]/40 bg-[var(--success-soft)] px-3 py-1 text-xs font-medium text-[var(--success)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Review completed
              </span>
              <Button
                size="sm"
                variant="quiet"
                onClick={() => reopenWeeklyReview(selectedWeek)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reopen
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => completeWeeklyReview(selectedWeek)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Complete review (+30 XP)
            </Button>
          )}
        </div>
      </div>

      {/* Simple factual weekly summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
          <div className="text-[11px] text-[var(--text-muted)]">Quests completed</div>
          <div className="font-editorial text-2xl text-[var(--text)] mt-1 tabular-nums">
            {summary.questsCompleted}
            <span className="text-sm text-[var(--text-muted)]">/{summary.questsTotal}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
          <div className="text-[11px] text-[var(--text-muted)]">Checkpoints done</div>
          <div className="font-editorial text-2xl text-[var(--text)] mt-1 tabular-nums">
            {summary.checkpointsCompleted}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
          <div className="text-[11px] text-[var(--text-muted)]">Active days</div>
          <div className="font-editorial text-2xl text-[var(--text)] mt-1 tabular-nums">
            {summary.daysWithActivity}
            <span className="text-sm text-[var(--text-muted)]">/7</span>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
          <div className="text-[11px] text-[var(--text-muted)]">Prompts answered</div>
          <div className="font-editorial text-2xl text-[var(--text)] mt-1 tabular-nums">
            {summary.reviewAnsweredCount}
            <span className="text-sm text-[var(--text-muted)]">/{summary.reviewTotalCount}</span>
          </div>
        </div>
      </div>

      {/* 7 Weekly Review Questions */}
      <div className="space-y-4">
        {WEEKLY_REVIEW_PROMPTS.map((prompt) => {
          const val = review?.answers[prompt.id] ?? '';
          return (
            <article key={prompt.id} className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-medium text-[var(--accent)] tabular-nums">
                  {prompt.numberLabel}
                </span>
                <label
                  htmlFor={`wr-${prompt.id}`}
                  className="font-editorial text-xl sm:text-2xl text-[var(--text)] leading-snug"
                >
                  {prompt.question}
                </label>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{prompt.hint}</p>
              <textarea
                id={`wr-${prompt.id}`}
                rows={4}
                value={val}
                onChange={(e) => saveWeeklyReviewAnswer(selectedWeek, prompt.id, e.target.value)}
                placeholder="Write honestly — you can always return and edit later…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-3 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
              />
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <SaveStatusBadge />
        {!isCompleted ? (
          <Button variant="primary" onClick={() => completeWeeklyReview(selectedWeek)}>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Mark weekly review complete (+30 XP)
          </Button>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">
            Completed {review?.completedAt ? formatTimestamp(review.completedAt) : ''}. Edits
            continue to save automatically.
          </span>
        )}
      </div>

      {/* Review history */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <h2 className="font-editorial text-2xl text-[var(--text)]">Review history</h2>
        {history.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Your saved weekly reviews will appear here so you can revisit and edit them anytime.
          </p>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-3">
            {history.map((item) => {
              const answered = WEEKLY_REVIEW_PROMPTS.filter(
                (p) => item.answers[p.id]?.trim()
              ).length;
              const isSelected = item.weekStart === selectedWeek;
              return (
                <li key={item.weekStart}>
                  <button
                    type="button"
                    onClick={() => setSelectedWeek(item.weekStart)}
                    className={`w-full text-left surface-card rounded-2xl p-4 transition-colors ${
                      isSelected ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--text)]">
                        {formatWeekRange(item.weekStart)}
                      </span>
                      {item.completed ? (
                        <span className="text-[11px] font-medium text-[var(--success)]">
                          Completed
                        </span>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">In progress</span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {answered}/{WEEKLY_REVIEW_PROMPTS.length} answered · Updated{' '}
                      {formatTimestamp(item.updatedAt)}
                    </p>
                    {item.answers['wr_7']?.trim() && (
                      <p className="mt-2 text-xs text-[var(--text-secondary)] line-clamp-2">
                        Next priority: {item.answers['wr_7']}
                      </p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
