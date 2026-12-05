importScripts("core.js");

const ALARM_NAME = "focus-friend-timer";

async function syncAlarm() {
  const snapshot = await FocusFriendCore.getSnapshot();
  if (snapshot.timer.status === "running" && Number.isFinite(snapshot.timer.targetEndMs)) {
    await chrome.alarms.create(ALARM_NAME, { when: snapshot.timer.targetEndMs });
  } else {
    await chrome.alarms.clear(ALARM_NAME);
  }
}

chrome.runtime.onInstalled.addListener(() => { syncAlarm().catch(() => {}); });
chrome.runtime.onStartup.addListener(() => { syncAlarm().catch(() => {}); });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  FocusFriendCore.completeExpiredTimer().then(syncAlarm).catch(() => {});
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("timer" in changes || "settings" in changes)) syncAlarm().catch(() => {});
});
