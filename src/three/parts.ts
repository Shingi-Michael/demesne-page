import * as THREE from "three";

/** Everything is built 1000 units wide, then scaled to the size its place on the page has. */
export const UNIT = 1000;
export type Crop = [left: number, top: number, right: number, bottom: number];

export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A soft shadow of a rounded rectangle, worked out per pixel, so it stays smooth at any size or blur. */
export class Shadow extends THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  /** `onto`: the slab it falls on. Without one it falls on the page, and is drawn before everything else. */
  constructor(w: number, h: number, r: number, readonly onto?: Slab) {
    super(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        transparent: !!onto,
        depthTest: !!onto,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          size: { value: new THREE.Vector2(w, h) }, r: { value: r }, blur: { value: 20 }, alpha: { value: 0.4 }, tint: { value: new THREE.Color("#0a0c18") },
          ground: { value: new THREE.Vector2(-1e9, 1e9) },
          into: { value: new THREE.Matrix4() }, within: { value: onto ? new THREE.Vector2(onto.w / 2 - 1, onto.h / 2 - 1) : new THREE.Vector2(1e9, 1e9) },
        },
        vertexShader: `uniform vec2 size; uniform float blur; uniform mat4 into; varying vec2 p; varying vec2 q;
          void main() { p = position.xy * (size + blur * 4.0); q = (into * vec4(p, 0.0, 1.0)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0); }`,
        fragmentShader: `uniform vec2 size, within, ground; uniform float r, blur, alpha; uniform vec3 tint; varying vec2 p; varying vec2 q;
          void main() {
            if (gl_FragCoord.y < ground.x || gl_FragCoord.y > ground.y) discard;
            if (abs(q.x) > within.x || abs(q.y) > within.y) discard;
            float rr = min(r + blur * 0.8, min(size.x, size.y) * 0.5);
            vec2 e = abs(p) - size * 0.5 + rr;
            float d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - rr;
            float a = 1.0 - smoothstep(-blur, blur * 1.6, d);
            gl_FragColor = vec4(tint, a * a * alpha);
          }`,
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = onto ? 1 : -2;
  }
  set(blur: number, alpha: number) {
    this.material.uniforms.blur.value = Math.max(0.5, blur);
    this.material.uniforms.alpha.value = alpha;
    this.visible = alpha > 0.003;
  }
}

type SlabOptions = { aspect: number; map: THREE.Texture; edge: string; crop?: Crop; depth?: number; radius?: number; metal?: number; gloss?: number };

/** A solid sheet with a picture of the app on its face, or with one part of that picture. */
export class Slab extends THREE.Group {
  readonly w: number;
  readonly h: number;
  readonly d: number;
  readonly face: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly body: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  readonly sheen: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  readonly shadow: Shadow;

  constructor({ aspect, map, edge, crop = [0, 0, 1, 1], depth = 16, radius = 11, metal = 0.85, gloss = 1 }: SlabOptions) {
    super();
    const [l, t, r, b] = crop;
    const w = (this.w = (r - l) * UNIT), h = (this.h = ((b - t) * UNIT) / aspect);
    this.d = depth;
    const bevel = Math.min(2.2, depth / 4);
    const solid = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, radius), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 12 });
    solid.translate(0, 0, -depth + bevel);
    this.body = new THREE.Mesh(solid, new THREE.MeshPhysicalMaterial({ color: edge, metalness: metal, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }));

    const front = new THREE.ShapeGeometry(roundedRect(w - 1.6, h - 1.6, radius), 14);
    const at = front.attributes.position, uv = front.attributes.uv;
    for (let i = 0; i < at.count; i++) uv.setXY(i, l + (at.getX(i) / w + 0.5) * (r - l), 1 - b + (at.getY(i) / h + 0.5) * (b - t));
    this.face = new THREE.Mesh(front, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    this.face.position.z = 0.3;
    /* Black glass over the picture: it adds the room's reflections and nothing else. It leaves alpha alone, or its rim shows as black specks. */
    this.sheen = new THREE.Mesh(front, new THREE.MeshStandardMaterial({ color: 0, roughness: 0.22, metalness: 0, envMapIntensity: gloss, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false }));
    this.sheen.position.z = 0.6;
    this.sheen.renderOrder = 3;
    this.shadow = new Shadow(w, h, radius);
    this.add(this.body, this.face, this.sheen);
  }
  /** Where a crop's middle sits on the whole picture. */
  static middle([l, t, r, b]: Crop, aspect: number) {
    return new THREE.Vector2(((l + r) / 2 - 0.5) * UNIT, (0.5 - (t + b) / 2) * (UNIT / aspect));
  }
}

