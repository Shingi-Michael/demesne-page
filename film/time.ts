/** 100 beats a minute. Every cut lands on a beat. */
export const BEAT = 0.6;
/** The film opens this many beats before beat 0. */
export const START = -4;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Leaves fast, arrives slowly. */
export const out = (v: number) => (v >= 1 ? 1 : v <= 0 ? 0 : 1 - Math.pow(2, -10 * v) * (1 - v));
/** Leaves slowly, arrives slowly. */
export const inOut = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };
