import { Score, StemName } from "../types/home.types";

const RATE = 44100;
const BPM = 120;
const BEAT = 60 / BPM;
const STEP = BEAT / 4;
const BARS = 8;
const LOOP = BARS * 4 * BEAT;
const TAIL = 4.5;
const CHORDS = [
  [116.54, 174.61, 233.08, 277.18],
  [92.5, 138.59, 185, 233.08],
  [155.56, 233.08, 311.13, 369.99],
  [174.61, 261.63, 349.23, 415.3],
];
const ROOTS = [58.27, 46.25, 77.78, 87.31];
const SCALE = [932.33, 1108.73, 1244.51, 1396.91, 1661.22];
const SLICES: number[][] = [
  [0, 698.46, 0.42],
  [0.5, 698.46, 0.42],
  [1, 622.25, 0.9],
  [2.5, 554.37, 0.42],
  [3, 466.16, 0.9],
  [4, 698.46, 0.42],
  [4.5, 698.46, 0.42],
  [5, 830.61, 0.9],
  [6.5, 698.46, 0.42],
  [7, 622.25, 0.9],
];
const CHANT: number[][] = [
  [0, 1],
  [0.667, 0.6],
  [1, 0.9],
  [1.333, 0.5],
  [2, 1],
  [2.667, 0.7],
  [3.333, 0.8],
  [4, 1],
  [4.667, 0.6],
  [5, 0.9],
  [5.667, 0.6],
  [6, 1],
  [6.333, 0.5],
  [6.667, 0.8],
  [7.333, 0.7],
];
const CHANT_PITCH = [147, 139, 156, 147, 131, 147, 165, 139];
const MIX: Record<StemName, number>[] = [
  { pad: 0.8, lead: 0.22, bass: 0, arp: 0, beat: 0, rush: 0, rain: 1, deep: 0 },
  { pad: 1, lead: 0.6, bass: 0, arp: 0, beat: 0, rush: 0, rain: 0.9, deep: 0 },
  {
    pad: 0.5,
    lead: 0.55,
    bass: 1,
    arp: 0.6,
    beat: 0.9,
    rush: 1,
    rain: 0.6,
    deep: 0,
  },
  {
    pad: 0.5,
    lead: 0.55,
    bass: 1,
    arp: 0.6,
    beat: 0.9,
    rush: 1,
    rain: 0.6,
    deep: 0,
  },
  { pad: 0, lead: 0, bass: 0, arp: 0, beat: 0, rush: 0, rain: 0, deep: 0 },
  {
    pad: 0.3,
    lead: 0,
    bass: 0,
    arp: 0,
    beat: 0,
    rush: 0,
    rain: 0.85,
    deep: 1,
  },
];
const YEAR_NOTES = [466.16, 554.37, 622.25, 698.46, 830.61, 932.33, 554.37];
const STEMS: StemName[] = [
  "pad",
  "lead",
  "bass",
  "arp",
  "beat",
  "rush",
  "rain",
  "deep",
];
const DEEP_LINE: number[][][] = [
  [
    [0, 174.61, 4],
    [4, 138.59, 4],
  ],
  [
    [0, 116.54, 4],
    [4, 138.59, 4],
  ],
  [
    [0, 185, 4],
    [4, 155.56, 4],
  ],
  [
    [0, 207.65, 4],
    [4, 261.63, 2],
    [6, 174.61, 2],
  ],
];

const noiseBuffer = (ctx: BaseAudioContext, seconds: number) => {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 24601;
  for (let i = 0; i < length; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) | 0;
    data[i] = (seed >>> 0) / 2147483648 - 1;
  }
  return buffer;
};

const makeHall = (ctx: BaseAudioContext, seconds: number) => {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let seed = 9001 + channel * 77;
    for (let i = 0; i < length; i++) {
      seed = (Math.imul(seed, 1103515245) + 12345) | 0;
      const white = (seed >>> 0) / 2147483648 - 1;
      data[i] = white * Math.pow(1 - i / length, 2.3);
    }
  }
  const hall = ctx.createConvolver();
  hall.buffer = impulse;
  return hall;
};

const drive = (ctx: BaseAudioContext, amount: number) => {
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(257);
  for (let i = 0; i < 257; i++) {
    curve[i] = Math.tanh(((i - 128) / 128) * amount);
  }
  shaper.curve = curve;
  return shaper;
};

const fold = (full: AudioBuffer, frames: number) => {
  const out = new AudioBuffer({
    length: frames,
    numberOfChannels: full.numberOfChannels,
    sampleRate: full.sampleRate,
  });
  for (let channel = 0; channel < full.numberOfChannels; channel++) {
    const source = full.getChannelData(channel);
    const target = out.getChannelData(channel);
    target.set(source.subarray(0, frames));
    for (let i = frames; i < source.length; i++) {
      target[i - frames] += source[i];
    }
  }
  return out;
};

