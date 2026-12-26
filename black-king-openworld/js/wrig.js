// 典獄長的骨架：軀幹、手腳各自是硬的零件，用反向運動接起來
import * as T from './three.js?v=0a2ba99c';
const V = T.Vector3, HIP = 92, L1 = 42, L2 = 50, A1 = 36, A2 = 40, ax = new V(), ay = new V(), az = new V(), m4 = new T.Matrix4();
const orient = (o, d, f) => { ay.copy(d).multiplyScalar(-1).normalize(); az.copy(f).addScaledVector(ay, -f.dot(ay)); if (az.lengthSq() < 1e-6) az.set(0, 0, 1).addScaledVector(ay, -ay.z); az.normalize(); ax.crossVectors(ay, az); m4.makeBasis(ax, ay, az); o.quaternion.setFromRotationMatrix(m4); };
export const PARTS = ['wdb', 'wdt', 'wds', 'wdu', 'wdf', 'wdw', 'wdl'];
// 姿勢：c 蹲低、x 前傾、y 扭腰、z 側傾、hx 骨盆轉、w 武器握點 [x,y,z]、d 柄的方向、e 刃口的方向、g 雙手 0–1、l 左手位置、f [左腳 x,z,抬高, 右腳 x,z,抬高]
export const REST = { c: 7, x: 0.10, y: 0, z: 0, w: [-44, 78, 16], d: [0.34, 0.90, 0.28], e: [0, -0.2, 1], g: 0, l: [50, 92, 30], f: [21, 6, 0, -21, -8, 0] };
export const mix = (a, b, t) => { const o = {}; for (const k in REST) { const p = a[k] ?? REST[k], q = b[k] ?? REST[k]; o[k] = Array.isArray(p) ? p.map((v, i) => v + (q[i] - v) * t) : p + (q - p) * t; } return o; };
export class Rig {
  constructor(mk) {   // mk(名稱) 傳回一個有網格的群組
    this.g = new T.Group(); this.b = new T.Group(); this.tr = new T.Group(); this.g.add(this.b); this.b.add(this.tr); const body = mk('wdb'); body.position.y = -HIP; this.tr.add(body); this.th = []; this.sh = []; this.up = []; this.lo = [];
    for (let i = 0; i < 2; i++) { this.th.push(mk('wdt')); this.sh.push(mk('wds')); this.b.add(this.th[i], this.sh[i]); this.up.push(mk('wdu')); this.lo.push(mk('wdf')); this.tr.add(this.up[i], this.lo[i]); if (!i) { this.up[i].scale.x = this.lo[i].scale.x = 1; } else { this.up[i].scale.x = this.lo[i].scale.x = -1; } }
    this.w = mk('wdw'); this.lamp = mk('wdl'); this.tr.add(this.w, this.lamp); this.lamp.scale.setScalar(0.95); this.sw = [0, 0, 0, 0];
  }
  leg(i, fx, fz, fy, c, hy) { // i 0 左腳（+x）、1 右腳
    const s = i ? -1 : 1, H = new V(s * 14 * Math.cos(hy), HIP - 2 - c, -s * 14 * Math.sin(hy)), F = new V(fx, L2 + fy, fz), d = new V(fx, fy + 50, fz).sub(H); F.set(fx, fy, fz); // 膝蓋：腳踝到髖
    const A = new V(fx, fy + 8, fz - 2), l2 = L2 - 8; d.copy(A).sub(H); let l = d.length(); const mx = L1 + l2 - 0.5; if (l > mx) { d.multiplyScalar(mx / l); l = mx; } const n = d.clone().normalize(), ca = (L1 * L1 + l * l - l2 * l2) / (2 * L1 * l), h = Math.sqrt(Math.max(0, 1 - ca * ca)) * L1, p = new V(s * 0.25 + Math.sin(hy) * 0.5, 0, 1); p.addScaledVector(n, -p.dot(n)).normalize(); const K = H.clone().addScaledVector(n, ca * L1).addScaledVector(p, h);
    this.th[i].position.copy(H); orient(this.th[i], K.clone().sub(H), p); this.sh[i].position.copy(K); orient(this.sh[i], A.clone().sub(K), new V(s * 0.22 + Math.sin(hy) * 0.6, 0, 1));
  }
  arm(i, tgt, rod, hint) { // i 0 右手（-x）、1 左手
    const s = i ? 1 : -1, sh = new V(s * 39, 156 - HIP, 0), d = tgt.clone().sub(sh); let l = d.length(); const mx = A1 + A2 - 1; if (l > mx) { d.multiplyScalar(mx / l); l = mx; } l = Math.max(l, 14); d.normalize(); const ca = Math.min(1, (A1 * A1 + l * l - A2 * A2) / (2 * A1 * l)), h = Math.sqrt(Math.max(0, 1 - ca * ca)) * A1, n = hint.clone().addScaledVector(d, -hint.dot(d)).normalize(), e = sh.clone().addScaledVector(d, ca * A1).addScaledVector(n, h), t = sh.clone().addScaledVector(d, l);
    this.up[i].position.copy(sh); orient(this.up[i], e.clone().sub(sh), new V(0, 0, 1)); this.lo[i].position.copy(e); const f = t.clone().sub(e), dd = f.clone().normalize(), z = new V().crossVectors(rod, dd); if (i) z.negate(); if (z.lengthSq() < 0.02) z.set(0, 0, 1); orient(this.lo[i], f, z); return t;
  }
  pose(p, o = {}) {
    this.b.position.y = o.y || 0; this.b.rotation.y = 0; const hy = o.hy || 0; this.tr.position.set(0, HIP - p.c, 0); this.tr.rotation.set(p.x, p.y, p.z, 'YXZ'); const f = p.f; this.leg(0, f[0], f[1], f[2], p.c, hy); this.leg(1, f[3], f[4], f[5], p.c, hy);
    const D = new V(...p.d).normalize(), E = new V(...p.e); E.addScaledVector(D, -E.dot(D)).normalize(); const Y = E.clone().negate(), X = new V().crossVectors(Y, D); m4.makeBasis(X, Y, D); this.w.quaternion.setFromRotationMatrix(m4);
    const G0 = new V(p.w[0], p.w[1] - HIP, p.w[2]), t = this.arm(0, G0, D, new V(-1, -0.7, -0.8)); this.w.position.copy(t).addScaledVector(D, -8); const q = t.clone().addScaledVector(D, -34), l = new V(p.l[0], p.l[1] - HIP, p.l[2]).lerp(q, p.g), rod = new V(1, 0, 0).lerp(D, p.g); const L = this.arm(1, l, rod.normalize(), new V(1, -0.6, -0.8)); this.lamp.visible = o.lamp !== false; this.lamp.position.copy(p.g > 0.5 ? new V(30, 6, -6) : L); this.hand = L; const u = this.sw; this.lamp.rotation.set(-p.x + u[0], 0, -p.z + u[2]);
  }
}
