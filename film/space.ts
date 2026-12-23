import * as THREE from "three";

/** Saturn, for the last shot. Its clouds and rings are Cassini photographs (space/maps.py), its shape and the places of the
    rings are the real ones, and one distant sun does all the lighting: the planet shades the rings, the rings shade the planet. */
const INNER = 1.22, OUTER = 2.34; // the ring picture's edges, in planet radii
const FLAT = 0.902; // Saturn turns so fast that it is a tenth shorter than it is wide
const sun = new THREE.Vector3(-0.86, 0.36, 0.3).normalize();

const vertex = /* glsl */ `
  varying vec3 vP; varying vec2 vUv; uniform vec3 mid; uniform float size;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = (w.xyz - mid) / size; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
const shared_ = /* glsl */ `
  varying vec3 vP; varying vec2 vUv; uniform sampler2D ring; uniform vec3 sun; uniform vec3 axis;
  float at(float r) { return (r - ${INNER}) / ${(OUTER - INNER).toFixed(2)}; }
  /* The brightest parts roll off, as they do in a camera. */
  vec3 film(vec3 c) { return c * (1.0 + c * 0.16) / (1.0 + c * 0.42); }`;

export function planet(clouds: THREE.Texture, ring: THREE.Texture) {
  clouds.wrapS = THREE.RepeatWrapping;
  ring.colorSpace = THREE.SRGBColorSpace;
  const shared = { mid: { value: new THREE.Vector3() }, size: { value: 1 }, sun: { value: sun }, axis: { value: new THREE.Vector3(0, 1, 0) }, ring: { value: ring } };
  const globe = new THREE.SphereGeometry(1, 384, 192).scale(1, FLAT, 1);
  const ball = new THREE.Mesh(
    globe,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, clouds: { value: clouds }, spin: { value: 0 } },
      vertexShader: vertex,
      fragmentShader: /* glsl */ `
        ${shared_}
        uniform sampler2D clouds; uniform float spin;
        void main() {
          float up = dot(vP, axis);
          vec3 n = normalize(vP - axis * up + axis * up / ${(FLAT * FLAT).toFixed(4)});
          vec3 c = texture2D(clouds, vec2(vUv.x + spin, vUv.y)).rgb;
          c = pow(c, vec3(1.0, 1.1, 1.28)) * pow(dot(c, vec3(0.3, 0.6, 0.1)) / 0.62, 0.9);
          float in_ = dot(n, sun), out_ = max(n.z, 0.0);
          /* Deep haze: light falls away towards the edge of the disc, and goes warm just before night. */
          float lit = pow(max(in_, 0.0), 0.92) * pow(max(out_, 0.02), 0.16) * smoothstep(-0.02, 0.10, in_);
          vec3 low = mix(vec3(1.0, 0.80, 0.62), vec3(1.0), smoothstep(0.0, 0.34, in_));
          /* The rings' shadow: the sun is a disc, so its edges are a little soft. */
          float k = -up / dot(sun, axis), shade = 0.0;
          if (k > 0.0) for (int i = -3; i <= 3; i++) {
            float r = length(vP + sun * k) + float(i) * 0.0035;
            shade += (r > ${INNER} && r < ${OUTER} ? texture2D(ring, vec2(at(r), 0.5)).a : 0.0) / 7.0;
          }
          /* Night is not quite black: the lit rings light it. */
          vec3 o = c * low * lit * (1.0 - shade * 0.93) * 1.22 + c * vec3(0.0075, 0.0066, 0.0056) * (0.4 + abs(dot(n, axis)));
          gl_FragColor = vec4(film(o), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  const flat = new THREE.RingGeometry(INNER, OUTER, 720, 1);
  flat.rotateX(-Math.PI / 2);
  const disc = new THREE.Mesh(
    flat,
    new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: vertex,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      fragmentShader: /* glsl */ `
        ${shared_}
        void main() {
          /* Averaged over what one pixel covers, or the thinnest rings would flicker when the planet is small. */
          float far = length(vP), wide = fwidth(far); vec4 r = vec4(0.0);
          for (int i = 0; i < 16; i++) { vec4 q = texture2D(ring, vec2(at(far + wide * (float(i) - 7.5) / 12.0), 0.5), -16.0); r += vec4(q.rgb * q.a, q.a) / 16.0; }
          vec3 ice = r.rgb / max(r.a, 0.001); ice = mix(vec3(dot(ice, vec3(0.3, 0.6, 0.1))), ice, 0.62);
          /* The planet's shadow lies across the rings. Stretch space so that the planet is a ball, and it is a cylinder. */
          vec3 p = vP - axis * dot(vP, axis), s = normalize(sun - axis * dot(sun, axis) + axis * dot(sun, axis) / ${FLAT});
          float along = dot(p, s), off = length(p - s * along);
          float day = along < 0.0 ? smoothstep(0.988, 1.012, off) : 1.0;
          /* Seen at a slant, there is more ice in the way. */
          float slant = max(abs(axis.z), 0.06), a = 1.0 - pow(1.0 - min(r.a, 0.995), 0.45 / slant);
          gl_FragColor = vec4(film(ice * mix(0.004, 0.74, day)), a);
          #include <colorspace_fragment>
        }`,
    }),
  );
  const group = new THREE.Group();
  group.add(ball, disc);
  return {
    group,
    /** x and y in pixels from the middle of the frame, r the planet's radius in pixels, tip towards us and roll in radians, spin in turns. */
    place(x: number, y: number, r: number, tip: number, roll: number, spin: number) {
      group.position.set(x, y, 0);
      group.scale.setScalar(r);
      group.rotation.set(tip, 0, roll, "ZXY");
      shared.mid.value.copy(group.position);
      shared.size.value = r;
      shared.axis.value.set(0, 1, 0).applyEuler(group.rotation);
      ball.material.uniforms.spin.value = spin;
    },
  };
}
