// Tiny WebAudio paper-and-bells sounds, made fresh in code: parcel
// thumps, landmark chimes, cart bells and a delivery fanfare. Audio
// starts on the first key or click, as browsers require.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  pickup() { tone(520, 0, 0.14, 'triangle'); tone(780, 0.09, 0.18, 'triangle'); },
  deliver() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.14)); },
  wake() { tone(880, 0, 0.35, 'sine', 0.1); tone(1320, 0.12, 0.4, 'sine', 0.07); },
  ride() { tone(392, 0, 0.16, 'square', 0.05); tone(587, 0.1, 0.2, 'square', 0.05); },
  plot() { tone(700, 0, 0.1, 'triangle', 0.08); },
  mode() { tone(440, 0, 0.14, 'triangle'); tone(660, 0.08, 0.2, 'triangle'); },
};
