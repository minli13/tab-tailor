# Focus Friend UI/UX Design Specification

## 1. Product and Layout

- **Popup width:** 360 px, with a 320 px minimum and 380 px maximum when browser viewport constraints allow.
- **Popup height:** content-driven, 520-560 px; never require horizontal scrolling.
- **Content padding:** 16 px.
- **Surface:** cream `#FFF8ED` with a subtle warm top edge.
- **Density:** compact two-column header, centered timer and companion, and fixed control row.
- **Responsive behavior:** below 340 px, reduce outer padding to 12 px and stack the session count and encouragement copy where needed; keep all controls at least 44 px wide and 44 px tall.

The default theme is pastel pink. Pink, lavender, and sage green may be selected in settings.

## 2. Color Palette

| Role | Pink default | Lavender | Sage green |
|---|---|---|---|
| Page/major surface | `#FFF8ED` | `#FFF9F1` | `#FAF7EC` |
| Theme accent | `#E89AAF` | `#B9A7DC` | `#97B79A` |
| Accent pressed/dark | `#B84F70` | `#7662A7` | `#557A5B` |
| Soft accent surface | `#F8DCE4` | `#E8DFF7` | `#DDE9DA` |
| Timer text | `#3E3442` | `#3E3442` | `#344038` |
| Primary button text | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| Secondary border | `#DCCFC0` | `#D1C7DD` | `#C5D1C2` |
| Success/completed | `#5E8063` | `#5E8063` | `#5E8063` |

- **Text primary:** `#3E3442` on cream/pink/lavender surfaces.
- **Text secondary:** `#716777`; minimum contrast 4.5:1 for 14 px text.
- **Disabled text:** `#8B808D`.
- **Focus ring:** `#4A70A8`, 3 px solid outline with 2 px offset.
- **Error:** `#A53F50`, with text and icon; never red alone.
- **Warning surface:** `#FFF1C7`.

The same semantic colors remain consistent across themes. Theme selection changes accent surfaces and borders, not text contrast.

## 3. Typography

Use local/system fonts only; no external font request.

- **Extension title:** system UI semibold, 18 px/24 px.
- **Timer:** tabular system UI semibold, 56 px/60 px.
- **Phase label:** system UI semibold, 14 px/20 px.
- **Body:** system UI regular, 14 px/20 px.
- **Labels:** system UI semibold, 12 px/16 px.
- **Buttons:** system UI semibold, 14 px/20 px.

Use `font-variant-numeric: tabular-nums` on `timerDisplay`.

## 4. Core Components

### 4.1 Header

`header` contains the product title and two icon buttons.

- `appTitle`: text "Focus Friend".
- `settingsButton`: gear icon, 44 x 44 px target, accessible name "Open settings".
- `themeIndicator`: 12 px dot plus 1 px border; decorative unless paired with the selected-theme label.

### 4.2 Timer and Cat

- `timerCard`: one continuous surface, radius 20 px, theme-soft background, 1 px theme border.
- `phaseLabel`: "Focus" or "Break".
- `timerDisplay`: text contract `MM:SS`, for example `25:00`; 56 px tabular type.
- `progressRing`: 112 px circular SVG or CSS indicator. The ring never communicates status by color alone: `progressText` is the same remaining time and `phaseLabel` names the phase.
- `catCompanion`: 160 x 112 px illustration area.
- `catStateLabel`: visible text for idle/focusing/resting/completed, e.g. "Ready", "Focusing", "Resting", or "Nicely done".
- `encouragementBanner`: hidden unless completed; 44 px minimum height, success border and positive text.

### 4.3 Controls

- `startPauseButton`: primary rounded button, radius 12 px, full 140 px x 44 px; label "Start" initially, "Pause" while running, "Resume" while paused.
- `resetButton`: secondary rounded button, radius 12 px, 92 px x 44 px; label "Reset".
- `dailyCount`: text contract `"X focus sessions today"`; 14 px semibold.
- Controls remain in a three-column row on 360 px; below 340 px use 128 px and 88 px widths.

