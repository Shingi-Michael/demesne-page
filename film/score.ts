import { BEAT, START } from "./time";

/* The score, written in code on the film's own beat count so every cut has its note. D major, 100 beats a minute.
   Beat 0 is four beats in: the photographs open the film from beat START. */

const RATE = 48000;
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
/** Beat, bass note, chord. */
const chords: [number, number, number[]][] = [
  [-4, 38, [62, 66, 69, 76]], [0, 31, [59, 62, 66, 74]], [4, 38, [62, 66, 69, 76]], [8, 35, [62, 66, 69, 73]], [12, 31, [59, 62, 66, 69]],
  [16, 40, [59, 62, 67, 71]], [20, 33, [57, 62, 64, 71]], [24, 35, [62, 66, 69, 73]], [28, 31, [59, 62, 66, 74]],
  [32, 42, [57, 62, 66, 74]], [36, 33, [61, 64, 69, 71]], [40, 38, [62, 66, 69, 76]], [44, 37, [61, 64, 69, 76]],
  [48, 35, [62, 66, 69, 74]], [52, 31, [59, 62, 66, 71]], [56, 40, [59, 62, 67, 74]], [60, 33, [61, 64, 69, 76]],
  [64, 35, [62, 66, 69, 78]], [68, 31, [59, 62, 66, 74]], [70, 33, [57, 62, 64, 74]], [72, 38, [62, 66, 69, 76]],
  [76, 31, [59, 62, 69, 74]], [80, 38, [62, 66, 69, 74]],
];
const chordAt = (b: number) => chords.filter((c) => c[0] <= b).pop()!;
/** One note for each word on screen. */
const words: [number, number][] = [
  [-3, 69], [-2, 71], [-1, 74], [0, 76], [1, 78], [2, 81],
  [12, 71], [12.5, 74], [13, 71], [13.5, 74], [14, 78],
  [24, 73], [24.5, 74], [25, 78], [25.5, 73], [26, 74], [26.5, 81],
  [36, 76], [36.5, 81], [37, 73], [37.5, 85],
  [52, 74], [52.5, 78], [53, 71], [53.5, 74], [54, 83],
  [68, 74], [68.5, 78], [70, 76], [70.5, 81],
];

