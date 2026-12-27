import * as T from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const bump = (u, c, w) => ease(1 - Math.abs(u - c) / w);
const root = document.documentElement;

let gl;
try { gl = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, powerPreference: 'high-performance' }); }
catch { root.classList.add('nogl'); }
if (gl) start();

function start() {
gl.toneMapping = T.ACESFilmicToneMapping;
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 80);
scene.background = new T.Color();
scene.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .03).texture;
const key = new T.DirectionalLight('#ffffff', 2.4), rim = new T.DirectionalLight('#9ff5dc', 2.2);
rim.position.set(-5, 2, -5); scene.add(key, key.target, rim);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = .02;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });

const MINT = '#6fe0bf', WHITE = '#f1efe6';
const poly = (color, o) => new T.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: .8, clearcoatRoughness: .2, ...o });
const steel = (color = '#c9d0d2', roughness = .28) => new T.MeshStandardMaterial({ color, metalness: 1, roughness });
const paint = (color, roughness = .45) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: .4 });
const mesh = (g, m, p, parent) => { const o = new T.Mesh(g, m); if (p) o.position.copy(p); parent?.add(o); return o; };
const tube = (pts, r, seg = 80, rad = 8, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), seg, r, rad, closed);

/* 라켓 */
function makeRacket() {
  const g = new T.Group(), A = 1, B = 1.3, hit = { value: 0 }, hitAt = { value: V(0, .1, 0) };
  const stringMat = c => { const m = poly(c); m.onBeforeCompile = s => {
    s.uniforms.uHit = hit; s.uniforms.uAt = hitAt;
    s.vertexShader = 'uniform float uHit;uniform vec3 uAt;\n' + s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfloat ed=clamp(1.-(position.x*position.x+position.y*position.y/1.69),0.,1.);transformed.z-=uHit*ed*exp(-2.6*dot(position.xy-uAt.xy,position.xy-uAt.xy));');
  }; return m; };
  const frame = new T.Group(), mains = new T.Group(), cross = new T.Group(), guard = new T.Group();
  const body = poly('#e9ece8', { roughness: .22 }), dark = poly('#14312c', { roughness: .3 });
  const ring = (a, b, n = 120) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return V(a * Math.cos(t), b * Math.sin(t), 0); });
  const fr = mesh(tube(ring(A + .07, B + .07), .066, 220, 18, true), body, null, frame); fr.scale.z = 1.5;
  const gd = mesh(tube(ring(A + .012, B + .012), .034, 220, 12, true), dark, null, guard); gd.scale.z = 1.5;
  for (const s of [-1, 1]) {
    const t = mesh(tube([V(s * .78, -.95, 0), V(s * .6, -1.27, 0), V(s * .3, -1.72, 0), V(s * .1, -2.15, 0), V(s * .06, -2.4, 0)], .068, 60, 16), dark, null, frame); t.scale.z = 1.4;
  }
  mesh(new T.CylinderGeometry(.115, .115, .5, 24), body, V(0, -2.5, 0), frame);
  mesh(new T.CylinderGeometry(.125, .135, 1.25, 8), new T.MeshStandardMaterial({ color: '#182524', roughness: .85 }), V(0, -3.3, 0), frame);
  const wrap = Array.from({ length: 240 }, (_, i) => { const a = i / 239 * Math.PI * 2 * 11; return V(.131 * Math.cos(a), -2.72 - i / 239 * 1.16, .131 * Math.sin(a)); });
  mesh(tube(wrap, .012, 500, 6), new T.MeshStandardMaterial({ color: '#2c403d', roughness: .8 }), null, frame);
  mesh(new T.CylinderGeometry(.135, .165, .1, 8), body, V(0, -3.96, 0), frame);
  const R = .0125, dx = .116, dy = .127, mm = stringMat(MINT), cm = stringMat(WHITE);
  for (let i = 0; i < 16; i++) { const x = (i - 7.5) * dx, h = B * Math.sqrt(1 - x * x) + .02, p = [];
    for (let k = 0; k <= 56; k++) { const y = -h + 2 * h * k / 56; p.push(V(x, y, R * Math.cos(Math.PI * (y / dy + i)))); }
    mesh(tube(p, R, 130, 7), mm, null, mains); }
  for (let j = 0; j < 19; j++) { const y = (j - 9) * dy, w = A * Math.sqrt(1 - y * y / B / B) + .02, p = [];
    for (let k = 0; k <= 56; k++) { const x = -w + 2 * w * k / 56; p.push(V(x, y, -R * Math.cos(Math.PI * (x / dx + 7.5 + j)))); }
    mesh(tube(p, R, 130, 7), cm, null, cross); }
  g.add(frame, guard, mains, cross);
  /* 공 */
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#888'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { x.strokeStyle = Math.random() > .5 ? '#fff6' : '#0006'; const a = Math.random() * 256, b = Math.random() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.random() * 6 - 3, b + Math.random() * 6 - 3); x.stroke(); }
  const fz = new T.CanvasTexture(c); fz.wrapS = fz.wrapT = T.RepeatWrapping; fz.repeat.set(5, 3);
  const ball = new T.Group();
  mesh(new T.SphereGeometry(.25, 64, 48), new T.MeshPhysicalMaterial({ color: '#cde83a', roughness: 1, bumpMap: fz, bumpScale: 3, sheen: 1, sheenColor: new T.Color('#eaff70'), sheenRoughness: .5 }), null, ball);
  mesh(tube(Array.from({ length: 90 }, (_, i) => { const t = i / 90 * Math.PI * 2; return V(.75 * Math.cos(t) + .25 * Math.cos(3 * t), .75 * Math.sin(t) - .25 * Math.sin(3 * t), .866 * Math.sin(2 * t)).multiplyScalar(.2495); }), .0065, 260, 6, true), new T.MeshStandardMaterial({ color: '#f4f4ea', roughness: .9 }), null, ball);
  g.add(ball);
  return { g, frame, guard, mains, cross, ball, hit };
}
const rk = makeRacket();

