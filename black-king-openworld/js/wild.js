// 野外小頭目：平常站在自己的地盤上，靠近或打牠才會動手。打贏以後不會再出現
import * as T from './three.js?v=cea3a534';
import { scene, W, M, gm, lam, floorY, move, blocked } from './world.js?v=cea3a534';
import { G, S, BHP, clamp, damp, angd } from './state.js?v=cea3a534';
import * as F from './vfx.js?v=cea3a534'; import { sfx } from './audio.js?v=cea3a534'; import { olMesh } from './foes.js?v=cea3a534';
import { Ribbon, swipe, lead, track, ring, dart, wave, healing } from './bfx.js?v=cea3a534';
import { kneel } from './poise.js?v=cea3a534'; import { RELIC } from './relic.js?v=cea3a534';
const { R } = F, V = T.Vector3, PI = Math.PI; export const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ease = (a, b, x) => ss(a, b, x); const UP = new V(0, 1, 0);
const STN = [[0.84, 0.79, 0.68], [0.68, 0.63, 0.53], [0.78, 0.6, 0.25]]; export const mat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
export const mesh = (g, m, p, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.rotation.set(rx, ry, rz); e.castShadow = true; p.add(e); return e; };
let api = null;
// ---- 共用：站位、被打、破勢、倒下 ----
export class Wild {
  constructor(k, o) {
    const { x, z } = o; Object.assign(this, { key: k, hx: x, hz: z, x, z, y: o.fl ?? floorY(x, z), name: o.n, cls: 'wb', wild: 1, dragon: 1, ar: o.ar || 30, cam: o.cam || 9.5, r: o.r, h: o.h, hp: o.hp * BHP, mhp: o.hp * BHP, dead: false, on: false, yaw: o.a || 0, y0: o.a || 0, st: 'sleep', k: 0, k0: 0, air: 0, hit: 0, ph: 1, run: 0, c: 0, t: { king: 0, hp: 9999, s: 1, g: 0 }, lean: 0, roll: 0, tw: 0, v: 0, hop: 0, d: 99, see: o.see || 17, last: '', sl: new V(0, 1, 0), alt: 0, side: 1, o });
    const s = this.s = o.h / gm(o.m).boundingBox.max.y, g = this.g = new T.Group(), b = this.b = new T.Group(); this.mt = new T.MeshLambertMaterial({ map: lam(o.m).map }); this.mt.color.setRGB(...o.c); this.e0 = o.e || [0, 0, 0]; const q = this.body = new T.Mesh(o.geo?.() || gm(o.m), this.mt); q.castShadow = true; q.scale.setScalar(s); b.add(q); this.ol = olMesh(o.m, 0.45); if (o.geo) this.ol.geometry = q.geometry; this.ol.scale.setScalar(s); b.add(this.ol); g.add(b); g.visible = false; (o.scn || scene).add(g); this.spheres = o.sp.map(([y, r, k = 1]) => ({ p: new V(), r, k, y })); this.deck?.(b, s); this.pose(0);
  }
  fl(x, z) { return this.o.fl ?? floorY(x, z); }   // 腳下的地面：在地下關卡裡是固定高度
  get boss() { return this.duo || this; }
  get aim() { return new V(this.x, this.y + this.air + this.h * 0.58, this.z); }
  at(x, y, z) { return this.b.localToWorld(new V(x, y, z)); }
  shot(f) { const id = this.run; G.shots.push({ up: dt => f(dt, this.run !== id || this.dead) }); }
  start() { if (this.on || this.dead) return; if (G.p.mount) api.mount(false); this.run++; Object.assign(this, { on: true, st: 'intro', k: 1.5, k0: 1.5, c: 0, last: '', ph: 1, n: 0 }); G.boss = this; api.area(this.name); sfx('roar', this.x, this.z); }
  reset() { this.run++; this.wipe?.(); Object.assign(this, { on: false, x: this.hx, z: this.hz, yaw: this.y0, st: 'sleep', hp: this.mhp, ph: 1, brk: 0, pz: 0, air: 0, v: 0, tw: 0, lean: 0, roll: 0, left: 0, circ: 0 }); this.y = this.fl(this.x, this.z); }
  gone() { } topple(t) { this.wipe?.(); this.air = 0; this.go('stun', t); sfx('bash'); }
  hurt(d, o = {}) {
    if (this.dead || this.st === 'dying' || S.stage < 0) return; if (!this.on) { if (G.p.fl || G.boss?.on) return; this.start(); } if (this.ward) { d = this.ward(d, o); } if (this.st === 'daze') d *= 1.3;
    this.hp -= d; this.hit = 1; F.tally(this.boss, d, o.crit); if (Math.random() < 0.6) F.spark(o.x ?? this.x, o.y ?? this.y + this.h * 0.5, o.z ?? this.z, 5, [1, 0.85, 0.5], 6);
    if (this.hp <= 0) { this.hp = 0; this.wipe?.(); this.go('dying', 1.5); sfx('roar', this.x, this.z); G.slowmo(0.2, 0.9); G.shake = 1; } else if (this.ph === 1 && this.hp < this.mhp * 0.5) this.ph = 2;
  }
  go(st, k) { this.st = st; this.k = this.k0 = k; this.c = 0; this.did = 0; this.sw = 0; }
  hold(k) { this.go('hold', k * (this.ph > 1 ? 0.65 : 1)); }
  hitP(n, kx, kz) { if (G.p.hp > 0) G.hurtP(n, this, kx, kz); }
  // 往前衝一小步；撞到牆回傳 2，踩到水邊或離家太遠回傳 1
  step(a, v, dt) { const dx = Math.sin(a) * v * dt, dz = Math.cos(a) * v * dt, X = this.x + dx * 2, Z = this.z + dz * 2; if (this.fl(X, Z) < 0.35 || Math.hypot(X - this.hx, Z - this.hz) > this.ar + 5 && Math.hypot(X - this.hx, Z - this.hz) > Math.hypot(this.x - this.hx, this.z - this.hz)) return 1; const h = move(this, dx, dz, this.r * 0.75, { steep: 1.6 }); this.y = this.fl(this.x, this.z); return h ? 2 : 0; }
  touch(n, kb, pad = 0.75) { const p = G.p; if (!this.did && this.d < this.r + pad && p.y - this.y < this.h * 0.8) { this.did = 1; const e = Math.sign(angd(this.dir, this.toP)) || 1; this.hitP(n, Math.sin(this.dir + e * 0.5) * kb, Math.cos(this.dir + e * 0.5) * kb); } }
  dust(n = 1, k = 1) { for (let i = 0; i < n; i++) F.puff(this.x + R(-this.r, this.r) * 0.8, this.y + 0.1, this.z + R(-this.r, this.r) * 0.8, 1, { s: k, v: 2, c: this.o.dc || [0.6, 0.54, 0.43] }); }
  // 砸地：碎石、塵土、一圈震波
  slam(x, z, r, n, kb = 11) { const y = this.fl(x, z), p = G.p, d = Math.hypot(p.x - x, p.z - z) || 1; F.boom(x, y, z, r, false); F.shatter(x, y, z, 0.8, 22, [[0.5, 0.45, 0.36], [0.36, 0.32, 0.26]], 1.4); F.puff(x, y, z, 16, { s: 1.5, v: r * 1.5, c: this.o.dc || [0.6, 0.54, 0.43] }); sfx('boom', x, z); G.shakeAt(x, z, 0.9); if (d < r && p.y - y < 1.1) this.hitP(n, (p.x - x) / d * kb, (p.z - z) / d * kb); }
  update(dt) {
    if (this.dead) return; const p = G.p; this.dx = p.x - this.x; this.dz = p.z - this.z; this.d = Math.hypot(this.dx, this.dz) || 1e-3; this.toP = Math.atan2(this.dx, this.dz); this.g.visible = this.d < 190 && !W.void;
    if (this.st === 'sleep') { if (this.d < 130) { if (this.duo ? this === this.duo.a : 1) if (this.d < this.see && Math.abs(p.y - this.y) < (this.see > 20 ? 11 : 6) && G.mode === 'play' && p.hp > 0 && !p.fl && !G.boss?.on) this.start(); this.rest?.(dt); this.settle(dt); this.pose(dt); } return; }
    this.k -= dt; const u = this.k0 - this.k; G.combat = 3.5; if (!this.duo || this.duo.lead === this) track(dt); this.mv = 0; this.tr = 0; let lean = 0, roll = 0; this.tw = this.sw ? this.tw : damp(this.tw, 0, 9, dt);
    if (p.hp <= 0 && !['dying', 'intro', 'hold', 'stun'].includes(this.st)) { this.air = 0; this.hold(1); }
    switch (this.st) {
      case 'intro': this.tr = 5; lean = -0.22 * ss(0, 0.5, u) * (1 - ss(0.9, 1.3, u)); if (u > 0.55 && !this.c) { this.c = 1; this.dust(8, 1.3); G.shakeAt(this.x, this.z, 0.6); sfx('thud', this.x, this.z); } if (this.k <= 0) this.hold(0.3); break;
      case 'hold': this.near(dt, u); lean = this.mv * 0.014; if (this.k <= 0 && p.hp > 0) this.next(); break;
      case 'daze': lean = 0.22 * ss(0, 0.2, u); roll = 0.12 * Math.sin(u * 7) * (1 - ss(1.4, 2, u)); if (Math.random() < dt * 14) F.spark(this.x + R(-0.8, 0.8), this.y + this.h + 0.2, this.z + R(-0.8, 0.8), 1, [1, 0.9, 0.4], 2, { g: 0 }); if (this.k <= 0) this.hold(0.3); break;
      case 'stun': lean = kneel(this); if (this.k <= 0) this.hold(0.4); break;
      case 'dying': lean = 0.3 * ss(0, 0.5, u); roll = 0.16 * Math.sin(u * 16) * ss(0, 0.4, u); if (Math.random() < dt * 20) this.dust(1, 1); if (this.k <= 0) { this.end(); return; } break;
      default: { const q = this.act(u, dt) || {}; if (this.dead) return; lean = q.lean || 0; roll = q.roll || 0; this.fast = q.fast; }
    }
    if (this.tr) this.yaw += clamp(angd(this.yaw, this.toP), -this.tr * dt, this.tr * dt);
    this.v = damp(this.v, this.mv, this.mv > 6 ? 16 : 6, dt); if (this.v > 0.05) this.step(this.ma ?? this.yaw, this.v, dt); this.ma = undefined;
    const m = this.r + 0.5; if (this.d < m && this.st !== 'dying' && p.y - this.y < this.h * 0.8 && this.air < 2) G.push(this.dx / this.d * (m - this.d), this.dz / this.d * (m - this.d));
    this.lean = damp(this.lean, lean, this.fast ? 26 : 10, dt); this.roll = damp(this.roll, roll, 14, dt); this.settle(dt); this.pose(dt);
  }
  // 走路的一蹦一跳、貼著坡面站
  settle(dt) { this.hit = Math.max(0, this.hit - dt * 6); this.y = damp(this.y, this.fl(this.x, this.z), 18, dt); if (this.v > 0.4) this.hop += dt * (4 + this.v * 0.9); const e = this.r * 0.8, n = new V(this.fl(this.x - e, this.z) - this.fl(this.x + e, this.z), e * 2, this.fl(this.x, this.z - e) - this.fl(this.x, this.z + e)).normalize(); this.sl.lerp(n, 1 - Math.exp(-8 * dt)).normalize(); }
  pose(dt) {
    const g = this.g, k = this.hit * 0.32, hp = this.v > 0.4 ? Math.abs(Math.sin(this.hop)) * 0.22 : 0, e = this.e0; this.mt.emissive.setRGB(k + e[0], k + e[1], k + e[2]); g.position.set(this.x, this.y + this.air + hp - 0.06 - (this.sink || 0), this.z); g.quaternion.setFromUnitVectors(UP, this.sl).multiply(new T.Quaternion().setFromAxisAngle(UP, this.yaw + this.tw)); this.b.rotation.set(this.lean + 0.010 * Math.sin(W.t * 1.5 + this.hx), 0, this.roll + (this.v > 0.4 ? 0.05 * Math.sin(this.hop) : 0)); this.limb?.(dt); g.updateMatrixWorld(true); for (const s of this.spheres) s.p.copy(this.b.localToWorld(new V(0, s.y, 0))); this.fx?.(dt);
  }
  near(dt, u) { this.tr = 4; this.mv = this.d > (this.o.gap || 5) + this.r ? this.o.v : 0; void dt; void u; }
  end() { F.shatter(this.x, this.y, this.z, this.h, 100, this.o.sh || STN, 1.8); F.puff(this.x, this.y + 1, this.z, 20, { s: 2, v: 5 }); sfx('shatter', this.x, this.z); sfx('boom', this.x, this.z); G.shake = 1.1; this.on = false; this.dead = true; this.run++; this.wipe?.(); this.g.visible = false; if (this.duo) this.duo.fell(this); else { G.boss = null; (this.o.won || api.won)(this.key, this.x, this.y, this.z); } }
  drop() { this.g.removeFromParent(); this.dead = true; this.run++; this.wipe?.(); }
}
// ---- 斷角騎士：只會直線衝鋒 ----
class Horn extends Wild {
  deck(b, s) { // 額頭上斷掉的大角
    const bone = mat(0xcdbd98), L = [], N = 9; for (let i = 0; i <= N; i++) { const u = i / N; L.push(new T.Vector2(0.27 - u * 0.10 + (i % 2) * 0.018, u * 0.95)); } L.push(new T.Vector2(0.10, 1.02), new T.Vector2(0, 0.93)); const g = new T.LatheGeometry(L, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) p.setY(i, p.getY(i) + 0.13 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 3)); g.computeVertexNormals(); mesh(g, bone, b, 0, 112 * s, 13 * s, 0.85); mesh(new T.TorusGeometry(0.29, 0.06, 8, 24), mat(0xb08c42), b, 0, 112 * s + 0.03, 13 * s + 0.04, 0.85 + PI / 2);
  }
  next() { const n = this.ph > 1 ? 3 : 2; this.left = this.d < 7 ? 1 : n; this.go('charge', 9); this.first = 1; }
  act(u, dt) {
    const a = (this.first ? 0.85 : 0.48) * (this.ph > 1 ? 0.85 : 1); if (this.st === 'charge') {
      if (u < a) { this.tr = u < a - 0.14 ? 6 : 0; if (u < a - 0.14) { const q = lead(this.d / 40, 0.6); this.toP = Math.atan2(q.x - this.x, q.z - this.z); } this.dir = this.yaw; if (Math.floor(u * 6) !== this.pw) { this.pw = Math.floor(u * 6); this.dust(3, 0.9); sfx('hoof', this.x, this.z); } return { lean: -0.32 * ss(0, a * 0.8, u) }; }
      if (!this.c) { this.c = 1; this.far = clamp(this.d + 7, 12, 25); this.gone_ = 0; sfx('neigh', this.x, this.z); this.dust(8, 1.3); } const v = 27 + (this.ph > 1 ? 4 : 0), h = this.step(this.dir, v, dt); this.gone_ += v * dt; this.touch(15, 15); if (Math.random() < dt * 60) this.dust(1, 1.1);
      if (h === 2) { this.go('daze', 2.1); F.boom(this.x + Math.sin(this.dir) * this.r, this.y + 1, this.z + Math.cos(this.dir) * this.r, 2.2, false); sfx('boom', this.x, this.z); G.shakeAt(this.x, this.z, 0.9); return; }
      if (h || this.gone_ > this.far || u > a + 1.6) { this.dust(6, 1.2); if (--this.left > 0) { this.first = 0; this.go('charge', 9); } else this.hold(this.ph > 1 ? 1.5 : 1.7); } return { lean: 0.3, fast: 1 };
    }
  }
}
// ---- 擱淺的巨車：很慢，每一下都很重 ----
class Hulk extends Wild {
  deck(b, s) { // 藤壺、海草、繞在身上的船錨鏈
    const H_ = this.h, rad = y => (y < 0.1 ? 47 : y < 0.2 ? 38 : y < 0.62 ? 31 : 42) * s; let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; const bg = new T.CylinderGeometry(0.09, 0.19, 0.17, 8, 1, true), bm = new T.InstancedMesh(bg, mat(0x8f8b76, { side: T.DoubleSide }), 90), M4 = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < 90; i++) { const c = i % 9, a = c * 0.7 + r() * 0.6, y = 0.15 + (c * 0.17 + r() * 0.2) % 0.42, k = rad(y), n = new V(Math.sin(a), 0.1, Math.cos(a)).normalize(), z = 0.45 + r() * 0.7; q.setFromUnitVectors(UP, n); bm.setMatrixAt(i, M4.compose(new V(Math.sin(a) * (k + 0.02), y * H_, Math.cos(a) * (k + 0.02)), q, new V(z, z, z))); } bm.castShadow = true; b.add(bm);
    const wd = mat(0x3f5a34, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3 + r() * 0.3, l = 1.3 + r() * 1.6, g = new T.PlaneGeometry(0.42, l, 1, 8).translate(0, -l / 2, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const u = -p.getY(j) / l; p.setX(j, p.getX(j) * (1 - u * 0.75) + Math.sin(u * 5 + i) * 0.09); p.setZ(j, Math.sin(u * 6 + i) * 0.04 + 0.05 - 12.5 * s * ss(0.05, 0.42, u * l / 2.2)); } g.computeVertexNormals(); const y = 0.77 * H_; mesh(g, wd, b, Math.sin(a) * 45 * s, y, Math.cos(a) * 45 * s, 0, a, 0); }
    const ir = mat(0x5b4a3c), lk = new T.TorusGeometry(0.2, 0.062, 7, 14); lk.scale(1, 1.4, 1); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, k = 35 * s; mesh(lk, ir, b, Math.sin(a) * k, 0.46 * H_ + 0.55 * Math.sin(a + 0.6), Math.cos(a) * k, 0, a + (i & 1 ? PI / 2 : 0), PI / 2 + 0.2 * Math.cos(a + 0.6)); }
    const an = new T.Group(); an.position.set(0.9, 0.44 * H_, 35 * s + 0.15); b.add(an); mesh(new T.CylinderGeometry(0.09, 0.11, 1.9, 10), ir, an, 0, -0.85, 0); mesh(new T.CylinderGeometry(0.06, 0.06, 1.0, 8), ir, an, 0, -0.2, 0, 0, 0, PI / 2); mesh(new T.TorusGeometry(0.72, 0.09, 8, 24, PI * 0.95), ir, an, 0, -1.1, 0, 0, 0, PI * 1.025); for (const e of [-1, 1]) mesh(new T.ConeGeometry(0.19, 0.42, 4), ir, an, e * 0.72, -0.98, 0, 0, 0, -e * 0.35);
  }
  rest(dt) { this.lean = damp(this.lean, 0.10, 4, dt); this.roll = damp(this.roll, 0.13, 4, dt); this.sink = 0.35; }
  near(dt, u) { super.near(dt, u); this.sink = damp(this.sink || 0, 0, 3, dt); }
  next() { const L = this.d < 7.5 ? ['tip', 'tip', 'leap'] : this.d < 14 ? ['leap', 'tip', 'rocks'] : ['rocks', 'leap']; let a = L[Math.floor(R(L.length))]; if (a === this.last && a !== 'tip') a = L.find(q => q !== a) || a; this.last = a; this.sink = 0; this.go(a, 9); }
  act(u, dt) {
    const f = this.ph > 1 ? 0.85 : 1; switch (this.st) {
      case 'tip': { const a = 1.05 * f, b = a + 0.16; if (u < a) { this.tr = u < a - 0.2 ? 2.6 : 0; this.mv = this.d > 7 && u > 0.3 ? 4 : 0; return { lean: -0.26 * ss(0, a * 0.8, u) }; } if (u > b && !this.c) { this.c = 1; this.slam(this.x + Math.sin(this.yaw) * 5.2, this.z + Math.cos(this.yaw) * 5.2, 4.2, 20, 14); } if (u > b + 1.5) this.hold(R(0.6, 1)); return { lean: u < b + 0.7 ? 0.62 : 0.62 * (1 - ss(b + 0.7, b + 1.4, u)), fast: u < b + 0.2 }; }
      case 'leap': { const a = 0.8 * f, l = 1.0; if (u < a) { this.tr = 3; return { lean: 0.12 * ss(0, a, u) }; } if (!this.c) { this.c = 1; const q = lead(l, 0.75), D = Math.hypot(q.x - this.x, q.z - this.z) || 1, k = Math.min(1, 15 / D); this.fx_ = [this.x, this.z, (q.x - this.x) * k, (q.z - this.z) * k]; sfx('jump', this.x, this.z); this.dust(12, 1.6); G.shakeAt(this.x, this.z, 0.5); } const w = Math.min(1, (u - a) / l); if (w < 1) { const [X, Z, dx, dz] = this.fx_, x = X + dx * w, z = Z + dz * w; if (floorY(x, z) > 0.35 && !blocked(x, z, this.r * 0.6)) { this.x = x; this.z = z; } this.y = floorY(this.x, this.z); this.air = Math.sin(w * PI) * 6.5; return { lean: -0.2 + 0.35 * w }; }
        if (this.c === 1) { this.c = 2; this.air = 0; this.slam(this.x, this.z, 4.6, 21, 15); ring(this, this.x, this.y, this.z, { r1: 15, v: 12, dm: 12, r0: 4, c: [0.75, 0.72, 0.6], h: 0.6 }); } if (u > a + l + 1.3) this.hold(R(0.5, 1)); return { lean: 0.05 }; }
      case 'rocks': { this.tr = 2.4; const a = 0.9 * f, N = this.ph > 1 ? 6 : 4; if (u > a + this.c * 0.3 && this.c < N) { this.c++; this.rock(); } if (u > a + N * 0.3 + 0.8) this.hold(R(0.5, 0.9)); return { lean: u < a ? -0.2 * ss(0, a, u) : 0.10 + 0.10 * Math.sin((u - a) / 0.3 * PI * 2), fast: u > a }; }
    }
  }
  rock() { const q = lead(1.1, 0.8), x = q.x + R(-1.4, 1.4), z = q.z + R(-1.4, 1.4), o = this.at(0, this.h * 1.02, 0), y1 = floorY(x, z), m = new T.Mesh(new T.DodecahedronGeometry(0.75, 0), mat(0x8d8775)); m.castShadow = true; scene.add(m); let t = 0; sfx('bash', this.x, this.z); this.shot((dt, end) => { t += dt / 1.1; if (end) { m.removeFromParent(); return false; } const w = Math.min(1, t); m.position.set(o.x + (x - o.x) * w, o.y + (y1 - o.y) * w + Math.sin(w * PI) * 6, o.z + (z - o.z) * w); m.rotation.set(t * 5, t * 3, 0); if (Math.random() < 0.5) F.puff(m.position.x, m.position.y, m.position.z, 1, { s: 0.6, c: [0.6, 0.55, 0.45], a: 0.4 }); if (w < 1) return true; m.removeFromParent(); this.slam(x, z, 2.3, 13, 9); return false; }); }
}
// ---- 雙子主教：一個近身、一個遠遠放火；先倒下一個，另一個就會發狂 ----
export class Twin extends Wild {
  deck(b, s) { const c = this.o.gl, gd = mat(this.o.m2); mesh(new T.TorusGeometry(25 * s, 0.11, 10, 36), gd, b, 0, 73 * s, 0, PI / 2); this.halo = mesh(new T.TorusGeometry(0.62, 0.05, 8, 40), new T.MeshBasicMaterial({ color: new T.Color(...c) }), b, 0, 120 * s, -24 * s, 0.1); this.halo.castShadow = false; for (let i = 0; i < 8; i++) { const a = i * PI / 4, e = mesh(new T.OctahedronGeometry(0.1, 0), this.halo.material, this.halo, Math.sin(a) * 0.86, Math.cos(a) * 0.86, 0, 0, 0, -a); e.scale.set(0.7, 2.0, 0.7); e.castShadow = false; } }
  limb(dt) { this.halo.rotation.z += dt * (this.mad ? 2.4 : 0.6); }
  start() { this.duo.start(); }
  get far_() { return this.o.far; }
  near(dt, u) { this.tr = 4.5; const o = this.far_; if (!o) { this.mv = this.d > 5 ? this.o.v * (this.mad ? 1.3 : 1) : 0; return; } if (this.d < 9) { this.ma = this.toP + PI + 0.5 * this.side; this.mv = 5; } else if (this.d > 17) this.mv = 4; else { this.ma = this.toP + PI / 2 * this.side; this.mv = 2.2; } if (Math.random() < dt * 0.3) this.side *= -1; void u; }
  next() { const o = this.far_, m = this.mad; let L = o ? this.d < 6 ? ['flee', 'nova'] : ['orbs', 'pillar', 'orbs'] : this.d < 5.5 ? ['sweep', 'slide', 'sweep'] : ['slide']; if (m) L = [...L, o ? 'pillar' : 'nova', o ? 'slide' : 'slide']; let a = L[Math.floor(R(L.length))]; if (a === this.last && L.length > 1) a = L[(L.indexOf(a) + 1) % L.length]; this.last = a; if (a === 'slide') { this.left = m ? 3 : 2; } this.go(a, 9); }
  act(u, dt) {
    const f = this.mad ? 0.82 : 1, C = this.o.gl; switch (this.st) {
      // 斜線滑過去
      case 'slide': { const a = 0.62 * f, b = a + 0.45; if (u < a) { if (!this.c) { this.c = 1; const q = lead(0.45, 0.7), t = Math.atan2(q.x - this.x, q.z - this.z), D = [1, 3, 5, 7].map(i => i * PI / 4).sort((x, y) => Math.abs(angd(x, t)) - Math.abs(angd(y, t))); this.dir = this.d < 4 ? t : Math.abs(angd(D[0], t)) < 0.4 ? D[0] : t; } this.yaw += angd(this.yaw, this.dir) * Math.min(1, dt * 11); return { lean: -0.2 * ss(0, a, u) }; } if (this.c === 1) { this.c = 2; sfx('heavy', this.x, this.z); } if (u < b) { this.step(this.dir, 25, dt); this.touch(12, 13); this.glow(3); return { lean: 0.32, fast: 1 }; } if (--this.left > 0) this.go('slide', 9); else this.hold(R(0.9, 1.3)); return; }
      // 揮杖橫掃一整圈
      case 'sweep': { const a = 0.55 * f, b = a + 0.34; if (u < a) { this.tr = 4; this.sw = 1; this.tw = 0.9 * ss(0, a, u); return { lean: -0.08 }; } this.tw = 0.9 - (PI * 2 + 0.9) * ease(a, b, u); if (!this.c) { this.c = 1; sfx('slash', this.x, this.z); F.arc({ x: this.x, y: this.y + 1.5, z: this.z, full: 1, s0: 2.2, s1: 5, l: 0.35, c: C }); this.did = 0; } if (u < b && this.d < 4.6 && !this.did && G.p.y - this.y < 1.4) { this.did = 1; this.hitP(12, this.dx / this.d * 12, this.dz / this.d * 12); } if (u > b + 0.05) { this.tw = 0; this.sw = 0; } if (u > b + 0.45) this.hold(R(0.7, 1.1)); return; }
      case 'flee': { this.dir = this.toP + PI; this.step(this.dir, 20 * (1 - ss(0.1, 0.45, u)), dt); this.glow(2); if (u > 0.5) this.go('orbs', 9); return { lean: -0.22 }; }
      case 'orbs': { this.tr = 4; const a = 0.55 * f, N = this.mad ? 6 : 4; if (u < a) this.gather(dt); if (u > a + this.c * 0.24 && this.c < N) { const i = this.c++, o = this.at((i & 1 ? 1 : -1) * 1.3, this.h * 0.92, 0.6), m = new T.Mesh(OG, this.halo.material); scene.add(m); dart(this, m, o, { v: 21, dm: 9, c: C, y0: floorY(G.p.x, G.p.z), spl: 1.2 }); } if (u > a + N * 0.24 + 0.4) this.hold(R(1, 1.5)); return { lean: u < a ? -0.14 : 0.06 }; }
      // 腳邊竄起的光柱，一根追著一根
      case 'pillar': { this.tr = 3; const a = 0.5 * f, N = this.mad ? 6 : 4; if (u < a) this.gather(dt); if (u > a + this.c * 0.38 && this.c < N) { this.c++; const q = lead(0.7, 0.85); this.pillar(q.x + R(-0.7, 0.7), q.z + R(-0.7, 0.7)); } if (u > a + N * 0.38 + 0.4) this.hold(R(0.9, 1.3)); return { lean: -0.14 }; }
      case 'nova': { const a = 0.8 * f; if (u < a) { this.gather(dt); return { lean: -0.16 * ss(0, a, u) }; } if (!this.c) { this.c = 1; sfx('boom', this.x, this.z); F.flash(this.x, this.y + 1.5, this.z, 3, C, 0.2); ring(this, this.x, this.y, this.z, { r1: 11, v: 13, dm: 11, r0: 1.2, c: C, h: 0.6 }); } if (u > a + 0.7) this.hold(R(0.8, 1.2)); return { lean: 0.14 }; }
    }
  }
  glow(n) { for (let i = 0; i < n; i++) F.glow.add({ x: this.x + R(-1, 1), y: this.y + R(0.2, this.h), z: this.z + R(-1, 1), s: R(0.2, 0.5), gs: -0.2, l: 0.4, c: this.o.gl, k: 1, a: 0.6 }); }
  gather(dt) { F.focus(this.halo.getWorldPosition(new V()), this.o.gl, 1.8, dt); }
  pillar(x, z) { const y = floorY(x, z), C = this.o.gl; let t = 0; F.omen(x, y, z, 2, C, 0.7); sfx('charge', x, z); this.shot((dt, end) => { if (end) return false; t += dt; if (t < 0.7) { for (let i = 0; i < 2; i++) { const a = R(6.28), r = 1.7 * (1 - t / 1.2); F.glow.add({ x: x + Math.cos(a) * r, y: y + 0.12, z: z + Math.sin(a) * r, vy: 1 + t * 3, s: 0.16, l: 0.35, c: C, k: 1 }); } return true; } F.geyser(x, y, z, 1.8, C, 9); sfx('boom', x, z); const d = Math.hypot(G.p.x - x, G.p.z - z) || 1; if (d < 1.9 && G.p.y - y < 3.5) this.hitP(11, (G.p.x - x) / d * 7, (G.p.z - z) / d * 7); return false; }); }
}
const OG = new T.OctahedronGeometry(0.26, 0).scale(0.8, 1.7, 0.8);
class Duo {
  constructor(k, o) { this.key = k; this.o = o; this.wild = 1; this.dragon = 1; this.cls = 'wb'; this.name = o.n; this.hx = o.x; this.hz = o.z; this.ar = o.ar; this.cam = o.cam; this.a = new Twin(k, { ...o, ...o.A, x: o.x - 2.2 }); this.b = new Twin(k, { ...o, ...o.B, x: o.x + 2.2 }); this.L = [this.a, this.b]; for (const e of this.L) e.duo = this; this.on = false; }
  get hp() { return this.L.reduce((a, e) => a + Math.max(0, e.hp), 0); } get mhp() { return this.a.mhp + this.b.mhp; } get dead() { return this.L.every(e => e.dead); } get lead() { return this.L.find(e => !e.dead); }
  get x() { return this.lead?.x ?? this.hx; } get z() { return this.lead?.z ?? this.hz; }
  start() { if (this.on) return; this.on = true; for (const e of this.L) { e.mad = 0; Wild.prototype.start.call(e); } G.boss = this; }
  reset() { this.on = false; for (const e of this.L) { e.dead = false; e.mad = 0; e.reset(); if (!G.en.includes(e)) G.en.push(e); } }
  fell(e) { const q = this.lead; if (q) { q.mad = 1; q.ph = 2; q.pz = 0; if (q.st !== 'stun') q.hold(0.8); sfx('roar', q.x, q.z); F.arc({ x: q.x, y: q.y + 0.5, z: q.z, full: 1, s0: 1, s1: 10, l: 0.7, c: q.o.gl }); G.toast('剩下的那一個發狂了'); return; } this.on = false; G.boss = null; api.won(this.key, e.x, e.y, e.z); }
  drop() { for (const e of this.L) e.drop(); }
}
// ---- 無主戰馬：繞著人跑，突然轉進來撞 ----
class Mare extends Wild {
  deck(b, s) { // 破掉的馬衣、空鞍、斷掉的韁繩
    const cl = mat(0x6d1f1a, { side: T.DoubleSide }), gd = mat(0xb08c42), A0 = PI * 0.22, A1 = PI * 1.56, pr = u => (19 + 21 * Math.pow(Math.max(0, u), 0.62)) * s, g = new T.CylinderGeometry(1, 1, 46 * s, 56, 12, true, A0, A1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), u = 0.5 - p.getY(i) / (46 * s), k = pr(u) * (1 + u * (0.045 * Math.sin(a * 13) + 0.02 * Math.sin(a * 31))); p.setXYZ(i, Math.sin(a) * k, p.getY(i) + (u > 0.98 ? 0.34 * Math.abs(Math.sin(a * 5.5)) + 0.14 * Math.sin(a * 23) : 0), Math.cos(a) * k); } g.computeVertexNormals(); mesh(g, cl, b, 0, 29.5 * s, 0);
    { const L = []; for (let i = 0; i <= 40; i++) { const a = A0 + A1 * i / 40; L.push(new V(Math.sin(a) * 19.4 * s, 52.5 * s, Math.cos(a) * 19.4 * s)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(L), 60, 0.055, 7), gd, b); }
    const lt = mat(0x33241c); for (const e of [-1, 1]) { const c = new T.CatmullRomCurve3([new V(e * 11 * s, 84 * s, 39 * s), new V(e * 12.5 * s, 76 * s, 40 * s), new V(e * 11.5 * s, (e > 0 ? 66 : 62) * s, 38.5 * s), new V(e * 12.5 * s, (e > 0 ? 60 : 52) * s, 39.5 * s)]); mesh(new T.TubeGeometry(c, 18, 0.032, 6), lt, b); }
  }
  fx(dt) { if (this.st === 'sleep') return; for (const e of [-1, 1]) { const u = this.at(e * 10.5 * this.s, 96 * this.s, 27 * this.s); F.glow.add({ x: u.x, y: u.y, z: u.z, s: 0.24, l: 0.06, c: [1, 0.42, 0.12], k: 2 }); } if (this.v > 7 && Math.random() < dt * 40) this.dust(1, 0.9); }
  near(dt) { // 繞圈跑
    const w = 12, v = this.ph > 1 ? 17 : 14.5, e = clamp((this.d - w) / 5, -1, 1); this.ma = this.toP + this.side * (PI / 2 - e * 0.9); this.mv = v; this.yaw += angd(this.yaw, this.ma) * Math.min(1, dt * 7); if (this.stuck > 0.25) { this.side *= -1; this.stuck = 0; } if (Math.floor(this.hop / PI) !== this.pw) { this.pw = Math.floor(this.hop / PI); sfx('hoof', this.x, this.z); }
  }
  step(a, v, dt) { const x = this.x, z = this.z, h = super.step(a, v, dt); if (this.st === 'hold') this.stuck = Math.hypot(this.x - x, this.z - z) < v * dt * 0.3 ? (this.stuck || 0) + dt : 0; return h; }
  hold(k) { super.hold(k); this.k = this.k0 = R(1.1, 2.1) * (this.ph > 1 ? 0.75 : 1); if (Math.random() < 0.5) this.side *= -1; }
  next() { const a = this.d < 5 ? 'stomp' : Math.random() < 0.72 || this.last === 'stomp' ? 'ram' : 'stomp'; this.last = a; this.left = this.ph > 1 ? 3 : 2; if (healing()) this.left = 1; this.go(a, 9); }
  act(u, dt) {
    if (this.st === 'ram') { const a = 0.34; if (u < a) { const q = lead(this.d / 34, 0.8); this.dir = Math.atan2(q.x - this.x, q.z - this.z); this.yaw += angd(this.yaw, this.dir) * Math.min(1, dt * 14); if (!this.c) { this.c = 1; sfx('neigh', this.x, this.z); this.dust(6, 1.2); } return { lean: -0.26 * ss(0, a, u), fast: 1 }; } if (this.c === 1) { this.c = 2; this.dir = this.yaw; this.gone_ = 0; this.far = clamp(this.d + 8, 12, 24); } const h = this.step(this.dir, 31, dt); this.gone_ += 31 * dt; this.hop += dt * 22; this.touch(14, 16); if (Math.random() < dt * 70) this.dust(1, 1.2); if (h === 2) { this.go('daze', 1.8); F.boom(this.x, this.y + 1, this.z, 2, false); sfx('boom', this.x, this.z); return; } if (h || this.gone_ > this.far) { if (--this.left > 0) this.go('ram', 9); else this.go('blow', 1.25); } return { lean: 0.28, fast: 1 }; }
    if (this.st === 'blow') { this.tr = 1.5; if (Math.random() < dt * 8) this.dust(1, 0.8); if (this.k <= 0) this.hold(1); return { lean: 0.10 + 0.05 * Math.sin(u * 9) }; }
    // 人立起來，前身重重踩下
    if (this.st === 'stomp') { const a = 0.72 * (this.ph > 1 ? 0.85 : 1), b = a + 0.14; if (u < a) { this.tr = 4; this.mv = this.d > 5 ? 9 : 0; if (!this.c) { this.c = 1; sfx('neigh', this.x, this.z); } this.air = 0.9 * ss(0, a, u); return { lean: -0.55 * ss(0, a * 0.8, u) }; } this.air = 0.9 * (1 - ss(a, b, u)); if (u > b && this.c === 1) { this.c = 2; const x = this.x + Math.sin(this.yaw) * 2.4, z = this.z + Math.cos(this.yaw) * 2.4; this.slam(x, z, 3.4, 15, 11); ring(this, x, this.y, z, { r1: 11, v: 13, dm: 9, r0: 3, c: [0.8, 0.6, 0.4], h: 0.55 }); } if (u > b + 0.8) this.hold(1); return { lean: 0.26 * (1 - ss(b + 0.2, b + 0.7, u)), fast: 1 }; }
  }
}
// ---- 叛變的白衛隊長：會舉盾格擋，再趁機反擊 ----
let capG = null; const capGeo = () => capG ??= (() => { // 把守衛手上的戟拿掉，換成軍刀
  const g = gm('guard').clone(), p = g.attributes.position, I = g.index.array, L = [], ok = i => p.getX(i) < -21.5 && Math.hypot(p.getX(i) - AX(p.getY(i))[0], p.getZ(i) - AX(p.getY(i))[1]) < (p.getY(i) > 78 ? 17 : 3.6), a = [], b = []; for (let i = 0; i < p.count; i++) { if (p.getX(i) < -21 && p.getY(i) > 118) a.push(i); if (p.getX(i) < -24 && p.getY(i) < 26 && p.getY(i) > 14 && p.getZ(i) > 8) b.push(i); } const av = Q => Q.reduce((s, i) => [s[0] + p.getX(i) / Q.length, s[1] + p.getY(i) / Q.length, s[2] + p.getZ(i) / Q.length], [0, 0, 0]), A = av(a), B = b.length ? av(b) : [A[0], 20, A[2]]; function AX(y) { const u = (y - B[1]) / (A[1] - B[1]); return [B[0] + (A[0] - B[0]) * u, B[2] + (A[2] - B[2]) * u]; } for (let i = 0; i < I.length; i += 3) if (!(ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2]))) L.push(I[i], I[i + 1], I[i + 2]); g.setIndex(L); capG_ = [A, B]; return g;
})(); let capG_ = null;
class Captain extends Wild {
  deck(b, s) {
    M.oath ??= RELIC.oath(); const w = this.w = new T.Group(); w.rotation.order = 'YXZ'; w.position.set(-29 * s, 47 * s, 15 * s); b.add(w); const bl = this.bl = new T.Mesh(gm('oath'), lam('oath')); bl.castShadow = true; const k = this.ks = 0.030; bl.scale.setScalar(k); bl.rotation.set(-PI / 2, 0, 0); w.add(bl); const hd = mesh(new T.SphereGeometry(0.2, 16, 12), mat(0xdcd2ba), w); hd.position.y = 0;
    // 撕破的披風
    const g = new T.CylinderGeometry(20 * s, 31 * s, 66 * s, 26, 8, true, PI * 0.66, PI * 0.68), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), u = 0.5 - p.getY(i) / (66 * s), q = 1 + u * (0.07 * Math.sin(a * 14) + 0.03 * Math.sin(a * 33)); p.setXYZ(i, p.getX(i) * q, p.getY(i) + (u > 0.98 ? 0.45 * Math.abs(Math.sin(a * 7.5)) : 0), p.getZ(i) * q - u * 0.30); } g.computeVertexNormals(); mesh(g, mat(0x1f2c55, { side: T.DoubleSide }), b, 0, 43 * s, -2 * s); this.rb = new Ribbon(scene, [0.48, 0.72, 1], 0.24); this.q = [0.35, 0.25, 0]; this.cq = [0.35, 0.25, 0]; this.sws = {};
  }
  wipe() { this.rb?.clear(); }
  // 軍刀姿勢 [前傾, 左右, 側倒]：舉在身側、刀尖朝上
  limb(dt) { const k = 1 - Math.exp(-(this.fast ? 34 : 11) * dt); for (let i = 0; i < 3; i++) this.cq[i] += (this.q[i] - this.cq[i]) * k; this.w.rotation.set(this.cq[0], this.cq[1], this.cq[2]); this.cr = (this.cr || 0) + ((this.rq || 0) - (this.cr || 0)) * k; this.bl.rotation.z = this.cr; this.rq = 0; }
  tip() { return [this.w.localToWorld(new V(0, 0.6, 0)), this.w.localToWorld(new V(0, 114 * this.ks, 0))]; }
  fx(dt) { if (this.cut > 0) { const [a, b] = this.tip(); if (this.tp) this.rb.add(this.tp, a, b, new V(this.x, a.y, this.z)); this.tp = [a, b]; swipe(this, this.sws, a, b, 0.75, this.cut, 11); } else { this.tp = null; } this.rb.step(dt); }
  ward(d, o) { // 正面打在盾上：幾乎不痛，而且馬上反擊
    if (this.st !== 'guard' || !(this.k0 - this.k > 0.18)) return d; const a = o.dx !== undefined && (o.dx || o.dz) ? Math.atan2(-o.dx, -o.dz) : this.toP; if (Math.abs(angd(this.yaw, a)) > 1.2) return d; const q = this.at(26 * this.s, 40 * this.s, 24 * this.s); sfx('bash', this.x, this.z); F.spark(q.x, q.y, q.z, 16, [1, 0.9, 0.6], 9); F.flash(q.x, q.y, q.z, 0.8, [1, 0.9, 0.6], 0.08); if (this.d < 9) { this.rip = 1; } return d * 0.12;
  }
  near(dt, u) { this.q = [0.35, 0.25, 0]; this.cut = 0; this.tr = 5; if (this.d > 7) this.mv = 6; else if (this.d > 4.4) this.mv = 3; else { this.ma = this.toP + PI / 2 * this.side; this.mv = 1.8; } if (Math.random() < dt * 0.6) this.side *= -1; void u; }
  next() { const p2 = this.ph > 1, L = healing() ? ['lunge'] : this.d < 6 ? ['combo', 'combo', 'guard', 'over'] : this.d < 11 ? ['lunge', 'combo', 'guard', 'air'] : ['lunge', 'air', 'air']; let a = L[Math.floor(R(L.length))]; if (a === this.last && a !== 'combo') a = L.find(q => q !== a) || a; this.last = a; this.n = 0; this.m = a === 'combo' ? p2 ? 4 : 3 : a === 'air' ? p2 ? 3 : 2 : 0; this.go(a, 9); }
  // 左右橫斬：刀放平，靠轉身帶動
  swing(u, a, b, s, dm) { this.sw = 1; this.rq = s * PI / 2; /* 刃口朝揮過去的方向 */ const e = ease(a, b, u); this.q = [1.42, s > 0 ? -0.5 + 1.0 * (1 - e) : 0.5 - 1.0 * (1 - e), 0]; this.tw = u < a ? s * -0.95 * ss(0, a, u) : s * (-0.95 + 2.1 * e); this.cut = u > a && u < b ? dm : 0; if (u > a && !this.c) { this.c = 1; this.sws.did = 0; this.sws.tp = null; sfx('slash', this.x, this.z); } }
  act(u, dt) {
    const f = this.ph > 1 ? 0.85 : 1; switch (this.st) {
      case 'combo': { const a = (this.n ? 0.34 : 0.55) * f, b = a + 0.2, s = this.n & 1 ? -1 : 1; if (this.n === this.m - 1) { this.go('over', 9); return; } this.tr = u < a ? 6 : 0; if (u > a - 0.1 && u < b) this.mv = this.d > 3.4 ? 10 : 2; this.swing(u, a, b, s, 12); if (u > b + 0.08) { this.n++; this.go('combo', 9); this.sw = 1; } return { lean: u < a ? -0.05 : 0.16, fast: 1 }; }
      case 'over': { const a = 0.62 * f, b = a + 0.13; this.tr = u < a - 0.12 ? 5 : 0; if (u > a - 0.15 && u < b) this.mv = this.d > 3.5 ? 12 : 2; this.q = u < a ? [-0.75 * ss(0, a * 0.7, u) + 0.1, 0.1, 0] : [-0.65 + 2.45 * ease(a, b, u), 0.25, 0]; this.cut = u > a && u < b + 0.03 ? 17 : 0; if (u > a && !this.c) { this.c = 1; this.sws.did = 0; this.sws.tp = null; sfx('heavy', this.x, this.z); } if (u > b && this.c === 1) { this.c = 2; const q = this.tip()[1]; F.impact(q.x, floorY(q.x, q.z), q.z, 2.2); F.puff(q.x, floorY(q.x, q.z), q.z, 10, { s: 1.1, v: 5 }); F.shatter(q.x, floorY(q.x, q.z), q.z, 0.5, 10, STN, 1); sfx('thud', q.x, q.z); G.shakeAt(q.x, q.z, 0.5); } if (u > b + 0.95) this.hold(R(0.5, 0.9)); return { lean: u < a ? -0.14 : 0.30 * (1 - ss(b + 0.4, b + 0.9, u)), fast: u > a }; }
      case 'lunge': { const a = 0.6 * f, b = a + 0.3; if (u < a) { this.tr = u < a - 0.1 ? 7 : 0; this.dir = this.yaw; this.q = [1.5, 0.1, 0]; return { lean: -0.16 * ss(0, a, u) }; } if (!this.c) { this.c = 1; this.sws.did = 0; this.sws.tp = null; sfx('slash', this.x, this.z); this.dust(6, 1); } this.cut = u < b ? 15 : 0; if (u < b && this.d > 2.6) this.step(this.dir, 30, dt); if (u > b + (this.rp ? 0.5 : 0.8)) { this.rp = 0; this.hold(R(0.5, 0.9)); } return { lean: u < b ? 0.3 : 0.3 * (1 - ss(b + 0.2, b + 0.6, u)), fast: 1 }; }
      case 'air': { const a = 0.5 * f, b = a + 0.18, s = this.n & 1 ? -1 : 1; this.tr = u < a ? 6 : 0; this.swing(u, a, b, s, 12); if (u > a + 0.08 && this.c === 1) { this.c = 2; const A = this.toP; wave(this, this.x + Math.sin(A) * 2, this.y, this.z + Math.cos(A) * 2, A, { v: 22, w: 2.6, dm: 11, c: [0.6, 0.75, 1], h: 0.95, l: 1.3, tilt: s * 0.12, fy: floorY }); } if (u > b + 0.1) { if (++this.n < this.m) { this.go('air', 9); this.sw = 1; } else { this.sw = 0; this.cut = 0; if (u > b + 0.6) this.hold(R(0.5, 0.8)); else this.n = this.m - 1; } } return { lean: 0.08, fast: 1 }; }
      // 舉盾：正面打他就會被反擊；等他放下盾，或繞到背後
      case 'guard': { this.tr = 5; this.q = [0.9, 0.7, 0]; this.mv = this.d > 5 ? 2.6 : 0; if (this.rip) { this.rip = 0; if (this.d > 4.6) { this.rp = 1; this.go('lunge', 9); this.k -= 0.32; } else { this.n = 0; this.m = 2; this.go('combo', 9); this.k -= 0.28; } return { lean: 0.1, fast: 1 }; } if (u > 1.7) { if (this.d < 5) this.go('over', 9); else this.hold(0.3); } return { lean: 0.07 }; }
    }
    this.cut = 0;
  }
  topple(t) { this.cut = 0; this.sw = 0; this.q = [1.7, 0.5, 0]; super.topple(t); }
  go(st, k) { super.go(st, k); this.cut = 0; if (st === 'daze' || st === 'dying') this.q = [1.6, 0.4, 0]; }
}
// ---- 名單：位置、開放的進度、獎勵 ----
export const WILD = {
  horn: { K: Horn, no: 0, n: '斷角騎士', x: -260, z: 100, a: 1.2, m: 'knight', h: 4.4, r: 1.3, hp: 850, v: 4.5, gap: 8, see: 32, c: [0.80, 0.75, 0.66], fx: [1, 0.70, 0.28], sp: [[0.8, 1.35], [2.2, 1.0], [3.5, 1.05, 1.5]], g: 500, st: 1 },
  hulk: { K: Hulk, no: 0, n: '擱淺的巨車', x: 68, z: 188, a: 0.4, m: 'rook', h: 7.2, r: 2.5, hp: 1450, v: 2.4, gap: 3.5, ar: 32, cam: 12, see: 30, c: [0.56, 0.64, 0.57], fx: [0.32, 0.88, 0.80], sp: [[1, 2.5], [3, 1.9], [4.8, 1.9], [6.3, 2.3, 1.35]], g: 900, st: 2 },
  twin: { K: Duo, no: 1, n: '雙子主教', x: 20, z: -220, a: 0, m: 'bishop', h: 4.5, r: 1.1, hp: 1150, v: 4.6, ar: 30, see: 34, sp: [[0.8, 1.15], [2.1, 0.95], [3.5, 0.95, 1.5]], A: { c: [0.98, 0.78, 0.50], gl: [1, 0.68, 0.22], m2: 0xb08c42, far: 0, bn: '雙子主教・金' }, B: { c: [0.52, 0.62, 0.92], gl: [0.4, 0.62, 1], m2: 0x8a94ac, far: 1, bn: '雙子主教・藍' }, g: 1500, ring: 'twin' },
  mare: { K: Mare, no: 1, n: '無主戰馬', x: 380, z: -160, a: -0.8, m: 'knightB', h: 4.2, r: 1.25, hp: 1700, v: 14, ar: 36, cam: 10.5, see: 38, c: [1.5, 1.05, 0.8], fx: [1, 0.44, 0.12], sp: [[0.8, 1.3], [2.1, 1.0], [3.4, 1.05, 1.5]], g: 1800, st: 2, sh: [[0.30, 0.18, 0.12], [0.2, 0.13, 0.1], [0.45, 0.13, 0.1]] },
  captain: { K: Captain, no: 2, n: '叛變的白衛隊長', x: 314, z: -390, a: 2.4, m: 'guard', geo: capGeo, h: 4.8, r: 1.15, hp: 2700, v: 5, ar: 30, see: 34, c: [0.62, 0.62, 0.70], fx: [0.52, 0.74, 1], sp: [[0.8, 1.2], [2.3, 1.0], [3.7, 0.9, 1.5]], g: 3200, w: 'oath' }
};
export const wildNear = (x, z, r) => Object.values(WILD).some(q => Math.hypot(q.x - x, q.z - z) < r);
const live = {}; export const bindWild = a => { api = a; G.wild = live; };
// 每一幀：該出現的放出來，打贏的、換存檔的收掉
let tk = 0; export function stepWild(dt, tier) {
  for (const k in live) for (const e of live[k].L || [live[k]]) if (e.rb && !e.on) e.rb.step(dt);
  if ((tk -= dt) > 0) return; tk = 0.5; for (const k in WILD) { const o = WILD[k], e = live[k], on = !S.wild[k] && tier >= o.no && !W.void && (o.no < 1 || W.north) && (o.no < 2 || W.pal);
    if (e && !on) { if (!e.on) { if (G.boss === e) G.boss = null; for (const q of e.L || [e]) G.en = G.en.filter(z => z !== q); e.drop(); delete live[k]; } continue; } if (!on) continue;
    if (!e) { if (Math.hypot(G.p.x - o.x, G.p.z - o.z) < 210 && M[o.m]) live[k] = new o.K(k, o); else continue; } for (const q of live[k].L || [live[k]]) if (!q.dead && !G.en.includes(q)) G.en.push(q); }
}
