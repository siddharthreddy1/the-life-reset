export const SOURCE_ATTRIBUTION = {
  author: 'Dan Koe',
  articleTitle: 'How to fix your entire life in 1 day',
  articleUrl: 'https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1',
  disclaimer:
    'An independent, community-built project inspired by broad concepts in Dan Koe’s article. Not affiliated with, endorsed by, or sponsored by the author. All prompts and copy here are original.',
};

export const APP_META = {
  name: 'THE LIFE RESET',
  campaign: '2027',
  tagline: 'One day to rethink your life. One year to transform it.',
};

export const PRIVACY_COPY =
  'Your reflections are saved in this browser on this device. They are not sent to an account or server by this app. If you want to use another device, export a backup and import it there. Clearing browser/site data may remove your saved reflections.';

export const OPENING_COPY =
  'Welcome to your reset. This is a space to pause, look honestly at where you are, and decide what deserves your attention next. You do not need perfect answers. Take your time, write what feels true, and return whenever you need.';

export const NON_SHAMING_LINES = [
  'Pick up where you are.',
  "A pause doesn't erase your progress.",
  'You can adjust the plan as you learn.',
  'A quiet day is still part of your story.',
];

export type ResetPhaseId = 'morning' | 'evening';

export interface ResetPrompt {
  id: string;
  phase: ResetPhaseId;
  sectionId: 'current-reality' | 'anti-vision' | 'vision' | 'synthesis';
  sectionTitle: string;
  numberLabel: string;
  question: string;
  hint: string;
  estimatedMinutes: number;
  isSummary?: boolean;
  placeholder?: string;
}

export interface ResetSectionMeta {
  id: ResetPrompt['sectionId'];
  phase: ResetPhaseId;
  title: string;
  subtitle: string;
  intro: string;
  estimatedLabel: string;
}

export const RESET_SECTIONS: ResetSectionMeta[] = [
  {
    id: 'current-reality',
    phase: 'morning',
    title: 'Current reality',
    subtitle: 'Phase A1 · Morning',
    intro:
      "Before choosing a new direction, take an honest look at the one you're currently travelling. Notice what you have accepted, what you keep postponing, and what your everyday choices may be revealing.",
    estimatedLabel: '25–35 min',
  },
  {
    id: 'anti-vision',
    phase: 'morning',
    title: 'Anti-vision',
    subtitle: 'Phase A2 · Morning',
    intro:
      'This is not about frightening yourself into action. It is about making the cost of drifting visible, so you can make a more deliberate choice.',
    estimatedLabel: '40–55 min',
  },
  {
    id: 'vision',
    phase: 'morning',
    title: 'Vision',
    subtitle: 'Phase A3 · Morning',
    intro:
      'Describe a life that feels meaningful in ordinary moments, not just impressive from the outside. Focus on what a normal day looks and feels like.',
    estimatedLabel: '25–35 min',
  },
  {
    id: 'synthesis',
    phase: 'evening',
    title: 'Evening synthesis',
    subtitle: 'Phase C · Evening',
    intro:
      'Gather what you noticed. Choose a direction, identify one meaningful project, and decide what small actions can begin tomorrow.',
    estimatedLabel: '30–40 min',
  },
];

