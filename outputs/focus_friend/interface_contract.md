# Focus Friend Interface Contract

## Shared Storage

All state is stored with `chrome.storage.local` under these keys:

- `settings`: `{ focusMinutes, breakMinutes, theme }`
- `timer`: `{ phase: "focus"|"break", status: "idle"|"running"|"paused"|"completed", remainingMs, targetEndMs, currentDate }`
- `dailyProgress`: `{ date: "YYYY-MM-DD", count: number }`

Defaults:

- `focusMinutes`: 25
- `breakMinutes`: 5
- `theme`: `pink`

Valid values:

- `focusMinutes`: integer 1-120
- `breakMinutes`: integer 1-60
- `theme`: `pink`, `lavender`, `sage`

## Frontend-Owned IDs

Use the exact IDs in `outputs/focus_friend/design_spec.md`.

## Core API

The frontend may call exported functions exposed by `outputs/focus_friend/extension/core.js`:

- `getSnapshot()` returns the current timer/settings/daily progress state.
- `startOrPause()` starts or pauses according to current status.
- `resetTimer()` resets the current phase.
- `saveSettings({ focusMinutes, breakMinutes, theme })` validates and persists settings.
- `completeExpiredTimer()` is safe to call repeatedly and advances only once.
- `bindSnapshotListener(callback)` invokes callback whenever state changes.

Storage remains the browser integration source of truth. The frontend must not duplicate countdown or daily-count logic.

## State Contract

`getSnapshot()` returns:

```js
{
  settings: { focusMinutes, breakMinutes, theme },
  timer: {
    phase,
    status,
    remainingMs,
    targetEndMs,
    dailyCount
  },
  encouragement: string | null
}
```

Timer status values:

- `idle`
- `running`
- `paused`
- `completed`

Cat state mapping:

- running focus: `focusing`
- paused focus: `idle`
- idle: `idle`
- break: `resting`
- completed: `completed`

## UI Events

- Start/pause button invokes `startOrPause()`.
- Reset button invokes `resetTimer()`.
- Save invokes `saveSettings(...)`.
- Popup load invokes `getSnapshot()` and binds listener updates.
- At each render, derive `timerDisplay` from `remainingMs`.

## Persistence

The Extension Developer is responsible for wall-clock progression, popup-close persistence, phase transitions, and exactly-one daily focus increments. The Frontend Developer may trigger the core API but must not independently maintain or increment session counts.
