// 風車高崖的地窖口，和東北海崖上的渡船吊籃
import * as T from './three.js?v=e3ca9328';
import { scene, W, groundY, DYN } from './world.js?v=e3ca9328';
import { S, G } from './state.js?v=e3ca9328';
import { masonry } from './north.js?v=e3ca9328';
import { torches, LAMPS, iron } from './deco.js?v=e3ca9328';
import { mouth, VAULT } from './pit.js?v=e3ca9328';
import * as F from './fx.js?v=e3ca9328';
import { sfx } from './audio.js?v=e3ca9328';
import { keyMesh, crescent } from './trove.js?v=e3ca9328'; import { buildNooks, stepNooks } from './adit.js?v=e3ca9328';
export const FERRY = [344.5, -605];
let K, A, ferry; const D1 = 0x8d8676, D2 = 0x716a5c, TR = 0xa89f8a;
export function buildCellar(k) {
  K = k; A = k.A; const m = mouth('cellar'), o = new T.Group(); o.position.set(m.x, m.y, m.z); scene.add(o); K.all.push(o); const L = []; let sd = 5; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  // 牆：門兩側、兩邊、背後；一半埋在土裡
  const row = (x0, x1, z0, z1, y0, y1) => { const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), l = ax ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(Math.abs(l) / 0.95)), h = Math.round((y1 - y0) / 0.5); for (let j = 0; j < h; j++) for (let i = 0; i < n + (j & 1); i++) { const a = Math.max(0, (i - (j & 1) * 0.5) / n), b = Math.min(1, (i + 1 - (j & 1) * 0.5) / n), c = (a + b) / 2, w = Math.abs(l) * (b - a) - 0.02, y = y0 + (j + 0.5) * (y1 - y0) / h, t = r() * 0.05; L.push(ax ? [x0 + l * c, y, (z0 + z1) / 2 + t, w, 0.49, Math.abs(z1 - z0), 0, j < 2 ? D2 : undefined] : [(x0 + x1) / 2 + t, y, z0 + l * c, Math.abs(x1 - x0), 0.49, w, 0, j < 2 ? D2 : undefined]); } };
  for (const s of [-1, 1]) { row(Math.min(s * 1.42, s * 3.3), Math.max(s * 1.42, s * 3.3), -0.62, 0.1, -0.6, 3.6); row(s * 2.9 - 0.4, s * 2.9 + 0.4, -6.4, -0.6, -0.6, 2.7); L.push([s * 1.62, 1.6, 0.14, 0.52, 3.7, 0.5, 0, TR]); }
  row(-3.3, 3.3, -6.8, -6.1, -0.6, 3.6); L.push([0, 3.78, 0.12, 4.5, 0.62, 0.72, 0, TR], [0, 0.02, 0.75, 3.7, 0.2, 1.9, 0, D1], [0, -0.1, 1.9, 3.1, 0.2, 0.9, 0, D2]);
  for (const z of [-0.26, -6.45]) for (let j = 0; j < 4; j++) { const w = 6.4 - j * 1.65; L.push([0, 4.05 + j * 0.42, z, w, 0.42, 0.7, 0, undefined]); }
  // 石板屋頂
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const u = (i + 0.5) / 6; L.push([s * (3.75 - u * 3.75), 3.02 + u * 2.55 + r() * 0.04, -0.05 - j * 1.02 + (i & 1) * 0.14, 0.92, 0.16, 1.0, 0, [0x5f5d55, 0x6b685e, 0x55534c][(i * 7 + j * 3) % 3], -s * 0.60]); }
  for (let j = 0; j < 8; j++) L.push([0, 5.72, 0.25 - j * 0.95, 0.5, 0.26, 0.93, 0, D1]);
  o.add(masonry(L, undefined, 0.92)); torches(o, [[2.35, 0.05, 1.15, 1.7]]); LAMPS.push([m.x + 2.35, m.y + 1.9, m.z + 1.3]);
  // 門邊的酒桶
  { const st = new T.LatheGeometry([[0, 0], [.40, 0], [.5, .35], [.53, .62], [.5, .9], [.4, 1.24], [.36, 1.2], [0, 1.2]].map(q => new T.Vector2(...q)), 18), wd = K.wood(0x7a5632); for (const [x, z] of [[-2.35, 0.85], [-3.45, 1.0]]) { const g = new T.Group(), b = new T.Mesh(st, wd); b.castShadow = b.receiveShadow = true; g.add(b); for (const [y, q] of [[.16, .47], [.42, .525], [.84, .525], [1.1, .455]]) { const h = new T.Mesh(new T.TorusGeometry(q, 0.026, 6, 22), iron); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); } g.position.set(x, groundY(m.x + x, m.z + z) - m.y - 0.02, z); g.rotation.y = x; o.add(g); DYN.push({ x: m.x + x, z: m.z + z, r: 0.52, h: m.y + 1.2, on: true }); } }
  DYN.push({ x: m.x + 2.35, z: m.z + 1.15, r: 0.4, h: m.y + 2, on: true }, { x: m.x, z: m.z - 3.9, r: 4, hx: 3.35, hz: 2.9, h: 99, on: true }); for (const s of [-1, 1]) DYN.push({ x: m.x + s * 2.38, z: m.z - 0.5, r: 2, hx: 0.92, hz: 0.7, h: 99, on: true });
  moonDoor(m, o, 'cellar'); VAULT.forEach(buildVault); buildNooks(K);
}
// 彎月石門：要用一把黑夜鑰匙，用過就一直開著
const DR = [];
function moonDoor(m, o, id) {
  const g = new T.Group(), st = K.RK(0x6d7084, 0.03, 0), dk = K.RK(0x4b4d60, 0.03, 0), b = (M, x, y, z, w, h, d) => K.box(g, M, x, y, z, w, h, d);
  b(dk, 0, 1.76, 0.1, 2.76, 3.46, 0.16); for (const s of [-1, 1]) b(st, s * 1.2, 1.76, 0.2, 0.32, 3.46, 0.14); for (const y of [0.24, 3.3]) b(st, 0, y, 0.2, 2.1, 0.4, 0.14); for (const y of [0.85, 2.78]) b(iron, 0, y, 0.215, 2.72, 0.13, 0.15);
  { const rv = new T.InstancedMesh(new T.SphereGeometry(0.045, 8, 6), iron, 10), M = new T.Matrix4(); let n = 0; for (const y of [0.85, 2.78]) for (let i = 0; i < 5; i++) rv.setMatrixAt(n++, M.makeTranslation(-1.2 + i * 0.6, y, 0.295)); g.add(rv); }
  // 中央：石圈、銀色彎月、鎖孔
  const at = (q, M, x, y, z) => { const e = new T.Mesh(q, M); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; g.add(e); return e; }, moon = new T.MeshPhongMaterial({ color: 0x9aa0b4, specular: 0xffffff, shininess: 80, emissive: 0x4a5cff, emissiveIntensity: 0.12 });
  at(new T.CylinderGeometry(0.8, 0.84, 0.1, 40).rotateX(Math.PI / 2), st, 0, 1.8, 0.22); at(new T.TorusGeometry(0.8, 0.045, 8, 48), iron, 0, 1.8, 0.265);
  const c = at(crescent(0.56, 0.05, 0.08), moon, 0, 1.8, 0.29); c.rotation.z = 0.5; at(new T.CylinderGeometry(0.15, 0.16, 0.05, 24).rotateX(Math.PI / 2), iron, 0.2, 1.9, 0.29);
  const hole = new T.MeshBasicMaterial({ color: 0x050508 }); at(new T.CircleGeometry(0.05, 18), hole, 0.2, 1.93, 0.317); at(new T.PlaneGeometry(0.04, 0.13), hole, 0.2, 1.86, 0.317);
  o.add(g); const d = { x: m.x, z: m.z + 0.1, r: 1.5, hx: 1.45, hz: 0.22, h: 99, on: true }; DYN.push(d); const dr = { g, d, moon, m, id, t: -1, key: null }; DR.push(dr); m.shut = () => !S.pz[id];
  K.it({ x: m.x, z: m.z + 1.4, r: 2.6, on: () => !S.pz[id], get t() { return S.key > 0 ? '使用黑夜鑰匙' : '查看石門'; }, act() {
    if (!(S.key > 0)) { sfx('gate2'); return G.toast('門上刻著彎月，中間有一個鎖孔。需要「黑夜鑰匙」'); }
    S.key--; S.pz[id] = 1; dr.t = 0; A.store(); const k = dr.key = new T.Group(), q = keyMesh(); q.rotation.x = Math.PI / 2; q.scale.setScalar(1.5); k.add(q); scene.add(k); G.toast(`用掉一把黑夜鑰匙（剩 ${S.key} 把）`);
  } });
}
// 人已經在地窖裡（搭渡船進墓、從另一頭走回來）：門就當作從裡面打開了
G.cellarIn = () => { const dr = DR[0]; if (!dr || S.pz.cellar) return; S.pz.cellar = 1; dr.t = -1; dr.g.visible = dr.d.on = false; };
function stepDoor(dr, dt, P) {
  const { g, d, moon, m, id } = dr;
  if (dr.t < 0 || !S.pz[id]) { if (dr.key) { scene.remove(dr.key); dr.key = null; } dr.t = -1; g.position.y = 0; g.visible = d.on = !S.pz[id]; moon.emissiveIntensity = 0.1 + 0.06 * Math.sin(G.time * 1.6); return; }
  const o = dr.t, t = dr.t += dt, u = (a, b) => { const q = Math.min(1, Math.max(0, (t - a) / (b - a))); return q * q * (3 - 2 * q); }, hit = a => o < a && t >= a, X = m.x + 0.2, Y = m.y + 1.9, Z = m.z + 0.317;
  const k = dr.key; if (k) { const e = u(0, 0.9), i = u(0.9, 1.2); if (hit(0.001) || !dr.p) dr.p = [P.x, P.y + 1.2, P.z]; k.position.set(dr.p[0] + (X - dr.p[0]) * e, dr.p[1] + (Y - dr.p[1]) * e + Math.sin(e * Math.PI) * 0.25, dr.p[2] + (Z + 0.62 - dr.p[2]) * e - i * 0.3); k.rotation.z = u(1.3, 1.7) * Math.PI / 2; if (Math.random() < dt * 40) F.glow.add({ x: k.position.x, y: k.position.y, z: k.position.z + 0.2, vy: 0.2, s: 0.06, l: 0.6, c: [0.6, 0.65, 1] }); if (t > 2.1) { scene.remove(k); dr.key = dr.p = null; F.spark(X, Y, Z + 0.2, 26, [0.6, 0.65, 1], 3.5); } }
  if (hit(1.3)) sfx('gate2'); if (hit(1.75)) { sfx('win'); F.flash(m.x, m.y + 1.8, m.z + 0.6, 1.6, [0.5, 0.55, 1], 0.5, 2); } if (hit(2.3)) sfx('gate2');
  moon.emissiveIntensity = 0.12 + 1.5 * u(1.7, 2.1); const s = Math.min(1, Math.max(0, (t - 2.3) / 2.6)); g.position.y = -3.62 * s * s * (3 - 2 * s) + (s > 0 && s < 1 ? Math.sin(t * 70) * 0.006 : 0);
  if (s > 0 && s < 1) { G.shake = Math.max(G.shake, 0.12); if (Math.random() < dt * 9) F.puff(m.x + (Math.random() - 0.5) * 2.4, m.y + 0.1, m.z + 0.5, 1, { s: 0.5 }); } d.on = s < 0.8; if (s >= 1) { dr.t = -1; g.visible = false; }
}
// 彎月寶庫的外觀：土丘前一面白石門牆，兩側翼牆往下遞減，門楣上掛著這一座的月相
export const PHASE = [0.22, 0.5, 0.74, 1, -1];
export const moonGeo = (r, k, h = 0.05) => { // 月相：k 是亮面的比例，1 是滿月，-1 是蝕月（一圈細環）
  if (k < 0) return new T.TorusGeometry(r * 0.9, r * 0.10, 10, 48); const s = new T.Shape(), N = 40, L = []; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; L.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = N; i >= 0; i--) { const a = -Math.PI / 2 + Math.PI * i / N; L.push([Math.cos(a) * r * (1 - 2 * k), Math.sin(a) * r]); } s.moveTo(...L[0]); for (const q of L.slice(1)) s.lineTo(...q); return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: r * 0.03, bevelThickness: r * 0.03, bevelSegments: 2 }).translate(0, 0, -h / 2); };
