import * as THREE from "three";

/** The ringed planet of the last shot: cloud tops that turn, a ring with real gaps, and each throwing its shadow on the other. */
const INNER = 1.28, OUTER = 2.32; // in planet radii
/** The planet's radius. */
export const SIZE = 300;
const sun = new THREE.Vector3(-0.72, 0.42, 0.55).normalize();

const world = /* glsl */ `
  varying vec3 vN; varying vec3 vP; varying vec2 vUv; uniform vec3 mid; uniform float size;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vP = (w.xyz - mid) / size; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function planet(clouds: THREE.Texture, ring: THREE.Texture) {
  clouds.wrapS = THREE.RepeatWrapping;
  ring.colorSpace = THREE.SRGBColorSpace;
  const shared = { mid: { value: new THREE.Vector3() }, size: { value: 1 }, sun: { value: sun }, axis: { value: new THREE.Vector3(0, 1, 0) }, ring: { value: ring }, eye: { value: new THREE.Vector3() }, light: { value: 1 } };
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1, 256, 128),
    new THREE.ShaderMaterial({
      uniforms: { ...shared, clouds: { value: clouds }, spin: { value: 0 } },
      vertexShader: world,
      fragmentShader: /* glsl */ `
        varying vec3 vN; varying vec3 vP; varying vec2 vUv; uniform sampler2D clouds; uniform sampler2D ring; uniform vec3 sun; uniform vec3 axis; uniform vec3 eye; uniform float light; uniform float spin;
        void main() {
          vec3 n = normalize(vN), c = texture2D(clouds, vec2(vUv.x + spin, vUv.y)).rgb;
          c = pow(c, vec3(1.25));
          float d = dot(n, sun), lit = smoothstep(-0.06, 0.9, d) * 1.55, rim = pow(1.0 - max(dot(n, normalize(eye - vP)), 0.0), 3.5);
          float k = -dot(vP, axis) / dot(sun, axis), u = (length(vP + sun * k) - ${INNER}) / ${(OUTER - INNER).toFixed(2)};
          float shade = k > 0.0 && u > 0.0 && u < 1.0 ? texture2D(ring, vec2(u, 0.5)).a * 0.72 : 0.0;
          vec3 o = c * lit * (1.0 - shade) + c * vec3(0.010, 0.016, 0.034) + vec3(0.20, 0.42, 1.0) * rim * smoothstep(-0.25, 0.5, d) * 0.55;
          gl_FragColor = vec4(o * light, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  const flat = new THREE.RingGeometry(INNER, OUTER, 512, 1);
  flat.rotateX(-Math.PI / 2);
  const disc = new THREE.Mesh(
    flat,
    new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: world,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      fragmentShader: /* glsl */ `
        varying vec3 vP; uniform sampler2D ring; uniform vec3 sun;
        void main() {
          float u = (length(vP) - ${INNER}) / ${(OUTER - INNER).toFixed(2)};
          vec4 r = texture2D(ring, vec2(u, 0.5));
          float along = dot(vP, sun), off = length(vP - sun * along);
          float day = along < 0.0 ? smoothstep(0.985, 1.015, off) : 1.0;
          gl_FragColor = vec4(r.rgb * vec3(0.86, 0.90, 0.98) * mix(0.025, 0.95, day), pow(r.a, 0.7) * 0.94);
          #include <colorspace_fragment>
        }`,
    }),
  );
  const group = new THREE.Group();
  group.add(ball, disc);
  return {
    group,
    /** x and y in pixels from the middle of the frame, away the distance from the camera, tip towards us and roll in radians, spin in turns.
        The planet never changes size: it looks smaller because it is further away. */
    place(camera: THREE.PerspectiveCamera, x: number, y: number, away: number, tip: number, roll: number, spin: number) {
      const near = away / camera.position.z;
      group.position.set(x * near, y * near, camera.position.z - away);
      group.scale.setScalar(SIZE);
      group.rotation.set(tip, 0, roll, "ZXY");
      shared.mid.value.copy(group.position);
      /* Up close the bright clouds fill the lens, so the exposure comes down. */
      shared.light.value = 0.62 + 0.38 * THREE.MathUtils.smoothstep(away, 450, 2400);
      shared.size.value = SIZE;
      shared.eye.value.copy(camera.position).sub(group.position).divideScalar(SIZE);
      shared.axis.value.set(0, 1, 0).applyEuler(group.rotation);
      ball.material.uniforms.spin.value = spin;
    },
  };
}
