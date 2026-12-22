import * as THREE from "three";
import type { Entry } from "./stage";
import type { Kit, Scene3D } from "./engine";
import { cast, damp, Mover, Shadow, Slab } from "./parts";

const ASPECT = 1.6;

/** A fan of swatches held at one corner. The theme you pick comes to the front of it. */
export async function themes(kit: Kit, { state }: Entry): Promise<Scene3D> {
  const list = state.list as { id: string; field: string }[];
  const maps = await Promise.all(list.map((t) => kit.picture(`theme-${t.id}`)));
  const group = new THREE.Group(), fan = new THREE.Group();
  group.add(fan);
  const cards = list.map((t, i) => {
    const slab = new Slab({ aspect: ASPECT, map: maps[i], edge: t.field, depth: 13, metal: 0.2, gloss: 0.8 });
    group.add(slab.shadow);
    fan.add(slab);
    return { slab, turn: 0, z: -i * 34, out: 0 };
  });
  const between = cards.flatMap(({ slab }, i) => cards.filter((o) => o.slab !== slab).map((o) => ({ slab, i, j: cards.indexOf(o), shadow: new Shadow(slab.w, slab.h, 11, o.slab) })));
  between.forEach((b) => group.add(b.shadow));
  const mover = new Mover(fan);
  let spread = 0, was = 0;

  return {
    group,
    update(f, at) {
      const pick = (state.pick as number) ?? 0, n = cards.length;
      const near = Math.min(1, Math.max(0, 1.3 - Math.abs(at.y) / (f.H * 0.62)));
      spread = damp(spread, near, 3, f.dt);
      mover.to({ x: at.x + at.w * (f.phone ? 0.07 : 0.05), y: at.y + at.w * 0.015, z: 0, rx: 0.09 + f.py * 0.035, ry: 0.24 + f.px * 0.06, rz: 0.012, w: at.w * (f.phone ? 0.96 : 0.8) }, 9, f.dt);
      if (was !== pick) {
        cards[pick].out = 1;
        was = pick;
      }
      /* How far back in the fan a card is. */
      const order = (i: number) => (i - pick + n) % n;
      cards.forEach((c, i) => {
        const back = order(i);
        c.turn = damp(c.turn, -back * 0.062 * spread, 5.5, f.dt);
        c.z = damp(c.z, -back * 34, 6, f.dt);
        c.out = damp(c.out, 0, 3.4, f.dt);
        /* Turn about the top left corner; a card on its way to the front swings wide first. */
        const hx = -c.slab.w / 2 + 20, hy = c.slab.h / 2 - 20, cos = Math.cos(c.turn), sin = Math.sin(c.turn);
        const swing = Math.sin(c.out * Math.PI);
        c.slab.position.set(hx - (hx * cos - hy * sin) + swing * 150, hy - (hx * sin + hy * cos) - swing * 40, c.z + swing * 120);
        c.slab.rotation.z = c.turn - swing * 0.06;
        c.slab.sheen.material.opacity = 0.25;
        c.slab.sheen.visible = back < 2 || swing > 0.02;
        cast(c.slab, at.w * 0.26, back === 0 ? 0.36 : 0.12);
      });
      /* Only the card just behind can be seen to catch a shadow. */
      for (const b of between) {
        if (order(b.j) === order(b.i) + 1 || b.i === pick) cast(b.slab, 0, 0.55, b.shadow);
        else b.shadow.visible = false;
      }
    },
  };
}
