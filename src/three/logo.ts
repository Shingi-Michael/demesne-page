import * as THREE from "three";
import type { Entry } from "./stage";
import type { Kit, Scene3D } from "./engine";
import { damp, roundedRect, Shadow } from "./parts";

/** The d. mark from Logo.tsx, as an object: same numbers, given depth. */
export async function logo(_kit: Kit, _entry: Entry): Promise<Scene3D & { pose: (x: number, y: number, s: number, rx: number, ry: number) => void }> {
  const group = new THREE.Group(), mark = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, emissive: "#ffffff", emissiveIntensity: 0.1 });
  const amber = new THREE.MeshPhysicalMaterial({ color: "#ffb400", roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 });
  const cut = { depth: 6, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.9, bevelSegments: 14, curveSegments: 96 };
  const bowl = new THREE.Shape().absarc(0, 0, 17.6, 0, Math.PI * 2, false);
  bowl.holes.push(new THREE.Path().absarc(0, 0, 12.4, 0, Math.PI * 2, true));
  const ring = new THREE.Mesh(new THREE.ExtrudeGeometry(bowl, cut), white);
  ring.position.set(43 - 58, 51 - 59, -3);
  const stem = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(5.2, 55.2, 2.59), { ...cut, depth: 6.6, curveSegments: 32 }), white);
  stem.position.set(0, 51 - 49, -3.3);
  const world = new THREE.Group();
  world.position.set(80 - 58, 51 - 66.5, 0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(7.4, 64, 48), amber);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(13.6, 1.25, 24, 120), amber);
  orbit.scale.z = 0.7;
  orbit.rotation.x = Math.PI / 2;
  const tilt = new THREE.Group();
  tilt.rotation.set(0.32, 0, 0.35);
  tilt.add(orbit);
  world.add(ball, tilt);
  mark.add(ring, stem, world);
  const shade = [new Shadow(39, 39, 19), new Shadow(9, 59, 4), new Shadow(26, 15, 7)];
  const spots = [[43 - 58, -8], [0, 2], [22, -15.5]];
  group.add(...shade, mark);
  let ry = -0.9, rx = 0.2;

  const pose = (x: number, y: number, s: number, rx: number, ry: number) => {
    mark.position.set(x - 4 * s, y, 60);
    mark.scale.setScalar(s);
    mark.rotation.set(rx, ry, 0);
    shade.forEach((m, i) => {
      m.position.set(x - 4 * s + spots[i][0] * s * Math.cos(ry) + 7 * s, y + spots[i][1] * s - 11 * s, -120);
      m.scale.set(s * Math.abs(Math.cos(ry)), s, s);
      m.set(6, 0.26);
      m.renderOrder = -2;
    });
  };

  return {
    group,
    pose,
    update(f, at) {
      const s = Math.min(at.h / 66, at.w / 78);
      const through = Math.max(-1, Math.min(1, at.y / f.H));
      ry = damp(ry, -0.42 + f.px * 0.35 + Math.sin(f.t * 0.4) * 0.07 - through * 0.5, 3, f.dt);
      rx = damp(rx, 0.16 + f.py * 0.2 + through * 0.2, 3, f.dt);
      tilt.rotation.z = 0.35 + Math.sin(f.t * 0.5) * 0.05;
      pose(at.x, at.y, s, rx, ry);
    },
  };
}
