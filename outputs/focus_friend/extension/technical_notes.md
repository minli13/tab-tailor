# Focus Friend Extension Technical Notes

## Architecture

- `manifest.json` declares a Manifest V3 action popup and `background.js` service worker.
- `core.js` owns local settings, timer state, wall-clock progression, phase transitions, daily counts, and validation.
- The popup should load `core.js` before its own script and call the `FocusFriendCore` methods defined below.
- The service worker uses one Chrome alarm for the active timer deadline. Remaining time is always derived from persisted `targetEndMs`, so popup lifetime and worker inactivity do not drive the countdown.

## Storage

All data uses `chrome.storage.local`:

- `settings`: `{ focusMinutes, breakMinutes, theme }`; defaults are 25, 5, and `pink`.
- `timer`: `{ phase, status, remainingMs, targetEndMs, currentDate }`. `targetEndMs` and `currentDate` are `null` when not needed. A completed timer is only valid as `{ phase: "break", status: "completed", remainingMs: 0, targetEndMs: null, currentDate }`, where `currentDate` is a date string or `null`. The core includes `dailyCount` only in the returned snapshot, sourced from `dailyProgress`.
- `dailyProgress`: `{ date: "YYYY-MM-DD", count }`, keyed to the browser's local calendar date. A date change starts the new day's count at zero.

Missing or malformed stored settings, timer values, and progress are normalized to safe defaults. Impossible completed timer combinations (wrong phase, nonzero remaining time, or a deadline) fail validation and `readState()` normalizes them to an idle focus timer with the configured focus duration. Durations are whole minutes: focus 1-120 and break 1-60. Themes are `pink`, `lavender`, and `sage`.

## Frontend API

`core.js` exposes `globalThis.FocusFriendCore`:

- `getSnapshot()` resolves to `{ settings, timer, encouragement }`; `timer` includes `phase`, `status`, `remainingMs`, `targetEndMs`, and `dailyCount`.
- `startOrPause()` toggles running/paused state. Starting after a completed break begins a new focus interval.
- `resetTimer()` resets to the configured focus duration and idle status.
- `saveSettings({ focusMinutes, breakMinutes, theme })` validates and saves all settings. Invalid input rejects with `TypeError`; valid changes reset the current phase to its configured duration, preserving whether an active interval is running.
- `completeExpiredTimer()` is idempotent for already transitioned states. Focus expiry enters an idle break and increments today's count once; break expiry enters completed state at zero.
- `bindSnapshotListener(callback)` subscribes to local storage changes and returns an unsubscribe function. Callback receives a fresh snapshot.

The frontend must derive its displayed `MM:SS` from `remainingMs` and remain responsible for repaint timing only. It must not own timer math or session counts. Timer completion is also reconciled on snapshot reads, so reopening the popup after a deadline updates state even if the alarm was delayed.

## Permissions and privacy

The manifest requests only `storage` and `alarms`: storage persists local state, and alarms wake the service worker to reconcile an expired timer. The extension makes no network requests and collects no personal information.

## Verification notes

No automated or browser verification was run for this revision. After the frontend files are integrated, load `outputs/focus_friend/extension/` as an unpacked extension in Chrome and manually verify start/pause/reset, focus and break expiry, popup closure/reopen, browser restart, settings validation, local-date count rollover, and the three themes. Include malformed completed-state storage cases (non-break phase, nonzero remaining time, and non-null deadline) and confirm they normalize to idle focus. The popup file is frontend-owned and is not included in this extension-core revision.
