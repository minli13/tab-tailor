# Focus Friend Requirements

## Product Purpose

Focus Friend is a compact Chrome extension that helps students maintain a study routine through configurable Pomodoro sessions and a friendly virtual cat companion.

## Target User

Students and other learners who want a simple, local, visually calming focus timer.

## Functional Requirements

- Pomodoro timer supports start, pause, and reset controls.
- Focus default is 25 minutes and break default is 5 minutes.
- Users can customize focus and break durations.
- Timer state and remaining time persist when the popup closes and reopens.
- Completed focus sessions are counted for the user's local calendar day.
- Cat companion has idle, focusing, resting, and completed expressions.
- Encouraging messages appear after completed focus sessions.
- Users can select pink, lavender, or sage green themes.
- Settings and progress are stored locally.

## Design Requirements

- Cute, cozy, minimalist aesthetic.
- Pastel pink and cream default palette.
- Original pixel-art or SVG cat companion.
- Rounded buttons, consistent spacing, and readable typography.
- Compact popup that remains uncluttered.

## Technical Requirements

- Chrome Manifest V3.
- Vanilla HTML, CSS, and JavaScript.
- No account, external API, backend, or paid dependency.
- Only necessary Chrome permissions.
- Local installation instructions.

## Acceptance Criteria

1. Manifest: extension loads as an unpacked extension under Chrome Manifest V3.
2. Timer: focus and break durations default to 25 and 5 minutes; start reduces remaining time, pause stops countdown, reset restores the current phase to its configured duration.
3. Customization: valid positive duration changes update the active/reset behavior and persist after popup and browser restarts.
4. Persistence: closing and reopening the popup retains the active or paused timer state and remaining progress.
5. Sessions: each completed focus interval increments the local daily count once; counts are separated by local calendar date.
6. Cat states: cat expression visibly changes for idle, focusing, resting, and completed states.
7. Encouragement: a completed focus session displays a positive encouraging message.
8. Themes: pink, lavender, and sage green are selectable and persist locally.
9. UI: popup is compact, responsive at common popup widths, readable, keyboard usable, and visually consistent.
10. Privacy/offline: no network calls or personal-data collection; settings and progress remain local.
11. Packaging: manifest, source assets, and local installation instructions are included and the extension is ready for local installation.

## Assumptions

- Session counts use the browser's local date.
- Auto-start behavior for the next phase is not required unless added by the implementation without compromising the core flow.
- Durations are accepted in whole minutes within a bounded positive range documented in the design/development specifications.
- Only the popup UI is required; no persistent background timer behavior is assumed beyond progress preservation.
