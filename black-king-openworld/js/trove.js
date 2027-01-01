// 寶箱裡的東西：戒指、強化石；以及會咬人的寶箱
import * as T from './three.js?v=a3b2e58e';
import { G, S, HARD, clamp } from './state.js?v=a3b2e58e';
import * as F from './fx.js?v=a3b2e58e';
import * as H from './hero.js?v=a3b2e58e';
import { sfx } from './audio.js?v=a3b2e58e'; import { scene } from './world.js?v=a3b2e58e';
import { RINGS } from './stats.js?v=a3b2e58e'; import { ARM, roll } from './armor.js?v=a3b2e58e'; import { VIALQ, ESSQ, vialMesh, essMesh } from './flask.js?v=a3b2e58e';
const { P } = H, V = T.Vector3, { R } = F;
let A = null; export const bindTrove = a => { A = a; };
const rgb = h => { const c = new T.Color(h); return [c.r * 1.1 + 0.05, c.g * 1.1 + 0.05, c.b * 1.1 + 0.05]; };
// ---- 強化石 ----
export const STONE_IC = '<i class="ic stn"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 37 15 41 31 28 44 13 40 7 24z" fill="#5a6b80" stroke="#241c18" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 4 21 20 37 15zM21 20 7 24 13 40zM21 20 41 31 37 15z" fill="#8fb2d6"/><path d="M21 20 28 44 13 40z" fill="#3c4a5c"/><path d="M24 4 21 20 7 24" fill="none" stroke="#e8f4ff" stroke-width="1.6"/></svg></i>';
export function stones(n, x, y, z) { S.stone += n; sfx('win'); F.spark(x, y, z, 24, [0.5, 0.75, 1], 5); F.flash(x, y, z, 0.7, [0.4, 0.65, 1], 0.3); G.toast(`強化石 +${n}（共 ${S.stone} 顆）　拿給黑鐵匠可以強化武器`); }
// ---- 黑夜鑰匙：用掉一把，開一處上鎖的地方 ----
const MOON = 'M31 5A12 12 0 1 0 31 23 9.5 9.5 0 1 1 31 5z';
export const KEY_IC = `<i class="ic stn"><svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#1b1822" stroke-width="2.2" stroke-linejoin="round"><path d="M21 25h5v19h-5z" fill="#4b4a63"/><path d="M26 33h7v4h-3v2h3v4h-7z" fill="#4b4a63"/><path d="M18.5 24h10v4h-10z" fill="#8f92bd"/><path d="${MOON}" fill="#aab4ea"/></g><circle cx="28" cy="14" r="3" fill="#eaf0ff" stroke="#1b1822" stroke-width="1.4"/></svg></i>`;
export const KEYQ = { n: '黑夜鑰匙', c: 0x8f9cff, d: '能打開刻著彎月的鎖，用一次就會消失' };
import { crescent } from './lune.js?v=a3b2e58e'; export { crescent };
let gk_ = null; export function keyMesh() {
  if (!gk_) { const st = new T.MeshPhongMaterial({ color: 0x55587c, specular: 0xc8d0ff, shininess: 70, emissive: 0x0c0e20 }), mo = new T.MeshPhongMaterial({ color: 0xaab4ea, specular: 0xffffff, shininess: 90, emissive: 0x3a46a0, emissiveIntensity: 0.7 }), cy = (a, b, h, y) => new T.CylinderGeometry(a, b, h, 12).translate(0, y, 0), bx = (w, h, x, y) => new T.BoxGeometry(w, h, 0.028).translate(x, y, 0); gk_ = [[crescent(0.1, 0.02), mo, 0.15], [new T.OctahedronGeometry(0.034, 0), mo, 0.15], [cy(0.034, 0.026, 0.035, 0.036), mo, 0], [cy(0.017, 0.017, 0.33, -0.13), st, 0], [cy(0.027, 0.027, 0.018, -0.05), mo, 0], [cy(0.024, 0.014, 0.03, -0.30), st, 0], [bx(0.085, 0.026, 0.05, -0.20), st, 0], [bx(0.065, 0.026, 0.04, -0.245), st, 0], [bx(0.022, 0.05, 0.082, -0.212), st, 0]]; }
  const g = new T.Group(); gk_.forEach(([q, m, y], i) => { const e = new T.Mesh(q, m); e.position.y = y; if (i < 1) { e.rotation.z = Math.PI / 2; e.position.y = 0.155; } else if (i === 1) e.position.y = 0.19; g.add(e); }); return g;
}
export function keyGain(x, y, z, scn) { S.key++; sfx('win'); ringRise('key', x, y, z, scn); G.toast(`黑夜鑰匙 +1（共 ${S.key} 把）　${KEYQ.d}`); }
// ---- 戒指：從箱子裡升起來，轉幾圈後飛進手裡 ----
let gm_ = null; const ringMesh = c => { gm_ ??= [new T.TorusGeometry(0.105, 0.022, 10, 36), new T.OctahedronGeometry(0.055, 0), new T.CylinderGeometry(0.05, 0.034, 0.03, 8)]; const g = new T.Group(), m = new T.MeshPhongMaterial({ color: 0xd9a030, specular: 0xfff0b0, shininess: 60, emissive: 0x3a2606 }), a = new T.Mesh(gm_[0], m), b = new T.Mesh(gm_[1], new T.MeshPhongMaterial({ color: c, specular: 0xffffff, shininess: 90, emissive: c, emissiveIntensity: 0.55 })), s = new T.Mesh(gm_[2], m); b.position.y = 0.155; s.position.y = 0.118; g.add(a, b, s); return g; };
// ---- 星辰空瓶、宇宙精華：先收著，坐在營火旁才能用 ----
export function vialGain(x, y, z, scn) { S.vial++; sfx('win'); ringRise('vial', x, y, z, scn); G.toast(`${VIALQ.n} +1（共 ${S.vial} 個）　${VIALQ.d}`); }
export function essGain(x, y, z, scn) { S.ess++; sfx('win'); ringRise('ess', x, y, z, scn); G.toast(`${ESSQ.n} +1（共 ${S.ess} 份）　${ESSQ.d}`); }
// ---- 防具：撿到就收進裝備頁，要自己穿 ----
let ga_ = null; const armMesh = () => { ga_ ??= [new T.LatheGeometry([[0, -0.17], [0.05, -0.13], [0.105, -0.02], [0.125, 0.09], [0.10, 0.15], [0, 0.17]].map(v => new T.Vector2(...v)), 5).scale(1, 1, 0.45), new T.TorusGeometry(0.118, 0.012, 8, 5).rotateX(Math.PI / 2).scale(1, 1, 0.45).translate(0, 0.09, 0)]; const g = new T.Group(); g.add(new T.Mesh(ga_[0], new T.MeshPhongMaterial({ color: 0x4d5e3a, specular: 0xd8e6b0, shininess: 60, flatShading: true })), new T.Mesh(ga_[1], new T.MeshPhongMaterial({ color: 0xd9a030, specular: 0xfff0b0, shininess: 60, emissive: 0x3a2606 }))); return g; };
export function armGain(k, x, y, z, scn) { if (S.gar.includes(k)) return; S.gar.push(k); A.store(); sfx('win'); ringRise('arm', x, y, z, scn); G.toast(`得到「${ARM[k].n}」　打開裝備頁可以換上`); }
// 打倒敵人時抽一次
export function armDrop(area, elite, x, y, z, scn) { const k = roll(area, elite); if (k) armGain(k, x, y, z, scn || scene); }
G.armDrop = armDrop;
const RISE = { arm: [{ c: '#e2c46a' }, armMesh], key: [KEYQ, keyMesh], vial: [VIALQ, vialMesh], ess: [ESSQ, essMesh] };
export function ringRise(k, x, y, z, scn) { const q = RISE[k]?.[0] || RINGS[k], g = RISE[k] ? RISE[k][1]() : ringMesh(q.c), c = rgb(q.c); let t = 0; scn.add(g); G.shots.push({ up(dt) { t += dt; const u = clamp(t / 0.9, 0, 1), e = 1 - (1 - u) ** 3, f = clamp((t - 1.35) / 0.4, 0, 1); g.position.set(x, y + e * 0.85, z).lerp(new V(P.x, P.y + 1.15, P.z), f * f); g.rotation.y = t * 5; g.scale.setScalar((0.6 + 0.8 * e) * (1 - f * 0.8)); if (Math.random() < dt * 40) F.glow.add({ x: g.position.x + R(-0.18, 0.18), y: g.position.y + R(-0.15, 0.25), z: g.position.z + R(-0.18, 0.18), vy: R(-0.6, 0.1), s: R(0.04, 0.09), l: 0.7, c }); F.glow.add({ x: g.position.x, y: g.position.y + 0.05, z: g.position.z, s: 0.75, l: 0.06, c, a: 0.35 }); if (f >= 1) { scn.remove(g); return false; } return true; } }); F.flash(x, y + 0.3, z, 1.6, c, 0.5, 2); F.arc({ x, y: y - 0.3, z, full: 1, s0: 0.4, s1: 3.4, l: 0.8, c }); F.spark(x, y, z, 50, c, 6.5, { s: 1.4 }); G.shake = Math.max(G.shake, 0.25); }
export async function ringGain(k) { if (S.rings.includes(k)) return; S.rings.push(k); const i = S.rw.slice(0, 2).indexOf(null), q = RINGS[k]; if (i >= 0) S.rw[i] = k; H.calcStats(); A.store(); sfx('win'); await new Promise(r => setTimeout(r, 1500)); if (G.mode !== 'play') return; await A.talk(q.n, [q.t, `${q.d}。${i >= 0 ? '已經戴上了。' : '戒指的兩格都滿了，到裝備頁可以更換。'}`]); }
// ---- 裝戒指的寶箱：箱縫透出微光 ----
export function seam(c, k) { const m = new T.MeshBasicMaterial({ color: RINGS[k].c, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false }), g = new T.Group(), b = (w, h, d, x, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, 0.655, z); g.add(q); }; for (const h of [0.014, 0.04]) { b(1.24, h, 0.012, 0, 0.452); for (const s of [-1, 1]) b(0.012, h, 0.84, s * 0.668, 0); } c.g.add(g); c.seam = { g, m, c: rgb(RINGS[k].c) }; }
export function stepSeams(L, dt) { for (const c of L) { const s = c.seam; if (!s) continue; s.g.visible = !c.open && !(c.busy && c.li.rotation.x < -0.1); if (!s.g.visible || Math.hypot(c.x - P.x, c.z - P.z) > 26 || Math.abs(c.y - P.y) > 8) continue; s.m.opacity = 0.42 + 0.26 * Math.sin(G.time * 2.1); if (Math.random() < dt * 5) { const u = R(-0.6, 0.6), a = c.a; F.glow.add({ x: c.x + Math.cos(a) * u + Math.sin(a) * 0.46, y: c.y + 0.66, z: c.z - Math.sin(a) * u + Math.cos(a) * 0.46, vy: R(0.15, 0.5), s: R(0.03, 0.06), l: 1.1, c: s.c, fi: 1 }); } } }
// ---- 寶箱怪 ----
const ivory = new T.MeshPhongMaterial({ color: 0xe6d8b0, specular: 0x8a7a50, shininess: 30 }), flesh = new T.MeshPhongMaterial({ color: 0x7a1a24, specular: 0x3a1414, shininess: 26, emissive: 0x120203 }), eyeM = new T.MeshBasicMaterial({ color: 0xe0480e });
function maw(C) {
  const up = new T.Group(), dn = new T.Group(), cone = (r, h) => new T.ConeGeometry(r, h, 7), put = (p, x, y, z, h, s, t = 0) => { const m = new T.Mesh(cone(0.034 + h * 0.10, h), ivory); m.position.set(x, y + s * h / 2, z); m.rotation.set(s < 0 ? Math.PI : 0, 0, t); m.castShadow = true; p.add(m); };
  const H_ = [0.13, 0.19, 0.12, 0.24, 0.15, 0.17, 0.25, 0.12, 0.2, 0.14]; for (let i = 0; i < 10; i++) { const x = -0.52 + i * 1.04 / 9; put(up, x, 0.655, 0.36, H_[i], 1, R(-0.12, 0.12)); if (i < 9) put(dn, x + 0.058, 0.03, 0.80, H_[(i + 4) % 10], -1, R(-0.12, 0.12)); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { put(up, s * 0.55, 0.655, -0.2 + i * 0.16, H_[i + 2] * 0.8, 1); put(dn, s * 0.55, 0.03, 0.24 + i * 0.16, H_[i + 5] * 0.8, -1); }
  // 舌頭：從箱底捲出來，越往前越扁
  const cv = new T.CatmullRomCurve3([new V(0, 0.3, -0.2), new V(0.02, 0.62, 0.1), new V(-0.03, 0.74, 0.42), new V(0.05, 0.5, 0.78), new V(0.1, 0.22, 1.02), new V(0.22, 0.2, 1.2)]), tg = new T.TubeGeometry(cv, 26, 0.12, 9), p = tg.attributes.position, q = new V(); for (let i = 0; i <= 26; i++) { cv.getPointAt(i / 26, q); const k = 1.15 - 0.95 * (i / 26) ** 1.6; for (let j = 0; j <= 9; j++) { const n = i * 10 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * k * 1.7, q.y + (p.getY(n) - q.y) * k * 0.55, q.z + (p.getZ(n) - q.z) * k); } } tg.computeVertexNormals(); const tongue = new T.Mesh(tg, flesh); tongue.castShadow = true; up.add(tongue);
  const eyes = new T.Group(); for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), eyeM); e.scale.set(1.5, 0.55, 0.6); e.position.set(s * 0.21, 0.2, 0.36); e.rotation.z = s * 0.35; eyes.add(e); } dn.add(eyes); up.visible = dn.visible = false; C.g.add(up); C.li.add(dn); return { up, dn, tongue };
}
export class Mimic {
  constructor(C, k, q, d) { Object.assign(this, { C, key: k, q, d, ty: 'mimic', t: { n: '寶箱怪', g: 260, r: 0.8, s: 1 }, name: '寶箱怪', r: 0.8, h: 1.15, burn: 0, frost: 0, air: 0, hit: 0, barT: 0, x0: C.x, y0: C.y, z0: C.z, a0: C.a, m: maw(C) }); C.busy = 1; C.mimic = this; this.reset(); }
  reset() { const C = this.C; Object.assign(this, { x: this.x0, y: this.y0, z: this.z0, a: this.a0, on: 0, mute: 1, st: 'idle', k_: 0, vy: 0, jaw: 0, lean: 0, hp: 800 * this.q.hp * HARD / 3, dead: !!S.mim[this.key], u: 0 }); this.mhp = this.hp; C.open = this.dead ? 1 : 0; C.g.visible = !this.dead; this.m.up.visible = this.m.dn.visible = false; this.pose(); }
  get aim() { return new V(this.x, this.y + 0.65, this.z); }
  cancel(t) { if (this.on) { this.st = 'rest'; this.k_ = Math.max(0.3, t || 0); } } gone() { this.dead = true; } set k(v) { this.k_ = v; }
  wake() { if (this.on) return; this.on = 1; this.mute = 0; this.C.open = 1; this.st = 'rest'; this.k_ = 0.7; this.m.up.visible = this.m.dn.visible = true; sfx('roar', this.x, this.z); G.shake = Math.max(G.shake, 0.5); F.puff(this.x, this.y, this.z, 10); G.toast('寶箱怪！'); }
  hurt(d, o = {}) { if (this.dead) return; this.wake(); this.hp -= d; this.hit = 1; this.barT = 4; F.tally(this, d, o.crit); if (this.hp <= 0) this.die(); }
  die() { this.dead = true; S.mim[this.key] = 1; S.kills++; this.C.g.visible = false; this.C.g.removeFromParent(); F.shatter(this.x, this.y, this.z, 1.1, 46, [[0.36, 0.2, 0.1], [0.86, 0.6, 0.2], [0.6, 0.1, 0.12], [0.9, 0.85, 0.7]], 1.5); F.puff(this.x, this.y + 0.5, this.z, 14, { s: 1.1 }); sfx('shatter', this.x, this.z); G.slowmo(0.25, 0.5); G.drop(this.x, this.y + 1, this.z, this.t.g * this.q.hp); stones(2, this.x, this.y + 0.8, this.z); A.store(); }
  tryGo(x, z) { const d = this.d; if (d.hitWall(x, this.y + 0.1, z, 0.6)) return false; const h = d.under(x, this.y + 0.6, z)[0]; if (h < this.y - 1.2 && this.vy === 0) return false; this.x = x; this.z = z; return true; }
  update(dt) {
    if (this.dead) return; this.u += dt; this.hit = Math.max(0, this.hit - dt * 5); this.barT -= dt; const dx = P.x - this.x, dz = P.z - this.z, l = Math.hypot(dx, dz) || 1; this.dx = dx; this.dz = dz; this.d_ = l; let jaw = 0, lean = 0;
    if (this.burn > 0 && this.on) { this.burn -= dt; if ((this.bt = (this.bt || 0) - dt) < 0) { this.bt = 0.4; this.hurt(5, { cls: 'fire' }); if (this.dead) return; } } const s = dt * (this.frost > 0 ? 0.5 : 1); if (this.frost > 0) this.frost -= dt;
    if (!this.on) { this.pose(); return; } this.k_ -= s; if (P.hp > 0) G.combat = 3.5;
    const turn = q => { let a = Math.atan2(dx, dz) - this.a; a = Math.atan2(Math.sin(a), Math.cos(a)); this.a += a * Math.min(1, s * q); }, go = v => { const n = 2; for (let i = 0; i < n; i++) { const X = this.x + Math.sin(this.a) * v * s / n, Z = this.z + Math.cos(this.a) * v * s / n; this.tryGo(X, Z) || this.tryGo(X, this.z) || this.tryGo(this.x, Z); } };
    if (this.st === 'rest') { jaw = 0.25 + 0.12 * Math.sin(this.u * 9); turn(4); if (this.k_ < 0 && P.hp > 0 && l < 24 && Math.abs(P.y - this.y) < 4) { if (l < 3.4) { this.st = 'wind'; this.k_ = 0.6; sfx('warn', this.x, this.z); } else { this.st = 'hop'; this.k_ = 0.5; this.vy = 3.6; } } }
    else if (this.st === 'hop') { jaw = 0.55; lean = 0.18; turn(5); go(l > 2.4 ? 6.6 : 0); if (this.vy === 0) { this.st = 'rest'; this.k_ = 0.12; F.puff(this.x, this.y, this.z, 3); sfx('thud', this.x, this.z); } }
    else if (this.st === 'wind') { jaw = 1.25; lean = -0.32; turn(this.k_ > 0.15 ? 8 : 0); if (this.k_ < 0) { this.st = 'act'; this.k_ = 0.3; this.did = 0; sfx('bash'); } }
    else if (this.st === 'act') { jaw = this.k_ > 0.12 ? 1.35 : 0; lean = 0.42; go(13); if (!this.did && l < 1.75 && Math.abs(P.y - this.y) < 1.6) { this.did = 1; H.hurtP(26 * this.q.dmg, this, Math.sin(this.a) * 9, Math.cos(this.a) * 9); } if (this.k_ < 0) { this.st = 'rest'; this.k_ = 0.95; } }
    else { this.st = 'rest'; }
    const h = this.d.under(this.x, this.y + 0.5, this.z)[0]; this.vy -= 15 * s; this.y += this.vy * s; if (this.y <= h) { this.y = h; this.vy = 0; }
    this.jaw += (jaw - this.jaw) * Math.min(1, s * (jaw < this.jaw ? 26 : 13)); this.lean += (lean - this.lean) * Math.min(1, s * 12); this.pose();
  }
  pose() {
    const C = this.C, g = C.g; g.position.set(this.x, this.y, this.z); g.rotation.set(this.lean, this.a, this.on ? 0.05 * Math.sin(this.u * 11) : 0, 'YXZ'); C.x = this.x; C.y = this.y; C.z = this.z;
    // 沒醒的時候：蓋子跟著呼吸微微起伏
    C.li.rotation.x = this.on ? -this.jaw : -0.026 * (0.5 + 0.5 * Math.sin(this.u * 1.9)) ** 2; if (this.on) { this.m.tongue.rotation.y = 0.35 * Math.sin(this.u * 5.3); this.m.tongue.scale.set(1, 1, 0.55 + 0.5 * Math.min(1, this.jaw)); } const s = 1 + this.hit * 0.08; g.scale.set(s, 2 - s, s);
  }
}
