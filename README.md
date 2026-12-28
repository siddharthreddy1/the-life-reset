# THE LIFE RESET — 2027

**One day to rethink your life. One year to transform it.**

A premium, responsive, privacy-first guided life reflection and action-planning web app built with React, Vite, TypeScript, and Tailwind CSS. No accounts, no backend, no paid services, no analytics, and no AI API calls.

## Source attribution

Inspired by Dan Koe's article, ["How to fix your entire life in 1 day"](https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1).

This is an independent, community-built project inspired by broad concepts in the article. It is not affiliated with, endorsed by, or sponsored by Dan Koe. All prompts, copy, and implementation are original.

## Features

- **Editorial Landing Page (`/`)**: Hero, three-phase rhythm overview, Life Blueprint preview, honest expectations ("what this is and is not"), privacy explanation, and source attribution.
- **Optional Onboarding**: Optional nickname, reset start date, preferred theme (`dark`, `light`, `system`), and approximate daily availability — zero required fields.
- **Guided Reflection (`/reset`)**:
  - Phase A — Morning: Current reality (4 prompts), Anti-vision (7 prompts + summary), Vision (3 prompts + summary).
  - Phase C — Evening synthesis (7 prompts bridging insights to 1-year direction, 1-month project, and daily actions).
  - One prompt at a time, expandable optional writing hints, skip/revisit without shame, pause & resume, progress rail, and debounced autosave with visible status.
- **Day Timeline (`/timeline`)**:
  - Phase B — 6 editable reflection checkpoints (`11:00`, `13:30`, `15:15`, `17:00`, `19:30`, `21:00`), late/out-of-order completion, custom checkpoints, and optional walk/quiet moment prompts.
  - Opt-in browser notifications (only requested on explicit click; fires while the app tab stays open).
- **Life Blueprint (`/blueprint`)**:
  - 6 editable cards: Anti-vision, Vision, One-year mission, One-month project, Daily levers, and Constraints.
  - Deterministic **"Build my life blueprint"** compiler that pulls only from user-entered reflection answers (never invents blanks).
  - Print-friendly light-mode stylesheet (`Print / PDF`) and explicit **Copy summary** preview modal.
- **Daily Missions (`/missions`)**:
  - Daily greeting, current one-year mission, monthly project / boss fight tracker (milestones, tasks, manual progress fallback), daily quests CRUD with priorities/times/durations, Plan tomorrow flow, morning & evening daily reflections.
  - Idempotent XP system (`+10` quest, `+20` daily high-priority bonus once per day, `+30` weekly review once per week) — reopening never double-awards and missed days never deduct XP.
- **Progress (`/progress`)**:
  - Transparent level thresholds, non-shaming summary metrics, interactive Monday-first monthly calendar with shape + label + color indicators, and selected-day detail view.
- **Weekly Review (`/review`)**:
  - Week selector, factual weekly summary counts, 7 reflection prompts, idempotent completion reward, and editable review history.
- **Settings & Backup (`/settings`)**:
  - Live theme toggle, profile preferences, optional reminder toggle, versioned JSON export (`the-life-reset-backup-YYYY-MM-DD.json`), validated JSON import with preview + **Merge** or **Replace** confirmation, strong `RESET` confirmation for clearing local data, privacy notes, and attribution.

## Privacy & storage

- All journal and plan data is stored locally in this browser via `localStorage` under `the-life-reset:v1:data`.
- Data is **not** automatically synced between devices and is **not** encrypted by this app.
- Use **Settings & Backup → Export JSON backup** to create a copy or transfer data to another device.
- Clearing browser/site data may remove saved local records.
- Zero external font requests: `Inter` and `Playfair Display` are bundled locally with `@fontsource`.

## Local development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (commonly `http://localhost:5173`).

## Typecheck, test, and production build

```bash
npm run typecheck
npm run test
npm run build
npm run preview
```

The production static build is generated in `dist/` and includes `dist/_redirects` (`/* /index.html 200`) for Cloudflare Pages SPA fallback routing.

## Free deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step GitHub + Cloudflare Pages free tier (and GitHub Pages alternative) instructions.

## Known limitations

- Browser notifications for daytime checkpoints are opt-in and only fire while the app tab stays open (no backend push server).
- Local storage is unencrypted browser storage and does not sync across devices automatically.
- Offline PWA service-worker caching is not included in v1 to avoid stale-cache complexity; static assets and fonts are bundled locally.
