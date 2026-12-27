// 여러 페이지가 같이 쓰는 3D 부품
import * as T from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
export { T };
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const bump = (u, c, w) => ease(1 - Math.abs(u - c) / w);
export const MINT = '#6fe0bf', WHITE = '#f1efe6';
export const poly = (color, o) => new T.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: .8, clearcoatRoughness: .2, ...o });
export const steel = (color = '#c9d0d2', roughness = .28) => new T.MeshStandardMaterial({ color, metalness: 1, roughness });
export const paint = (color, roughness = .45) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: .4 });
export const mesh = (g, m, p, parent) => { const o = new T.Mesh(g, m); if (p) o.position.copy(p); parent?.add(o); return o; };
export const tube = (pts, r, seg = 80, rad = 8, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), seg, r, rad, closed);


/* 확대한 줄 */
export function strand(n, len, r, twist, edge = .8) {
  const S = 96, L = Math.max(2, Math.round(len * 24)), pos = [], idx = [];
  const rad = t => { if (!n) return 1; const s = Math.PI * 2 / n, m = ((t % s) + s) % s - s / 2; return (1 - edge) + edge * Math.cos(s / 2) / Math.cos(m) * 1.06; };
  for (let i = 0; i <= L; i++) for (let k = 0; k < S; k++) { const t = k / S * Math.PI * 2, q = rad(t) * r, a = t + twist * i / L; pos.push(i / L * len - len / 2, q * Math.cos(a), q * Math.sin(a)); }
  for (let i = 0; i < L; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + (k + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  for (const [i, f] of [[0, 0], [L, 1]]) { const o = pos.length / 3; for (let k = 0; k < S; k++) pos.push(...pos.slice((i * S + k) * 3, (i * S + k) * 3 + 3)); pos.push(i / L * len - len / 2, 0, 0);
    for (let k = 0; k < S; k++) f ? idx.push(o + S, o + k, o + (k + 1) % S) : idx.push(o + S, o + (k + 1) % S, o + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* 공장 라인 */
export function makeFactory() {
  const coilA = poly(MINT), coilB = poly('#5fd0b0');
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
  for (let k = 0; k < 16; k++) mesh(new T.TorusGeometry(.5, .021, 8, 72), (k % 2 ? coilA : coilB), V(0, 0, -.262 + k * .035), reel);
  mesh(new T.CylinderGeometry(.5, .5, .54, 56), coilB, null, reel).rotation.x = Math.PI / 2;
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

/* 화면 준비: WebGL이 없으면 null */
export function stage(canvas) {
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('nogl'); return null; }
  gl.toneMapping = T.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 120); scene.background = new T.Color();
  scene.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .03).texture;
  const key = new T.DirectionalLight('#ffffff', 2.4); scene.add(key, key.target); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = .02;
  return { gl, scene, cam, key };
}

/* 제품 릴. grow(0~1)로 줄이 감기는 정도를 바꾼다 */
export function makeReel(p, fine = true) {
  const g = new T.Group(), n = fine ? 13 : 5, r0 = .62, r1 = 1.06, w = .24, th = (r1 - r0) / n * .56, rings = [];
  const A = poly(p.color, { roughness: .22 }), B = poly(new T.Color(p.color).multiplyScalar(.8), { roughness: .25 });
  const clear = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .2, roughness: .04, clearcoat: 1, depthWrite: false, side: T.DoubleSide });
  const core = mesh(new T.CylinderGeometry(r0, r0, w * 2 + .1, 72, 1, true), steel('#aeb6b8', .35), null, g); core.rotation.x = Math.PI / 2;
  for (const z of [-w - .07, w + .07]) { mesh(new T.RingGeometry(r0 * .98, 1.3, 96), clear, V(0, 0, z), g); mesh(new T.TorusGeometry(1.3, .014, 8, 110), clear, V(0, 0, z), g); }
  for (let i = 0; i < n; i++) { const r = r0 + (i + .5) * (r1 - r0) / n, s = new T.Group(); g.add(s); rings.push(s);
    for (const z of [w, -w]) mesh(new T.TorusGeometry(r, th, fine ? 10 : 6, fine ? 120 : 48), i % 2 ? A : B, V(0, 0, z + (i % 3 - 1) * .008), s);
    const c = mesh(new T.CylinderGeometry(r + th * .8, r + th * .8, w * 2, 90, 1, true), B, null, s); c.rotation.x = Math.PI / 2; }
  if (fine) for (let k = 0; k < 9; k++) mesh(new T.TorusGeometry(r1, .03, 8, 120), k % 2 ? A : B, V(0, 0, -w + .03 + k * .053), rings[n - 1]);
  const back = mesh(new T.CircleGeometry(r0, 64), steel('#8d9699', .5), V(0, 0, -w - .06), g); back.rotation.y = Math.PI;
  const S = fine ? 1024 : 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.scale(S / 512, S / 512);
  x.fillStyle = p.label; x.fillRect(0, 0, 256, 512); x.fillStyle = '#0d1012'; x.fillRect(256, 0, 256, 512);
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = 'italic 800 34px Arial'; x.fillText('K-CEDAR', 256, 86);
  x.font = '800 76px Arial'; x.fillText(p.name.toUpperCase(), 256, 192, 440);
  x.font = '700 25px Arial'; p.gauge.forEach((t, i) => x.fillText(t + 'mm', 134, 284 + i * 32)); x.fillText('200m', 372, 284); x.font = '600 20px Arial'; x.fillText(p.name2 || 'CO-POLY', 372, 316); x.fillText('Made in KOREA', 256, 428);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  mesh(new T.RingGeometry(.06, r0 * .9, 72), new T.MeshStandardMaterial({ map: t, roughness: .5 }), V(0, 0, w + .06), g);
  mesh(new T.RingGeometry(r0 * .9, r0 * 1.02, 72), steel('#d4dadb', .3), V(0, 0, w + .062), g);
  g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; });
  g.userData = { grow: a => rings.forEach((s, i) => s.visible = i < a * n), radius: a => r0 + (r1 - r0) * a, dispose: () => { g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); } };
  return g;
}
