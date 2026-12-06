import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib";

type Star = { x: number; y: number; z: number; r: number; tw: number };

/** A fixed canvas of stars that drift with scroll (parallax by depth) and lean toward the cursor. */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = prefersReducedMotion();
    let w = 0, h = 0, dpr = 1, raf = 0;
    let stars: Star[] = [];
    let mx = 0, my = 0, tx = 0, ty = 0;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 5200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 3,
        z: Math.random() ** 2,
        r: Math.random() * 1.1 + 0.25,
        tw: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (t: number) => {
      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;
      ctx.clearRect(0, 0, w, h);
      const sy = scrollY;
      for (const s of stars) {
        const depth = 0.15 + s.z * 0.85;
        let y = (s.y - sy * depth * 0.35) % (h * 3);
        if (y < 0) y += h * 3;
        if (y > h + 4) continue;
        const x = s.x + tx * depth * 14;
        const yy = y + ty * depth * 10;
        const a = (0.25 + s.z * 0.75) * (reduce ? 1 : 0.75 + 0.25 * Math.sin(t / 900 + s.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.z > 0.85 ? "#cfdcff" : "#e6edf3";
        ctx.beginPath();
        ctx.arc(x, yy, s.r * (0.6 + s.z * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    };
    const onScroll = () => reduce && draw(0);

    resize();
    raf = requestAnimationFrame(draw);
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
