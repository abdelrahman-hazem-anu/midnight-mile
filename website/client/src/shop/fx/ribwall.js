// The front window: a live 3D shoe behind a wall of ribbed glass.
// The shoe is drawn to a hidden picture first; then each rib bends its own strip of that picture like a real glass rod.
import { CanvasTexture, Color, DataTexture, FloatType, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, MeshBasicMaterial, NearestFilter, NoToneMapping, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, SRGBColorSpace, Vector2, WebGLRenderer, WebGLRenderTarget } from 'three';
import { clamp, ease, smooth } from '../../core/motion.js';
import { lamps, loadScan, room } from './scan.js';

const MAX = 64;
const WALL = /* glsl */`
  varying vec2 v; uniform vec2 at; uniform float ratio, glow;
  void main() {
    vec2 p = (v - at) * vec2(ratio, 1.);
    vec3 c = mix(vec3(.0095, .017, .058), vec3(.0045, .0055, .015), smoothstep(-.1, 1.05, length((v - vec2(.62, .60)) * vec2(1.1, 1.))));
    c += vec3(.95, .012, .30) * .10 * glow * exp(-dot(p, p) * 15.);           // the lamp behind the shoe
    c += vec3(.05, .09, .30) * .30 * exp(-dot(p, p) * 2.6);
    gl_FragColor = vec4(c, 1.);
  }`;
const GLASS = /* glsl */`
  precision highp float;
  varying vec2 v; uniform sampler2D now, next, ribs; uniform float count, time, blur, sweep; uniform vec2 size;
  vec3 look(sampler2D t, float i, float c, float y, float lens, float lod) {
    // Red and blue bend a little differently, as they do in thick glass.
    float k = c * lens + c * abs(c) * (lens - 1.) * .9;
    vec3 o; float s = (lens - 1.) * .035;
    o.r = textureLod(t, vec2((i + .5 + k * (1. - s)) / count, y), lod).r;
    o.g = textureLod(t, vec2((i + .5 + k) / count, y), lod).g;
    o.b = textureLod(t, vec2((i + .5 + k * (1. + s)) / count, y), lod).b;
    return o;
  }
  float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main() {
    float x = v.x * count, i = floor(x), f = x - i;
    vec4 rib = texelFetch(ribs, ivec2(int(i), 0), 0);
    float open = rib.r, a = rib.g * 1.5707963, ca = cos(a), sa = sin(a), edge = ca / (ca + sa);
    bool second = f > edge && rib.g > .0005;                                     // the prism's next face
    float u = second ? (f - edge) / max(1. - edge, .001) : f / max(edge, .001), c = u - .5;
    float closed = 1. - open, lens = 1. + 2.6 * closed, lod = blur * closed;
    vec3 col = second ? look(next, i, c, v.y, lens, lod) : look(now, i, c, v.y, lens, lod);
    float face = second ? sa : ca; col *= mix(1., .30 + .70 * face, step(.0005, rib.g));
    // Light on the round of each rib: bright just inside the left edge, dark in the groove.
    float round_ = sqrt(max(0., 1. - 4. * c * c));
    col *= mix(1., .50 + .62 * round_, closed * .85);
    float shine = smoothstep(.02, .10, u) * (1. - smoothstep(.10, .30, u));
    float pass = exp(-pow((i / count - sweep) * 7., 2.));                       // a car going by
    col += vec3(.040, .058, .14) * shine * (.26 + 2.0 * pass) * (.35 + .65 * closed) * (.55 + .45 * v.y);
    float px = size.x / count, seam = smoothstep(1.4, 0., min(f, 1. - f) * px); col *= 1. - seam * mix(.16, .55, closed);
    col *= 1. - .35 * smoothstep(.55, 0., v.y) * smoothstep(1., .2, v.x);
    col = min(col, vec3(1.)) ; col = col / (1. + max(vec3(0.), col - .75) * .55);
    col = mix(12.92 * col, 1.055 * pow(max(col, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, col));
    gl_FragColor = vec4(col + (noise(gl_FragCoord.xy) - .5) / 255., 1.);
  }`;

const flat = (shader, uniforms) => new ShaderMaterial({ vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: shader, uniforms, depthTest: false, depthWrite: false });

