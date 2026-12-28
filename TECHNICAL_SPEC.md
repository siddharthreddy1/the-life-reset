# Technical specification

## 1. Preferred stack

- React
- Vite
- TypeScript
- Tailwind CSS (optional but recommended)
- Accessible UI primitives; shadcn/ui may be used selectively
- Lucide React icons
- Recharts only if a chart materially improves understanding

Keep dependencies minimal. Use stable current versions compatible with the installed Node environment.

## 2. Hosting architecture

Build a static client-side application suitable for Cloudflare Pages free tier or GitHub Pages.

No server is required. No paid service, database, API key, authentication provider, or AI API may be required.

If using client-side routing, configure host fallback correctly. For Cloudflare Pages, include the appropriate SPA fallback behavior (for example, ensure the deployment serves the app entry point for app routes). Verify refresh on nested routes.

## 3. Data model

Use a versioned root schema, for example:

```ts
interface AppData {
  schemaVersion: number;
  profile: {
    nickname?: string;
    startDate?: string;
    theme: "light" | "dark" | "system";
    availability?: string;
  };
  reflections: Record<string, {
    answer: string;
    updatedAt: string;
    skipped?: boolean;
  }>;
  checkpoints: Array<{
    id: string;
    time: string;
    prompt: string;
    answer: string;
    status: "pending" | "completed" | "skipped";
    date: string;
  }>;
  blueprint: {
    antiVision: string;
    vision: string;
    yearlyMission: string;
    monthlyProject: string;
    dailyLevers: string[];
    constraints: string[];
  };
  quests: Array<{
    id: string;
    date: string;
    title: string;
    description?: string;
    durationMinutes?: number;
    priority: "low" | "normal" | "high";
    scheduledTime?: string;
    completed: boolean;
    completedAt?: string;
  }>;
  projects: Array<{
    id: string;
    title: string;
    desiredOutcome: string;
    whyItMatters?: string;
    skills: string[];
    milestones: Array<{
      id: string;
      title: string;
      completed: boolean;
    }>;
  }>;
  weeklyReviews: Array<{
    weekStart: string;
    answers: Record<string, string>;
    updatedAt: string;
  }>;
  xp: {
    total: number;
    awardedEventIds: string[];
  };
}
```

This is an illustrative contract. Refine it as needed, but retain schema versioning, stable IDs, dates, and safe migrations.

## 4. Persistence

Use localStorage for modest data or IndexedDB if the implementation benefits from larger structured records. Choose one primary storage strategy and document it.

Requirements:
- Autosave with a short debounce.
- Save status indicator.
- Catch quota and serialization errors.
- Do not silently discard data on parse errors.
- Initialize sensible defaults for first use.
- Validate imported data.
- Migrate known older schema versions.
- Do not use localStorage as a security boundary.
- Do not store secrets (there should be none).

Warn users that browser data may be removed by clearing site data or using a different browser/device.

## 5. Export and import

JSON export:
- Include schema version and export timestamp.
- Use a meaningful filename, e.g. `the-life-reset-backup-YYYY-MM-DD.json`.

Import:
- Parse and validate.
- Show a preview (profile, reflection count, quest count, export date).
- Ask for confirmation before replacing existing data.
- Provide a safe backup/export reminder before replacement.
- Reject malformed or unsupported versions with a clear explanation.
- Never execute imported content as code.

Print:
- Provide a clean print stylesheet for the blueprint.
- Use browser print / Save as PDF.
- Hide navigation and controls in print mode.

## 6. Notifications

Notifications are optional. Request browser permission only after a user explicitly enables reminders. Do not ask on initial page load. The app must remain fully functional if notifications are denied or unsupported. Do not promise reliable scheduled notifications while the app is closed unless a supported implementation is verified.

## 7. PWA

Optional if it can be implemented reliably:
- Manifest and icons.
- Service worker caching app shell and static assets.
- Offline fallback.
- Version-aware cache updates.
- Do not cache or transmit personal journal data through a third-party service.
- Test updates and stale cache behavior.
If PWA complexity threatens data integrity or build reliability, ship the core app first and document PWA as a future enhancement.

## 8. Security and privacy

- No analytics by default.
- No remote logging of user input.
- No external AI API.
- No user accounts.
- Avoid injecting user-entered content as HTML.
- Render user text safely.
- Validate imported JSON.
- Confirm destructive data deletion.
- Explain local-only storage accurately.
- Do not claim end-to-end encryption; local browser storage is not encrypted by this app.

## 9. Quality and performance

- TypeScript strict mode where practical.
- Reusable components and hooks.
- Avoid unnecessary global state complexity.
- Handle empty and error states.
- Lazy-load only when useful.
- Keep initial bundle reasonably small.
- No console errors in normal flows.
- Add unit tests for storage, import validation, XP award idempotency, and progress calculations where practical.
- Run lint/typecheck/test/build scripts where configured.

## 10. Required scripts

At minimum:
- `npm run dev`
- `npm run build`
- `npm run preview`

Add lint and test scripts if the corresponding tools are configured.

## 11. Repository hygiene

Include:
- README.md
- DEPLOYMENT.md
- .gitignore
- package.json
- Source code
- Public manifest/icons if PWA is implemented

Do not commit generated secrets, local user data, or environment files.
