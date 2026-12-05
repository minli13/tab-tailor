const ALARM_NAME = "focus-friend-timer";
function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function defaults() {
  return {
    focusMinutes: 25,
    breakMinutes: 5,
    theme: "pink",
    mode: "focus",
    running: false,
    remainingMs: 25 * 60 * 1000,
    endAt: null,
    sessionDate: todayKey(),
    sessionsToday: 0,
    totalSessions: 0,
    justCompleted: false,
    lastMessage: ""
  };
}

async function getState() {
  const stored = await chrome.storage.local.get("focusFriend");
  return { ...defaults(), ...(stored.focusFriend || {}) };
}

async function saveState(state) {
  await chrome.storage.local.set({ focusFriend: state });
}

function phaseLength(state) {
  return (state.mode === "focus" ? state.focusMinutes : state.breakMinutes) * 60 * 1000;
}

function schedule(state) {
  chrome.alarms.clear(ALARM_NAME);
  if (state.running && state.endAt) {
    chrome.alarms.create(ALARM_NAME, { when: Math.max(Date.now() + 1000, state.endAt) });
  }
}

function rollDay(state) {
  const date = todayKey();
  if (state.sessionDate !== date) {
    state.sessionDate = date;
    state.sessionsToday = 0;
  }
}

function completionMessage(count) {
  const messages = [
    "Purr-fect focus! You did it!",
    "Your hard work is blooming. Lovely job!",
    "A little progress adds up. So proud of you!",
    "You showed up for yourself. That matters!"
  ];
  return messages[(count - 1) % messages.length];
}

async function advanceExpired() {
  let state = await getState();
  rollDay(state);
  let changed = false;
  let turns = 0;
  while (state.running && state.endAt && state.endAt <= Date.now() && turns < 100) {
    const oldEnd = state.endAt;
    if (state.mode === "focus") {
      state.totalSessions += 1;
      const completed = new Date(oldEnd);
      const completedDate = `${completed.getFullYear()}-${String(completed.getMonth() + 1).padStart(2, "0")}-${String(completed.getDate()).padStart(2, "0")}`;
      if (completedDate === todayKey()) state.sessionsToday += 1;
      state.justCompleted = true;
      state.lastMessage = completionMessage(state.totalSessions);
      state.mode = "break";
    } else {
      state.mode = "focus";
      state.justCompleted = false;
    }
    state.remainingMs = phaseLength(state);
    state.endAt = oldEnd + state.remainingMs;
    changed = true;
    turns += 1;
  }
  if (changed) {
    if (state.endAt <= Date.now()) {
      state.endAt = Date.now() + phaseLength(state);
      state.remainingMs = phaseLength(state);
    }
    await saveState(state);
  }
  schedule(state);
  return state;
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get("focusFriend");
  if (!stored.focusFriend) await saveState(defaults());
  await advanceExpired();
});

chrome.runtime.onStartup.addListener(() => {
  advanceExpired();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) advanceExpired();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "timer-expired") {
    advanceExpired().then(sendResponse);
    return true;
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.focusFriend) {
    const state = { ...defaults(), ...changes.focusFriend.newValue };
    schedule(state);
  }
});
