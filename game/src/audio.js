// Sound: tiny WebAudio bleeps, synthesised at run time — no audio files, no network.
// The context is created on the first user gesture, so browsers allow it.

export function createAudio() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioContext();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, durMs, type, gainValue, whenMs = 0) {
    const audio = ensure();
    if (!audio) return;
    const start = audio.currentTime + whenMs / 1000;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durMs / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + durMs / 1000 + 0.02);
  }

  return {
    unlock() { ensure(); },
    eat() { tone(660, 90, 'square', 0.08); tone(990, 120, 'square', 0.06, 60); },
    golden() { tone(880, 100, 'sine', 0.1); tone(1174, 100, 'sine', 0.1, 80); tone(1568, 180, 'sine', 0.1, 160); },
    level() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 130, 'triangle', 0.09, i * 90)); },
    die() { tone(220, 260, 'sawtooth', 0.1); tone(110, 340, 'sawtooth', 0.1, 120); },
    over() { [392, 311, 233, 175].forEach((f, i) => tone(f, 220, 'triangle', 0.09, i * 170)); },
    click() { tone(440, 60, 'square', 0.05); },
  };
}