function buildVault(_, i) {
  const m = mouth('vault' + i), o = new T.Group(), L = [], W1 = 0xc6cede, W2 = 0xb2bacb, W3 = 0x9fa7b8, W4 = 0xdde4f2; o.position.set(m.x, m.y, m.z); scene.add(o); K.all.push(o); let sd = 11 + i * 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, cl = () => [W1, W2, W3][Math.floor(r() * 3)];
  // 長石條切成一塊塊，石紋才不會被拉長
  const blk = (x, y, z, w, h, d, ry, c) => { const v = [w, h, d], a = v.indexOf(Math.max(...v)), n = Math.max(1, Math.round(v[a] / 0.95)), q = v[a] / n; for (let i = 0; i < n; i++) { const p = [x, y, z], e = [...v]; p[a] += (i + 0.5 - n / 2) * q; e[a] = q - 0.012; if (a !== 2 && e[2] > 1.7) { const k = Math.round(e[2] / 1.0), u = e[2] / k; for (let j = 0; j < k; j++) L.push([p[0], p[1], p[2] + (j + 0.5 - k / 2) * u, e[0], e[1], u - 0.012, ry, c]); } else L.push([...p, ...e, ry, c]); } };
  // 一段石牆：沿 x 從 a 到 b，前緣 z1、後緣 z0，每層錯縫
  const wall = (a, b, z0, z1, y0, y1) => { const h = Math.max(1, Math.round((y1 - y0) / 0.62)), hh = (y1 - y0) / h, n = Math.max(1, Math.round((b - a) / 1.15)); for (let j = 0; j < h; j++) for (let q = 0; q < n + (j & 1); q++) { const u = Math.max(0, (q - (j & 1) * 0.5) / n), v = Math.min(1, (q + 1 - (j & 1) * 0.5) / n); L.push([a + (b - a) * (u + v) / 2, y0 + (j + 0.5) * hh, (z0 + z1) / 2 + r() * 0.05, (b - a) * (v - u) - 0.02, hh - 0.012, z1 - z0, 0, cl()]); } };
  for (const s of [-1, 1]) {
    const w = (a, b, z0, z1, y0, y1) => wall(s > 0 ? a : -b, s > 0 ? b : -a, z0, z1, y0, y1); w(1.42, 3.7, -5.4, 0.1, -0.8, 4.3);
    w(3.7, 5.9, -3.2, -0.15, -1.2, 3.1); w(5.9, 7.9, -3.0, -0.3, -1.6, 2.1); w(7.9, 9.7, -2.8, -0.45, -2.0, 1.1); for (const [a, b, z0, z1, y] of [[3.7, 5.9, -3.3, 0, 3.1], [5.9, 7.9, -3.1, -0.15, 2.1], [7.9, 9.7, -2.9, -0.3, 1.1]]) blk(s * (a + b) / 2, y + 0.14, (z0 + z1) / 2, b - a + 0.1, 0.28, z1 - z0 + 0.14, 0, W4);
    // 門框、壁柱、柱頭
    blk(s * 1.62, 1.62, 0.16, 0.5, 3.6, 0.5, 0, W4); blk(s * 3.25, 1.75, 0.2, 0.8, 5.1, 0.5, 0, W1); L.push([s * 3.25, -0.05, 0.28, 1.05, 0.9, 0.7, 0, W2], [s * 3.25, 4.2, 0.26, 1.05, 0.34, 0.66, 0, W4]);
  }
  wall(-1.42, 1.42, -5.4, 0.05, 3.42, 4.3); blk(0, 3.62, 0.18, 4.0, 0.5, 0.6, 0, W4); blk(0, 4.52, -2.6, 8.1, 0.36, 6.1, 0, W4); blk(0, 4.86, -2.6, 7.3, 0.34, 5.5, 0, W1); blk(0, 0.0, 0.75, 3.7, 0.2, 1.9, 0, W2); blk(0, -0.13, 1.95, 4.3, 0.2, 1.1, 0, W3);
  // 門楣上的半圓石額：一層層往內收
  for (let j = 0; j < 8; j++) { const y = 5.03 + j * 0.27, w = 2 * Math.sqrt(Math.max(0, 2.3 * 2.3 - ((j + 0.5) * 0.27) ** 2)); if (w > 0.4) blk(0, y + 0.135, -0.35, w, 0.265, 0.8, 0, j & 1 ? W2 : W1); }
  for (let j = 0; j < 15; j++) { const a = (j + 0.5) / 15 * Math.PI; L.push([Math.cos(a) * 2.42, 5.03 + Math.sin(a) * 2.42, -0.28, 0.42, 0.515, 1.04, 0, j === 7 ? W4 : j & 1 ? W1 : W4, a]); }
  o.add(masonry(L, undefined, 1.22));
  const sil = new T.MeshPhongMaterial({ color: 0xc8cfe4, specular: 0xffffff, shininess: 90, emissive: 0x5a6cff, emissiveIntensity: 0.22 }), put = (g, M, x, y, z) => { const e = new T.Mesh(g, M); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; o.add(e); return e; };
  put(new T.CylinderGeometry(1.02, 1.06, 0.14, 48).rotateX(Math.PI / 2), K.RK(0x3a4060, 0.02, 0), 0, 6.02, 0.14); put(new T.TorusGeometry(1.03, 0.06, 8, 56), sil, 0, 6.02, 0.2); const mo = put(moonGeo(0.74, PHASE[i]), sil, 0, 6.02, 0.25); mo.rotation.z = PHASE[i] > 0 && PHASE[i] < 1 ? 0.45 : 0;
  // 門前兩座月石燈
  for (const s of [-1, 1]) { const x = s * 3.3, z = 2.6, y = groundY(m.x + x, m.z + z) - m.y; const P_ = []; P_.push([x, y + 0.15, z, 0.95, 0.5, 0.95, 0, W2], [x, y + 0.5, z, 0.7, 0.24, 0.7, 0, W4], [x, y + 1.1, z, 0.42, 1.0, 0.42, 0, W1], [x, y + 1.68, z, 0.72, 0.18, 0.72, 0, W4], [x, y + 2.42, z, 0.76, 0.16, 0.76, 0, W4], [x, y + 2.56, z, 0.46, 0.16, 0.46, 0, W1]); for (const a of [-1, 1]) for (const b of [-1, 1]) P_.push([x + a * 0.26, y + 2.05, z + b * 0.26, 0.1, 0.6, 0.1, 0, W2]); o.add(masonry(P_, undefined, 1.22)); const b = put(new T.SphereGeometry(0.19, 18, 14), new T.MeshBasicMaterial({ color: 0xc4d2ff }), x, y + 2.02, z); b.castShadow = false; DYN.push({ x: m.x + x, z: m.z + z, r: 0.5, h: m.y + 2.6, on: true }); o.userData.lamp = 1; }
  const B = (x, z, hx, hz, h) => DYN.push({ x: m.x + x, z: m.z + z, r: Math.hypot(hx, hz), hx, hz, h: m.y + h, on: true }); DYN.push({ x: m.x, z: m.z - 3.4, r: 4.7, hx: 3.8, hz: 2.4, h: 999, on: true }); for (const s of [-1, 1]) { DYN.push({ x: m.x + s * 2.58, z: m.z - 0.5, r: 2, hx: 1.14, hz: 0.72, h: 999, on: true }); B(s * 4.8, -1.7, 1.15, 1.6, 3.3); B(s * 6.9, -1.7, 1.0, 1.4, 2.3); B(s * 8.8, -1.7, 0.95, 1.25, 1.3); }
  moonDoor(m, o, 'vault' + i);
}
// 渡船吊籃：後期地圖載入以後才蓋
function buildFerry() {
  const [x, z] = FERRY, y = groundY(x, z), o = ferry = new T.Group(); o.position.set(x, y, z); scene.add(o); const L = [], wood = new T.MeshLambertMaterial({ color: 0x5b4027 });
  for (const s of [-1, 1]) { for (let j = 0; j < 6; j++) L.push([0, j * 0.62 - 0.6, s * 2.1, 0.95 - j * 0.05, 0.62, 0.95 - j * 0.05, 0, j < 2 ? D2 : undefined]); L.push([0, 3.0, s * 2.1, 1.15, 0.3, 1.15, 0, TR]); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) L.push([-2.4 + i * 1.25, -0.08, (j - 1.5) * 1.05, 1.22, 0.3, 1.02, 0, (i + j) & 1 ? D1 : TR]); o.add(masonry(L));
  const bx = (w, h, d, X, Y, Z_, m = wood) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(X, Y, Z_); q.castShadow = q.receiveShadow = true; o.add(q); return q; }; bx(0.42, 0.42, 5.4, 0, 3.35, 0); for (const s of [-1, 1]) { bx(5.2, 0.32, 0.32, 2.0, 3.6, s * 0.75); bx(2.0, 0.22, 0.22, 0.95, 2.72, s * 2.05).rotation.z = 0.75; } bx(0.3, 0.3, 1.9, 4.2, 3.6, 0);
  const lk = new T.TorusGeometry(0.07, 0.022, 5, 10); lk.scale(1, 1.5, 1); const ch = new T.InstancedMesh(lk, iron, 44), M = new T.Matrix4(), Q = new T.Quaternion(), e = new T.Euler(); let n = 0; for (const s of [-1, 1]) for (let i = 0; i < 22; i++) { Q.setFromEuler(e.set(0, i & 1 ? 1.57 : 0, 0)); ch.setMatrixAt(n++, M.compose(new T.Vector3(4.2, 3.4 - i * 0.165, s * 0.7), Q, new T.Vector3(1, 1, 1))); } o.add(ch);
  // 吊籃
  const by = -0.5; bx(1.9, 0.14, 1.9, 4.2, by, 0); for (const [a, b, w, d] of [[0, 0.95, 1.9, 0.08], [0, -0.95, 1.9, 0.08], [0.95, 0, 0.08, 1.9]]) for (const h of [0.3, 0.62, 0.94]) bx(w, 0.16, d, 4.2 + a, by + h, b); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.12, 1.15, 0.12, 4.2 + a * 0.93, by + 0.5, b * 0.93); bx(1.9, 0.1, 1.0, 2.75, -0.06, 0).rotation.z = -0.22;
  torches(o, [[0, 3.15, 2.1, 1.3], [0, 3.15, -2.1, 1.3]]); LAMPS.push([x, y + 4.2, z]);
  // 崖底的小船
  const b = new T.Group(), s = new T.Shape(); s.moveTo(-1.1, -2.6); s.quadraticCurveTo(-1.5, 1, 0, 3.4); s.quadraticCurveTo(1.5, 1, 1.1, -2.6); s.lineTo(-1.1, -2.6); const hull = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.1, bevelSegments: 1 }).rotateX(-Math.PI / 2), wood); b.add(hull); const mast = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 3), iron); mast.position.set(0, 1.9, -2.3); b.add(mast); torches(b, [[0, 3.1, -2.3, 1.1]]); b.position.set(x + 34, -0.35, z); b.scale.setScalar(1.3); scene.add(b); K.all.push(b); ferry.boat = b;
  for (const q of [-1, 1]) DYN.push({ x, z: z + q * 2.1, r: 0.62, h: y + 3, on: true }); K.all.push(o);
  G.inter.push({ x: x - 0.6, z, r: 2.6, t: '放下吊籃，搭渡船', on: () => S.stage > 10 && !W.void, act: () => G.ferry() });
}
export function stepCellar(dt, P) { stepNooks(dt); for (const q of DR) stepDoor(q, dt, P); if (!ferry && W.pal && S.stage > 10) buildFerry(); if (ferry) { ferry.visible = ferry.boat.visible = !W.void && S.stage > 10; ferry.boat.position.y = -0.35 + 0.08 * Math.sin(G.time); ferry.boat.rotation.z = 0.03 * Math.sin(G.time * 0.8); } }