/* 확대한 줄 */
function strand(n, len, r, twist, edge = .8) {
  const S = 96, L = Math.max(2, Math.round(len * 24)), pos = [], idx = [];
  const rad = t => { if (!n) return 1; const s = Math.PI * 2 / n, m = ((t % s) + s) % s - s / 2; return (1 - edge) + edge * Math.cos(s / 2) / Math.cos(m) * 1.06; };
  for (let i = 0; i <= L; i++) for (let k = 0; k < S; k++) { const t = k / S * Math.PI * 2, q = rad(t) * r, a = t + twist * i / L; pos.push(i / L * len - len / 2, q * Math.cos(a), q * Math.sin(a)); }
  for (let i = 0; i < L; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + (k + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  for (const [i, f] of [[0, 0], [L, 1]]) { const o = pos.length / 3; for (let k = 0; k < S; k++) pos.push(...pos.slice((i * S + k) * 3, (i * S + k) * 3 + 3)); pos.push(i / L * len - len / 2, 0, 0);
    for (let k = 0; k < S; k++) f ? idx.push(o + S, o + k, o + (k + 1) % S) : idx.push(o + S, o + (k + 1) % S, o + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const SHAPES = [
  { n: 0, name: '원형', t: '공과 고르게 닿아 타구감이 부드럽고 편안합니다. 미라클이 이 모양입니다.' },
  { n: 4, name: '4각', t: '모서리가 크고 또렷해 공을 강하게 긁습니다.' },
  { n: 6, name: '6각', t: '회전과 내구성 사이에서 균형을 잡은 모양입니다. 쉐도우가 이 모양입니다.' },
  { n: 7, name: '7각', t: '모서리가 촘촘해 원형에 가까운 부드러움에 회전을 더합니다.' }];
let picked = 2;
const st = { g: new T.Group(), list: [], x: new T.Group() };
SHAPES.forEach((s, i) => { const m = mesh(strand(s.n, 5, .42, s.n ? 1.5 : 0), poly(i === 2 ? MINT : WHITE), null, st.g); st.list.push(m); });
const xMain = mesh(strand(6, 7, .3, 3), poly(MINT), null, st.x); xMain.rotation.z = Math.PI / 2; xMain.position.z = .3;
const xCross = mesh(strand(0, 9, .3, 0), poly(WHITE), V(0, 0, -.3), st.x);
st.g.add(st.x);
const pick = document.querySelector('.pick'), shapeText = document.getElementById('shapeText');
const choose = i => { picked = i; shapeText.textContent = SHAPES[i].t; [...pick.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
SHAPES.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.onclick = () => { choose(i); need = true; }; pick.append(b); });

/* 공장 */
function makeFactory() {
  const g = new T.Group(), spin = [], S = steel(), D = steel('#7d878a', .4), P = paint('#e8ecea'), G = paint('#15574b'), K = paint('#253033', .6);
  const box = (w, h, d, m, x, y, z = 0) => mesh(new T.BoxGeometry(w, h, d), m, V(x, y, z), g);
  const cyl = (r, h, m, x, y, z = 0, ax = 'y', r2 = r) => { const o = mesh(new T.CylinderGeometry(r, r2, h, 48), m, V(x, y, z), g); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; return o; };
  const glass = (c, o) => new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: .05, depthWrite: false, side: T.DoubleSide });
  mesh(new T.PlaneGeometry(60, 40), new T.MeshStandardMaterial({ color: '#dfe5e2', roughness: .9 }), V(6, -1.5, 0), g).rotation.x = -Math.PI / 2;
  /* 압출기 */
  box(3.9, .9, .9, G, 1.4, -1.05); box(3.9, .1, 1, P, 1.4, -.55);
  box(.9, .9, .9, P, -.75, -.05); cyl(.3, .5, D, -1.4, -.05, 0, 'x');
  const barrel = cyl(.3, 2.9, glass('#cfe5e0', .22), 1.25, 0, 0, 'x'); barrel.castShadow = false;
  for (const x of [-.1, .75, 1.6, 2.5]) mesh(new T.TorusGeometry(.31, .035, 12, 48), S, V(x, 0, 0), g).rotation.y = Math.PI / 2;
  for (const x of [.3, 2.1]) box(.12, .3, .4, K, x, -.4);
  const screw = new T.Group(); screw.position.set(1.25, 0, 0); g.add(screw);
  const core = mesh(new T.CylinderGeometry(.13, .1, 2.8, 24), S, null, screw); core.rotation.z = Math.PI / 2;
  { const N = 420, pos = [], idx = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2 * 11, x = -1.4 + 2.8 * i / N; for (const r of [.1, .265]) for (const d of [-.02, .02]) pos.push(x + d, r * Math.cos(a), r * Math.sin(a)); }
    for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; for (const [p, q] of [[0, 2], [2, 3], [3, 1]]) idx.push(a + p, a + q, b + p, b + p, a + q, b + q); }
    const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); f.setIndex(idx); f.computeVertexNormals(); const m = steel(); m.side = T.DoubleSide; mesh(f, m, null, screw); }
  /* 호퍼와 원료 */
  const hop = cyl(.62, .8, glass('#d8ebe6', .3), .1, 1, 0, 'y', .16); hop.castShadow = false; cyl(.16, .4, S, .1, .45);
  mesh(new T.TorusGeometry(.62, .03, 12, 64), S, V(.1, 1.4, 0), g).rotation.x = Math.PI / 2;
  const NP = 620, pel = new T.InstancedMesh(new T.CapsuleGeometry(.024, .03, 3, 8), poly(MINT), NP), seeds = [], O = new T.Object3D(); pel.frustumCulled = false; g.add(pel);
  for (let i = 0; i < NP; i++) seeds.push({ a: Math.random() * 6.3, r: Math.sqrt(Math.random()), h: Math.random(), q: Math.random() * 6, fall: i < 70 });
  /* 노즐 */
  box(.42, .62, .62, K, 2.95, 0); cyl(.17, .3, S, 3.05, -.42); cyl(.1, .12, steel('#d9a15c', .3), 3.05, -.62);
  /* 냉각 수조 */
  const tank = box(2.5, .62, .8, glass('#bfe3ea', .2), 4.3, -1.02); tank.castShadow = false;
  const water = box(2.44, .44, .74, glass('#4fb6cc', .42), 4.3, -1.09); water.castShadow = false;
  for (const y of [-1.34, -.7]) for (const z of [-.41, .41]) box(2.56, .05, .05, S, 4.3, y, z);
  for (const x of [3.04, 5.56]) for (const z of [-.41, .41]) box(.05, .82, .05, S, x, -1.09, z);
  /* 롤러 */
  const roll = (x, y, r, v, z = .2) => { const o = new T.Group(); o.position.set(x, y, z); g.add(o); const c = mesh(new T.CylinderGeometry(r, r, .6, 56), S, null, o); c.rotation.x = Math.PI / 2;
    const cap = mesh(new T.CylinderGeometry(r * .8, r * .8, .61, 6), D, null, o); cap.rotation.x = Math.PI / 2; for (let k = 0; k < 4; k++) mesh(new T.CylinderGeometry(r * .13, r * .13, .63, 16), K, V(r * .5 * Math.cos(k * 1.571), r * .5 * Math.sin(k * 1.571), 0), o).rotation.x = Math.PI / 2; spin.push([o, v]); };
  roll(3.25, -1.12, .1, 2, .0); roll(5.35, -1.12, .1, 2, 0);
  box(1.5, 1.9, .5, G, 6.6, -.55, -.42); roll(6.25, -.35, .27, 1.4); roll(6.95, .05, .27, 1.4);
  box(1.5, 1.9, .5, G, 10, -.55, -.42); roll(9.65, .05, .27, 5); roll(10.35, -.35, .27, 5);
  /* 열 오븐 */
  box(1.7, .42, .95, P, 8.3, .55); box(1.7, .42, .95, P, 8.3, -.02); box(1.7, .2, .1, P, 8.3, .26, -.42);
  box(1.3, 1.25, .7, K, 8.3, -.88); const heat = new T.MeshBasicMaterial({ color: '#ff7a3c' }); box(1.6, .02, .7, heat, 8.3, .335); box(1.6, .02, .7, heat, 8.3, .195);
  /* 권취기 */
  box(1.3, 1, .9, G, 12.1, -1.05); box(.14, 1.2, .14, S, 12.1, -.2, -.5);
  const reel = new T.Group(); reel.position.set(12.1, .15, 0); g.add(reel); spin.push([reel, 3.4]);
  for (const z of [-.3, .3]) { const f = mesh(new T.CylinderGeometry(.62, .62, .04, 72), glass('#ffffff', .3), V(0, 0, z), reel); f.rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) mesh(new T.CylinderGeometry(.085, .085, .05, 24), K, V(.24 * Math.cos(k * 1.2566), .24 * Math.sin(k * 1.2566), z), reel).rotation.x = Math.PI / 2; }
  for (let k = 0; k < 16; k++) mesh(new T.TorusGeometry(.5, .021, 8, 72), poly(k % 2 ? MINT : '#5fd0b0'), V(0, 0, -.262 + k * .035), reel);
  mesh(new T.CylinderGeometry(.5, .5, .54, 56), poly('#5fd0b0'), null, reel).rotation.x = Math.PI / 2;
  mesh(new T.CylinderGeometry(.07, .07, .9, 24), S, null, reel).rotation.x = Math.PI / 2;
  /* 줄이 지나가는 길 */
  const c = document.createElement('canvas'); c.width = 64; c.height = 1; const q = c.getContext('2d'), gr = q.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.5, '#9ab8b0'); gr.addColorStop(1, '#fff'); q.fillStyle = gr; q.fillRect(0, 0, 64, 1);
  const flow = []; const line = (pts, r, seg, v) => { const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; const path = new T.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new T.LineCurve3(pts[i - 1], pts[i]));
    t.repeat.x = Math.round(path.getLength() * 3); flow.push([t, v]); mesh(new T.TubeGeometry(path, seg, r, 10), poly('#4fd6b0', { map: t }), null, g); };
  const arc = (x, y, r, a, b, z, n = 14) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return V(x + r * Math.cos(t), y + r * Math.sin(t), z); });
  const PI = Math.PI;
  line([V(3.05, -.66, 0), ...arc(3.25, -1.12, .13, PI, PI * 1.5, 0), ...arc(5.35, -1.12, .13, PI * 1.5, PI * 1.9, 0), ...arc(6.25, -.35, .3, PI * 1.05, PI * .35, .2), ...arc(6.95, .05, .3, PI * 1.2, PI * .5, .2), V(8.3, .29, .15)], .032, 420, 1);
  line([V(8.3, .29, .15), ...arc(9.65, .05, .29, PI * .5, -PI * .2, .2), ...arc(10.35, -.35, .29, PI * .75, PI * .15, .2), V(12.02, -.36, .1)], .017, 300, 3);
  g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = o.geometry.type !== 'PlaneGeometry'; o.receiveShadow = true; } });
  const tick = t => {
    screw.rotation.x = -t * 1.6; for (const [o, v] of spin) o.rotation.z = -t * v; for (const [m, v] of flow) m.offset.x = -t * v % 1;
    seeds.forEach((s, i) => { let y, r; if (s.fall) { const f = (s.h + t * .5) % 1; y = 2.7 - f * 1.4; r = s.r * .2; } else { const h = (s.h - t * .03) % 1, k = h < 0 ? h + 1 : h; y = .63 + k * .62; r = s.r * (.13 + .4 * k); }
      O.position.set(.1 + r * Math.cos(s.a), y, r * Math.sin(s.a)); O.rotation.set(s.q, s.q * 2 + (s.fall ? t * 4 : 0), s.q * 3); O.updateMatrix(); pel.setMatrixAt(i, O.matrix); }); pel.instanceMatrix.needsUpdate = true; };
  return { g, tick };
}
const fac = makeFactory();