const renderStem = async (
  build: (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => void
) => {
  const ctx = new OfflineAudioContext(
    2,
    Math.floor((LOOP + TAIL) * RATE),
    RATE
  );
  const hall = makeHall(ctx, 4);
  const wet = ctx.createGain();
  wet.gain.value = 0.6;
  hall.connect(wet).connect(ctx.destination);
  build(ctx, ctx.destination, hall);
  const full = await ctx.startRendering();
  return fold(full, Math.floor(LOOP * RATE));
};

const wow = (ctx: OfflineAudioContext, cents: number, rate: number) => {
  const drift = ctx.createOscillator();
  const depth = ctx.createGain();
  drift.frequency.value = rate;
  depth.gain.value = cents;
  drift.connect(depth);
  drift.start(0);
  return depth;
};

const buildPad = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const slow = wow(ctx, 8, 0.19);
  CHORDS.forEach((chord, index) => {
    const at = index * 8 * BEAT;
    const length = 8 * BEAT;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(420, at);
    filter.frequency.linearRampToValueAtTime(950, at + length * 0.6);
    filter.frequency.linearRampToValueAtTime(520, at + length + 1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(1, at + 1.2);
    gain.gain.setValueAtTime(1, at + length - 0.5);
    gain.gain.linearRampToValueAtTime(0.0001, at + length + 1.8);
    const dry = ctx.createGain();
    dry.gain.value = 0.35;
    filter.connect(gain);
    gain.connect(dry).connect(out);
    gain.connect(hall);
    chord.forEach((freq) => {
      [-11, 0, 10].forEach((cents) => {
        const osc = ctx.createOscillator();
        const level = ctx.createGain();
        osc.type = cents === 0 ? "triangle" : "sawtooth";
        osc.frequency.value = freq;
        osc.detune.value = cents;
        slow.connect(osc.detune);
        level.gain.value = cents === 0 ? 0.03 : 0.011;
        osc.connect(level).connect(filter);
        osc.start(at);
        osc.stop(at + length + 2);
      });
    });
    const air = ctx.createOscillator();
    const airLevel = ctx.createGain();
    air.frequency.value = chord[3] * 2;
    slow.connect(air.detune);
    airLevel.gain.setValueAtTime(0.0001, at);
    airLevel.gain.linearRampToValueAtTime(0.009, at + length * 0.7);
    airLevel.gain.linearRampToValueAtTime(0.0001, at + length + 1.5);
    air.connect(airLevel).connect(hall);
    air.start(at);
    air.stop(at + length + 1.6);
  });
  const hiss = ctx.createBufferSource();
  hiss.buffer = noiseBuffer(ctx, 3);
  hiss.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 4200;
  band.Q.value = 0.4;
  const hissLevel = ctx.createGain();
  hissLevel.gain.value = 0.004;
  hiss.connect(band).connect(hissLevel).connect(out);
  hiss.start(0);
  hiss.stop(LOOP);
};

const buildRush = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const slow = wow(ctx, 6, 0.23);
  const pump = ctx.createGain();
  for (let beat = 0; beat < BARS * 4; beat++) {
    const at = beat * BEAT;
    pump.gain.setValueAtTime(0.22, at);
    pump.gain.linearRampToValueAtTime(1, at + BEAT * 0.62);
  }
  const dry = ctx.createGain();
  dry.gain.value = 0.55;
  pump.connect(dry).connect(out);
  pump.connect(hall);
  CHORDS.forEach((chord, index) => {
    const at = index * 8 * BEAT;
    const length = 8 * BEAT;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(700, at);
    filter.frequency.linearRampToValueAtTime(2100, at + length * 0.5);
    filter.frequency.linearRampToValueAtTime(1000, at + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(1, at + 0.08);
    gain.gain.setValueAtTime(1, at + length - 0.1);
    gain.gain.linearRampToValueAtTime(0.0001, at + length + 0.25);
    filter.connect(gain).connect(pump);
    chord.forEach((freq) => {
      [-19, -7, 6, 17].forEach((cents) => {
        const osc = ctx.createOscillator();
        const level = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = freq;
        osc.detune.value = cents;
        slow.connect(osc.detune);
        level.gain.value = 0.013;
        osc.connect(level).connect(filter);
        osc.start(at);
        osc.stop(at + length + 0.3);
      });
    });
  });
};

const buildLead = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const breath = noiseBuffer(ctx, 2);
  const bus = ctx.createGain();
  const echo = ctx.createDelay(2);
  echo.delayTime.value = BEAT * 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.38;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 2200;
  const dry = ctx.createGain();
  dry.gain.value = 0.5;
  bus.connect(dry).connect(out);
  bus.connect(hall);
  bus.connect(echo).connect(echoTone).connect(feedback).connect(echo);
  feedback.connect(hall);

  [0, 1, 2, 3].forEach((index) => {
    SLICES.forEach(([beat, freq, hold]) => {
      const at = (index * 8 + beat) * BEAT;
      const length = hold * BEAT;
      const body = ctx.createOscillator();
      const air = ctx.createOscillator();
      const throat = ctx.createOscillator();
      const vibrato = ctx.createOscillator();
      const depth = ctx.createGain();
      const airMix = ctx.createGain();
      const throatMix = ctx.createGain();
      const formant = ctx.createBiquadFilter();
      const soften = ctx.createBiquadFilter();
      const hush = ctx.createBufferSource();
      const hushBand = ctx.createBiquadFilter();
      const hushMix = ctx.createGain();
      const gain = ctx.createGain();
      body.type = "triangle";
      throat.type = "sawtooth";
      [body, throat].forEach((osc) => {
        osc.frequency.setValueAtTime(freq * 0.985, at);
        osc.frequency.exponentialRampToValueAtTime(freq, at + 0.03);
      });
      air.frequency.value = freq * 2;
      airMix.gain.value = 0.45;
      throatMix.gain.value = 0.07;
      formant.type = "bandpass";
      formant.frequency.value = 1250;
      formant.Q.value = 2.2;
      soften.type = "lowpass";
      soften.frequency.value = 5200;
      vibrato.frequency.value = 5.4;
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(freq * 0.005, at + length * 0.8);
      vibrato.connect(depth);
      depth.connect(body.frequency);
      depth.connect(throat.frequency);
      hush.buffer = breath;
      hush.loop = true;
      hushBand.type = "bandpass";
      hushBand.frequency.value = 2800;
      hushBand.Q.value = 0.8;
      hushMix.gain.value = 0.045;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.08, at + 0.018);
      gain.gain.setValueAtTime(0.08, at + length - 0.02);
      gain.gain.linearRampToValueAtTime(0.0001, at + length);
      body.connect(soften);
      air.connect(airMix).connect(soften);
      throat.connect(formant).connect(throatMix).connect(soften);
      hush.connect(hushBand).connect(hushMix).connect(soften);
      soften.connect(gain).connect(bus);
      [body, air, throat, vibrato].forEach((osc) => {
        osc.start(at);
        osc.stop(at + length + 0.5);
      });
      hush.start(at);
      hush.stop(at + length + 0.5);
    });
  });
};

