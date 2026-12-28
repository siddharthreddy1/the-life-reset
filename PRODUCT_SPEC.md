# Product specification — THE LIFE RESET 2027

## 1. Product summary

**Name:** THE LIFE RESET  
**Tagline:** One day to rethink your life. One year to transform it.  
**Campaign:** 2027  
**Concept:** A guided, self-directed experience that helps a person reflect honestly, articulate a desired direction, and turn that direction into manageable projects and daily actions.

Primary inspiration:
Dan Koe, “How to fix your entire life in 1 day”:
https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1

This is an independent community project inspired by the article's broad concepts. Do not claim official affiliation, endorsement, or partnership. Write original explanations and prompts; do not reproduce article passages.

## 2. Audience and product principles

Designed for friends, colleagues, and public communities. Users may have different ages, backgrounds, goals, and levels of experience.

Principles:
- No registration, login, email, or payment.
- No backend or third-party AI requirement.
- Private-by-default local storage.
- One question or small group at a time; avoid overwhelming walls of text.
- Users may pause, skip, revisit, edit, and export.
- Encouraging, non-judgmental language.
- No diagnosis, therapy claims, or claims that the exercises guarantee transformation.
- Gamification supports consistency; it must not measure human worth.

## 3. Main navigation

1. Home
2. My Reset
3. Day Timeline
4. Life Blueprint
5. Daily Missions
6. Progress
7. Weekly Review
8. Settings & Backup

Use a clear responsive navigation: sidebar on desktop, bottom navigation or accessible menu on mobile.

## 4. Landing page

Hero:
- Eyebrow: “A NEW CHAPTER · 2027”
- Headline: “Your life won't change until you do.”
- Supporting text: “Forget another list of resolutions. Take one intentional day to examine where you are, discover where you want to go, and build a system to move forward.”
- Primary CTA: “Start my life reset”
- Secondary CTA: “Explore the method”

Explain the three phases:
- Morning: reflect on current reality, patterns, anti-vision, and vision.
- Throughout the day: pause at checkpoints to notice automatic behavior.
- Evening: synthesize insights into a personal blueprint and next actions.

Include:
- What the experience is and is not.
- Privacy explanation.
- Estimated time: approximately 2–3 hours of focused reflection, plus optional checkpoints through the day. Let users pace it.
- Source attribution and article link.
- A clear note that users can save progress locally and export a backup.

## 5. Optional onboarding

Collect only optional nickname, reset start date, preferred theme, and approximate daily availability. Do not require any field. Avoid collecting email or sensitive profile data.

Explain:
- Answers are saved in this browser on this device.
- No account is needed.
- Export a JSON backup to move data to another device.
- Clearing browser data may remove local app data.

## 6. Guided reset

Create a step-by-step flow with:
- Phase and exercise title.
- Progress indicator.
- Estimated duration.
- Previous / next navigation.
- Skip and revisit.
- Autosave status.
- Large comfortable text areas.
- Optional prompt hints.
- Ability to pause and resume.

### Phase A — Morning: psychological excavation

Subsection A1 — Current reality:
1. What persistent dissatisfaction have you learned to accept?
2. What are three things you repeatedly complain about but rarely change?
3. What do your actions reveal about what you actually prioritize?
4. What uncomfortable truth about your current life are you avoiding?

Subsection A2 — Anti-vision:
5. Imagine nothing changes for five years. Describe an ordinary Tuesday in your life.
6. Imagine ten years pass without changing direction. What opportunities might you have missed?
7. At the end of your life, what would you regret never attempting?
8. Who is already living a future you are afraid of? What does that make you notice?
9. What identity or expectation might you need to loosen to change?
10. What uncomfortable reason might explain why you have not changed?
11. What are you protecting yourself from, and what might that protection be costing you?

Provide a summary field: “The future I do not want to drift into…”

Subsection A3 — Vision:
12. Imagine you could design your ideal life three years from now. What would an ordinary Tuesday look like?
13. What would you need to believe or practice for that life to feel more natural?
14. What is one action you could take this week to move in that direction?

Provide a summary field: “The future I want to build…”

### Phase B — Throughout the day: break autopilot

Create editable reflection checkpoints. Suggested defaults:
- 11:00 — What am I avoiding right now through my current activity?
- 13:30 — If someone observed my last two hours, what might they conclude I prioritize?
- 15:15 — Am I moving toward the life I want or away from the life I want to avoid?
- 17:00 — What important thing am I pretending is not important?
- 19:30 — What did I do today to protect an identity rather than follow a genuine priority?
- 21:00 — When did I feel most engaged today? When did I feel least engaged?

