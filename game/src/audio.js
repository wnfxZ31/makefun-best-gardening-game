// A pocket of WebAudio tones: the plink of a seed, the hush of water, the
// two-note chime of a harvest. No audio files, nothing fetched.

let context = null;
let master = null;

function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.16;
  master.connect(context.destination);
}

function tone(frequency, duration, type = 'sine', delay = 0, volume = 0.5) {
  if (!context || !master) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noise(duration, delay = 0, volume = 0.22) {
  if (!context || !master) return;
  const start = context.currentTime + delay;
  const frames = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1400;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(start);
}

function play(name) {
  if (!context) return;
  switch (name) {
    case 'plant':
      tone(392, 0.12, 'triangle', 0, 0.35);
      tone(523, 0.16, 'triangle', 0.06, 0.25);
      break;
    case 'water':
      noise(0.35, 0, 0.16);
      tone(660, 0.08, 'sine', 0.04, 0.12);
      break;
    case 'harvest':
      tone(523, 0.14, 'triangle', 0, 0.4);
      tone(659, 0.16, 'triangle', 0.08, 0.35);
      tone(784, 0.26, 'triangle', 0.16, 0.3);
      break;
    case 'day':
      tone(262, 0.6, 'sine', 0, 0.22);
      tone(330, 0.7, 'sine', 0.08, 0.18);
      tone(392, 0.8, 'sine', 0.16, 0.14);
      break;
    case 'click':
      tone(740, 0.05, 'square', 0, 0.12);
      break;
    case 'fail':
      tone(196, 0.16, 'sine', 0, 0.22);
      tone(165, 0.2, 'sine', 0.08, 0.18);
      break;
    case 'refill':
      noise(0.45, 0, 0.13);
      tone(440, 0.2, 'sine', 0.12, 0.16);
      break;
    default:
      break;
  }
}