const buildBass = (ctx: OfflineAudioContext, out: AudioNode) => {
  const grit = drive(ctx, 3.2);
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 480;
  const level = ctx.createGain();
  level.gain.value = 0.5;
  grit.connect(tone).connect(level).connect(out);
  const note = (at: number, freq: number, length: number, weight: number) => {
    const sub = ctx.createOscillator();
    const saw = ctx.createOscillator();
    const sawLevel = ctx.createGain();
    const gain = ctx.createGain();
    saw.type = "sawtooth";
    sub.frequency.value = freq;
    saw.frequency.value = freq * 2;
    sawLevel.gain.value = 0.35;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.5 * weight, at + 0.012);
    gain.gain.setValueAtTime(0.5 * weight, at + length * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    sub.connect(gain);
    saw.connect(sawLevel).connect(gain);
    gain.connect(grit);
    sub.start(at);
    saw.start(at);
    sub.stop(at + length + 0.02);
    saw.stop(at + length + 0.02);
  };
  for (let bar = 0; bar < BARS; bar++) {
    const root = ROOTS[bar >> 1];
    for (let beat = 0; beat < 4; beat++) {
      note((bar * 4 + beat + 0.5) * BEAT, root, BEAT * 0.42, 1);
    }
    if (bar % 2) {
      note((bar * 4 + 3.75) * BEAT, root * 1.5, BEAT * 0.2, 0.7);
    }
  }
};

const buildChops = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const bus = ctx.createGain();
  const worn = ctx.createBiquadFilter();
  worn.type = "lowpass";
  worn.frequency.value = 1500;
  const echo = ctx.createDelay(1);
  echo.delayTime.value = BEAT / 3;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.18;
  const dry = ctx.createGain();
  dry.gain.value = 0.55;
  bus.connect(worn);
  worn.connect(dry).connect(out);
  worn.connect(hall);
  worn.connect(echo).connect(feedback).connect(echo);
  feedback.connect(hall);
  feedback.connect(out);
  const rough = drive(ctx, 4);
  rough.connect(bus);
  let turn = 0;
  for (let phrase = 0; phrase < BARS / 2; phrase++) {
    CHANT.forEach(([beat, weight], index) => {
      const at = (phrase * 8 + beat) * BEAT + 0.022;
      const freq = CHANT_PITCH[turn % CHANT_PITCH.length];
      turn += 1;
      const length = weight > 0.85 ? 0.2 : 0.12;
      const saw = ctx.createOscillator();
      const low = ctx.createBiquadFilter();
      const high = ctx.createBiquadFilter();
      const mix = ctx.createGain();
      const gain = ctx.createGain();
      saw.type = "sawtooth";
      saw.frequency.setValueAtTime(freq * 1.08, at);
      saw.frequency.exponentialRampToValueAtTime(freq * 0.94, at + length);
      low.type = "bandpass";
      low.frequency.value = index % 3 === 1 ? 560 : 720;
      low.Q.value = 5;
      high.type = "bandpass";
      high.frequency.value = index % 2 ? 1500 : 1150;
      high.Q.value = 6;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.34 * weight, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      saw.connect(low).connect(mix);
      saw.connect(high).connect(mix);
      mix.connect(gain).connect(rough);
      saw.start(at);
      saw.stop(at + length + 0.03);
    });
  }
};

