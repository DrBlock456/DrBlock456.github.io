// 防具的外觀：鎧甲直接把鱗片畫進身體的貼圖（跟著彎腰、坐下一起變形），頭盔和肩刺是另外的模型，披風重畫一張
import * as T from './three.js?v=cea3a534';
import { outline } from './foes.js?v=cea3a534'; import { crescent } from './lune.js?v=cea3a534';
const V = T.Vector3, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
let root, dk, au, lo, hd, base; const helm = {}, spk = {}; let nowB = '';
export function initGarb(b, d, a, l, h) { root = b; dk = d; au = a; lo = l; hd = h; base = [d.color.clone(), a.color.clone(), l.map(q => q.material), h.map(q => q.material)]; }
// ---- 鱗片：u、v 是格子座標，回傳亮度（中央有稜、邊緣暗），h 是這一片的亂數 ----
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function scale(u, v) { // 每一列錯開半格，上面那列的尖端蓋住下面
  let best = null; for (let k = 0; k < 2; k++) { const r = Math.floor(v) + k, x = u + (r & 1) * 0.5, c = Math.floor(x), fx = x - c - 0.5, fy = v - r + 1; const lim = 1 - 1.9 * fx * fx - 0.55 * Math.abs(fx); if (fy < 0 || fy > lim * 1.15 + 0.32) continue; const e = lim * 1.15 + 0.32 - fy; best = [e, fx, fy, hash(c, r)]; break; }
  if (!best) return [0.25, 0]; const [e, fx, fy, h] = best; return [(0.42 + 0.58 * sm(0, 0.16, e)) * (0.72 + 0.30 * fy) * (1 + 0.22 * Math.exp(-fx * fx * 90)) + 0.32 * sm(0.24, 0.1, e) * sm(0.03, 0.1, e), h];
}
// ---- 每一套的材質：t 是原本貼圖上那一點是什麼（紅布 red、金邊 gold、寶石 gem、黑甲 dark），L 是原本的明暗 ----
const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = sm(0, 1, x - a), v = sm(0, 1, y - b); return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v; };
const fr = x => x - Math.floor(x), line = (x, w) => { const f = fr(x); return sm(w, w * 2, Math.min(f, 1 - f)); }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// 肩甲繞著肩膀算角度，其他地方繞著身體
const wrap = (X, Y, Z) => { const pad = Y > 108 && Math.abs(X) > 23; return [pad, Math.atan2(X - (pad ? 30 * Math.sign(X) : 0), Z)]; };
// 小星星：格子裡隨機一顆，四芒
const stars = (u, v, p) => { const a = Math.floor(u), b = Math.floor(v), h = hash(a, b); if (h > p) return 0; const x = fr(u) - 0.3 - 0.4 * hash(a, b + 9), y = fr(v) - 0.3 - 0.4 * hash(a + 9, b), s = 0.06 + 0.10 * h / p; return cl(1.5 - (Math.abs(x) + Math.abs(y) + 9 * Math.abs(x * y) / s) / s); };
const ZONE = {
  dr(t, X, Y, Z, L) {
    if (t === 'red') { if (Y < 128 && Z > 0) { const v = Y / 8.5, f = fr(v), k = (0.45 + 0.55 * sm(0, 0.18, f)) * (1.12 - 0.30 * f) * (0.8 + 0.2 * Math.cos(X * 0.16)) * (0.94 + 0.12 * hash(Math.floor(v), 3)); return [172 * k, 128 * k, 58 * k]; } /* 前襟：龍腹的橫紋板；領巾：翼膜 */ return mul([100, 50, 24], 0.5 + 1.5 * L + 0.10 * Math.sin(Math.atan2(X, Z) * 26 + Y * 0.12)); }
    if (t === 'gold') return mul([168, 148, 98], 0.35 + 1.15 * L); if (t === 'gem') return mul([235, 150, 40], 0.5 + L * 1.6);
    const [pad, A] = wrap(X, Y, Z), n = pad ? 13 : 24, h = pad ? 6.6 : Y < 100 ? 9.4 : 7.0, [k, s] = scale(A / 6.28318 * n + 50, -Y / h + 100), q = k * (0.80 + 0.75 * L) * (0.84 + 0.32 * s), dn = sm(70, 10, Y); return [(62 - 16 * dn + 16 * s) * q, (76 - 20 * dn) * q, (36 - 8 * dn) * q];
  },
  hunt(t, X, Y, Z, L) { // 縫線的皮革、苔綠的布、舊銅扣
    const [pad, A] = wrap(X, Y, Z), g = noise(X * 0.9 + Z * 0.5, Y * 0.9), w = noise(A * 5 + 7, Y * 0.06);
    if (t === 'red') { const k = (0.55 + 1.5 * L) * (0.82 + 0.18 * Math.sin(X * 2.2 + Z) * Math.sin(Y * 2.2)) * (0.86 + 0.28 * g); return mul([66, 74, 38], k); }
    if (t === 'gold') return mul([134, 98, 56], (0.35 + 1.1 * L) * (0.85 + 0.3 * g)); if (t === 'gem') return mul([210, 196, 160], 0.4 + L);
    if (!pad && Y < 92) { const k = (0.62 + 1.1 * L) * (0.78 + 0.22 * Math.cos(A * 22)) * (0.85 + 0.3 * g); return mul(mix([66, 60, 36], [54, 40, 24], sm(60, 0, Y)), k); } // 下襬：粗布
    if (pad) { const v = (Y - 112) / 9, f = fr(v), st = Math.abs(f - 0.16) < 0.05 && fr(A * 7) < 0.55; return mul(st ? [168, 140, 92] : [96, 62, 34], st ? 0.9 : (0.42 + 0.58 * sm(0, 0.12, f)) * (0.85 + 0.6 * L) * (0.82 + 0.36 * g) * (0.9 + 0.2 * w)); }
    const u = A * 3.2, v = Y / 12, a = line(u + v, 0.035), b = line(u - v, 0.035), st = (a < 0.5 && fr(v * 5) < 0.6) || (b < 0.5 && fr(v * 5) < 0.6), k = (0.55 + 0.45 * Math.min(a, b)) * (0.8 + 0.7 * L) * (0.82 + 0.36 * g); return st ? [150 * k, 120 * k, 74 * k] : mul([92, 60, 34], k);
  },
  star(t, X, Y, Z, L) { // 星夜主教的料子：深藍星空、酒紅、金繡
    const [, A] = wrap(X, Y, Z);
    if (t === 'red') { if (Y < 128 && Z > 0) { const v = fr(Y / 22) - 0.5, d = Math.abs(X) / 6 + Math.abs(v) * 22 / 9; if (d < 1) return mul([226, 178, 76], d > 0.78 ? 0.5 : 0.95 + 0.25 * (X + v > 0)); } return mul([118, 26, 62], (0.55 + 1.5 * L) * (0.92 + 0.08 * Math.cos(A * 40))); }
    if (t === 'gold') return mul([196, 146, 58], 0.35 + 0.95 * L); if (t === 'gem') return mul([190, 220, 255], 0.6 + L);
    const k = (0.62 + 1.2 * L) * (0.86 + 0.14 * Math.cos(A * 14 + 0.6 * Math.sin(Y * 0.03))), nb = noise(A * 2 + 3, Y * 0.03) * noise(A * 5, Y * 0.07); let c = mix([24, 34, 98], [52, 38, 120], nb * 1.6); c = mul(c, k);
    if (Y > 13 && Y < 27) { const f = fr(A * 5.4), e = Math.min(Y - 13, 27 - Y), d = Math.abs(f - 0.5) * 9 + Math.abs(Y - 20) * 0.45; c = e < 1.6 || d < 2.0 ? [214, 164, 66] : mul([70, 18, 52], k); } // 下襬的金繡
    const s = stars(A * 9, Y / 7, 0.30) + stars(A * 21 + 4, Y / 3.4, 0.16) * 0.7; return mix(c, [236, 240, 255], cl(s));
  },
  gaol(t, X, Y, Z, L) { // 鉚釘鐵板、鐵鏽、黑粗布
    const [pad, A] = wrap(X, Y, Z), g = noise(X * 0.7 + 9, Y * 0.7 + Z * 0.6), ru = sm(0.56, 0.82, noise(A * 4 + 2, Y * 0.09) * 0.65 + g * 0.35);
    if (t === 'red') return mul([58, 40, 34], (0.55 + 1.5 * L) * (0.84 + 0.16 * Math.sin(X * 2 + Z) * Math.sin(Y * 2)) * (0.85 + 0.3 * g));
    if (t === 'gold') return mul(mix([112, 108, 104], [104, 68, 46], ru), 0.35 + 1.15 * L); if (t === 'gem') return mul([190, 70, 26], 0.5 + L);
    const h = pad ? 10.5 : 17, v = Y / h, f = fr(v), n = pad ? 5 : 8, u = fr(A / 6.28318 * n * (pad ? 1 : 1) + (Math.floor(v) & 1) * 0.5), dx = (Math.min(u, 1 - u)) * 6.28318 / n * (pad ? 17 : 28), dy = (f - 0.80) * h, rv = Math.hypot(dx - 3.4, dy); let k = (0.40 + 0.60 * sm(0, 0.10, f)) * (0.52 + 0.48 * sm(0.3, 1.0, dx)) * (0.95 + 0.7 * L) * (0.86 + 0.28 * g) * (1.05 - 0.18 * f); let c = mix([94, 97, 102], [98, 62, 42], ru * 0.7); if (rv < 1.7) { c = [150, 146, 140]; k = (0.62 + 0.5 * sm(1.7, 0.4, rv)) * (0.9 + 0.4 * L); } return mul(c, k);
  },
  white(t, X, Y, Z, L) { // 象牙白的板甲、金邊、寶藍的布
    const [pad, A] = wrap(X, Y, Z), g = noise(X * 0.25 + 5, Y * 0.12 + Z * 0.2);
    if (t === 'red') return mul([44, 72, 152], (0.5 + 1.5 * L) * (0.94 + 0.06 * Math.cos(A * 40))); if (t === 'gold') return mul([200, 148, 56], 0.36 + 0.95 * L); if (t === 'gem') return mul([60, 110, 220], 0.5 + 1.5 * L);
    const h = pad ? 11 : Y < 92 ? 26 : 15, v = (Y + (pad ? 0 : 3.2 * Math.cos(A))) / h, f = fr(v), e = sm(0, 0.045, f); let k = (0.40 + 0.60 * e) * (0.74 + 0.95 * L) * (0.93 + 0.12 * g) * (1.06 - 0.16 * f); if (!pad && Y < 92) k *= 0.90 + 0.10 * Math.cos(A * 12); const c = mix([196, 188, 166], [172, 160, 132], sm(0.45, 0.8, g) * 0.6); return f > 0.955 ? mul([206, 156, 60], 0.6 + L) : mul(c, k);
  }
};
// 把每個三角形攤到貼圖上，照它在身上的位置決定那一點是什麼：紅布、金邊、黑甲各換一種材質
export function bake(g, src, set) {
  const Z_ = ZONE[set], im = src.image, W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), a = D.data, done = new Uint8Array(W * H), p = g.attributes.position, uv = g.attributes.uv, I = g.index;
  const px = (o, X, Y, Z) => {
    const r = a[o], gg = a[o + 1], b = a[o + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), L = (r * 0.3 + gg * 0.6 + b * 0.1) / 255, ax = Math.abs(X);
    if (mx < 16) { return; }
    const red = r > 40 && r > gg * 1.9 && r > b * 1.7, gold = !red && r > 60 && r > b * 1.7 && gg > r * 0.45; let R, G_, B;
    const q = Z_(red ? 'red' : gold && !(Y < 9 && set !== 'dr') ? 'gold' : mx - mn > 60 && b > r ? 'gem' : 'dark', X, Y, Z, L); R = q[0]; G_ = q[1]; B = q[2];
    a[o] = cl(R, 0, 255); a[o + 1] = cl(G_, 0, 255); a[o + 2] = cl(B, 0, 255);
  };
  for (let t = 0; t < I.count; t += 3) {
    const i = I.getX(t), j = I.getX(t + 1), k = I.getX(t + 2), x0 = uv.getX(i) * W, y0 = uv.getY(i) * H, x1 = uv.getX(j) * W, y1 = uv.getY(j) * H, x2 = uv.getX(k) * W, y2 = uv.getY(k) * H, d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(d) < 1e-6) continue;
    const X0 = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 1.5)), X1 = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2) + 1.5)), Y0 = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 1.5)), Y1 = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2) + 1.5));
    for (let v = Y0; v <= Y1; v++) for (let u = X0; u <= X1; u++) { const q = v * W + u; if (done[q]) continue; const s = ((u + 0.5 - x0) * (y2 - y0) - (x2 - x0) * (v + 0.5 - y0)) / d, w = ((x1 - x0) * (v + 0.5 - y0) - (u + 0.5 - x0) * (y1 - y0)) / d; if (s < 0 || w < 0 || s + w > 1) continue; done[q] = 1; const f = 1 - s - w; px(q * 4, p.getX(i) * f + p.getX(j) * s + p.getX(k) * w, p.getY(i) * f + p.getY(j) * s + p.getY(k) * w, p.getZ(i) * f + p.getZ(j) * s + p.getZ(k) * w); }
  }
  // 沒畫到的邊緣：抄旁邊畫好的
  for (let n = 0; n < 3; n++) { const L = []; for (let v = 1; v < H - 1; v++) for (let u = 1; u < W - 1; u++) { const q = v * W + u; if (done[q]) continue; for (const o of [1, -1, W, -W]) if (done[q + o]) { L.push(q, q + o); break; } } for (let i = 0; i < L.length; i += 2) { const q = L[i], o = L[i + 1]; for (let k = 0; k < 3; k++) a[q * 4 + k] = a[o * 4 + k]; done[q] = 2; } }
  x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = src.colorSpace; t.flipY = src.flipY; t.anisotropy = src.anisotropy; t.wrapS = src.wrapS; t.wrapT = src.wrapT; return t;
}
// ---- 龍角：沿曲線掃一圈，根部粗、尖端細，表面有一節一節的環 ----
const bone = new T.MeshLambertMaterial({ vertexColors: true });
function horn(P, r0, n = 26, m = 12, ring = 9, c0 = [0.20, 0.17, 0.10], c1 = [0.60, 0.50, 0.29]) {
  const c = new T.CatmullRomCurve3(P.map(v => new V(...v))), f = c.computeFrenetFrames(n, false), pos = [], col = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, q = c.getPointAt(t), r = r0 * Math.pow(1 - t, 0.75) * (1 + 0.10 * Math.max(0, Math.sin(t * ring * 6.283)) * (1 - t)) + 0.05, k = sm(0, 0.7, t), d = 1 - 0.16 * Math.max(0, -Math.sin(t * ring * 6.283)) * (1 - t); for (let j = 0; j < m; j++) { const a = j / m * 6.28318, C = Math.cos(a) * r, S = Math.sin(a) * r, N = f.normals[i], B = f.binormals[i]; pos.push(q.x + N.x * C + B.x * S, q.y + N.y * C + B.y * S, q.z + N.z * C + B.z * S); col.push(...mix(c0, c1, k).map(v => v * d)); if (i < n) { const o = i * m, j2 = (j + 1) % m; ix.push(o + j, o + j2, o + m + j, o + j2, o + m + j2, o + m + j); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const put = (w, g, m, o = 0.7) => { const q = new T.Mesh(g, m); q.castShadow = true; w.add(q); if (o) w.add(outline(g, o)); return q; };
let tile_; const tile = () => { if (tile_) return tile_; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), D = x.createImageData(N, N), a = D.data; for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const [k] = scale(u / N * 4 + 40, v / N * 6 + 60), o = (v * N + u) * 4; a[o] = 72 * k; a[o + 1] = 88 * k; a[o + 2] = 42 * k; a[o + 3] = 255; } x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return tile_ = t; };
const skin = (a, b) => { const t = tile().clone(); t.repeat.set(a, b); t.needsUpdate = true; return new T.MeshLambertMaterial({ map: t }); };
function mirX(g) { const q = g.clone(), p = q.attributes.position, I = q.index.array; for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i)); for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } q.computeVertexNormals(); return q; }
const both = (w, g, m, o) => { put(w, g, m, o); put(w, mirX(g), m, o); };
const mat = c => new T.MeshLambertMaterial({ color: c }), lathe = (L, n = 40) => new T.LatheGeometry(L.map(v => new T.Vector2(...v)), n), flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
let sky_; const skyT = () => { if (sky_) return sky_; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); night(x, 512, 256, 150); sky_ = new T.CanvasTexture(c); sky_.colorSpace = T.SRGBColorSpace; sky_.wrapS = T.RepeatWrapping; return sky_; };
function night(x, W, H, n) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1645'); g.addColorStop(0.55, '#1c2a78'); g.addColorStop(1, '#10184c'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const u = hash(i, 21) * W, v = hash(i, 22) * H, r = 30 + 50 * hash(i, 23), q = x.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, i % 2 ? 'rgba(120,70,190,.30)' : 'rgba(70,120,230,.26)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(u - r, v - r, r * 2, r * 2); } for (let i = 0; i < n; i++) { const u = hash(i, 31) * W, v = hash(i, 32) * H, s = 0.6 + 1.6 * hash(i, 33) ** 3; x.fillStyle = `rgba(${i % 5 ? '235,240,255' : '255,224,160'},${0.5 + 0.5 * hash(i, 34)})`; x.beginPath(); x.arc(u, v, s, 0, 7); x.fill(); if (s > 1.5) spark(x, u, v, s * 4, 'rgba(235,240,255,.85)'); } }
const spark = (x, u, v, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.22 : r; x.lineTo(u + Math.sin(a) * q, v - Math.cos(a) * q); } x.closePath(); x.fill(); };
// 一片壓扁的水滴：根在 p，往 d 伸 h 長，w 寬，t 厚，n 是面朝的方向（羽毛、馬耳、辮子、毛皮都用它）
const petal = (p, d, n, h, w, t, tip = 0.5) => { const g = new T.SphereGeometry(1, 12, 10), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = (q.getY(i) + 1) / 2, k = (1 - tip * y * y); q.setXYZ(i, q.getX(i) * w * k, y * h, q.getZ(i) * t * k); } const Y = new V(...d).normalize(), Z = new V(...n).addScaledVector(Y, -new V(...n).dot(Y)).normalize(), X = new V().crossVectors(Y, Z); g.applyMatrix4(new T.Matrix4().makeBasis(X, Y, Z).setPosition(...p)); g.computeVertexNormals(); return g; };
// 龍角冠：鱗片頭頂、眉骨、兩支往後上揚的大角、頰邊小角、頭頂一排背棘
const HELM = {
  dr() {
    const w = new T.Group(), top = new T.LatheGeometry([[18.4, 0], [18.8, 3], [18.2, 8], [15.6, 14], [10.5, 18.6], [4.5, 20.8], [0, 21.2]].map(v => new T.Vector2(...v)), 40); top.scale(1, 1, 1.06); put(w, top, skin(5, 1.6), 0.8);
    const rim = new T.LatheGeometry([[17.6, -3.4], [19.5, -3], [20.1, -1.2], [19.5, 0.8], [18, 1]].map(v => new T.Vector2(...v)), 40); rim.scale(1, 1, 1.05); put(w, rim, new T.MeshLambertMaterial({ color: 0x7d6d44 }), 0.7);
    both(w, horn([[1.5, 2.5, 20.4], [8, 6, 19.4], [14.5, 9.5, 14], [19, 14, 6]], 3.1, 20, 10, 4), bone, 0.6);                                     // 眉骨
    both(w, horn([[11, 11, -4], [18, 17, -13], [24, 26, -25], [26, 39, -33], [23, 53, -32]], 5.6, 34, 14, 12), bone, 0.8);                       // 大角
    both(w, horn([[17.5, -8, 2], [23, -11, -3], [28, -9, -11], [31, -3, -18]], 3.0, 18, 10, 5), bone, 0.6);                                    // 頰角
    for (let i = 0; i < 4; i++) { const a = 0.55 + i * 0.52, z = Math.cos(a) * 17.6, y = Math.sin(a) * 19.5, h = [7, 10.5, 10, 7.5][i]; put(w, horn([[0, y - 2, z], [0, y + h * 0.55, z - h * 0.10], [0, y + h, z - h * 0.55]], 2.7, 12, 8, 2).scale(1, 1, 1), bone, 0.5); }
    w.position.set(0, 187, 0); return w;
  },
  // 獵人木冠：綠布兜帽、樹枝編的圈、兩支帶小枝的木角
  hunt() {
    const w = new T.Group(), cloth = mat(0x40432a), wood = mat(0x6b4a28), top = lathe([[18.6, -6], [19.6, 0], [19.6, 6], [17.4, 13], [12, 19], [5, 22.6], [0, 23.4]]); top.scale(1, 1, 1.1).translate(0, 0, -1); put(w, top, cloth, 0.8);
    for (let k = 0; k < 3; k++) { const P = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28318, r = 20.4 + 1.5 * Math.cos(a * 7 + k * 2.094); P.push(new V(Math.sin(a) * r, 1.5 + 2.1 * Math.sin(a * 7 + k * 2.094), Math.cos(a) * r * 1.08 - 1)); } put(w, new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 88, 1.7, 6, true), k ? wood : mat(0x7d5932), 0.5); }
    const tw = (P, r) => both(w, horn(P, r, 16, 7, 0, [0.26, 0.165, 0.08], [0.44, 0.30, 0.16]), bone, 0.5); tw([[15, 4, 2], [23, 15, -2], [27, 29, -5], [25, 44, -3]], 3.0); tw([[23.5, 16, -2], [31, 21, 0], [37, 30, 1]], 2.0); tw([[27, 29, -5], [21, 35, -7], [18, 43, -9]], 1.7); tw([[26.5, 35, -5], [32, 40, -5], [34, 47, -4]], 1.5);
    const lf = mat(0x5f7a2c); for (const [x, y, z, a] of [[33, 27, 2, 0.5], [21, 38, -7, -0.6], [28, 24, 0, 1.4], [-29, 20, 1, -1.1], [-34, 45, -4, 0.3]]) { const g = new T.SphereGeometry(2.6, 8, 6); g.scale(0.55, 1.35, 0.22); g.rotateZ(a); g.translate(x, y, z); put(w, g, lf, 0.35); }
    w.position.set(0, 187, 0); return w;
  },
  // 星夜冠：深藍法冠，金箍，前後兩片尖瓣，頂端一彎月和一顆會亮的星
  star() {
    const w = new T.Group(), gold = mat(0xb98430), cloth = new T.MeshLambertMaterial({ map: skyT() }), g = lathe([[18.2, 0], [20.4, 8], [22, 17], [20.6, 27], [15.5, 38], [7, 47], [0, 51]], 44), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - 0.46 * sm(10, 44, y); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); put(w, g, cloth, 0.8);
    put(w, lathe([[17.8, -4], [19.8, -3.6], [20.4, -1], [20, 4], [21, 5.4], [20.2, 6.6], [18.4, 6.8]], 44), gold, 0.7); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28318, q = new T.OctahedronGeometry(1.9, 0); q.scale(0.8, 1.2, 0.5); q.rotateY(a); q.translate(Math.sin(a) * 20.6, 1.4, Math.cos(a) * 20.6); put(w, q, i % 2 ? mat(0x9fc4ff) : mat(0x8a2450), 0.3); }
    for (const s of [1, -1]) { const v = new T.BoxGeometry(3, 36, 1.2, 1, 12, 1), q = v.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + 25, r = 22 - 0.0125 * (y - 14) ** 2; q.setXYZ(i, q.getX(i), y, Math.max(2, r) * (1 - 0.46 * sm(10, 44, y)) + 0.7 + q.getZ(i)); } if (s < 0) v.rotateY(Math.PI); v.computeVertexNormals(); put(w, v, gold, 0.4); }
    const m = crescent(8.5, 2); m.rotateZ(Math.PI / 2); m.translate(0, 58, 0); put(w, m, gold, 0.5); const st = new T.Mesh(new T.OctahedronGeometry(3.6, 0).scale(0.8, 1.5, 0.8).translate(0, 60, 0), new T.MeshBasicMaterial({ color: new T.Color(0.9, 1.35, 2.2) })); w.add(st); w.position.set(0, 187, 0); return w;
  },
  // 典獄長鐵冠：八角鐵盔，面前一排鐵條，頂上一圈短刺
  gaol() {
    const w = new T.Group(), iron = mat(0x5d6066), dkI = mat(0x3a3c41), rust = mat(0x6e4226), top = new T.LatheGeometry([[19.4, 0], [19.8, 2], [19.6, 12], [13.5, 20], [4, 23.5], [0, 23.8]].map(v => new T.Vector2(...v)), 8); top.rotateY(Math.PI / 8); put(w, flat(top), iron, 0.8);
    for (const [y, r] of [[1, 20.8], [-35, 21.2]]) { const b = new T.CylinderGeometry(r, r, 4.4, 8, 1, true); b.rotateY(Math.PI / 8); const i = new T.CylinderGeometry(r - 1.6, r - 1.6, 4.4, 8, 1, true); i.rotateY(Math.PI / 8); put(w, flat(b.translate(0, y, 0)), rust, 0.7); w.add(new T.Mesh(i.translate(0, y, 0), new T.MeshLambertMaterial({ color: 0x3a2416, side: T.BackSide }))); const c = new T.RingGeometry(r - 1.6, r, 8, 1); c.rotateZ(Math.PI / 8); for (const s of [1, -1]) { const e = c.clone(); e.rotateX(s * -Math.PI / 2); e.translate(0, y + s * 2.2, 0); w.add(new T.Mesh(e, rust)); } }
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 6.28318, fr_ = Math.cos(a) > -0.2; if (!fr_) continue; const r = 20 * (0.962 + 0.02 * Math.cos(a * 8)); put(w, new T.CylinderGeometry(1.15, 1.15, 34, 8).translate(Math.sin(a) * r, -17, Math.cos(a) * r), iron, 0.45); }
    { const bk = new T.CylinderGeometry(19.6, 19.8, 33, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76); put(w, bk.translate(0, -17, 0), dkI, 0.6); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28318; put(w, flat(new T.ConeGeometry(2.6, i % 2 ? 9 : 15, 4).translate(0, i % 2 ? 6 : 9, 0).rotateX(0.28).rotateY(a).translate(Math.sin(a) * 18.4, 3, Math.cos(a) * 18.4)), iron, 0.5); }
    w.position.set(0, 187, 0); return w;
  },
  // 白騎士冠：象牙白的圓盔、金箍、馬耳、從額前編到後頸的鬃毛
  white() {
    const w = new T.Group(), iv = mat(0xb9b097), gold = mat(0xb98430), top = lathe([[18.6, -3], [19.6, 2], [19.2, 9], [16.2, 16], [10, 21], [4, 23], [0, 23.4]]); top.scale(1, 1, 1.1); put(w, top, iv, 0.8);
    const rim = lathe([[18, -4.6], [20.4, -4.2], [21, -2], [20.4, 0.4], [18.6, 0.8]]); rim.scale(1, 1, 1.09); put(w, rim, gold, 0.6);
    both(w, petal([10, 14, 3], [0.22, 1, -0.10], [0.45, 0, 1], 25, 5.6, 3.0, 0.86), iv, 0.6); both(w, petal([11.6, 22, 3.9], [0.22, 1, -0.10], [0.45, 0, 1], 14, 3.2, 1.7, 0.86), mat(0x6b3a26), 0);
    put(w, petal([0, 12, 17.5], [0, 1, 0.42], [0, 0, 1], 20, 3.2, 2.2, 0.8), gold, 0.5);
    for (let i = 0; i < 14; i++) { const A = 1.02 + i / 13 * 1.78, y = Math.sin(A) * 23, z = Math.cos(A) * 21.2, k = 1 - 0.022 * i; for (const e of [1, -1]) put(w, petal([e * 4.4 * k, y + 0.5, z], [-e * 0.62, Math.cos(A), -Math.sin(A)], [0, Math.sin(A), Math.cos(A)], 9.5 * k, 3.3 * k, 3.4 * k, 0.45), iv, 0.4); }
    w.position.set(0, 187, 0); return w;
  }
};
// 肩刺：每邊三支，跟著肩甲一起轉
const onPad = f => [-1, 1].map(s => { const w = new T.Group(); f(w, s); root.add(w); return w; });
const SPK = {
  dr: () => onPad((w, s) => { for (const [x, y, z, h, r] of [[9, 15, -10, 15, 2.6], [17, 10, -1, 12, 2.3], [15, 9, 9, 9, 1.9]]) put(w, horn([[s * x, y - 3, z], [s * (x + h * 0.35), y + h * 0.5, z - h * 0.2], [s * (x + h * 0.42), y + h, z - h * 0.62]], r, 14, 9, 3), bone, 0.5); }),
  hunt: () => onPad((w, s) => { const C = [0x4a3420, 0x5a4128, 0x3d2a19].map(mat); for (let k = 2; k >= 0; k--) for (let i = 0; i < 15; i++) { const a = -0.55 + (i + (k & 1) * 0.5) / 14 * (Math.PI + 1.1), r = 5 + k * 5.4, y = 21 - k * k * 1.7 - k * 0.6, x = Math.sin(a), z = Math.cos(a), h = 11 + 5 * hash(i, k), j = 0.5 * (hash(i, k + 7) - 0.5); put(w, petal([s * (x * r + 2), y, z * r], [s * (x + j * z), -0.42 - 0.34 * k, z - j * x], [s * x * 0.5, 1, z * 0.5], h, 3.0, 1.7, 0.9), C[Math.floor(hash(i, k + 3) * 3)], 0.3); } }), // 毛皮：一層一層垂下來
  star: () => onPad((w, s) => { const m = crescent(11, 2.2); m.rotateZ(Math.PI / 2); m.rotateY(s * 1.15); m.translate(s * 9, 21.5, 0); put(w, m, mat(0xb98430), 0.5); w.add(new T.Mesh(new T.OctahedronGeometry(3, 0).scale(0.8, 1.4, 0.8).translate(s * 9, 23.5, 0), new T.MeshBasicMaterial({ color: new T.Color(0.9, 1.35, 2.2) }))); }),
  gaol: () => onPad((w, s) => { const iron = mat(0x62656b); for (const [x, y, z, h] of [[8, 17, 0, 13], [15, 13, -8, 9], [15, 13, 8, 9]]) { const g = new T.ConeGeometry(3.2, h, 4); g.translate(0, h / 2 - 1.5, 0); g.rotateZ(-s * x * 0.05); g.rotateX(z * 0.045); g.translate(s * x, y, z); put(w, flat(g), iron, 0.5); } }), // 鐵刺
  white: () => onPad((w, s) => { const gold = mat(0xb98430), iv = mat(0xb9b097); for (let i = 0; i < 6; i++) put(w, petal([s * (10.5 + i * 0.5), 12 - i * 1.5, 7 - i * 2.7], [s * (0.34 + i * 0.05), 1 - i * 0.12, -0.50 - i * 0.16], [s, 0.25, 0.3], 24 - i * 1.6, 3.7, 1.0, 0.55), i ? iv : gold, 0.4); for (let i = 0; i < 4; i++) put(w, petal([s * (12.5 + i * 0.5), 10 - i * 1.6, 7 - i * 3.0], [s * 0.34, 1 - i * 0.14, -0.50 - i * 0.18], [s, 0.25, 0.3], 13 - i, 3.4, 1.0, 0.5), gold, 0.35); }) // 收起來的小羽翼
};
const limbs = {}, LIMB = { dr: [() => skinT(), 0xffffff, 0x7f7048, 0x7c8560], hunt: [null, 0x3e2a18, 0x6b4d2a, 0x9a7a58], star: [() => skyT(), 0xffffff, 0xb98430, 0x8c96d8], gaol: [null, 0x45484d, 0x6a5a4c, 0x8a8c92], white: [null, 0x9f977f, 0xb98430, 0xfff2dc] }; // 上臂的貼圖和顏色、護肘的金屬、手套的染色
export function garb(h, b) {
  if (!root || h + b === nowB) return; nowB = h + b; const H = h.split('-')[0], B = b.split('-')[0];
  if (HELM[H] && !helm[H]) root.add(helm[H] = HELM[H]()); for (const k in helm) helm[k].visible = k === H; if (SPK[B] && !spk[B]) spk[B] = SPK[B](); for (const k in spk) for (const q of spk[k]) q.visible = k === B;
  const q = LIMB[B]; if (q) { dk.map = q[0]?.() || null; dk.color.set(q[1]); au.color.set(q[2]); } else { dk.map = null; dk.color.copy(base[0]); au.color.copy(base[1]); } dk.needsUpdate = true;
  const tint = m => limbs[B + m.uuid] ??= Object.assign(m.clone(), { color: new T.Color(q[3]) }); lo.forEach((m, i) => { m.material = q ? tint(base[2][i]) : base[2][i]; }); hd.forEach((m, i) => { m.material = q ? tint(base[3][i]) : base[3][i]; });
}
let sk_; const skinT = () => { if (!sk_) { sk_ = tile().clone(); sk_.repeat.set(2.5, 1.6); sk_.needsUpdate = true; } return sk_; };
export function garbStep(Q, S) { for (const k in spk) for (let i = 0; i < 2; i++) { const w = spk[k][i]; if (!w.visible) continue; w.quaternion.copy(Q[i]); w.position.set(i ? 30 : -30, 139, 1).add(S[i]); } }
// ---- 龍翼披風：翼骨撐著薄膜，下緣在骨頭之間往上凹 ----
function wingCape(x) {
  const W = 256, H = 384, top = [92, 112, 128, 144, 164], end = [[8, 330], [66, 366], [128, 380], [190, 366], [248, 330]]; x.clearRect(0, 0, W, H); x.save(); x.lineCap = x.lineJoin = 'round';
  x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 300); x.lineTo(end[4][0], end[4][1]); for (let i = 3; i >= 0; i--) { const a = end[i + 1], b = end[i]; x.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 44, b[0], b[1]); } x.lineTo(0, 300); x.closePath(); x.clip();
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5c2c12'); g.addColorStop(0.45, '#8f4d1f'); g.addColorStop(0.8, '#a85f26'); g.addColorStop(1, '#5a2a10'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const s = i / 89, a = top[0] + (top[4] - top[0]) * s, b = -10 + (W + 20) * s; x.strokeStyle = i % 3 ? `rgba(40,14,4,${0.10 + 0.14 * hash(i, 1)})` : 'rgba(255,190,110,.10)'; x.lineWidth = 1 + 2.4 * hash(i, 2); x.beginPath(); x.moveTo(a, -10); x.quadraticCurveTo((a + b) / 2 + (b - 128) * 0.25, 130, b, H); x.stroke(); }
  for (let i = 0; i < 46; i++) { const u = hash(i, 5) * W, v = 60 + hash(i, 6) * 300; x.strokeStyle = 'rgba(70,20,8,.28)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (hash(i, 7) - 0.5) * 34, v + 10 + hash(i, 8) * 22); x.lineTo(u + (hash(i, 9) - 0.5) * 50, v + 26 + hash(i, 10) * 26); x.stroke(); } // 細血管
  const rib = (i, w, c) => { const [ex, ey] = end[i], a = top[i]; x.strokeStyle = c; for (let k = 0; k < 24; k++) { const t0 = k / 24, t1 = (k + 1) / 24, q = t => { const m = [(a + ex) / 2 + (ex - 128) * 0.28, 120]; return [(1 - t) ** 2 * a + 2 * t * (1 - t) * m[0] + t * t * ex, (1 - t) ** 2 * -8 + 2 * t * (1 - t) * m[1] + t * t * ey]; }; x.lineWidth = w * (1.15 - 0.75 * t1); x.beginPath(); x.moveTo(...q(t0)); x.lineTo(...q(t1)); x.stroke(); } };
  for (let i = 0; i < 5; i++) { rib(i, 15, '#17200c'); rib(i, 10.5, '#3c5423'); rib(i, 3.2, '#7d9a4a'); }
  x.fillStyle = '#2c3f19'; x.fillRect(0, 0, W, 20); x.fillStyle = '#c4b07a'; x.strokeStyle = '#2a1a0a'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(4 + i * 28, 16); x.lineTo(28 + i * 28, 16); x.lineTo(16 + i * 28, 38); x.closePath(); x.fill(); x.stroke(); } x.restore();
}

