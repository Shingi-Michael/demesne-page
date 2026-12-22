import { BEAT, START } from "./time";

/* The score. The music is recorded takes in film/music, cut on the bar so every section change lands on a cut in the
   picture; the hits under the photographs and the sounds of the app are laid on top. 100 beats a minute, in D. */

const RATE = 48000, BAR = BEAT * 4;
const files = import.meta.glob("./music/*.mp3", { query: "?url", import: "default", eager: true }) as Record<string, string>;
/** Film bar, bar of the main take, how many bars, level. The groove, its break, the full band, then the piano alone. */
const arrangement: [number, number, number, number][] = [[2, 4, 2, 1.3], [4, 6, 6, 1.12], [10, 16, 1, 1.2], [11, 17, 7, 0.95], [18, 3, 1, 1.7]];
/** One chord of the full band for each photograph: the beat of the main take it is lifted from. */
const stabs = [68, 69, 70, 71, 76, 77, 80, 81];

export async function score(secs: number) {
  const ac = new OfflineAudioContext(2, Math.ceil((secs + 0.6) * RATE), RATE);
  const at = (b: number) => (b - START) * BEAT;
  const names = ["main", "roll", "end", "chord", "hit", "whoosh", "typing"] as const;
  const sound = Object.fromEntries(
    await Promise.all(names.map(async (n) => [n, await ac.decodeAudioData(await (await fetch(files[`./music/${n}.mp3`])).arrayBuffer())])),
  ) as Record<(typeof names)[number], AudioBuffer>;

  /** A room made of fading noise. */
  const room = (len: number, fall: number, level: number) => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const b = ac.createBuffer(2, RATE * len, RATE), c = ac.createConvolver(), g = ac.createGain();
    for (const ch of [0, 1]) {
      const d = b.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE;
        low += (rnd() - low) * (0.5 * Math.exp(-t * 1.1) + 0.06);
        d[i] = low * Math.exp(-t * fall) * Math.min(1, t / 0.012);
      }
    }
    c.buffer = b;
    g.gain.value = level;
    c.connect(g).connect(master);
    return c;
  };
  const master = ac.createGain(), limit = ac.createDynamicsCompressor();
  master.gain.value = 0.95;
  limit.threshold.value = -5;
  limit.knee.value = 4;
  limit.ratio.value = 12;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  master.connect(limit).connect(ac.destination);
  const hall = room(3, 2.4, 0.5), cathedral = room(7, 0.7, 0.6);
  /** The music goes through here, so it can step back for a sound on screen. */
  const band = ac.createGain(), mud = ac.createBiquadFilter(), air = ac.createBiquadFilter();
  mud.type = "peaking";
  mud.frequency.value = 330;
  mud.Q.value = 0.8;
  mud.gain.value = -2.5;
  air.type = "highshelf";
  air.frequency.value = 7000;
  air.gain.value = 2;
  band.connect(mud).connect(air).connect(master);

  type Play = { from?: number; len?: number; vol?: number; in?: number; out?: number; rate?: number; pan?: number; to?: AudioNode | null; send?: [AudioNode, number] };
  const play = (buf: AudioBuffer, t: number, { from = 0, len = buf.duration - from, vol = 1, in: fadeIn = 0.004, out = 0.02, rate = 1, pan = 0, to = master, send }: Play = {}) => {
    const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), start = Math.max(0, t), stop = start + len / rate;
    s.buffer = buf;
    s.playbackRate.value = rate;
    p.pan.value = pan;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + fadeIn);
    g.gain.setValueAtTime(vol, Math.max(start + fadeIn, stop - out));
    g.gain.linearRampToValueAtTime(0, stop);
    s.connect(g).connect(p);
    if (to) p.connect(to);
    s.start(start, from, len);
    if (send) {
      const w = ac.createGain();
      w.gain.value = send[1];
      p.connect(w).connect(send[0]);
    }
  };

  /* The photographs: a hit and a chord on each, growing. */
  stabs.forEach((from, i) => {
    const t = at(START + i), grow = 0.62 + i * 0.045;
    play(sound.main, t, { from: from * BEAT, len: 0.6, vol: grow, out: 0.42, to: band, send: [hall, 0.6] });
    play(sound.hit, t, { from: 0.01, len: 1.4, vol: (i === 0 ? 0.75 : 0.5) * (i % 4 === 0 ? 1.2 : 1), out: 1.1, rate: i % 2 ? 1.12 : 1, send: [hall, 0.25] });
  });
  /* A long low note played backwards, breathing in before the app arrives. */
  const breath = ac.createBuffer(2, sound.roll.length, RATE);
  for (const ch of [0, 1]) breath.copyToChannel(sound.roll.getChannelData(ch).slice().reverse(), ch);
  play(breath, at(4) - 1.5, { from: breath.duration - 2.25, len: 1.5, vol: 0.8, in: 0.7, send: [hall, 0.4] });

  /* The take, bar by bar. Joins are 10 ms, just ahead of the beat. */
  for (const [bar, from, bars, vol] of arrangement)
    play(sound.main, bar * BAR - 0.012, { from: from * BAR - 0.012, len: bars * BAR + (bar === 18 ? 0.1 : 0.01), vol, in: 0.01, out: bar === 18 ? 0.12 : 0.012, to: band });
  /* The band stops on one chord, which rings under the piano. */
  play(sound.main, 18 * BAR - 0.002, { from: 80 * BEAT, len: 0.6, vol: 0.85, out: 0.5, to: band, send: [hall, 0.9] });

  /* The logo: a roll into the last chord, and the low D again a bar later. */
  play(sound.roll, 19 * BAR - 0.6, { vol: 0.8, in: 0.002, out: 1.6, send: [cathedral, 0.3] });
  play(sound.end, 19 * BAR, { vol: 1.15, out: 1.2, send: [cathedral, 0.35] });
  play(sound.chord, 19 * BAR, { from: 0.03, vol: 1.1, out: 1, send: [cathedral, 0.7] });

  /* What happens on screen. The app shots start on beats 4, 16 and 28. */
  const makeRoom = (t: number, len: number, to: number) => {
    band.gain.setTargetAtTime(to, t - 0.05, 0.04);
    band.gain.setTargetAtTime(1, t + len, 0.12);
  };
  const soft = ac.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 3400;
  soft.connect(master);
  play(sound.typing, at(4) + 0.55, { from: 0.4, len: 2.55, vol: 1.9, in: 0.02, out: 0.05, pan: -0.1, to: soft });
  makeRoom(at(4) + 0.55, 2.5, 0.88);
  /** One firm press: the loudest key of the typing, with a low knock under it. */
  const press = (t: number, vol: number, step = 0.7) => {
    play(sound.typing, t, { from: 3.99, len: 0.12, vol: vol * 11, out: 0.05, send: [hall, 0.08] });
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(170, t + 0.04);
    g.gain.setValueAtTime(vol * 0.35, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.08);
    makeRoom(t, 0.12, step);
  };
  press(at(4) + 3.8, 0.9);
  press(at(16) + 3.88, 0.9);
  press(at(28) + 1.55, 1);
  const whoosh = (b: number, vol: number, rate = 1, pan = 0) => play(sound.whoosh, at(b) - 0.8 / rate, { vol, rate, pan, send: [hall, 0.25] });
  for (const b of [4, 16, 28, 40, 56]) whoosh(b, 0.4, 0.85);
  /* The words between shots each land on a soft drum. */
  for (const b of [12, 24, 36, 52]) {
    whoosh(b, 0.34, 1);
    play(sound.hit, at(b), { from: 0.01, vol: 0.4, out: 1, send: [hall, 0.2] });
  }
  play(sound.hit, at(40), { from: 0.01, vol: 0.5, out: 1 });
  /* Windows and posters sliding in, then one press for each theme. */
  [44, 46.5, 49, 58, 60].forEach((b, i) => whoosh(b, 0.5, 1.2, (i % 2) * 0.6 - 0.3));
  for (let b = 62; b < 68; b++) {
    whoosh(b, 0.32, 1.6, b % 2 ? 0.4 : -0.4);
    press(at(b), 0.7, 1);
  }

  const buf = await ac.startRendering();
  let peak = 0;
  for (const c of [0, 1]) buf.getChannelData(c).forEach((v) => (peak = Math.max(peak, Math.abs(v))));
  const n = buf.length, view = new DataView(new ArrayBuffer(44 + n * 4)), text = (o: number, s: string) => [...s].forEach((ch, i) => view.setUint8(o + i, ch.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, n * 4, true);
  const [l, r] = [buf.getChannelData(0), buf.getChannelData(1)], gain = 0.84 / peak, last = secs * RATE;
  for (let i = 0; i < n; i++) {
    const fade = Math.max(0, Math.min(1, (last - i) / (RATE * 1.2)));
    view.setInt16(44 + i * 4, l[i] * gain * fade * 32767, true);
    view.setInt16(46 + i * 4, r[i] * gain * fade * 32767, true);
  }
  const bytes = new Uint8Array(view.buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}