/* 끊어지는 줄 */
const br = { g: new T.Group(), m: [], c: [], cut: [] };
{ const N = 7, d = .62, R = .085, L = 5.4, mm = poly(MINT), cm = poly(WHITE);
  const wave = (i, vert, s) => { const o = (i - 3) * d, z = (vert ? 1 : -1) * R * Math.cos(Math.PI * (s / d + i)); return vert ? V(o, s, z) : V(s, o, z); };
  for (let v = 0; v < 2; v++) for (let i = 0; i < N; i++) { const p = []; for (let k = 0; k <= 60; k++) p.push(wave(i, v, -L / 2 + L * k / 60)); (v ? br.m : br.c).push(mesh(tube(p, R, 160, 14), v ? mm : cm, null, br.g)); }
  for (const v of [1, 0]) { const halves = [-1, 1].map(() => mesh(new T.BufferGeometry(), v ? mm : cm, null, br.g)); let last = -1;
    br.cut.push(a => { const on = a > .002; (v ? br.m : br.c)[3].visible = !on; halves.forEach((h, k) => { h.visible = on; if (!on || Math.abs(a - last) < .003) return; const s = k ? 1 : -1, end = .05 + a * .55, p = [];
        for (let j = 0; j <= 40; j++) { const q = L / 2 + (end - L / 2) * j / 40, w = wave(3, v, s * q), f = clamp(1 - (q - end) / 1.5); w.z += a * f * f * 1.15; if (v) w.x += s * a * f * f * .4; else w.y += s * a * f * f * .4; p.push(w); }
        h.geometry.dispose(); h.geometry = tube(p, R, 110, 14); }); if (Math.abs(a - last) >= .003) last = a; }); }
}
scene.add(rk.g, st.g, fac.g, br.g);