export async function score(secs: number) {
  const ac = new OfflineAudioContext(2, Math.ceil((secs + 0.6) * RATE), RATE);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const at = (b: number) => (b - START) * BEAT;

  const noise = ac.createBuffer(1, RATE * 2, RATE);
  noise.getChannelData(0).forEach((_, i, d) => (d[i] = rnd()));
  const hall = ac.createBuffer(2, RATE * 3.2, RATE);
  for (const c of [0, 1]) {
    const d = hall.getChannelData(c);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE;
      low += (rnd() - low) * (0.5 * Math.exp(-t * 1.1) + 0.05);
      d[i] = low * Math.exp(-t * 2.3) * Math.min(1, t / 0.012);
    }
  }

  const master = ac.createGain(), glue = ac.createDynamicsCompressor();
  glue.threshold.value = -16;
  glue.ratio.value = 2.5;
  glue.attack.value = 0.012;
  glue.release.value = 0.22;
  /* A little air on top, or it sounds shut in on laptop speakers. */
  const air = ac.createBiquadFilter();
  air.type = "highshelf";
  air.frequency.value = 2400;
  air.gain.value = 7;
  master.connect(air).connect(glue).connect(ac.destination);
  const dry = ac.createGain(), room = ac.createConvolver(), wet = ac.createGain();
  room.buffer = hall;
  wet.gain.value = 0.55;
  dry.connect(master);
  room.connect(wet).connect(master);
  /** Everything that breathes with the kick goes through here. */
  const breath = ac.createGain();
  breath.connect(dry);

  const env = (t: number, peak: number, attack: number, decay: number) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  };
  const osc = (type: OscillatorType, f: number, t: number, end: number, detune = 0) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    o.start(t);
    o.stop(end);
    return o;
  };
  const send = (node: AudioNode, to: AudioNode, amount: number) => {
    const g = ac.createGain();
    g.gain.value = amount;
    node.connect(to);
    node.connect(g).connect(room);
  };

  /** A soft hammered key: a few partials that die at their own speed, and a small knock. */
  const key = (b: number, midi: number, vol: number, pan = 0, long = 2.4) => {
    const t = at(b) + 0.004, f = hz(midi), p = ac.createStereoPanner();
    p.pan.value = pan;
    [[1, 1, 1], [2.001, 0.32, 0.62], [3.003, 0.13, 0.4], [4.01, 0.06, 0.25], [6.02, 0.02, 0.14]].forEach(([m, a, d]) => {
      const g = env(t, vol * a, 0.006, long * d);
      osc("sine", f * m, t, t + long * d + 0.1).connect(g).connect(p);
    });
    const knock = ac.createBufferSource(), band = ac.createBiquadFilter(), g = env(t, vol * 0.35, 0.001, 0.035);
    knock.buffer = noise;
    band.type = "bandpass";
    band.frequency.value = 900 + f * 0.6;
    knock.connect(band).connect(g).connect(p);
    knock.start(t, (midi % 10) * 0.1, 0.06);
    send(p, dry, 0.5);
  };
  const hiss = (t: number, len: number, from: number, to: number, vol: number, q = 0.8, wetness = 0.4, type: BiquadFilterType = "bandpass") => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + len * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g);
    s.start(t, 0.3);
    s.stop(t + len);
    send(g, dry, wetness);
  };
  const tap = (t: number, f: number, vol: number, len = 0.03) => {
    const g = env(t, vol, 0.0008, len), h = env(t, vol * 0.5, 0.0005, len * 0.5), s = ac.createBufferSource(), hp = ac.createBiquadFilter();
    osc("sine", f, t, t + len + 0.02).connect(g);
    s.buffer = noise;
    hp.type = "highpass";
    hp.frequency.value = 2600;
    s.connect(hp).connect(h);
    s.start(t, 0.5, len);
    send(g, dry, 0.12);
    send(h, dry, 0.1);
  };

  words.forEach(([b, m], i) => key(b, m, 0.17, (i % 3) * 0.16 - 0.16));

  chords.forEach(([b, bass, notes], i) => {
    const next = chords[i + 1]?.[0] ?? secs / BEAT + START, t = at(b), end = Math.min(secs, at(next));
    /* Strings, opening up as the film goes on. */
    const loud = b < 4 ? 0.010 : b < 28 ? 0.018 : b < 40 ? 0.022 : b < 68 ? 0.03 : b < 72 ? 0.02 : 0.03;
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "lowpass";
    f.Q.value = 0.4;
    f.frequency.setValueAtTime(b < 28 ? 620 : 950, t);
    f.frequency.linearRampToValueAtTime(b < 28 ? 900 : b < 68 ? 1700 : 1300, end);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(loud, t + (b === 72 ? 0.05 : 0.45));
    g.gain.setValueAtTime(loud, Math.max(t + 0.5, end - 0.1));
    g.gain.linearRampToValueAtTime(0.0001, end + (next >= 84 ? 0.5 : 0.7));
    f.connect(g);
    send(g, breath, 0.6);
    for (const n of notes) for (const [d, oct] of [[-7, 0], [6, 0], [3, -12]] as const) osc("sawtooth", hz(n + oct), t, end + 0.75, d).connect(f);
    /* The chord itself, on keys. */
    if (b >= 4) notes.forEach((n, k) => key(b + k * 0.03, n, b === 72 ? 0.13 : 0.06, k * 0.2 - 0.3, b >= 72 ? 4 : 2.6));
    /* Bass. */
    if (b >= 16 && b < 68) {
      for (const [s, len] of b >= 40 ? [[0, 1.4], [1.5, 0.45], [2.5, 1.3]] : [[0, 3.6]]) {
        if (b + s >= next) continue;
        const l = Math.min(len, next - b - s) * BEAT, bg = ac.createGain(), bt = at(b + s);
        bg.gain.setValueAtTime(0.0001, bt);
        bg.gain.linearRampToValueAtTime(0.13, bt + 0.015);
        bg.gain.setTargetAtTime(0.065, bt + 0.05, 0.25);
        bg.gain.setTargetAtTime(0.0001, bt + l - 0.04, 0.03);
        osc("sine", hz(bass), bt, bt + l + 0.2).connect(bg);
        const tri = ac.createGain();
        tri.gain.value = 0.4;
        osc("triangle", hz(bass + 12), bt, bt + l + 0.2).connect(tri).connect(bg);
        bg.connect(breath);
      }
    }
  });

  /* A quiet run of eighths that keeps the pictures moving. */
  for (let b = 4; b < 68; b += 0.5) {
    if ((b >= 12 && b < 16) || (b >= 24 && b < 28) || (b >= 36 && b < 40) || (b >= 52 && b < 56)) continue;
    const [, , n] = chordAt(b), i = Math.round(b * 2), pick = [0, 2, 1, 3, 2, 0, 3, 1][i % 8], t = at(b);
    const f = ac.createBiquadFilter(), g = env(t, (b < 28 ? 0.035 : 0.05) * (i % 2 ? 0.7 : 1), 0.004, 0.32), p = ac.createStereoPanner();
    f.type = "lowpass";
    f.Q.value = 2;
    const bright = 1000 + 2300 * Math.min(1, b / 60);
    f.frequency.setValueAtTime(bright * 1.8, t);
    f.frequency.exponentialRampToValueAtTime(bright * 0.5, t + 0.25);
    p.pan.value = Math.sin(i * 1.3) * 0.5;
    osc("triangle", hz(n[pick] + 12), t, t + 0.4).connect(f);
    osc("sawtooth", hz(n[pick] + 12), t, t + 0.4, 5).connect(f);
    f.connect(g).connect(p);
    send(p, dry, 0.55);
  }

  /* Drums. */
  const kick = (b: number, vol: number) => {
    const t = at(b), g = env(t, vol, 0.002, 0.26), o = osc("sine", 110, t, t + 0.35);
    o.frequency.setValueAtTime(118, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.09);
    o.connect(g).connect(master);
    breath.gain.setTargetAtTime(0.62, t, 0.008);
    breath.gain.setTargetAtTime(1, t + 0.07, 0.11);
  };
  for (let b = 28; b < 68; b++) {
    const text = (b >= 36 && b < 40) || (b >= 52 && b < 56);
    if (text ? b % 2 === 0 : true) kick(b, b < 36 ? 0.3 : 0.42);
    if (b >= 40 && !text) {
      hiss(at(b + 0.5), 0.07, 8200, 7000, 0.085, 0.7, 0.05, "highpass");
      hiss(at(b + 0.25), 0.035, 9000, 8000, 0.03, 0.7, 0.05, "highpass");
      hiss(at(b + 0.75), 0.035, 9000, 8000, 0.036, 0.7, 0.05, "highpass");
      if (b % 2) hiss(at(b) - 0.004, 0.14, 1900, 1300, 0.15, 0.9, 0.35);
    }
  }
  kick(72, 0.62);
  /* One soft hit under each photograph, then a breath in before the app. */
  for (let b = START; b < 4; b++) {
    kick(b, b === START ? 0.4 : 0.26);
    hiss(at(b), 0.16, 5200, 1800, 0.05, 0.7, 0.5);
  }
  hiss(at(2), 2 * BEAT, 300, 4200, 0.045, 0.6, 0.6);

  /* What happens on screen. The app shots start on beats 4, 16 and 28. */
  for (let t = 0.55, i = 0; t < 3.1; i++) {
    tap(at(4) + t, 1500 + rnd() * 420, 0.022 + Math.abs(rnd()) * 0.016, 0.018);
    t += 0.075 + Math.abs(rnd()) * 0.05 + (i % 7 === 6 ? 0.06 : 0);
  }
  tap(at(4) + 3.8, 980, 0.12, 0.07);
  tap(at(16) + 3.88, 880, 0.14, 0.08);
  tap(at(28) + 1.55, 1050, 0.13, 0.08);
  for (const b of [4, 16, 28, 40, 56]) hiss(at(b) - 0.12, 0.8, 380, 1500, 0.05, 0.7, 0.6);
  for (const b of [44, 46.5, 49, 58, 60]) hiss(at(b) - 0.16, 0.42, 700, 2600, 0.05, 0.8, 0.4);
  for (let b = 63; b < 68; b++) hiss(at(b) - 0.08, 0.24, 1500, 3600, 0.035, 0.9, 0.3);
  hiss(at(70), 2 * BEAT, 300, 5200, 0.05, 0.6, 0.6);
  [74, 78, 81, 86].forEach((m, i) => key(75.4 + i * 0.25, m, 0.09, i * 0.2 - 0.3, 3));

  const buf = await ac.startRendering();
  let peak = 0;
  for (const c of [0, 1]) buf.getChannelData(c).forEach((v) => (peak = Math.max(peak, Math.abs(v))));
  const n = buf.length, view = new DataView(new ArrayBuffer(44 + n * 4)), text = (o: number, s: string) => [...s].forEach((ch, i) => view.setUint8(o + i, ch.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, n * 4, true);
  const [l, r] = [buf.getChannelData(0), buf.getChannelData(1)], gain = 0.89 / peak;
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, (n - i) / (RATE * 0.9));
    view.setInt16(44 + i * 4, l[i] * gain * fade * 32767, true);
    view.setInt16(46 + i * 4, r[i] * gain * fade * 32767, true);
  }
  const bytes = new Uint8Array(view.buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}
