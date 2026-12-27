import { products } from './products-data.js?v=2';
import { T, V, ease, clamp, steel, paint, mesh, stage, makeFactory, makeReel } from './kit.js?v=2';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement, BG = '#cfe4ec';
root.style.setProperty('--bg', BG); document.body.style.backgroundColor = BG; root.classList.add('lit');
const view = stage(document.getElementById('gl'));
if (view) {
  const { gl, scene, cam, key } = view; scene.background.set(BG); scene.fog = new T.Fog(BG, 34, 70); gl.toneMapping = T.NeutralToneMapping; scene.environmentIntensity = .55; gl.toneMappingExposure = .82;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 60 }); key.shadow.camera.updateProjectionMatrix(); key.position.set(-4, 20, 20); key.target.position.set(8, 0, 3); key.color.set('#fff4e2');
  const F = -1.5, box = (w, h, d, m, x, y, z, p = scene) => { const o = mesh(new T.BoxGeometry(w, h, d), m, V(x, y, z), p); o.castShadow = o.receiveShadow = true; return o; };
  const tex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
  /* 땅과 마당 */
  const flat = (w, d, c, x, z, y) => { const o = mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: c, roughness: 1 }), V(x, F + y, z), scene); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o; };
  flat(200, 200, '#a9bd8d', 0, 0, -.03); flat(30, 15, '#d8d0bf', 7, 8, 0); flat(18.6, 5, '#c9cfcd', 6, 0, .01);
  /* 공장 건물: 밝은 회청색 골판 벽, 남색 처마, 초록 차양 */
  const siding = r => new T.MeshStandardMaterial({ roughness: .6, map: tex(4, 32, x => { x.fillStyle = '#c3d0d6'; x.fillRect(0, 0, 4, 32); x.fillStyle = '#9fb0b8'; x.fillRect(0, 26, 4, 4); }, 1, r) });
  const wallM = siding(12), navy = paint('#22408a'), roofM = paint('#aebbc1', .6), dark = paint('#20292d', .3), white = paint('#eef2f2'), green = paint('#3fa287');
  const win = (p, x, y, z, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); box(1.1, .7, .06, white, 0, 0, 0, g); box(.46, .56, .08, dark, -.25, 0, 0, g); box(.46, .56, .08, dark, .25, 0, 0, g); };
  const gable = (len, dep, h) => { const s = new T.Shape(); s.moveTo(-dep / 2, 0); s.lineTo(0, h); s.lineTo(dep / 2, 0); const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2); g.rotateY(Math.PI / 2); return g; };
  const building = (len, dep, h) => { const g = new T.Group(), front = new T.Group(), roof = new T.Group(); scene.add(g); g.add(front, roof);
    box(len, h, .12, wallM, 0, h / 2, -dep / 2, g); for (const s of [-1, 1]) box(.12, h, dep, wallM, s * len / 2, h / 2, 0, g);
    const r = mesh(gable(len + .5, dep + .7, .95), roofM, V(0, h, 0), roof); r.castShadow = r.receiveShadow = true; box(len + .56, .2, .1, navy, 0, h + .02, dep / 2 + .34, roof); return { g, front, roof }; };
  const A = building(18.6, 4.8, 3.3); A.g.position.set(6, F, 0);
  const f = A.front, z = 2.4; box(15, 3.3, .12, wallM, -1.8, 1.65, z, f); box(2.0, 3.3, .12, wallM, 8.3, 1.65, z, f); box(1.6, .9, .12, wallM, 6.5, 2.85, z, f);
  for (const x of [-4.2, -1.2, 1.6, 3.9]) win(f, x, 1.75, z + .08); box(2.1, 2.1, .1, dark, -7.2, 1.05, z + .06, f); box(.06, 2.1, .14, white, -7.2, 1.05, z + .08, f);
  const awn = box(2.9, .08, 1.1, green, -7.2, 2.42, z + .55, f); awn.rotation.x = .3; box(3, .14, 1.3, green, -7.2, .07, z + .7, f);
  { const t = tex(1024, 160, x => { x.fillStyle = '#1b3a8c'; x.font = '800 128px "Pretendard Variable","Noto Sans KR",sans-serif'; x.textAlign = 'center'; x.fillText('(주)케이세다', 512, 124); }, 1, 1);
    mesh(new T.PlaneGeometry(6, .94), new T.MeshBasicMaterial({ map: t, transparent: true }), V(-3.6, 4.25, 2.95), A.roof);
    for (const x of [-6, -3.6, -1.2]) box(.05, .9, .05, steel(), x, 3.8, 2.8, A.roof); }
  const B = building(13, 4.4, 3); B.g.position.set(20.5, F, 8.5); B.g.rotation.y = -Math.PI / 2; box(13, 3, .12, wallM, 0, 1.5, 2.2, B.front); for (const x of [-4.6, -2, .6, 3.2, 5.4]) win(B.front, x, 1.7, 2.28);
  /* 나무, 가로등, 차, 텃밭 */
  const leaf = ['#4f7f4e', '#3f6e47', '#6a9455'].map(c => new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })), trunk = new T.MeshStandardMaterial({ color: '#6b5443', roughness: 1 }), blob = new T.IcosahedronGeometry(1, 1), stem = new T.CylinderGeometry(.09, .15, 1, 7);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 54; i++) { const side = i > 36, x = side ? 25 + rnd() * 6 : -9 + rnd() * 36, zz = side ? -2 + rnd() * 20 : -5 - rnd() * 7, h = 3 + rnd() * 3.2, t = mesh(stem, trunk, V(x, F + h / 2, zz), scene); t.scale.y = h;
    for (let k = 0; k < 3; k++) { const s = 1.45 - k * .33, b = mesh(blob, leaf[(i + k) % 3], V(x + rnd() * .5, F + h * .7 + k * .85, zz + rnd() * .5), scene); b.scale.set(s, s * .72, s); b.rotation.y = rnd() * 6; b.castShadow = true; } }
  mesh(new T.CylinderGeometry(.05, .08, 4.6, 12), steel('#dfe4e6', .5), V(16.6, F + 2.3, 11.5), scene).castShadow = true; mesh(new T.SphereGeometry(.3, 24, 16), white, V(16.6, F + 4.7, 11.5), scene);
  { const c = new T.Group(); c.position.set(16.4, F, 4.6); c.rotation.y = .15; scene.add(c); const w = paint('#f3f5f5', .25); box(2.5, .5, 1.1, w, 0, .55, 0, c); box(1.8, .5, 1, dark, -.2, 1, 0, c); box(1.7, .08, 1, w, -.2, 1.28, 0, c); for (const x of [-.8, .8]) for (const s of [-.5, .5]) mesh(new T.CylinderGeometry(.24, .24, .16, 20), dark, V(x, .26, s), c).rotation.x = Math.PI / 2; }
  /* 생산 라인과 출하 벨트 */
  const line = makeFactory(); scene.add(line.g); line.g.traverse(o => { if (o.geometry?.type === 'PlaneGeometry') o.visible = false; });
  const beltY = -.62, X = 12.5, Z0 = 1.1, Z1 = 11.5; box(1.35, .1, Z1 - Z0, paint('#2a3336', .8), X, beltY - .1, (Z0 + Z1) / 2); for (const s of [-1, 1]) { box(.07, .16, Z1 - Z0, steel(), X + s * .7, beltY - .08, (Z0 + Z1) / 2); for (let k = Z0 + .4; k < Z1; k += 2) box(.07, .85, .07, steel(), X + s * .66, beltY - .5, k); }
  const reels = products.map(p => { const g = new T.Group(), r = makeReel(p, false); r.scale.setScalar(.48); r.rotation.x = -Math.PI / 2; g.add(r); scene.add(g); return g; });

  const CAM = [[0, V(-3, 6.4, 27), V(5.2, .3, 2)], [1, V(1.5, 9.5, 18), V(6.5, -.6, 0)], [2, V(7.5, 2.1, 7.6), V(7.6, -.25, 0)], [3, V(8.6, 5.4, 14.6), V(12.4, -1, 5.4)]];
  const sec = document.querySelector('.scene'), steps = [...sec.children], P = V(), L = V(); let W, H, phone, ys, sy = scrollY, t = 0, last = 0, dirty = true;
  const size = () => { W = root.clientWidth; H = innerHeight; phone = W <= 760; gl.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2)); gl.setSize(W, H, false); gl.domElement.style.height = H + 'px'; cam.aspect = W / H; cam.clearViewOffset();
    phone ? cam.setViewOffset(W, H, 0, H * .2, W, H) : cam.setViewOffset(W, H, -W * .18, 0, W, H); ys = steps.map(k => { const r = k.getBoundingClientRect(); return [r.top + scrollY, r.height]; }); dirty = true; };
  const frame = n => { requestAnimationFrame(frame); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; const end = ys.at(-1)[0] + ys.at(-1)[1], past = scrollY > end - 60; root.classList.toggle('past', past); if (document.hidden || scrollY > end) { sy = scrollY; return; }
    const o = sy; if (Math.abs(scrollY - sy) > H * 3) sy = scrollY; sy += (scrollY - sy) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (calm && !dirty && o === sy) return; dirty = false; if (!calm) t += dt;
    const mid = sy + H / 2; let i = Math.max(0, ys.findLastIndex(y => mid >= y[0])); const u = clamp(i + (mid - ys[i][0]) / ys[i][1] - .5, 0, 3);
    let k = 0; while (k < 2 && u > k + 1) k++; const q = ease(u - k); P.lerpVectors(CAM[k][1], CAM[k + 1][1], q); L.lerpVectors(CAM[k][2], CAM[k + 1][2], q);
    P.sub(L).multiplyScalar(phone ? 1.5 - .3 * ease(u - 2) : Math.max(1, 1.5 / cam.aspect)).add(L); cam.position.copy(P); cam.lookAt(L); cam.updateProjectionMatrix();
    const open = ease((u - .2) / .65); A.roof.position.y = open * 9; A.roof.position.z = -open * 5; A.roof.visible = open < .98; A.front.position.y = -ease((u - .45) / .5) * 3.6; A.front.visible = u < .96;
    line.tick(t); reels.forEach((r, j) => { const m = ((j / reels.length + t * .035) % 1), z = Z0 + .2 + m * (Z1 - Z0 - .4); r.position.set(X, beltY + .1, z); r.scale.setScalar(Math.min(ease(m * 14), ease((1 - m) * 14)) || .001); r.rotation.y = .1 * Math.sin(j); r.visible = u > .3; });
    gl.render(scene, cam); };
  size(); addEventListener('resize', size); document.fonts?.ready.then(size); addEventListener('load', size); requestAnimationFrame(frame);
}
