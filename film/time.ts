import type { Pose } from "../src/three/parts";

/** 100 beats a minute. Every cut lands on a beat, and the score is written to the same count. */
export const BEAT = 0.6;
/** The film opens this many beats before beat 0. */
export const START = -4;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Leaves fast, arrives slowly. */
export const out = (v: number) => (v >= 1 ? 1 : v <= 0 ? 0 : 1 - Math.pow(2, -10 * v) * (1 - v));
/** Leaves slowly, arrives slowly. */
export const inOut = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };

/** A quick, weighted move for things that change places. */
export const swift = (v: number) => { const x = clamp(v), s = x * x * (3 - 2 * x); return 1 - (1 - s) * (1 - s); };

type Curve = (v: number) => number;
/** A value over time: at each [start, value, seconds] it sets off for that value. */
export function track(t: number, keys: [number, number, number?][], curve: Curve = inOut) {
  let v = keys[0][1];
  for (const [at, to, secs = 1] of keys) v = t <= at ? v : mix(v, to, curve((t - at) / secs));
  return v;
}
export function blend(a: Pose, b: Pose, t: number): Pose {
  const p = { ...a };
  for (const k of Object.keys(p) as (keyof Pose)[]) p[k] = mix(a[k], b[k], t);
  return p;
}
export function poses(t: number, keys: [number, Pose, number?, Curve?][], curve: Curve = inOut) {
  let p = keys[0][1];
  for (const [at, to, secs = 1, own = curve] of keys) if (t > at) p = blend(p, to, own((t - at) / secs));
  return p;
}
