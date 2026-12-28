import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toLocalDateString } from '../lib/dates';
import type { ThemeMode } from '../types/app';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}

const AVAILABILITY_OPTIONS = [
  '15–30 min / day',
  '30–60 min / day',
  '1–2 hours / day',
  'Flexible / weekends',
];

export function OnboardingModal({ open, onClose, onComplete }: OnboardingModalProps) {
  const { data, completeOnboarding, setTheme } = useApp();
  const [nickname, setNickname] = useState(data.profile.nickname ?? '');
  const [startDate, setStartDate] = useState(data.profile.startDate ?? toLocalDateString());
  const [themeChoice, setThemeChoice] = useState<ThemeMode>(data.profile.theme);
  const [availability, setAvailability] = useState(data.profile.availability ?? '');

  const handleSave = () => {
    completeOnboarding({
      nickname: nickname.trim() || undefined,
      startDate: startDate || toLocalDateString(),
      theme: themeChoice,
      availability: availability || undefined,
    });
    onComplete();
  };

  const handleSkip = () => {
    completeOnboarding({});
    onComplete();
  };

  const handleThemeChange = (next: ThemeMode) => {
    setThemeChoice(next);
    setTheme(next);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Set up your space (optional)"
      description="Every field below is optional. No account, email, or password is required."
      footer={
        <>
          <Button variant="quiet" onClick={handleSkip}>
            Skip for now
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Begin my reset
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4 flex gap-3">
          <ShieldCheck className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-[var(--text-secondary)] space-y-1.5 leading-relaxed">
            <p className="font-medium text-[var(--text)]">Private on this device</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Your answers are saved in this browser on this device.</li>
              <li>No account is needed and nothing is sent to a server.</li>
              <li>Export a JSON backup anytime to move data to another device.</li>
              <li>Clearing browser site data may remove your local app data.</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="onboard-nickname" className="block text-sm font-medium text-[var(--text)] mb-1.5">
              Nickname <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <input
              id="onboard-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="How would you like to be greeted?"
              maxLength={40}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onboard-date" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Reset start date
              </label>
              <input
                id="onboard-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="onboard-availability" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Daily availability <span className="text-[var(--text-muted)] font-normal">(optional)</span>
              </label>
              <select
                id="onboard-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)]"
              >
                <option value="">Prefer not to set</option>
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[var(--text)] mb-2">Theme preference</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme preference">
              {(['dark', 'light', 'system'] as ThemeMode[]).map((mode) => {
                const active = themeChoice === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleThemeChange(mode)}
                    className={`rounded-xl border px-3 py-2 text-sm capitalize transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-medium'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