const buildBeat = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const noise = noiseBuffer(ctx, 1);
  const bus = ctx.createGain();
  const grit = drive(ctx, 1.7);
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 4200;
  const room = ctx.createGain();
  room.gain.value = 0.22;
  bus.connect(grit).connect(tone).connect(out);
  tone.connect(room).connect(hall);

  const kick = (at: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(110, at);
    osc.frequency.exponentialRampToValueAtTime(38, at + 0.14);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.7, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
    osc.connect(gain).connect(bus);
    osc.start(at);
    osc.stop(at + 0.32);
  };

  const clap = (at: number) => {
    [0, 0.012, 0.026].forEach((late, index) => {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 2900;
      band.Q.value = 7;
      const gain = ctx.createGain();
      const start = at + late;
      const length = index === 2 ? 0.09 : 0.012;
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      source.connect(band).connect(gain).connect(bus);
      source.start(start, (start * 0.37) % 0.6, length + 0.02);
    });
  };

  const hat = (at: number, level: number, length: number) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 7600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(high).connect(gain).connect(bus);
    source.start(at, (at * 0.53) % 0.7, length + 0.02);
  };

  for (let bar = 0; bar < BARS; bar++) {
    for (let beat = 0; beat < 4; beat++) {
      const at = (bar * 4 + beat) * BEAT;
      kick(at);
      if (beat % 2) clap(at);
      hat(at + BEAT * 0.5, 0.045, 0.07);
      for (let sixteenth = 0; sixteenth < 4; sixteenth++) {
        hat(at + sixteenth * STEP, sixteenth % 2 ? 0.035 : 0.02, 0.03);
      }
    }
    if (bar % 4 === 3) {
      [3, 3.25, 3.5, 3.75].forEach((beat, index) => {
        hat((bar * 4 + beat) * BEAT, 0.05 + index * 0.02, 0.05);
      });
    }
  }
};

const buildRain = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const noise = noiseBuffer(ctx, 4);
  const fall = ctx.createBufferSource();
  fall.buffer = noise;
  fall.loop = true;
  const high = ctx.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 2400;
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 9000;
  const sway = ctx.createGain();
  sway.gain.value = 0.02;
  const gust = ctx.createOscillator();
  const gustDepth = ctx.createGain();
  gust.frequency.value = 1 / LOOP;
  gustDepth.gain.value = 0.008;
  gust.connect(gustDepth).connect(sway.gain);
  gust.start(0);
  fall.connect(high).connect(soft).connect(sway).connect(out);
  fall.start(0);
  fall.stop(LOOP);

  const street = ctx.createBufferSource();
  street.buffer = noise;
  street.loop = true;
  street.playbackRate.value = 0.5;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 150;
  const hum = ctx.createGain();
  hum.gain.value = 0.11;
  street.connect(low).connect(hum).connect(out);
  hum.connect(hall);
  street.start(0);
  street.stop(LOOP);

  const mains = ctx.createOscillator();
  const mainsLevel = ctx.createGain();
  mains.frequency.value = 58.27;
  mainsLevel.gain.value = 0.02;
  mains.connect(mainsLevel).connect(out);
  mains.start(0);
  mains.stop(LOOP);

  let seed = 1337;
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) | 0;
    return (seed >>> 0) / 4294967296;
  };
  for (let i = 0; i < 150; i++) {
    const at = next() * LOOP;
    const drop = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    const pitch = 1800 + next() * 3600;
    drop.frequency.setValueAtTime(pitch, at);
    drop.frequency.exponentialRampToValueAtTime(pitch * 0.6, at + 0.03);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.004 + next() * 0.008, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    pan.pan.value = next() * 2 - 1;
    drop.connect(gain).connect(pan).connect(out);
    gain.connect(hall);
    drop.start(at);
    drop.stop(at + 0.06);
  }

  [5.5, 13].forEach((at, index) => {
    const far = ctx.createOscillator();
    const farLevel = ctx.createGain();
    const dull = ctx.createBiquadFilter();
    dull.type = "lowpass";
    dull.frequency.value = 900;
    far.type = "triangle";
    far.frequency.setValueAtTime(index ? 466.16 : 554.37, at);
    far.frequency.linearRampToValueAtTime(index ? 415.3 : 466.16, at + 2.6);
    farLevel.gain.setValueAtTime(0.0001, at);
    farLevel.gain.linearRampToValueAtTime(0.006, at + 1);
    farLevel.gain.linearRampToValueAtTime(0.0001, at + 2.8);
    far.connect(dull).connect(farLevel).connect(hall);
    far.start(at);
    far.stop(at + 3);
  });
};

