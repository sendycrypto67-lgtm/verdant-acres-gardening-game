// Verdant Acres — tiny synthesised sound effects (WebAudio, no audio files).
// Every sound is generated in code so the game loads nothing over the network.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch { return null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain) {
  const ac = ctx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const g = ac.createGain();
  g.gain.value = gain || 0.08;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1800;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { tone(520, 0.09, 'triangle', 0.1); tone(780, 0.12, 'triangle', 0.08, 0.06); },
  water() { noiseBurst(0.35, 0.07); tone(300, 0.2, 'sine', 0.04); },
  harvest() { tone(660, 0.1, 'sine', 0.1); tone(880, 0.12, 'sine', 0.1, 0.07); tone(1320, 0.16, 'sine', 0.08, 0.14); },
  coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, 0.07); },
  error() { tone(160, 0.18, 'sawtooth', 0.06); },
  weed() { noiseBurst(0.15, 0.06); tone(220, 0.1, 'triangle', 0.07); },
  day() { tone(392, 0.15, 'sine', 0.09); tone(523, 0.15, 'sine', 0.09, 0.12); tone(659, 0.22, 'sine', 0.09, 0.24); },
  click() { tone(700, 0.05, 'triangle', 0.06); },
};

/** Unlock audio on the first user gesture (browsers block sound before one). */
export function unlockAudio() { ctx(); }
