import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Circle,
  Clock,
  Footprints,
  Plus,
  RotateCcw,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAYTIME_INTRO, WALK_PROMPTS } from '../content/prompts';
import { addDays, formatLongDate, toLocalDateString } from '../lib/dates';
import { Button, buttonClasses } from '../components/ui/Button';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';
import { Dialog } from '../components/ui/Dialog';

export function TimelinePage() {
  const {
    data,
    ensureCheckpointsForDate,
    updateCheckpoint,
    setCheckpointStatus,
    addCustomCheckpoint,
    deleteCheckpoint,
    setReflectionAnswer,
    updateProfile,
    notify,
  } = useApp();

  const today = toLocalDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [addingOpen, setAddingOpen] = useState(false);
  const [newTime, setNewTime] = useState('16:00');
  const [newPrompt, setNewPrompt] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    ensureCheckpointsForDate(selectedDate);
  }, [selectedDate, ensureCheckpointsForDate]);

  const dayCheckpoints = useMemo(() => {
    return data.checkpoints
      .filter((c) => c.date === selectedDate)
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [data.checkpoints, selectedDate]);

  const completedCount = dayCheckpoints.filter((c) => c.status === 'completed').length;
  const skippedCount = dayCheckpoints.filter((c) => c.status === 'skipped').length;

  // Optional in-tab notification check (only when user explicitly enabled reminders)
  useEffect(() => {
    if (
      !data.profile.remindersEnabled ||
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return;
    }

    const firedKey = 'the-life-reset:fired-reminders';
    const interval = window.setInterval(() => {
      const now = new Date();
      const currentDate = toLocalDateString(now);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      let fired: string[] = [];
      try {
        fired = JSON.parse(sessionStorage.getItem(firedKey) ?? '[]');
      } catch {
        fired = [];
      }

      const matches = data.checkpoints.filter(
        (cp) => cp.date === currentDate && cp.status === 'pending' && cp.time === hhmm
      );
      for (const cp of matches) {
        const token = `${currentDate}:${cp.id}:${hhmm}`;
        if (!fired.includes(token)) {
          new Notification('THE LIFE RESET — Checkpoint', {
            body: cp.prompt,
          });
          fired.push(token);
        }
      }
      try {
        sessionStorage.setItem(firedKey, JSON.stringify(fired.slice(-30)));
      } catch {
        // Ignore sessionStorage errors
      }
    }, 30000);

    return () => window.clearInterval(interval);
  }, [data.profile.remindersEnabled, data.checkpoints]);

  const handleToggleReminders = async () => {
    if (notificationPermission === 'unsupported') {
      notify('Browser notifications are not supported in this browser.', 'warning');
      return;
    }
    if (data.profile.remindersEnabled) {
      updateProfile({ remindersEnabled: false });
      notify('Checkpoint reminders turned off.', 'neutral');
      return;
    }
    if (Notification.permission === 'granted') {
      updateProfile({ remindersEnabled: true });
      notify('In-tab reminders enabled.', 'success');
      return;
    }
    if (Notification.permission === 'denied') {
      notify(
        'Notifications are blocked in your browser settings. You can still use checkpoints normally.',
        'warning'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        updateProfile({ remindersEnabled: true });
        notify('In-tab reminders enabled.', 'success');
      } else {
        notify('Reminders stay off — checkpoints work completely without them.', 'neutral');
      }
    } catch {
      notify('Could not request notification permission.', 'warning');
    }
  };

  const handleAddCheckpoint = () => {
    if (!newPrompt.trim()) return;
    addCustomCheckpoint(selectedDate, newTime, newPrompt);
    setNewPrompt('');
    setAddingOpen(false);
  };

  return (
    <div className="space-y-8 animate-soft-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Phase B · Break Autopilot
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            Day Timeline
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {DAYTIME_INTRO}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SaveStatusBadge />
          <Button size="sm" variant="secondary" onClick={() => setAddingOpen(true)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add checkpoint
          </Button>
        </div>
      </header>

      {/* Date switcher + reminder opt-in */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 surface-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
          >
            Prev
          </Button>
          <div className="flex items-center gap-2">
            <label htmlFor="timeline-date" className="sr-only">
              Select checkpoint date
            </label>
            <input
              id="timeline-date"
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-3 py-1.5 text-sm"
            />
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
          >
            Next
          </Button>
          {selectedDate !== today && (
            <Button size="sm" variant="quiet" onClick={() => setSelectedDate(today)}>
              Today
            </Button>
          )}
          <span className="text-xs text-[var(--text-muted)] ml-1">
            {formatLongDate(selectedDate)} · {completedCount} completed
            {skippedCount > 0 ? `, ${skippedCount} skipped` : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={handleToggleReminders}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors shrink-0 self-start md:self-auto"
        >
          {data.profile.remindersEnabled && notificationPermission === 'granted' ? (
            <>
              <Bell className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              Reminders on (tab open)
            </>
          ) : (
            <>
              <BellOff className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              Enable optional reminders
            </>
          )}
        </button>
      </div>

      {/* Honest reminder note */}
      <p className="text-xs text-[var(--text-muted)] -mt-5 px-1">
        Complete checkpoints late or out of order — there is no penalty. Browser reminders are
        optional and only fire while this app tab remains open.
      </p>

      {/* Checkpoints timeline */}
      <ol className="space-y-4">
        {dayCheckpoints.map((cp) => {
          const isCompleted = cp.status === 'completed';
          const isSkipped = cp.status === 'skipped';

          return (
            <li
              key={cp.id}
              className={`surface-card rounded-2xl p-5 sm:p-6 transition-colors ${
                isCompleted
                  ? 'border-[var(--success)]/40'
                  : isSkipped
                  ? 'opacity-80'
                  : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Editable time */}
                <div className="flex items-center gap-2 sm:w-32 shrink-0">
                  <Clock className="h-4 w-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <label htmlFor={`time-${cp.id}`} className="sr-only">
                    Checkpoint time
                  </label>
                  <input
                    id={`time-${cp.id}`}
                    type="time"
                    value={cp.time}
                    onChange={(e) => updateCheckpoint(cp.id, { time: e.target.value })}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-2.5 py-1.5 text-sm font-medium tabular-nums"
                  />
                </div>

                {/* Prompt & Answer */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <label
                      htmlFor={`answer-${cp.id}`}
                      className="font-editorial text-lg sm:text-xl text-[var(--text)] leading-snug"
                    >
                      {cp.prompt}
                    </label>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border shrink-0 ${
                        isCompleted
                          ? 'border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]'
                          : isSkipped
                          ? 'border-[var(--border-strong)] bg-[var(--surface-sunken)] text-[var(--text-muted)]'
                          : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : isSkipped ? (
                        <SkipForward className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Circle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {isCompleted ? 'Completed' : isSkipped ? 'Skipped' : 'Pending'}
                    </span>
                  </div>

                  <textarea
                    id={`answer-${cp.id}`}
                    rows={3}
                    value={cp.answer}
                    onChange={(e) => updateCheckpoint(cp.id, { answer: e.target.value })}
                    placeholder="Pause and jot a quick, honest note…"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {!isCompleted ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setCheckpointStatus(cp.id, 'completed')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Mark complete
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setCheckpointStatus(cp.id, 'pending')}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Reopen
                        </Button>
                      )}
                      {!isSkipped && !isCompleted && (
                        <Button
                          size="sm"
                          variant="quiet"
                          onClick={() => setCheckpointStatus(cp.id, 'skipped')}
                        >
                          Skip for now
                        </Button>
                      )}
                      {isSkipped && (
                        <Button
                          size="sm"
                          variant="quiet"
                          onClick={() => setCheckpointStatus(cp.id, 'pending')}
                        >
                          Restore
                        </Button>
                      )}
                    </div>

                    {cp.isCustom && (
                      <Button
                        size="sm"
                        variant="quiet"
                        onClick={() => setDeleteTargetId(cp.id)}
                        aria-label="Delete custom checkpoint"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Optional walk / quiet moment prompts */}
      <section className="space-y-4 pt-4 border-t border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Footprints className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-editorial text-2xl text-[var(--text)]">
              Optional walk &amp; quiet moment prompts
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Use these away from screens if you take a short walk, then capture any thoughts here.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {WALK_PROMPTS.map((wp) => {
            const val = data.reflections[wp.id]?.answer ?? '';
            return (
              <div key={wp.id} className="surface-card rounded-2xl p-5 flex flex-col gap-3">
                <label
                  htmlFor={wp.id}
                  className="font-editorial text-lg text-[var(--text)] leading-snug"
                >
                  {wp.prompt}
                </label>
                <p className="text-xs text-[var(--text-muted)]">{wp.hint}</p>
                <textarea
                  id={wp.id}
                  rows={3}
                  value={val}
                  onChange={(e) => setReflectionAnswer(wp.id, e.target.value)}
                  placeholder="Optional reflection…"
                  className="mt-auto w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Link to evening synthesis */}
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
            Next phase
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Ready to gather what you noticed today? Continue into Evening synthesis.
          </p>
        </div>
        <Link to="/reset?phase=evening" className={`${buttonClasses({ variant: 'primary' })} shrink-0`}>
          Open Evening synthesis
        </Link>
      </div>

      {/* Add custom checkpoint dialog */}
      <Dialog
        open={addingOpen}
        onClose={() => setAddingOpen(false)}
        title="Add a custom checkpoint"
        description={`Scheduled for ${formatLongDate(selectedDate)}.`}
        footer={
          <>
            <Button variant="quiet" onClick={() => setAddingOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!newPrompt.trim()}
              onClick={handleAddCheckpoint}
            >
              Add checkpoint
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="new-cp-time" className="block text-sm font-medium mb-1.5">
              Time
            </label>
            <input
              id="new-cp-time"
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-cp-prompt" className="block text-sm font-medium mb-1.5">
              Reflection question
            </label>
            <textarea
              id="new-cp-prompt"
              rows={3}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="What do you want to pause and ask yourself?"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm resize-y"
            />
          </div>
        </div>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        title="Remove custom checkpoint?"
        description="This will remove the checkpoint and any note saved inside it."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteTargetId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTargetId) deleteCheckpoint(deleteTargetId);
                setDeleteTargetId(null);
              }}
            >
              Remove
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          This cannot be undone, though you can always add a new checkpoint later.
        </p>
      </Dialog>
    </div>
  );
}
