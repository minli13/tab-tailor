(() => {
  const DEFAULTS = Object.freeze({ focusMinutes: 25, breakMinutes: 5, theme: "pink" });
  const THEMES = new Set(["pink", "lavender", "sage"]);
  const ENCOURAGEMENT = "Lovely work! Take a moment to rest.";
  const KEYS = ["settings", "timer", "dailyProgress"];
  const listeners = new Set();

  function localDate(now = Date.now()) {
    const date = new Date(now);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function isIntegerInRange(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
  }

  function validSettings(value) {
    return value && isIntegerInRange(value.focusMinutes, 1, 120) &&
      isIntegerInRange(value.breakMinutes, 1, 60) && THEMES.has(value.theme);
  }

  function phaseDuration(settings, phase) {
    return (phase === "break" ? settings.breakMinutes : settings.focusMinutes) * 60_000;
  }

  function validTimer(value, settings, now) {
    return value && ["focus", "break"].includes(value.phase) &&
      ["idle", "running", "paused", "completed"].includes(value.status) &&
      Number.isFinite(value.remainingMs) && value.remainingMs >= 0 &&
      value.remainingMs <= phaseDuration(settings, value.phase) &&
      (value.targetEndMs === null || Number.isFinite(value.targetEndMs)) &&
      (value.status === "running" ? Number.isFinite(value.targetEndMs) && value.targetEndMs > 0 : value.targetEndMs === null) &&
      (value.status !== "completed" || (value.phase === "break" && value.remainingMs === 0 && value.targetEndMs === null)) &&
      (value.currentDate === null || (typeof value.currentDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.currentDate)));
  }

  function validProgress(value) {
    return value && typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
      Number.isInteger(value.count) && value.count >= 0;
  }

  function defaultTimer(settings) {
    return { phase: "focus", status: "idle", remainingMs: phaseDuration(settings, "focus"), targetEndMs: null, currentDate: null };
  }

  async function readState() {
    const stored = await chrome.storage.local.get(KEYS);
    let settings = validSettings(stored.settings) ? stored.settings : { ...DEFAULTS };
    let timer = validTimer(stored.timer, settings, Date.now()) ? stored.timer : defaultTimer(settings);
    const today = localDate();
    let dailyProgress = validProgress(stored.dailyProgress) ? stored.dailyProgress : { date: today, count: 0 };
    if (dailyProgress.date !== today) dailyProgress = { date: today, count: 0 };
    const changed = !validSettings(stored.settings) || !validTimer(stored.timer, settings, Date.now()) ||
      !validProgress(stored.dailyProgress) || dailyProgress !== stored.dailyProgress;
    if (changed) await chrome.storage.local.set({ settings, timer, dailyProgress });
    return { settings, timer, dailyProgress };
  }

  async function writeState(state) {
    await chrome.storage.local.set(state);
  }

  async function completeExpiredTimer() {
    const state = await readState();
    const { settings, timer, dailyProgress } = state;
    if (timer.status !== "running" || timer.targetEndMs > Date.now()) return snapshot(state);

    const today = localDate();
    if (timer.phase === "focus") {
      const progress = dailyProgress.date === today ? dailyProgress : { date: today, count: 0 };
      state.timer = { phase: "break", status: "idle", remainingMs: phaseDuration(settings, "break"), targetEndMs: null, currentDate: today };
      state.dailyProgress = { date: today, count: progress.count + 1 };
    } else {
      state.timer = { phase: "break", status: "completed", remainingMs: 0, targetEndMs: null, currentDate: today };
    }
    await writeState({ timer: state.timer, dailyProgress: state.dailyProgress });
    return snapshot(state);
  }

  function snapshot(state) {
    const timer = { ...state.timer };
    if (timer.status === "running") timer.remainingMs = Math.max(0, timer.targetEndMs - Date.now());
    return {
      settings: { ...state.settings },
      timer: { ...timer, dailyCount: state.dailyProgress.count },
      encouragement: timer.status === "completed" || (timer.phase === "break" && timer.status === "idle" && timer.currentDate) ? ENCOURAGEMENT : null
    };
  }

  async function getSnapshot() {
    await completeExpiredTimer();
    return snapshot(await readState());
  }

  async function startOrPause() {
    await completeExpiredTimer();
    const state = await readState();
    const { settings, timer } = state;
    if (timer.status === "running") {
      timer.remainingMs = Math.max(0, timer.targetEndMs - Date.now());
      timer.status = "paused";
      timer.targetEndMs = null;
    } else {
      if (timer.status === "completed") {
        timer.phase = "focus";
        timer.remainingMs = phaseDuration(settings, "focus");
        timer.currentDate = null;
      }
      timer.status = "running";
      timer.targetEndMs = Date.now() + timer.remainingMs;
      if (timer.phase === "focus") timer.currentDate = localDate();
    }
    await writeState({ timer });
    return getSnapshot();
  }

  async function resetTimer() {
    const state = await readState();
    const timer = defaultTimer(state.settings);
    await writeState({ timer });
    return getSnapshot();
  }

  async function saveSettings(input) {
    if (!input || !isIntegerInRange(input.focusMinutes, 1, 120) ||
        !isIntegerInRange(input.breakMinutes, 1, 60) || !THEMES.has(input.theme)) {
      throw new TypeError("Settings must use whole minutes (focus 1-120, break 1-60) and a supported theme.");
    }
    const state = await readState();
    const settings = { focusMinutes: input.focusMinutes, breakMinutes: input.breakMinutes, theme: input.theme };
    const timer = state.timer;
    const wasRunning = timer.status === "running";
    if (timer.status === "running") timer.remainingMs = Math.max(0, timer.targetEndMs - Date.now());
    if (timer.phase === "focus") timer.remainingMs = phaseDuration(settings, "focus");
    else if (timer.status !== "completed") timer.remainingMs = phaseDuration(settings, "break");
    if (wasRunning) timer.targetEndMs = Date.now() + timer.remainingMs;
    await writeState({ settings, timer });
    return getSnapshot();
  }

  function bindSnapshotListener(callback) {
    if (typeof callback !== "function") throw new TypeError("callback must be a function");
    listeners.add(callback);
    const listener = (changes, area) => {
      if (area !== "local" || !KEYS.some((key) => key in changes)) return;
      getSnapshot().then((value) => callback(value)).catch(() => {});
    };
    chrome.storage.onChanged.addListener(listener);
    return () => {
      listeners.delete(callback);
      chrome.storage.onChanged.removeListener(listener);
    };
  }

  if (typeof globalThis !== "undefined") {
    globalThis.FocusFriendCore = { getSnapshot, startOrPause, resetTimer, saveSettings, completeExpiredTimer, bindSnapshotListener };
  }
})();



