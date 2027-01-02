// 永夜之都的實體：直接拿畫面上的模型當碰撞，屋頂、邊框、柱子看得到就碰得到
// 先把所有的面分到 8 公尺的大格子；走到附近才把那一格整理成 2 公尺的小格子
import { SOL, near, floor, min, max, abs, hypot, sqrt, clamp } from './night_kit.js?v=ea5849b7';
const BIG = 8, FC = 2, NF = 4, Y0 = -16, NY = 32, OFF = 64, NX = 128, SKIP = /^(glass|glass2|glassb|saint|dark|rose|flame|blue|pool|star)$/;
let src = null, head = null, list = null; const cache = new Map();
const key = (i, j, k) => ((i + OFF) * NX + j + OFF) * NY + k, okc = (i, j, k) => i >= -OFF && i < OFF && j >= -OFF && j < OFF && k >= 0 && k < NY;
export function load(root, mats) {
  if (src) return; src = []; const name = new Map(Object.entries(mats).map(([k, m]) => [m, k]));
  for (const m of root.children) { if (!m.isMesh || m.material.colorWrite === false) continue; const n = name.get(m.material); if (n && SKIP.test(n)) continue; const A = m.geometry.attributes.position; let p = A.array, ix = m.geometry.index?.array; m.updateMatrix(); if (!n || ix) { const e = m.matrix.elements, c = ix ? ix.length : A.count, q = new Float32Array(c * 3); for (let i = 0; i < c; i++) { const v = ix ? ix[i] : i, x = A.getX(v), y = A.getY(v), z = A.getZ(v); q[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; q[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; q[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } p = q; } src.push({ p, cloth: n === 'cloth' }); }
  head = new Int32Array(NX * NX * NY + 1); const each = f => src.forEach(({ p }, s) => { for (let i = 0, t = 0; i < p.length; i += 9, t++) { const x0 = floor(min(p[i], p[i + 3], p[i + 6]) / BIG), x1 = floor(max(p[i], p[i + 3], p[i + 6]) / BIG), z0 = floor(min(p[i + 2], p[i + 5], p[i + 8]) / BIG), z1 = floor(max(p[i + 2], p[i + 5], p[i + 8]) / BIG), y0 = floor((min(p[i + 1], p[i + 4], p[i + 7]) - Y0) / BIG), y1 = floor((max(p[i + 1], p[i + 4], p[i + 7]) - Y0) / BIG); for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) for (let c = y0; c <= y1; c++) if (okc(a, b, c)) f(key(a, b, c), s * 1048576 + t); } });
  each(k => head[k + 1]++); for (let i = 0; i < head.length - 1; i++) head[i + 1] += head[i]; list = new Uint32Array(head[head.length - 1]); const at = head.slice(); each((k, id) => { list[at[k]++] = id; });
}
// 一格：頂點、朝上的程度、上下範圍，加上小格子的索引
function chunk(i, j, k) {
  const K = key(i, j, k); let c = cache.get(K); if (c !== undefined) return c; const a = head[K], n = head[K + 1] - a; if (!n) { cache.set(K, null); return null; }
  const V = new Float32Array(n * 9), N = new Float32Array(n), S = new Float32Array(n), lo = new Float32Array(n), hi = new Float32Array(n), B = new Int32Array(n * 6), H = new Int32Array(NF * NF * NF + 1), O = [i * BIG, k * BIG + Y0, j * BIG], RP = SOL.filter(s => s.f && !s.r && s.x1 > O[0] - 8 && s.x0 < O[0] + 16 && s.z1 > O[2] - 8 && s.z0 < O[2] + 16); let m = 0;
  for (let q = 0; q < n; q++) { const id = list[a + q], s = src[floor(id / 1048576)], o = (id % 1048576) * 9, p = s.p; const ax = p[o], ay = p[o + 1], az = p[o + 2], ux = p[o + 3] - ax, uy = p[o + 4] - ay, uz = p[o + 5] - az, vx = p[o + 6] - ax, vy = p[o + 7] - ay, vz = p[o + 8] - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = hypot(nx, ny, nz); if (l < 1e-6 || s.cloth && ny / l < .35) continue;
    for (let e = 0; e < 9; e++) V[m * 9 + e] = p[o + e]; N[m] = ny / l; S[m] = RP.some(s => { for (let e = 0; e < 9; e += 3) { const X = p[o + e], Z = p[o + e + 2]; if (X < s.x0 - .03 || X > s.x1 + .03 || Z < s.z0 - .03 || Z > s.z1 + .03) return false; const h = s.f(X, Z); if (p[o + e + 1] > h + .32 || p[o + e + 1] < s.b - .1 || s.th && p[o + e + 1] < h - s.th - .5) return false; } return true; }) ? 1 : 0; /* 樓梯的台階：左右和正面交給斜坡判定 */ lo[m] = min(ay, ay + uy, ay + vy); hi[m] = max(ay, ay + uy, ay + vy); for (let d = 0; d < 3; d++) { const x = d === 0 ? 0 : d === 1 ? 1 : 2, u = p[o + x], v = p[o + 3 + x], w = p[o + 6 + x]; B[m * 6 + d * 2] = clamp(floor((min(u, v, w) - O[x]) / FC), 0, NF - 1); B[m * 6 + d * 2 + 1] = clamp(floor((max(u, v, w) - O[x]) / FC), 0, NF - 1); } m++; }
  const each = f => { for (let q = 0; q < m; q++) for (let x = B[q * 6]; x <= B[q * 6 + 1]; x++) for (let y = B[q * 6 + 2]; y <= B[q * 6 + 3]; y++) for (let z = B[q * 6 + 4]; z <= B[q * 6 + 5]; z++) f((x * NF + z) * NF + y, q); };
  each(h => H[h + 1]++); for (let h = 0; h < NF * NF * NF; h++) H[h + 1] += H[h]; const L = new Int32Array(H[NF * NF * NF]), w = H.slice(); each((h, q) => { L[w[h]++] = q; }); c = { V, N, S, lo, hi, H, L }; cache.set(K, c); return c;
}
// 走過附近的每一個面（同一格可能重複，不影響結果）
function visit(x, z, r, y0, y1, f) {
  if (!src) return; const a0 = floor((x - r) / FC), a1 = floor((x + r) / FC), b0 = floor((z - r) / FC), b1 = floor((z + r) / FC), c0 = floor((y0 - Y0) / FC), c1 = floor((y1 - Y0) / FC);
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) for (let c = c1; c >= c0; c--) { const i = floor(a / NF), j = floor(b / NF), k = floor(c / NF); if (!okc(i, j, k)) continue; const C = chunk(i, j, k); if (!C) continue; const h = ((a - i * NF) * NF + b - j * NF) * NF + c - k * NF; for (let q = C.H[h]; q < C.H[h + 1]; q++) { const t = C.L[q]; if (C.hi[t] < y0 || C.lo[t] > y1) continue; if (f(C, t)) return true; } }
  return false;
}
// 從上面看，離 (x,z) 最近的點：px pz 位置、pd 距離、pl ph 那裡的高度範圍
let px = 0, pz = 0, pd = 0, pl = 0, ph = 0;
function flat(C, t, x, z) { // 斜面、平面
  const V = C.V, o = t * 9, ax = V[o], ay = V[o + 1], az = V[o + 2], bx = V[o + 3], by = V[o + 4], bz = V[o + 5], cx = V[o + 6], cy = V[o + 7], cz = V[o + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
  if (u >= 0 && v >= 0 && w >= 0) { px = x; pz = z; pd = 0; pl = ph = u * ay + v * by + w * cy; return; } pd = 1e9; for (let e = 0; e < 3; e++) { const i = o + e * 3, j = o + (e + 1) % 3 * 3, ex = V[j] - V[i], ez = V[j + 2] - V[i + 2], k = clamp(((x - V[i]) * ex + (z - V[i + 2]) * ez) / (ex * ex + ez * ez || 1), 0, 1), qx = V[i] + ex * k, qz = V[i + 2] + ez * k, D = hypot(x - qx, z - qz); if (D < pd) { pd = D; px = qx; pz = qz; pl = ph = V[i + 1] + (V[j + 1] - V[i + 1]) * k; } } }
function wall(C, t, x, z) { // 直立的面
  const V = C.V, o = t * 9; let i = o, j = o + 3, m = -1; for (let e = 0; e < 3; e++) { const a = o + e * 3, b = o + (e + 1) % 3 * 3, l = (V[a] - V[b]) ** 2 + (V[a + 2] - V[b + 2]) ** 2; if (l > m) { m = l; i = a; j = b; } } pd = 1e9; if (m < 1e-6) return; const k = clamp(((x - V[i]) * (V[j] - V[i]) + (z - V[i + 2]) * (V[j + 2] - V[i + 2])) / m, 0, 1); px = V[i] + (V[j] - V[i]) * k; pz = V[i + 2] + (V[j + 2] - V[i + 2]) * k; pd = hypot(x - px, z - pz); let h = 3 * o + 9; h = o + ((i - o) / 3 + (j - o) / 3 === 1 ? 6 : (i - o) / 3 + (j - o) / 3 === 2 ? 3 : 0);
  const kc = ((V[h] - V[i]) * (V[j] - V[i]) + (V[h + 2] - V[i + 2]) * (V[j + 2] - V[i + 2])) / m, y1 = V[i + 1] + (V[j + 1] - V[i + 1]) * k, y2 = k <= kc ? (kc > 1e-5 ? V[i + 1] + (V[h + 1] - V[i + 1]) * k / kc : V[h + 1]) : (kc < 1 - 1e-5 ? V[h + 1] + (V[j + 1] - V[h + 1]) * (k - kc) / (1 - kc) : V[h + 1]); pl = min(y1, y2); ph = max(y1, y2); }
const FL = .57, VT = .08; // 比 55 度緩的能走；更陡的當牆；垂直的算牆面
export const steep = { x: 0, z: 0 }; // 腳下太陡時，往下坡的方向
export function under(x, y, z, r) {
  let h = -1e9; const f = (C, t) => { const n = C.N[t]; if (n < VT || C.hi[t] <= h) return; flat(C, t, x, z); if (pd < (n < FL ? .01 : r) && ph <= y && ph > h) { h = ph; if (n < .42) { const V = C.V, o = t * 9, ux = V[o + 3] - V[o], uy = V[o + 4] - V[o + 1], uz = V[o + 5] - V[o + 2], vx = V[o + 6] - V[o], vy = V[o + 7] - V[o + 1], vz = V[o + 8] - V[o + 2], nx = uy * vz - uz * vy, nz = ux * vy - uy * vx, l = hypot(nx, nz) || 1; steep.x = nx / l; steep.z = nz / l; } else steep.x = steep.z = 0; } };
  steep.x = steep.z = 0; for (let a = y; a > -8 && a > y - 80; a -= 8) { visit(x, z, r, a - 8, a, f); if (h > a - 8) break; } return h;
}
// 卡進去多深（0＝沒碰到）；push 是該往哪邊推開
export const push = { x: 0, z: 0 };
export function depth(x, y, z, r, H = 1.75, st = .62) {
  let d = 0; const a = y + st, b = y + H, hit = (q, X, Z) => { if (r - q > d) { d = r - q; push.x = q > 1e-4 ? (x - X) / q : 0; push.z = q > 1e-4 ? (z - Z) / q : 0; } };
  near(x, z, r, (s, t) => { if (t > a && (s.f && s.th ? t - s.th : s.b) < b) { if (s.r) { const l = hypot(x - s.cx, z - s.cz) || 1; hit(max(0, l - s.r), s.cx + (x - s.cx) / l * s.r, s.cz + (z - s.cz) / l * s.r); } else { const cx = clamp(x, s.x0, s.x1), cz = clamp(z, s.z0, s.z1); hit(hypot(x - cx, z - cz), cx, cz); } } });
  visit(x, z, r, a, b, (C, t) => { if (C.S[t]) return; const n = abs(C.N[t]); if (n < VT) wall(C, t, x, z); else flat(C, t, x, z); if (pd >= r) return; if (ph > a + .001 && pl < b) return void hit(pd, px, pz);
    // 陡坡：往上坡（或斜頂往下）走多遠才會碰到身體
    if (n < VT || n >= FL || C.hi[t] <= a || C.lo[t] >= b) return; const T = sqrt(1 - n * n) / n, up = ph <= a + .001, q = (up ? a - ph : pl - b) / T; if (pd + q >= r) return;
    const V = C.V, o = t * 9, ux = V[o + 3] - V[o], uy = V[o + 4] - V[o + 1], uz = V[o + 5] - V[o + 2], vx = V[o + 6] - V[o], vy = V[o + 7] - V[o + 1], vz = V[o + 8] - V[o + 2], nx = uy * vz - uz * vy, nz = ux * vy - uy * vx, l = (hypot(nx, nz) || 1) * (C.N[t] > 0 ? -1 : 1) * (up ? 1 : -1), X = px + nx / l * q, Z = pz + nz / l * q; hit(hypot(x - X, z - Z), X, Z); }); return d;
}
// 一個點離模型表面有沒有小於 r（鏡頭、視線、箭）
export const touch = (x, y, z, r) => visit(x, z, r, y - r, y + r, (C, t) => { const n = abs(C.N[t]); if (n < VT) { wall(C, t, x, z); return hypot(pd, max(0, pl - y, y - ph)) < r; } flat(C, t, x, z); return hypot(pd, (y - ph) * (pd < .001 ? n : 1)) < r; });
export const stat = () => ({ tris: src?.reduce((a, s) => a + s.p.length / 9, 0), list: list?.length, chunks: [...cache.values()].filter(Boolean).length });
