// 毒龍的身體：原本的模型沒有後腿、尾巴很短。這裡把身體抬高、尾巴拉長成六節，補上後腿、腳爪、尾刃，再重新分配骨頭
import * as T from './three.js?v=4dbbba9e';
const V = T.Vector3, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, cl = x => Math.max(0, Math.min(1, x)), D = Math.PI / 180;
export const UP = 36, BK = 26, TL = 242;
const tz = u => -100 - BK - TL * u, ty = u => 42 - 37 * u + UP * (1 - 0.92 * ss(0, 1, u)), tail = i => [0, ty(i / 6), tz(i / 6)];
export const BONES = {
  hip: [0, 0, 40 + UP, -60 - BK], tor: ['hip', 0, 55 + UP, -55 - BK], t1: ['hip', ...tail(0)], t2: ['t1', ...tail(1)], t3: ['t2', ...tail(2)], t4: ['t3', ...tail(3)], t5: ['t4', ...tail(4)], t6: ['t5', ...tail(5)],
  n1: ['tor', 0, 105 + UP, 50], n2: ['n1', 0, 158 + UP, 88], n3: ['n2', 0, 202 + UP, 78], n4: ['n3', 0, 250 + UP, 68], head: ['n4', 0, 268 + UP, 105], jaw: ['head', 0, 250 + UP, 122],
  fL: ['tor', 42, 118, 12], pL: ['fL', 54, 44, 34], hL: ['pL', 50, 13, 58], fR: ['tor', -40, 118, 38], pR: ['fR', -46, 46, 66], hR: ['pR', -42, 13, 98],
  qL: ['hip', 36, 98, -84], kL: ['qL', 55, 52, -58], aL: ['kL', 54, 30, -106], qR: ['hip', -36, 98, -84], kR: ['qR', -55, 52, -58], aR: ['kR', -54, 30, -106],
  wA: ['tor', 26, 106 + UP, 6], wB: ['wA', 104, 244 + UP, 28], wC: ['wB', 215, 252 + UP, -10], xA: ['tor', -26, 106 + UP, 6], xB: ['xA', -104, 242 + UP, 48], xC: ['xB', -230, 262 + UP, 40]
};
// 腳掌著地的那一點（模型座標），和手腳的骨頭
export const FEET = { hL: ['fL', 'pL', [50, 0, 70], [0.7, -0.33, -0.9]], hR: ['fR', 'pR', [-42, 0, 110], [-0.7, -0.33, -0.9]], aL: ['qL', 'kL', [54, 0, -82], [0.35, 0.1, 1]], aR: ['qR', 'kR', [-54, 0, -82], [-0.35, 0.1, 1]] };
// 原本模型上的點 → 新身體上的 [骨頭, x, y, z]
export function remap(k, x, y, z) {
  if (k[0] === 't' && k !== 'tor' || k === 'hip' && z < -100) { const u = cl((-100 - z) / 110), i = Math.min(5, u * 6 | 0) + 1; return ['t' + i, x, y + UP * (1 - 0.92 * ss(0, 1, u)), tz((-100 - z) / 110)]; }
  if (/^[fp][LR]$/.test(k)) return [k, x, y + UP * cl(y / 82), z]; return [k === 'hip' && Math.abs(x) > 40 ? x > 0 ? 'qL' : 'qR' : k, x, y + UP, z - (/^[wx]/.test(k) ? 0 : BK * ss(10, -50, z))];
}
const SK = [0.858, 0.283, 0.064, 0.085], HN = [0.12, 0.311, 0.14, 0.009];       // 鱗片、角質在貼圖上的位置
export function build(K, g0) {
  const { id, lab } = K, n = g0.attributes.position.count, P0 = g0.attributes.position, wf = g0.attributes.wf, si = K.g.attributes.skinIndex.array, sw = K.g.attributes.skinWeight.array, nm = K.names, P = [], N = [], U = [], SI = [], SW = [], I = [], LB = [];
  const put = L => { if (!L.some(q => q[1] > 0.004)) L = [['hip', 1]]; const a = L.filter(q => q[1] > 0.004).sort((p, q) => q[1] - p[1]).slice(0, 4), s = a.reduce((p, q) => p + q[1], 0) || 1; for (let j = 0; j < 4; j++) { SI.push(a[j] ? id[a[j][0]] : 0); SW.push(a[j] ? a[j][1] / s : 0); } LB.push(id[a[0][0]]); };
  for (let i = 0; i < n; i++) {
    let x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), W = []; const X = Math.abs(x), s = x > 0 ? 'L' : 'R'; let lw = 0, ww = 0; for (let j = 0; j < 4; j++) { const w = sw[i * 4 + j], k = nm[si[i * 4 + j]]; if (!w) continue; W.push([k, w]); if (/^[fp][LR]$/.test(k)) lw += w; if (/^[wx]/.test(k)) ww += w; }
    const off = lab[i] === 255; void wf;
    const tw = (1 - ww) * (1 - lw) * ss(19, 40, X) * ss(114, 92, y) * ss(-6, -24, z), tu = z < -88 ? (1 - tw) * (1 - ww) : 0;
    let nx = x, ny = y + UP * (1 - lw + lw * cl(y / 82)), nz = z - BK * ss(10, -50, z) * (1 - ww) * (1 - lw);
    if (tw > 0) { const c = Math.sign(x) * 47, k = 0.46 + 0.54 * ss(-8, 62, y), f = 1 - ss(0, 62, y); nx += tw * ((c + (x - c) * k + Math.sign(x) * 5 * f) - x); nz += tw * (-62 + (z + 62) * k + 26 * f - z); ny += tw * 8 * f; }
    if (tu > 0 && z < -100) { const u = (-100 - z) / 110; ny += tu * (UP * (1 - 0.92 * ss(0, 1, u)) - UP); nz += tu * (tz(u) - (z - BK)); }
    if (tu > 0) { const u = (-100 - z) / 110 * 6 - 0.5, a = Math.floor(u), f = ss(0, 1, u - a), nmA = a < 0 ? 'hip' : 't' + (Math.min(5, a) + 1), nmB = 't' + (Math.min(5, a + 1) + 1), q = tu * ss(-88, -96, z); W = W.map(([k, w]) => [k, w * (1 - q)]); W.push([nmA, q * (1 - f)], [nmB, q * f]); }
    if (tw > 0) { W = W.map(([k, w]) => [k, w * (1 - tw)]); W.push(['q' + s, tw]); }
    if (ww > 0) { const u = ss(175, 275, X), A = x > 0 ? 'wB' : 'xB', q = W.find(k => k[0] === A); if (q && u) { W.push([x > 0 ? 'wC' : 'xC', q[1] * u]); q[1] *= 1 - u; } }
    const m = {}; for (const [k, w] of W) m[k] = (m[k] || 0) + w; P.push(nx, ny, nz); N.push(g0.attributes.normal.getX(i), g0.attributes.normal.getY(i), g0.attributes.normal.getZ(i)); U.push(g0.attributes.uv.getX(i), g0.attributes.uv.getY(i)); put(Object.entries(m)); if (off) LB[LB.length - 1] = 255;
  }
  for (const v of K.g.index.array) I.push(v);
  // 關節附近的權重抹平，脖子、肩膀、腰彎大角度才不會折出尖角（翅膀和頭不動）
  { const B = nm.length, wm = new Map(), rep = new Int32Array(n); for (let i = 0; i < n; i++) { const k = Math.round(P0.getX(i) * 8) + ',' + Math.round(P0.getY(i) * 8) + ',' + Math.round(P0.getZ(i) * 8); if (!wm.has(k)) wm.set(k, i); rep[i] = wm.get(k); }
    const fix = new Uint8Array(n), hd = new Set([id.head, id.jaw]); for (let i = 0; i < n; i++) if (wf && wf.getX(i) > 0.05 || hd.has(LB[i]) || LB[i] === 255) fix[rep[i]] = 1;
    let A = new Float32Array(n * B), C = new Float32Array(n * B); for (let i = 0; i < n; i++) if (rep[i] === i) for (let j = 0; j < 4; j++) A[i * B + SI[i * 4 + j]] += SW[i * 4 + j]; const ed = new Set(); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const p = rep[I[t + e]], q = rep[I[t + (e + 1) % 3]]; if (p !== q) ed.add(p < q ? p * n + q : q * n + p); } const Ea = [], Eb = [], len = []; for (const e of ed) { const p = Math.floor(e / n), q = e % n; Ea.push(p); Eb.push(q); }
    void len; const cnt = new Float32Array(n); for (let k = 0; k < Ea.length; k++) { cnt[Ea[k]]++; cnt[Eb[k]]++; }
    for (let it = 0; it < 14; it++) { C.fill(0); for (let k = 0; k < Ea.length; k++) { const p = Ea[k] * B, q = Eb[k] * B; for (let j = 0; j < B; j++) { C[p + j] += A[q + j]; C[q + j] += A[p + j]; } } for (let i = 0; i < n; i++) if (cnt[i]) { const o = i * B; if (fix[i]) for (let j = 0; j < B; j++) C[o + j] = A[o + j]; else for (let j = 0; j < B; j++) C[o + j] = A[o + j] * 0.35 + C[o + j] / cnt[i] * 0.65; } else for (let j = 0; j < B; j++) C[i * B + j] = A[i * B + j]; [A, C] = [C, A]; }
    for (let i = 0; i < n; i++) { if (LB[i] === 255) continue; const o = rep[i] * B, L = []; for (let j = 0; j < B; j++) if (A[o + j] > 0.01) L.push([j, A[o + j]]); L.sort((p, q) => q[1] - p[1]); L.length = Math.min(4, L.length); const t = L.reduce((p, q) => p + q[1], 0) || 1; for (let j = 0; j < 4; j++) { SI[i * 4 + j] = L[j] ? L[j][0] : 0; SW[i * 4 + j] = L[j] ? L[j][1] / t : 0; } } }
  // 沿著一條線長出來的管子：R 每一圈 [x, y, z, 半徑, 壓扁]，bw(第幾圈) 給骨頭
  const tw = v => { v = Math.abs(v % 2); return v > 1 ? 2 - v : v; }, tube = (R, bw, uv = SK, sg = 12, rep = [2, 0.03]) => {
    const b = P.length / 3, C = R.map(r => new V(r[0], r[1], r[2])); let len = 0; const up = new V(0, 0, 1), rows = [];
    C.forEach((c, i) => { const d = (C[i + 1] || c).clone().sub(C[i - 1] || c).normalize(); if (i) len += c.distanceTo(C[i - 1]); const a = new V().crossVectors(Math.abs(d.z) > 0.85 ? new V(0, 1, 0) : up, d).normalize(), e = new V().crossVectors(d, a); rows.push(d); for (let j = 0; j <= sg; j++) { const t = j / sg * Math.PI * 2, r = R[i][3], f = R[i][4] ?? 1, o = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(e, Math.sin(t) * f), q = c.clone().addScaledVector(o, r), nn = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(e, Math.sin(t) / f).normalize(); const i2 = R[i + 1] ? [R[i], R[i + 1]] : [R[i - 1], R[i]], sl = (i2[0][3] - i2[1][3]) / (C[R[i + 1] ? i + 1 : i].distanceTo(C[R[i + 1] ? i : i - 1]) || 1); nn.addScaledVector(d, sl).normalize(); P.push(q.x, q.y, q.z); N.push(nn.x, nn.y, nn.z); U.push(uv[0] + uv[2] * tw(j / sg * rep[0]), uv[1] + uv[3] * tw(len * rep[1])); put(bw(i)); } });
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < sg; j++) { const p = b + i * (sg + 1) + j, q = p + sg + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } };
  const claw = (c, d, l, r, k) => { const a = new V(...d).normalize(), R = []; for (let i = 0; i <= 5; i++) { const u = i / 5; R.push([c[0] + a.x * l * u, c[1] + a.y * l * u - l * 0.34 * u * u + l * 0.10 * Math.sin(u * 3.1), c[2] + a.z * l * u, r * (1 - u) ** 0.8 + 0.15]); } tube(R, () => [[k, 1]], HN, 8, [1, 0.05]); };
  const toe = (c, yw, l, r, k, q) => { const a = Math.sin(yw * D), b = Math.cos(yw * D); tube([[c[0], c[1], c[2], r * 0.7], [c[0] + a * l * 0.3, c[1] + 3.5, c[2] + b * l * 0.3, r * 1.02], [c[0] + a * l * 0.62, c[1] + 2, c[2] + b * l * 0.62, r * 0.86], [c[0] + a * l * 0.86, c[1] - 1, c[2] + b * l * 0.86, r * 0.92], [c[0] + a * l, c[1] - 1.4, c[2] + b * l, r * 0.45]], () => [[k, 1]], SK, 10); claw([c[0] + a * l * 0.86, c[1] + 1, c[2] + b * l * 0.86], [a, 0.12, b], q, r * 0.6, k); };
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    tube([[s * 53, 76, -68, 13], [s * 55, 62, -61, 17.5], [s * 55.5, 52, -61, 16.5], [s * 55, 45, -70, 15], [s * 54.5, 38, -84, 12], [s * 54, 32, -98, 9.6], [s * 54, 29, -107, 9.4], [s * 54, 24, -110, 7]], i => i < 1 ? [['q' + k, 1]] : i < 3 ? [['q' + k, i < 2 ? 0.75 : 0.4], ['k' + k, i < 2 ? 0.25 : 0.6]] : i < 6 ? [['k' + k, 1]] : [['k' + k, 0.45], ['a' + k, 0.55]], SK, 16);
    tube([[s * 54, 38, -108, 6], [s * 54, 31, -109, 9.8], [s * 54, 22, -104, 9.2], [s * 54, 14, -94, 9.8], [s * 54, 9, -82, 12, 0.72], [s * 54, 7.5, -72, 10, 0.7], [s * 54, 7, -66, 4, 0.7]], i => [['a' + k, 1]], SK, 14);
    for (const [w, l] of [[-30, 25], [0, 30], [30, 25]]) toe([s * 54 + w * 0.2, 7, -78], w, l, 6.6, 'a' + k, 21); claw([s * 52, 16, -106], [-s * 0.2, 0.05, -1], 17, 5, 'a' + k); claw([s * 57, 62, -46], [s * 0.35, 0.5, 1], 13, 4.6, 'q' + k);
    const [x, z] = s > 0 ? [50, 58] : [-42, 98]; tube([[x, 26, z - 6, 9], [x, 20, z - 3, 13.5], [x, 13, z + 2, 14.5], [x, 8.5, z + 11, 14, 0.72], [x, 7.5, z + 19, 10, 0.7], [x, 7, z + 23, 4, 0.7]], i => i < 2 ? [['p' + k, 0.6], ['h' + k, 0.4]] : [['h' + k, 1]], SK, 14);
    for (const [w, l] of [[-40, 21], [-13, 26], [13, 26], [40, 21]]) toe([x + w * 0.2, 7, z + 10], w, l, 6, 'h' + k, 23); claw([x - s * 9, 11, z - 4], [-s * 0.7, 0, -0.5], 16, 4.6, 'h' + k);
  }
  // 尾刃：上下左右四片角質
  { const [x, y, z] = tail(5.75); for (const [a, b, l, r] of [[1, 0.1, 40, 8], [-1, 0.1, 40, 8], [0, 1, 30, 7]]) { const d = new V(a * 0.62, b * 0.6, -0.8).normalize(), R = []; for (let i = 0; i <= 6; i++) { const u = i / 6; R.push([x + 10 + d.x * l * u, y + 4 + d.y * l * u, z + 8 + d.z * l * u - l * 0.25 * u * u, r * Math.sin(Math.min(1, u * 1.6 + 0.35) * 1.57) * (1 - u) ** 0.7 + 0.2, 0.45]); } tube(R, () => [['t6', 1]], HN, 8, [1, 0.05]); } tube([[x + 9, y + 4, z + 22, 7.5], [x + 10, y + 4, z + 4, 7], [x + 11, y + 3, z - 30, 4.6], [x + 11, y + 2, z - 62, 0.3]], () => [['t6', 1]], HN, 8, [1, 0.05]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(SI), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4)); g.setIndex(I.length && P.length / 3 > 65535 ? new T.Uint32BufferAttribute(I, 1) : new T.Uint16BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); K.g = g; K.lab = new Uint8Array(LB); return K;
}
const E = new T.Euler(), Mt = new T.Matrix4(), M1 = new T.Matrix4();
// 四隻腳：F[k] = { p 著地點, y 轉向, a 腳掌俯仰, fl 地面高度 }（模型座標），g 是 0～1 有多少照姿勢表、不踩地
const SO = [[0, 0, 0], [0, 0, 34], [15, 0, 24], [-15, 0, 24], [0, 0, -22]];
export function stand(r, F) {
  if (F) for (const k in FEET) {
    const f = F[k]; if (!f) continue; const [a, b, w, h] = FEET[k], i = r.K.id[k], w0 = r.P[i], hv = new V(...h).normalize(), q = new T.Quaternion(), t = new V(), one = new V(1, 1, 1);
    const fix = () => r.M[i].compose(w0.clone().applyMatrix4(r.M[r.K.id[b]]), q, one).multiply(M1.makeTranslation(-w0.x, -w0.y, -w0.z));
    if (f.g > 0.995) { q.setFromRotationMatrix(r.M[i]); t.copy(w0).applyMatrix4(r.M[i]); }
    else { Mt.makeRotationFromEuler(E.set(f.a * D, f.y, 0, 'YXZ')).setPosition(f.p.x, f.p.y, f.p.z).multiply(M1.makeTranslation(-w[0], -w[1], -w[2])); t.copy(w0).applyMatrix4(Mt); q.setFromRotationMatrix(Mt); if (f.g > 0.005) { const fk = r.M[i]; t.lerp(w0.clone().applyMatrix4(fk), f.g); q.slerp(new T.Quaternion().setFromRotationMatrix(fk), f.g); } r.ik(a, b, w0, t, hv); fix(); }
    let lo = 0; for (const o of SO) lo = Math.max(lo, f.fl - new V(w[0] + o[0], 0, w[2] + o[2]).applyMatrix4(r.M[i]).y); if (lo > 0.5) { t.y += lo; r.ik(a, b, w0, t, hv); fix(); }
  }
}
// 尾巴一節一節檢查：哪一節會插進地裡，就把那一節（和後面的）抬起來
export function trail(r, floor) {
  const J = [0, 1, 2, 3, 4, 5].map(i => r.K.id['t' + (i + 1)]), R = [30, 24, 18, 13, 9, 7], p = new V(), e = new V(), v = new V(), ax = new V();
  for (let i = 0; i < 6; i++) { p.copy(r.P[J[i]]).applyMatrix4(r.M[J[i]]); e.set(...(i < 5 ? tail(i + 1) : [9, 5, tz(1) - 34])).applyMatrix4(r.M[J[i]]); const y = floor(e) + R[i]; if (e.y >= y) continue; v.subVectors(e, p); const l = v.length(), h = Math.hypot(v.x, v.z); if (h < 1) continue; const g = Math.asin(Math.max(-1, Math.min(0.9, (y - p.y) / l))) - Math.atan2(v.y, h); if (g <= 0) continue; ax.set(-v.z / h, 0, v.x / h); Mt.makeRotationAxis(ax, g).setPosition(0, 0, 0); Mt.premultiply(M1.makeTranslation(p.x, p.y, p.z)).multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); for (let j = i; j < 6; j++) r.M[J[j]].premultiply(Mt); }
}
