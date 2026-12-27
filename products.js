import { products, more, cutName, section } from './products-data.js?v=2';
import { T, V, clamp, ease, steel, paint, poly, mesh, stage, makeReel } from './kit.js?v=2';

const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const spec = rows => { const d = el('dl'); for (const [k, v] of rows) { const r = el('div'); r.append(el('dt', '', k), el('dd', '', v)); d.append(r); } return d; };
const rows = p => [['단면', cutName(p.cut)], ['굵기', p.gauge.join(', ') + 'mm'], ['색상', p.tone], ['소재', 'Co-폴리에스테르+'], ['강점', p.good]];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let now = -1, show = () => {};

/* 글과 버튼 */
const bar = $('.swatches');
products.forEach((p, i) => { const b = el('button'); b.type = 'button'; const c = el('i'); c.style.borderColor = p.color; b.append(c, p.name); b.onclick = () => choose(i); bar.append(b); });
function choose(i, first) {
  if (i === now) return; now = i; const p = products[i];
  $('#pName').textContent = p.name; $('#pText').textContent = p.text; $('#pSpec').replaceChildren(...spec(rows(p)).children);
  const buy = el('div'), link = el('a', '', '네이버 쇼핑에서 찾기'), dd = el('dd'); link.href = 'https://search.shopping.naver.com/search/all?query=' + encodeURIComponent('케이세다 ' + p.ko); link.target = '_blank'; link.rel = 'noopener'; dd.append(link); buy.append(el('dt', '', '구매'), dd); $('#pSpec').append(buy); $('#stage').style.setProperty('--bg', p.bg);
  [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const b = bar.children[i]; bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.offsetWidth / 2, behavior: first || calm ? 'auto' : 'smooth' });
  if (!first) history.replaceState(null, '', '#' + p.id); show(p);
}
const grid = $('.grid');
products.forEach((p, i) => { const b = el('button'), m = el('img'); b.type = 'button'; b.dataset.cut = p.cut; m.src = `img/${p.id}.webp`; m.alt = p.ko + ' 200m 릴'; m.loading = 'lazy'; m.width = 527; m.height = 396;
  b.append(m, el('h3', '', p.ko), el('p', '', p.text), spec(rows(p).slice(0, 3))); b.onclick = () => { choose(i); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }; grid.append(b); });
const pick = $('.pick');
[['전체', null], ['원형', 0], ['4각', 4], ['6각', 6], ['7각', 7]].forEach(([t, n], i) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', !i);
  b.onclick = () => { [...pick.children].forEach(k => k.setAttribute('aria-pressed', k === b)); [...grid.children].forEach(g => g.hidden = n !== null && +g.dataset.cut !== n); }; pick.append(b); });
for (const p of more) { const a = el('article', 'more'); if (p.img) { const m = el('img'); m.src = `img/${p.id}.webp`; m.alt = p.ko + ' 포장'; m.loading = 'lazy'; a.append(m); } else { const s = el('div'); s.innerHTML = section(p.cut); a.append(s); }
  const t = el('div'); t.append(el('h3', '', p.ko), el('span', '', p.kind)); a.append(t, spec(p.spec)); $('.list').append(a); }

