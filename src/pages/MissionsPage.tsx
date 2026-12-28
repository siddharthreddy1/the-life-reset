import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Flag,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_REFLECTION_PROMPTS } from '../content/prompts';
import { addDays, formatLongDate, toLocalDateString } from '../lib/dates';
import { calculateProjectProgress } from '../lib/progress';
import { getLevelInfo } from '../lib/xp';
import type { ProjectItem, ProjectStatus, QuestItem, QuestPriority } from '../types/app';
import { createEmptyDailyLog, createId } from '../lib/storage';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SaveStatusBadge } from '../components/ui/SaveStatusBadge';

export function MissionsPage() {
  const {
    data,
    addQuest,
    updateQuest,
    toggleQuestCompleted,
    deleteQuest,
    updateDailyLog,
    addProject,
    updateProject,
    deleteProject,
    setActiveProject,
    notify,
  } = useApp();

  const today = toLocalDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [questModalOpen, setQuestModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<QuestItem | null>(null);
  const [deleteQuestTarget, setDeleteQuestTarget] = useState<QuestItem | null>(null);

  // Quest form state
  const [qTitle, setQTitle] = useState('');
  const [qDesc, setQDesc] = useState('');
  const [qDuration, setQDuration] = useState('');
  const [qPriority, setQPriority] = useState<QuestPriority>('normal');
  const [qTime, setQTime] = useState('');

  // Project modal state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pOutcome, setPOutcome] = useState('');
  const [pWhy, setPWhy] = useState('');
  const [pSkills, setPSkills] = useState('');
  const [pStatus, setPStatus] = useState<ProjectStatus>('active');
  const [newMilestone, setNewMilestone] = useState('');
  const [newProjectTask, setNewProjectTask] = useState('');
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<ProjectItem | null>(null);

  const levelInfo = getLevelInfo(data.xp.total);
  const activeProject =
    data.projects.find((p) => p.isActive) ?? data.projects[0] ?? null;

  const dayQuests = useMemo(() => {
    const rank: Record<QuestPriority, number> = { high: 0, normal: 1, low: 2 };
    return data.quests
      .filter((q) => q.date === selectedDate)
      .slice()
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
        return (a.scheduledTime ?? '99:99').localeCompare(b.scheduledTime ?? '99:99');
      });
  }, [data.quests, selectedDate]);

  const priorityQuests = dayQuests.filter((q) => q.priority === 'high').slice(0, 3);
  const completedToday = dayQuests.filter((q) => q.completed).length;
  const dailyLog = data.dailyLogs[selectedDate] ?? createEmptyDailyLog();

  const greetingName = data.profile.nickname?.trim();
  const greetingText = greetingName ? `Good to see you, ${greetingName}` : 'Today’s focus';

  const openNewQuestModal = (presetTitle = '', presetPriority: QuestPriority = 'normal') => {
    setEditingQuest(null);
    setQTitle(presetTitle);
    setQDesc('');
    setQDuration('');
    setQPriority(presetPriority);
    setQTime('');
    setQuestModalOpen(true);
  };

  const openEditQuestModal = (quest: QuestItem) => {
    setEditingQuest(quest);
    setQTitle(quest.title);
    setQDesc(quest.description ?? '');
    setQDuration(quest.durationMinutes ? String(quest.durationMinutes) : '');
    setQPriority(quest.priority);
    setQTime(quest.scheduledTime ?? '');
    setQuestModalOpen(true);
  };

  const handleSaveQuest = () => {
    if (!qTitle.trim()) return;
    const durationParsed = qDuration.trim() ? Math.max(0, parseInt(qDuration, 10)) : undefined;
    const durationMinutes =
      typeof durationParsed === 'number' && !Number.isNaN(durationParsed)
        ? durationParsed
        : undefined;

    if (editingQuest) {
      updateQuest(editingQuest.id, {
        title: qTitle.trim(),
        description: qDesc.trim() || undefined,
        durationMinutes,
        priority: qPriority,
        scheduledTime: qTime || undefined,
      });
      notify('Quest updated.', 'success');
    } else {
      addQuest({
        date: selectedDate,
        title: qTitle.trim(),
        description: qDesc.trim() || undefined,
        durationMinutes,
        priority: qPriority,
        scheduledTime: qTime || undefined,
      });
      notify('Quest added.', 'success');
    }
    setQuestModalOpen(false);
  };

  const openNewProjectModal = () => {
    setEditingProject(null);
    setPTitle(data.blueprint.monthlyProject.trim().slice(0, 80));
    setPOutcome('');
    setPWhy('');
    setPSkills('');
    setPStatus('active');
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (project: ProjectItem) => {
    setEditingProject(project);
    setPTitle(project.title);
    setPOutcome(project.desiredOutcome);
    setPWhy(project.whyItMatters ?? '');
    setPSkills(project.skills.join(', '));
    setPStatus(project.status);
    setProjectModalOpen(true);
  };

  const handleSaveProject = () => {
    if (!pTitle.trim()) return;
    const skills = pSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProject) {
      updateProject(editingProject.id, {
        title: pTitle.trim(),
        desiredOutcome: pOutcome.trim(),
        whyItMatters: pWhy.trim() || undefined,
        skills,
        status: pStatus,
      });
      notify('Project updated.', 'success');
    } else {
      addProject({
        title: pTitle.trim(),
        desiredOutcome: pOutcome.trim(),
        whyItMatters: pWhy.trim() || undefined,
        skills,
        milestones: [],
        tasks: [],
        status: pStatus,
        isActive: true,
      });
      notify('Monthly project created.', 'success');
    }
    setProjectModalOpen(false);
  };

  const handleAddMilestone = (project: ProjectItem) => {
    if (!newMilestone.trim()) return;
    updateProject(project.id, {
      milestones: [
        ...project.milestones,
        { id: createId('ms'), title: newMilestone.trim(), completed: false },
      ],
    });
    setNewMilestone('');
  };

  const handleToggleMilestone = (project: ProjectItem, milestoneId: string) => {
    updateProject(project.id, {
      milestones: project.milestones.map((m) =>
        m.id === milestoneId ? { ...m, completed: !m.completed } : m
      ),
    });
  };

  const handleDeleteMilestone = (project: ProjectItem, milestoneId: string) => {
    updateProject(project.id, {
      milestones: project.milestones.filter((m) => m.id !== milestoneId),
    });
  };

  const handleAddProjectTask = (project: ProjectItem) => {
    if (!newProjectTask.trim()) return;
    updateProject(project.id, {
      tasks: [
        ...project.tasks,
        { id: createId('pt'), title: newProjectTask.trim(), completed: false },
      ],
    });
    setNewProjectTask('');
  };

  const handleToggleProjectTask = (project: ProjectItem, taskId: string) => {
    updateProject(project.id, {
      tasks: project.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    });
  };

  const handleDeleteProjectTask = (project: ProjectItem, taskId: string) => {
    updateProject(project.id, {
      tasks: project.tasks.filter((t) => t.id !== taskId),
    });
  };

  const handlePlanTomorrow = () => {
    const tomorrow = addDays(today, 1);
    setSelectedDate(tomorrow);
    notify(`Viewing tomorrow's plan (${formatLongDate(tomorrow)}). Today is untouched.`, 'neutral');
  };

  return (
    <div className="space-y-8 animate-soft-in">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent)]">
            Daily Dashboard · Life as a Game
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text)] mt-1">
            {greetingText}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {formatLongDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SaveStatusBadge />
          <Button size="sm" variant="secondary" onClick={handlePlanTomorrow}>
            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Plan tomorrow
          </Button>
          <Button size="sm" variant="primary" onClick={() => openNewQuestModal()}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New quest
          </Button>
        </div>
      </header>

      {/* Top mission & XP strip */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 surface-card rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
              Current one-year mission
            </p>
            {data.blueprint.yearlyMission.trim() ? (
              <p className="mt-1.5 font-editorial text-xl text-[var(--text)] leading-snug">
                {data.blueprint.yearlyMission}
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Not set yet.{' '}
                <Link to="/blueprint" className="text-[var(--accent)] underline underline-offset-4">
                  Define it in your Life Blueprint
                </Link>
                .
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)]">
            <span>
              Day quests: <strong className="text-[var(--text)]">{completedToday}/{dayQuests.length}</strong>
            </span>
            {activeProject && (
              <span>
                Active project:{' '}
                <strong className="text-[var(--text)]">{activeProject.title}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Level {levelInfo.level} · {levelInfo.title}
              </p>
              <p className="font-editorial text-2xl text-[var(--text)] mt-0.5 tabular-nums">
                {data.xp.total} XP
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <ProgressBar
              value={levelInfo.progressPercent}
              max={100}
              label={`Level ${levelInfo.level} progress`}
            />
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>
                {levelInfo.nextMinXP !== null
                  ? `${levelInfo.xpToNext} XP to Level ${levelInfo.level + 1}`
                  : 'Top level reached'}
              </span>
              <Link to="/progress" className="text-[var(--accent)] hover:underline">
                View levels
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Date switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
          >
            Prev day
          </Button>
          <label htmlFor="missions-date" className="sr-only">
            Select date for missions
          </label>
          <input
            id="missions-date"
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm"
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
          >
            Next day
          </Button>
          {selectedDate !== today && (
            <Button size="sm" variant="quiet" onClick={() => setSelectedDate(today)}>
              Back to today
            </Button>
          )}
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Missed days never deduct XP. Pick up where you are.
        </span>
      </div>

      {/* Priority Actions + Quest List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl text-[var(--text)]">Daily quests</h2>
          <span className="text-xs text-[var(--text-muted)]">
            +10 XP per quest · +20 XP once per day when all high-priority quests finish
          </span>
        </div>

        {/* Highlighted 2–3 priority actions */}
        {priorityQuests.length > 0 && (
          <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4 sm:p-5 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              Priority actions ({priorityQuests.filter((q) => q.completed).length}/
              {priorityQuests.length})
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {priorityQuests.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleQuestCompleted(q.id)}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                    q.completed
                      ? 'border-[var(--success)]/40 bg-[var(--surface)]/80 text-[var(--text-muted)] line-through'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                >
                  {q.completed ? (
                    <CheckCircle2
                      className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span className="leading-snug">{q.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick add from Blueprint daily levers */}
        {data.blueprint.dailyLevers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)]">Quick-add from Blueprint levers:</span>
            {data.blueprint.dailyLevers.map((lever, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  addQuest({
                    date: selectedDate,
                    title: lever,
                    priority: 'high',
                  });
                  notify('Added daily lever as a priority quest.', 'success');
                }}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--text-secondary)] hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition-colors"
              >
                + {lever}
              </button>
            ))}
          </div>
        )}

        {dayQuests.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center space-y-3">
            <p className="font-editorial text-xl text-[var(--text)]">
              A quiet slate for {selectedDate === today ? 'today' : formatLongDate(selectedDate)}.
            </p>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
              Add 2 or 3 realistic actions that move your month forward. Small beats overwhelming.
            </p>
            <div className="pt-1">
              <Button size="sm" variant="primary" onClick={() => openNewQuestModal('', 'high')}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add your first quest
              </Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {dayQuests.map((quest) => (
              <li
                key={quest.id}
                className={`surface-card rounded-2xl px-4 py-3.5 sm:px-5 flex items-start gap-3.5 transition-colors ${
                  quest.completed ? 'opacity-80 border-[var(--success)]/30' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleQuestCompleted(quest.id)}
                  aria-label={quest.completed ? `Reopen ${quest.title}` : `Complete ${quest.title}`}
                  className="mt-0.5 rounded-full p-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors shrink-0"
                >
                  {quest.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--success)]" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm sm:text-base font-medium leading-snug ${
                        quest.completed
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text)]'
                      }`}
                    >
                      {quest.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] border ${
                        quest.priority === 'high'
                          ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                          : quest.priority === 'low'
                          ? 'border-[var(--border)] text-[var(--text-muted)]'
                          : 'border-[var(--border-strong)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <Flag className="h-2.5 w-2.5" aria-hidden="true" />
                      {quest.priority}
                    </span>
                  </div>
                  {quest.description && (
                    <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {quest.description}
                    </p>
                  )}
                  {(quest.scheduledTime || quest.durationMinutes) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                      {quest.scheduledTime && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {quest.scheduledTime}
                        </span>
                      )}
                      {quest.durationMinutes ? <span>~{quest.durationMinutes} min</span> : null}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditQuestModal(quest)}
                    aria-label={`Edit ${quest.title}`}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteQuestTarget(quest)}
                    aria-label={`Delete ${quest.title}`}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Daily Reflection & Evening Check-in */}
      <section className="grid md:grid-cols-2 gap-5 pt-2 border-t border-[var(--border)]">
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[var(--text)]">Daily reflection</h2>
          {DAILY_REFLECTION_PROMPTS.morning.map(({ key, label }) => (
            <div key={key} className="space-y-1.5">
              <label htmlFor={`daily-m-${key}`} className="block text-sm font-medium text-[var(--text-secondary)]">
                {label}
              </label>
              <textarea
                id={`daily-m-${key}`}
                rows={2}
                value={dailyLog.morning[key]}
                onChange={(e) => updateDailyLog(selectedDate, 'morning', key, e.target.value)}
                placeholder="Write a brief note…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
              />
            </div>
          ))}
        </div>

        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[var(--text)]">Evening check-in</h2>
          {DAILY_REFLECTION_PROMPTS.evening.map(({ key, label }) => (
            <div key={key} className="space-y-1.5">
              <label htmlFor={`daily-e-${key}`} className="block text-sm font-medium text-[var(--text-secondary)]">
                {label}
              </label>
              <textarea
                id={`daily-e-${key}`}
                rows={2}
                value={dailyLog.evening[key]}
                onChange={(e) => updateDailyLog(selectedDate, 'evening', key, e.target.value)}
                placeholder="Write a brief note…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-sm leading-relaxed placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] resize-y"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Monthly Project / Boss Fight */}
      <section className="space-y-4 pt-2 border-t border-[var(--border)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Target className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl text-[var(--text)]">
                Monthly project / boss fight
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Progress comes strictly from completed milestones (or your manual setting when none exist).
              </p>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={openNewProjectModal}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New project
          </Button>
        </div>

        {data.projects.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              No monthly project created yet. Turn your one-month project into clear milestones.
            </p>
            <Button size="sm" variant="primary" onClick={openNewProjectModal}>
              Create monthly project
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {data.projects.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {data.projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProject(p.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      activeProject?.id === p.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            )}

            {activeProject && (() => {
              const prog = calculateProjectProgress(activeProject);
              return (
                <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-editorial text-2xl text-[var(--text)]">
                          {activeProject.title}
                        </h3>
                        <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-2.5 py-0.5 text-[11px] capitalize text-[var(--text-secondary)]">
                          {activeProject.status}
                        </span>
                      </div>
                      {activeProject.desiredOutcome && (
                        <p className="text-sm text-[var(--text-secondary)]">
                          <strong>Outcome:</strong> {activeProject.desiredOutcome}
                        </p>
                      )}
                      {activeProject.whyItMatters && (
                        <p className="text-xs text-[var(--text-muted)]">
                          <strong>Why it matters:</strong> {activeProject.whyItMatters}
                        </p>
                      )}
                      {activeProject.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {activeProject.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="rounded-md bg-[var(--surface-sunken)] border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openEditProjectModal(activeProject)}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="quiet"
                        onClick={() => setDeleteProjectTarget(activeProject)}
                        aria-label="Delete project"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text)]">
                        Progress: {prog.percent}%
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {prog.source === 'milestones'
                          ? `${prog.completedMilestones} of ${prog.totalMilestones} milestones completed`
                          : 'Add milestones or set progress manually below'}
                      </span>
                    </div>
                    <ProgressBar value={prog.percent} max={100} tone="success" size="md" />
                    {prog.source !== 'milestones' && (
                      <div className="pt-1 flex items-center gap-3 text-xs text-[var(--text-muted)]">
                        <label htmlFor="manual-proj-prog">Manual progress:</label>
                        <input
                          id="manual-proj-prog"
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={activeProject.manualProgress ?? 0}
                          onChange={(e) =>
                            updateProject(activeProject.id, {
                              manualProgress: Number(e.target.value),
                            })
                          }
                          className="accent-[var(--accent)]"
                        />
                        <span className="tabular-nums">{activeProject.manualProgress ?? 0}%</span>
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 pt-2 border-t border-[var(--border)]">
                    {/* Milestones */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        Milestones
                      </h4>
                      {activeProject.milestones.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)] italic">
                          Break your project into 3–5 milestones.
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {activeProject.milestones.map((m) => (
                            <li key={m.id} className="flex items-center gap-2 text-sm">
                              <button
                                type="button"
                                onClick={() => handleToggleMilestone(activeProject, m.id)}
                                aria-label={m.completed ? `Reopen ${m.title}` : `Complete ${m.title}`}
                                className="shrink-0"
                              >
                                {m.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
                                ) : (
                                  <Circle className="h-4 w-4 text-[var(--text-muted)]" />
                                )}
                              </button>
                              <span
                                className={`flex-1 ${
                                  m.completed
                                    ? 'line-through text-[var(--text-muted)]'
                                    : 'text-[var(--text)]'
                                }`}
                              >
                                {m.title}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteMilestone(activeProject, m.id)}
                                aria-label={`Remove milestone ${m.title}`}
                                className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="flex gap-2">
                        <label htmlFor="new-milestone" className="sr-only">
                          New milestone
                        </label>
                        <input
                          id="new-milestone"
                          type="text"
                          value={newMilestone}
                          onChange={(e) => setNewMilestone(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddMilestone(activeProject);
                            }
                          }}
                          placeholder="Add milestone…"
                          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-1.5 text-sm"
                        />
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={!newMilestone.trim()}
                          onClick={() => handleAddMilestone(activeProject)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>

                    {/* Project tasks */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        Project tasks
                      </h4>
                      {activeProject.tasks.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)] italic">
                          Keep a lightweight scratchpad of next project steps.
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {activeProject.tasks.map((t) => (
                            <li key={t.id} className="flex items-center gap-2 text-sm">
                              <button
                                type="button"
                                onClick={() => handleToggleProjectTask(activeProject, t.id)}
                                aria-label={t.completed ? `Reopen ${t.title}` : `Complete ${t.title}`}
                                className="shrink-0"
                              >
                                {t.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
                                ) : (
                                  <Circle className="h-4 w-4 text-[var(--text-muted)]" />
                                )}
                              </button>
                              <span
                                className={`flex-1 ${
                                  t.completed
                                    ? 'line-through text-[var(--text-muted)]'
                                    : 'text-[var(--text)]'
                                }`}
                              >
                                {t.title}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteProjectTask(activeProject, t.id)}
                                aria-label={`Remove task ${t.title}`}
                                className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="flex gap-2">
                        <label htmlFor="new-proj-task" className="sr-only">
                          New project task
                        </label>
                        <input
                          id="new-proj-task"
                          type="text"
                          value={newProjectTask}
                          onChange={(e) => setNewProjectTask(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddProjectTask(activeProject);
                            }
                          }}
                          placeholder="Add task…"
                          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-1.5 text-sm"
                        />
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={!newProjectTask.trim()}
                          onClick={() => handleAddProjectTask(activeProject)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </section>

      {/* Create / edit quest dialog */}
      <Dialog
        open={questModalOpen}
        onClose={() => setQuestModalOpen(false)}
        title={editingQuest ? 'Edit quest' : 'Add a daily quest'}
        description={`For ${formatLongDate(selectedDate)}.`}
        footer={
          <>
            <Button variant="quiet" onClick={() => setQuestModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!qTitle.trim()} onClick={handleSaveQuest}>
              {editingQuest ? 'Save changes' : 'Add quest'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="q-title" className="block text-sm font-medium mb-1.5">
              Title
            </label>
            <input
              id="q-title"
              type="text"
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              placeholder="e.g., Write for 30 minutes before checking messages"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="q-desc" className="block text-sm font-medium mb-1.5">
              Description <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <textarea
              id="q-desc"
              rows={2}
              value={qDesc}
              onChange={(e) => setQDesc(e.target.value)}
              placeholder="Any helpful context or definition of done…"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm resize-y"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="q-priority" className="block text-sm font-medium mb-1.5">
                Priority
              </label>
              <select
                id="q-priority"
                value={qPriority}
                onChange={(e) => setQPriority(e.target.value as QuestPriority)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm"
              >
                <option value="high">High (Priority)</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label htmlFor="q-time" className="block text-sm font-medium mb-1.5">
                Time <span className="text-[var(--text-muted)] font-normal">(opt)</span>
              </label>
              <input
                id="q-time"
                type="time"
                value={qTime}
                onChange={(e) => setQTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="q-duration" className="block text-sm font-medium mb-1.5">
                Minutes <span className="text-[var(--text-muted)] font-normal">(opt)</span>
              </label>
              <input
                id="q-duration"
                type="number"
                min={0}
                max={480}
                value={qDuration}
                onChange={(e) => setQDuration(e.target.value)}
                placeholder="30"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      </Dialog>

      {/* Delete quest confirmation */}
      <Dialog
        open={Boolean(deleteQuestTarget)}
        onClose={() => setDeleteQuestTarget(null)}
        title="Delete this quest?"
        description="Your already-earned XP will not be deducted."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteQuestTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteQuestTarget) deleteQuest(deleteQuestTarget.id);
                setDeleteQuestTarget(null);
              }}
            >
              Delete quest
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Remove <strong className="text-[var(--text)]">&ldquo;{deleteQuestTarget?.title}&rdquo;</strong>{' '}
          from {selectedDate}?
        </p>
      </Dialog>

      {/* Create / edit project dialog */}
      <Dialog
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={editingProject ? 'Edit monthly project' : 'New monthly project'}
        description="Focus on one meaningful outcome for the next 30 days."
        footer={
          <>
            <Button variant="quiet" onClick={() => setProjectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!pTitle.trim()} onClick={handleSaveProject}>
              {editingProject ? 'Save project' : 'Create project'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="p-title" className="block text-sm font-medium mb-1.5">
              Project name
            </label>
            <input
              id="p-title"
              type="text"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="e.g., Ship version 1 of my portfolio"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="p-outcome" className="block text-sm font-medium mb-1.5">
              Desired outcome
            </label>
            <textarea
              id="p-outcome"
              rows={2}
              value={pOutcome}
              onChange={(e) => setPOutcome(e.target.value)}
              placeholder="What does done look like?"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm resize-y"
            />
          </div>
          <div>
            <label htmlFor="p-why" className="block text-sm font-medium mb-1.5">
              Why it matters <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <textarea
              id="p-why"
              rows={2}
              value={pWhy}
              onChange={(e) => setPWhy(e.target.value)}
              placeholder="How does this connect to your one-year mission?"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm resize-y"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="p-skills" className="block text-sm font-medium mb-1.5">
                Skills / resources <span className="text-[var(--text-muted)] font-normal">(comma-separated)</span>
              </label>
              <input
                id="p-skills"
                type="text"
                value={pSkills}
                onChange={(e) => setPSkills(e.target.value)}
                placeholder="Writing, design, focus"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="p-status" className="block text-sm font-medium mb-1.5">
                Status
              </label>
              <select
                id="p-status"
                value={pStatus}
                onChange={(e) => setPStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Delete project confirmation */}
      <Dialog
        open={Boolean(deleteProjectTarget)}
        onClose={() => setDeleteProjectTarget(null)}
        title="Remove project?"
        description="This removes the project along with its milestones and tasks."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteProjectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteProjectTarget) deleteProject(deleteProjectTarget.id);
                setDeleteProjectTarget(null);
              }}
            >
              Remove project
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Remove <strong className="text-[var(--text)]">&ldquo;{deleteProjectTarget?.title}&rdquo;</strong>?
        </p>
      </Dialog>
    </div>
  );
}
