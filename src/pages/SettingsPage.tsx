import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Download,
  ExternalLink,
  Printer,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRIVACY_COPY, SOURCE_ATTRIBUTION } from '../content/prompts';
import {
  buildBackupEnvelope,
  getBackupFilename,
  parseAndValidateBackupJson,
  type ParsedBackup,
} from '../lib/storage';
import { formatTimestamp } from '../lib/dates';
import type { ThemeMode } from '../types/app';
import { Button, buttonClasses } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';

const AVAILABILITY_OPTIONS = [
  '15–30 min / day',
  '30–60 min / day',
  '1–2 hours / day',
  'Flexible / weekends',
];

export function SettingsPage() {
  const {
    data,
    updateProfile,
    setTheme,
    replaceAllData,
    mergeBackupData,
    resetAllData,
    notify,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<ParsedBackup | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');

  const handleExport = () => {
    try {
      const envelope = buildBackupEnvelope(data);
      const json = JSON.stringify(envelope, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = getBackupFilename();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify('Backup exported', 'success');
    } catch {
      notify('Could not export backup. Please try again.', 'error');
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseAndValidateBackupJson(text);
      if (!result.ok) {
        setImportError(result.error);
        setPendingImport(null);
      } else {
        setPendingImport(result.data);
        notify('Import ready to review', 'neutral');
      }
    } catch {
      setImportError('Could not read the selected file.');
    } finally {
      // Allow selecting the same file again
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleEnableReminders = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      notify('Notifications are not supported in this browser.', 'warning');
      return;
    }
    if (data.profile.remindersEnabled) {
      updateProfile({ remindersEnabled: false });
      notify('In-tab reminders turned off.', 'neutral');
      return;
    }
    if (Notification.permission === 'granted') {
      updateProfile({ remindersEnabled: true });
      notify('In-tab reminders enabled.', 'success');
      return;
    }
    if (Notification.permission === 'denied') {
      notify(
        'Notifications are blocked in your browser settings. Core features work without them.',
        'warning'
      );
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateProfile({ remindersEnabled: true });
      notify('In-tab reminders enabled.', 'success');
    } else {
      notify('Reminders remain off.', 'neutral');
    }
  };

  const handleConfirmClear = () => {
    if (clearConfirmText.trim().toUpperCase() !== 'RESET') return;
    resetAllData();
    setClearConfirmText('');
    setClearDialogOpen(false);
  };

  const reflectionCount = Object.values(data.reflections).filter(
    (r) => r.answer.trim().length > 0
  ).length;

  const plural = (n: number, singular: string, pluralWord = `${singular}s`) =>
    `${n} ${n === 1 ? singular : pluralWord}`;

  return (
    <div className="space-y-8 animate-soft-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Preferences &amp; Ownership
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            Settings &amp; Backup
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Your data belongs solely to you and lives inside this browser. Export a versioned JSON
            backup anytime to keep a copy or move to another device.
          </p>
        </div>
        <SaveStatusBadge />
      </header>

      {/* Appearance */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-editorial text-2xl text-[var(--text)]">Appearance</h2>
        <div className="grid grid-cols-3 gap-2.5 max-w-sm" role="radiogroup" aria-label="Theme selection">
          {(['dark', 'light', 'system'] as ThemeMode[]).map((mode) => {
            const active = data.profile.theme === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(mode)}
                className={`rounded-xl border px-3 py-2.5 text-sm capitalize transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-medium'
                    : 'border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile preferences */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-editorial text-2xl text-[var(--text)]">Optional profile</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Used only to personalize your greeting locally. No email or account needed.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-nickname" className="block text-sm font-medium mb-1.5">
              Nickname
            </label>
            <input
              id="set-nickname"
              type="text"
              value={data.profile.nickname ?? ''}
              onChange={(e) => updateProfile({ nickname: e.target.value })}
              placeholder="Optional name"
              maxLength={40}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-start-date" className="block text-sm font-medium mb-1.5">
              Reset start date
            </label>
            <input
              id="set-start-date"
              type="date"
              value={data.profile.startDate ?? ''}
              onChange={(e) => updateProfile({ startDate: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-availability" className="block text-sm font-medium mb-1.5">
              Daily availability
            </label>
            <select
              id="set-availability"
              value={data.profile.availability ?? ''}
              onChange={(e) => updateProfile({ availability: e.target.value || undefined })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm"
            >
              <option value="">Not set</option>
              {AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Optional daytime checkpoint reminders
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Fires browser notifications only while this tab remains open.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={handleEnableReminders}>
            {data.profile.remindersEnabled ? 'Turn off' : 'Enable reminders'}
          </Button>
        </div>
      </section>

      {/* Export & Import */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-editorial text-2xl text-[var(--text)]">Backup &amp; restore</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Current local record: {plural(reflectionCount, 'reflection')} ·{' '}
            {plural(data.quests.length, 'quest')} · {plural(data.projects.length, 'project')} ·{' '}
            {plural(data.weeklyReviews.length, 'weekly review')} · {data.xp.total} XP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON backup
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelected}
            className="hidden"
            aria-label="Import JSON backup file"
          />
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import JSON backup
          </Button>

          <Link to="/blueprint" className={buttonClasses({ variant: 'secondary' })}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Life Blueprint
          </Link>
        </div>

        {importError && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--text)] flex items-start gap-2.5"
          >
            <AlertTriangle className="h-4 w-4 text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium">Import rejected safely</p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{importError}</p>
            </div>
          </div>
        )}
      </section>

      {/* Privacy explanation */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-editorial text-2xl text-[var(--text)]">Privacy &amp; storage</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{PRIVACY_COPY}</p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[var(--text-muted)]">
          <li>No analytics, tracking scripts, or third-party AI APIs.</li>
          <li>No account registration or cloud database — data is not synced between devices.</li>
          <li>
            Browser storage (<code className="font-mono text-[0.9em]">localStorage</code>) is not encrypted by this app; avoid entering sensitive
            passwords or secrets on shared devices.
          </li>
        </ul>
      </section>

      {/* Source attribution */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-2.5">
        <h2 className="font-editorial text-2xl text-[var(--text)]">Source attribution</h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Inspired by {SOURCE_ATTRIBUTION.author}&apos;s article,{' '}
          <a
            href={SOURCE_ATTRIBUTION.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
          >
            &ldquo;{SOURCE_ATTRIBUTION.articleTitle}&rdquo;
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          .
        </p>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          {SOURCE_ATTRIBUTION.disclaimer}
        </p>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl border border-[var(--danger)]/35 bg-[var(--danger-soft)]/50 p-5 sm:p-6 space-y-3">
        <h2 className="font-editorial text-2xl text-[var(--text)]">Clear all local data</h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Permanently removes all reflections, checkpoints, blueprints, quests, projects, weekly
          reviews, and XP stored in this browser. Export a backup first if you want to keep a copy.
        </p>
        <div className="pt-1">
          <Button variant="destructive" onClick={() => setClearDialogOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear all local app data
          </Button>
        </div>
      </section>

      {/* Import preview & confirmation dialog */}
      <Dialog
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title="Review backup before importing"
        description="Your existing data has not been modified yet. Consider exporting a backup first if you choose Replace."
        maxWidthClass="max-w-lg"
        footer={
          <>
            <Button variant="quiet" onClick={() => setPendingImport(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (pendingImport) mergeBackupData(pendingImport.envelope.data);
                setPendingImport(null);
              }}
            >
              Merge with current
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (pendingImport) replaceAllData(pendingImport.envelope.data);
                setPendingImport(null);
              }}
            >
              Replace all data
            </Button>
          </>
        }
      >
        {pendingImport && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Profile</dt>
                <dd className="font-medium text-[var(--text)]">
                  {pendingImport.summary.nickname || 'No nickname'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Schema version</dt>
                <dd className="font-medium text-[var(--text)]">
                  v{pendingImport.summary.schemaVersion}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Exported</dt>
                <dd className="font-medium text-[var(--text)]">
                  {formatTimestamp(pendingImport.summary.exportedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">XP total</dt>
                <dd className="font-medium text-[var(--text)] tabular-nums">
                  {pendingImport.summary.xpTotal} XP
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Reflections</dt>
                <dd className="font-medium text-[var(--text)] tabular-nums">
                  {pendingImport.summary.reflectionCount}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Checkpoints</dt>
                <dd className="font-medium text-[var(--text)] tabular-nums">
                  {pendingImport.summary.checkpointCount}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Quests</dt>
                <dd className="font-medium text-[var(--text)] tabular-nums">
                  {pendingImport.summary.questCount}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Projects / Reviews</dt>
                <dd className="font-medium text-[var(--text)] tabular-nums">
                  {pendingImport.summary.projectCount} / {pendingImport.summary.weeklyReviewCount}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
              <span>Want a safety copy of your current data first?</span>
              <button
                type="button"
                onClick={handleExport}
                className="font-medium text-[var(--accent)] underline underline-offset-4 shrink-0"
              >
                Export current
              </button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Clear all data confirmation dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => {
          setClearDialogOpen(false);
          setClearConfirmText('');
        }}
        title="Clear all local app data?"
        description="This action cannot be undone unless you have exported a JSON backup."
        footer={
          <>
            <Button
              variant="quiet"
              onClick={() => {
                setClearDialogOpen(false);
                setClearConfirmText('');
              }}
            >
              Cancel
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              Export backup first
            </Button>
            <Button
              variant="destructive"
              disabled={clearConfirmText.trim().toUpperCase() !== 'RESET'}
              onClick={handleConfirmClear}
            >
              Permanently clear
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-[var(--text-secondary)]">
          <p>
            To confirm you want to erase all reflections, quests, blueprints, projects, and reviews
            in this browser, type <strong className="text-[var(--text)]">RESET</strong> below.
          </p>
          <label htmlFor="confirm-reset-input" className="sr-only">
            Type RESET to confirm
          </label>
          <input
            id="confirm-reset-input"
            type="text"
            value={clearConfirmText}
            onChange={(e) => setClearConfirmText(e.target.value)}
            placeholder="Type RESET to confirm"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
        </div>
      </Dialog>
    </div>
  );
}
