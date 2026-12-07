// audio.js — tiny WebAudio sounds, no audio files: a kick thump, a
// goal cheer arpeggio and the referee's whistle. Silent when the
// browser has no audio (headless screenshots) — never a crash.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, when = 0) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, ac.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + dur);
    } catch (e) { /* audio is decoration, never fatal */ }
  }
  return {
    kick() { tone(140, 0.09, 'square', 0.12); },
    pass() { tone(220, 0.06, 'sine', 0.08); },
    goal() {
      tone(523, 0.16, 'sine', 0.16);
      tone(659, 0.16, 'sine', 0.16, 0.12);
      tone(784, 0.3, 'sine', 0.18, 0.24);
    },
    whistle(long = false) {
      tone(2350, long ? 0.5 : 0.18, 'square', 0.07);
      if (long) tone(2350, 0.4, 'square', 0.07, 0.55);
    },
  };
}
