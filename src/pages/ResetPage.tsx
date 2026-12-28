import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  FastForward,
  Lightbulb,
  List,
  Map,
  PauseCircle,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OPENING_COPY,
  RESET_PROMPTS,
  RESET_SECTIONS,
  type ResetPrompt,
} from '../content/prompts';
import { calculateReflectionProgress, calculateSectionProgress } from '../lib/progress';
import { Button, buttonClasses } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';
import { Dialog } from '../components/ui/Dialog';

export function ResetPage() {
  const { data, setReflectionAnswer, toggleReflectionSkipped } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [hintOpen, setHintOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);

  const initialIndex = useMemo(() => {
    const qParam = searchParams.get('q');
    if (qParam) {
      const idx = RESET_PROMPTS.findIndex((p) => p.id === qParam);
      if (idx >= 0) return idx;
    }
    const phaseParam = searchParams.get('phase');
    if (phaseParam === 'evening') {
      const idx = RESET_PROMPTS.findIndex((p) => p.phase === 'evening');
      if (idx >= 0) return idx;
    }
    // Otherwise land on first unanswered & unskipped prompt, or 0.
    const firstOpen = RESET_PROMPTS.findIndex((p) => {
      const entry = data.reflections[p.id];
      return !entry?.answer?.trim() && !entry?.skipped;
    });
    return firstOpen >= 0 ? firstOpen : 0;
    // Run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Respect explicit URL query parameter updates (e.g. clicking "Open evening synthesis" or Blueprint jump links)
  useEffect(() => {
    const qParam = searchParams.get('q');
    const phaseParam = searchParams.get('phase');
    if (qParam) {
      const idx = RESET_PROMPTS.findIndex((p) => p.id === qParam);
      if (idx >= 0) setCurrentIndex(idx);
    } else if (phaseParam === 'evening') {
      const idx = RESET_PROMPTS.findIndex((p) => p.phase === 'evening');
      if (idx >= 0) setCurrentIndex(idx);
    } else if (phaseParam === 'morning') {
      setCurrentIndex(0);
    }
  }, [searchParams]);

  const currentPrompt: ResetPrompt = RESET_PROMPTS[currentIndex];
  const currentSection = RESET_SECTIONS.find((s) => s.id === currentPrompt.sectionId)!;
  const entry = data.reflections[currentPrompt.id];
  const answer = entry?.answer ?? '';
  const isSkipped = Boolean(entry?.skipped && !answer.trim());

  const totalProgress = calculateReflectionProgress(data.reflections);
  const morningProgress = calculateReflectionProgress(data.reflections, 'morning');
  const eveningProgress = calculateReflectionProgress(data.reflections, 'evening');

  const isFirstOfSection =
    currentIndex === 0 || RESET_PROMPTS[currentIndex - 1].sectionId !== currentPrompt.sectionId;
  const isLastMorning =
    currentPrompt.phase === 'morning' &&
    RESET_PROMPTS[currentIndex + 1]?.phase === 'evening';
  const isVeryLast = currentIndex === RESET_PROMPTS.length - 1;

  const goToIndex = (index: number) => {
    const bounded = Math.min(RESET_PROMPTS.length - 1, Math.max(0, index));
    setCurrentIndex(bounded);
    setHintOpen(false);
    setOverviewOpen(false);
    setSearchParams({ q: RESET_PROMPTS[bounded].id }, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSkipToggle = () => {
    toggleReflectionSkipped(currentPrompt.id);
    if (!isSkipped && !isVeryLast) {
      goToIndex(currentIndex + 1);
    }
  };

  return (
    <div className="space-y-6 animate-soft-in">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Guided Reflection
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            My Reset
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            {totalProgress.answered === 0 && totalProgress.skipped === 0
              ? OPENING_COPY
              : 'Pick up where you are. A pause never erases your progress.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SaveStatusBadge />
          <Button size="sm" variant="secondary" onClick={() => setOverviewOpen(true)}>
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            All prompts
          </Button>
          <Button size="sm" variant="quiet" onClick={() => setPauseModalOpen(true)}>
            <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Pause
          </Button>
        </div>
      </header>

      {/* Overall progress */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[var(--text)] font-medium">
            <span>
              {totalProgress.answered} of {totalProgress.total} answered
            </span>
            {totalProgress.skipped > 0 && (
              <span className="text-[var(--text-muted)] font-normal">
                · {totalProgress.skipped} skipped for now
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Morning {morningProgress.answered}/{morningProgress.total} · Evening{' '}
            {eveningProgress.answered}/{eveningProgress.total}
          </span>
        </div>
        <ProgressBar
          value={totalProgress.answered}
          max={totalProgress.total}
          showSkipped={totalProgress.skipped}
          label={`Reflection progress: ${totalProgress.answered} answered, ${totalProgress.skipped} skipped of ${totalProgress.total}`}
          tone="success"
        />
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Desktop section rail */}
        <aside aria-label="Reset sections" className="hidden lg:block space-y-2 sticky top-6">
          {RESET_SECTIONS.map((sec, idx) => {
            const secProg = calculateSectionProgress(data.reflections, sec.id);
            const active = sec.id === currentPrompt.sectionId;
            const firstIdx = RESET_PROMPTS.findIndex((p) => p.sectionId === sec.id);
            return (
              <div key={sec.id}>
                {/* Phase B bridge between Morning A3 and Evening C */}
                {idx === 3 && (
                  <Link
                    to="/timeline"
                    className="mb-2 flex items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Sun className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      Phase B · Day Timeline
                    </span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => goToIndex(firstIdx)}
                  className={`w-full text-left rounded-xl border px-3.5 py-3 transition-colors ${
                    active
                      ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] font-medium">
                    {sec.subtitle}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-[var(--text)]">{sec.title}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>
                      {secProg.answered}/{secProg.total} answered
                      {secProg.skipped > 0 ? ` · ${secProg.skipped} skipped` : ''}
                    </span>
                    <span>{sec.estimatedLabel}</span>
                  </div>
                </button>
              </div>
            );
          })}

          <Link
            to="/blueprint"
            className="mt-3 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)]/40 hover:text-[var(--text)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Map className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              Life Blueprint
            </span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </aside>

        {/* Active prompt card */}
        <section className="space-y-4 min-w-0">
          {/* Mobile section switcher */}
          <div className="lg:hidden flex flex-wrap items-center gap-2 pb-1">
            {RESET_SECTIONS.map((sec) => {
              const active = sec.id === currentPrompt.sectionId;
              const firstIdx = RESET_PROMPTS.findIndex((p) => p.sectionId === sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => goToIndex(firstIdx)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {sec.title}
                </button>
              );
            })}
          </div>

          {isFirstOfSection && (
            <div className="rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-5 py-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                {currentSection.subtitle} · {currentSection.estimatedLabel}
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                {currentSection.intro}
              </p>
            </div>
          )}

          <article className="surface-card rounded-2xl p-5 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <span className="font-medium text-[var(--accent)] uppercase tracking-[0.14em]">
                  {currentSection.title}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentPrompt.isSummary
                    ? 'Summary'
                    : `Prompt ${currentPrompt.numberLabel}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Step {currentIndex + 1} of {RESET_PROMPTS.length}
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{currentPrompt.estimatedMinutes}{' '}
                min
              </span>
            </div>

            <div>
              <label
                htmlFor="reflection-answer"
                className="block font-editorial text-2xl sm:text-3xl leading-[1.28] text-[var(--text)]"
              >
                {currentPrompt.question}
              </label>

              {isSkipped && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-sunken)] border border-[var(--border)] px-3 py-1 text-xs text-[var(--text-muted)]">
                  Skipped for now — write whenever you&apos;re ready.
                </p>
              )}
            </div>

            <div>
              <textarea
                id="reflection-answer"
                value={answer}
                onChange={(e) => setReflectionAnswer(currentPrompt.id, e.target.value)}
                rows={currentPrompt.isSummary ? 6 : 8}
                placeholder={
                  currentPrompt.placeholder ??
                  'Write honestly in your own words. There is no right answer here…'
                }
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-4 py-3.5 text-base leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y min-h-[190px]"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  {answer.trim()
                    ? `${answer.trim().split(/\s+/).length} words`
                    : 'Take your time — even one sentence counts.'}
                </span>
                <SaveStatusBadge compact />
              </div>
            </div>

            {/* Expandable optional writing hint */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/60">
              <button
                type="button"
                onClick={() => setHintOpen((v) => !v)}
                aria-expanded={hintOpen}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Lightbulb className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Optional writing hint
                </span>
                {hintOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
              {hintOpen && (
                <div className="border-t border-[var(--border)] px-4 py-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentPrompt.hint}
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={currentIndex === 0}
                  onClick={() => goToIndex(currentIndex - 1)}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                <Button variant="quiet" onClick={handleSkipToggle}>
                  <FastForward className="h-4 w-4" aria-hidden="true" />
                  {isSkipped ? 'Unskip' : 'Skip for now'}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isLastMorning && (
                  <Link to="/timeline" className={buttonClasses({ variant: 'secondary' })}>
                    <Sun className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    Day checkpoints
                  </Link>
                )}
                {!isVeryLast ? (
                  <Button variant="primary" onClick={() => goToIndex(currentIndex + 1)}>
                    Next prompt
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Link to="/blueprint" className={buttonClasses({ variant: 'primary' })}>
                    Build my Life Blueprint
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </article>

          {/* Daytime bridge reminder after finishing Morning */}
          {isLastMorning && (
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                  End of morning phase
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Take a break. Notice automatic habits using the Day Timeline checkpoints, then
                  return for Evening synthesis whenever you&apos;re ready.
                </p>
              </div>
              <Link to="/timeline" className={`${buttonClasses({ size: 'sm', variant: 'secondary' })} shrink-0`}>
                Open Day Timeline
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* All prompts overview dialog */}
      <Dialog
        open={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        title="All reflection prompts"
        description="Jump to any question to write, revisit, or revise."
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-6">
          {RESET_SECTIONS.map((sec) => {
            const items = RESET_PROMPTS.filter((p) => p.sectionId === sec.id);
            return (
              <div key={sec.id} className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {sec.subtitle} — {sec.title}
                </div>
                <ul className="space-y-1.5">
                  {items.map((p) => {
                    const idx = RESET_PROMPTS.findIndex((x) => x.id === p.id);
                    const rec = data.reflections[p.id];
                    const hasAns = Boolean(rec?.answer?.trim());
                    const skipped = Boolean(rec?.skipped && !hasAns);
                    const isActive = idx === currentIndex;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => goToIndex(idx)}
                          className={`w-full flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            isActive
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          {hasAns ? (
                            <CheckCircle2
                              className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                skipped ? 'text-[var(--text-muted)]' : 'text-[var(--border-strong)]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-[var(--text)] leading-snug">{p.question}</p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {hasAns
                                ? 'Answered'
                                : skipped
                                ? 'Skipped for now'
                                : 'Not yet answered'}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Dialog>

      {/* Pause modal */}
      <Dialog
        open={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        title="Paused safely on this device"
        description="A pause doesn't erase your progress."
        footer={
          <>
            <Link
              to="/timeline"
              onClick={() => setPauseModalOpen(false)}
              className={buttonClasses({ variant: 'secondary' })}
            >
              Open Day Timeline
            </Link>
            <Button variant="primary" onClick={() => setPauseModalOpen(false)}>
              Keep writing
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            You&apos;ve answered <strong className="text-[var(--text)]">{totalProgress.answered}</strong>{' '}
            of <strong className="text-[var(--text)]">{totalProgress.total}</strong> prompts so far.
            Your text is saved automatically in this browser.
          </p>
          <p>
            Whenever you come back, My Reset will reopen right where you left off. Consider
            exporting a JSON backup in{' '}
            <Link to="/settings" className="text-[var(--accent)] underline underline-offset-4">
              Settings & Backup
            </Link>{' '}
            when you finish a major session.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