const buildDeep = (ctx: OfflineAudioContext, out: AudioNode, hall: AudioNode) => {
  const slow = wow(ctx, 6, 0.15);
  CHORDS.forEach((chord, index) => {
    const at = index * 8 * BEAT;
    const length = 8 * BEAT;
    const swell = ctx.createGain();
    swell.gain.setValueAtTime(0.0001, at);
    swell.gain.linearRampToValueAtTime(1, at + length * 0.5);
    swell.gain.linearRampToValueAtTime(0.5, at + length);
    swell.gain.linearRampToValueAtTime(0.0001, at + length + 2);
    const dark = ctx.createBiquadFilter();
    dark.type = "lowpass";
    dark.frequency.setValueAtTime(260, at);
    dark.frequency.linearRampToValueAtTime(640, at + length * 0.6);
    dark.frequency.linearRampToValueAtTime(320, at + length + 1);
    dark.connect(swell);
    swell.connect(hall);
    const dry = ctx.createGain();
    dry.gain.value = 0.5;
    swell.connect(dry).connect(out);
    [chord[0] / 2, chord[1] / 2, chord[0], chord[2] / 2].forEach((freq, voice) => {
      [-1, 1].forEach((side) => {
        const osc = ctx.createOscillator();
        const level = ctx.createGain();
        const pan = ctx.createStereoPanner();
        osc.type = "sawtooth";
        osc.frequency.value = freq;
        osc.detune.value = side * (9 + voice * 2);
        slow.connect(osc.detune);
        level.gain.value = 0.03;
        pan.pan.value = side * 0.85;
        osc.connect(level).connect(pan).connect(dark);
        osc.start(at);
        osc.stop(at + length + 2.2);
      });
    });
    const sub = ctx.createOscillator();
    const subLevel = ctx.createGain();
    sub.frequency.value = ROOTS[index] / 2;
    subLevel.gain.setValueAtTime(0.0001, at);
    subLevel.gain.linearRampToValueAtTime(0.22, at + 1.5);
    subLevel.gain.linearRampToValueAtTime(0.0001, at + length + 0.5);
    sub.connect(subLevel).connect(out);
    sub.start(at);
    sub.stop(at + length + 0.6);
  });
  DEEP_LINE.forEach((phrase, index) => {
    phrase.forEach(([beat, freq, hold]) => {
      const at = (index * 8 + beat) * BEAT;
      const length = hold * BEAT;
      const bow = ctx.createOscillator();
      const body = ctx.createOscillator();
      const bodyLevel = ctx.createGain();
      const vibrato = ctx.createOscillator();
      const depth = ctx.createGain();
      const warm = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      bow.type = "sawtooth";
      body.type = "triangle";
      bow.frequency.setValueAtTime(freq * 0.97, at);
      bow.frequency.exponentialRampToValueAtTime(freq, at + 0.25);
      body.frequency.value = freq;
      bodyLevel.gain.value = 0.8;
      vibrato.frequency.value = 4.6;
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(freq * 0.008, at + length * 0.7);
      vibrato.connect(depth);
      depth.connect(bow.frequency);
      depth.connect(body.frequency);
      warm.type = "lowpass";
      warm.frequency.value = 900;
      warm.Q.value = 1.2;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.07, at + 0.5);
      gain.gain.setValueAtTime(0.07, at + length * 0.75);
      gain.gain.linearRampToValueAtTime(0.0001, at + length + 0.6);
      bow.connect(warm);
      body.connect(bodyLevel).connect(warm);
      warm.connect(gain);
      gain.connect(hall);
      gain.connect(out);
      [bow, body, vibrato].forEach((osc) => {
        osc.start(at);
        osc.stop(at + length + 0.7);
      });
    });
  });
};

let shared: Score | null = null;

export const sharedScore = (): Score => {
  if (!shared) shared = createScore();
  return shared;
};

