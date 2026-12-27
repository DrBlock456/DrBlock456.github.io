// 王的骨架：把一整塊的模型依部位分給骨頭，讓脖子、翅膀、手腳、披風、武器各自動起來
import * as T from './three.js?v=890ada90';
const V = T.Vector3, D = Math.PI / 180, m1 = new T.Matrix4(), m2 = new T.Matrix4(), e1 = new T.Euler(), q1 = new T.Quaternion(), one = new V(1, 1, 1), v0 = new V(), cache = {};
// 形狀：膠囊 [骨, x,y,z, x,y,z, 半徑] 或盒子 [骨, 'b', x0,y0,z0, x1,y1,z1]；點離哪個形狀最近就歸哪根骨頭
function dist(s, x, y, z) {
  if (s[1] === 'b') { const a = Math.max(s[2] - x, x - s[5]), b = Math.max(s[3] - y, y - s[6]), c = Math.max(s[4] - z, z - s[7]); return a <= 0 && b <= 0 && c <= 0 ? Math.max(a, b, c) : Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)); }
  const dx = s[4] - s[1], dy = s[5] - s[2], dz = s[6] - s[3], l = dx * dx + dy * dy + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - s[1]) * dx + (y - s[2]) * dy + (z - s[3]) * dz) / l)) : 0; return Math.hypot(x - s[1] - dx * t, y - s[2] - dy * t, z - s[3] - dz * t) - s[7];
}
export function skin(g0, def, img) {
  const names = Object.keys(def.B), id = Object.fromEntries(names.map((n, i) => [n, i])), par = names.map(n => id[def.B[n][0]] ?? -1), N = names.length, near = names.map((_, i) => names.map((_, j) => i === j || par[i] === j || par[j] === i || def.near?.some(([a, b]) => id[a] === i && id[b] === j || id[a] === j && id[b] === i)));
  const S = def.S.map(s => [id[s[0]], s.slice(0)]), soft = names.map(n => def.soft?.[n] ?? def.sf ?? 3), P = g0.attributes.position, n = P.count, SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4), lab = new Uint8Array(n), d = new Float32Array(N), I = g0.index.array;
  // 零件本來就分開的（漂浮的棋子、晶石）整塊歸給同一根骨頭
  const f = new Int32Array(n).map((_, i) => i), F = i => { while (f[i] !== i) i = f[i] = f[f[i]]; return i; }, wm = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 20) * 73856093 ^ Math.round(P.getY(i) * 20) * 19349663 ^ Math.round(P.getZ(i) * 20) * 83492791; if (wm.has(k)) f[F(i)] = F(wm.get(k)); else wm.set(k, i); } for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); f[F(I[t + 1])] = a; f[F(I[t + 2])] = F(a); }
  const box = new Map(); for (let i = 0; i < n; i++) { const k = F(i); let b = box.get(k); if (!b) box.set(k, b = { n: 0, c: [0, 0, 0] }); b.n++; b.c[0] += P.getX(i); b.c[1] += P.getY(i); b.c[2] += P.getZ(i); } let big = 0; for (const b of box.values()) { b.c = b.c.map(v => v / b.n); big = Math.max(big, b.n); }
  let col = null; if (def.col && img) { const c = document.createElement('canvas'), k = 512; c.width = c.height = k; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, k, k); const D = x.getImageData(0, 0, k, k).data, U = g0.attributes.uv; col = i => { const o = (Math.min(k - 1, U.getY(i) * k | 0) * k + Math.min(k - 1, U.getX(i) * k | 0)) * 4; return [D[o] / 255, D[o + 1] / 255, D[o + 2] / 255]; }; }
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), b = box.get(F(i)); let w = def.part && b.n < (def.pmax ?? big) ? b.l ??= def.part(b.c, b.n) ?? '' : ''; if (w === 'x') { lab[i] = 255; continue; } if (w) { SI[i * 4] = lab[i] = id[w]; SW[i * 4] = 1; continue; }
    const H = def.w?.(x, y, z, i, g0, b.n, col); if (H === 'x') { lab[i] = 255; continue; } if (H) { H.sort((a, b) => b[1] - a[1]); H.forEach(([k, q], o) => { SI[i * 4 + o] = id[k]; SW[i * 4 + o] = q; }); lab[i] = id[H[0][0]]; continue; }
    d.fill(1e9); for (const [k, s] of S) { const v = dist(s, x, y, z); if (v < d[k]) d[k] = v; } def.fix?.(d, id, x, y, z, i, g0); let k = 0; for (let j = 1; j < N; j++) if (d[j] < d[k]) k = j; lab[i] = k;
    const L = []; for (let j = 0; j < N; j++) if (near[k][j]) { const q = Math.exp(-(d[j] - d[k]) / Math.min(soft[j], soft[k])); if (q > 0.02) L.push([j, q]); } L.sort((a, b) => b[1] - a[1]); L.length = Math.min(4, L.length); const s = L.reduce((a, b) => a + b[1], 0); L.forEach(([j, q], o) => { SI[i * 4 + o] = j; SW[i * 4 + o] = q / s; });
  }
  // 不相鄰的部位之間若還連著面，剪開
  const J = []; for (let t = 0; t < I.length; t += 3) { const a = lab[I[t]], b = lab[I[t + 1]], c = lab[I[t + 2]]; if (a < 255 && b < 255 && c < 255 && near[a][b] && near[b][c] && near[a][c]) J.push(I[t], I[t + 1], I[t + 2]); }
  const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, g0.attributes[k]); g.setAttribute('skinIndex', new T.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(SW, 4)); g.setIndex(new T.BufferAttribute(new I.constructor(J), 1)); g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox; const K = { g, lab, id, par, names, cut: I.length / 3 - J.length / 3 }; return def.build ? def.build(K, g0) : K;
}
export class BRig {
  constructor(key, g0, def, mat, line) {
    const K = this.K = cache[key] ??= skin(g0, def, mat.map?.image), n = K.names.length; this.def = def; this.g0 = g0; this.M = K.names.map(() => new T.Matrix4()); this.P = K.names.map(k => new V(...def.B[k].slice(1, 4))); this.sc = {}; this.ov = {}; this.EU = T.Euler; this.tmp = new T.Matrix4();
    const sk = this.sk = new T.Skeleton(K.names.map(() => new T.Bone()), K.names.map(() => new T.Matrix4())); sk.update = () => { this.M.forEach((m, i) => m.toArray(sk.boneMatrices, i * 16)); if (sk.boneTexture) sk.boneTexture.needsUpdate = true; };
    const mk = m => { const o = new T.SkinnedMesh(K.g, m); o.bindMode = 'detached'; o.bind(sk, new T.Matrix4()); o.frustumCulled = false; o.boundingSphere = K.g.boundingSphere; o.boundingBox = K.g.boundingBox; return o; }; this.m = mk(mat); this.m.castShadow = true; this.o = line && mk(line); this.g = new T.Group(); this.g.add(this.m); if (this.o) this.g.add(this.o); this.cur = {}; this.set({}); void n;
  }
  // 姿勢：{ 骨: [x,y,z 轉幾度, x,y,z 移多少] }，add 是疊上去的呼吸、擺尾
  set(p, add) {
    const { names, par } = this.K; for (let i = 0; i < names.length; i++) { const k = names[i], a = p[k], b = add?.[k], P = this.P[i], M = this.M[i], s = this.sc[k]; const g = j => (a?.[j] || 0) + (b?.[j] || 0); e1.set(g(0) * D, g(1) * D, g(2) * D, 'YXZ'); v0.set(P.x + g(3), P.y + g(4), P.z + g(5)); M.compose(v0, q1.setFromEuler(e1), s === undefined ? one : new V(s, s, s)); m1.makeTranslation(-P.x, -P.y, -P.z); M.multiply(m1); if (par[i] >= 0) M.premultiply(this.M[par[i]]); this.ov[k]?.(M, i); }
  }
  pm(k, x, y, z) { return new V(x, y, z).applyMatrix4(this.M[this.K.id[k]]); }                   // 模型座標
  pt(k, x, y, z) { return this.pm(k, x, y, z).applyMatrix4(this.g.matrixWorld); }                // 世界座標
  // 兩節手臂伸向目標（都在模型座標）；a 上臂、b 前臂、w 手腕原本的位置、h 手肘偏的方向
  ik(a, b, w, t, h) {
    const { id, par } = this.K, i = id[a], j = id[b], Mp = this.M[par[i]] || m2.identity(), S = this.P[i].clone().applyMatrix4(Mp), l1 = this.P[i].distanceTo(this.P[j]), l2 = this.P[j].distanceTo(w), d = t.clone().sub(S); let l = d.length(); const mx = (l1 + l2) * 0.995, k = l > mx ? mx / l : 1; l = Math.max(Math.abs(l1 - l2) + 1, Math.min(l, mx)); d.normalize(); const ca = Math.max(-1, Math.min(1, (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l))), n = h.clone().addScaledVector(d, -h.dot(d)).normalize(), E = S.clone().addScaledVector(d, ca * l1).addScaledVector(n, Math.sqrt(1 - ca * ca) * l1), W = S.clone().addScaledVector(d, l);
    const bs = (u, v) => { const x = u.clone().normalize(), z = new V().crossVectors(x, v).normalize(), y = new V().crossVectors(z, x); return new T.Matrix4().makeBasis(x, y, z); }, r0 = this.P[j].clone().sub(this.P[i]), r1 = w.clone().sub(this.P[j]), c0 = w.clone().sub(this.P[i]), u0 = new V().crossVectors(c0, r0), n0 = new V().crossVectors(u0, c0).normalize();
    const put = (M, o0, o1, a0, a1) => { M.makeTranslation(o1.x, o1.y, o1.z).multiply(bs(a1, n)).multiply(bs(a0, n0).transpose()).multiply(m1.makeTranslation(-o0.x, -o0.y, -o0.z)); }; put(this.M[i], this.P[i], S, r0, E.clone().sub(S)); put(this.M[j], this.P[j], E, r1, W.clone().sub(E)); return k;
  }
  dir(k, x, y, z) { return new V(x, y, z).transformDirection(this.M[this.K.id[k]]); }
  // 讓肩甲跟著上臂轉一部分
  half(p, u, w) { const { id, par } = this.K, i = id[p], A = this.M[par[i]], B = this.M[id[u]], c = this.P[i].clone(), o = c.clone().applyMatrix4(A).lerp(c.clone().applyMatrix4(B), w * 0.35), q = new T.Quaternion().setFromRotationMatrix(A).slerp(q1.setFromRotationMatrix(B), w); this.M[i].compose(o, q, one).multiply(m1.makeTranslation(-c.x, -c.y, -c.z)); }
  // 取出某根骨頭的面，做成獨立的模型（飛出去的翼刃、巨掌）
  piece(k, c = [0, 0, 0]) { const { lab, id } = this.K, g0 = this.g0, w = [].concat(k).map(q => id[q]), I = g0.index.array, J = []; for (let t = 0; t < I.length; t += 3) if (w.includes(lab[I[t]]) && w.includes(lab[I[t + 1]]) && w.includes(lab[I[t + 2]])) J.push(I[t], I[t + 1], I[t + 2]); const re = new Map(), P = [], N = [], U = [], X = J.map(i => { let q = re.get(i); if (q === undefined) { re.set(i, q = re.size); for (let a = 0; a < 3; a++) { P.push(g0.attributes.position.array[i * 3 + a] - c[a]); N.push(g0.attributes.normal.array[i * 3 + a]); } U.push(g0.attributes.uv.array[i * 2], g0.attributes.uv.array[i * 2 + 1]); } return q; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(X); g.computeBoundingSphere(); return g; }
}
// ---- 動作：一段一段 [秒, 姿勢, 緩急]；緩急 1 先慢後快（出手）、2 先快後慢（收勢）、0 兩頭慢 ----
const ez = [u => u * u * (3 - 2 * u), u => u * u * 0.6 + u * 0.4, u => 1 - (1 - u) ** 2.4];
export const mixP = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k], q = b[k], r = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 6; i++) { const x = p?.[i] || 0; r[i] = x + ((q?.[i] || 0) - x) * u; } o[k] = r; } return o; };
export class Anim {
  constructor(poses) { this.Q = poses; this.cur = {}; this.L = null; this.o = {}; }
  play(L, cb) { this.L = L; this.i = 0; this.t = 0; this.from = this.cur; this.cb = cb; this.in(); }
  in() { const s = this.L?.[this.i]; if (s) { this.o = s[3] || {}; this.cb?.(this.o); } }
  stop() { this.L = null; this.o = {}; }
  get on() { return !!this.L; }
  step(dt, rest = {}, rate = 6) {
    if (!this.L) { this.cur = mixP(this.cur, rest, 1 - Math.exp(-rate * dt)); return this.cur; } this.t += dt; let s = this.L[this.i]; while (s && this.t >= s[0]) { const L = this.L; this.t -= s[0]; this.from = this.cur = this.pose(s[1], rest); this.i++; if (L[this.i]) this.in(); if (this.L !== L) return this.cur; s = L[this.i]; } if (!s) { this.stop(); return this.cur; } this.cur = mixP(this.from, this.pose(s[1], rest), ez[s[2] || 0](this.t / s[0])); return this.cur;
  }
  pose(p, rest) { return p === 0 ? rest : typeof p === 'string' ? this.Q[p] : p; }
}
// 左右對調的姿勢
export const mir = p => { const o = {}, sw = k => k.replace(/^x([ABC])$/, 'W$1').replace(/^w([ABC])$/, 'x$1').replace(/^W/, 'w').replace(/([a-z])([LR])$/, (_, a, b) => a + (b === 'L' ? 'R' : 'L')); for (const k in p) { const q = p[k]; o[sw(k)] = [q[0], -q[1] || 0, -q[2] || 0, -q[3] || 0, q[4] || 0, q[5] || 0]; } return o; };