const base_ = (x, L) => { x.clearRect(0, 0, 256, 384); const g = x.createLinearGradient(0, 0, 0, 384); L.forEach((c, i) => g.addColorStop(i / (L.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, 256, 384); }, trim = (x, c, d, w = 12) => { x.strokeStyle = c; x.lineWidth = w; x.strokeRect(9, -20, 238, 392); x.strokeStyle = d; x.lineWidth = 2; x.strokeRect(17, -20, 222, 384); x.strokeRect(2, -20, 252, 402); }, folds = (x, c, n = 200) => { for (let i = 0; i < n; i++) { x.strokeStyle = `rgba(${c},${0.04 + 0.13 * hash(i, 41)})`; x.lineWidth = 0.6 + 2 * hash(i, 42); const u = hash(i, 43) * 256, v = hash(i, 44) * 300; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 8 * (hash(i, 45) - 0.5), v + 60 + 120 * hash(i, 46)); x.stroke(); } };
export const CAPES = {
  dr: wingCape,
  hunt(x) { // 破碎的下襬、補丁、縫線、乾葉子
    base_(x, ['#2c3218', '#414a26', '#363c1e', '#26200f']); folds(x, '14,14,4', 260); for (let i = 0; i < 9; i++) { const u = 14 + hash(i, 51) * 190, v = 50 + hash(i, 52) * 250, w = 28 + 30 * hash(i, 53), h = 26 + 34 * hash(i, 54); x.save(); x.translate(u, v); x.rotate((hash(i, 55) - 0.5) * 0.5); x.fillStyle = ['#5a4a26', '#4d5a2c', '#3a2c18', '#66592f'][i % 4]; x.globalAlpha = 0.85; x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.setLineDash([6, 5]); x.strokeStyle = '#a8905a'; x.lineWidth = 2; x.strokeRect(2.5, 2.5, w - 5, h - 5); x.restore(); }
    for (let i = 0; i < 44; i++) { const u = hash(i, 61) * 256, v = 20 + hash(i, 62) * 340; x.save(); x.translate(u, v); x.rotate(hash(i, 63) * 6.3); x.fillStyle = ['#6f7a30', '#8a7230', '#55652a', '#7a5426'][i % 4]; x.beginPath(); x.ellipse(0, 0, 9, 4, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,16,6,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); x.stroke(); x.restore(); }
    x.fillStyle = '#4a331c'; x.fillRect(0, 0, 256, 16); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 17; i++) { const u = i * 16, h = 14 + 40 * hash(i, 71); x.beginPath(); x.moveTo(u - 7 + 6 * hash(i, 72), 390); x.lineTo(u, 384 - h); x.lineTo(u + 8 + 5 * hash(i, 73), 390); x.closePath(); x.fill(); } x.globalCompositeOperation = 'source-over';
  },
  star(x) { // 夜空：月相、星座、流星
    x.clearRect(0, 0, 256, 384); night(x, 256, 384, 190); folds(x, '4,6,30', 120); const L = [[62, 236], [92, 214], [128, 226], [152, 200], [188, 212], [204, 246], [170, 262], [152, 200]]; x.strokeStyle = 'rgba(214,176,96,.75)'; x.lineWidth = 1.6; x.beginPath(); L.forEach(p => x.lineTo(...p)); x.stroke(); for (const p of L) spark(x, ...p, 7, '#ffe6a8');
    x.save(); x.shadowColor = 'rgba(255,236,190,.8)'; x.shadowBlur = 16; x.fillStyle = '#f2dfa8'; x.beginPath(); x.arc(128, 112, 42, 0.62, 5.66, false); x.arc(150, 112, 34, 5.15, 1.13, true); x.closePath(); x.fill(); x.restore(); spark(x, 156, 112, 17, '#ffffff'); for (const [u, k] of [[60, 0.35], [94, 0.7], [128, 1], [162, 0.7], [196, 0.35]]) { x.fillStyle = '#d8a94c'; x.beginPath(); x.arc(u, 318, 10, 0, 7); x.fill(); if (k < 1) { x.fillStyle = '#141d56'; x.beginPath(); x.arc(u + (u < 128 ? 1 : -1) * 20 * k * 0.8, 318, 10, 0, 7); x.fill(); } } trim(x, '#c8963a', '#6d4a12');
  },
  gaol(x) { // 粗黑布，鐵鍊縱橫鎖住
    base_(x, ['#1f1d1c', '#2e2a28', '#292422', '#1a1614']); folds(x, '0,0,0', 240); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(110,56,26,${0.10 + 0.14 * hash(i, 81)})`; x.beginPath(); x.ellipse(hash(i, 82) * 256, hash(i, 83) * 384, 10 + 26 * hash(i, 84), 6 + 14 * hash(i, 85), hash(i, 86) * 3, 0, 7); x.fill(); }
    const chain = (a, b) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15), r = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i <= n; i++) { const u = a[0] + (b[0] - a[0]) * i / n, v = a[1] + (b[1] - a[1]) * i / n; x.save(); x.translate(u, v); x.rotate(r); const e = i % 2; for (const [c, w] of [['#0c0b0b', 8], ['#7d8188', 5], ['#c2c6cc', 1.4]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); if (e) { x.moveTo(-9, 0); x.lineTo(9, 0); } else x.ellipse(0, w < 2 ? -1 : 0, 10, 6, 0, 0, 7); x.stroke(); } x.restore(); } };
    chain([52, 8], [52, 372]); chain([204, 8], [204, 372]); chain([52, 80], [204, 200]); chain([204, 80], [52, 200]); chain([52, 300], [204, 300]); x.save(); x.translate(128, 142); x.fillStyle = '#5c5f66'; x.strokeStyle = '#0c0b0b'; x.lineWidth = 4; x.strokeStyle = '#8d9198'; x.lineWidth = 9; x.beginPath(); x.arc(0, -18, 19, Math.PI, 0); x.stroke(); x.strokeStyle = '#0c0b0b'; x.lineWidth = 3; x.beginPath(); x.rect(-29, -16, 58, 48); x.fill(); x.stroke(); x.fillStyle = '#0c0b0b'; x.beginPath(); x.arc(0, 3, 7, 0, 7); x.rect(-3, 4, 6, 17); x.fill(); for (const [u, v] of [[-23, -10], [23, -10], [-23, 26], [23, 26]]) { x.fillStyle = '#8a5230'; x.beginPath(); x.arc(u, v, 3.2, 0, 7); x.fill(); } x.restore();
    x.fillStyle = '#4e4640'; x.fillRect(0, 0, 256, 14); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 11; i++) { const u = i * 26, h = 6 + 20 * hash(i, 91); x.beginPath(); x.moveTo(u - 9, 390); x.lineTo(u + 3, 384 - h); x.lineTo(u + 13, 390); x.closePath(); x.fill(); } x.globalCompositeOperation = 'source-over';
  },
  white(x) { // 象牙白、金邊、寶藍的騎士紋章
    base_(x, ['#d8cfb8', '#e4dcc6', '#d6ccb2', '#b9ad90']); folds(x, '110,92,58', 200); x.fillStyle = '#2a4590'; x.fillRect(16, 296, 224, 26); x.fillStyle = '#c8963a'; x.fillRect(16, 293, 224, 4); x.fillRect(16, 321, 224, 4); for (let i = 0; i < 8; i++) { x.save(); x.translate(32 + i * 27.4, 309); x.rotate(Math.PI / 4); x.fillStyle = '#e2b650'; x.fillRect(-5, -5, 10, 10); x.restore(); }
    x.font = '170px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = '#c8963a'; x.fillStyle = '#2a4590'; x.strokeText('♞\uFE0E', 128, 170); x.fillText('♞\uFE0E', 128, 170); trim(x, '#c8963a', '#6d4a12');
  }
};
