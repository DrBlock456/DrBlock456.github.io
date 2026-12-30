import * as T from '../lib/three.module.min.js';
export { T };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
export const dampAng = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
export const ease = t => t * t * (3 - 2 * t);
export function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* 幾何合併器：把很多方塊、面、現成幾何收成一個 mesh，減少繪製次數。
   m 是目前的座標變換；wu/wv 是貼圖上「純白」那一格，沒貼圖的零件都指到那裡 */
export class Geo {
  constructor(wu = 0, wv = 0) { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.m = new T.Matrix4(); this.wu = wu; this.wv = wv; }
  at(x = 0, y = 0, z = 0, ry = 0) { this.m.makeRotationY(ry).setPosition(x, y, z); return this; }
  quad(a, b, c, d, col = 0xffffff, uv = null) { // 逆時針 a b c d
    const v = [a, b, c, d].map(q => new T.Vector3(...q).applyMatrix4(this.m));
    const n = v[1].clone().sub(v[0]).cross(v[3].clone().sub(v[0])).normalize(), k = this.p.length / 3, C = tmpC.set(col);
    v.forEach((q, j) => { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(C.r, C.g, C.b);
      if (uv) this.u.push(j === 1 || j === 2 ? uv[2] : uv[0], j > 1 ? uv[3] : uv[1]); else this.u.push(this.wu, this.wv); });
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this;
  }
  box(x, y, z, w, h, d, col = 0xffffff, r = null) { const g = new T.BoxGeometry(w, h, d); return this.add(g, x, y, z, col, r); }
  cyl(x, y, z, r1, r2, h, seg, col, r = null) { return this.add(new T.CylinderGeometry(r1, r2, h, seg), x, y, z, col, r); }
  ball(x, y, z, rx, ry, rz, col, seg = 10) { const g = new T.SphereGeometry(1, seg, Math.max(6, seg * .7 | 0)); g.scale(rx, ry, rz); return this.add(g, x, y, z, col); }
  add(g, x = 0, y = 0, z = 0, col = 0xffffff, r = null) {
    tmpM.makeRotationFromEuler(r ? tmpE.set(...r) : tmpE.set(0, 0, 0)).setPosition(x, y, z).premultiply(this.m); g.applyMatrix4(tmpM);
    const P = g.attributes.position, N = g.attributes.normal, k = this.p.length / 3, C = tmpC.set(col);
    for (let j = 0; j < P.count; j++) { this.p.push(P.getX(j), P.getY(j), P.getZ(j)); this.n.push(N.getX(j), N.getY(j), N.getZ(j)); this.c.push(C.r, C.g, C.b); this.u.push(this.wu, this.wv); }
    if (g.index) for (const q of g.index.array) this.i.push(k + q); else for (let j = 0; j < P.count; j++) this.i.push(k + j);
    g.dispose(); return this;
  }
  build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const tmpC = new T.Color(), tmpM = new T.Matrix4(), tmpE = new T.Euler();
/* 沿 z 軸把一串八邊形截面接成車殼。站點：[z, 底, 肩, 頂, 半寬, 頂半寬] */
export function loft(st) {
  const ring = ([z, yb, ys, yt, w, wt]) => [[w * .86, yb, z], [w, yb + (ys - yb) * .35, z], [w, ys, z], [wt, yt, z], [-wt, yt, z], [-w, ys, z], [-w, yb + (ys - yb) * .35, z], [-w * .86, yb, z]];
  const v = [], R = st.map(ring), tri = (a, b, c) => v.push(...a, ...b, ...c);
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 8; j++) { const k = (j + 1) % 8, a = R[i][j], b = R[i][k], c = R[i + 1][k], d = R[i + 1][j]; tri(a, b, c); tri(a, c, d); }
  const cap = (r, f) => { for (let j = 1; j < 7; j++) f ? tri(r[0], r[j], r[j + 1]) : tri(r[0], r[j + 1], r[j]); };
  cap(R[0], false); cap(R.at(-1), true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function tex(c, o = {}) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; }
