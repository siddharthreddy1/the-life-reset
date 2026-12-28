import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Copy,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CONSTRAINT_EXAMPLES } from '../content/prompts';
import {
  compileBlueprintFromReflections,
  formatBlueprintAsText,
} from '../lib/progress';
import { formatLongDate, toLocalDateString } from '../lib/dates';
import { Button, buttonClasses } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';

export function BlueprintPage() {
  const { data, updateBlueprint, compileBlueprint, notify } = useApp();
  const { blueprint, profile } = data;

  const [leverInput, setLeverInput] = useState('');
  const [constraintInput, setConstraintInput] = useState('');
  const [compileDialogOpen, setCompileDialogOpen] = useState(false);
  const [copyDialogOpen, setCopyDialogOpen] = useState(false);

  const compiledPreview = compileBlueprintFromReflections(data.reflections);
  const hasExistingContent = Boolean(
    blueprint.antiVision.trim() ||
      blueprint.vision.trim() ||
      blueprint.yearlyMission.trim() ||
      blueprint.monthlyProject.trim() ||
      blueprint.dailyLevers.length > 0
  );
  const hasReflectionSources = Boolean(
    compiledPreview.antiVision ||
      compiledPreview.vision ||
      compiledPreview.yearlyMission ||
      compiledPreview.monthlyProject ||
      compiledPreview.dailyLevers.length > 0
  );

  const shareText = formatBlueprintAsText(blueprint, profile.nickname);

  const handleBuildClick = () => {
    if (!hasReflectionSources) {
      notify(
        'No synthesis or summary answers found yet. Complete a few prompts in My Reset first, or write directly in the cards below.',
        'warning'
      );
      return;
    }
    if (hasExistingContent) {
      setCompileDialogOpen(true);
    } else {
      const count = compileBlueprint('fill-blanks');
      notify(
        count > 0
          ? `Pulled ${count} section${count === 1 ? '' : 's'} from your reflections.`
          : 'No new blank fields were filled.',
        'success'
      );
    }
  };

  const handleAddLever = () => {
    const val = leverInput.trim();
    if (!val) return;
    updateBlueprint({ dailyLevers: [...blueprint.dailyLevers, val] });
    setLeverInput('');
  };

  const handleRemoveLever = (index: number) => {
    updateBlueprint({
      dailyLevers: blueprint.dailyLevers.filter((_, i) => i !== index),
    });
  };

  const handleUpdateLever = (index: number, value: string) => {
    updateBlueprint({
      dailyLevers: blueprint.dailyLevers.map((item, i) => (i === index ? value : item)),
    });
  };

  const handleAddConstraint = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    if (blueprint.constraints.includes(cleaned)) return;
    updateBlueprint({ constraints: [...blueprint.constraints, cleaned] });
    setConstraintInput('');
  };

  const handleRemoveConstraint = (index: number) => {
    updateBlueprint({
      constraints: blueprint.constraints.filter((_, i) => i !== index),
    });
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      notify('Blueprint summary copied to clipboard.', 'success');
      setCopyDialogOpen(false);
    } catch {
      notify('Clipboard unavailable — please select and copy the text manually.', 'warning');
    }
  };

  const incompleteCount = [
    blueprint.antiVision.trim(),
    blueprint.vision.trim(),
    blueprint.yearlyMission.trim(),
    blueprint.monthlyProject.trim(),
    blueprint.dailyLevers.length > 0 ? 'ok' : '',
    blueprint.constraints.length > 0 ? 'ok' : '',
  ].filter((x) => !x).length;

  return (
    <div className="space-y-7 animate-soft-in">
      {/* Print-only editorial header */}
      <div className="print-only mb-6 border-b-2 border-[#7a5c28] pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-[9pt] uppercase tracking-[0.2em] text-[#7a5c28] font-semibold">
              THE LIFE RESET · 2027
            </p>
            <h1 className="font-editorial text-[24pt] text-[#171817] mt-1">
              {profile.nickname?.trim()
                ? `${profile.nickname.trim()}'s Life Blueprint`
                : 'My Life Blueprint'}
            </h1>
          </div>
          <p className="text-[9pt] text-[#5b5852]">
            Printed {formatLongDate(toLocalDateString())}
          </p>
        </div>
      </div>

      {/* Screen header */}
      <header className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Life as a Game · Personal Compass
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            Life Blueprint
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Your own words, organized into six clear cards. Blank fields stay blank until you write
            them — nothing is invented or interpreted.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SaveStatusBadge />
          <Button size="sm" variant="primary" onClick={handleBuildClick}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Build my life blueprint
          </Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print / PDF
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setCopyDialogOpen(true)}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy summary
          </Button>
        </div>
      </header>

      {/* Completion status note */}
      {incompleteCount > 0 && (
        <div className="no-print rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text)]">{incompleteCount}</strong> of 6 blueprint cards
            need your words. Click &ldquo;Build my life blueprint&rdquo; to pull from your
            reflections, or edit any card directly.
          </p>
          <Link
            to="/reset?phase=evening"
            className="text-xs font-medium text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
          >
            Open Evening synthesis
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Six blueprint cards */}
      <div className="grid md:grid-cols-2 gap-5 print-blueprint-grid">
        {/* 1. Anti-vision */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--border-strong)] flex flex-col gap-3 print-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                01 · What to avoid drifting toward
              </p>
              <label htmlFor="bp-anti-vision" className="block font-editorial text-2xl text-[var(--text)] mt-0.5">
                Anti-vision
              </label>
            </div>
            {!blueprint.antiVision.trim() && (
              <Link
                to="/reset?q=c_q3"
                className="no-print text-[11px] text-[var(--accent)] hover:underline shrink-0"
              >
                Incomplete · Fill in Reset
              </Link>
            )}
          </div>
          <textarea
            id="bp-anti-vision"
            rows={4}
            value={blueprint.antiVision}
            onChange={(e) => updateBlueprint({ antiVision: e.target.value })}
            placeholder="The future you refuse to drift into…"
            className="no-print w-full flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
          />
          <p className="print-only text-[10.5pt] leading-relaxed whitespace-pre-wrap text-[#171817]">
            {blueprint.antiVision.trim() || 'Not yet written.'}
          </p>
        </section>

        {/* 2. Vision */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--accent)] flex flex-col gap-3 print-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                02 · How you want to win
              </p>
              <label htmlFor="bp-vision" className="block font-editorial text-2xl text-[var(--text)] mt-0.5">
                Vision
              </label>
            </div>
            {!blueprint.vision.trim() && (
              <Link
                to="/reset?q=c_q4"
                className="no-print text-[11px] text-[var(--accent)] hover:underline shrink-0"
              >
                Incomplete · Fill in Reset
              </Link>
            )}
          </div>
          <textarea
            id="bp-vision"
            rows={4}
            value={blueprint.vision}
            onChange={(e) => updateBlueprint({ vision: e.target.value })}
            placeholder="The future you are building toward…"
            className="no-print w-full flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
          />
          <p className="print-only text-[10.5pt] leading-relaxed whitespace-pre-wrap text-[#171817]">
            {blueprint.vision.trim() || 'Not yet written.'}
          </p>
        </section>

        {/* 3. One-year mission */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--accent)]/70 flex flex-col gap-3 print-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                03 · Main mission
              </p>
              <label htmlFor="bp-yearly" className="block font-editorial text-2xl text-[var(--text)] mt-0.5">
                One-year mission
              </label>
            </div>
            {!blueprint.yearlyMission.trim() && (
              <Link
                to="/reset?q=c_q5"
                className="no-print text-[11px] text-[var(--accent)] hover:underline shrink-0"
              >
                Incomplete · Fill in Reset
              </Link>
            )}
          </div>
          <textarea
            id="bp-yearly"
            rows={4}
            value={blueprint.yearlyMission}
            onChange={(e) => updateBlueprint({ yearlyMission: e.target.value })}
            placeholder="What meaningful change over the next year shows you are moving forward?"
            className="no-print w-full flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
          />
          <p className="print-only text-[10.5pt] leading-relaxed whitespace-pre-wrap text-[#171817]">
            {blueprint.yearlyMission.trim() || 'Not yet written.'}
          </p>
        </section>

        {/* 4. One-month project */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--success)] flex flex-col gap-3 print-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--success)]">
                04 · Boss fight / major project
              </p>
              <label htmlFor="bp-monthly" className="block font-editorial text-2xl text-[var(--text)] mt-0.5">
                One-month project
              </label>
            </div>
            {!blueprint.monthlyProject.trim() && (
              <Link
                to="/reset?q=c_q6"
                className="no-print text-[11px] text-[var(--accent)] hover:underline shrink-0"
              >
                Incomplete · Fill in Reset
              </Link>
            )}
          </div>
          <textarea
            id="bp-monthly"
            rows={4}
            value={blueprint.monthlyProject}
            onChange={(e) => updateBlueprint({ monthlyProject: e.target.value })}
            placeholder="One concrete thing you will learn, build, or accomplish in the next month…"
            className="no-print w-full flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
          />
          <p className="print-only text-[10.5pt] leading-relaxed whitespace-pre-wrap text-[#171817]">
            {blueprint.monthlyProject.trim() || 'Not yet written.'}
          </p>
        </section>

        {/* 5. Daily levers */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--success)]/70 flex flex-col gap-4 print-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--success)]">
                05 · Daily quests
              </p>
              <h2 className="font-editorial text-2xl text-[var(--text)] mt-0.5">Daily levers</h2>
            </div>
            {blueprint.dailyLevers.length === 0 && (
              <Link
                to="/reset?q=c_q7"
                className="no-print text-[11px] text-[var(--accent)] hover:underline shrink-0"
              >
                Incomplete · Fill in Reset
              </Link>
            )}
          </div>

          <p className="no-print text-xs text-[var(--text-muted)] -mt-2">
            Two or three repeatable actions you can schedule most days.
          </p>

          {blueprint.dailyLevers.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] italic">No daily levers added yet.</p>
          ) : (
            <ul className="space-y-2">
              {blueprint.dailyLevers.map((lever, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={lever}
                    aria-label={`Daily lever ${idx + 1}`}
                    onChange={(e) => handleUpdateLever(idx, e.target.value)}
                    className="no-print flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-sm focus:border-[var(--accent)]"
                  />
                  <span className="print-only text-[10.5pt] text-[#171817]">{lever}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveLever(idx)}
                    aria-label={`Remove daily lever ${idx + 1}`}
                    className="no-print rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="no-print flex gap-2 mt-auto pt-1">
            <label htmlFor="add-lever" className="sr-only">
              Add a daily lever
            </label>
            <input
              id="add-lever"
              type="text"
              value={leverInput}
              onChange={(e) => setLeverInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddLever();
                }
              }}
              placeholder="Add a repeatable daily action…"
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
            />
            <Button size="sm" variant="secondary" onClick={handleAddLever} disabled={!leverInput.trim()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </Button>
          </div>
        </section>

        {/* 6. Constraints */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 border-t-2 border-t-[var(--border-strong)] flex flex-col gap-4 print-card">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              06 · Game rules
            </p>
            <h2 className="font-editorial text-2xl text-[var(--text)] mt-0.5">Constraints</h2>
            <p className="no-print text-xs text-[var(--text-muted)] mt-1">
              What you refuse to sacrifice while pursuing your mission.
            </p>
          </div>

          {blueprint.constraints.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] italic">No constraints added yet.</p>
          ) : (
            <ul className="space-y-2">
              {blueprint.constraints.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-sm"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveConstraint(idx)}
                    aria-label={`Remove constraint ${item}`}
                    className="no-print rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="no-print space-y-2.5 mt-auto pt-1">
            <div className="flex gap-2">
              <label htmlFor="add-constraint" className="sr-only">
                Add a constraint
              </label>
              <input
                id="add-constraint"
                type="text"
                value={constraintInput}
                onChange={(e) => setConstraintInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddConstraint(constraintInput);
                  }
                }}
                placeholder="Write a boundary you won't cross…"
                className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleAddConstraint(constraintInput)}
                disabled={!constraintInput.trim()}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </Button>
            </div>

            <div>
              <p className="text-[11px] text-[var(--text-muted)] mb-1.5">
                Optional examples (click to add only if true for you):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CONSTRAINT_EXAMPLES.filter((ex) => !blueprint.constraints.includes(ex)).map(
                  (example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => handleAddConstraint(example)}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition-colors"
                    >
                      + {example}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="no-print rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
            Turn clarity into action
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Turn your daily levers and monthly project into real daily quests in Daily Missions.
          </p>
        </div>
        <Link to="/missions" className={`${buttonClasses({ variant: 'primary' })} shrink-0`}>
          Open Daily Missions
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="print-only mt-8 pt-3 border-t border-[#d8d3c8] text-[8.5pt] text-[#5b5852]">
        Saved locally with THE LIFE RESET — 2027. Inspired by Dan Koe&apos;s article, &ldquo;How to
        fix your entire life in 1 day&rdquo;.
      </div>

      {/* Compile choice dialog */}
      <Dialog
        open={compileDialogOpen}
        onClose={() => setCompileDialogOpen(false)}
        title="Build from your reflections"
        description="You already have text in some blueprint cards. Choose how to pull in your latest reflection answers."
        footer={
          <>
            <Button variant="quiet" onClick={() => setCompileDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const count = compileBlueprint('overwrite-matching');
                setCompileDialogOpen(false);
                notify(
                  `Updated ${count} section${count === 1 ? '' : 's'} from your reflections.`,
                  'success'
                );
              }}
            >
              Replace matching fields
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const count = compileBlueprint('fill-blanks');
                setCompileDialogOpen(false);
                notify(
                  count > 0
                    ? `Filled ${count} blank section${count === 1 ? '' : 's'} from your reflections.`
                    : 'All matching sections already have your text.',
                  'success'
                );
              }}
            >
              Fill blank fields only
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          We only copy answers you wrote in Morning summaries and Evening synthesis. Your
          constraints are never overwritten.
        </p>
      </Dialog>

      {/* Shareable text preview dialog */}
      <Dialog
        open={copyDialogOpen}
        onClose={() => setCopyDialogOpen(false)}
        title="Copy shareable text summary"
        description="Nothing is shared anywhere automatically. Review the text below before copying."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <Button variant="quiet" onClick={() => setCopyDialogOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={handleCopySummary}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy to clipboard
            </Button>
          </>
        }
      >
        <textarea
          readOnly
          rows={14}
          aria-label="Blueprint text summary"
          value={shareText}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4 text-xs sm:text-sm font-mono leading-relaxed text-[var(--text)]"
        />
      </Dialog>
    </div>
  );
}