### 4.4 Settings Panel

Settings open as an in-popup panel or modal overlay, not a new window.

- `settingsPanel`: width equal to popup content minus 32 px, radius 16 px, cream surface, 1 px `#DCCFC0` border, shadow `0 8 24 rgba(62,52,66,0.16)`.
- `settingsTitle`: "Settings".
- `focusDurationInput`: number input, 1-120 whole minutes, accessible label "Focus duration".
- `breakDurationInput`: number input, 1-60 whole minutes, accessible label "Break duration".
- `themeSelect`: three visible radio-card choices: Pink, Lavender, Sage green.
- `closeSettingsButton`: 44 px icon target, accessible name "Close settings".
- `saveSettingsButton`: primary 44 px button.
- `settingsError`: reserve 40 px for one-line or two-line validation text.

Valid duration changes apply only after Save and persist locally. Invalid values remain on screen and show `settingsError`; do not alter active timer state. Valid Save closes settings and updates reset/current behavior according to the timer interaction rules below.

## 5. Exact Element IDs

Developers must use the following stable DOM IDs:

| Element | ID |
|---|---|
| Popup root | `focus-friend-app` |
| Header | `app-header` |
| Title | `app-title` |
| Open settings | `settings-button` |
| Settings overlay/panel | `settings-panel` |
| Settings title | `settings-title` |
| Close settings | `close-settings-button` |
| Focus duration | `focus-duration-input` |
| Break duration | `break-duration-input` |
| Theme selector group | `theme-select` |
| Pink theme radio | `theme-pink` |
| Lavender theme radio | `theme-lavender` |
| Sage theme radio | `theme-sage` |
| Save settings | `save-settings-button` |
| Settings error | `settings-error` |
| Phase label | `phase-label` |
| Timer display | `timer-display` |
| Progress ring | `progress-ring` |
| Cat illustration container | `cat-companion` |
| Cat state label | `cat-state-label` |
| Start/pause/resume control | `start-pause-button` |
| Reset control | `reset-button` |
| Daily count | `daily-count` |
| Encouragement banner | `encouragement-banner` |
| Encouragement text | `encouragement-text` |
| Live status region | `status-region` |
| Selected theme indicator | `theme-indicator` |

## 6. Cat Artwork

Use `cat_states.svg` (repository asset) and show exactly one state group at a time.

Exact SVG state IDs:

- `catStatesSvg`
- `catIdle`
- `catFocusing`
- `catResting`
- `catCompleted`
- `catIdleFace`
- `catFocusingFace`
- `catRestingFace`
- `catCompletedFace`

When initialized, show `catIdle`; set `aria-hidden="true"` on all inactive state groups and `aria-hidden="false"` on the active state. `catCompanion` must have an accessible label reflecting the active state.

The cat uses cream, muted pink, lavender, sage, charcoal, and brown line colors. It must remain recognizable at 160 x 112 px and contain no external assets or text.

## 7. Interaction States

### 7.1 Idle

- Trigger: first open, reset, or no timer running.
- `phaseLabel`: "Focus".
- `timerDisplay`: configured focus duration.
- `startPauseButton`: "Start".
- `catCompanion`: `catIdle`.
- `catStateLabel`: "Ready".
- `encouragementBanner`: hidden.
- Reset does not increment the daily count.

### 7.2 Focusing

- Trigger: Start/Resume during a focus phase.
- `phaseLabel`: "Focus".
- `timerDisplay`: decrements by elapsed wall time, not by interval callback count.
- `startPauseButton`: "Pause".
- `catCompanion`: `catFocusing`.
- `catStateLabel`: "Focusing".
- `encouragementBanner`: hidden.

### 7.3 Paused

- Trigger: Pause.
- `timerDisplay`: unchanged.
- `startPauseButton`: "Resume".
- `catCompanion`: `catIdle` or remain `catFocusing` with a paused visual treatment; use `catIdle` to simplify implementation.
- `catStateLabel`: "Paused".
- A visible paused state is not communicated solely by a button label.