/* 장면별 카메라: [단계, 카메라 위치, 바라보는 곳] */
const CAM = {
  racket: [[0, V(0, -.5, 7.9), V(0, -.75, 0)], [1, V(5.4, .9, 6.6), V(0, -.65, 0)], [2, V(.3, -.35, 1.25), V(0, .02, 0)], [2.5, V(.12, -.1, .5), V(0, 0, 0)]],
  strand: [[0, V(6, 2, 4.6), V(1.5, 0, 0)], [1, V(8.4, 2.9, 5), V(1.4, 0, 0)], [2, V(1.6, -2.6, 6.4), V(0, 0, 0)]],
  factory: [[0, V(1.5, 2.1, 6), V(.1, .55, 0)], [1, V(3, 1, 5.2), V(1.8, -.1, 0)], [2, V(5.8, .7, 5), V(4.3, -.75, 0)], [3, V(9.9, 1.7, 7), V(8.3, -.2, 0)], [4, V(14.2, 1.1, 4.9), V(12, -.1, 0)]],
  break: [[0, V(0, -4.6, 7.2), V(0, 0, 0)], [1, V(1.6, -4.2, 6.6), V(0, 0, .1)], [2, V(-1.2, -4.2, 6.6), V(0, 0, .1)]],
  final: [[0, V(0, -.5, 8.4), V(0, -1.15, 0)]],
};
const BG = { racket: '#0b0f10', strand: '#0c1817', factory: '#dfe5e2', break: '#0b0f10', final: '#0f3b34' };
const TAGS = [['racket', 1, '프레임', () => V(1.0, .55, 0), rk.frame], ['racket', 1, '세로줄 16가닥', () => V(.3, 1.2, 0), rk.mains], ['racket', 1, '가로줄 19가닥', () => V(.75, -.75, 0), rk.cross], ['racket', 1, '공', () => V(.2, .1, 0), rk.ball],
  ['strand', 0, '단면', () => V(2.5, 0, .1)], ['strand', 0, '모서리', () => V(1.1, .42, .1)], ['strand', 2, '세로줄', () => V(xMain.position.x + .2, 1.1, .4)], ['strand', 2, '가로줄', () => V(1.7, 0, 0)],
  ['factory', 0, '호퍼', () => V(.65, 1.3, 0)], ['factory', 1, '스크루', () => V(1.5, .25, .1)], ['factory', 1, '노즐', () => V(3.1, -.55, .1)], ['factory', 2, '냉각 수조', () => V(5.2, -.7, .4)], ['factory', 3, '느린 롤러', () => V(6.95, .3, .5)], ['factory', 3, '열 오븐', () => V(8.6, .7, .48)], ['factory', 3, '빠른 롤러', () => V(10.4, -.1, .5)], ['factory', 4, '200m 릴', () => V(12.5, .5, .3)],
  ['break', 1, '끊어진 세로줄', () => V(-.4, -.62, 1.2)], ['break', 2, '끊어진 가로줄', () => V(.62, .42, 1.2)], ['break', 2, '버티는 세로줄', () => V(0, -1.55, .1)],
].map(([s, u, text, at, parent]) => { const e = document.createElement('span'); const b = document.createElement('b'); b.textContent = text; e.append(b); document.getElementById('tags').append(e); return { s, u, at, parent, e }; });

