# Design specification — THE LIFE RESET

## Creative direction

Premium editorial meets calm personal productivity. The product should feel reflective, human, spacious, and quietly motivating — not like a generic SaaS dashboard or childish game.

## Visual system

Suggested palette:
- Deep charcoal: `#171817`
- Near-black: `#101211`
- Warm ivory: `#F4EFE6`
- Muted stone: `#B9B4AA`
- Soft gold / amber: `#C9A66B`
- Muted green for completion: `#78927C`
- Border: low-contrast warm grey

Provide both dark and light themes. Ensure contrast meets WCAG AA for normal text.

Typography:
- Editorial serif for large headlines (e.g. Playfair Display or a suitable system fallback).
- Highly readable sans-serif for body and UI (e.g. Inter or Manrope).
- Clear type scale and comfortable line length.
- Avoid excessive all-caps text.

## Layout

Desktop:
- Calm top bar or left navigation.
- Content width optimized for reading and journaling.
- Optional progress rail for guided exercises.
- Blueprint cards in a balanced grid.

Mobile:
- Single-column layout.
- Thumb-friendly controls.
- Sticky but unobtrusive progress/navigation where useful.
- Avoid horizontal scrolling.
- Textareas should be comfortable to use on small screens.
- Ensure modals fit the viewport and can be dismissed accessibly.

## Landing page composition

1. Hero with clear headline, short explanation, primary CTA.
2. Three-phase journey overview.
3. What users will create: a personal Life Blueprint.
4. Privacy-first explanation.
5. Source attribution.
6. Final CTA.

Use abstract shapes, typography, gradients, or CSS illustrations if appropriate. Do not rely on copyrighted images or external image services for essential UI.

## Reflection experience

- One question at a time or small coherent groups.
- Strong hierarchy: phase → section → question.
- Large text entry area.
- Optional writing hints can be expanded, not always visible.
- Clear save status: “Saving…”, “Saved on this device”, or an error with retry guidance.
- Previous, Next, Skip for now.
- Progress must not make skipped questions feel like failure.

## Blueprint

Use six visually distinct but coherent cards:
- Anti-vision
- Vision
- One-year mission
- One-month project
- Daily levers
- Constraints

Make the blueprint attractive in print. Avoid dark backgrounds in print output; use white background, dark text, and restrained accent lines.

## Gamification

Sophisticated, understated game language. Use progress bars, milestone markers, XP totals, and a calendar. Avoid cartoon mascots, casino-like rewards, aggressive streaks, red failure states, or shame-based copy.

## Motion

Use subtle transitions only. Respect `prefers-reduced-motion`. Avoid motion that delays navigation or distracts from writing.

## Components and states

Design and implement:
- Buttons: primary, secondary, quiet, destructive.
- Inputs and textareas with visible labels and focus rings.
- Cards.
- Progress indicators.
- Navigation.
- Dialogs and confirmation prompts.
- Toasts/status messages.
- Empty states.
- Error states.
- Loading states only where genuinely needed.
- Save status.
- Calendar states.

Every interactive control must have hover, focus, disabled, and active states as appropriate.

## Accessibility

- Semantic HTML.
- Keyboard navigation.
- Visible focus.
- Proper labels and accessible names.
- Dialog focus management.
- Do not use color alone to communicate status.
- Adequate contrast.
- Reduced-motion support.
- Announce save and completion status where appropriate.
