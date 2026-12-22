import * as THREE from "three";
import type { Entry } from "./stage";
import type { Kit, Scene3D } from "./engine";
import { cast, damp, Mover, Shadow, Slab } from "./parts";

/** The three posters come off the Foundry window as printed sheets. The pick stands in front. */
export async function foundry(kit: Kit, { state }: Entry): Promise<Scene3D> {
  const [maps, prints] = await Promise.all([Promise.all([1, 2, 3].map((n) => kit.picture(`foundry-${n}`))), Promise.all([1, 2, 3].map((n) => kit.picture(`poster-${n}`)))]);
  const group = new THREE.Group();
  const win = new Slab({ aspect: 1.6, map: maps[0], edge: "#e9ecf6", depth: 18, metal: 0.4 });
  const mover = new Mover(win);
  group.add(win, win.shadow);
  const sheets = prints.map((map) => {
    const slab = new Slab({ aspect: 1440 / 1560, map, edge: "#ffffff", depth: 10, radius: 12, metal: 0, gloss: 0.8 });
    group.add(slab, slab.shadow);
    return { slab, mover: new Mover(slab), on: [] as Shadow[] };
  });
  for (const s of sheets) {
    s.on = [win, ...sheets.filter((o) => o !== s).map((o) => o.slab)].map((onto) => new Shadow(s.slab.w, s.slab.h, 12, onto));
    group.add(...s.on);
  }
  let shown = 0;

  return {
    group,
    update(f, at) {
      const pick = (state.pick as number) ?? 0;
      if (Math.abs(at.y) < f.H * 0.6) shown = damp(shown, 1, 2.4, f.dt);
      win.face.material.map = maps[pick];
      const S = at.w, k = shown, rx = 0.1 + f.py * 0.05, ry = -0.4 + f.px * 0.07;
      mover.to({ x: at.x + S * 0.04, y: at.y + S * 0.03, z: -S * 0.2, rx, ry, rz: 0.03, w: S }, 5, f.dt);
      win.sheen.material.opacity = 0.25;
      cast(win, S * 0.36, 0.4);
      /* The other two wait behind it, one each side. */
      sheets.forEach(({ slab, mover, on }, i) => {
        const side = ((i - pick + 4) % 3) - 1;
        mover.to(
          side === 0
            ? { x: at.x - S * 0.1 * k, y: at.y - S * 0.045 * k, z: S * 0.2 * k, rx: rx * 0.7, ry: ry * 0.5, rz: -0.035 * k, w: S * 0.47 }
            : { x: at.x - S * 0.045 * k + side * S * 0.27 * k, y: at.y + S * (side < 0 ? -0.005 : 0.03) * k, z: S * (side < 0 ? 0.03 : 0.0) * k, rx, ry: ry * 0.8 - side * 0.1, rz: -side * 0.11 * k, w: S * 0.37 },
          side === 0 ? 5.5 : 4.2, f.dt,
        );
        slab.sheen.material.opacity = 0.35;
        cast(slab, S * 0.36, side === 0 ? 0.36 : 0.24);
        on.forEach((s) => cast(slab, 0, 0.55, s));
      });
    },
  };
}
