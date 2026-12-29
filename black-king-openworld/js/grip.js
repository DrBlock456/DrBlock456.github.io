// 雙手持重武器：每一格同時算出兩隻手、兩個手肘和腰的位置。
// 照人體關節的限制：握柄和前臂的夾角 40～100 度（手腕左右偏）、前臂翻轉各 70 度以內、手肘不反折；
// 兩隻前臂、手臂和身體、武器和頭肩手臂都不能互相穿過去。
let L1 = 36, L2 = 33, T0 = -0.62, T1 = 0.62, RA = 0; const GL = 11, SY = 139, RD = Math.PI / 180;
const BR = [[0, 45], [8, 42], [16, 37], [24, 33], [40, 29], [56, 27], [72, 23], [96, 21], [124, 23], [140, 25], [154, 24], [164, 17], [190, 17], [204, 19], [212, 9], [226, 8]];
const v3 = () => new Float64Array(3), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const set = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; }, cp = (o, a) => set(o, a[0], a[1], a[2]), mad = (o, a, b, k) => set(o, a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k), sub = (o, a, b) => mad(o, a, b, -1);
const cross = (o, a, b) => set(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]), len = a => Math.sqrt(dot(a, a)), norm = o => { const l = len(o) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return l; };
const perp = (o, a, d) => mad(o, a, d, -dot(a, d));
const qv = (o, q, x, y, z) => { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return set(o, x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx); };
const qm = (o, a, b) => { const [x, y, z, w] = a, [X, Y, Z, W] = b; o[0] = w * X + x * W + y * Z - z * Y; o[1] = w * Y - x * Z + y * W + z * X; o[2] = w * Z + x * Y - y * X + z * W; o[3] = w * W - x * X - y * Y - z * Z; return o; };
const qr = (o, x, y, z) => { const a = Math.hypot(x, y, z), s = a > 1e-6 ? Math.sin(a / 2) / a : 0.5; o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = Math.cos(a / 2); return o; };
const arm = () => ({ s: v3(), e: v3(), w: v3(), h: v3(), f: v3(), p: v3(), g: v3(), D: v3(), l: 0, th: 0, ph: 0, sn: 0, ed: 0 });
const t1 = v3(), t2 = v3(), t3 = v3(), t4 = v3(), a1 = v3(), a2 = v3(), q1 = new Float64Array(4), q2 = new Float64Array(4);
// 兩線段的距離
function seg(a, b, c, d) {
  sub(a1, b, a); sub(a2, d, c); const wx = a[0] - c[0], wy = a[1] - c[1], wz = a[2] - c[2], A = dot(a1, a1), B = dot(a1, a2), C = dot(a2, a2), E = a1[0] * wx + a1[1] * wy + a1[2] * wz, F = a2[0] * wx + a2[1] * wy + a2[2] * wz, q = A * C - B * B;
  let s = q > 1e-6 ? clamp((B * F - C * E) / q, 0, 1) : 0; const t = clamp((B * s + F) / (C || 1), 0, 1); s = clamp((B * t - E) / (A || 1), 0, 1); return Math.hypot(wx + a1[0] * s - a2[0] * t, wy + a1[1] * s - a2[1] * t, wz + a1[2] * s - a2[2] * t);
}
const pt = (p, a, b) => { sub(a1, b, a); const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((a1[0] * x + a1[1] * y + a1[2] * z) / (dot(a1, a1) || 1), 0, 1); return Math.hypot(x - a1[0] * t, y - a1[1] * t, z - a1[2] * t); };
// 碰進身體（一根粗細會變的柱子）多深
function bodyPen(p, m) { const y = p[1]; if (y <= 0 || y >= 226) return 0; let i = 1; while (i < 15 && BR[i][0] < y) i++; const u = BR[i - 1], v = BR[i], r = u[1] + (v[1] - u[1]) * (y - u[0]) / (v[0] - u[0]) + m; return Math.max(0, r - Math.hypot(p[0], p[2])); }
const padPen = (p, i, m) => Math.max(0, 20 + m - Math.hypot(p[0] - (i ? 33 : -33), p[1] - 136, p[2]));
export const A = [arm(), arm()], B = [arm(), arm()];
// 一隻手臂：握點 g、柄的方向 d、手肘往哪邊 pole
function ik(o, i, g, d, pole, ed) {
  cp(o.g, g); set(o.s, i ? 30 : -30, SY, 1); sub(o.f, g, o.s); norm(o.f);
  for (let n = 0; n < 3; n++) {
    const k = dot(o.f, d); mad(o.h, o.f, d, -k); if (norm(o.h) < 1e-3) set(o.h, 0, -1, 0); cross(t1, d, o.h); o.ed = Math.atan2(dot(ed, t1), dot(ed, o.h)); { const m = i ? 0.35 : 0.6, x = m * Math.tanh(o.ed / m) * (Math.abs(o.ed) > 2.2 ? Math.max(0, (3.1 - Math.abs(o.ed)) / 0.9) : 1), c = Math.cos(x), s = Math.sin(x); set(o.h, o.h[0] * c + t1[0] * s, o.h[1] * c + t1[1] * s, o.h[2] * c + t1[2] * s); } mad(o.h, o.h, d, clamp(k * 0.9, T0, T1)); norm(o.h); mad(o.w, g, o.h, -GL);
    set(o.s, i ? 30 : -30, SY, 1); if (RA && n) { const u = clamp((o.e[1] - SY + 24) / 40, 0, 1); o.s[1] += 5.5 * u * u * (3 - 2 * u); o.s[2] += 3 * u; } sub(o.D, o.w, o.s); let l = len(o.D); if (l > 44) { mad(o.s, o.s, o.D, Math.min(6, (l - 44) * 0.28) / l); sub(o.D, o.w, o.s); l = len(o.D); } o.l = l; norm(o.D); l = clamp(l, 12, L1 + L2 - 0.3);
    perp(o.p, pole, o.D); if (norm(o.p) < 1e-3) { set(t1, 0, -1, -0.3); perp(o.p, t1, o.D); norm(o.p); } const ca = (L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    mad(o.e, o.s, o.D, ca * L1); mad(o.e, o.e, o.p, sa * L1); mad(o.w, o.s, o.D, l); sub(o.f, o.w, o.e); norm(o.f);
  }
  // 手腕：柄和前臂的夾角；前臂翻轉：拇指那一側離中立位置多少
  o.th = Math.acos(clamp(dot(o.f, d), -1, 1)); perp(t1, o.p, o.f); norm(t1); perp(t2, d, o.f); const s = len(t2); cross(t3, t1, t2); o.ph = Math.atan2(dot(t3, o.f), -dot(t1, t2)); o.sn = s; return o;
}
// 各武器的設定：v2 = 新的手肘／手腕規則（手臂長 8%、肩膀跟著手肘抬、握柄斜放在掌心）
const use = w => { const n = w.v2; L1 = n ? 38.6 : 36; L2 = n ? 35.4 : 33; T0 = n ? -0.04 : -0.62; T1 = n ? 0.5 : 0.62; RA = n ? 1 : 0; LIM.lo = (n ? 46 : 42) * RD; LIM.hi = (n ? 94 : 98) * RD; };
export const LIM = { lo: 42 * RD, hi: 98 * RD, ph: 62 * RD };
// 誤差清單：越接近 0 越自然
let nr = 0; const N = 9, R0 = new Float64Array(320), R1 = new Float64Array(320), J = new Float64Array(320 * N);
const h = v3(), q = new Float64Array(4), d = v3(), gl = v3(), P = v3(), pl = [v3(), v3()], ed = v3(), S = [v3(), v3()];
function pose(T, w, x, a) {
  qm(q1, qr(q2, x[3], x[4], x[5]), T.q); qm(q, qr(q2, 0, -x[6], 0), q1); const c = Math.cos(x[6]), s = Math.sin(x[6]), X = T.h[0] + x[0], Z = T.h[2] + x[2]; set(h, X * c - Z * s, T.h[1] + x[1], Z * c + X * s); qv(d, q, 0, 0, 1); qv(ed, q, 0, -1, 0); mad(gl, h, d, w.t);
  for (let i = 0; i < 2; i++) { const u = w.pole[i]; const o = a[i]; sub(t1, i ? gl : h, S[i]); norm(t1); perp(pl[i], u, t1); norm(pl[i]); cross(t2, t1, pl[i]); const cc = Math.cos(x[7 + i]), ss = Math.sin(x[7 + i]); set(pl[i], pl[i][0] * cc + t2[0] * ss, pl[i][1] * cc + t2[1] * ss, pl[i][2] * cc + t2[2] * ss); ik(o, i, i ? gl : h, d, pl[i], ed); }
}
function resid(T, w, x, x0, R, a) {
  use(w); pose(T, w, x, a); const one = w.one, v2 = w.v2; let n = 0; const K = T.lock, add = v => { R[n++] = v; }, lim = (v, lo, hi, k) => add(v < lo ? (v - lo) * k : v > hi ? (v - hi) * k : 0);
  const kc = 0.05 + 0.08 * K + 0.2 * (T.open || 0), O = T.open || 0, kr = (one ? 0.7 + 0.5 * K : 0.9 + 3 * K) * (1 - 0.55 * O) * (1 + 1.2 * (T.auth || 0)); for (let i = 0; i < 3; i++) add(x[i] * kc); for (let i = 3; i < 6; i++) add(x[i] * kr); add(x[6] * (one ? 3 : 0.9)); lim(x[6], -0.8, 0.8, 8);
  for (let i = 0; i < 9; i++) add((x[i] - x0[i]) * (i < 3 ? (v2 ? 0.09 : 0.05) : v2 ? 1.7 : 1.1) * w.kt * (1 - 0.7 * (T.auth || 0)));
  for (let i = 0; i < (one ? 1 : 2); i++) {
    const o = a[i], sx = i ? 1 : -1; if (v2) lim(o.l, 30, L1 + L2 - 3.2, 1.1); else lim(o.l, 27, 65.5, 0.5); lim(o.th, LIM.lo - 9 * RD * Math.max(O, 1.4 * (T.auth || 0)), LIM.hi, v2 ? 16 : 9); if (v2) add((o.th - T.th) * (1.3 - 0.8 * O)); else add((o.th - 72 * RD) * 0.5); { const k = clamp(o.sn * 2, 0, 1); lim(o.ph, -LIM.ph, LIM.ph, 5 * k); add(o.ph * 0.35 * k); }
    lim(o.ed, i ? -1.4 : -0.8, i ? 1.4 : 0.8, i ? 0.8 : 2);
    // 手肘自然往下、往外
    if (v2) { const e = T.el[i]; perp(t1, e, o.D); const m = len(t1); if (m > 0.2) for (let j = 0; j < 3; j++) add((o.p[j] - t1[j] / m) * (1.1 + 1.3 * O) * m); else { add(0); add(0); add(0); } lim(o.p[1], -2, 0.85, 4); lim(o.p[0] * sx, -0.3, 2, 3); }
    else { set(t1, 0.45 * sx, -0.85, -0.28); add((1 - dot(o.p, t1)) * 0.8); lim(o.p[1], -2, 0.25, 4); lim(o.p[0] * sx, -0.35, 2, 3); }
    for (let k = 0; k < 4; k++) { const u = k * 0.33; set(P, o.e[0] + (o.w[0] - o.e[0]) * u, o.e[1] + (o.w[1] - o.e[1]) * u, o.e[2] + (o.w[2] - o.e[2]) * u); add(bodyPen(P, 8.5) * 0.6); } add(bodyPen(o.g, 8) * 0.4); add(padPen(o.g, i, 7) * 0.3); add(padPen(o.g, 1 - i, 7) * 0.3); add(padPen(o.w, 1 - i, 5) * 0.3); add(padPen(o.w, i, 4) * 0.3);
  }
  const r = a[0], l = a[1]; if (!one) { add(Math.max(0, 18.5 - seg(r.e, r.w, l.e, l.w)) * 0.8); add(Math.max(0, 18 - seg(r.e, r.w, l.w, l.g)) * 0.7); add(Math.max(0, 18 - seg(r.w, r.g, l.e, l.w)) * 0.7); add(Math.max(0, 20.5 - seg(r.s, r.e, l.e, l.w)) * 0.3); add(Math.max(0, 20.5 - seg(l.s, l.e, r.e, r.w)) * 0.3);
  // 柄尾、柄身不碰前臂；武器不碰頭、肩、手臂
  mad(t4, h, d, w.lo); add(Math.max(0, 11.5 - seg(gl, t4, r.e, r.w)) * 0.4); add(Math.max(0, 9 - seg(gl, t4, l.e, l.w) - (w.t - w.lo < 9 ? 9 : 0)) * 0.2); } else { mad(t4, h, d, w.lo); add(Math.max(0, bodyPen(t4, 2)) * 0.5); }
  let low = 9; for (const p of w.pts) {
    qv(P, q, p[0], p[1], p[2]); P[0] += h[0]; P[1] += h[1]; P[2] += h[2]; const b = Math.max(bodyPen(P, P[1] > 150 ? 2 : 0), padPen(P, 0, -1), padPen(P, 1, 1)); let m = 0; if (p[2] > 13) m = one ? Math.max(0, 9 - Math.min(pt(P, r.s, r.e), pt(P, r.e, r.w))) : Math.max(0, 10 - Math.min(pt(P, l.e, l.w), pt(P, l.w, l.g), pt(P, l.s, l.e), pt(P, r.s, r.e), pt(P, r.e, r.w)));
    add(b * 0.6); add(m * 0.5); if (T.m) { const y = T.m[0] * P[0] + T.m[1] * P[1] + T.m[2] * P[2] + T.m[3], g = T.fl; if (y < low) low = y; add(y < g ? (y - g) * 105 * 0.12 : 0); }
  }
  // 砸地的那一刻，最低點的高度要跟原本的動作一樣，判定才會準
  add(T.m && T.dip !== undefined ? K * T.pin * (low - T.dip) * 105 * 0.16 : 0);
  nr = n; return R;
}
const Hm = new Float64Array(N * N), gv = new Float64Array(N), xs = new Float64Array(N), xt = new Float64Array(N);
function solveLin() { for (let i = 0; i < N; i++) { const p = Hm[i * N + i] || 1e-9; for (let j = i + 1; j < N; j++) { const f = Hm[j * N + i] / p; if (!f) continue; for (let k = i; k < N; k++) Hm[j * N + k] -= f * Hm[i * N + k]; gv[j] -= f * gv[i]; } } for (let i = N - 1; i >= 0; i--) { let v = gv[i]; for (let k = i + 1; k < N; k++) v -= Hm[i * N + k] * xs[k]; xs[i] = v / Hm[i * N + i]; } }
const sq = R => { let s = 0; for (let i = 0; i < nr; i++) s += R[i] * R[i]; return s; };
export const mk = () => ({ x: new Float64Array(N), x0: new Float64Array(N), on: 0, mu: 0.05, off: new Float64Array(N), wait: 0 });
export const wp = (t, lo, pts) => ({ t, lo, pts, kt: 1, pole: [new Float64Array([-0.45, -0.85, -0.28]), new Float64Array([0.45, -0.85, -0.28])] });
set(S[0], -30, SY, 1); set(S[1], 30, SY, 1);
// T：想要的姿勢 { h, q, lock 接近打擊點 0~1, m 世界高度, fl 地面高 }；M：上一格的修正量
function descend(T, w, M, dt, it) {
  const x = M.x; if (!M.on) { if (!M.keep) x.fill(0); w.kt = 0; } else w.kt = clamp(0.35 / (dt * 60), 0.1, 1.4); M.x0.set(x); let c = sq(resid(T, w, x, M.x0, R0, A)); it ||= M.on ? (T.auth ? 12 : 4) : 30; M.on = 1;
  for (let n = 0; n < it; n++) {
    for (let j = 0; j < N; j++) { const s = j < 3 ? 0.05 : 0.002, o = x[j]; x[j] = o + s; resid(T, w, x, M.x0, R1, B); x[j] = o; for (let i = 0; i < nr; i++) J[i * N + j] = (R1[i] - R0[i]) / s; }
    let ok = 0; for (let tr = 0; tr < 4 && !ok; tr++) {
      Hm.fill(0); gv.fill(0); for (let i = 0; i < nr; i++) { const r = R0[i]; for (let j = 0; j < N; j++) { const a = J[i * N + j]; if (!a) continue; gv[j] -= a * r; for (let k = 0; k < N; k++) Hm[j * N + k] += a * J[i * N + k]; } } for (let j = 0; j < N; j++) Hm[j * N + j] *= 1 + M.mu, Hm[j * N + j] += 1e-6; solveLin();
      for (let j = 0; j < N; j++) xt[j] = x[j] + clamp(xs[j], j < 3 ? -8 : -0.35, j < 3 ? 8 : 0.35); const e = sq(resid(T, w, xt, M.x0, R1, B)); if (e < c) { ok = c - e > 1e-4 * c ? 1 : 2; c = e; x.set(xt); M.mu = Math.max(1e-3, M.mu * 0.4); } else M.mu = Math.min(50, M.mu * 4);
    }
    resid(T, w, x, M.x0, R0, A); if (ok !== 1) break;
  }
  return M.c = c;
}
// 卡在不自然的姿勢時，換幾個起點重算；找到更好的就平滑移過去，不跳格
const M2 = mk(), xv = new Float64Array(N), SEED = [[-0.35, 0.8, 0.5], [0.45, 0.6, 0.66], [-0.75, 0.45, 0.5]];
export function solve(T, w, M, dt) {
  const was = M.on; if (!was) M.off.fill(0); let c = descend(T, w, M, dt); M.wait -= dt;
  if (c > 9 + 51 * (T.auth || 0) && M.wait <= 0) { M.wait = 0.08; for (const g of SEED) { M2.on = 0; qv(t1, T.q, 0, 0, 1); set(t2, ...g); norm(t2); cross(t3, t1, t2); const s = norm(t3), a = Math.acos(clamp(dot(t1, t2), -1, 1)); M2.x.fill(0); for (let i = 0; i < 3; i++) M2.x[3 + i] = t3[i] * a; M2.keep = 1; const e = descend(T, w, M2, dt, 14); if (e < c * 0.55) { if (was) for (let i = 0; i < N; i++) M.off[i] += M.x[i] - M2.x[i]; M.x.set(M2.x); M.mu = 0.05; c = e; } } }
  // 蓄力時腰、手、手肘每格能動的量有上限，超過的留到後面幾格慢慢補
  if (was && w.v2 && T.wind) for (let i = 0; i < N; i++) { const m = (i < 3 ? 3.2 : 0.075) * dt * 60, v = M.x[i] - M.x0[i]; if (Math.abs(v) > m) M.off[i] -= v - Math.sign(v) * m; }
  use(w); const E = Math.exp(-(w.v2 && T.wind ? 9 : 9) * dt); for (let i = 0; i < N; i++) { M.off[i] *= E; xv[i] = M.x[i] + M.off[i]; } pose(T, w, xv, A); return { h, q, d, gl, dw: xv[6], arms: A, c };
}
export const why = (T, w, M) => { resid(T, w, M.x, M.x0, R0, A); return [...R0.slice(0, nr)]; };
// 單手動作 → 雙手動作：手留在胸前走弧線，多出來的轉動交給武器和腰
export function front(T) {
  const x = T.h[0], z = T.h[2], r = Math.hypot(x, z), a = Math.atan2(x, z), b = Math.abs(a) > 2.4 ? (a > 0 ? 2.4 : -2.4) : a, n = -0.08 + 0.62 * Math.tanh(b / 0.95), m = Math.max(40, Math.min(r, 62 + 0.1 * Math.max(0, r - 62)));
  T.h[0] = Math.sin(n) * m; T.h[2] = Math.cos(n) * m; return T;
}

// 武器外形：每 14 公分取上下左右四個最外側的點
export function outline(P, t) {
  const zs = P.map(p => p[2]), lo = Math.min(...zs), hi = Math.max(...zs), pts = [], st = Math.max(14, (hi - 14) / 9);
  for (let z = 14; z <= hi + st / 2; z += st) { const g = P.filter(p => Math.abs(p[2] - z) <= st / 2); if (g.length) for (const [i, k] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const b = g.reduce((a, p) => p[i] * k > a[i] * k ? p : a); if (!pts.some(q => Math.hypot(q[0] - b[0], q[1] - b[1], q[2] - b[2]) < 6)) pts.push(b); } }
  return wp(t, lo, pts);
}

// 檢查用：各部位實際穿進去多深（公分；上臂半徑 11、前臂 9、拳頭 9、柄 3.5）
export function depth(R_, w) {
  const [r, l] = R_.arms, D = { 前臂互碰: 18 - seg(r.e, r.w, l.e, l.w), 拳碰前臂: Math.max(17.5 - seg(r.e, r.w, l.w, l.g), 17.5 - seg(r.w, r.g, l.e, l.w)), 上臂碰前臂: Math.max(20 - seg(r.s, r.e, l.e, l.w), 20 - seg(l.s, l.e, r.e, r.w)), 手臂碰身體: 0, 武器碰手臂: 0, 武器碰頭身: 0, 手碰頭身: 0 };
  for (const o of [r, l]) { for (let k = 0; k < 5; k++) { const u = k / 4; set(P, o.e[0] + (o.w[0] - o.e[0]) * u, o.e[1] + (o.w[1] - o.e[1]) * u, o.e[2] + (o.w[2] - o.e[2]) * u); D.手臂碰身體 = Math.max(D.手臂碰身體, bodyPen(P, 8)); } D.手碰頭身 = Math.max(D.手碰頭身, bodyPen(o.g, 8)); }
  for (const p of w.pts) { qv(P, R_.q, p[0], p[1], p[2]); P[0] += R_.h[0]; P[1] += R_.h[1]; P[2] += R_.h[2]; D.武器碰頭身 = Math.max(D.武器碰頭身, bodyPen(P, 0), padPen(P, 0, 0), padPen(P, 1, 0)); if (p[2] > 13) D.武器碰手臂 = Math.max(D.武器碰手臂, 9 - Math.min(pt(P, l.e, l.w), pt(P, l.w, l.g), pt(P, r.e, r.w)), 11 - Math.min(pt(P, l.s, l.e), pt(P, r.s, r.e))); }
  return D;
}

export const arms = () => [L1, L2];
export function lowest(T, w) { let m = 9; for (const p of w.pts) { qv(P, T.q, p[0], p[1], p[2]); m = Math.min(m, T.m[0] * (P[0] + T.h[0]) + T.m[1] * (P[1] + T.h[1]) + T.m[2] * (P[2] + T.h[2]) + T.m[3]); } return m; }

// 不求解：手、武器、手肘方向都給定，只算手臂怎麼彎
const x0_ = new Float64Array(N);
export function direct(h0, q0, w, e) { use(w); const k = w.pole[0], a = k[0], b = k[1], c = k[2]; set(k, e[0], e[1], e[2]); pose({ h: h0, q: q0 }, w, x0_, A); set(k, a, b, c); return { h, q, d, gl, dw: 0, arms: A, c: 0 }; }