export class RibWall {
  constructor(canvas) {
    this.canvas = canvas; this.pointer = null; this.turning = null; this.t = 0;
    const r = this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.toneMapping = NoToneMapping; r.outputColorSpace = LinearSRGBColorSpace; r.setClearColor(0x070a16, 1);
    this.cam = new PerspectiveCamera(26, 1, .1, 20); this.eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.env = room(r);
    this.a = this.set(); this.b = this.set();
    this.data = new Float32Array(MAX * 4); this.ribs = new DataTexture(this.data, MAX, 1, RGBAFormat, FloatType); this.ribs.minFilter = this.ribs.magFilter = NearestFilter; this.ribs.needsUpdate = true;
    this.glass = flat(GLASS, { now: { value: null }, next: { value: null }, ribs: { value: this.ribs }, count: { value: 36 }, time: { value: 0 }, blur: { value: 2.1 }, sweep: { value: -1 }, size: { value: new Vector2(1, 1) } });
    this.out = new Scene(); this.out.add(new Mesh(new PlaneGeometry(2, 2), this.glass)); this.out.children[0].frustumCulled = false;
  }
  /** One stage: wall, big word, lamps and room for a shoe. There are two, so one shoe can turn into the next. */
  set() {
    const scene = new Scene(); scene.environment = this.env;
    const wall = new Mesh(new PlaneGeometry(2, 2), flat(WALL, { at: { value: new Vector2(.62, .52) }, ratio: { value: 1.6 }, glow: { value: 1 } })); wall.frustumCulled = false; wall.renderOrder = -2;
    const word = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false })); word.visible = false;
    const light = lamps(); scene.add(wall, word, light);
    const target = new WebGLRenderTarget(4, 4, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, samples: 2, colorSpace: SRGBColorSpace });
    return { scene, wall, word, light, target, shoe: null, spin: 0 };
  }
  /** The shoe's name in huge letters on the wall behind it. */
  letters(set, text) {
    const c = document.createElement('canvas'), W = 2048, H = 420; c.width = W; c.height = H;
    const g = c.getContext('2d'); g.fontStretch = 'expanded'; g.font = 'italic 800 380px Saira'; g.textBaseline = 'middle'; g.textAlign = 'center';
    const wide = g.measureText(text).width, squeeze = Math.min(1.25, (W - 60) / wide); g.setTransform(squeeze, 0, 0, 1, W / 2, H / 2 + 16); g.fillStyle = '#fff'; g.fillText(text, 0, 0);
    const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; map.wrapT = RepeatWrapping; map.repeat.y = this.tall ? 3 : 1;
    set.word.material.map?.dispose(); set.word.material.map = map; set.word.material.color = new Color('#25346b'); set.word.material.needsUpdate = true; set.word.visible = true;
  }
  resize(w, h, ratio) {
    this.w = w; this.h = h; const dpr = Math.min(ratio, w < 700 ? 1.6 : 1.25) * (this.lower || 1);
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
    for (const s of [this.a, this.b]) s.target.setSize(Math.round(w * dpr * .86), Math.round(h * dpr * .86));
    this.count = clamp(Math.round(w / (w < 700 ? 24 : 38)), 12, MAX); this.glass.uniforms.count.value = this.count; this.glass.uniforms.size.value.set(w * dpr, h * dpr);
    this.state ||= Array.from({ length: MAX }, () => ({ open: 0, turn: 0 }));
    this.cam.aspect = w / h; this.layout();
  }
  layout() {
    if (!this.w) return;
    const tall = this.w / this.h < .9; this.tall = tall;
    this.cam.position.set(0, .1, 5.2); this.cam.lookAt(0, 0, 0); this.cam.updateProjectionMatrix();
    const high = 2 * Math.tan(this.cam.fov * Math.PI / 360) * 5.2, wide = high * this.cam.aspect;
    this.span = tall ? wide * 1.1 : Math.min(wide * .50, high * 1.08);             // how long the shoe is on screen
    this.spot = tall ? [0, high * .175] : [wide * .195, high * .035];
    for (const s of [this.a, this.b]) {
      s.wall.material.uniforms.ratio.value = this.cam.aspect; s.wall.material.uniforms.at.value.set(.5 + this.spot[0] / wide, .5 + this.spot[1] / high);
      const ww = wide * (tall ? 1.06 : 1.02), rows = tall ? 3 : 1, far = 1.3; // the word stands behind the shoe, so it is drawn bigger to look the same size
      s.word.scale.set(ww * far, ww * 420 / 2048 * rows * far, 1); s.word.position.set(0, (tall ? this.spot[1] + high * .02 : high * .235) * far, 5.2 * (1 - far));
      if (s.word.material.map) s.word.material.map.repeat.y = rows;
    }
  }
  /** Shows a shoe. The first one simply appears, later ones arrive rib by rib. */
  async show(url, word, back = false) {
    const ticket = this.ticket = {}; const [shoe] = await Promise.all([loadScan(url), document.fonts.load('italic 800 100px Saira', word).catch(() => {})]);
    if (this.gone || this.ticket !== ticket) return false;
    if (this.turning) this.settle();
    const first = !this.a.shoe, s = first ? this.a : this.b;
    if (s.shoe) s.scene.remove(s.shoe);
    s.shoe = shoe; s.spin = first ? 0 : 1; s.scene.add(shoe); this.letters(s, word);
    if (!first) this.turning = { t: 0, back }; else this.arrive = 0;
    return true;
  }
  settle() { [this.a, this.b] = [this.b, this.a]; this.turning = null; for (const s of this.state) s.turn = 0; if (this.b.shoe) { this.b.scene.remove(this.b.shoe); this.b.shoe = null; } }
  pose(s, t) {
    if (!s.shoe) return;
    const p = this.pointer, near = p ? p.x - .68 : 0, up = p ? p.y - .5 : 0;
    this.lean = ease(this.lean || 0, near, 3, this.dt); this.nod = ease(this.nod || 0, up, 3, this.dt); s.spin = ease(s.spin, 0, 2.6, this.dt);
    const k = this.span * .98; s.shoe.scale.setScalar(k);
    s.shoe.rotation.set(.12 + this.nod * .22, -.66 + Math.sin(t * .32) * .24 + this.lean * .7 + s.spin * 1.5, .16 + Math.sin(t * .5) * .025, 'YXZ');
    s.shoe.position.set(this.spot[0], this.spot[1] - k * .25 + Math.sin(t * .7) * .018, 0);
  }
  /** One frame. dt is in seconds. */
  frame(dt) {
    this.t += dt; this.dt = dt; const t = this.t, n = this.count, st = this.state;
    if (this.arrive !== undefined) { this.arrive = Math.min(1, this.arrive + dt / 1.5); if (this.arrive === 1) this.arrive = undefined; }
    if (this.turning) { this.turning.t += dt / 1.25; if (this.turning.t >= 1) this.settle(); }
    // Where the glass is flat: under the pointer, or drifting slowly over the shoe.
    const home = this.tall ? .52 : .69, mid = this.pointer ? this.pointer.x : home + Math.sin(t * .42) * (this.tall ? .16 : .11);
    this.mid = ease(this.mid ?? home, mid, this.pointer ? 9 : 2.2, dt); const reach = this.pointer ? (this.tall ? .30 : .17) : this.tall ? .36 : .20;
    for (let i = 0; i < n; i++) {
      const at = (i + .5) / n, want = smooth(reach, reach * .55, Math.abs(at - this.mid)) * (this.arrive === undefined ? 1 : smooth(.45, 1, this.arrive));
      st[i].open = ease(st[i].open, want, want > st[i].open ? 11 : 4.5, dt);
      if (this.turning) { const o = this.turning.back ? 1 - at : at; st[i].turn = smooth(0, 1, clamp((this.turning.t - o * .62) / .38)); }
      this.data[i * 4] = st[i].open; this.data[i * 4 + 1] = st[i].turn;
    }
    this.ribs.needsUpdate = true;
    const u = this.glass.uniforms; u.sweep.value = ((t * .11) % 1.5) - .25;
    for (const s of this.turning ? [this.a, this.b] : [this.a]) { this.pose(s, t); this.r.setRenderTarget(s.target); this.r.render(s.scene, this.cam); }
    u.now.value = this.a.target.texture; u.next.value = (this.turning ? this.b : this.a).target.texture;
    this.r.setRenderTarget(null); this.r.render(this.out, this.eye);
    this.pace(dt);
  }
  /** Slow graphics chip? Draw fewer pixels instead of fewer frames. */
  pace(dt) {
    if ((this.seen = (this.seen || 0) + 1) < 30 || this.best || this.lower <= .55) return;
    this.slow = ease(this.slow ?? dt, dt, 2, dt);
    // Fewer pixels did not help? Then something else is keeping the computer busy, so go back to the sharp picture.
    if (this.was && this.seen > 60) { if (this.slow > this.was * .88) { this.best = true; this.lower = Math.min(1, this.lower + .15); this.resize(this.w, this.h, devicePixelRatio); return; } this.was = 0; }
    if (this.slow > 1 / 42) { if ((this.late = (this.late || 0) + dt) > 1.2) { this.was = this.slow; this.lower = Math.max(.55, (this.lower || 1) - .15); this.late = 0; this.seen = 0; this.slow = undefined; this.resize(this.w, this.h, devicePixelRatio); } } else this.late = 0;
  }
  dispose() {
    this.gone = true; this.ticket = null; this.env.dispose(); this.ribs.dispose();
    for (const s of [this.a, this.b]) { s.target.dispose(); s.wall.material.dispose(); s.wall.geometry.dispose(); s.word.material.map?.dispose(); s.word.material.dispose(); s.word.geometry.dispose(); }
    this.glass.dispose(); this.r.dispose(); this.r.forceContextLoss();
  }
}
