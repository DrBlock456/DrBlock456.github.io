// 東北海上的灰島：棋墓的地面。大世界這邊的島和墓裡的地面是同一座，飛進灰霧就接過去，飛出來就回到海上
import * as T from './three.js?v=5f56d1f4';
import { tex } from './soft.js?v=5f56d1f4'; import { ISL, VAULT, NOOK } from './pit.js?v=5f56d1f4';
const { sin, cos, hypot, max, min, abs, PI } = Math, sm = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, k) => a + (b - a) * k;
// 跟 dun/tomb.js 的地面同一條公式（關卡座標）
const isle = (x, z) => hypot((x - 50) / 150, (z - 60) / 125) + .035 * sin(x * .07 + z * .03) + .03 * sin(z * .09 - x * .04), FLAT = [[0, 84, 30], [124, 12, 24], [-41, 130, 14], [118, 26, 14]];
const bar = (x, z) => 14.6 * sm(33, 15, abs(x)) * sm(-8, 34, z) * (z < 55 ? 1 : 0);
const land = (x, z) => { const u = isle(x, z), e = sm(1.02, .93, u); let n = 1.5 * sin(x * .05 + 1) * cos(z * .045) + 1.1 * sin(x * .11 + z * .07) + .25 * sin(x * .5) * sin(z * .43); for (const [a, b, r] of FLAT) n *= sm(r * .55, r * 1.3, hypot(x - a, z - b)); return lerp(-9, max(-.3, n - .07) * sm(1, .8, u) + bar(x, z), e); };
// 改地形高度：把原本的小島換成灰島；島上的綠樹拿掉
export function moldIsle(hs, W) {
  const { nx, ny, x0, z0, step } = W; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step, r = ISL.ring(x, z); if (r > 1.25) continue; const k = j * nx + i; hs[k] = r < 1.1 ? (h => h > -.6 ? h + .75 : h)(land(x - ISL.x, z - ISL.z)) : lerp(-9, min(hs[k], -2), sm(1.1, 1.25, r)); }
  for (let i = W.trees.length; i--;) if (ISL.ring(W.trees[i][1], W.trees[i][2]) < 1.15) W.trees.splice(i, 1);
}
// 寶庫的土丘：門前整平，門後隆起一座小丘；原本就比較高的山坡保持原樣
export function moldVaults(hs, W) {
  const out = [];
  const { nx, ny, x0, z0, step } = W; for (const [X, Z, Y] of VAULT) {
    for (let j = max(0, Math.floor((Z - 34 - z0) / step)); j <= min(ny - 1, (Z + 14 - z0) / step); j++) for (let i = max(0, Math.floor((X - 24 - x0) / step)); i <= min(nx - 1, (X + 24 - x0) / step); i++) {
      const dx = x0 + i * step - X, dz = z0 + j * step - Z, k = j * nx + i, a = abs(dx), f = sm(8, 4.6, a) * sm(12, 5, dz) * sm(-9, -6, dz); hs[k] = lerp(hs[k], Y - .05, f);
      const s = a < 4.4 ? 2.7 : 1, n = 1 + .10 * sin(dx * .7 + X) * cos(dz * .5) , m = 6.4 * sm(15.5, 5, hypot(dx, max(0, -dz - 8) * .92)) * sm(s, s + 2.4, -dz) * n; hs[k] = max(hs[k], Y - .3 + m); if (a < 4.4 && dz > -2.7) hs[k] = min(hs[k], Y - .05); }
    for (let i = W.trees.length; i--;) { const t = W.trees[i], a = t[1] - X, b = t[2] - Z; if (abs(a) < 11 && b > -20 && b < 13) { out.push([t[1], t[2], 2.2]); W.trees.splice(i, 1); } } if (W.rocks) for (let i = W.rocks.length; i--;) { const t = W.rocks[i], a = t[1] - X, b = t[3] - Z; if (abs(a) < 13 && b > -22 && b < 12) { out.push([t[1], t[3], 2 + 9 * t[5]]); W.rocks.splice(i, 1); } }
  }
  return out;   // 搬走的東西，碰撞圖也要清掉
}
// 三座小型地牢的入口：門前整平、後面堆高接回山坡
const EARTH = { mine: [11.6, 8, 8, 'rgba(116,92,62,.9)'], sluice: [6.4, 15, 15, 'rgba(112,106,84,.82)'], crypt: [7.0, 9, 9, 'rgba(150,140,116,.85)'] };
export function moldNooks(hs, W) {
  const out = [], { nx, ny, x0, z0, step } = W; for (const k_ in NOOK) {
    const [X, Z, Y, d] = NOOK[k_], [H, wl, wr] = EARTH[k_]; for (let j = max(0, Math.floor((Z - 36 - z0) / step)); j <= min(ny - 1, (Z + 36 - z0) / step); j++) for (let i = max(0, Math.floor((X - 26 - x0) / step)); i <= min(nx - 1, (X + 26 - x0) / step); i++) {
      const dx = (x0 + i * step - X) * -d, dz = (z0 + j * step - Z) * -d, k = j * nx + i, a = abs(dx), f = sm(dx < 0 ? wl : wr, 4.8, a) * (k_ === 'sluice' ? sm(17 + 1.6 * sin(dx * .55), 8, hypot(dx, max(0, dz) * 1.25)) : sm(13, 6, dz)) * sm(-9, -6, dz); hs[k] = lerp(hs[k], Y - .05, f);
      const s = a < 4.6 ? 2.7 : k_ === 'sluice' && a < 10.6 ? 2.2 : 1, n = 1 + .10 * sin(dx * .7 + X) * cos(dz * .5), m = H * sm(16.5, 5.5, hypot(dx, max(0, -dz - 8) * .92)) * sm(s, s + 2.4, -dz) * n; hs[k] = k_ === 'sluice' ? lerp(hs[k], max(hs[k], Y - .3 + m), sm(0, .8, m)) : max(hs[k], Y - .3 + m); if (a < 4.6 && dz > -2.7) hs[k] = min(hs[k], Y - .05); }
    for (let i = W.trees.length; i--;) { const t = W.trees[i], a = (t[1] - X) * -d, b = (t[2] - Z) * -d; if (abs(a) < 12 && b > -20 && b < 14) { out.push([t[1], t[2], 2.2]); W.trees.splice(i, 1); } } if (W.rocks) for (let i = W.rocks.length; i--;) { const t = W.rocks[i], a = (t[1] - X) * -d, b = (t[3] - Z) * -d; if (abs(a) < 13 && b > -22 && b < 13) { out.push([t[1], t[3], 2 + 9 * t[5]]); W.rocks.splice(i, 1); } }
  }
  // 風車崖的柵欄在坑口上方往內退一點，木樁才不會插到坡下
  { const [X] = NOOK.mine, L = []; (W.fence ?? []).forEach((p, i) => { if (p[1] < -86 && abs(p[0] - X) < 18) { out.push([p[0], p[1], 1.6]); p[1] += 5.2 * sm(18, 7, abs(p[0] - X)); L.push(i); } }); for (const i of L) { const p = W.fence[i], q = W.fence[i + 1] ?? p; for (let t = 0; t < 1; t += .2) out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t), .75, 60]); } } return out;
}
// 地面的底色：島上改成灰綠的墓土
export function tintIsle(im, W) {
  const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d'); g.drawImage(im, 0, 0); g.translate((ISL.cx - W.x0) / (W.dw * W.cell) * w, (ISL.cz - W.z0) / (W.dh * W.cell) * h); g.scale(150 / (W.dw * W.cell) * w, 125 / (W.dh * W.cell) * h); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1.12); f.addColorStop(0, 'rgba(84,90,76,.9)'); f.addColorStop(.8, 'rgba(88,92,80,.88)'); f.addColorStop(.93, 'rgba(84,88,82,.8)'); f.addColorStop(1, 'rgba(84,88,82,0)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1.12, 0, 7); g.fill();
  for (const k in NOOK) { const [X, Z, , d] = NOOK[k]; g.setTransform(w / (W.dw * W.cell), 0, 0, h / (W.dh * W.cell), (X - W.x0) / (W.dw * W.cell) * w, (Z - d * 5 - W.z0) / (W.dh * W.cell) * h); g.scale(5.2, 10.5); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, EARTH[k][3]); q.addColorStop(.45, EARTH[k][3]); q.addColorStop(1, EARTH[k][3].replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); } return c;
}
// 遠遠看得到的東西：墓門、枯樹、墓碑、倒掉的大棋子，外面罩一圈灰霧
export function buildIsle(scene) {
  const o = new T.Group(); o.position.set(ISL.x, 0, ISL.z); scene.add(o); let sd = 7; const r = (a = 1, b) => { sd = sd * 16807 % 2147483647; const v = sd / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const M4 = T.Matrix4, V = T.Vector3, Q = T.Quaternion, eu = new T.Euler(), box = [], cyl = [], put = (l, x, y, z, w, h, d, rx, ry, rz, c) => l.push([new M4().compose(new V(x, y, z), new Q().setFromEuler(eu.set(rx, ry, rz)), new V(w, h, d)), c]), B = (x, y, z, w, h, d, c = 0x8b9290) => put(box, x, y, z, w, h, d, 0, 0, 0, c);
  for (const i of [-1, 1]) { B(i * 10, 6.7, 55.3, 14, 17.4, 3.4); B(i * 21, 4.2, 55.2, 8, 12.4, 2.8); B(i * 28.5, 1.5, 55.1, 7, 7, 2.2); for (const x of [4.6, 10.4, 16]) B(i * x, 6.6, 57.6, 1.7, 14, 1.5, 0xa2a8a4); for (const j of [-1, 1]) B(124 + i * 7.2, 3, j * 7.2, 1.5, 9, 1.5, 0xa2a8a4); B(124 + i * 6.5, 2, 0, 1, 10, 14); }
  B(0, 10.7, 55.3, 6, 9.4, 3.4); B(0, 3, 55, 6, 6, 1, 0x1b1f20); B(0, 15, 57.2, 36, 1.4, 4, 0xa2a8a4); B(0, 16.4, 56.6, 31, 1.4, 3); B(124, 7.5, 0, 16.4, 1, 16.4, 0xa2a8a4); B(124, 8.6, 0, 13, 1.4, 13); B(124, 9.8, 0, 9, 1.2, 9, 0xa2a8a4);
  for (let i = 0; i < 260; i++) { const x = r(-90, 190), z = r(-50, 178); if (isle(x, z) > .86 || abs(x) < 35 && z < 62 || hypot(x - 124, z) < 17 || abs(x) < 5 && z < 90) continue; const h = r(1.3, 2.3); put(box, x, land(x, z) + h / 2 - .3, z, r(.9, 1.5), h + .4, .36, r(-.14, .14), r(-.3, .3), r(-.1, .1), 0x7d8480); }
  const up = new V(0, 1, 0), br = (p, d, l, w, n) => { const q = p.clone().addScaledVector(d, l); cyl.push([new M4().compose(p.clone().add(q).multiplyScalar(.5), new Q().setFromUnitVectors(up, d), new V(w, l * 1.06, w)), 0x47423c]); if (n) for (let i = 0; i < 2 + (n > 2); i++) br(q, d.clone().add(new V(r(-.8, .8), r(-.1, .5), r(-.8, .8))).normalize(), l * r(.6, .82), w * .62, n - 1); };
  for (let i = 0, n = 0; i < 300 && n < 30; i++) { const x = r(-90, 190), z = r(-55, 178), s = r(.9, 1.7); if (isle(x, z) > .84 || abs(x) < 36 && z < 66 || hypot(x - 124, z) < 20) continue; n++; br(new V(x, land(x, z) - .5, z), new V(r(-.15, .15), 1, r(-.15, .15)).normalize(), 3.4 * s, .34 * s, 3); }
  const im = (g, l) => { const m = new T.InstancedMesh(g, new T.MeshLambertMaterial(), l.length), c = new T.Color(); l.forEach(([a, b], i) => { m.setMatrixAt(i, a); m.setColorAt(i, c.set(b)); }); m.computeBoundingSphere(); m.castShadow = false; o.add(m); }; im(new T.BoxGeometry(1, 1, 1), box); im(new T.CylinderGeometry(.42, .5, 1, 6), cyl);
  // 倒掉的大國王與騎士台座
  const st = new T.MeshLambertMaterial({ color: 0x868d8a }), king = new T.LatheGeometry([[0, 0], [2.6, 0], [2.8, .5], [2.3, 1.2], [1.5, 2.4], [1, 5], [.95, 7.4], [1.9, 7.9], [1.9, 8.3], [1.1, 8.6], [1.6, 9.8], [1.9, 10.8], [.6, 11.4], [0, 11.5]].map(q => new T.Vector2(...q)), 20); for (const [x, z, a, b, s] of [[-52, 92, .28, .1, 1.1], [62, 132, -.1, .22, 1.3], [96, 96, 1.35, .4, 1.2], [44, 20, .12, -.2, 1.25], [150, 70, -.24, .12, 1]]) { const m = new T.Mesh(king, st); m.position.set(x, land(x, z) - .6, z); m.rotation.set(a, r(6.28), b); m.scale.setScalar(s); o.add(m); }
  // 灰霧
  const A = new Float32Array(128 * 128); for (let i = 0; i < 26; i++) { const a = r(6.28), q = r(26), x = 64 + cos(a) * q, y = 64 + sin(a) * q * .7, R = r(14, 34); for (let j = 0; j < 128; j++) for (let k = 0; k < 128; k++) { const e = .16 * max(0, 1 - hypot(k + .5 - x, j + .5 - y) / R); if (e) A[j * 128 + k] += e * (1 - A[j * 128 + k]); } }
  const tx = tex(A, 1, null, 128), fog = [], N = 64; for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, color: 0x9aa4a5, transparent: true, depthWrite: false, opacity: 0, fog: false })), a = i * 2.39996, q = .3 + .72 * Math.sqrt((i + .5) / N), w = r(70, 120); s.scale.set(w, w * .34, 1); s.position.set(50 + cos(a) * 150 * q, r(3, 15), 60 + sin(a) * 125 * q); s.b = [s.position.x, r(6.28), r(.34, .62)]; s.renderOrder = 6; fog.push(s); o.add(s); }
  let t = 0; return (dt, p, lum, fogC) => { const d = hypot(p.x - ISL.cx, p.z - ISL.cz); o.visible = d < 640; if (!o.visible) return; t += dt; for (const s of fog) { const q = hypot(p.x - ISL.x - s.position.x, p.y - s.position.y, p.z - ISL.z - s.position.z); s.position.x = s.b[0] + sin(t * .07 + s.b[1]) * 9; s.material.opacity = s.b[2] * sm(18, 70, q); s.material.color.setRGB(.33, .38, .385).lerp(fogC, 1 - lum); } };
}
