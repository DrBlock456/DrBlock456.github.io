// 草木：樹的模型用枝葉圖拼出來，遠處換成現拍的看板；草一叢叢依視角挑著畫
import * as T from './three.js?v=bb599636';
import { getImg } from './model.js?v=bb599636';
import { L, FILMIC, FOG_GLSL, LIGHT_GLSL, withL } from './shade.js?v=bb599636';
export const LEAF = {}, A2C = [];
// ---- 枝葉圖集：顏色＋輪廓合成一張，遠處的縮圖補回變薄的葉子 ----
export async function loadLeaf() {
  const [c, a] = await Promise.all([getImg('m/leaf.webp'), getImg('m/leafa.webp')]), w = c.width, h = c.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); const D = new Uint8Array(g.getImageData(0, 0, w, h).data.buffer); g.drawImage(a, 0, 0); const M = g.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) D[i * 4 + 3] = M[i * 4];
  const mips = [{ data: D, width: w, height: h }]; let cov = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 115) cov++; cov /= w * h; let p = D, W = w, H = h, F = null;
  while (W > 1 || H > 1) { const nw = Math.max(1, W >> 1), nh = Math.max(1, H >> 1), q = new Uint8Array(nw * nh * 4), al = new Float32Array(nw * nh); for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { let r = 0, gg = 0, b = 0, s = 0, aa = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = Math.min(W - 1, x * 2 + i), Y = Math.min(H - 1, y * 2 + j), k = (Y * W + X) * 4, v = F ? F[Y * W + X] : p[k + 3], m = v + 6; r += p[k] * m; gg += p[k + 1] * m; b += p[k + 2] * m; s += m; aa += v; } const k = (y * nw + x) * 4; q[k] = r / s; q[k + 1] = gg / s; q[k + 2] = b / s; al[y * nw + x] = aa / 4; }
    let lo = 1, hi = 5; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; let n = 0; for (const v of al) if (v * m > 115) n++; if (n / al.length < cov) lo = m; else hi = m; } const sc = nw < 24 ? 1.6 : hi; for (let i = 0; i < al.length; i++) q[i * 4 + 3] = Math.min(255, al[i] * sc); mips.push({ data: q, width: nw, height: nh }); p = q; F = al; W = nw; H = nh; }
  const t = new T.DataTexture(D, w, h); t.mipmaps = mips; t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.generateMipmaps = false; t.needsUpdate = true; LEAF.map = t; return t;
}
// 圖集裡每一格的位置：x、y、寬、高（0–1）
const CE = { bough: [0, 0, 0.5, 0.5], bough2: [0, 0.5, 0.25, 0.5], oakA: [0.5, 0, 0.25, 0.5], oakB: [0.75, 0, 0.25, 0.5], bush: [0.5, 0.5, 0.25, 0.5], fern: [0.25, 0.5, 0.125, 0.5], tuft: [0.375, 0.5, 0.125, 0.5], daisy: [0.75, 0.5, 0.125, 0.25], poppy: [0.875, 0.5, 0.125, 0.25], lav: [0.75, 0.75, 0.125, 0.25], sprig: [0.875, 0.75, 0.125, 0.25] }, BARK = [0.4395, 0.985];
let sd = 1; const R = (a = 0, b = 1) => { sd = sd * 16807 % 2147483647; return a + (b - a) * sd / 2147483647; }, V = (x, y, z) => new T.Vector3(x, y, z);
// 頂點：位置、法線、貼圖、k＝(明暗, 搖擺, 是不是葉子)
function mk() {
  const P = [], N = [], U = [], K = [], I = []; const v = (p, n, u, k) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(u[0], u[1]); K.push(k[0], k[1], k[2]); return P.length / 3 - 1; };
  return { v, tri: (a, b, c) => I.push(a, b, c), quad(a, b, c, d) { I.push(a, b, c, a, c, d); },
    // 一張枝葉：中心、右、上、格子
    card(c, r, u, cell, nf, kf) { const [X, Y, w, h] = cell, id = []; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = c.clone().addScaledVector(r, i).addScaledVector(u, j); id.push(v(p, nf(p), [X + w * (i + 1) / 2 * 0.98 + w * 0.01, Y + h * (1 - (j + 1) / 2) * 0.98 + h * 0.01], kf(p))); } I.push(id[0], id[1], id[2], id[0], id[2], id[3]); },
    // 樹幹、樹枝：一節一節變細的管子
    tube(pts, rs, m, k0 = 0.7, k1 = 1) { let pr = null; pts.forEach((p, i) => { const d = (pts[Math.min(i + 1, pts.length - 1)]).clone().sub(pts[Math.max(0, i - 1)]).normalize(), a = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), x = a.clone().cross(d).normalize(), y = d.clone().cross(x), id = []; for (let j = 0; j < m; j++) { const t = j / m * 6.2832, n = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)), q = p.clone().addScaledVector(n, rs[i] * (i === 0 ? 1 + 0.22 * Math.cos(t * 3 + 1) : 1)); id.push(v(q, n, BARK, [k0 + (k1 - k0) * i / (pts.length - 1), Math.max(0, p.y) * 0.02, 0])); } if (pr) for (let j = 0; j < m; j++) { const j2 = (j + 1) % m; I.push(pr[j], pr[j2], id[j2], pr[j], id[j2], id[j]); } pr = id; }); },
    // 彎曲的枝幹：截面順著方向走，不會扭在一起；每一條側面深淺不同，看起來有木紋
    limb(pts, rs, m, k0, k1, sw, fl = 0) { let x = null, pr = null; const st = Array.from({ length: m }, () => R(0.70, 1.14)); pts.forEach((p, i) => { const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); x = (x || V(0.31, 0.17, 0.94).cross(d)).addScaledVector(d, -(x ? x.dot(d) : 0)).normalize(); const y = d.clone().cross(x), id = [], u = i / (pts.length - 1); for (let j = 0; j < m; j++) { const t = j / m * 6.2832, n = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)), q = p.clone().addScaledVector(n, rs[i] * (1 + fl * Math.max(0, 1 - i * 0.7) * Math.cos(t * 3 + 1) + (st[j] - 0.92) * 0.22)); id.push(v(q, n, BARK, [(k0 + (k1 - k0) * u) * st[j], sw * Math.max(0, p.y), 0.25])); } if (pr) for (let j = 0; j < m; j++) { const j2 = (j + 1) % m; I.push(pr[j], pr[j2], id[j2], pr[j], id[j2], id[j]); } pr = id; }); },
    done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('k', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; } };
}
// 針葉樹：一層層下垂的枝條，越往上越短，頂端一枝直立
function conifer(H, seed) {
  sd = seed; const o = mk(), bx = R(-0.02, 0.02) * H, bz = R(-0.02, 0.02) * H, at = y => V(bx * (y / H) ** 2, y, bz * (y / H) ** 2), Rm = H * R(0.225, 0.270), r0 = H * 0.026; o.tube([at(-0.5), at(0.25), at(H * 0.35), at(H * 0.7), at(H * 0.965)], [r0 * 1.7, r0 * 1.12, r0 * 0.78, r0 * 0.42, 0.015], 7, 0.8, 0.5);
  const n = Math.round(17 + H * 0.42); let a0 = R(0, 6.28); for (let i = 0; i < n; i++) { const t = i / (n - 1), y = H * (0.10 + 0.855 * t ** 0.90), rr = Rm * (1 - t) ** 0.86 * R(0.84, 1.12) + H * 0.020, m = t > 0.86 ? 3 : t > 0.6 ? 5 : t > 0.3 ? 7 : 8; a0 += 2.4; for (let j = 0; j < m; j++) { if (t < 0.10 && R() < 0.3) continue; const a = a0 + (j + R(-0.28, 0.28)) / m * 6.2832, d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, R(-0.42, 0.42), d.x).normalize(), L_ = rr * (j % 2 ? R(0.62, 0.86) : R(0.90, 1.20)), wd = L_ * 0.185 + H * 0.007, dr = (0.10 + 0.46 * (1 - t)) * L_ * R(0.75, 1.25) - (t > 0.8 ? (t - 0.8) * 2.4 * L_ : 0), up = 0.12 * L_, c0 = at(y + R(-0.016, 0.016) * H), sag = wd * R(0.40, 0.75), ce = R() < 0.6 ? CE.bough : CE.bough2, id = [], kk = (0.66 + 0.34 * t ** 0.6) * R(0.88, 1.08);
      for (let q = 0; q <= 2; q++) { const u = q / 2, p = c0.clone().addScaledVector(d, L_ * u).add(V(0, up * Math.sin(u * 3.1416) - dr * u * u, 0)); for (const e of [-1, 0, 1]) { const w = wd * (0.60 + 0.40 * Math.sin(u * 2.6 + 0.35)), pp = p.clone().addScaledVector(s, e * w).add(V(0, -Math.abs(e) * sag * (0.5 + 0.5 * u), 0)), nn = d.clone().multiplyScalar(0.50 + 0.45 * u).add(V(0, 0.70, 0)).addScaledVector(s, e * 0.40).normalize(); id.push(o.v(pp, nn, [ce[0] + ce[2] * (0.03 + 0.92 * u), ce[1] + ce[3] * (0.5 + e * 0.485)], [(0.34 + 0.66 * u ** 0.75) * kk, 0.12 + 0.10 * u + y * 0.02, 1])); } }
      for (let q = 0; q < 2; q++) { const b = q * 3; o.quad(id[b], id[b + 3], id[b + 4], id[b + 1]); o.quad(id[b + 1], id[b + 4], id[b + 5], id[b + 2]); } } }
  for (let i = 0, nk = Math.round(n * 2.2); i < nk; i++) { const t = (i + 0.5) / nk, y = H * (0.13 + 0.80 * t), a = i * 2.4 + 1, d = V(Math.cos(a), R(-0.35, 0.1), Math.sin(a)).normalize(), s = V(-Math.sin(a), R(-0.5, 0.5), Math.cos(a)).normalize(), L_ = (Rm * (1 - t) ** 0.86 + H * 0.02) * R(0.48, 0.62), w = L_ * 0.30, c0 = at(y), id = [], ce = CE.bough2; for (const [e, u] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) id.push(o.v(c0.clone().addScaledVector(d, L_ * u).addScaledVector(s, e * w), V(d.x, 0.6, d.z).normalize(), [ce[0] + ce[2] * (0.04 + 0.92 * u), ce[1] + ce[3] * (0.5 + e * 0.47)], [(0.30 + 0.34 * u) * (0.7 + 0.3 * t), 0.12 + y * 0.02, 1])); o.quad(...id); }
  for (let j = 0; j < 2; j++) { const a = j * 1.5708 + a0, r = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(H * 0.021), ce = CE.bough, id = [], p0 = at(H * 0.90), p1 = at(H * 1.0); for (const [e, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) id.push(o.v((t ? p1 : p0).clone().addScaledVector(r, e), V(r.x * e, 0.6, r.z * e).normalize(), [ce[0] + ce[2] * (0.66 + 0.29 * t), ce[1] + ce[3] * (0.5 + e * 0.30)], [0.95, 0.3, 1])); o.quad(...id); }
  return o.done();
}
// 闊葉樹：幾根大枝撐起十幾團葉子，團與團之間留空隙
function broad(H, seed, cell) {
  sd = seed; const o = mk(), th = H * R(0.24, 0.32), r0 = H * 0.034, lean = V(R(-0.06, 0.06) * H, 0, R(-0.06, 0.06) * H), top = V(lean.x, th, lean.z); o.tube([V(0, -0.5, 0), V(0, 0.22, 0), V(lean.x * 0.35, th * 0.5, lean.z * 0.35), top], [r0 * 1.75, r0 * 1.12, r0 * 0.86, r0 * 0.74], 8, 0.8, 0.7);
  const cw = H * R(0.34, 0.40), ch = H * R(0.27, 0.31), cc = V(lean.x * 1.4, H * 0.985 - ch - H * 0.10, lean.z * 1.4), bl = [], nb = 13, a0 = R(0, 6.28); for (let i = 0; i < nb; i++) { const y = 0.98 - 1.52 * i / (nb - 1), q = Math.sqrt(Math.max(0, 1 - y * y)), a = a0 + i * 2.399963 + R(-0.25, 0.25), k = R(0.70, 0.92); bl.push([V(cc.x + Math.cos(a) * q * cw * k, cc.y + y * ch * k, cc.z + Math.sin(a) * q * cw * k), H * R(0.125, 0.175) * (y < -0.3 ? 0.82 : 1)]); } bl.push([cc.clone(), H * 0.20]);
  for (let i = 0; i < nb; i += 1) { if (i % 2 && i > 2) continue; const c = bl[i][0], m = top.clone().lerp(c, 0.5).add(V(0, H * 0.025, 0)); o.tube([top.clone().add(V(0, -th * 0.10, 0)), m, c], [r0 * 0.50, r0 * 0.30, r0 * 0.10], 5, 0.6, 0.4); }
  for (const [b, s] of bl) { const n = Math.round(9 + s / H * 26), hub = V(b.x - cc.x, (b.y - cc.y) * cw / ch, b.z - cc.z).multiplyScalar(1 / cw); for (let i = 0; i < n; i++) { const y = 1 - 1.86 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.399963 + b.x * 7, d = V(Math.cos(a) * q, y, Math.sin(a) * q), p = b.clone().addScaledVector(d, s * R(0.52, 0.86)), n1 = d.clone().add(V(R(-0.8, 0.8), R(-0.5, 0.9), R(-0.8, 0.8))).normalize(), r = V(0, 1, 0).cross(n1).normalize(), u = n1.clone().cross(r), g = R(0, 6.28), sz = H * R(0.088, 0.122), r2 = r.clone().multiplyScalar(Math.cos(g)).addScaledVector(u, Math.sin(g)).multiplyScalar(sz), u2 = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(r, -Math.sin(g)).multiplyScalar(sz), v0 = R(0.90, 1.08);
      o.card(p, r2, u2, cell, w => w.clone().sub(b).multiplyScalar(0.80 / s).addScaledVector(hub, 0.55).add(V(0, 0.20, 0)).normalize(), w => { const l = w.clone().sub(b).multiplyScalar(1 / (s + sz)), rim = Math.min(1, l.length() * 1.15), out = Math.min(1, w.clone().sub(cc).length() / (cw * 1.05)); return [v0 * (0.46 + 0.54 * (0.5 + 0.5 * l.y)) * (0.62 + 0.38 * rim) * (0.60 + 0.40 * out), 0.25 + w.y * 0.03, 1]; }); } }
  return o.done();
}
// 枯樹：一路分叉、越分越細，沒有葉子。o＝[樹幹佔多高, 大枝數, 開叉角, 扭曲]
function bare(H, seed, [th, nb, op, tw]) {
  sd = seed; const o = mk(), r0 = H * 0.047, ax = V(R(-0.10, 0.10), 1, R(-0.10, 0.10)).normalize();
  const grow = (p, d, len, r, dp) => {
    const n = [6, 5, 4, 2][dp], pts = [p.clone()], rs = [r], ds = [], e = d.clone(), c = p.clone(), w = [tw * 0.5, tw, tw * 1.15, tw][dp], end = [0.55, 0.30, 0.16, 0.10][dp];
    for (let i = 1; i <= n; i++) { e.add(V(R(-w, w), R(-w * 0.6, w * 0.7) + [0.10, 0.13, 0.06, 0][dp], R(-w, w))).normalize(); c.addScaledVector(e, len / n); pts.push(c.clone()); rs.push(Math.max(0.006, r * (1 - (1 - end) * i / n))); ds.push(e.clone()); }
    if (!dp) { pts.unshift(p.clone().addScaledVector(d, -0.55)); rs[0] = r * 1.22; rs.unshift(r * 1.75); } o.limb(pts, rs, [9, 6, 4, 3][dp], dp ? 0.92 : 0.80, dp > 1 ? 0.74 : 0.96, 0.006 + dp * 0.004, dp ? 0 : 0.20); if (dp === 3) return;
    const q = dp ? 0 : 1, m = [nb, 4, 3][dp]; let a = R(0, 6.28); for (let i = 0; i < m; i++) { const u = dp ? 0.28 + 0.72 * (i + R(0.2, 0.8)) / m : i < 3 ? 1 : R(0.42, 0.88), f = Math.min(n - 0.001, u * n), k = Math.floor(f), b = pts[k + q].clone().lerp(pts[k + q + 1], f - k), g = ds[k], rr = rs[k + q] + (rs[k + q + 1] - rs[k + q]) * (f - k); a += 2.4 + R(-0.4, 0.4); const x = V(Math.cos(a), R(-0.1, 0.3), Math.sin(a)); x.addScaledVector(g, -x.dot(g)).normalize(); const t = (dp ? R(0.55, 1.05) : i < 3 ? op * R(0.75, 1.15) : R(0.9, 1.25)); grow(b, g.clone().multiplyScalar(Math.cos(t)).addScaledVector(x, Math.sin(t)).normalize(), len * (dp ? R(0.42, 0.66) * (1.15 - u * 0.45) : i < 3 ? R(0.72, 1.0) : R(0.45, 0.65)), rr * (dp ? 0.66 : i < 3 ? 0.74 : 0.56), dp + 1); } };
  grow(V(0, 0, 0), ax, H * th, r0, 0); const g = o.done(), P = g.attributes.position; let my = 0, mr = 0; for (let i = 0; i < P.count; i++) { my = Math.max(my, P.getY(i)); mr = Math.max(mr, Math.hypot(P.getX(i), P.getZ(i))); } const fy = H * 0.985 / my, fr = Math.min(1, H * 0.47 / mr); for (let i = 0; i < P.count; i++) { const l = Math.hypot(P.getX(i), P.getZ(i)), f = 1 + (fr - 1) * Math.min(1, l / (H * 0.12)); P.setXYZ(i, P.getX(i) * f, P.getY(i) * (P.getY(i) > 0 ? fy : 1), P.getZ(i) * f); } g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// ---- 灌木、蕨、花、草束 ----
const cross = (o, x, z, h, w, cell, n, k0, a0, lean = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * 3.1416, r = V(Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2), l = V(R(-lean, lean), 0, R(-lean, lean)), [X, Y, cw, ch] = cell, id = []; for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) id.push(o.v(V(x, 0, z).addScaledVector(r, s).add(V(0, t * h, 0)).addScaledVector(l, t), V(r.x * s * 0.6, 1, r.z * s * 0.6).normalize(), [X + cw * (s + 1) / 2 * 0.97 + cw * 0.015, Y + ch * (1 - t) * 0.985 + ch * 0.005], [t ? 1 : k0, t * 1.0, 1])); o.quad(...id); } };
function bushG() { sd = 41; const o = mk(); for (const [x, z, r, h] of [[0, 0, 0.72, 0.95], [0.55, 0.25, 0.48, 0.62], [-0.42, 0.45, 0.46, 0.55]]) { const n = Math.round(9 + r * 9); for (let i = 0; i < n; i++) { const y = 1 - 1.25 * (i + 0.5) / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4 + x * 9, d = V(Math.cos(a) * q, y, Math.sin(a) * q), p = V(x + d.x * r * 0.62, Math.max(0.12, h * 0.42 + d.y * h * 0.46), z + d.z * r * 0.62), n1 = d.clone().add(V(R(-0.6, 0.6), R(-0.2, 0.8), R(-0.6, 0.6))).normalize(), rr = V(0, 1, 0).cross(n1).normalize(), u = n1.clone().cross(rr), g = R(0, 6.28), s = r * R(0.42, 0.58); o.card(p, rr.clone().multiplyScalar(Math.cos(g)).addScaledVector(u, Math.sin(g)).multiplyScalar(s), u.clone().multiplyScalar(Math.cos(g)).addScaledVector(rr, -Math.sin(g)).multiplyScalar(s), CE.bush, w => V(w.x - x, 0.25 + w.y * 0.8, w.z - z).normalize(), w => [0.52 + 0.98 * Math.min(1, w.y / h), w.y * 0.35, 1]); } } return o.done(); }
function fernG() { sd = 77; const o = mk(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R(-0.25, 0.25), d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x), L_ = R(0.75, 1.10), [X, Y, w, h] = CE.fern, id = []; for (let q = 0; q <= 3; q++) { const u = q / 3, p = d.clone().multiplyScalar(L_ * u * 0.92).add(V(0, L_ * (0.95 * u - 0.72 * u * u) , 0)); for (const e of [-1, 1]) id.push(o.v(p.clone().addScaledVector(s, e * 0.24 * L_), V(d.x * 0.3, 1, d.z * 0.3).normalize(), [X + w * (0.5 + e * 0.48), Y + h * (0.99 - 0.97 * u)], [0.55 + 0.85 * u, u * 0.7, 1])); } for (let q = 0; q < 3; q++) o.quad(id[q * 2], id[q * 2 + 1], id[q * 2 + 3], id[q * 2 + 2]); } return o.done(); }
const flowerG = (c, h, s) => { sd = s; const o = mk(); cross(o, 0, 0, h, h * 1.05, CE[c], 2, 0.45, 0.3, 0.06); cross(o, 0.34, 0.18, h * 0.85, h * 0.9, CE[c], 2, 0.45, 1.1, 0.06); cross(o, -0.22, 0.32, h * 0.92, h * 0.95, CE[c], 2, 0.45, 2.0, 0.06); return o.done(); };
const reedG = () => { sd = 91; const o = mk(); cross(o, 0, 0, 1.75, 0.95, CE.tuft, 3, 0.35, 0.2, 0.15); cross(o, 0.45, 0.2, 1.4, 0.8, CE.tuft, 2, 0.35, 1.2, 0.15); cross(o, -0.3, 0.42, 1.5, 0.85, CE.tuft, 2, 0.35, 2.2, 0.15); return o.done(); };
// 地被換上枝葉圖：0 灌木、1 蕨、2 雛菊、3 罌粟、9 蘆葦
export const PLANT = () => ({ 0: [bushG(), 0.85], 1: [fernG(), 0.9], 2: [flowerG('daisy', 0.52, 5), 1], 3: [flowerG('poppy', 0.55, 6), 1], 9: [reedG(), 1] });

