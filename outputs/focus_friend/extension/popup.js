(() => {
  const byId = (id) => document.getElementById(id);
  const app = byId('focus-friend-app');
  const panel = byId('settings-panel');
  const settingsButton = byId('settings-button');
  const closeSettingsButton = byId('close-settings-button');
  const settingsForm = byId('settings-form');
  const focusInput = byId('focus-duration-input');
  const breakInput = byId('break-duration-input');
  const settingsError = byId('settings-error');
  const statusRegion = byId('status-region');
  const timerDisplay = byId('timer-display');
  const progressText = byId('progress-text');
  const core = window.FocusFriendCore;
  byId('cat-artwork').addEventListener('load', () => {
    if (!snapshot) return;
    const { phase, status } = snapshot.timer;
    const state = status === 'completed' ? 'completed' : status === 'running' && phase === 'focus' ? 'focusing' : phase === 'break' ? 'resting' : 'idle';
    setCat(state, byId('cat-state-label').textContent);
  });
  let snapshot = null;
  let lastAnnounced = '';
  let previousFocus = null;
  let timerRefresh = null;

  function formatTime(ms) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function setCat(state, label) {
    const companion = byId('cat-companion');
    companion.dataset.catState = state;
    companion.setAttribute('aria-label', `${label} cat companion`);
    byId('cat-state-label').textContent = label;
    const artwork = byId('cat-artwork');
    try {
      const svg = artwork.contentDocument;
      if (!svg) return;
      const ids = ['catIdle', 'catFocusing', 'catResting', 'catCompleted'];
      for (const id of ids) {
        const group = svg.getElementById(id);
        if (group) {
          const active = id === `cat${state[0].toUpperCase()}${state.slice(1)}`;
          group.style.display = active ? '' : 'none';
          group.setAttribute('aria-hidden', String(!active));
        }
      }
    } catch (_) { /* The image remains decorative if the SVG is not ready yet. */ }
  }

  async function refreshSnapshot() {
    render(await core.getSnapshot());
  }

  function render(next) {
    if (!next || !next.timer || !next.settings) return;
    snapshot = next;
    const { timer, settings } = next;
    if (timer.status === 'running' && timerRefresh === null) {
      timerRefresh = window.setInterval(() => {
        refreshSnapshot().catch((error) => { statusRegion.textContent = error.message || 'Timer could not be refreshed.'; });
      }, 1000);
    } else if (timer.status !== 'running' && timerRefresh !== null) {
      window.clearInterval(timerRefresh);
      timerRefresh = null;
    }
    const display = formatTime(timer.remainingMs);
    timerDisplay.textContent = display;
    progressText.textContent = `${display} remaining`;
    byId('phase-label').textContent = timer.phase === 'break' ? 'Break' : 'Focus';
    byId('daily-count').textContent = `${timer.dailyCount || 0} focus sessions today`;
    app.dataset.theme = settings.theme;
    const configured = (timer.phase === 'break' ? settings.breakMinutes : settings.focusMinutes) * 60000;
    const remaining = Math.max(0, Math.min(configured, timer.remainingMs));
    byId('progress-ring').style.setProperty('--progress', `${configured ? ((configured - remaining) / configured) * 100 : 0}%`);
    byId('progress-ring').setAttribute('aria-label', `${display} remaining in ${timer.phase}`);

    let catState = 'idle';
    let catLabel = 'Ready';
    let buttonLabel = 'Start';
    if (timer.status === 'running') {
      buttonLabel = 'Pause';
      if (timer.phase === 'break') { catState = 'resting'; catLabel = 'Resting'; }
      else { catState = 'focusing'; catLabel = 'Focusing'; }
    } else if (timer.status === 'paused') {
      buttonLabel = 'Resume';
      catLabel = 'Paused';
    } else if (timer.phase === 'break' && timer.status !== 'completed') {
      catState = 'resting'; catLabel = 'Resting';
    }
    if (timer.status === 'completed') {
      catState = 'completed'; catLabel = 'Session complete';
    }
    setCat(catState, catLabel);
    byId('start-pause-button').textContent = buttonLabel;

    const banner = byId('encouragement-banner');
    const encouragement = next.encouragement;
    banner.hidden = !encouragement;
    byId('encouragement-text').textContent = encouragement || '';
    const status = `${timer.phase === 'break' ? 'Break' : 'Focus'} ${timer.status}. ${display} remaining.`;
    if (timer.status !== 'running' && status !== lastAnnounced) {
      statusRegion.textContent = status;
      lastAnnounced = status;
    } else if (timer.status === 'running' && lastAnnounced !== status) {
      statusRegion.textContent = `${timer.phase === 'break' ? 'Break' : 'Focus'} session started.`;
      lastAnnounced = status;
    }
    if (panel.hidden) {
      focusInput.value = settings.focusMinutes;
      breakInput.value = settings.breakMinutes;
      const themeRadio = document.querySelector(`input[name="theme"][value="${settings.theme}"]`);
      if (themeRadio) themeRadio.checked = true;
    }
  }

  function openSettings() {
    previousFocus = document.activeElement;
    settingsError.textContent = '';
    panel.hidden = false;
    byId('settings-title').focus();
  }

  function closeSettings() {
    panel.hidden = true;
    settingsError.textContent = '';
    (previousFocus || settingsButton).focus();
  }

  settingsButton.addEventListener('click', openSettings);
  closeSettingsButton.addEventListener('click', closeSettings);
  byId('start-pause-button').addEventListener('click', async () => {
    try { await core.startOrPause(); await refreshSnapshot(); } catch (error) { statusRegion.textContent = error.message || 'Timer could not be updated.'; }
  });
  byId('reset-button').addEventListener('click', async () => {
    try { await core.resetTimer(); await refreshSnapshot(); } catch (error) { statusRegion.textContent = error.message || 'Timer could not be reset.'; }
  });
  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const focusMinutes = Number(focusInput.value);
    const breakMinutes = Number(breakInput.value);
    const theme = document.querySelector('input[name="theme"]:checked')?.value;
    if (!Number.isInteger(focusMinutes) || focusMinutes < 1 || focusMinutes > 120) {
      settingsError.textContent = 'Focus duration must be 1-120 whole minutes.';
      focusInput.focus();
      return;
    }
    if (!Number.isInteger(breakMinutes) || breakMinutes < 1 || breakMinutes > 60) {
      settingsError.textContent = 'Break duration must be 1-60 whole minutes.';
      breakInput.focus();
      return;
    }
    if (!['pink', 'lavender', 'sage'].includes(theme)) {
      settingsError.textContent = 'Choose a theme to continue.';
      return;
    }
    try {
      await core.saveSettings({ focusMinutes, breakMinutes, theme });
      await refreshSnapshot();
      closeSettings();
    } catch (error) { settingsError.textContent = error.message || 'Settings could not be saved.'; }
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); closeSettings(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('button, input')].filter((element) => !element.disabled);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closeSettings();
  });

  async function initialize() {
    if (!core || typeof core.getSnapshot !== 'function' || typeof core.bindSnapshotListener !== 'function') {
      statusRegion.textContent = 'Timer core is not available yet.';
      return;
    }
    try {
      render(await core.getSnapshot());
      core.bindSnapshotListener(render);
    } catch (error) { statusRegion.textContent = error.message || 'Focus Friend could not load.'; }
  }
  initialize();
})();
