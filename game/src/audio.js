// Turkey Run — sounds. Every sound is synthesised with the Web Audio API:
// short oscillator blips and filtered noise, no audio files at all. The
// context is created lazily on the first user gesture (browsers block audio
// before one), and everything is a no-op when sound is off or unavailable.
export function createAudio() {
  let context = null;
  let enabled = true;
  let master = null;

  function ensure() {
    if (context) return context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.22;
    master.connect(context.destination);
    return context;
  }

  // Call from a user gesture (key press, click) so the context may start.
  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx || ctx.state !== 'running') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(vol || 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx || ctx.state !== 'running') return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ctx.createGain();
    gain.gain.value = vol || 0.4;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }

  return {
    unlock,
    setEnabled(value) { enabled = !!value; },
    isEnabled() { return enabled; },
    // A cheerful two-note gobble for the jump.
    jump() { tone(520, 0.12, 'square', 0.35, 760); tone(760, 0.1, 'square', 0.25, 980); },
    // A bright ding for a corn cob.
    corn() { tone(880, 0.09, 'sine', 0.5); setTimeout(() => tone(1318, 0.14, 'sine', 0.4), 70); },
    // A golden shimmer for a feather.
    feather() { tone(1046, 0.1, 'triangle', 0.45); setTimeout(() => tone(1568, 0.18, 'triangle', 0.35), 80); },
    // A dull thud for a stumble.
    stumble() { noise(0.18, 0.6, 500); tone(140, 0.2, 'sawtooth', 0.4, 70); },
    // A rising fanfare for escaping to the woods.
    escape() {
      [523, 659, 784, 1046].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.22, 'triangle', 0.45), i * 110);
      });
    },
    // A low grumble for the farmer catching up.
    caught() { tone(220, 0.5, 'sawtooth', 0.4, 55); },
  };
}