// ---- 枝葉材質：不翻面的柔和法線、透光、隨風 ----
export const LEAFP = `varying vec3 vK;varying vec3 vIo;`;
export function leafMat(uT, uP, uFade, o = {}) {
  const m = new T.MeshLambertMaterial({ map: LEAF.map, alphaTest: 0.42, side: T.DoubleSide, alphaToCoverage: true }); m.userData.key = 'leaf' + (o.tree ? 1 : 0) + (o.R || 0); m.defines = { LEAFY: '' }; A2C.push(m);
  m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.uniforms.uP = uP; sh.uniforms.uFade = uFade; sh.uniforms.uSunC = L.uSunC;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 k;uniform float uT;uniform vec3 uP;varying vec3 vK,vIo;varying vec3 vL;uniform sampler2D uCN;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 io=instanceMatrix[3].xyz;vK=k;vIo=io;vL=position;float gu=texture2D(uCN,io.xz*.006-vec2(.8,.45)*uT*.018).r;float is=length(instanceMatrix[0].xyz);
      {vec3 d=vec3(sin(uT*1.1+io.x*.7+position.y*.25),0.,cos(uT*.93+io.z*.6+position.y*.2))*.35+vec3(.8,0.,.45)*(gu*1.3-.2);float fl=sin(uT*(2.6+k.y)+position.x*2.1+position.z*1.7+position.y*1.3);transformed+=(d*k.y*${o.tree ? '.42' : '.22'}+vec3(fl,fl*.5,-fl)*.028*k.z*(.4+gu))*k.y;}
      ${o.tree ? '' : `transformed*=smoothstep(${o.R.toFixed(1)},${(o.R * 0.72).toFixed(1)},distance(io.xz,uP.xz));{vec2 aw=io.xz-uP.xz;float pd=length(aw);vec2 pv=mat2(instanceMatrix[0].xz/is,instanceMatrix[2].xz/is)*vec2(0.);transformed.xz+=(inverse(mat3(instanceMatrix))*vec3(aw.x,0.,aw.y)/(pd+.01)).xz*smoothstep(1.6,.3,pd)*transformed.y*.7;}`}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vK,vIo,vL;uniform vec4 uFade;uniform vec3 uP,uSunC;float lh_=0.;float h11(float x){return fract(sin(x*12.9898)*43758.5453);}`)
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.a*=fd_;').replace('#include <map_fragment>', `float fd_=1.;float leaf_=step(.5,vK.z);vec4 tx_=texture2D(map,vMapUv);
      ${o.tree ? `{float dp_=length(vIo.xz-uP.xz);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));fd_=clamp(smoothstep(67.5,62.,dp_)*1.25-ig*.25,0.,1.);vec3 wq=cameraPosition+vFogW,a=uFade.xyz-cameraPosition;float t=clamp(dot(vFogW,a)/dot(a,a),0.,.95);float d=length(vFogW-a*t);fd_*=clamp(smoothstep(.8,2.1,d)*1.25-ig*.25,0.,1.);if(fd_<.02)discard;}` : ''}
      if(leaf_<.5){float qa=atan(vL.x,vL.z),b1=texture2D(uCN,vec2(qa*.35+vIo.x,vL.y*.10)).g,b2=texture2D(uCN,vec2(qa*1.1,vL.y*.42+vIo.z)).g;float b3=texture2D(uCN,vec2(qa*.62+b1*.12+vIo.z,vL.y*.115+vIo.x)).r,rg=smoothstep(.36,.70,b1*.40+b3*.66);lh_=(rg*.034+b2*.008)*step(vK.z,.1);tx_=vec4(mix(vec3(.036,.025,.018),vec3(.215,.165,.118),rg)*(.62+.72*b2),1.);tx_.rgb=vK.z>.1?mix(vec3(.050,.038,.030),vec3(.335,.285,.232),clamp(b1*.45+b2*.95-.22,0.,1.)):mix(tx_.rgb,vec3(.075,.095,.03),smoothstep(1.6,.1,vL.y)*.45*b2);}
      else{float r1=h11(vIo.x*.37+vIo.z*.91),r2=h11(vIo.x*.71-vIo.z*.33);tx_.rgb*=mix(vec3(.82,.90,.80),vec3(1.22,1.08,.82),r1)*(1.32+.40*r2);}
      ${o.tree ? 'if(leaf_>.5){vec3 fn_=cross(dFdx(vFogW),dFdy(vFogW));float eg_=abs(dot(normalize(fn_),normalize(vFogW)));tx_.a*=smoothstep(.06,.30,eg_);}' : 'tx_.rgb*=.66;'}diffuseColor*=tx_;diffuseColor.rgb*=vK.x;`)
      .replace('#include <normal_fragment_begin>', `vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;
      if(leaf_<.5){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=clamp(dFdx(lh_),-.38*length(px),.38*length(px)),hy=clamp(dFdy(lh_),-.38*length(py),.38*length(py));vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*smoothstep(30.,8.,length(vViewPosition))+1e-9);}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if(uW>.5&&leaf_>.5){float nl=dot(wNor_,uSunW);float wr=max(0.,(nl+.6)/1.6)-max(nl,0.);vec3 v_=normalize(vFogW);float tr=pow(max(dot(v_,uSunW),0.),3.);reflectedLight.directDiffuse+=uSunC*sunV_*BRDF_Lambert(diffuseColor.rgb)*(wr*.62+tr*vec3(1.35,1.2,.45)*1.15*vK.x);}`); };
  return m;
}
export const SZ = [34.09, 29.05, 36.32, 24.9, 27.1, 23.91, 29.47, 21.59, 20.7, 15.24, 17.47, 20.98];
export const TREE = () => [conifer(SZ[0] * 0.3, 11), conifer(SZ[1] * 0.3, 23), conifer(SZ[2] * 0.3, 37), conifer(SZ[3] * 0.3, 53), broad(SZ[4] * 0.3, 67, CE.oakA), broad(SZ[5] * 0.3, 79, CE.oakB), broad(SZ[6] * 0.3, 97, CE.oakA), broad(SZ[7] * 0.3, 131, CE.oakB), bare(SZ[8] * 0.3, 211, [0.46, 6, 0.55, 0.20]), bare(SZ[9] * 0.3, 223, [0.36, 6, 0.80, 0.30]), bare(SZ[10] * 0.3, 239, [0.30, 5, 0.50, 0.24]), bare(SZ[11] * 0.3, 251, [0.40, 5, 0.70, 0.30])];

// ---- 遠樹看板：開場時把每一種樹拍成照片（顏色一張、法線一張） ----
export function shootTrees(ren, geos) {
  const C = 384, w = C * 4, h = C * 3, mkRT = () => { const t = new T.WebGLRenderTarget(w, h, { samples: 4, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); t.texture.generateMipmaps = true; t.texture.anisotropy = 2; return t; }, rt = [mkRT(), mkRT()], sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), cc = new T.Color(), old = ren.getClearColor(new T.Color()).clone(), oa = ren.getClearAlpha(), ort = ren.getRenderTarget(), ac = ren.autoClear, sa = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false;
  const mat = pass => new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, toneMapped: false, uniforms: { map: { value: LEAF.map }, uCN: L.uCN }, vertexShader: `attribute vec3 k;varying vec2 u;varying vec3 n,vK,q;void main(){u=uv;n=normal;vK=k;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform sampler2D map,uCN;varying vec2 u;varying vec3 n,vK,q;void main(){vec4 c=texture2D(map,u);
      if(vK.z<.5){float b=texture2D(uCN,vec2(q.x*.5,q.y*.10)).g;c=vec4(vK.z>.1?mix(vec3(.050,.038,.030),vec3(.335,.285,.232),clamp(b*1.4-.22,0.,1.)):mix(vec3(.052,.036,.024),vec3(.20,.155,.11),b),1.);}c.rgb*=vK.x;
      if(c.a<.42)discard;${pass ? 'gl_FragColor=vec4(normalize(n)*.5+.5,1.);' : 'gl_FragColor=vec4(sqrt(c.rgb),1.);'}}` });
  const M = [mat(0), mat(1)]; for (const p of [0, 1]) { ren.setRenderTarget(rt[p]); ren.setClearColor(p ? cc.setRGB(0.5, 0.7, 0.8) : cc.setRGB(0.27, 0.32, 0.16), 0); ren.autoClear = false; rt[p].scissorTest = false; rt[p].viewport.set(0, 0, w, h); ren.clear(); for (let t = 0; t < 12; t++) { const S = SZ[t] * 0.3, me = new T.Mesh(geos[t], M[p]); me.frustumCulled = false; sc.add(me); cam.left = -S / 2; cam.right = S / 2; cam.bottom = 0; cam.top = S; cam.position.set(0, 0, 50); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rt[p].viewport.set((t % 4) * C, (t >> 2) * C, C, C); ren.setRenderTarget(rt[p]); ren.render(sc, cam); sc.remove(me); } }
  // 多重取樣的底片很佔記憶體，沖洗成一般貼圖就丟掉
  const cp = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { m: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 u;void main(){gl_FragColor=textureLod(m,u,0.);}' }), fs = new T.Mesh(new T.PlaneGeometry(2, 2), cp), out = rt.map(t => { const q = new T.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); q.texture.generateMipmaps = true; q.texture.anisotropy = 2; cp.uniforms.m.value = t.texture; fs.frustumCulled = false; ren.setRenderTarget(q); ren.render(fs, cam); t.dispose(); return q.texture; }); cp.dispose(); fs.geometry.dispose();
  ren.setRenderTarget(ort); ren.setClearColor(old, oa); ren.autoClear = ac; ren.shadowMap.autoUpdate = sa; return out;
}
// 看板材質：依法線打光，和近處的樹同一套光
export function farMat(tex, uP) {
  const m = new T.ShaderMaterial({ fog: true, side: T.DoubleSide, alphaToCoverage: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2 }, mp: { value: tex[0] }, nm: { value: tex[1] }, uP, uSunC: L.uSunC, uSkyC: L.uSkyC, uGndC: L.uGndC }, vertexShader: `attribute vec4 o;attribute float k;uniform vec3 uP;varying vec2 v;varying vec4 n;varying vec2 rr;varying vec3 wO;
    #include <fog_pars_vertex>
    ${LIGHT_GLSL.replace(/#ifdef SH_LITE/, '#if 1')}
    varying float sv;
    void main(){vec2 d=o.xz-cameraPosition.xz;float l=length(o.xz-uP.xz);vec2 r=normalize(vec2(-d.y,d.x));rr=r;float h1=fract(sin(o.x*.37+o.z*.91)*437.5),h2=fract(sin(o.x*.71-o.z*.33)*437.5);float fl=h1>.5?1.:-1.;vec3 w=o.xyz+vec3(r.x*position.x,position.y,r.y*position.x)*o.w;v=vec2((mod(k,4.)+position.x*fl*.985+.5)/4.,(floor(k/4.)+position.y*.985+.007)/3.);n=vec4(fract(sin(o.x*.37*12.9898+o.z*.91*12.9898)*43758.5453),h2,fl,smoothstep(55.5,61.,l));if(k>7.5)n.xy=vec2(.47,-.8);wO=o.xyz;
    sv=sunVis(o.xyz+vec3(0.,o.w*.62,0.),vec3(0.,1.,0.),0.,0.);vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=l<55.5?vec4(2.,2.,2.,1.):projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D mp,nm;uniform vec3 uSunC,uSkyC,uGndC,uSunW;varying vec2 v;varying vec4 n;varying vec2 rr;varying float sv;
    #include <fog_pars_fragment>
    void main(){vec4 c=texture2D(mp,v);float a=smoothstep(.30,.30+max(fwidth(c.a),.15),c.a);if(a<.02)discard;a*=clamp(n.w*1.25-.25*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),0.,1.);if(a<.02)discard;
     vec3 al=c.rgb*c.rgb*mix(vec3(.82,.90,.80),vec3(1.22,1.08,.82),n.x)*(1.32+.40*n.y);vec3 q=texture2D(nm,v).xyz*2.-1.;vec3 V=normalize(vFogW);vec3 N=normalize(vec3(rr.x,0.,rr.y)*q.x*n.z+vec3(0.,q.y,0.)-vec3(V.x,0.,V.z)*max(q.z,.0));
     float nl=dot(N,uSunW);float df=max(nl,0.)*.80+max(0.,(nl+.6)/1.6)*.34;float tr=pow(max(dot(V,uSunW),0.),3.)*.85;vec3 col=al*(uSunC*sv*(df+tr*vec3(1.3,1.15,.5))+mix(uGndC,uSkyC,N.y*.5+.5)*.92)*.31831;gl_FragColor=vec4(col,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    }` }); withL(m); A2C.push(m); return m;
}

// ---- 踩草：40 公尺見方、每格 0.625 公尺，走過的草伏下去，過幾秒再站起來 ----
const TN = 64, TS = 40, TD = new Uint8Array(TN * TN), TT = new T.DataTexture(TD, TN, TN, T.RedFormat); TT.wrapS = TT.wrapT = T.RepeatWrapping; TT.magFilter = TT.minFilter = T.LinearFilter; TT.unpackAlignment = 1; TT.needsUpdate = true;
export function trample(x, z, r, k = 1) { const c = TS / TN, n = Math.ceil(r / c) + 1, ci = Math.floor(x / c), cj = Math.floor(z / c); if (n > 14) return; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot((ci + i + 0.5) * c - x, (cj + j + 0.5) * c - z), v = Math.min(1, Math.max(0, (r + 0.45 - d) / 0.6)) * k * 255; if (v <= 0) continue; const q = ((cj + j) % TN + TN) % TN * TN + ((ci + i) % TN + TN) % TN; if (TD[q] < v) TD[q] = v; } }
let ta = 0; export function growBack(dt) { ta += dt * 62; const k = ta | 0; ta -= k; if (k) for (let i = 0; i < TD.length; i++) TD[i] = TD[i] > k ? TD[i] - k : 0; TT.needsUpdate = true; }

// ---- 草：地面切成一塊塊，只畫看得到的；近處細而密，遠處寬而疏 ----
const GL = [ // 一塊多大、每平方公尺幾株、寬、從多遠、到多遠、節數
  { p: 4, d: 92, w: 0.0112, a: 0, b: 15, s: 2 }, { p: 8, d: 24, w: 0.023, a: 15, b: 36, s: 1 }, { p: 16, d: 5.4, w: 0.058, a: 36, b: 92, s: 1 }];
export const GR = { L: [], k: 1, on: true };
export function makeGrass(GLSL, U, uT) {
  const g = new T.Group(); g.name = 'grass'; sd = 991; GL.forEach((l, li) => {
    const n = Math.round(l.p * l.p * l.d), vs = l.s === 2 ? 5 : 3, A = new Float32Array(n * vs * 4), B = new Float32Array(n * vs * 2), I = new Uint32Array(n * (l.s === 2 ? 9 : 3)); let q = 0, e = 0;
    for (let i = 0; i < n; i++) { const x = R(-0.5, 0.5) * l.p, z = R(-0.5, 0.5) * l.p, r = R(), b = q; const T_ = l.s === 2 ? [[-1, 0], [1, 0], [-0.72, 0.5], [0.72, 0.5], [0, 1]] : [[-1, 0], [1, 0], [0, 1]]; for (const [s, t] of T_) { A.set([x, z, r, (i + 0.5) / n], q * 4); B.set([s, t], q * 2); q++; } I.set(l.s === 2 ? [b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 4] : [b, b + 1, b + 2], e); e += l.s === 2 ? 9 : 3; }
    const G_ = new T.InstancedBufferGeometry(), N = 220; G_.setAttribute('position', new T.BufferAttribute(new Float32Array(q * 3), 3)); G_.setAttribute('b', new T.BufferAttribute(A, 4)); G_.setAttribute('t', new T.BufferAttribute(B, 2)); const o = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); o.setUsage(T.DynamicDrawUsage); G_.setAttribute('o', o); G_.setIndex(new T.BufferAttribute(I, 1)); G_.instanceCount = 0;
    const m = new T.ShaderMaterial({ side: T.DoubleSide, fog: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2 }, uK: { value: 1 }, uTR: { value: TT }, uSunC: L.uSunC, uSkyC: L.uSkyC, uGndC: L.uGndC, uLamp: L.uLamp, uT, uP: U.uP, gT: U.gT, hT: U.hT, dT: U.dT, uH: U.uH, uD: U.uD }, vertexShader: `attribute vec4 b;attribute vec2 t;attribute vec3 o;uniform vec3 uP,uSunC,uSkyC,uGndC;uniform vec4 uLamp;uniform float uT,uK;uniform sampler2D gT,uTR;varying vec3 vC; ${GLSL}
    #include <fog_pars_vertex>
    ${LIGHT_GLSL.replace(/#ifdef SH_LITE/, '#if 1')}
    void main(){float an=o.z*1.5708;vec2 c=o.xy+mat2(cos(an),sin(an),-sin(an),cos(an))*b.xy;vec4 D=dAt(c);float r=b.z,r2=fract(r*57.31),r3=fract(r*913.7);float ds=length(c-cameraPosition.xz);
     vec3 no=texture2D(uCN,c*.0135).rgb;float tall=smoothstep(.25,.8,no.r);
     float grow=smoothstep(r*.80,r*.80+.22,D.b)*step(D.r,.02);float edge=smoothstep(${l.b.toFixed(1)},${(l.b * 0.86).toFixed(1)},ds+r3*${(l.b * 0.10).toFixed(1)});${l.a ? `edge*=smoothstep(${(l.a * 0.86).toFixed(1)},${l.a.toFixed(1)},ds+r3*${(l.a * 0.10).toFixed(1)});` : ''}
     float tf=texture2D(uCN,c*.055).g;float h=(.13+.15*r2+.16*smoothstep(.35,.75,tf)+.24*tall*(.55+.45*r3))*grow*edge*step(b.w,uK);float tp=texture2D(uTR,c*.025).r*smoothstep(19.5,17.,length(c-uP.xz));h*=1.-.74*tp;float hg=flAt(c);vec3 root=vec3(c.x,hg,c.y);h*=smoothstep(.7,2.0,length(cameraPosition-root-vec3(0.,.25,0.)));
     if(h<.012){gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);
     #ifdef USE_FOG
     vFogDepth=1.;vFogW=vec3(0.);
     #endif
     return;}
     float a=r*62.83;vec2 f=vec2(cos(a),sin(a));vec2 toC=(cameraPosition.xz-c)/max(ds,.01);vec2 sd=normalize(mix(vec2(-f.y,f.x),vec2(-toC.y,toC.x),.62));
     float gu=texture2D(uCN,c*.0085-vec2(.8,.45)*uT*.035).r;gu=smoothstep(.32,.85,gu);float fl=sin(uT*(2.2+r2*1.4)+c.x*1.7+c.y*1.3+r*6.);
     vec2 bend=f*(.16+.34*r2+1.1*tp)+vec2(.8,.45)*(gu*.75+.06*fl*(.4+gu));vec2 to=c-uP.xz;float pd=length(to);float ps=smoothstep(1.25,.25,pd);bend=mix(bend,to/(pd+.01)*1.3,ps);float hh=h*(1.-ps*.45);
     float sb=smoothstep(.02,.24,h);float y=t.y;vec3 p=root;float bl=length(bend);p.xz+=bend*hh*y*y*.85;p.y+=hh*y*(1.-.32*min(bl,1.2)*y)-.02;float w=${l.w.toFixed(4)}*(.75+.6*r3)*(1.+tall*.3)*(.30+.70*sb);p.xz+=sd*t.x*w;
     // 顏色：根部接地面、尖端帶黃；受光和周圍一致
     vec3 g=texture2D(gT,(c-uD.xy)/uD.zw).rgb;vec3 gn=g*1.18;vec3 tip=mix(gn*vec3(1.42,1.38,.92),gn*vec3(1.05,1.30,.80),no.g);tip=mix(tip,vec3(.40,.32,.13),step(.90-.22*tall,r3)*.62);vec3 al=mix(gn*vec3(.42,.46,.34),tip,mix(.55,smoothstep(-.05,1.,y),sb));al*=.82+.36*r2;
     vec3 N=normalize(vec3(bend.x*.35+f.x*.25,1.,bend.y*.35+f.y*.25));vec3 V=normalize(p-cameraPosition);float sv=sunVis(root+vec3(0.,h*.6,0.),vec3(0.,1.,0.),1.,1.);float nl=max(dot(N,uSunW),0.);float tr=pow(max(dot(V,uSunW),0.),3.);float ao=mix(.38+.42*(1.-sb),1.,y)*skyVis(c);
     vC=al*(uSunC*sv*(nl*.72+.22+tr*y*vec3(1.25,1.15,.5)*.9)*(.55+.45*y)+mix(uGndC,uSkyC,.80)*ao)*.31831;vC*=1.+gu*.22*y;vC+=uSunC*sv*.012*y*y*gu;if(uLamp.w>.01){vec3 lt=uLamp.xyz-p;float ld=length(lt),lk=max(1.-pow(ld/26.,4.),0.);vC+=al*vec3(1.,.66,.30)*uLamp.w*pow(max(ld,.6),-.7)*lk*lk*(.35+.65*max(dot(N,lt/ld),0.))*(.4+.6*y)*.31831;}
     vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `varying vec3 vC;
    #include <fog_pars_fragment>
    void main(){gl_FragColor=vec4(vC,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    }` }); withL(m); const me = new T.Mesh(G_, m); me.frustumCulled = false; me.receiveShadow = false; g.add(me); GR.L.push({ ...l, me, o, N, m }); });
  return GR.g = g;
}
const fr = new T.Frustum(), pm = new T.Matrix4(), sp = new T.Sphere();
export function updateGrass(cam, hAt, dens) {
  if (!GR.on || !GR.g.visible) return; pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); fr.setFromProjectionMatrix(pm); const cx = cam.position.x, cz = cam.position.z;
  for (const l of GR.L) { let n = 0; const p = l.p, i0 = Math.floor((cx - l.b) / p), i1 = Math.floor((cx + l.b) / p), j0 = Math.floor((cz - l.b) / p), j1 = Math.floor((cz + l.b) / p), hd = p * 0.7072, a = l.o.array; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) * p, z = (j + 0.5) * p, d = Math.hypot(x - cx, z - cz); if (d > l.b + hd || d < l.a * 0.80 - hd || n >= l.N || !dens(x, z, p)) continue; const y = hAt(x, z); sp.center.set(x, y, z); sp.radius = hd + 1.2 + p * 0.45; if (!fr.intersectsSphere(sp)) continue; a[n * 3] = x; a[n * 3 + 1] = z; a[n * 3 + 2] = ((i * 73856093 ^ j * 19349663) >>> 3) & 3; n++; } l.me.geometry.instanceCount = n; l.me.visible = n > 0; l.o.needsUpdate = true; l.o.clearUpdateRanges(); l.o.addUpdateRange(0, n * 3); if (l.k !== GR.k) { l.k = GR.k; const c = l.me.geometry.index.count, e = l.s === 2 ? 9 : 3; l.m.uniforms.uK.value = GR.k; l.me.geometry.setDrawRange(0, Math.min(c, Math.ceil(c / e * GR.k) * e)); } }
}
