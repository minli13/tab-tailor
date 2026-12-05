const STORAGE_KEY = "focusFriend";
const defaults = { focusMinutes: 25, breakMinutes: 5, theme: "pink", mode: "focus", running: false, remainingMs: 25 * 60 * 1000, endAt: null, sessionDate: "", sessionsToday: 0, totalSessions: 0, justCompleted: false, lastMessage: "" };
const $ = (selector) => document.querySelector(selector);
let state = { ...defaults };
let tickHandle;

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function phaseMs(mode = state.mode) {
  return (mode === "focus" ? state.focusMinutes : state.breakMinutes) * 60 * 1000;
}

function remainingMs() {
  return state.running && state.endAt ? Math.max(0, state.endAt - Date.now()) : state.remainingMs;
}

async function persist() {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

function render() {
  const ms = remainingMs();
  const seconds = Math.ceil(ms / 1000);
  $("#timer").textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  $("#timer-mode").textContent = state.mode === "focus" ? "FOCUS TIME" : "BREAK TIME";
  $("#start-pause").textContent = state.running ? "Pause" : state.justCompleted ? "Start next focus" : state.mode === "focus" ? "Start focusing" : "Start break";
  $("#session-count").textContent = state.sessionsToday;
  document.body.dataset.theme = state.theme;
  const expression = state.justCompleted ? "completed" : state.running ? state.mode === "focus" ? "focusing" : "resting" : "idle";
  $("#cat-wrap").dataset.expression = expression;
  $("#cat-caption").textContent = expression === "completed" ? "You did it!" : expression === "focusing" ? "Right here with you" : expression === "resting" ? "Time for a breather" : "Ready when you are";
  $("#message").textContent = state.justCompleted ? state.lastMessage : state.running ? state.mode === "focus" ? "One small step at a time." : "Stretch, sip, and let your mind rest." : "One small step at a time.";
  if (state.running) document.title = `${$("#timer").textContent} · Focus Friend`;
  else document.title = "Focus Friend";
}

async function reconcile() {
  const stored = (await chrome.storage.local.get(STORAGE_KEY))[STORAGE_KEY];
  state = { ...defaults, ...(stored || {}) };
  if (!state.sessionDate) state.sessionDate = todayKey();
  if (state.sessionDate !== todayKey()) {
    state.sessionDate = todayKey();
    state.sessionsToday = 0;
    await persist();
  }
  if (!Number.isFinite(state.remainingMs) || state.remainingMs < 0) state.remainingMs = phaseMs();
  if (state.running && state.endAt && state.endAt <= Date.now()) {
    const latest = await chrome.runtime.sendMessage({ type: "timer-expired" });
    if (latest) state = { ...defaults, ...latest };
  }
  render();
}

$("#start-pause").addEventListener("click", async () => {
  if (state.running) {
    state.remainingMs = remainingMs();
    state.running = false;
    state.endAt = null;
  } else {
    if (state.justCompleted) {
      state.mode = "focus";
      state.remainingMs = phaseMs("focus");
      state.justCompleted = false;
    }
    if (state.remainingMs <= 0) state.remainingMs = phaseMs();
    state.running = true;
    state.endAt = Date.now() + state.remainingMs;
  }
  await persist();
  render();
});

$("#reset").addEventListener("click", async () => {
  state.running = false;
  state.endAt = null;
  state.remainingMs = phaseMs();
  state.justCompleted = false;
  state.lastMessage = "";
  await persist();
  render();
});

function toggleSettings(open) {
  $("#settings").hidden = !open;
  $("#settings-toggle").setAttribute("aria-expanded", String(open));
  if (open) $("#focus-duration").focus();
  else $("#settings-toggle").focus();
}

$("#settings-toggle").addEventListener("click", () => toggleSettings($("#settings").hidden));
$("#settings-close").addEventListener("click", () => toggleSettings(false));

async function saveDurations() {
  const focus = Number($("#focus-duration").value);
  const rest = Number($("#break-duration").value);
  if (!Number.isInteger(focus) || focus < 1 || focus > 180) $("#focus-duration").value = state.focusMinutes;
  if (!Number.isInteger(rest) || rest < 1 || rest > 60) $("#break-duration").value = state.breakMinutes;
  if (!Number.isInteger(focus) || focus < 1 || focus > 180 || !Number.isInteger(rest) || rest < 1 || rest > 60) return;
  state.focusMinutes = focus;
  state.breakMinutes = rest;
  await persist();
}

$("#focus-duration").addEventListener("change", saveDurations);
$("#break-duration").addEventListener("change", saveDurations);
document.querySelectorAll('input[name="theme"]').forEach((input) => input.addEventListener("change", async (event) => {
  state.theme = event.target.value;
  await persist();
  render();
}));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]?.newValue) {
    state = { ...defaults, ...changes[STORAGE_KEY].newValue };
    $("#focus-duration").value = state.focusMinutes;
    $("#break-duration").value = state.breakMinutes;
    const selected = document.querySelector(`input[name="theme"][value="${state.theme}"]`);
    if (selected) selected.checked = true;
    render();
  }
});

setInterval(() => {
  render();
  if (state.running && remainingMs() <= 0) reconcile();
}, 250);

reconcile().then(() => {
  $("#focus-duration").value = state.focusMinutes;
  $("#break-duration").value = state.breakMinutes;
  const selected = document.querySelector(`input[name="theme"][value="${state.theme}"]`);
  if (selected) selected.checked = true;
});
