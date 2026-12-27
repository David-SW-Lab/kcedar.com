import { T, V, clamp, ease, MINT, WHITE, poly, mesh, tube, strand, makeFactory, stage } from './kit.js?v=2';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const root = document.documentElement;

const view = stage(document.getElementById('gl'));
if (view) start();

function start() {
const { gl, scene, cam, key } = view;
const rim = new T.DirectionalLight('#9ff5dc', 2.2); rim.position.set(-5, 2, -5); scene.add(rim);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });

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
const SHAPES = [
  { n: 0, name: '원형', t: '공과 고르게 닿아 타구감이 부드럽고 편안합니다. 블레이드 M-1, X-1이 이 모양입니다.' },
  { n: 4, name: '4각', t: '모서리가 크고 또렷해 공을 강하게 긁습니다. 블레이드 M-4가 이 모양입니다.' },
  { n: 6, name: '6각', t: '회전과 내구성 사이에서 균형을 잡은 모양입니다. 블레이드 M-6, X-6이 이 모양입니다.' },
  { n: 7, name: '7각', t: '모서리가 촘촘해 원형에 가까운 부드러움에 회전을 더합니다. 블레이드 M-7, X-7이 이 모양입니다.' }];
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
