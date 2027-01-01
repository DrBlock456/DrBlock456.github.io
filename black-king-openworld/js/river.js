// 大河與王城城牆：河道比原圖寬、城牆比原圖高，騎馬連跳也過不去
import * as T from './three.js?v=a3b2e58e';
import { NOOK } from './pit.js?v=a3b2e58e';
const { min, max, abs, hypot, floor, ceil } = Math, clamp = (v, a, b) => min(b, max(a, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const WIDE = 50, F = 32, ADD = 9.6, POST = 14.6;   // ADD：橋兩頭各加長多少；POST：橋柱離中心的距離，柱子只移動不拉長
const unStretch = d => { const a = abs(d), e = POST + ADD; return Math.sign(d) * (a > e ? a - ADD : a * POST / e); };
export const longBridge = (g, s) => { g = g.clone(); const p = g.attributes.position, k = (POST + ADD) / POST; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) * s, a = abs(z); p.setZ(i, Math.sign(z) * (a > POST ? a + ADD : a * k) / s); } g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
export const TALL = 1.4;             // 城牆高度倍率
let C = null;                         // 每一行：[x, 舊南岸, 舊北岸, 往南推, 往北推]
const blur = (a, n) => { for (let k = 0; k < n; k++) { const b = a.slice(); for (let i = 0; i < a.length; i++) a[i] = (b[max(0, i - 1)] + 2 * b[i] + b[min(a.length - 1, i + 1)]) / 4; } return a; };
// 新座標 z 對應到原本的哪裡
const src = (c, z) => { const [, s, n, a, b] = c, S = s + a, N = n - b; if (z >= S + F || z <= N - F) return z; if (z > S) { const d = z - S; return s + d + a * sm(0, F, d); } if (z < N) { const d = N - z; return n - d - b * sm(0, F, d); } return n + (z - N) / (S - N) * (s - n); };
export function moldRiver(hs, W, ob, fl) {
  const { nx, ny, x0, z0, step, cell, dw, dh } = W, col = i => hs.subarray ? j => hs[j * nx + i] : 0, i0 = Math.round((W.P.bridge[0] - x0) / step), seg = [];
  const find = (i, q) => { const h = col(i), wet = j => h(j) < 0; let j = -1; for (let d = 0; d < 14 && j < 0; d++) for (const e of [d, -d]) if (wet(q + e)) { j = q + e; break; } if (j < 0) return null; let a = j, b = j; while (a > 0 && wet(a - 1)) a--; while (b < ny - 1 && wet(b + 1)) b++; const at = (p, r) => p + (0 - h(p)) / (h(r) - h(p)) * (r - p); return b - a > 38 ? null : [z0 + at(b, b + 1) * step, z0 + at(a, a - 1) * step, (a + b) >> 1]; };
  for (const d of [1, -1]) { let q = Math.round((W.P.bridge[1] - z0) / step); for (let i = d > 0 ? i0 : i0 - 1; i > 0 && i < nx - 1; i += d) { const r = find(i, q); if (!r) break; seg[i] = r; q = r[2]; } }
  const ids = Object.keys(seg).map(Number), I0 = ids[0], n = ids.length, S = ids.map(i => seg[i][0]), N = ids.map(i => seg[i][1]), mid = blur(S.map((s, i) => (s + N[i]) / 2), 10), A = [], B = [];
  const bx = W.P.bridge[0], sl = NOOK.sluice;
  for (let k = 0; k < n; k++) { const x = x0 + (I0 + k) * step, m = (mid[min(n - 1, k + 2)] - mid[max(0, k - 2)]) / (4 * step), need = max(0, WIDE * hypot(1, m) - (S[k] - N[k])) * sm(0, 5, k), g = sm(24, 40, abs(x - sl[0])) * .5; A.push(need * (1 - g)); B.push(need * g); }
  blur(A, 6); blur(B, 6); for (let k = 0; k < n; k++) { const w = sm(34, 13, abs(x0 + (I0 + k) * step - bx)); A[k] += (ADD - A[k]) * w; B[k] += (ADD - B[k]) * w; } C = ids.map((i, k) => [x0 + i * step, S[k], N[k], A[k], B[k]]); C.x0 = C[0][0]; C.d = step;
  // 有房子、石柱、旗子、營火的地方地面維持原樣
  const keep = [...W.props.filter(q => q[0] !== 'l8w' && q[0] !== 'bridge').map(q => [q[2], q[4], /^l/.test(q[0]) ? 26 : q[0] === 'spr0' ? 8 : 4]), ...W.boards.map(q => [q[0], q[1], q[2] * q[3] / 2 + 3]), ...W.fires.map(q => [q[1], q[2], 5])], old = hs.slice(), bz0 = W.props.find(q => q[0] === 'bridge' && q[4] < 0)[4], ob0 = ob.slice(), fl0 = fl.slice();
  ids.forEach((i, k) => { const c = C[k]; if (c[3] + c[4] < .05) return; for (let j = max(0, floor((c[2] - c[4] - F - z0) / step)); j <= min(ny - 1, ceil((c[1] + c[3] + F - z0) / step)); j++) { const z = z0 + j * step, q = clamp((src(c, z) - z0) / step, 0, ny - 1.001), p = floor(q); let h = old[p * nx + i] * (1 - q + p) + old[(p + 1) * nx + i] * (q - p); const o = old[j * nx + i]; if (o > 1) { let w = 0; for (const [a, b, r] of keep) if (abs(a - c[0]) < r + 9 && abs(b - z) < r + 9) w = max(w, sm(r + 8, r, hypot(a - c[0], b - z))); h += (o - h) * w; } hs[j * nx + i] = h; } });
  const gy = (a, x, z) => { const u = clamp((x - x0) / step, 0, nx - 1.001), v = clamp((z - z0) / step, 0, ny - 1.001), i = floor(u), j = floor(v), f = u - i, g = v - j, k = j * nx + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + nx] * (1 - f) + a[k + nx + 1] * f) * g; }, near = (x, z) => { const c = C[Math.round((x - C.x0) / step)]; return !!c && c[3] + c[4] > .05 && z < c[1] + c[3] + F && z > c[2] - c[4] - F; };
  const gone = (x, z, y = .5) => near(x, z) && gy(hs, x, z) < y && gy(old, x, z) - gy(hs, x, z) > .4, wipe = (x, z, r) => { for (let j = ceil((z - r - z0) / cell); z0 + j * cell < z + r; j++) for (let i = ceil((x - r - x0) / cell); x0 + i * cell < x + r; i++) if (hypot(x0 + i * cell - x, z0 + j * cell - z) < r) ob[j * dw + i] = 0; };
  for (let i = W.trees.length; i--;) { const t = W.trees[i]; if (gone(t[1], t[2], .9)) { wipe(t[1], t[2], 1.6); W.trees.splice(i, 1); } }
  for (let i = W.rocks.length; i--;) { const t = W.rocks[i]; if (!near(t[1], t[3])) continue; const d = gy(hs, t[1], t[3]) - gy(old, t[1], t[3]); if (d < -2.5 || gone(t[1], t[3])) { wipe(t[1], t[3], 1 + 6 * t[5]); W.rocks.splice(i, 1); } else t[2] += d; }
  for (const c of C) if (c[3] + c[4] > .05) for (let i = ceil((c[0] - step / 2 - x0) / cell); x0 + i * cell < c[0] + step / 2; i++) for (let j = ceil((c[2] - c[4] - 8 - z0) / cell); z0 + j * cell < c[1] + c[3] + 8; j++) if (gone(x0 + i * cell, z0 + j * cell, .2)) ob[j * dw + i] = fl[j * dw + i] = 0;
  // 橋面跟著加長
  for (let j = ceil((bz0 - 32 - z0) / cell); z0 + j * cell < bz0 + 32; j++) for (let i = ceil((bx - 7.2 - x0) / cell); x0 + i * cell < bx + 7.2; i++) { const x = x0 + i * cell, z = z0 + j * cell, zo = bz0 + unStretch(z - bz0), k = j * dw + i, q = Math.round((zo - z0) / cell) * dw + i, g0 = gy(old, x, zo), g1 = gy(hs, x, z); fl[k] = fl0[q] ? clamp(Math.round((g0 + fl0[q] * .04 - g1) / .04), 0, 255) : 0; ob[k] = ob0[q] ? clamp(Math.round((g0 + ob0[q] * .1 - g1) / .1), 0, 255) : 0; }
  W.dry = (x, z) => gone(x, z, .8);
  // 城牆：整道都高到踩不上去
  const L = W.props.filter(q => q[0] === 'l8w' || q[0] === 'l8').sort((a, b) => a[2] - b[2]), ends = [L[0], L.at(-1)], pts = [];
  L.forEach(q => { const k = q[0] === 'l8' ? 0 : 19; pts.push([q[2] - Math.cos(q[5]) * k, q[4] + Math.sin(q[5]) * k], [q[2] + Math.cos(q[5]) * k, q[4] - Math.sin(q[5]) * k]); });
  for (let p = 1; p < pts.length; p++) { const [ax, az] = pts[p - 1], [bx_, bz] = pts[p], l = hypot(bx_ - ax, bz - az); if (abs((ax + bx_) / 2 - W.P.city[0]) < 24) continue; for (let t = 0; t <= l; t += .5) for (let v = -7; v <= 7; v += .5) { const x = ax + (bx_ - ax) * t / l - (bz - az) / l * v, z = az + (bz - az) * t / l + (bx_ - ax) / l * v, k = Math.round((z - z0) / cell) * dw + Math.round((x - x0) / cell); if (ob[k] >= 90) ob[k] = 255; } }
  W.wends = ends;
}
// 河面變寬的地方不長草；地面底色跟著河岸一起移
export function dryGrass(g, W) { if (!C) return; g.fillStyle = '#ffff00'; const { cell, x0, z0 } = W; for (const c of C) if (c[3] + c[4] > .05) g.fillRect((c[0] - C.d / 2 - x0) / cell, (c[2] - c[4] - .8 - z0) / cell, C.d / cell + .6, (c[1] - c[2] + c[3] + c[4] + 1.6) / cell); }
export function warpImg(im, W) {
  if (!C) return im; const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d'); g.drawImage(im, 0, 0); const H = W.dh * W.cell, X = (W.dw * W.cell) / w, at = x => { const u = clamp((x - C.x0) / C.d, 0, C.length - 1.001), i = floor(u), f = u - i; return C[i].map((v, k) => v * (1 - f) + C[i + 1][k] * f); };
  for (let i = max(0, ceil((C.x0 - W.x0) / X)); i < w && W.x0 + i * X < C.at(-1)[0]; i++) { const q = at(W.x0 + i * X); if (q[3] + q[4] < .05) continue; const a = q[2] - q[4] - F, b = q[1] + q[3] + F, n = 40; for (let k = 0; k < n; k++) { const u = a + (b - a) * k / n, v = a + (b - a) * (k + 1) / n, s = src(q, u), t = src(q, v), Y = z => (z - W.z0) / H * h; g.drawImage(im, i, Y(s), 1, max(.5, Y(t) - Y(s)), i, Y(u), 1, Y(v) - Y(u) + .6); } }
  return c;
}
// 城牆兩端伸出懸崖，底下的石基一路砌到海裡
export function wallEnds(W, scene, DYN, mat, far) {
  W.wends.forEach((q, i) => {
    const o = i ? 1 : -1, r = q[5], c = Math.cos(r), s = Math.sin(r), y = q[3] + .4, hb = y + 9, g = [];
    const box = (w, h, d, u, yy, bat = 1) => { const b = new T.BoxGeometry(w, h, d, 1, 4, 1), p = b.attributes.position, uv = b.attributes.uv, n = b.attributes.normal; for (let k = 0; k < p.count; k++) { const f = 1 + (bat - 1) * (.5 - p.getY(k) / h); const X = p.getX(k), Z = p.getZ(k); uv.setXY(k, (abs(n.getX(k)) > .5 ? Z : X + u) / 3.4, (p.getY(k) + yy) / 3.4); p.setZ(k, Z * f); if (abs(X) > w / 2 - .01) p.setX(k, X + Math.sign(X) * (f - 1) * d / 2); } b.computeVertexNormals(); b.translate(u, yy, 0); const m = new T.Mesh(b, mat); m.position.set(q[2], 0, q[4]); m.rotation.y = r; m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = 'l8w'; m.userData.R = 720; scene.add(m); far.push(m); };
    box(38, hb, 4.6, -.6, y - hb / 2, 1.5); { const h = y + 8.2, b = new T.CylinderGeometry(4.62, 6, h, 20, 6), p = b.attributes.position, uv = b.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, uv.getX(k) * 9, (p.getY(k) + h / 2) / 3.4); const m = new T.Mesh(b, mat), u = -18.8; m.position.set(q[2] + c * u, y - .2 - h / 2, q[4] - s * u); m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = 'l8w'; m.userData.R = 720; scene.add(m); far.push(m); }
    for (const u of [-5, 8]) box(5, hb - 3, 7.6, u, y - 3 - hb / 2 + 1.5, 1.45);
    for (let u = -19; u <= 19; u += 3.4) DYN.push({ x: q[2] + c * u, z: q[4] - s * u, r: 3.2, h: 99, on: true });
  });
}