export const RESET_PROMPTS: ResetPrompt[] = [
  // Phase A1 — Current reality
  {
    id: 'a1_q1',
    phase: 'morning',
    sectionId: 'current-reality',
    sectionTitle: 'Current reality',
    numberLabel: '01',
    question: 'What persistent dissatisfaction have you learned to accept?',
    hint: 'Think of something mildly draining that you stopped questioning because it started to feel normal — in work, energy, routines, or relationships.',
    estimatedMinutes: 6,
  },
  {
    id: 'a1_q2',
    phase: 'morning',
    sectionId: 'current-reality',
    sectionTitle: 'Current reality',
    numberLabel: '02',
    question: 'What are three things you repeatedly complain about but rarely change?',
    hint: 'Write down the complaints without judging yourself. Repetition often highlights where effort, fear, or unclear boundaries live.',
    estimatedMinutes: 7,
  },
  {
    id: 'a1_q3',
    phase: 'morning',
    sectionId: 'current-reality',
    sectionTitle: 'Current reality',
    numberLabel: '03',
    question: 'What do your actions reveal about what you actually prioritize?',
    hint: 'Look at your calendar, screen time, and energy over the last two weeks. Describe what received your best hours rather than what you wish did.',
    estimatedMinutes: 7,
  },
  {
    id: 'a1_q4',
    phase: 'morning',
    sectionId: 'current-reality',
    sectionTitle: 'Current reality',
    numberLabel: '04',
    question: 'What uncomfortable truth about your current life are you avoiding?',
    hint: 'You do not need to solve it right now. Naming it plainly in one or two honest sentences is enough.',
    estimatedMinutes: 8,
  },

  // Phase A2 — Anti-vision
  {
    id: 'a2_q5',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '05',
    question: 'Imagine nothing changes for five years. Describe an ordinary Tuesday in your life.',
    hint: 'Walk through the day from waking up to going to sleep. Include how your body feels, what work looks like, and what occupies your mind.',
    estimatedMinutes: 8,
  },
  {
    id: 'a2_q6',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '06',
    question: 'Imagine ten years pass without changing direction. What opportunities might you have missed?',
    hint: 'Consider skills left unbuilt, places unseen, creative projects shelved, or relationships left shallow.',
    estimatedMinutes: 7,
  },
  {
    id: 'a2_q7',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '07',
    question: 'At the end of your life, what would you regret never attempting?',
    hint: 'Focus on experiments and commitments you genuinely care about — not things you think you are supposed to want.',
    estimatedMinutes: 7,
  },
  {
    id: 'a2_q8',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '08',
    question: 'Who is already living a future you are afraid of? What does that make you notice?',
    hint: 'Approach this with compassion rather than criticism. Notice which habits, trade-offs, or attitudes create that trajectory.',
    estimatedMinutes: 6,
  },
  {
    id: 'a2_q9',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '09',
    question: 'What identity or expectation might you need to loosen to change?',
    hint: 'For example: always being the agreeable one, avoiding beginner mistakes, or clinging to an outdated version of who you used to be.',
    estimatedMinutes: 6,
  },
  {
    id: 'a2_q10',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '10',
    question: 'What uncomfortable reason might explain why you have not changed?',
    hint: 'Sometimes staying the same protects comfort, predictability, or a familiar story. What quiet benefit has the status quo been offering?',
    estimatedMinutes: 6,
  },
  {
    id: 'a2_q11',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: '11',
    question: 'What are you protecting yourself from, and what might that protection be costing you?',
    hint: 'Think about embarrassment, rejection, uncertainty, or effort — and what stays out of reach because you guard against them.',
    estimatedMinutes: 6,
  },
  {
    id: 'a2_summary',
    phase: 'morning',
    sectionId: 'anti-vision',
    sectionTitle: 'Anti-vision',
    numberLabel: 'Summary',
    question: 'The future I do not want to drift into…',
    hint: 'Distill your anti-vision notes into a clear, grounded paragraph or a few crisp sentences. You can refine this later in your Life Blueprint.',
    estimatedMinutes: 5,
    isSummary: true,
    placeholder: 'Describe in your own words the trajectory you want to step away from…',
  },

  // Phase A3 — Vision
  {
    id: 'a3_q12',
    phase: 'morning',
    sectionId: 'vision',
    sectionTitle: 'Vision',
    numberLabel: '12',
    question: 'Imagine you could design your ideal life three years from now. What would an ordinary Tuesday look like?',
    hint: 'Be concrete and realistic: when you wake up, who you spend time with, what kind of work absorbs you, and how the evening feels.',
    estimatedMinutes: 10,
  },
  {
    id: 'a3_q13',
    phase: 'morning',
    sectionId: 'vision',
    sectionTitle: 'Vision',
    numberLabel: '13',
    question: 'What would you need to believe or practice for that life to feel more natural?',
    hint: 'Consider everyday habits, skills, standards, or quiet shifts in perspective that support the life you just sketched.',
    estimatedMinutes: 8,
  },
  {
    id: 'a3_q14',
    phase: 'morning',
    sectionId: 'vision',
    sectionTitle: 'Vision',
    numberLabel: '14',
    question: 'What is one action you could take this week to move in that direction?',
    hint: 'Smaller and concrete beats grand and vague. Aim for something you could genuinely place on your calendar.',
    estimatedMinutes: 5,
  },
  {
    id: 'a3_summary',
    phase: 'morning',
    sectionId: 'vision',
    sectionTitle: 'Vision',
    numberLabel: 'Summary',
    question: 'The future I want to build…',
    hint: 'Summarize the direction you are choosing to build toward. Ordinary clarity matters more than dramatic language.',
    estimatedMinutes: 5,
    isSummary: true,
    placeholder: 'Describe the life and everyday rhythm you are moving toward…',
  },

  // Phase C — Evening synthesis
  {
    id: 'c_q1',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '01',
    question: 'What now feels most true about why you have felt stuck?',
    hint: 'Glance back at your morning notes and daytime checkpoints. Look for the simplest honest explanation without blaming yourself.',
    estimatedMinutes: 5,
  },
  {
    id: 'c_q2',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '02',
    question: 'What recurring pattern or belief would you like to work on changing?',
    hint: 'Pick one pattern that showed up more than once today — focusing on a single lever keeps change manageable.',
    estimatedMinutes: 5,
  },
  {
    id: 'c_q3',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '03',
    question: 'Write one sentence describing the future you refuse to accept.',
    hint: 'Keep it vivid and personal — one sentence you can remember on tired days.',
    estimatedMinutes: 4,
    placeholder: 'One clear sentence describing your anti-vision…',
  },
  {
    id: 'c_q4',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '04',
    question: 'Write one sentence describing the future you are building toward.',
    hint: 'Write it as a direction rather than a rigid checklist.',
    estimatedMinutes: 4,
    placeholder: 'One clear sentence describing your vision…',
  },
  {
    id: 'c_q5',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '05',
    question: 'One-year direction: what meaningful change would show that you are moving forward?',
    hint: 'Choose a primary theme or tangible outcome for the next twelve months that aligns with your vision.',
    estimatedMinutes: 6,
    placeholder: 'Your primary direction for the next year…',
  },
  {
    id: 'c_q6',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '06',
    question: 'One-month project: what could you learn, build, or accomplish next?',
    hint: 'Choose a concrete, bounded project for the next 30 days — something you can finish or meaningfully advance.',
    estimatedMinutes: 6,
    placeholder: 'Your immediate meaningful project…',
  },
  {
    id: 'c_q7',
    phase: 'evening',
    sectionId: 'synthesis',
    sectionTitle: 'Evening synthesis',
    numberLabel: '07',
    question: 'Daily actions: what two or three actions can you schedule for tomorrow?',
    hint: 'Put each action on its own line so your Life Blueprint can import them cleanly as daily levers.',
    estimatedMinutes: 5,
    placeholder: 'Action 1\nAction 2\nAction 3',
  },
];