Requirements:
- Times are user-editable.
- Allow completing checkpoints late or out of order.
- Show completed, pending, and skipped states without shame.
- Optional browser notifications only after explicit permission; core app works without them.
- Include optional prompts for walks or quiet moments:
  - What might change if I stopped needing others to see me in a particular way?
  - Where might I be trading meaningful experiences for comfort?
  - What small action could I take tomorrow that reflects the person I want to become?

### Phase C — Evening: synthesis

Ask:
1. What now feels most true about why you have felt stuck?
2. What recurring pattern or belief would you like to work on changing?
3. Write one sentence describing the future you refuse to accept.
4. Write one sentence describing the future you are building toward.
5. One-year direction: what meaningful change would show that you are moving forward?
6. One-month project: what could you learn, build, or accomplish next?
7. Daily actions: what two or three actions can you schedule for tomorrow?

Do not auto-generate psychological interpretations. The app may organize and display user-entered content, but it must not infer diagnoses or hidden motives.

## 7. Life Blueprint

Compile the user's existing answers into editable cards:
1. Anti-vision — future they do not want.
2. Vision — future they want to build.
3. One-year mission — primary direction.
4. One-month project — immediate meaningful project.
5. Daily levers — two or three repeatable actions.
6. Constraints — what they refuse to sacrifice.

Constraints examples may include well-being, relationships, financial stability, values, and rest. These are examples, not assumptions about the user.

Button: “Build my life blueprint”. It should organize existing user inputs and clearly show blank fields that need attention. Never invent missing answers.

Provide:
- Print-friendly layout.
- Browser print / Save as PDF.
- Optional shareable text summary, only after user chooses to copy it.
- Edit capability at all times.

## 8. Life as a game — execution system

Use a sophisticated metaphor:
- Vision = how you want to win.
- Anti-vision = what you want to avoid drifting toward.
- One-year mission = main mission.
- One-month project = boss fight / major project.
- Daily levers = daily quests.
- Constraints = game rules.

### Daily quests
Each quest supports title, optional description, estimated duration, priority, scheduled time, completion status, and date.

Allow create, edit, complete, reopen, and delete with confirmation where appropriate. Users can review prior days.

### XP
Suggested optional motivation model:
- Complete a quest: +10 XP.
- Complete all priority quests for a day: +20 bonus XP.
- Complete a weekly review: +30 XP.

Avoid double-awarding XP when toggling or reopening a quest. Define and test a consistent policy. Do not deduct XP for missed tasks. Provide a way to correct accidental completion. XP is playful feedback, not a measure of personal value.

Create levels with transparent thresholds. Avoid manipulative streak mechanics.

### Monthly project / boss fight
Fields:
- Project name.
- Desired outcome.
- Why it matters.
- Skills or resources to develop.
- Milestones.
- Tasks.
- Status and progress.

Progress should be based on completed milestones or user-selected progress, not arbitrary fabricated values.

### Progress calendar
Show days with completed quests, partial activity, or no recorded activity. Clicking a day opens its tasks and reflections. Do not label inactive days as failures.

## 9. Daily dashboard

Show:
- Friendly greeting using optional nickname.
- Current one-year mission.
- Current monthly project.
- Today's 2–3 priority actions.
- Quest list with completion controls.
- Daily reflection: “What matters most today?”, “What could distract me?”, “What is one action my future self would take?”
- Progress and XP.
- Evening check-in: “What went well?”, “What did I learn?”, “What should I adjust tomorrow?”

Allow starting tomorrow's plan without deleting today's record.

## 10. Weekly review

Questions:
1. What meaningful progress did I make?
2. Which actions produced the greatest results?
3. What distracted me?
4. What did I learn?
5. What should I stop doing?
6. What should I continue doing?
7. What is my single most important priority next week?

Show a review history and simple weekly summary. Users can edit past reviews.

## 11. Settings and data management

- Theme selection.
- Optional nickname and preferences.
- Export all data as versioned JSON.
- Import and validate JSON backup, with a preview and confirmation before replacing or merging.
- Print blueprint.
- Clear all local app data with a strong confirmation.
- Privacy explanation.
- Source attribution.

No analytics by default. No network transmission of journal content. No third-party AI API.

## 12. Definition of done

The app is complete only when:
- The full journey is implemented.
- All controls work.
- Data survives refresh.
- Import/export works.
- Blueprint prints cleanly.
- Mobile and desktop layouts work.
- Keyboard and reduced-motion accessibility are considered.
- Production build succeeds.
- Deployment instructions are included.
