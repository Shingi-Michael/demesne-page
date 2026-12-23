/** Jupiter's clouds, which move as you stir them. From scripts/other-weather/foundry/storm.html, the page Foundry opens in the film.
    The picture is never repainted, only moved: a texture holds how far each point has been carried, and every step carries it on. */
const MAX = 28;
type Eddy = { x: number; y: number; z: number; r: number };

export function storm(c: HTMLCanvasElement, img: HTMLImageElement, tell: (kmh: number) => void) {
  const g = c.getContext("webgl2", { antialias: false });
  if (!g || !g.getExtension("EXT_color_buffer_float") || !g.getExtension("OES_texture_float_linear")) return null;
  const H = innerWidth < 760 ? 384 : 576, W = Math.round((H * 16) / 9);
  const program = (frag: string) => {
    const p = g.createProgram()!;
    for (const [type, src] of [
      [g.VERTEX_SHADER, "#version 300 es\nout vec2 p;void main(){p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;gl_Position=vec4(p*2.-1.,0,1);}"],
      [g.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;in vec2 p;out vec4 o;" + frag],
    ] as const) {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      g.attachShader(p, s);
    }
    g.linkProgram(p);
    return p;
  };
  const carry = program(`uniform sampler2D far;uniform vec4 eddy[${MAX}];uniform float dt,keep;const vec2 A=vec2(1.7778,1);
vec2 wind(vec2 p){vec2 v=vec2(.012*sin(p.y*19.),0);for(int i=0;i<${MAX};i++){vec4 e=eddy[i];vec2 d=(p-e.xy)*A;v+=e.z*vec2(-d.y,d.x)*exp(-dot(d,d)/(e.w*e.w));}return v;}
void main(){vec2 a=p-wind(p)*dt*.5/A,b=p-wind(a)*dt/A;o=vec4((texture(far,b).xy+b-p)*keep,0,1);}`);
  /* The view is the middle of a 16:9 picture, whatever shape the canvas is. */
  const show = program(`uniform sampler2D far;uniform sampler2D sky;uniform vec2 view;void main(){vec2 q=(p-.5)*view+.5,u=q+texture(far,q).xy;u=1.-abs(1.-mod(u,2.));o=vec4(texture(sky,vec2(u.x,1.-u.y)).rgb,1);}`);
  const field = () => {
    const t = g.createTexture()!, f = g.createFramebuffer()!;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, W, H, 0, g.RGBA, g.FLOAT, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    return { t, f };
  };
  let from = field(), to = field(), eddies: Eddy[] = [], turn = 1, fast = 0, calm = 0, view = [1, 1];
  const sky = g.createTexture()!;
  g.bindTexture(g.TEXTURE_2D, sky);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
  g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  const use = (n: number, t: WebGLTexture) => (g.activeTexture(g.TEXTURE0 + n), g.bindTexture(g.TEXTURE_2D, t));
  const at = (p: WebGLProgram, n: string) => g.getUniformLocation(p, n);

  function step(dt: number) {
    eddies = eddies.filter((e) => (e.z *= Math.exp(-dt / 1.5)) && Math.abs(e.z) > 0.05).slice(-MAX);
    calm = Math.max(0, calm - dt);
    g!.useProgram(carry);
    g!.bindFramebuffer(g!.FRAMEBUFFER, to.f);
    g!.viewport(0, 0, W, H);
    use(0, from.t);
    g!.uniform1f(at(carry, "dt"), dt);
    g!.uniform1f(at(carry, "keep"), calm ? Math.exp(-dt * 3.2) : 1);
    g!.uniform4fv(at(carry, "eddy"), Float32Array.from({ length: MAX * 4 }, (_, i) => {
      const e = eddies[i >> 2];
      return e ? [e.x, e.y, e.z, e.r][i & 3] : i % 4 === 3 ? 1 : 0;
    }));
    g!.drawArrays(g!.TRIANGLES, 0, 3);
    [from, to] = [to, from];
    fast *= Math.exp(-dt / 0.9);
  }
  function draw() {
    g!.useProgram(show);
    g!.bindFramebuffer(g!.FRAMEBUFFER, null);
    g!.viewport(0, 0, c.width, c.height);
    use(0, from.t);
    use(1, sky);
    g!.uniform1i(at(show, "sky"), 1);
    g!.uniform2f(at(show, "view"), view[0], view[1]);
    g!.drawArrays(g!.TRIANGLES, 0, 3);
    g!.activeTexture(g!.TEXTURE0);
    tell(Math.round(fast / 10) * 10);
  }
  let last: { x: number; y: number } | null = null, gone = 0;
  /** A stroke leaves eddies behind it, turning one way and then the other, as wind does past a mountain. x and y run from 0 to 1 across the canvas, y up. */
  function stir(cx: number, cy: number, dt: number) {
    /* A narrow screen shows less of the sky, so its eddies are smaller too. */
    const f = Math.max(0.5, view[0]), x = (cx - 0.5) * view[0] + 0.5, y = (cy - 0.5) * view[1] + 0.5;
    if (last) {
      const dx = (x - last.x) * 1.7778, dy = y - last.y, far = Math.hypot(dx, dy);
      gone += far;
      fast = Math.max(fast, Math.min(2000, (far / Math.max(dt, 0.004)) * 1500));
      if (gone > 0.11 * f && far) {
        gone = 0;
        turn = -turn;
        const side = 0.07 * f * turn;
        eddies.push({ x: x - ((dy / far) * side) / 1.7778, y: y + (dx / far) * side, z: turn * 9.5, r: 0.11 * f });
      }
    }
    last = { x, y };
  }
  const size = () => {
    const sharp = Math.min(2, devicePixelRatio), a = c.clientWidth / c.clientHeight / (16 / 9);
    c.width = c.clientWidth * sharp;
    c.height = c.clientHeight * sharp;
    view = a > 1 ? [1, 1 / a] : [a, 1];
  };
  size();
  draw();
  return { step, draw, stir, size, lift: () => (last = null), settle: () => ((eddies = []), (calm = 2.2)), end: () => g.getExtension("WEBGL_lose_context")?.loseContext() };
}