/* 3D: 고른 제품의 줄이 들어와 릴에 감긴다 */
const view = stage($('#gl'));
if (view) {
  const { gl, scene, cam, key } = view, box = $('#stage');
  gl.toneMapping = T.NeutralToneMapping; scene.environmentIntensity = .42; gl.toneMappingExposure = .9; key.position.set(3, 5, 7); key.intensity = 1.7;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  const rig = new T.Group(); scene.add(rig);
  const S = steel(), G = paint('#e9edeb'), cyl = (r, h, m, x, y, z, a) => { const o = mesh(new T.CylinderGeometry(r, r, h, 48), m, V(x, y, z), rig); if (a) o.rotation.x = Math.PI / 2; o.castShadow = o.receiveShadow = true; return o; };
  cyl(.055, 1.5, S, 0, 0, -.35, 1); const arm = mesh(new T.BoxGeometry(.34, 3.2, .3), G, V(0, -1.2, -.85), rig); arm.receiveShadow = true;
  const beltM = paint('#2a3336', .7); const belt = mesh(new T.BoxGeometry(16, .12, 1), beltM, V(0, -1.62, 0), rig); belt.receiveShadow = true;
  mesh(new T.BoxGeometry(16, .06, .06), S, V(0, -1.6, .52), rig); const wheels = []; for (let x = -7; x < 8; x += .7) wheels.push(cyl(.07, 1, S, x, -1.76, 0, 1));
  const guide = cyl(.24, .3, S, 2.05, 1.5, 0, 1), guide2 = cyl(.16, .3, S, 3.4, .9, 0, 1);
  for (const o of [guide, guide2]) { for (let k = 0; k < 4; k++) mesh(new T.CylinderGeometry(.035, .035, .32, 12), beltM, V(.11 * Math.cos(k * 1.57), 0, .11 * Math.sin(k * 1.57)), o); mesh(new T.CylinderGeometry(.05, .05, 1.2, 16), S, V(0, -.5, 0), o); }
  let strandMat = poly('#fff'), line = null, cur = null, old = null, t0 = 0, t = 0, W, H, phone, bg = new T.Color(), bgTo = new T.Color(), last = 0, dirty = true;
  const D = 2.1;
  show = p => { if (old) { scene.remove(old); old.userData.dispose(); } old = cur; cur = makeReel(p); scene.add(cur); strandMat.color.set(p.color); bgTo.set(p.bg); if (!old) bg.copy(bgTo); t0 = t; dirty = true; };
  const size = () => { W = box.clientWidth; H = box.clientHeight; phone = W <= 760; gl.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2)); gl.setSize(W, H, false); cam.aspect = W / H; cam.clearViewOffset();
    phone ? cam.setViewOffset(W, H, 0, H * .235, W, H) : cam.setViewOffset(W, H, -W * .17, H * .03, W, H); cam.position.set(-.7, .55, phone ? 5.2 / Math.min(1, cam.aspect * 1.12) * .72 + 3.2 : 7.2); cam.lookAt(0, -.05, 0); cam.updateProjectionMatrix(); dirty = true; };
  const feed = r => { if (line) { line.geometry.dispose(); rig.remove(line); } const a = 1.13; line = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(r * Math.cos(a), r * Math.sin(a), 0), V(1.95, 1.75, 0), V(2.1, 1.77, 0), V(2.26, 1.67, 0), V(3.3, .77, 0), V(3.42, .73, 0), V(4.4, 1.1, 0), V(9, 2.6, 0)], false, 'catmullrom', .12), 120, .02, 8), strandMat, null, rig); };
  const frame = n => { requestAnimationFrame(frame); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (document.hidden || scrollY > H || (calm && !dirty)) return; t += dt; dirty = false;
    const q = calm ? 9 : t - t0, out = clamp(q / 1), into = ease((q - .15) / .9), g = clamp((q - .95) / D), wind = 1 - (1 - g) ** 1.6;
    if (old) { old.position.set(-ease(out) * 6.5, -.26 * ease(out * 4), 0); old.rotation.z = ease(out) * 5; if (out >= 1) { scene.remove(old); old.userData.dispose(); old = null; } }
    cur.position.x = (1 - into) * 5; cur.position.y = -.26 * (1 - ease((into - .8) / .2)); cur.userData.grow(.001 + wind * 1.01);
    // 감긴 뒤에는 라벨이 똑바로 선 채 살짝만 흔들린다
    cur.rotation.z = (1 - into) * -4 + (g < 1 ? Math.PI * 2 * 7 * (1 - g) ** 2 : 0); cur.rotation.y = g >= 1 && !calm ? Math.sin((q - .95 - D) * .8) * .16 : 0;
    feed(cur.userData.radius(wind)); line.visible = into >= 1; for (const o of wheels) o.rotation.y = -t * (out < 1 ? 8 : 0); if (g < 1 && into >= 1) { guide.rotation.y = -t * 9; guide2.rotation.y = t * 12; }
    bg.lerp(bgTo, calm ? 1 : 1 - Math.exp(-dt * 5)); scene.background.copy(bg); gl.render(scene, cam); };
  size(); addEventListener('resize', size); choose(Math.max(0, products.findIndex(p => '#' + p.id === location.hash)), true); requestAnimationFrame(frame);
} else choose(0, true);
addEventListener('hashchange', () => { const i = products.findIndex(p => '#' + p.id === location.hash); if (i >= 0) choose(i, true); });
