# START HERE — single instruction for Google Antigravity

Copy the entire instruction below into the Antigravity agent chat after opening this folder as your workspace.

---

## MASTER BUILD INSTRUCTION

You are the product team for **THE LIFE RESET — 2027**: a premium, responsive, privacy-first guided life reflection and action-planning web app.

**First, read every Markdown file in this workspace**, including:
- `PRODUCT_SPEC.md`
- `DESIGN_SPEC.md`
- `TECHNICAL_SPEC.md`
- `CONTENT_AND_PROMPTS.md`
- `QA_CHECKLIST.md`
- `DEPLOYMENT.md`

Treat these documents as the source of truth. If any detail conflicts, prioritize privacy and data integrity, then the product specification, then design preferences.

### Work method

1. Inspect the workspace and report what files you found.
2. Produce a concise implementation plan with architecture, page map, data model, milestones, and risks.
3. Do not overwrite or delete existing user files without explaining why and asking first.
4. After presenting the plan, proceed with implementation in sensible phases. Do not stop after a mockup or landing page.
5. Build a real working application with functioning interactions, persistence, export/import, and responsive layouts.
6. Run the app, inspect it in a browser if browser tools are available, run tests and a production build, and fix issues.
7. If a capability cannot be completed reliably, document the limitation rather than faking it.
8. Keep the app free to host. Do not add paid services, mandatory accounts, API keys, server dependencies, or AI API calls.
9. Do not claim deployment is complete until the user has actually connected the repository and the hosting provider reports success.

### Required outcome

Build the full application described in the specification files. It should feel like a polished personal transformation product, not a generic checklist or SaaS template.

The main user journey must work end to end:
Landing page → optional onboarding → guided reflection → daytime checkpoints → evening synthesis → Life Blueprint → daily missions and quests → weekly review.

All journal and plan data must persist locally, survive refreshes, and be exportable/importable as a versioned JSON backup. Provide a print-friendly blueprint. Explain clearly that local data is not synced between devices.

### Technical direction

Use React + Vite + TypeScript. Use a maintainable component structure and a restrained set of dependencies. Tailwind CSS and accessible component primitives are acceptable. Use Lucide icons if needed.

Prefer a static client-side application deployable to Cloudflare Pages free tier. Include SPA routing fallback configuration if required by the chosen router/hosting setup. Make the app usable without login or registration.

### Build quality bar

- Every visible control must work.
- No fake buttons, dead links, placeholder screens, or hardcoded demo user data in the real experience.
- Reflection answers must never be invented or interpreted by the app as psychological diagnoses.
- Autosave must be reliable and visibly communicate save status.
- Provide graceful empty states and useful onboarding guidance.
- Respect reduced-motion preferences and keyboard accessibility.
- Do not punish missed days with streak resets or shame-based copy.
- Include a clear source attribution to Dan Koe and a link to the original article, without copying it verbatim or implying affiliation.

### Final handover

When finished, provide:
- What was built.
- How to run locally.
- How to run tests and build production output.
- How to deploy free using the steps in `DEPLOYMENT.md`.
- Any known limitations.
- A checklist of QA results.
- The exact files changed or created.

Start by reading the specification files and presenting the implementation plan. Then build the application.
