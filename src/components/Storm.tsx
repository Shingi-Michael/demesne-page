import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { asset, narrow, prefersReducedMotion } from "../lib";
import { storm } from "../storm";

/** The third thing Foundry makes in the film, here to be played with. */
export default function Storm() {
  const canvas = useRef<HTMLCanvasElement>(null), out = useRef<HTMLOutputElement>(null), sky = useRef<ReturnType<typeof storm>>(null), touched = useRef(false);
  const near = useInView(canvas, { margin: "800px", once: true }), seen = useInView(canvas, { amount: 0.3 });
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!near) return;
    let off = false;
    const img = new Image();
    img.src = asset(narrow() ? "jupiter-s.webp" : "jupiter.webp");
    img.decode().then(() => {
      if (off) return;
      sky.current = storm(canvas.current!, img, (v) => out.current && (out.current.value = v.toLocaleString("en")));
      setLive(!!sky.current);
    }, () => {});
    const fit = () => sky.current && (sky.current.size(), sky.current.draw());
    addEventListener("resize", fit);
    return () => {
      off = true;
      removeEventListener("resize", fit);
      sky.current = null;
    };
  }, [near]);

  useEffect(() => {
    if (!live || !seen) return;
    /* One stroke by itself, the film's, so it is plain that the clouds move. Any hand on it takes over. */
    let id = 0, then = 0, t = prefersReducedMotion() ? 9 : 0;
    const run = (now: number) => {
      const s = sky.current;
      if (!s) return;
      const dt = Math.min(1 / 30, then ? (now - then) / 1000 : 1 / 60);
      then = now;
      t += dt;
      const k = (t - 0.5) / 2.9;
      if (!touched.current && k > 0 && k < 1) {
        const e = k * k * (3 - 2 * k);
        s.stir(0.08 + 0.84 * e, 0.6 + 0.2 * Math.sin(e * 7.5), dt);
      } else if (!touched.current) s.lift();
      s.step(dt);
      s.draw();
      id = requestAnimationFrame(run);
    };
    id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }, [live, seen]);

  const when = useRef(0);
  const move = (e: React.PointerEvent) => {
    const b = canvas.current!.getBoundingClientRect(), now = performance.now();
    if (!touched.current) sky.current?.lift();
    touched.current = true;
    sky.current?.stir((e.clientX - b.x) / b.width, 1 - (e.clientY - b.y) / b.height, (now - when.current) / 1000);
    when.current = now;
  };
  return (
    <section aria-labelledby="storm">
      <div className="storm">
        <canvas ref={canvas} role="img" aria-label="Jupiter’s clouds around the Great Red Spot. They swirl where you move over them" onPointerMove={move} onPointerLeave={() => sky.current?.lift()} onPointerCancel={() => sky.current?.lift()} />
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 z-1 flex items-end justify-between gap-6 pb-6 sm:pb-9">
          <h3 id="storm" className="imbue text-[clamp(4.2rem,13vw,12.5rem)] leading-[0.8]">Make a storm</h3>
          <p className="flex-none text-right text-sm font-medium sm:text-[17px]">
            <output ref={out} className="imbue block text-[clamp(2.8rem,7vw,6.6rem)] leading-[0.85]">0</output>
            km/h where you stir
          </p>
        </div>
      </div>
      <div className="wrap mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-mute">
        <p>
          <span className="text-paper">Something they can play with.</span> Move across Jupiter to stir its clouds.
        </p>
        <button onClick={() => ((touched.current = true), sky.current?.settle())} className="h-11 text-paper/80 transition-colors hover:text-paper">
          Calm the clouds
        </button>
      </div>
    </section>
  );
}
