# Focus Friend QA Test Plan

**Task:** FF-QA-001 · Revision 0  
**Scope:** Initial implementation review against `requirements.md`, `design_spec.md`, and `interface_contract.md`.

## Method and limits

- Inspect all extension source, local assets, developer notes, task handoffs, and manifest structure.
- Trace timer state transitions, persistence keys, wall-clock expiry, daily counting, settings validation, UI rendering, theme selection, keyboard handling, and privacy behavior from source.
- Check required referenced files exist and parse `manifest.json` as JSON.
- Do not claim Chrome installation, browser restart, popup interaction, screen-reader, zoom, contrast measurement, or visual rendering tests. Chrome/browser execution was unavailable for this review; those items are NOT_TESTED.

## Requirement checks

1. Manifest V3 unpacked load — inspect manifest and file references; actual Chrome load NOT_TESTED.
2. Timer defaults and start/pause/reset/expiry — trace core implementation; actual countdown and phase expiry NOT_TESTED.
3. Duration customization and persistence — inspect ranges, storage, and reset behavior; save/reopen behavior NOT_TESTED.
4. Popup-close/reopen persistence — inspect local storage and wall-clock deadline logic; popup behavior NOT_TESTED.
5. Daily focus count and local-date separation — trace local date key and completion branch; runtime scenarios NOT_TESTED.
6. Cat idle/focusing/resting/completed — inspect state mapping and SVG groups; rendered visibility NOT_TESTED.
7. Encouraging completion message — inspect snapshot and banner rendering; live behavior NOT_TESTED.
8. Pink/lavender/sage themes — inspect theme tokens, selector, and storage; visual appearance NOT_TESTED.
9. Responsive, readable, keyboard usable UI — inspect markup/CSS/keyboard logic; visual, zoom, and actual keyboard behavior NOT_TESTED.
10. Local privacy/offline — inspect permissions, source for network APIs, remote assets, and storage use.
11. Packaging/install instructions — inspect manifest, referenced paths, and notes; local install NOT_TESTED.

## Defect evidence

- **FF-QA-001 (MEDIUM):** Theme radio keyboard focus has no visible focus treatment. `popup.css` makes the radio input transparent and absolutely positioned, while the checked-card selector indicates selection only; the global `:focus-visible` outline applies to the invisible input. Keyboard users can move focus among radios without a visible focus cue. Expected: visible focus cue on the focused card, distinct from selected state. Reproduce by opening Settings and tabbing to a theme radio. Responsible agent: Frontend Developer.
- **FF-QA-002 (LOW):** Persisted completed timers are accepted with positive remaining time. `core.js` `validTimer` validates only the general range for `remainingMs`; it does not constrain `status === "completed"` to the completed-break state with `remainingMs === 0`. Such stored data is accepted rather than normalized, and the UI displays the positive time alongside the completed cat/status. Expected: reject/normalize impossible completed timer combinations per the design contract. Reproduce by setting `chrome.storage.local` key `timer` to `{phase:"break",status:"completed",remainingMs:60000,targetEndMs:null,currentDate:null}`, then requesting a snapshot (requires Chrome; scenario not executed). Responsible agent: Chrome Extension Developer.

## Evidence inventory

Required inputs were present. `manifest.json` parsed successfully as JSON. Static source review covered `manifest.json`, `core.js`, `background.js`, `popup.html`, `popup.css`, `popup.js`, the local cat SVG, `technical_notes.md`, and `frontend_notes.md`. No production source was changed. No automated tests were executed.
