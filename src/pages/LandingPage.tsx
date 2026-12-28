import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  ExternalLink,
  HardDrive,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_META, PRIVACY_COPY, SOURCE_ATTRIBUTION } from '../content/prompts';
import { calculateReflectionProgress } from '../lib/progress';
import { Button, buttonClasses } from '../components/ui/Button';
import { OnboardingModal } from '../components/OnboardingModal';
import { BrandMark } from '../components/BrandMark';

const BLUEPRINT_PREVIEW_CARDS = [
  { num: '01', title: 'Anti-vision', meta: 'Future you avoid drifting toward' },
  { num: '02', title: 'Vision', meta: 'Future you choose to build' },
  { num: '03', title: 'One-year mission', meta: 'Your primary annual direction' },
  { num: '04', title: 'One-month project', meta: 'One concrete focus to advance next' },
  { num: '05', title: 'Daily levers', meta: 'Two or three repeatable actions' },
  { num: '06', title: 'Constraints', meta: 'What you refuse to sacrifice' },
];

export function LandingPage() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const progress = calculateReflectionProgress(data.reflections);
  const hasStarted =
    data.onboardingCompleted || progress.answered > 0 || data.quests.length > 0;

  const handleStart = () => {
    if (hasStarted) {
      navigate('/reset');
    } else {
      setOnboardingOpen(true);
    }
  };

  const scrollToMethod = () => {
    document.getElementById('the-method')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="subtle-grid-bg">
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-[var(--accent)] uppercase mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          A New Chapter · 2027
        </div>

        <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] font-medium tracking-[-0.02em] leading-[1.08] text-[var(--text)] max-w-3xl mx-auto">
          Your life won&apos;t change until you do.
        </h1>

        <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl mx-auto">
          Forget another list of resolutions. Take one intentional day to examine where you are,
          discover where you want to go, and build a system to move forward.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Button size="lg" variant="primary" onClick={handleStart}>
            {hasStarted ? 'Continue my life reset' : 'Start my life reset'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button size="lg" variant="secondary" onClick={scrollToMethod}>
            Explore the method
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            ~2–3 hours focused reflection, at your pace
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            No account · Saved privately in your browser
          </span>
        </div>

        {hasStarted && (
          <div className="mt-10 mx-auto max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 flex items-center justify-between gap-4 text-left">
            <div>
              <p className="text-xs text-[var(--accent)] font-medium">
                {data.profile.nickname ? `Welcome back, ${data.profile.nickname}` : 'Progress saved locally'}
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                {progress.answered} of {progress.total} prompts answered · Pick up where you are.
              </p>
            </div>
            <Link
              to="/missions"
              className="text-xs font-medium text-[var(--text)] underline underline-offset-4 hover:text-[var(--accent)] shrink-0"
            >
              Daily Missions
            </Link>
          </div>
        )}
      </section>

      {/* Three-phase journey */}
      <section
        id="the-method"
        className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 sm:mb-14">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)] mb-3">
              The one-day rhythm
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] leading-tight">
              Three calm phases from honesty to action.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Plan for roughly 2–3 hours of focused writing across the day, plus optional brief
              pauses. Skip what doesn&apos;t fit, pause anytime, and revisit answers as your thinking
              evolves.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <article className="surface-card rounded-2xl p-6 sm:p-7 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Sunrise className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">Phase A</span>
              </div>
              <h3 className="font-editorial text-2xl text-[var(--text)]">Morning</h3>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                Reflect on current reality, recurring patterns, the future you refuse to drift into
                (anti-vision), and the ordinary life you want to build (vision).
              </p>
              <Link
                to="/reset"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
              >
                Open morning reflection
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>

            <article className="surface-card rounded-2xl p-6 sm:p-7 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Sun className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">Phase B</span>
              </div>
              <h3 className="font-editorial text-2xl text-[var(--text)]">Throughout the day</h3>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                Pause at editable checkpoints to interrupt automatic behavior. Notice what gets your
                energy, late or out of order — zero shame if a moment passes.
              </p>
              <Link
                to="/timeline"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
              >
                Open day timeline
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>

            <article className="surface-card rounded-2xl p-6 sm:p-7 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Moon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">Phase C</span>
              </div>
              <h3 className="font-editorial text-2xl text-[var(--text)]">Evening</h3>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                Synthesize what stood out into a personal Life Blueprint, one meaningful monthly
                project, and two or three concrete actions for tomorrow.
              </p>
              <Link
                to="/reset?phase=evening"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
              >
                Open evening synthesis
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* What you will create */}
      <section className="border-t border-[var(--border)] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)] mb-3">
                What you will create
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] leading-tight">
                A personal, print-friendly Life Blueprint.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Compiled strictly from your own words — never invented, never interpreted. Edit it
                anytime, save it as a PDF, or turn it directly into daily missions and weekly reviews.
              </p>
            </div>
            <Link to="/blueprint" className={buttonClasses({ variant: 'secondary' })}>
              Preview Blueprint canvas
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BLUEPRINT_PREVIEW_CARDS.map((card) => (
              <div
                key={card.num}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
              >
                <span className="text-[11px] font-medium tracking-[0.14em] text-[var(--accent)]">
                  {card.num}
                </span>
                <h3 className="font-editorial text-xl text-[var(--text)] mt-1.5">{card.title}</h3>
                <p className="text-sm text-[var(--text-muted)] mt-1.5">{card.meta}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What it is / is not + Privacy */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)] mb-3">
                Honest expectations
              </p>
              <h2 className="font-editorial text-3xl text-[var(--text)] leading-tight">
                Clarity and a practical starting point.
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h3 className="text-sm font-semibold text-[var(--text)] font-sans mb-3">
                  What this is
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <li>· A self-directed reflection & planning space</li>
                  <li>· A simple daily quest and weekly review loop</li>
                  <li>· Free, open, and usable without an account</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h3 className="text-sm font-semibold text-[var(--text)] font-sans mb-3">
                  What this is not
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <li>· Not therapy or psychological diagnosis</li>
                  <li>· Not an AI that interprets your motives</li>
                  <li>· Not a guarantee that one day &ldquo;fixes&rdquo; life</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] mb-5">
                <HardDrive className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[var(--text)]">
                Private by default. Local to your device.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {PRIVACY_COPY}
              </p>
              <p className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed">
                Note: Data is not synced automatically across devices and is stored in plain browser
                storage on this device (no analytics, no third-party servers).
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-4">
              <Link
                to="/settings"
                className="text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
              >
                Manage backups & settings →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[var(--border)] py-20 sm:py-24 text-center">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <BrandMark className="h-9 w-9 mx-auto mb-6" />
          <h2 className="font-editorial text-3xl sm:text-5xl text-[var(--text)] leading-tight">
            One day to think clearly.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {APP_META.tagline}
          </p>
          <div className="mt-8">
            <Button size="lg" variant="primary" onClick={handleStart}>
              {hasStarted ? 'Resume my reset' : 'Start my life reset'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer with attribution */}
      <footer className="border-t border-[var(--border)] py-10 bg-[var(--bg-elevated)]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-muted)]">
              Source attribution
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Inspired by {SOURCE_ATTRIBUTION.author}&apos;s article,{' '}
              <a
                href={SOURCE_ATTRIBUTION.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
              >
                &ldquo;{SOURCE_ATTRIBUTION.articleTitle}&rdquo;
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              . {SOURCE_ATTRIBUTION.disclaimer}
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] shrink-0">
            {APP_META.name} · {APP_META.campaign}
          </div>
        </div>
      </footer>

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onComplete={() => {
          setOnboardingOpen(false);
          navigate('/reset');
        }}
      />
    </div>
  );
}