export const DEFAULT_CHECKPOINTS: Array<{ time: string; prompt: string }> = [
  {
    time: '11:00',
    prompt: 'What am I avoiding right now through my current activity?',
  },
  {
    time: '13:30',
    prompt: 'If someone observed my last two hours, what might they conclude I prioritize?',
  },
  {
    time: '15:15',
    prompt: 'Am I moving toward the life I want or away from the life I want to avoid?',
  },
  {
    time: '17:00',
    prompt: 'What important thing am I pretending is not important?',
  },
  {
    time: '19:30',
    prompt: 'What did I do today to protect an identity rather than follow a genuine priority?',
  },
  {
    time: '21:00',
    prompt: 'When did I feel most engaged today? When did I feel least engaged?',
  },
];

export const WALK_PROMPTS: Array<{ id: string; prompt: string; hint: string }> = [
  {
    id: 'walk_1',
    prompt: 'What might change if I stopped needing others to see me in a particular way?',
    hint: 'Useful on a short walk without headphones or during a quiet pause.',
  },
  {
    id: 'walk_2',
    prompt: 'Where might I be trading meaningful experiences for comfort?',
    hint: 'Notice without shaming — comfort is human, and awareness widens your options.',
  },
  {
    id: 'walk_3',
    prompt: 'What small action could I take tomorrow that reflects the person I want to become?',
    hint: 'Keep it small enough that it feels realistic even on a busy day.',
  },
];

export const CONSTRAINT_EXAMPLES = [
  'Sleep & physical well-being',
  'Close relationships & family time',
  'Financial stability',
  'Personal values & integrity',
  'Unscheduled rest & recovery',
];

export const WEEKLY_REVIEW_PROMPTS: Array<{
  id: string;
  numberLabel: string;
  question: string;
  hint: string;
}> = [
  {
    id: 'wr_1',
    numberLabel: '01',
    question: 'What meaningful progress did I make?',
    hint: 'Include quiet wins, honest conversations, or small steps forward.',
  },
  {
    id: 'wr_2',
    numberLabel: '02',
    question: 'Which actions produced the greatest results?',
    hint: 'Notice which efforts genuinely moved the needle instead of merely keeping you busy.',
  },
  {
    id: 'wr_3',
    numberLabel: '03',
    question: 'What distracted me?',
    hint: 'Look at patterns, environments, or digital habits that pulled focus away.',
  },
  {
    id: 'wr_4',
    numberLabel: '04',
    question: 'What did I learn?',
    hint: 'About your energy, the project, your habits, or what matters most right now.',
  },
  {
    id: 'wr_5',
    numberLabel: '05',
    question: 'What should I stop doing?',
    hint: 'Name one low-value habit, obligation, or distraction you can gently drop.',
  },
  {
    id: 'wr_6',
    numberLabel: '06',
    question: 'What should I continue doing?',
    hint: 'Reinforce what worked well this week so you keep doing it.',
  },
  {
    id: 'wr_7',
    numberLabel: '07',
    question: 'What is my single most important priority next week?',
    hint: 'Choose one clear anchor so next week starts with calm focus.',
  },
];

export const DAILY_REFLECTION_PROMPTS = {
  morning: [
    { key: 'mattersMost' as const, label: 'What matters most today?' },
    { key: 'distractors' as const, label: 'What could distract me?' },
    { key: 'futureSelfAction' as const, label: 'What is one action my future self would take?' },
  ],
  evening: [
    { key: 'wentWell' as const, label: 'What went well?' },
    { key: 'learned' as const, label: 'What did I learn?' },
    { key: 'adjustTomorrow' as const, label: 'What should I adjust tomorrow?' },
  ],
};

export const DAYTIME_INTRO =
  'Pause for a moment. Notice what has been getting your attention and whether it matches what matters to you. There is no need to judge the answer.';