### 7.4 Resting

- Trigger: a focus interval reaches zero.
- `phaseLabel`: "Break".
- `timerDisplay`: configured break duration.
- `startPauseButton`: "Start".
- `catCompanion`: `catResting`.
- `catStateLabel`: "Resting".
- Increment `dailyCount` exactly once for the focus completion.
- Show `encouragementBanner` with a short positive message.

### 7.5 Completed

- Trigger: a break interval reaches zero and no next focus interval is auto-started.
- `phaseLabel`: "Break" or "Complete" only if no separate break state is auto-started.
- `timerDisplay`: `00:00`.
- `startPauseButton`: "Start".
- `catCompanion`: `catCompleted`.
- `catStateLabel`: "Session complete".
- `encouragementBanner`: remains visible for the completed event until Reset or a Start action.

When a focus timer completes, use Resting immediately and do not count the break. After a break completes, use Completed with `timerDisplay: 00:00`; the next Start resets the Focus phase to its configured duration.

### 7.6 Settings

- Trigger: `settingsButton`.
- Show `settingsPanel`, dim or blur only the underlying controls, and move keyboard focus to `settings-title` or `close-settings-button`.
- Keep focus trapped inside settings until close.
- Escape closes settings without saving.
- Settings close without saving restores control focus to `settingsButton`.

### 7.7 Error

- Trigger: invalid focus or break duration, or impossible persisted data.
- `settingsError`: visible text, e.g. "Focus duration must be 1-120 whole minutes."
- `status-region`: announce the error with `role="alert"`.
- Invalid persisted timer values fall back to defaults and announce the fallback once: "Settings were reset to defaults."

## 8. State-to-Cat Contract

`data-cat-state` on `catCompanion` must be exactly one of `idle`, `focusing`, `resting`, or `completed`.

State mapping:

| Timer state | `data-cat-state` | SVG group |
|---|---|---|
| Idle | `idle` | `catIdle` |
| Running focus | `focusing` | `catFocusing` |
| Rest | `resting` | `catResting` |
| Focus completed | `completed` | `catCompleted` |
| Paused focus | `idle` | `catIdle` |

## 9. Theme Contract

Persist the selected theme under key `theme` and values `pink`, `lavender`, or `sage`.
Apply `data-theme="pink|lavender|sage"` to `focus-friend-app`.

Theme changes must update:

- `timerCard` accent surface
- `startPauseButton` background
- `themeIndicator` background
- settings radio-card selected border
- cat accessory where appropriate

Theme changes must not change layout or timer text.

## 10. Accessibility

- Every interactive element has a visible or programmatically available label.
- Icon-only controls expose `aria-label`.
- Timer updates must not repeatedly announce on every second. `timerDisplay` has `aria-live="off"`; `status-region` announces phase changes and completion only.
- `encouragementBanner` is polite live status: `role="status"` and `aria-live="polite"`.
- `settingsError` uses `role="alert"`.
- Contrast: primary text 7:1 or better on cream; secondary text at least 4.5:1.
- Keyboard: Tab follows header, timer controls, and settings; Enter/Space activates native buttons and radios; Escape closes settings.
- Focus: 3 px `#4A70A8` ring with 2 px offset; do not rely on focus color alone.
- Cat artwork is decorative and is labeled through text rather than exposed repeatedly by the SVG.
- The timer and cat remain readable at 200% browser zoom; allow content height growth and vertical scrolling.

## 11. Developer Handoff

The Frontend Developer should implement these contracts without guessing:

- View uses only HTML, CSS, and JavaScript.
- `timer-display` is always formatted as two-digit minutes and seconds.
- Settings accept whole minutes only: focus 1-120, break 1-60.
- Closing the popup does not alter timer state or lose remaining progress.
- Reset restores the current phase to its configured duration and sets Idle-like display.
- Daily count increments once per completed focus interval, keyed by browser local date.
- Theme, durations, timer state, and remaining progress persist locally.
- The cat asset is original, local, and contains no network dependency.

