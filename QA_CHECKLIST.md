# QA and acceptance checklist

Antigravity must test these flows and report pass/fail with notes. Fix failures before handover.

## First visit and navigation
- [ ] Landing page loads without console errors.
- [ ] Main CTA opens onboarding or the reset journey.
- [ ] Secondary navigation links work.
- [ ] Mobile navigation works with keyboard and touch.
- [ ] No broken or placeholder links.

## Reflection journey
- [ ] All prompts appear with correct wording.
- [ ] User can type and edit answers.
- [ ] Autosave status is accurate.
- [ ] Refresh restores saved answers.
- [ ] Previous and next navigation work.
- [ ] Skip and revisit work.
- [ ] Progress calculation handles skipped questions consistently.
- [ ] Empty answers are not fabricated.
- [ ] User can pause and resume.

## Day checkpoints
- [ ] Default checkpoints appear.
- [ ] User can edit checkpoint times.
- [ ] User can complete late or out of order.
- [ ] Completed/pending/skipped states are clear.
- [ ] Notifications are opt-in and nonessential.

## Blueprint
- [ ] Blueprint uses actual user inputs.
- [ ] Missing fields are shown as incomplete, not invented.
- [ ] All fields can be edited.
- [ ] Print layout hides app controls.
- [ ] Browser print / Save as PDF works.

## Quests and gamification
- [ ] Create, edit, complete, reopen, and delete quest.
- [ ] Quest dates and priorities are saved.
- [ ] XP is not double-awarded by repeated toggles.
- [ ] Missed days do not deduct XP.
- [ ] Level thresholds are consistent and visible.
- [ ] Project milestones update progress correctly.
- [ ] Calendar opens the selected date's activity.

## Weekly review
- [ ] All review questions work.
- [ ] Review is saved and can be edited.
- [ ] Previous reviews can be revisited.

## Data safety
- [ ] Data persists after reload.
- [ ] JSON export includes schema version and timestamp.
- [ ] JSON import validates structure.
- [ ] Invalid JSON is rejected safely.
- [ ] Import preview and confirmation appear before replacement.
- [ ] Existing data is not silently overwritten.
- [ ] Clear-data action requires confirmation.
- [ ] Storage errors are communicated clearly.
- [ ] No journal content is sent to third parties.

## Design and accessibility
- [ ] Desktop layout works.
- [ ] Mobile layout works at narrow widths.
- [ ] No horizontal overflow.
- [ ] Light and dark themes work.
- [ ] Contrast is adequate.
- [ ] Inputs have labels.
- [ ] Focus states are visible.
- [ ] Keyboard navigation works.
- [ ] Reduced-motion preference is respected.
- [ ] Dialogs are accessible.

## Build and deployment
- [ ] `npm run build` succeeds.
- [ ] `npm run preview` works.
- [ ] Direct refresh on app routes works after deployment.
- [ ] No required paid service or API key.
- [ ] README and deployment guide are accurate.
- [ ] PWA claims are made only if actually tested.