export const createScore = (): Score => {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let filter: BiquadFilterNode | null = null;
  let effects: GainNode | null = null;
  let riser: GainNode | null = null;
  let riserBand: BiquadFilterNode | null = null;
  let spare: AudioBuffer | null = null;
  let sources: AudioBufferSourceNode[] = [];
  let scene = 0;
  let muted = false;
  let wanted = true;
  let closed = false;
  let startedAt = -1;
  const gains = {} as Record<StemName, GainNode>;

  const stems =
    typeof OfflineAudioContext === "undefined"
      ? Promise.resolve(null)
      : Promise.all([
          renderStem(buildPad),
          renderStem(buildLead),
          renderStem(buildBass),
          renderStem(buildChops),
          renderStem(buildBeat),
          renderStem(buildRush),
          renderStem(buildRain),
          renderStem(buildDeep),
        ]).catch((err) => {
          console.log("score not rendered", err);
          return null;
        });

  const mix = (energy: number) => {
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = MIX[Math.min(scene, MIX.length - 1)];
    STEMS.forEach((name) => {
      const build =
        name === "beat"
          ? energy * 0.55
          : name === "arp"
          ? energy * 0.6
          : name === "bass"
          ? energy * 0.4
          : base[name];
      const level = scene === 1 ? build : base[name];
      gains[name]?.gain.setTargetAtTime(
        level * 0.9,
        now,
        scene === 4
          ? 0.02
          : scene === 2
          ? 0.12
          : scene === 3
          ? 0.4
          : scene > 4
          ? 2.2
          : 0.6
      );
    });
    const cutoff =
      scene === 0 ? 1500 : scene === 1 ? 900 + 7000 * energy * energy : 17000;
    filter?.frequency.setTargetAtTime(cutoff, now, scene === 2 ? 0.1 : 0.5);
    riser?.gain.setTargetAtTime(scene === 1 ? energy * 0.06 : 0, now, 0.3);
    riserBand?.frequency.setTargetAtTime(500 + 7000 * energy, now, 0.3);
  };

  const begin = (buffers: AudioBuffer[]) => {
    if (!ctx || closed) return;
    sources.forEach((source) => {
      try {
        source.stop();
      } catch (err) {
        console.log("stem already stopped", err);
      }
    });
    const at = ctx.currentTime + 0.08;
    startedAt = at;
    sources = STEMS.map((name, index) => {
      const source = ctx!.createBufferSource();
      source.buffer = buffers[index];
      source.loop = true;
      source.connect(gains[name]);
      source.start(at);
      return source;
    });
  };

  const unlock = () => {
    if (closed || typeof AudioContext === "undefined") return;
    if (ctx) {
      if (wanted && ctx.state === "suspended") void ctx.resume();
      return;
    }
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1500;
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -14;
    squeeze.ratio.value = 3;
    filter.connect(squeeze).connect(master).connect(ctx.destination);
    STEMS.forEach((name) => {
      gains[name] = ctx!.createGain();
      gains[name].gain.value = 0;
      gains[name].connect(name === "rain" ? squeeze : filter!);
    });
    effects = ctx.createGain();
    const hall = makeHall(ctx, 3);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    effects.connect(squeeze);
    effects.connect(hall).connect(wet).connect(squeeze);
    spare = noiseBuffer(ctx, 2);
    const hiss = ctx.createBufferSource();
    hiss.buffer = spare;
    hiss.loop = true;
    riserBand = ctx.createBiquadFilter();
    riserBand.type = "bandpass";
    riserBand.Q.value = 1.2;
    riserBand.frequency.value = 500;
    riser = ctx.createGain();
    riser.gain.value = 0;
    hiss.connect(riserBand).connect(riser).connect(effects);
    hiss.start();
    mix(0);
    if (!wanted) void ctx.suspend();
    void stems.then((buffers) => {
      if (buffers) begin(buffers);
    });
  };

  const blip = (freq: number, level: number, length: number, delay = 0) => {
    if (!ctx || !effects) return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(effects);
    osc.start(at);
    osc.stop(at + length + 0.02);
  };

  const puff = (cutoff: number, level: number, length: number, low: boolean) => {
    if (!ctx || !effects || !spare) return;
    const at = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = spare;
    const shape = ctx.createBiquadFilter();
    shape.type = low ? "lowpass" : "highpass";
    shape.frequency.value = cutoff;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(shape).connect(gain).connect(effects);
    source.start(at, Math.random() * 1.5, length + 0.02);
  };

  return {
    unlock,
    live: () => !!ctx && ctx.state === "running" && !muted,
    setPlaying: (playing: boolean) => {
      wanted = playing;
      if (!ctx) return;
      if (playing) void ctx.resume();
      else void ctx.suspend();
    },
    setMuted: (value: boolean) => {
      muted = value;
      if (ctx && master) {
        master.gain.setTargetAtTime(value ? 0 : 0.85, ctx.currentTime, 0.04);
      }
    },
    setScene: (index: number) => {
      scene = index;
      mix(0);
    },
    energy: (value: number) => mix(Math.max(0, Math.min(1, value))),
    restart: () => {
      void stems.then((buffers) => {
        if (buffers && ctx) begin(buffers);
      });
    },
    type: () => {
      puff(2600, 0.02, 0.018, false);
      blip(SCALE[Math.floor(Math.random() * SCALE.length)], 0.014, 0.4);
    },
    step: () => puff(380, 0.03, 0.08, true),
    shimmer: () => {
      SCALE.forEach((freq, index) => {
        blip(freq, 0.02, 2.2, index * 0.125);
        blip(freq * 2, 0.007, 1.6, index * 0.125 + 0.04);
      });
    },
    sweep: () => puff(700, 0.035, 1.2, true),
    chime: (index: number) => {
      const freq = YEAR_NOTES[Math.max(0, Math.min(YEAR_NOTES.length - 1, index))];
      blip(freq, 0.03, 2.4);
      blip(freq * 2, 0.008, 1.6, 0.03);
      blip(freq / 2, 0.02, 2.8);
    },
    swell: () => {
      if (!ctx || !effects || !spare) return;
      const at = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = spare;
      source.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 1.1;
      band.frequency.setValueAtTime(260, at);
      band.frequency.exponentialRampToValueAtTime(5200, at + 1.5);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.07, at + 1.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
      source.connect(band).connect(gain).connect(effects);
      source.start(at);
      source.stop(at + 1.7);
    },
    beats: () =>
      !ctx || startedAt < 0 || ctx.state !== "running"
        ? -1
        : (ctx.currentTime - startedAt) / BEAT,
    untilBar: (ahead: number) => {
      if (!ctx || startedAt < 0) return 0;
      const bar = BEAT * 4;
      const phase = (((ctx.currentTime + ahead - startedAt) % bar) + bar) % bar;
      const wait = (bar - phase) % bar;
      return wait;
    },
    gather: (value: number) => {
      if (!ctx) return;
      const now = ctx.currentTime;
      riser?.gain.setTargetAtTime(value * value * 0.055, now, 0.25);
      riserBand?.frequency.setTargetAtTime(500 + 6500 * value, now, 0.25);
      filter?.frequency.setTargetAtTime(1500 + 6000 * value * value, now, 0.3);
      gains.lead?.gain.setTargetAtTime((0.22 + 0.45 * value) * 0.9, now, 0.4);
      gains.rush?.gain.setTargetAtTime(value * value * 0.35, now, 0.4);
    },
    rise: (value: number) => {
      if (!ctx) return;
      const now = ctx.currentTime;
      const grow = Math.max(0, Math.min(1, value));
      riser?.gain.setTargetAtTime(grow * grow * 0.1, now, 0.3);
      riserBand?.frequency.setTargetAtTime(400 + 8500 * grow * grow, now, 0.3);
      gains.beat?.gain.setTargetAtTime((0.9 + 0.45 * grow) * 0.9, now, 0.35);
      gains.bass?.gain.setTargetAtTime((1 + 0.4 * grow) * 0.9, now, 0.35);
      gains.arp?.gain.setTargetAtTime((0.6 + 0.7 * grow) * 0.9, now, 0.35);
      gains.rush?.gain.setTargetAtTime((1 + 0.5 * grow) * 0.9, now, 0.35);
      gains.lead?.gain.setTargetAtTime((0.55 + 0.45 * grow) * 0.9, now, 0.35);
      gains.pad?.gain.setTargetAtTime((0.5 + 0.3 * grow) * 0.9, now, 0.35);
    },
    outro: (value: number) => {
      if (!ctx) return;
      const now = ctx.currentTime;
      const grow = Math.max(0, Math.min(1, value));
      const late = Math.max(0, (grow - 0.4) / 0.6);
      gains.beat?.gain.setTargetAtTime(0.9 * grow * 0.9, now, 0.8);
      gains.lead?.gain.setTargetAtTime(0.65 * grow * 0.9, now, 0.8);
      gains.pad?.gain.setTargetAtTime((0.3 + 0.5 * grow) * 0.9, now, 0.8);
      gains.bass?.gain.setTargetAtTime(0.9 * late * 0.9, now, 0.8);
      gains.arp?.gain.setTargetAtTime(0.6 * late * late * 0.9, now, 0.8);
      const old = Math.max(0, 1 - grow / 0.4);
      gains.deep?.gain.setTargetAtTime(old * 0.9, now, 0.5);
      gains.rain?.gain.setTargetAtTime((0.25 + 0.6 * old) * 0.9, now, 0.5);
    },
    glitch: (index: number) => {
      if (!ctx || !effects) return;
      const at = ctx.currentTime;
      const thud = ctx.createOscillator();
      const level = ctx.createGain();
      thud.frequency.setValueAtTime(82, at);
      thud.frequency.exponentialRampToValueAtTime(34, at + 0.35);
      level.gain.setValueAtTime(0.0001, at);
      level.gain.exponentialRampToValueAtTime(0.3, at + 0.006);
      level.gain.exponentialRampToValueAtTime(0.0001, at + 0.7 + index * 0.05);
      thud.connect(level).connect(effects);
      thud.start(at);
      thud.stop(at + 1.1);
      puff(520, 0.08, 0.16, true);
    },
    scratch: (value: number) => {
      if (!ctx || !effects || !spare) return;
      const at = ctx.currentTime;
      const length = 0.05 + value * 0.14;
      const needle = ctx.createBufferSource();
      needle.buffer = spare;
      needle.loop = true;
      needle.playbackRate.value = 0.6 + value * 0.5;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 0.9;
      band.frequency.value = 900 + value * 1400;
      const bite = drive(ctx, 7);
      const level = ctx.createGain();
      const pan = ctx.createStereoPanner();
      level.gain.setValueAtTime(0.07, at);
      level.gain.setValueAtTime(0.0001, at + length * 0.35);
      level.gain.setValueAtTime(0.06, at + length * 0.5);
      level.gain.exponentialRampToValueAtTime(0.0001, at + length);
      pan.pan.value = value * 2 - 1;
      needle.connect(band).connect(bite).connect(level).connect(pan).connect(effects);
      needle.start(at);
      needle.stop(at + length + 0.02);
    },
    fall: () => {
      if (!ctx || !effects || !spare) return;
      const at = ctx.currentTime + 0.25;
      const length = 4.4;
      const under = ctx.createOscillator();
      const level = ctx.createGain();
      under.type = "sine";
      under.frequency.setValueAtTime(74, at);
      under.frequency.exponentialRampToValueAtTime(27, at + length);
      level.gain.setValueAtTime(0.0001, at);
      level.gain.exponentialRampToValueAtTime(0.22, at + 0.6);
      level.gain.setValueAtTime(0.22, at + length * 0.6);
      level.gain.exponentialRampToValueAtTime(0.0001, at + length);
      under.connect(level).connect(effects);
      const wind = ctx.createBufferSource();
      wind.buffer = spare;
      wind.loop = true;
      const windBand = ctx.createBiquadFilter();
      windBand.type = "bandpass";
      windBand.Q.value = 0.7;
      windBand.frequency.setValueAtTime(2600, at);
      windBand.frequency.exponentialRampToValueAtTime(160, at + length);
      const windLevel = ctx.createGain();
      windLevel.gain.setValueAtTime(0.0001, at);
      windLevel.gain.exponentialRampToValueAtTime(0.09, at + 0.5);
      windLevel.gain.exponentialRampToValueAtTime(0.0001, at + length);
      wind.connect(windBand).connect(windLevel).connect(effects);
      [under, wind].forEach((node) => {
        node.start(at);
        node.stop(at + length + 0.05);
      });
    },
    rewind: () => {
      if (!ctx || !effects || !spare) return;
      const at = ctx.currentTime;
      const tape = ctx.createBufferSource();
      tape.buffer = spare;
      tape.loop = true;
      tape.playbackRate.setValueAtTime(0.5, at);
      tape.playbackRate.exponentialRampToValueAtTime(3, at + 1.2);
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 2.5;
      band.frequency.setValueAtTime(500, at);
      band.frequency.exponentialRampToValueAtTime(5200, at + 1.2);
      const flutter = ctx.createOscillator();
      const depth = ctx.createGain();
      const level = ctx.createGain();
      flutter.type = "square";
      flutter.frequency.setValueAtTime(9, at);
      flutter.frequency.exponentialRampToValueAtTime(38, at + 1.2);
      depth.gain.value = 0.03;
      level.gain.setValueAtTime(0.035, at);
      level.gain.linearRampToValueAtTime(0.05, at + 1.1);
      level.gain.exponentialRampToValueAtTime(0.0001, at + 1.3);
      flutter.connect(depth).connect(level.gain);
      tape.connect(band).connect(level).connect(effects);
      [tape, flutter].forEach((node) => {
        node.start(at);
        node.stop(at + 1.35);
      });
    },
    roll: (value: number) => {
      puff(1400, 0.03 + 0.07 * value, 0.07, false);
      blip(170 + 60 * value, 0.05 + 0.06 * value, 0.09);
    },
    glint: () => {
      const freq = SCALE[Math.floor(Math.random() * SCALE.length)];
      blip(freq * 2, 0.011, 0.5);
      blip(freq, 0.006, 0.7, 0.02);
    },
    shatter: () => {
      if (!ctx || !effects || !spare) return;
      const at = ctx.currentTime;
      if (filter) {
        filter.frequency.cancelScheduledValues(at);
        filter.frequency.setValueAtTime(9000, at);
        filter.frequency.exponentialRampToValueAtTime(260, at + 0.4);
        filter.frequency.exponentialRampToValueAtTime(17000, at + 4.2);
      }
      [0, 0.17].forEach((late, hit) => {
        const start = at + late;
        const boom = ctx!.createOscillator();
        const boomLevel = ctx!.createGain();
        boom.frequency.setValueAtTime(hit ? 120 : 190, start);
        boom.frequency.exponentialRampToValueAtTime(26, start + 0.8);
        boomLevel.gain.setValueAtTime(0.0001, start);
        boomLevel.gain.exponentialRampToValueAtTime(hit ? 0.6 : 0.9, start + 0.008);
        boomLevel.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
        boom.connect(boomLevel).connect(effects!);
        boom.start(start);
        boom.stop(start + 2.5);
        const tear = ctx!.createOscillator();
        const tearDrive = drive(ctx!, 6);
        const tearTone = ctx!.createBiquadFilter();
        const tearLevel = ctx!.createGain();
        tear.type = "sawtooth";
        tear.frequency.setValueAtTime(hit ? 70 : 96, start);
        tear.frequency.exponentialRampToValueAtTime(24, start + 1.1);
        tearTone.type = "lowpass";
        tearTone.frequency.setValueAtTime(2600, start);
        tearTone.frequency.exponentialRampToValueAtTime(180, start + 1.2);
        tearLevel.gain.setValueAtTime(0.16, start);
        tearLevel.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
        tear.connect(tearDrive).connect(tearTone).connect(tearLevel).connect(effects!);
        tear.start(start);
        tear.stop(start + 1.5);
      });
      const rubble = ctx.createBufferSource();
      rubble.buffer = spare;
      rubble.loop = true;
      rubble.playbackRate.value = 0.35;
      const rubbleTone = ctx.createBiquadFilter();
      rubbleTone.type = "lowpass";
      rubbleTone.frequency.setValueAtTime(900, at);
      rubbleTone.frequency.exponentialRampToValueAtTime(90, at + 3);
      const rubbleLevel = ctx.createGain();
      rubbleLevel.gain.setValueAtTime(0.5, at);
      rubbleLevel.gain.exponentialRampToValueAtTime(0.0001, at + 3.2);
      rubble.connect(rubbleTone).connect(rubbleLevel).connect(effects);
      rubble.start(at);
      rubble.stop(at + 3.3);
      const crack = ctx.createBufferSource();
      crack.buffer = spare;
      const sharp = ctx.createBiquadFilter();
      sharp.type = "highpass";
      sharp.frequency.value = 3200;
      const crackLevel = ctx.createGain();
      crackLevel.gain.setValueAtTime(0.38, at);
      crackLevel.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
      crack.connect(sharp).connect(crackLevel).connect(effects);
      crack.start(at, 0.3, 0.6);
      const dust = ctx.createBufferSource();
      dust.buffer = spare;
      dust.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 1.4;
      band.frequency.setValueAtTime(7500, at);
      band.frequency.exponentialRampToValueAtTime(700, at + 2.4);
      const dustLevel = ctx.createGain();
      dustLevel.gain.setValueAtTime(0.06, at);
      dustLevel.gain.exponentialRampToValueAtTime(0.0001, at + 2.5);
      dust.connect(band).connect(dustLevel).connect(effects);
      dust.start(at);
      dust.stop(at + 2.6);
      for (let i = 0; i < 30; i++) {
        const late = Math.pow(Math.random(), 1.8) * 2.6;
        const start = at + 0.02 + late;
        const octave = late < 0.8 ? 4 : late < 1.7 ? 2 : 1;
        const freq =
          SCALE[Math.floor(Math.random() * SCALE.length)] *
          octave *
          (1 + (Math.random() - 0.5) * 0.035);
        const length = 0.35 + Math.random() * 1.3;
        const shard = ctx.createOscillator();
        const shardLevel = ctx.createGain();
        const pan = ctx.createStereoPanner();
        shard.type = i % 3 ? "sine" : "triangle";
        shard.frequency.setValueAtTime(freq, start);
        shard.frequency.exponentialRampToValueAtTime(freq * 0.985, start + length);
        shardLevel.gain.setValueAtTime(0.0001, start);
        shardLevel.gain.exponentialRampToValueAtTime(
          (0.03 / Math.sqrt(octave)) * (1 - late / 3.4),
          start + 0.004
        );
        shardLevel.gain.exponentialRampToValueAtTime(0.0001, start + length);
        pan.pan.value = Math.random() * 2 - 1;
        shard.connect(shardLevel).connect(pan).connect(effects);
        shard.start(start);
        shard.stop(start + length + 0.02);
      }
    },
    dispose: () => {
      closed = true;
      if (ctx) void ctx.close();
    },
  };
};
