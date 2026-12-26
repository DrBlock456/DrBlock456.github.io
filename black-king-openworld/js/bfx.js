// 王的招式共用：身體或武器實際掃到才算命中、刀光、預判走位、震波、連招
import * as T from './three.js?v=0a2ba99c';
import { floorY } from './world.js?v=0a2ba99c';
import { G, clamp, angd } from './state.js?v=0a2ba99c';
import * as F from './fx.js?v=0a2ba99c'; import { sfx } from './audio.js?v=0a2ba99c';
const { R } = F, V = T.Vector3, NR = 160;
// 刀光：走過的地方連成一整片，外緣最亮，越舊越淡
export class Ribbon {
  constructor(scn, col, life = 0.24) {
    this.L = []; this.life = life; const g = this.g = new T.BufferGeometry(), I = []; for (const k of ['position', 'a']) { const b = new T.BufferAttribute(new Float32Array(NR * 6), 3); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); } for (let i = 0; i < NR - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I);
    const m = this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(...col) } }, vertexShader: 'attribute vec3 a;varying vec3 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 c;void main(){float e=pow(v.x,2.2),r=smoothstep(.86,.97,v.x)*smoothstep(1.,.985,v.x),s=.78+.22*sin(v.x*46.+sin(v.x*17.)*3.);gl_FragColor=vec4((c*(e*.85*s+.06)+vec3(1.,.96,.88)*r*.9)*v.y*v.y,1.);}' })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scn.add(m);
  }
  color(c) { this.m.material.uniforms.c.value.setRGB(...c); }
  // 從上一幀的位置繞著軸心補成圓弧
  add(tp, a, b, pv) { for (let i = 1; i <= 4; i++) { const t = i / 4, q = [a, b].map((e, k) => { const o = tp[k].clone().sub(pv), n = e.clone().sub(pv), lo = o.length(), ln = n.length(); return o.lerp(n, t).setLength(lo + (ln - lo) * t).add(pv); }); this.L.push([q[0], q[1], 0]); } if (this.L.length > NR) this.L.splice(0, this.L.length - NR); }
  step(dt) { const L = this.L, l = this.life; for (const q of L) q[2] += dt; while (L.length && L[0][2] > l) L.shift(); const n = L.length, P = this.g.attributes.position, A = this.g.attributes.a; this.m.visible = n > 1; if (n < 2) return; for (let i = 0; i < n; i++) { const [p, q, t] = L[i]; P.setXYZ(i * 2, p.x, p.y, p.z); P.setXYZ(i * 2 + 1, q.x, q.y, q.z); const k = Math.max(0, 1 - t / l) * Math.min(1, i / 4, (n - 1 - i) / 2 + 0.4); A.setXYZ(i * 2, 0, k, i); A.setXYZ(i * 2 + 1, 1, k, i); } P.needsUpdate = A.needsUpdate = true; this.g.setDrawRange(0, (n - 1) * 6); }
  clear() { this.L.length = 0; this.m.visible = false; }
}
// 一段線（爪子、頭、尾巴、劍）從上一幀掃到這一幀，碰到主角才算；翻滾中不算
export function swipe(me, s, a, b, rad, dm, kb = 11) {
  const p = G.p, tp = s.tp; s.tp = [a, b]; if (s.did || p.hp <= 0 || !(dm > 0)) return 0; const n = tp ? clamp(Math.ceil(Math.max(tp[0].distanceTo(a), tp[1].distanceTo(b)) / 0.5), 1, 9) : 1, m = clamp(Math.ceil(a.distanceTo(b) / 0.5), 1, 24), t = new V(), u = new V(), w = new V();
  for (let i = 1; i <= n; i++) { if (tp) { u.copy(tp[0]).lerp(a, i / n); w.copy(tp[1]).lerp(b, i / n); } else { u.copy(a); w.copy(b); } for (let k = 0; k <= m; k++) { t.copy(u).lerp(w, k / m); const y = clamp(t.y, p.y + 0.25, p.y + 1.75); if (Math.hypot(t.x - p.x, t.z - p.z) < rad + 0.34 && Math.abs(t.y - y) < rad) { if (p.inv > 0) return 0; s.did = 1; const dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz) || 1; G.hurtP(dm, me, dx / l * kb, dz / l * kb); sfx('hit'); F.spark(p.x, p.y + 1.2, p.z, 14, [1, 0.8, 0.5], 8); return 1; } } }
  return 0;
}
// 主角走動的方向：遠程招式會抓提前量
let lx = 0, lz = 0, vx = 0, vz = 0;
export function track(dt) { const p = G.p; if (dt > 0) { let a = (p.x - lx) / dt, b = (p.z - lz) / dt; const l = Math.hypot(a, b); if (l > 30) a = b = 0; else if (l > 9) { a *= 9 / l; b *= 9 / l; } const k = 1 - Math.exp(-7 * dt); vx += (a - vx) * k; vz += (b - vz) * k; } lx = p.x; lz = p.z; }
export const lead = (t, k = 1) => ({ x: G.p.x + vx * t * k, z: G.p.z + vz * t * k });
// 貼地往外擴的震波，跳起來就能躲
export function ring(me, x, y, z, o) {
  const { r1 = 14, v = 13, dm = 16, c = [1, 0.7, 0.35], c2, w = 0.7, k0 = 0, h = 0.55, r0 = 1.5, dust = 1 } = o; let r = r0, t = -k0, hit = 0; me.shot((dt, end) => {
    if (end) return false; t += dt; if (t < 0) return true; if (r === r0) F.arc({ x, y: y + 0.25, z, full: 1, s0: r0, s1: r1 * 1.06, l: (r1 - r0) / v, c }); r += v * dt; const n = Math.min(9, 3 + r * 0.45), p = G.p; for (let i = 0; i < n; i++) { const a = R(6.28), X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (dust) F.dust.add({ x: X, y: y + 0.2, z: Z, vy: R(1, 3), vx: Math.sin(a) * 3, vz: Math.cos(a) * 3, s: 0.5, gs: 1.4, l: 0.45, c: [0.58, 0.52, 0.44], a: 0.5, k: 1, dr: 2 }); if (i % 2 || !dust) F.glow.add({ x: X, y: y + 0.35, z: Z, vy: 2, s: 0.55, l: 0.3, c, c2: c2 || c, k: 1, a: 0.7 }); }
    const e = Math.hypot(p.x - x, p.z - z) || 1; if (!hit && Math.abs(e - r) < w && p.y - y < h && p.y - y > -2) { if (p.inv > 0) hit = 1; else { hit = 1; G.hurtP(dm, me, (p.x - x) / e * 9, (p.z - z) / e * 9); } } return r < r1;
  });
}
// 留在地上一陣子的火／毒
export function pool(me, x, y, z, o) {
  const { r = 1.8, l = 3, dm = 4, c = [1, 0.7, 0.25], c2 = [0.9, 0.2, 0], n = 0.9 } = o; let t = 0, h = 0.12; const w = F.warn({ x, z, y, w: r * 2.3, t: l, shape: 2, c, a: 0.5, fix: 1 }); me.shot((dt, end) => { if (end || t > l) { F.unwarn([w]); return false; } t += dt; h -= dt; const f = Math.min(1, (l - t) * 2); if (Math.random() < n * f) { const a = R(6.28), q = Math.sqrt(R(1)) * r; F.glow.add({ x: x + Math.cos(a) * q, y: y + 0.1, z: z + Math.sin(a) * q, vy: R(0.8, 2.6), s: R(0.3, 0.7), gs: -0.2, l: R(0.3, 0.7), c, c2, k: 1, a: 0.7 }); } const p = G.p; if (h <= 0 && t < l - 0.25 && Math.hypot(p.x - x, p.z - z) < r + 0.1 && p.y - y < 0.7) { h = 0.7; G.hurtP(dm, me); } return true; });
}
// 挑招：依距離給權重，剛用過的不會馬上又來
export function pick(me, L) { me.cdn ??= {}; let s = 0; const A = Object.entries(L).map(([k, w]) => { w *= me.cdn[k] > 0 ? 0 : k === me.last ? 0.15 : 1; s += w = Math.max(0, w); return [k, w]; }); for (const k in me.cdn) me.cdn[k]--; let r = R(s); for (const [k, w] of A) if (w > 0 && (r -= w) <= 0) { me.last = k; me.cdn[k] = 1; return k; } const k = A[0][0]; me.last = k; return k; }
export const healing = () => G.p.drink > 0 && G.p.hp > 0;
void floorY; void angd;
// 飛出去的劍氣：彎月形，橫的跳過去、直的往旁邊閃
let cg = null; const crescentG = () => cg ??= (() => { const N = 28, P = [], A = [], I = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, a = u * 1.25, w = 0.42 * Math.pow(1 - u * u, 0.8) + 0.004; for (const [k, r] of [[0, 1 - w], [0.7, 1 - w * 0.25], [1, 1]]) { P.push(Math.sin(a) * r / Math.sin(1.25), 0, (Math.cos(a) * r - 1) * 0.95); A.push(k, 1 - Math.abs(u) ** 3); } } for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(A, 2)); g.setIndex(I); return g; })();
export function wave(me, x, y, z, a, o) {
  const { v = 24, w = 3, dm = 14, c = [0.5, 0.75, 1], vert = 0, tilt = 0, l = 1.5, h = 1.0, home = 0 } = o, scn = o.scn || G.scn, grp = new T.Group(), ms = [], s = Math.sin(a), k = Math.cos(a); let t = 0, hit = 0, d = 0;
  for (const [q, e, al] of [[1, 0, 1], [1.16, 0.16, 0.5], [0.9, -0.12, 0.6]]) { const m = new T.Mesh(crescentG(), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(...c) }, k: { value: al } }, vertexShader: 'attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k;void main(){float e=smoothstep(0.,.75,v.x),r=smoothstep(.55,.9,v.x)*smoothstep(1.02,.93,v.x);gl_FragColor=vec4((c*e*.95+vec3(1.)*r*.95)*k*v.y,1.);}' })); m.frustumCulled = false; m.renderOrder = 6; m.scale.setScalar(w * q); m.position.y = e; m.rotation.x = e * 0.5; grp.add(m); ms.push(m); }
  grp.rotation.set(0, a, vert ? Math.PI / 2 : tilt, 'YXZ'); const y0 = y; scn.add(grp); me.shot((dt, end) => {
    t += dt; if (end || t > l) { scn.remove(grp); for (const m of ms) m.material.dispose(); return false; } const p = G.p; x += s * v * dt; z += k * v * dt; d += v * dt; y = o.fy ? o.fy(x, z) : y0; const Y = y + (vert ? w * 0.72 : h); grp.position.set(x, Y, z); const f = Math.min(1, (l - t) * 4, t * 14); ms.forEach((m, i) => { m.material.uniforms.k.value = [1, 0.5, 0.6][i] * f; }); void home;
    for (let i = 0; i < 2; i++) { const e = vert ? 0 : R(-w, w) * 0.8; F.glow.add({ x: x + k * e - s * 0.6, y: vert ? y + R(0.1, w * 1.2) : Y, z: z - s * e - k * 0.6, vx: -s * 3, vz: -k * 3, vy: R(0.5, 2), s: R(0.2, 0.5), gs: -0.3, l: 0.3, c, k: 1, a: 0.8 }); } if (vert && Math.random() < 0.7) F.dust.add({ x, y: y + 0.1, z, vx: k * R(-4, 4), vz: -s * R(-4, 4), vy: R(1, 3), s: 0.5, gs: 1.4, l: 0.5, c: [0.6, 0.55, 0.47], a: 0.5, k: 1, dr: 2 });
    if (!hit && p.hp > 0) { const dx = p.x - x, dz = p.z - z, al = dx * s + dz * k, ac = dx * k - dz * s; if (al < 0.7 && al > -(vert ? 0.9 : 0.6 + Math.abs(ac) * 0.45) - v * dt && Math.abs(ac) < (vert ? 0.75 : w * 0.92) && (vert ? p.y - y < w * 1.4 : p.y < Y - 0.15 && p.y + 1.75 > Y - 0.3)) { if (p.inv > 0) { if (p.dodge > 0) hit = 1; } else { hit = 1; G.hurtP(dm, me, s * 10, k * 10); F.spark(p.x, p.y + 1.1, p.z, 16, c, 9); } } } return true;
  });
}
// 光刃：套在劍上的發光劍身（模型座標，朝 -y 伸出去）
export function lightBlade(len, w, cs) { const g = new T.Group(); g.matrixAutoUpdate = false; cs.forEach(([k, c, o]) => { const m = new T.Mesh(new T.ConeGeometry(w * k, len, 4, 1).rotateX(Math.PI).translate(0, -len / 2, 0).scale(1, 1, 0.34), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1, blending: o < 1 ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide })); m.frustumCulled = false; g.add(m); }); g.visible = false; return g; }
// 飛鏢：從 a 射向抓好提前量的位置，打到地面炸開
export function dart(me, m, a, o) {
  const { v = 27, dm = 9, c = [1, 0.78, 0.3], r = 1, y0 = 0, spl = 1.5, k0 = 0, hold } = o; let t = -k0, d = null, q = a; const Y = new T.Vector3(0, 1, 0); me.shot((dt, end) => {
    if (end) { m.removeFromParent(); return false; } t += dt; const p = G.p; if (t < 0) { const h = hold?.(t); if (h) q = h; m.position.copy(q); const e = lead(q.distanceTo(p) / v, 0.9), w = new T.Vector3(e.x - q.x, p.y + 0.9 - q.y, e.z - q.z).normalize(); m.quaternion.setFromUnitVectors(Y, w); if (Math.random() < 0.4) F.glow.add({ x: q.x, y: q.y, z: q.z, s: 0.5, l: 0.2, c, k: 1, a: 0.6 }); return true; }
    if (!d) { q = q.clone(); const e = lead(q.distanceTo(p) / v, 0.9); d = new T.Vector3(e.x - q.x, p.y + 0.7 - q.y, e.z - q.z).normalize(); m.quaternion.setFromUnitVectors(Y, d); sfx('zap', q.x, q.z); F.flash(q.x, q.y, q.z, 1.4, c, 0.1); } const b = q.clone(); q.addScaledVector(d, v * dt); m.position.copy(q); F.trail(b.addScaledVector(d, -1), q, 0.3, c, 0.18, 0.4); const near = Math.hypot(p.x - q.x, p.y + 0.9 - q.y, p.z - q.z) < r; if (near && p.inv > 0) return true;
    if (near || q.y < y0 + 0.2 || t > 3) { m.removeFromParent(); F.spark(q.x, Math.max(y0 + 0.2, q.y), q.z, 14, c, 9, { s: 1.6 }); F.flash(q.x, q.y, q.z, 1.8, c, 0.1); F.puff(q.x, y0, q.z, 4, { s: 1.2, v: 4 }); sfx('shatter', q.x, q.z); if (near || Math.hypot(p.x - q.x, p.z - q.z) < spl && p.y - y0 < 1) G.hurtP(dm, me, d.x * 7, d.z * 7); return false; } return true;
  });
}
