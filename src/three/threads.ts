import * as THREE from "three";
import type { Entry } from "./stage";
import type { Kit, Scene3D } from "./engine";
import { cast, damp, Mover, Shadow, Slab, type Pose } from "./parts";

/** The chat, then its three threads, back to front. */
const windows = [
  { img: "threads", aspect: 1.6, edge: "#e6e9f4" },
  { img: "thread-work", aspect: 1.45, edge: "#4d7bff" },
  { img: "thread-asks", aspect: 1.45, edge: "#ffb000" },
  { img: "thread-ready", aspect: 1.45, edge: "#25c46b" },
];

export async function threads(kit: Kit, { state }: Entry): Promise<Scene3D> {
  const maps = await Promise.all(windows.map((w) => kit.picture(w.img)));
  const group = new THREE.Group();
  const all = windows.map((w, i) => {
    const slab = new Slab({ aspect: w.aspect, map: maps[i], edge: w.edge, depth: i ? 20 : 14, metal: i ? 0.25 : 0.7 });
    group.add(slab, slab.shadow);
    return { slab, mover: new Mover(slab) };
  });
  /* Each window also throws a shadow on every window that can stand behind it. */
  const between = all.flatMap(({ slab }) => all.filter((o) => o.slab !== slab).map((o) => ({ slab, shadow: new Shadow(slab.w, slab.h, 11, o.slab) })));
  between.forEach((b) => group.add(b.shadow));
  let shown = 0;

  return {
    group,
    update(f, at) {
      shown = damp(shown, 1, 1.8, f.dt);
      const pick = state.on === null || state.on === undefined ? -1 : (state.on as number) + 1;
      const S = at.w, rest = f.phone ? 0.72 : 0.62;
      /* They pull apart as the section comes up the screen. */
      const spread = Math.min(1, Math.max(0, 1.25 - Math.abs(at.y) / f.H)) * shown;
      all.forEach(({ slab, mover }, i) => {
        let goal: Pose;
        if (pick === i) goal = { x: at.x + S * 0.02, y: at.y, z: S * 0.14, rx: f.py * 0.03, ry: f.px * 0.05, rz: 0, w: S * (f.phone ? 0.98 : 0.86) };
        else {
          /* One behind the other, turned the same way, like cards standing in a rack. */
          const n = i - 1.5, back = pick >= 0;
          goal = {
            x: at.x - S * 0.012 + n * S * 0.17 * spread + (back ? S * 0.05 + n * S * 0.045 : 0), y: at.y - n * S * 0.052 * spread + (back ? S * 0.035 : 0),
            z: n * S * 0.17 * spread - (back ? S * 0.42 : 0),
            rx: 0.12 + f.py * 0.04, ry: 0.56 + f.px * 0.07, rz: -0.03, w: S * rest,
          };
        }
        mover.to(goal, 5.2 - Math.abs(i - 1.5) * 0.5, f.dt);
        slab.sheen.material.opacity = damp(slab.sheen.material.opacity, pick === i ? 0.05 : 0.13, 5, f.dt);
        cast(slab, S * 0.4, pick === i ? 0.42 : 0.34);
      });
      between.forEach((b) => cast(b.slab, 0, 0.5, b.shadow));
    },
  };
}
