// Synthesized sound effects for Wild Haven — WebAudio oscillators and noise,
// no audio files, so the game stays fully offline and self-contained.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const gain = ac.createGain();
    gain.gain.value = vol || 0.15;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    chop() { noise(0.09, 0.22, 900); tone(140, 0.08, 'square', 0.08, 70); },
    pickup() { tone(660, 0.09, 'sine', 0.12, 990); },
    build() { noise(0.18, 0.2, 600); tone(220, 0.15, 'triangle', 0.12, 330); },
    eat() { tone(520, 0.08, 'sine', 0.1, 700); tone(780, 0.1, 'sine', 0.1, 900); },
    hurt() { tone(180, 0.25, 'sawtooth', 0.14, 60); },
    wolfHowl() { tone(420, 0.9, 'sine', 0.07, 640); tone(630, 0.7, 'sine', 0.05, 840); },
    fireCrackle() { noise(0.12, 0.08, 2400); },
    dawn() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.1), i * 130)); },
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 160)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'sawtooth', 0.08), i * 180)); },
  };
}