const GR = { racket: rk.g, strand: st.g, factory: fac.g, break: br.g, final: rk.g };
const secs = [...document.querySelectorAll('.scene')].map(e => ({ e, id: e.dataset.scene, steps: [...e.children] }));
let W, H, phone, need = true, sy = scrollY, time = 0, before = 0;
function size() {
  W = root.clientWidth; H = innerHeight; phone = W <= 760;
  gl.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2)); gl.setSize(W, H, false);
  document.getElementById('gl').style.height = H + 'px';
  cam.aspect = W / H; cam.clearViewOffset();
  phone ? cam.setViewOffset(W, H, 0, H * .2, W, H) : cam.setViewOffset(W, H, -W * .2, 0, W, H);
  for (const s of secs) s.y = s.steps.map(k => { const r = k.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
  need = true;
}
const A = V(), Bv = V(), P = V();
function path(keys, u) { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1] || a, k = a === b ? 0 : ease((u - a[0]) / (b[0] - a[0])); A.lerpVectors(a[1], b[1], k); Bv.lerpVectors(a[2], b[2], k); }

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - before) / 1000 || 0); before = now;
  const target = scrollY, end = secs.at(-1).y.at(-1);
  if (document.hidden || target > end[0] + end[1]) { sy = target; for (const t of TAGS) t.e.style.opacity = 0; root.classList.add('lit', 'past'); return; }
  if (Math.abs(target - sy) > H * 3) sy = target;
  const old = sy; sy += (target - sy) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(target - sy) < .3) sy = target;
  if (calm && !need && old === sy) return; need = false;
  if (!calm) time += dt;
  const mid = sy + H / 2;
  let s = secs.findLast(k => mid >= k.y[0][0]) || secs[0], n = s.y.findLastIndex(y => mid >= y[0]); n = Math.max(0, n);
  let u = n + clamp((mid - s.y[n][0]) / s.y[n][1]) - .5;
  const first = s === secs[0], last = s === secs.at(-1), len = s.y.length;
  if (first && u < 0) u = 0;
  const fade = Math.min(first ? 1 : ease((u + .5) * 7), last ? 1 : ease((len - .5 - u) * 7));
  gl.domElement.style.opacity = fade;
  scene.background.set(BG[s.id]); root.style.setProperty('--bg', BG[s.id]); document.body.style.backgroundColor = BG[s.id];
  root.classList.toggle('lit', s.id === 'factory'); root.classList.remove('past');
  for (const id in GR) GR[id].visible = false; GR[s.id].visible = true;
  gl.toneMappingExposure = s.id === 'factory' ? .82 : .95; rim.intensity = s.id === 'factory' ? 0 : 2.4; scene.environmentIntensity = s.id === 'factory' ? .75 : .5;
  path(CAM[s.id], u);
  key.position.set(Bv.x + 3, 6, 6); key.target.position.copy(Bv);

  if (s.id === 'racket' || s.id === 'final') {
    const x = s.id === 'final' ? 0 : ease((u - .15) / .6) * (1 - ease((u - 1.25) / .5));
    rk.frame.position.z = -x * 1.5; rk.guard.position.z = -x * .75; rk.cross.position.z = x * .15; rk.mains.position.z = x * 1.05;
    const c = calm ? .3 : (time % 3.6) / 3.6, near = s.id === 'final' ? 0 : 1 - ease(u / .4);
    const d = (c - .3) / .3, z = Math.abs(d) * 3.2 - .2, press = Math.max(0, -z);
    rk.hit.value = press * near * .9; rk.ball.position.set((1 - near) * .1, .1 + (near ? Math.min(0, -d * d * .15) : 0), T.MathUtils.lerp(2.1, .25 + z, near));
    rk.ball.rotation.x = -time * 2.2; rk.ball.visible = s.id !== 'final' && u < 1.6;
    rk.g.rotation.set(-.12 * near, s.id === 'final' ? Math.sin(time * .35) * .8 + (calm ? .5 : 0) : near * (-.62 + Math.sin(time * .4) * .08), s.id === 'final' ? .1 : near * -.24);
  } else if (s.id === 'strand') {
    const fan = ease((u - .15) / .6), cross = ease((u - 1.35) / .35);
    st.list.forEach((m, i) => { const sel = i === picked, k = i - 1.5; m.visible = cross < .5 && (i === 2 || fan > .02);
      m.position.set(T.MathUtils.lerp(0, sel ? .75 : 0, fan), T.MathUtils.lerp(0, .12 * -k, fan), i === 2 ? T.MathUtils.lerp(0, -k * 1.08, fan) : -k * 1.08 - (1 - fan) * 6 * Math.sign(k || 1));
      m.scale.setScalar(1 - cross * .9); m.rotation.x = time * .18; m.material.color.set(fan < .3 ? (i === 2 ? MINT : WHITE) : sel ? MINT : WHITE); });
    st.x.visible = cross >= .5; st.x.scale.setScalar(.6 + .4 * cross);
    const c = calm ? .5 : time % 2.6 / 2.6; xMain.position.x = c < .45 ? ease(c / .45) * .85 : .85 * Math.exp(-(c - .45) * 16) * Math.cos((c - .45) * 34);
  } else if (s.id === 'factory') fac.tick(time);
  else {
    br.cut[0](ease((u - .62) / .3) * (1 - ease((u - 1.35) / .15))); br.cut[1](ease((u - 1.62) / .3));
    const rub = u < .6 && !calm ? Math.sin(time * 5) * .07 : 0; br.m.forEach(m => m.position.x = rub);
  }
  const far = Math.max(1, (phone ? .92 : 1.25) / cam.aspect * (phone ? 1 : 1)) ** (s.id === 'racket' && u > 1.6 ? .3 : phone ? .8 : 1);
  P.subVectors(A, Bv).multiplyScalar(far).add(Bv); cam.position.copy(P); cam.lookAt(Bv); cam.updateProjectionMatrix();
  gl.render(scene, cam);
  for (const t of TAGS) { let o = t.s === s.id ? ease(1 - (Math.abs(u - t.u) - .2) / .15) * fade : 0;
    if (o > .01) { P.copy(t.at()); if (t.parent) t.parent.localToWorld(P); P.project(cam); const x = (P.x + 1) * W / 2, y = (1 - P.y) * H / 2; if (x > W - 110 || y < 60) o = 0; t.e.style.transform = `translate(${x}px,${y}px) translateY(-50%)`; }
    t.e.style.opacity = o; }
}
choose(2); size(); addEventListener('resize', size); document.fonts?.ready.then(size); addEventListener('load', size);
requestAnimationFrame(frame);
}
