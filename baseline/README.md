# Focus Friend

A compact, cozy Pomodoro timer for Chrome with a cat companion, daily focus count, three pastel themes, and local-only settings.

## Install locally

1. Download or copy this `baseline` folder to your computer.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the `baseline` folder that contains `manifest.json`.
5. Pin Focus Friend from Chrome's Extensions menu to keep it nearby.

## Use

- Choose **Start focusing** to begin. The focus phase automatically moves into a break, and the break moves back to focus.
- Choose **Pause** to save the remaining time or **Reset** to stop and restore the current phase's full duration.
- Open the gear to set focus time (1–180 minutes), break time (1–60 minutes), and Pink, Lavender, or Sage theme.
- The daily session count resets on the next local calendar day. Settings and progress are stored with `chrome.storage.local`.

## Permissions and privacy

The extension requests `storage` for local preferences and timer progress, and `alarms` so the timer can advance while the popup is closed. It has no host permissions, account, network requests, or backend.

## Known limitations

- Chrome may delay service worker alarms while the device sleeps or Chrome is under heavy load. The timer uses its saved deadline, so it catches up when Chrome wakes or the popup is reopened.
- The daily count follows the computer's local calendar; changing the system date can affect which day receives a session.
- A popup is limited to Chrome's compact extension window and does not provide desktop notifications.
