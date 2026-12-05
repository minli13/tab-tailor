# Focus Friend QA Report v1

**Task:** FF-QA-001  
**Revision:** 0  
**Review type:** Initial, source inspection  
**Status:** REVISION_REQUIRED

## Summary

The extension source is present and integrated according to the shared storage/API contract. The Manifest V3 manifest parses as JSON and references the popup and service worker; referenced popup scripts/styles and local cat asset exist. Static inspection found two actionable defects: keyboard focus on theme radios is not visibly indicated, and persisted completed timer data can violate the completed-state contract without normalization.

Chrome was unavailable for this review. Installation, runtime timer behavior, browser/popup persistence, rendered cat/theme appearance, and actual assistive technology/keyboard behavior are not claimed as tested. No production files were modified.

## Requirement results

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 1 | Manifest V3 loads unpacked | PARTIAL | `manifest.json` declares `manifest_version: 3`, popup and service worker paths; JSON parsed and referenced files exist. Chrome unpacked-load behavior NOT_TESTED. |
| 2 | Timer defaults and start/pause/reset | PARTIAL | `core.js` defaults to 25/5 minutes and implements start, pause, reset, and deadline reconciliation. Actual countdown/expiry NOT_TESTED. |
| 3 | Valid duration customization persists | PARTIAL | UI and core validate focus 1–120 and break 1–60 whole minutes and save via `chrome.storage.local`; actual save/restart behavior NOT_TESTED. |
| 4 | Timer state survives popup close/reopen | PARTIAL | Core persists timer state and derives running remaining time from `targetEndMs`; browser behavior NOT_TESTED. |
| 5 | Daily count increments once and separates local dates | PARTIAL | Focus expiry transitions once to break and increments date-keyed `dailyProgress`; local date rollover and runtime idempotence NOT_TESTED. |
| 6 | Cat has idle/focusing/resting/completed expressions | PARTIAL | Popup maps timer states to four SVG group IDs and the local SVG exists. Displayed result NOT_TESTED. |
| 7 | Completion encouragement appears | PARTIAL | Core provides a fixed positive message for focus completion and popup displays it in a polite status banner. Runtime announcement NOT_TESTED. |
| 8 | Three themes selectable and persistent | PARTIAL | Pink/lavender/sage radio values and CSS theme variables exist; saved theme comes from core snapshot. Visual rendering/persistence NOT_TESTED. |
| 9 | Compact, responsive, readable, keyboard usable UI | PARTIAL | CSS includes 320px breakpoint, minimum control heights, reduced-motion support, and focus trap/Escape logic. Visual, zoom, contrast measurement, and runtime keyboard checks NOT_TESTED. FF-QA-001 is a source-backed visible-focus defect. |
| 10 | No network/personal data; local settings/progress | PASS (static) | Manifest requests only `storage` and `alarms`; reviewed extension source/assets show local storage and no network request or collection path. |
| 11 | Packaging and local installation instructions | PARTIAL | Manifest, scripts, styles, and local asset are present. Developer notes recommend unpacked loading, but user-facing installation instructions are not present in the project inputs reviewed; actual installation NOT_TESTED. |

## Findings

### FF-QA-001 — Theme radio keyboard focus is not visible

- **Severity:** MEDIUM
- **Affected requirement:** 9 (keyboard usability/accessibility); design specification accessibility and focus requirements
- **Description:** The theme radio inputs are visually hidden with `position: absolute; opacity: 0`, and CSS has a checked-card outline but no focused-card selector. The global `:focus-visible` outline therefore lands on the transparent input, not a visible control.
- **Evidence:** `outputs/focus_friend/extension/popup.css`, `.theme-option input` and `.theme-option:has(input:checked)` rules, plus global `:focus-visible` rule.
- **Steps:** Open Settings and use Tab/arrow keys to focus a theme radio. Source inspection predicts no visible focus cue on the corresponding card; browser reproduction NOT_TESTED.
- **Expected:** Focus on a theme choice has the specified visible 3px focus ring, distinct from checked selection.
- **Actual:** Only checked selection styling is defined on the card; focused input styling is invisible.
- **Recommended improvement:** Style `.theme-option:focus-within` with the visible focus ring and verify keyboard navigation in Chrome.
- **Responsible agent:** Frontend Developer

### FF-QA-002 — Completed timer validation accepts positive remaining time

- **Severity:** LOW
- **Affected requirement:** 2 (timer state/reset behavior); design specification Completed state and invalid persisted data behavior
- **Description:** Persisted timers with `status: "completed"` can pass `validTimer` with a positive `remainingMs` as long as it is under the phase duration. The design contract requires completed break state at `00:00`; accepted data is shown as completed while displaying nonzero time.
- **Evidence:** `outputs/focus_friend/extension/core.js`, `validTimer` (lines 26–34) checks the broad remaining-time bound but does not enforce completed-state invariants. `snapshot` returns that remaining time for completed status (lines 79–86).
- **Steps:** In Chrome, set local storage `timer` to `{phase:"break",status:"completed",remainingMs:60000,targetEndMs:null,currentDate:null}` and request a snapshot. This runtime reproduction was not executed.
- **Expected:** Impossible persisted combinations are reset to safe state; completed break shows `00:00`.
- **Actual:** Static trace indicates the combination passes validation and is returned with `01:00`.
- **Recommended improvement:** Validate completed state constraints (at minimum break phase and zero remaining time), normalize invalid persisted state, and cover the case with a test.
- **Responsible agent:** Chrome Extension Developer

## Coverage and limitations

Static review covered the customer requirements, design specification, interface contract, manifest, all listed extension source files, local cat artwork, and developer notes. Manifest JSON parsing succeeded. There was no Chrome/browser execution and no automated test run, so runtime timing, storage events, alarms, popup lifecycle, installation, visual appearance, and actual screen-reader/keyboard behavior remain unverified. Source evidence is distinguished from visual/runtime observations above.

## Recommendation

**REVISION_REQUIRED.** Address FF-QA-001 and FF-QA-002, then provide a revised build for regression review. Verify actual Chrome behavior and visual/keyboard states during that review.
