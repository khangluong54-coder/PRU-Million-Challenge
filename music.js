/* One continuous, looping music player for the full session. */
(function () {
  'use strict';
  const audio = document.getElementById('welcome-music');
  const track = audio?.dataset.track?.trim() || '';

  let pending = false;
  let request = 0;

  function ensurePlaying(fromGesture = false) {
    // While already playing, never restart, change the source, or seek.
    if (!track || !audio || !audio.paused || (pending && !fromGesture)) return;

    // A trusted gesture may unlock playback even when an earlier autoplay
    // request is still settling.
    const id = ++request;
    pending = true;
    try {
      Promise.resolve(audio.play()).catch(() => {
        // Browser blocked autoplay (or media is temporarily unavailable).
        // Retry at the next interaction.
      }).finally(() => {
        if (request === id) pending = false;
      });
    } catch {
      if (request === id) pending = false;
    }
  }

  // Maintain compatibility with game.js without ever pausing on screen changes.
  window.PruMusic = { setScreen: () => ensurePlaying() };
  if (!track || !audio) return;

  audio.loop = true;
  try { audio.volume = 0.32; } catch {}
  audio.src = track;

  const onGesture = () => ensurePlaying(true);
  document.addEventListener('click', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
  document.addEventListener('touchend', onGesture, true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensurePlaying();
  });
  window.addEventListener('pageshow', () => ensurePlaying());
  ensurePlaying();
})();
