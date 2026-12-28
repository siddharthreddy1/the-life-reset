export type ThemeMode = 'dark' | 'light' | 'system';

export type QuestPriority = 'low' | 'normal' | 'high';

export type CheckpointStatus = 'pending' | 'completed' | 'skipped';

export type ProjectStatus = 'planning' | 'active' | 'paused' | 'completed';

export interface UserProfile {
  nickname?: string;
  startDate?: string;
  theme: ThemeMode;
  availability?: string;
  remindersEnabled?: boolean;
}

export interface ReflectionEntry {
  answer: string;
  updatedAt: string;
  skipped?: boolean;
}

export interface CheckpointItem {
  id: string;
  time: string;
  prompt: string;
  answer: string;
  status: CheckpointStatus;
  date: string;
  updatedAt?: string;
  isCustom?: boolean;
}

export interface LifeBlueprint {
  antiVision: string;
  vision: string;
  yearlyMission: string;
  monthlyProject: string;
  dailyLevers: string[];
  constraints: string[];
  updatedAt?: string;
}

export interface QuestItem {
  id: string;
  date: string;
  title: string;
  description?: string;
  durationMinutes?: number;
  priority: QuestPriority;
  scheduledTime?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface DailyReflectionLog {
  morning: {
    mattersMost: string;
    distractors: string;
    futureSelfAction: string;
  };
  evening: {
    wentWell: string;
    learned: string;
    adjustTomorrow: string;
  };
  updatedAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  desiredOutcome: string;
  whyItMatters?: string;
  skills: string[];
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  status: ProjectStatus;
  isActive: boolean;
  manualProgress?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyReview {
  weekStart: string;
  answers: Record<string, string>;
  completed: boolean;
  completedAt?: string;
  updatedAt: string;
}

export interface XPState {
  total: number;
  awardedEventIds: string[];
}

export interface AppData {
  schemaVersion: number;
  updatedAt: string;
  onboardingCompleted: boolean;
  profile: UserProfile;
  reflections: Record<string, ReflectionEntry>;
  checkpoints: CheckpointItem[];
  blueprint: LifeBlueprint;
  quests: QuestItem[];
  dailyLogs: Record<string, DailyReflectionLog>;
  projects: ProjectItem[];
  weeklyReviews: WeeklyReview[];
  xp: XPState;
}

export interface BackupEnvelope {
  app: 'the-life-reset';
  schemaVersion: number;
  exportedAt: string;
  data: AppData;
}

export interface BackupSummary {
  schemaVersion: number;
  exportedAt: string;
  nickname?: string;
  reflectionCount: number;
  checkpointCount: number;
  questCount: number;
  projectCount: number;
  weeklyReviewCount: number;
  xpTotal: number;
}

export type SaveStatus =
  | { state: 'idle' }
  | { state: 'saving' }
  | { state: 'saved'; timestamp: string }
  | { state: 'error'; message: string };
