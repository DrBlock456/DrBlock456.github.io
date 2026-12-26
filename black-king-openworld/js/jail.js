// 南境大監牢的外觀：斷崖上的兩層石堡，四座角塔、後方的瞭望塔、門樓、吊籠和囚犯的墓地
import * as T from './three.js?v=0a2ba99c';
import { scene, W, gm, lam, groundY, DYN } from './world.js?v=0a2ba99c';
import { S } from './state.js?v=0a2ba99c';
import { front, masonry } from './north.js?v=0a2ba99c';
import { torches, LAMPS, iron, stele, ivy } from './deco.js?v=0a2ba99c';
import { mouth } from './pit.js?v=0a2ba99c';
import * as F from './fx.js?v=0a2ba99c';
let root, bea; const TAU = Math.PI * 2, BW = 2.05, H = 1.12;
export const GRAVES = Array.from({ length: 15 }, (_, i) => [366 + (i % 5) * 7.2, 1866 + Math.floor(i / 5) * 11, i]), GIB = [[327, 1757, 0.9], [309, 1772, -0.7]];
export function buildJail(K) {
  const m = mouth('jail'), o = root = new T.Group(); o.position.set(m.x, m.y, m.z); o.rotation.y = Math.PI; scene.add(o); K.all.push(o); o.userData.far = 1;
  let sd = 11; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = [], IR = [], DK = [], D1 = 0x7d7667, D2 = 0x6d6759, TR = 0x938a76;
  front(o, 8.6, 13.4, 3.1, 18.5, null, 0.8);
  // 一面牆：從 (x0,z0) 到 (x1,z1)，外側朝 (nx,nz)
  const wall = (x0, z0, x1, z1, nx, nz, y0, y1, win = []) => {
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, ry = Math.atan2(nx, nz), P = (s, y, t, w, h, d, c) => L.push([x0 + ux * s + nx * t, y, z0 + uz * s + nz * t, w, h, d, ry, c]);
    const n = Math.round((y1 - y0) / H), hh = (y1 - y0) / n; for (let j = 0; j < n; j++) { const y = y0 + (j + 0.5) * hh; for (let s = (j & 1) ? -BW / 2 : 0; s < l; s += BW) { let a = Math.max(0, s), b = Math.min(l, s + BW); for (const [c, wy, ww, wh] of win) if (Math.abs(y - wy) < wh / 2 + hh * 0.2) { if (a < c && b > c - ww / 2 && a < c - ww / 2 + 0.01) b = Math.min(b, Math.max(a, c - ww / 2)); else if (b > c && a < c + ww / 2) a = Math.max(a, c + ww / 2); else if (a >= c - ww / 2 && b <= c + ww / 2) b = a; } if (b - a > 0.15) P((a + b) / 2, y, r() * 0.13, b - a - 0.03, hh * 0.985, 1.3, j < 3 ? D2 : undefined); } }
    // 腰線、牆垛和垛口下的石托
    for (let s = 0.95; s < l; s += 1.9) { P(Math.min(s, l - 0.95), y1 + 0.18, 0.2, 1.88, 0.42, 1.75, TR); if (s + 0.2 < l) P(s, y1 + 1.0, 0.42, 1.05, 1.3, 0.8); } for (let s = 0.6; s < l; s += 1.05) P(s, y1 - 0.22, 0.75, 0.36, 0.44, 0.7, TR);
    for (const [c, wy, ww, wh] of win) { const cx = x0 + ux * c, cz = z0 + uz * c; DK.push([cx - nx * 0.25, wy, cz - nz * 0.25, ww + 0.4, wh + 0.5, 0.2, ry]); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * ww / 4; IR.push([cx + ux * q + nx * 0.42, wy, cz + uz * q + nz * 0.42, 0.075, wh + 0.2, 0.075, ry]); } for (const q of [-0.22, 0.22]) IR.push([cx + nx * 0.42, wy + q * wh, cz + nz * 0.42, ww + 0.1, 0.07, 0.1, ry]); P(c, wy - wh / 2 - 0.14, 0.32, ww + 0.7, 0.3, 1.2, TR); P(c, wy + wh / 2 + 0.2, 0.28, ww + 0.9, 0.42, 1.2, TR); }
  };
  const tower = (cx, cz, R, y0, y1, slit = 6) => { const n = Math.round(TAU * R / 1.75), rows = Math.round((y1 - y0) / H); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = (i + (j & 1) * 0.5) / n * TAU, k = R * (1 + 0.13 * Math.max(0, 1 - j / 6)) + r() * 0.08; L.push([cx + Math.sin(a) * k, y0 + (j + 0.5) * H, cz + Math.cos(a) * k, TAU * k / n + 0.06, H * 0.985, 1.1, a, j < 4 ? D2 : undefined]); }
    const yt = y0 + rows * H, n2 = Math.round(TAU * (R + 0.5) / 1.9); for (let i = 0; i < n2; i++) { const a = i / n2 * TAU; L.push([cx + Math.sin(a) * (R + 0.38), yt - 0.1, cz + Math.cos(a) * (R + 0.38), TAU * (R + 0.9) / n2, 0.5, 1.5, a, TR], [cx + Math.sin(a) * (R + 0.62), yt + 0.72, cz + Math.cos(a) * (R + 0.62), 1.05, 1.2, 0.75, a]); } for (let i = 0; i < n2 * 2; i++) { const a = i / n2 * Math.PI; L.push([cx + Math.sin(a) * (R + 0.62), yt - 0.55, cz + Math.cos(a) * (R + 0.62), 0.34, 0.55, 0.62, a, TR]); }
    for (let y = y0 + 5; y < yt - 3; y += slit) for (const a of [0.6, 2.7, 4.5]) DK.push([cx + Math.sin(a) * (R + 0.52), y, cz + Math.cos(a) * (R + 0.52), 0.3, 1.7, 0.16, a]); return yt; };
  const X = 20, Z0 = -0.4, Z1 = -40.4, Y0 = -3.4, Y1 = 12.4, wn = (l, y, n) => Array.from({ length: n }, (_, i) => [l * (i + 0.5) / n, y, 1.5, 1.7]);
  for (const s of [-1, 1]) wall(s * 11.2, Z0, s * X, Z0, 0, 1, Y0, Y1, [[3.6, 7.2, 1.5, 1.7]]);
  wall(-X, Z1, X, Z1, 0, -1, Y0, Y1, wn(40, 7.2, 5)); for (const s of [-1, 1]) wall(s * X, Z0, s * X, Z1, s, 0, Y0, Y1, wn(40, 7.2, 5));
  // 扶壁：一階一階往上收
  for (const s of [-1, 1]) for (const z of [-12.4, -28.4]) for (let j = 0; j < 9; j++) { const d = 2.9 - Math.floor(j / 3) * 0.75; L.push([s * (X + d / 2 + 0.3), Y0 + (j + 0.5) * 1.3, z, d, 1.28, 2.3 - Math.floor(j / 3) * 0.2, 0, j % 3 === 2 ? TR : undefined]); }
  // 上層
  const UX = 13.5, U0 = -8.5, U1 = -33, V0 = 12.2, V1 = 22.6; for (const [a, b, c, d, e, f] of [[-UX, U0, UX, U0, 0, 1], [-UX, U1, UX, U1, 0, -1], [-UX, U0, -UX, U1, -1, 0], [UX, U0, UX, U1, 1, 0]]) { const l = Math.hypot(c - a, d - b); wall(a, b, c, d, e, f, V0, V1, wn(l, 17.6, l > 25 ? 5 : 4)); }
  for (const x of [-X, X]) for (const z of [-1.6, -39.2]) tower(x, z, 4.4, Y0, 18.2); const top = tower(7.2, -28, 4.2, 20, 37.5, 7);
  o.add(masonry(L, undefined, 0.74));
  const dark = new T.MeshLambertMaterial({ color: 0x0b0908 }), roof = K.RK(0x6e675a, 0.02, 0), cap = (R, x, y, z) => { const c = new T.Mesh(new T.CylinderGeometry(R, R, 0.5, 22), roof); c.position.set(x, y, z); c.receiveShadow = true; o.add(c); };
  K.box(o, roof, 0, Y1 - 0.5, (Z0 + Z1) / 2 - 1, X * 2 - 0.6, 0.6, 38.2); K.box(o, roof, 0, V1 - 0.4, (U0 + U1) / 2, UX * 2 - 0.4, 0.6, 24); for (const x of [-X, X]) for (const z of [-1.6, -39.2]) cap(4.6, x, 17.9, z); cap(4.4, 7.2, top - 0.6, -28);
  for (const [l, mt] of [[IR, iron], [DK, dark]]) { const q = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mt, l.length), M4 = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); l.forEach(([x, y, z, w, h, d, ry], i) => q.setMatrixAt(i, M4.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(up, ry), new T.Vector3(w, h, d)))); q.computeBoundingSphere(); o.add(q); }
  // 門樓：刻字、火把
  const nm = new T.Mesh(new T.PlaneGeometry(1.3, 1.3), K.glyph('獄')); nm.position.set(0, 8.6, 1.66); K.box(o, K.wood(0x3e2c1c), 0, 8.6, 1.52, 1.5, 1.5, 0.22); o.add(nm);
  const t = [[-3.9, 3.3, 2.1, 1.25], [3.9, 3.3, 2.1, 1.25]]; torches(o, t); for (const [x, y, z] of t) { K.box(o, iron, x, y - 0.05, z - 0.45, 0.1, 0.1, 0.9); K.box(o, iron, x, y - 0.4, z - 0.6, 0.08, 0.7, 0.08); const [a, b] = [m.x - x, m.z - z]; (LAMPS).push?.([a, m.y + y + 0.7, b]); }
  ivy(o, [[-15.2, 9.5, 0.9, 5.5, 0, 1], [-14.7, 10.4, 0.92, 4.2, 0, 1], [16.4, 6, 0.9, 4, 0, 1]]);
  // 門樓旁的兩具吊籠，掛在牆上伸出來的橫樑
  const wd = K.wood(0x4c3420), hang = (p, x, y, z, l) => { const c = new T.Mesh(gm('cage'), lam('cage')); c.scale.setScalar(0.024); c.position.set(x, y - l - 2.45, z); c.castShadow = true; p.add(c); for (let i = 0; i < l / 0.22; i++) { const k = new T.Mesh(ring, iron); k.position.set(x, y - 0.12 - i * 0.22, z); k.rotation.y = i % 2 * 1.571; p.add(k); } }, ring = new T.TorusGeometry(0.1, 0.028, 5, 10).scale(1, 1.4, 1);
  for (const s of [-1, 1]) { K.box(o, wd, s * 16.6, 10.6, 1.9, 0.34, 0.34, 3.6); const b = K.box(o, wd, s * 16.6, 9.7, 1.3, 0.24, 0.24, 2.2); b.rotation.x = -0.8; hang(o, s * 16.6, 10.45, 3.3, 1.5); }
  // 路旁的吊架
  for (const [px, py, a] of GIB) { const x = (px - 1200) * 0.6, z = (py - 1400) * 0.6, y = groundY(x, z), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = a; K.box(g, wd, 0, 2.7, 0, 0.4, 7, 0.4); K.box(g, wd, 0.95, 6.05, 0, 2.7, 0.32, 0.32); const b = K.box(g, wd, 0.55, 5.4, 0, 1.5, 0.22, 0.22); b.rotation.z = -0.8; hang(g, 1.9, 5.9, 0, 0.9); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, s = K.box(g, roof, Math.sin(q) * 0.5, 0.05, Math.cos(q) * 0.5, 0.5, 0.5, 0.5); s.rotation.set(q, q * 2, 0); } scene.add(g); K.all.push(g); DYN.push({ x, z, r: 0.55, h: 99, on: true }); }
  // 墓地
  const st = stele(), sm = K.RK(0x8b8576, 0.3, 0.6), so = new T.InstancedMesh(st, sm, GRAVES.length), mo = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), K.RK(0x6b5a40, 0.5, 0.9), GRAVES.length), M4 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(); GRAVES.forEach(([px, py, i]) => { const x = (px - 1200) * 0.6, z = (py - 1400) * 0.6, y = Math.min(groundY(x + 0.4, z), groundY(x - 0.4, z)) - 0.12, s = 0.52 + 0.12 * Math.sin(i * 5.1); so.setMatrixAt(i, M4.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(0.07 * Math.sin(i * 3), Math.PI + 0.13 * Math.sin(i * 7), 0.09 * Math.sin(i * 11))), new T.Vector3(s, s, s * 1.4))); const zz = z - 1.35; mo.setMatrixAt(i, M4.compose(new T.Vector3(x, Math.min(groundY(x, zz), groundY(x, zz - 0.8)) - 0.12, zz), Q.identity(), new T.Vector3(0.62, 0.36, 1.15))); DYN.push({ x, z, r: 0.42, h: y + 1.2, on: true }); }); so.castShadow = mo.receiveShadow = so.receiveShadow = true; so.computeBoundingSphere(); mo.computeBoundingSphere(); scene.add(so, mo);
  bea = new T.Vector3(m.x - 7.2, m.y + top + 0.6, m.z + 28);
}
// 瞭望塔頂的烽火
export function stepJail(dt, P) { if (!bea || W.void || Math.hypot(P.x - bea.x, P.z - bea.z) > 260) return; const n = Math.random(); if (n < dt * 26) F.glow.add({ x: bea.x + F.R(-0.8, 0.8), y: bea.y, z: bea.z + F.R(-0.8, 0.8), vy: F.R(2, 4.5), vx: F.R(-0.3, 0.8), s: F.R(1.1, 2.2), gs: -0.8, l: F.R(0.6, 1.1), c: [1, 0.66, 0.24], c2: [1, 0.22, 0.03], k: 1, a: 0.85 }); void S; }