const flat = new THREE.Matrix4(), n = new THREE.Vector3(), o = new THREE.Vector3(), c = new THREE.Vector3();
/** Where the light goes: back, down, and a little to the right. */
const LIGHT = new THREE.Vector3(0.32, -0.62, -1);

/** The section being drawn, bottom and top in canvas pixels. Its shadows on the page stop there. */
export const ground = new THREE.Vector2(-1e9, 1e9);

/** Lays a slab's shadow on the page `gap` pixels back, or on another slab if the shadow has one to fall on. */
export function cast(slab: Slab, gap: number, strength: number, shadow = slab.shadow) {
  const { onto } = shadow, L = LIGHT;
  slab.updateWorldMatrix(true, false);
  if (onto) {
    onto.updateWorldMatrix(true, false);
    n.set(0, 0, 1).transformDirection(onto.matrixWorld);
    o.set(0, 0, 1.4).applyMatrix4(onto.matrixWorld);
  } else {
    n.set(0, 0, 1);
    o.set(0, 0, -gap);
    shadow.material.uniforms.ground.value.copy(ground);
  }
  /* Slide every point along the light until it meets the plane. */
  const f = 1 / L.dot(n), k = o.dot(n) * f;
  flat.set(
    1 - L.x * n.x * f, -L.x * n.y * f, -L.x * n.z * f, L.x * k,
    -L.y * n.x * f, 1 - L.y * n.y * f, -L.y * n.z * f, L.y * k,
    -L.z * n.x * f, -L.z * n.y * f, 1 - L.z * n.z * f, L.z * k,
    0, 0, 0, 1,
  );
  shadow.matrixAutoUpdate = false;
  shadow.matrix.multiplyMatrices(flat, slab.matrixWorld);
  shadow.matrixWorldNeedsUpdate = true;
  if (onto) shadow.material.uniforms.into.value.copy(onto.matrixWorld).invert().multiply(shadow.matrix);
  const high = c.setFromMatrixPosition(slab.matrixWorld).sub(o).dot(n);
  shadow.set((4 + Math.max(0, high) * 0.3) / slab.getWorldScale(c).x, (strength * clamp(high / 14)) / (1 + Math.max(0, high) / 420));
}

/** A part of the window that can come off its face. */
export class Panel {
  readonly slab: Slab;
  readonly under: Shadow;
  /** The hollow the part leaves behind. */
  readonly well: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  lift = 0;
  constructor(owner: Slab, crop: Crop, aspect: number, map: THREE.Texture, edge: string, radius = 9, depth = 7) {
    this.slab = new Slab({ aspect, map, edge, crop, depth, radius, gloss: 0.7 });
    const m = Slab.middle(crop, aspect);
    this.slab.position.set(m.x, m.y, 0);
    this.under = new Shadow(this.slab.w, this.slab.h, radius, owner);
    this.under.position.set(m.x, m.y, 0.9);
    this.home = m;
    this.well = new THREE.Mesh(this.slab.face.geometry, new THREE.MeshBasicMaterial({ color: "#aab2ca", transparent: true, depthWrite: false }));
    this.well.position.set(m.x, m.y, 0.8);
    this.well.renderOrder = 0.5;
    owner.add(this.slab, this.well, this.under);
  }
  readonly home: THREE.Vector2;
  apply(lift: number) {
    this.lift = lift;
    this.slab.visible = lift > 0.4;
    this.slab.position.z = lift + this.slab.d * Math.min(1, lift / 12);
    this.under.position.set(this.home.x + lift * 0.2, this.home.y - lift * 0.42, 0.9);
    this.well.visible = lift > 0.4;
    this.well.material.opacity = Math.min(1, lift / 40);
    this.under.material.uniforms.into.value.makeTranslation(this.under.position);
    this.under.set(3 + lift * 0.42, Math.min(0.62, lift / 30));
  }
}

export const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where something is, and where it is heading: page pixels, radians, and width in pixels. */
export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; w: number };
export class Mover {
  now?: Pose;
  constructor(readonly slab: THREE.Object3D) {}
  to(goal: Pose, speed: number, dt: number) {
    this.now ??= { ...goal };
    for (const k of Object.keys(goal) as (keyof Pose)[]) this.now[k] = damp(this.now[k], goal[k], speed, dt);
    this.put(this.now);
  }
  put(p: Pose, shift = 0) {
    this.slab.position.set(p.x, p.y + shift, p.z);
    this.slab.rotation.set(p.rx, p.ry, p.rz);
    this.slab.scale.setScalar(p.w / UNIT);
  }
}
