// 永夜之都接到遊戲裡的部分：掌燈人、寶箱和兩件擺著的武器、三個入口
import { ARMD } from './armor.js?v=e3ca9328'; import { armGain } from './trove.js?v=e3ca9328';
import * as T from './three.js?v=e3ca9328';
import { gm, lam, scene as WS_, floorY, DYN } from './world.js?v=e3ca9328';
import { G, S } from './state.js?v=e3ca9328';
import * as F from './vfx.js?v=e3ca9328'; import { sfx } from './audio.js?v=e3ca9328';
import { P } from './hero.js?v=e3ca9328'; import { olMesh } from './foes.js?v=e3ca9328';
import { need } from './kit.js?v=e3ca9328'; import { stones, ringRise, ringGain, vialGain, essGain } from './trove.js?v=e3ca9328'; import { RINGS } from './stats.js?v=e3ca9328'; import { boxed, boxGain } from './word.js?v=e3ca9328'; import { POT, ESS } from './loot.js?v=e3ca9328';
import { Lair, LAIR, makeLair, radOf } from './lair.js?v=e3ca9328'; import { mesh, ss } from './wild.js?v=e3ca9328'; import { lead, dart, healing } from './bfx.js?v=e3ca9328';
import { ride, lift, nightSide } from './nightlift.js?v=e3ca9328'; import { WAY } from './dun/way.js?v=e3ca9328'; import { GATED } from './dun/night_city.js?v=e3ca9328'; import { church } from './nightchurch.js?v=e3ca9328'; import { court } from './nightcourt.js?v=e3ca9328'; import { inner } from './nightinner.js?v=e3ca9328'; import { throne } from './nightthrone.js?v=e3ca9328'; import { pawnOpts } from './pawn.js?v=e3ca9328';
const { sin, cos, min, max, hypot, atan2, PI } = Math, R = F.R, V = T.Vector3;
const ph = (c, s, k, o) => new T.MeshPhongMaterial({ color: c, specular: s, shininess: k, ...o }), L2 = a => a.map(q => new T.Vector2(...q));
// ---- 掌燈人：披著暗紅斗篷的老守燈人，手上一根長燈杖，燈裡是藍色的火 ----
class Keeper extends Lair {
  deck(b, s) {
    this.scn = this.o.scn; const H = this.h, rad = radOf(this.o.m, s), rb = rad(0, H * 0.12), rh = rad(H * 0.74, H * 0.95), cl = ph(0x4a1826, 0x7a3040, 12, { side: T.DoubleSide }), li = ph(0x2a0e18, 0x301820, 8, { side: T.DoubleSide }), br = ph(0x9a7436, 0xffe0a0, 60), ir = ph(0x363a48, 0x9aa8c8, 44);
    // 斗篷：下襬有皺摺、破破爛爛
    const cape = (r0, r1, y0, y1, m, k) => { const g = new T.CylinderGeometry(r1, r0, y1 - y0, 56, 10, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(x, z), t = 0.5 - y / (y1 - y0), q = 1 + k * t * (0.55 * sin(a * 9) + 0.45 * sin(a * 5 + 1.3)); p.setXYZ(i, x * q, y - (t > 0.98 ? 0.10 * (1 + sin(a * 13)) * (1 + 0.6 * sin(a * 7)) : 0), z * q); } g.computeVertexNormals(); return mesh(g, m, b, 0, (y0 + y1) / 2, 0); };
    cape(max(H * 0.40, rb * 1.12), H * 0.17, H * 0.035, H * 0.62, cl, 0.05); cape(H * 0.275, H * 0.12, H * 0.44, H * 0.69, li, 0.05); mesh(new T.TorusGeometry(H * 0.125, 0.07, 10, 40), br, b, 0, H * 0.685, 0, PI / 2);
    // 兜帽：整顆頭包在裡面，前面開一個口，帽尖往後垂
    const hg = new T.LatheGeometry(L2([[1.00, -1.12], [1.16, -0.66], [1.18, -0.10], [1.10, 0.42], [0.86, 0.88], [0.50, 1.22], [0.20, 1.50], [0, 1.66]]), 48, PI * 0.19, PI * 1.62), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const y = hp.getY(i), t = max(0, y - 0.7); hp.setZ(i, hp.getZ(i) - t * t * 0.75); hp.setY(i, y - t * t * 0.22); } hg.computeVertexNormals(); const hd = mesh(hg, cl, b, 0, H * 0.845, 0); hd.scale.setScalar(rh); mesh(new T.SphereGeometry(rh * 1.05, 32, 20), new T.MeshPhongMaterial({ color: 0x0b0910, specular: 0x000000 }), b, 0, H * 0.845, 0);
    this.lm = new T.MeshBasicMaterial({ color: new T.Color(1.3, 2.0, 3.2) }); for (const e of [-1, 1]) mesh(new T.SphereGeometry(0.052, 12, 8), this.lm, b, e * rh * 0.30, H * 0.855, rh * 1.0).castShadow = false;
    // 燈杖
    this.arm(b, 2.9, g => {
      mesh(new T.CylinderGeometry(0.055, 0.075, 3.5, 12).rotateX(PI / 2), ir, g, 0, 0, 1.15); for (const z of [-0.4, 0.3, 1.0, 2.2]) mesh(new T.TorusGeometry(0.08, 0.026, 8, 18), br, g, 0, 0, z);
      const c = new T.CatmullRomCurve3([[0, 0, 2.85], [0, 0.12, 3.12], [0, 0.02, 3.36], [0, -0.22, 3.36]].map(q => new V(...q))); mesh(new T.TubeGeometry(c, 20, 0.045, 8), ir, g);
      const l = this.lan = new T.Group(); l.position.set(0, -0.5, 3.36); g.add(l); mesh(new T.ConeGeometry(0.30, 0.26, 6), br, l, 0, 0.30, 0); mesh(new T.CylinderGeometry(0.25, 0.20, 0.08, 6), br, l, 0, -0.30, 0); for (let i = 0; i < 6; i++) { const a = i * PI / 3; mesh(new T.CylinderGeometry(0.022, 0.022, 0.52, 6), ir, l, sin(a) * 0.23, -0.04, cos(a) * 0.23); } this.fl_ = mesh(new T.SphereGeometry(0.15, 16, 12).scale(1, 1.5, 1), this.lm, l, 0, -0.06, 0); this.fl_.castShadow = false;
    }); this.lit = 1; this.pl = new T.PointLight(0x7fb4ff, 9, 13, 1.4); b.add(this.pl); this.pl.position.set(-0.8, H * 0.8, 1);
  }
  lamp() { return this.lan.getWorldPosition(new V()); }
  fx(dt) { const v = this.lamp(); this.lan.rotation.set(-this.q.p, 0, 0); this.fl_.scale.setScalar(max(0.01, this.lit) * (1 + 0.12 * sin(G.time * 13))); this.pl.intensity = 9 * this.lit; if (this.lit > 0.4 && Math.random() < dt * 26) this.gl(v.x + R(-0.1, 0.1), v.y + R(0, 0.2), v.z + R(-0.1, 0.1), 0.2, 0.5, { vy: 0.9, gs: -0.2 }); }
  reset() { super.reset(); this.lit = 1; this.sink = 0; }
  next() { this.pickOf(healing() ? ['snuff', 'souls'] : this.d < 4.6 ? ['sweep', 'chop', 'sweep', 'snuff'] : ['souls', 'chop', 'snuff', 'pour']); this.left = this.st === 'sweep' ? (this.ph > 1 ? 3 : 2) : this.st === 'snuff' && this.ph > 1 ? 2 : 1; }
  act(u, dt) {
    const f = this.ph > 1 ? 0.84 : 1, C = this.o.gl;
    switch (this.st) {
      case 'sweep': { const a = (this.n ? 0.36 : 0.66) * f, b = a + 0.28, s = this.n & 1 ? -1 : 1; this.tr = u < a - 0.08 ? 6 : 0; if (u > a - 0.14 && u < b) this.mv = this.d > 3.4 ? 8 : 1; this.reap(u, a, b, s, 14, dt); if (u > b + (this.left > 1 ? 0.12 : 0.85)) { if (--this.left > 0) { const n = this.n + 1; this.go('sweep', 99); this.n = n; } else this.hold(R(0.6, 1)); } return { lean: u < a ? -0.05 : 0.14, fast: 1 }; }
      // 把燈砸在地上，藍火往外燒一圈
      case 'chop': { const a = 0.9 * f, b = a + 0.17; this.tr = u < a - 0.12 ? 5 : 0; if (u > 0.25 && u < a) this.mv = this.d > 4 ? 4 : 0; if (u < a) this.gather(this.lamp(), dt, 1.4); this.chop(u, a, b, dt, 0.2); if (u > b && !this.c) { this.c = 1; const e = this.tip(3.3); this.slam(e.x, e.z, 2.2, 18, 11); F.geyser(e.x, this.f0, e.z, 1.1, C, 6); this.crack(e.x, e.z, this.yaw, this.ph > 1 ? 6 : 4, 11, { r: 1.0, st: 1.1 }); } if (u > b + 1.25) this.hold(R(0.4, 0.8)); return { lean: u < a ? -0.16 * ss(0, a, u) : 0.34 * (1 - ss(b + 0.7, b + 1.2, u)), fast: u > a && u < b + 0.2 }; }
      // 從燈裡放出一盞一盞的鬼火
      case 'souls': { const a = 0.6 * f, N = this.ph > 1 ? 6 : 4; this.tr = 4; this.put(-1.35, 0, 0.8, 0, 0.1, min(1, dt * 8)); if (u < a) this.gather(this.lamp(), dt, 1.8); if (u > a && !this.c) { this.c = 1; sfx('charge', this.x, this.z); for (let i = 0; i < N; i++) { const m = new T.Mesh(this.sg ??= new T.SphereGeometry(0.17, 14, 10).scale(1, 1.7, 1), this.lm); this.scn.add(m); const A = i / N * PI * 2; dart(this, m, this.lamp(), { v: 19, dm: 10, c: C, y0: this.o.fl, k0: 0.45 + i * 0.26, hold: () => this.dead ? null : this.at(sin(A + G.time * 1.6) * 1.5, this.h * 0.95 + 0.7 * cos(A + G.time * 1.6), 0) }); } } if (u > a + 0.45 + N * 0.26 + 0.4) this.hold(R(0.6, 1)); return { lean: -0.10 }; }
      // 吹熄燈火，人不見了；下一刻燈在你背後亮起來
      case 'snuff': { const g = 0.42, h = g + 0.62 * f, a = h + 0.62 * f, b = a + 0.26; if (u < g) { this.put(-1.2, 0, 0.7, 0, 0, min(1, dt * 9)); this.lit = 1 - ss(0.1, g, u); if (!this.c) { this.c = 1; sfx('mis', this.x, this.z); } return { lean: 0.12 }; } if (u < h) { if (this.c === 1) { this.c = 2; F.puff(this.x, this.y + 1.4, this.z, 18, { s: 1.5, v: 3, c: [0.10, 0.09, 0.14] }); this.sink = 40; } return {}; }
        if (this.c === 2) { this.c = 3; const p = G.p, A = p.yaw + PI + R(-0.5, 0.5), q = this.inn(p.x + sin(A) * 2.6, p.z + cos(A) * 2.6, this.o.R - 1.1); this.x = q.x; this.z = q.z; this.yaw = atan2(p.x - q.x, p.z - q.z); this.sink = 0; F.puff(q.x, this.y + 1.4, q.z, 14, { s: 1.4, v: 2.4, c: [0.10, 0.09, 0.14] }); sfx('charge', q.x, q.z); }
        this.lit = min(1, this.lit + dt * 5); this.tr = u < a - 0.1 ? 6 : 0; if (u > a - 0.1 && u < b) this.mv = this.d > 3 ? 7 : 0; this.reap(u - h, a - h, b - h, 1, 16, dt); if (u > a && this.c === 3) { this.c = 4; this.sws.did = 0; } if (u > b + 0.7) { if (--this.left > 0) this.go('snuff', 99); else this.hold(R(0.7, 1.1)); } return { lean: u < a ? -0.06 : 0.16, fast: 1 }; }
      // 把燈油灑出去，腳邊一叢一叢竄起藍火
      default: { const a = 0.7 * f, N = this.ph > 1 ? 5 : 3; this.tr = 3; this.put(-1.6 + 0.3 * sin(u * 8), 0, 0.8, 0, -0.2, min(1, dt * 8)); if (u > a + this.c * 0.42 && this.c < N) { this.c++; const q = lead(0.7, 0.7); this.pillar(q.x, q.z, 12, 0.72, 1.35); } if (u > a + N * 0.42 + 0.6) this.hold(R(0.6, 1)); return { lean: -0.08 }; }
    }
  }
}
LAIR.night = { K: Keeper, n: '掌燈人', m: 'pawn', po: 42, h: 3.7, r: 0.95, hp: 2600, v: 3.0, gap: 2.6, c: [0.13, 0.12, 0.17], gl: [0.40, 0.66, 1.3], rc: [0.55, 0.8, 1.4], sp: [[0.75, 1.0], [1.75, 0.85], [2.95, 0.72, 1.4]], g: 2200, dc: [0.30, 0.32, 0.42], sh: [[0.30, 0.12, 0.18], [0.42, 0.44, 0.56], [0.6, 0.45, 0.2]] };
// ---- 擺在城裡的武器 ----
const arm = (k, sc) => { const a = new T.Group(), q = new T.Mesh(gm(k), lam(k)); q.castShadow = true; a.add(q, olMesh(k, 0.8)); a.scale.setScalar(sc); return a; };

const stone = c => new T.MeshPhongMaterial({ color: c, specular: 0x3a4668, shininess: 18 });
let D_ = null; export const bindNight = o => { D_ = o; };
export function night(d, D) {
  const sc = d.scene, A = { x: 45.8, y: 39, z: 43.7, R: 4.6 };
  // 寶箱：有編號的裝武器，戒指寫在 loot.js 的表裡，其他是金幣和強化石
  const W = { 4: 'gun9' }, loot = (i, c) => { const p = [c.x, c.y + 0.6, c.z]; if (W[i]) D.api.weapon(W[i]); else if (RINGS[c.kind]) { ringRise(c.kind, ...p, sc); ringGain(c.kind); } else if (ARMD.night[i] && !S.gar.includes(ARMD.night[i])) armGain(ARMD.night[i], ...p, sc); else if (!i) stones(6, ...p); else if (c.kind === 'stone') stones(3, ...p); else { G.drop(c.x, c.y + 1, c.z, 820); if (POT.night.includes(i)) vialGain(...p, sc); if (ESS.night.includes(i)) essGain(...p, sc); if (boxed('night', i)) boxGain(boxed('night', i), ...p, sc); } };
  // 鑄鐘廠石台上的巨槌、觀星館石座上的星針
  const M = { maul: [147.2, 6.7, 51.4], needle: [63.4, 1.75, -24.6] }, dk = stone(0x59637c), wd = new T.MeshPhongMaterial({ color: 0x4a3324, shininess: 6 }), sh = {};
  { const [x, y, z] = M.maul; mesh(new T.BoxGeometry(1.5, 0.30, 1.7), dk, sc, x, y + 0.15, z); mesh(new T.BoxGeometry(1.3, 0.16, 1.5), stone(0x6b7690), sc, x, y + 0.38, z); for (const e of [-1, 1]) mesh(new T.BoxGeometry(0.22, 0.16, 0.95), wd, sc, x + e * 0.24, y + 0.54, z); }
  { const [x, y, z] = M.needle; for (const [r0, r1, h, Y] of [[0.62, 0.68, 0.22, 0.11], [0.36, 0.46, 0.62, 0.53], [0.50, 0.40, 0.16, 0.92]]) mesh(new T.CylinderGeometry(r0, r1, h, 8), dk, sc, x, y + Y, z); }
  for (const k in M) need(k).then(() => { const [x, y, z] = M[k], g = new T.Group(), a = arm(k, k === 'maul' ? 0.0108 : 0.0105); g.add(a); if (k === 'maul') { a.rotation.x = PI / 2; g.position.set(x, y + 0.62 + 1.32, z); g.rotation.set(0.05, 0.5, 0.03); } else { a.rotation.x = PI / 2; g.position.set(x, y + 0.86 + 1.32, z); g.rotation.set(0.06, 0.7, 0.05); } sc.add(g); sh[k] = g; g.visible = !d.got[k]; });
  const take = k => { if (d.got[k]) return; d.got[k] = 1; if (sh[k]) sh[k].visible = false; D.save(); D.api.weapon(k); };
  const won = (_, x, y, z) => { S.wild.lnight = 1; S.kills++; G.drop(x, y + 1, z, LAIR.night.g); stones(4, x, y + 0.8, z); D.api.store(); D.api.area('掌燈人　倒下'); sfx('win'); }, mk = () => { const e = makeLair('night', A, sc, won, { a: -PI / 2 }); e.g.visible = true; e.pose(0); return e; }; let e = S.wild.lnight ? null : mk();
  nightSide(d); const CC = church(d, D), CO = court(d, D), IC = inner(d, D, () => S.stage >= 8 || S.test), TK = throne(d, D);
  // ---- 主城大門：打倒飛天機甲以後推得開，兩扇往裡面轉 ----
  const W_ = 3.25, SP = 4.6, gd = new T.Group(), lv = [], S0 = GATED.s, Y0 = S0.t, B0 = S0.b; gd.position.set(0, 3.2, -104); sc.add(gd); let ga = d.got.gate ? 1 : 0, gm_ = 0;
  { const s = new T.Shape(), w = 6.5; s.moveTo(0, 0.02); s.lineTo(W_ - 0.03, 0.02); s.lineTo(W_ - 0.03, SP); for (let i = 1; i <= 12; i++) { const a = PI / 3 * i / 12; s.lineTo(max(0, -W_ + w * cos(a) - 0.03), SP + w * sin(a) - 0.03); } s.lineTo(0, 0.02);
    const g = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }); g.translate(-W_, 0, -0.12); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.8), 3)); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
    const ir = new T.MeshPhongMaterial({ color: 0x262a36, specular: 0x8090b8, shininess: 40 }), rg = new T.TorusGeometry(0.24, 0.045, 10, 24), bx = new T.BoxGeometry(1, 1, 1), st = new T.SphereGeometry(0.055, 8, 6);
    for (const e of [-1, 1]) { const h = new T.Group(), q = new T.Group(); h.position.x = e * W_; h.scale.x = e; q.rotation.y = 0; h.add(q); const m = mesh(g, d.w.mats.wood, q); m.receiveShadow = true;
      for (let i = 0; i < 5; i++) { const y = 0.7 + i * 1.75, L = y > SP ? max(0.6, W_ - (w - Math.sqrt(max(0, w * w - (y - SP) ** 2)))) : W_ - 0.05; for (const z of [-0.14, 0.14]) { const b = mesh(bx, ir, q, -W_ + L / 2, y, z); b.scale.set(L - 0.04, 0.22, 0.06); for (let k = 0.3; k < L - 0.2; k += 0.55) mesh(st, ir, q, -W_ + k, y, z * 1.22); } } for (const z of [-0.18, 0.18]) mesh(rg, ir, q, -W_ + 0.5, 1.55, z); gd.add(h); lv.push(q); h.traverse(o => { if (o.isMesh && e < 0) { o.material = o.material.clone === undefined ? o.material : o.material; } }); } }
  const gset = () => { const k = ga * ga * (3 - 2 * ga); lv.forEach(q => { q.rotation.y = k * 1.72; }); const op = ga > 0.45; S0.t = op ? -99 : Y0; S0.b = op ? -99 : B0; }; gset();
  const can = () => S.stage >= 8 || S.test;
  let zn = '', zt = 0;
  return {
    get boss() { return e; },
    // 測試模式：把頭目叫回來，回傳玩家要站的位置 [x, y, z, 面向]
    fight(k) {
      if (k === 'lnight') { S.wild.lnight = 0; if (e) { e.dead = false; e.reset(); e.g.visible = true; } else e = mk(); return [A.x - 3.6, A.y + 0.02, A.z, PI / 2]; }
      const M_ = { lstar: CC, ltwin: CO, lking: TK }[k]; if (M_) return M_.again();
      const q = d.foes.find(f => f.elite && f.nk === k); if (!q) return null; const Y = q.f?.y ?? q.y0; for (const r of [7.5, 6, 9, 4.5, 3.2]) for (let i = 0; i < 16; i++) { const a = (q.a ?? 0) + (i & 1 ? -1 : 1) * Math.ceil(i / 2) * PI / 8, x = q.x0 + sin(a) * r, z = q.z0 + cos(a) * r, h = d.feetAt(x, Y + 0.7, z); if (Math.abs(h - Y) < 0.9 && !d.blocked(x, h, z, 0.6) && d.feetAt(x + 0.7, h + 0.5, z) > h - 0.6 && d.feetAt(x - 0.7, h + 0.5, z) > h - 0.6 && d.feetAt(x, h + 0.5, z + 0.7) > h - 0.6 && d.feetAt(x, h + 0.5, z - 0.7) > h - 0.6) return [x, h + 0.02, z, atan2(q.x0 - x, q.z0 - z)]; } return [q.x0, Y + 0.02, q.z0 + 2, PI];
    },
    church: CC, court: CO, inner: IC, throne: TK, loot, enter() { zn = ''; CC.enter(); CO.enter(); IC.enter(); TK.enter(); for (const k in sh) sh[k].visible = !d.got[k]; },
    opts(q) {
      for (const k in M) if (!d.got[k]) q(...M[k], 2.4, k === 'maul' ? '拿起鐘匠巨槌' : '拿起星針', () => take(k));
      if (lift.st === 'home') q(0, 14, 134, 3.9, '啟動古老的升降機', () => { if (G.combat > 0) return G.toast('附近還有敵人'); ride(); });
      if (!d.got.gate) q(0, 3.2, -100.6, 4.4, can() ? '推開主城大門' : '查看主城大門', () => { if (!can()) { sfx('no'); return G.toast('門從裡面鎖死了。門縫後面傳來很重的腳步聲'); } d.got.gate = 1; gm_ = 1; sfx('gate2'); D.save(); });
      pawnOpts(q); CC.opts(q); CO.opts(q); IC.opts(q); TK.opts(q);
    },
    step(dt) {
      if (gm_ && ga < 1) { ga = min(1, ga + dt / 4.2); gset(); if (ga < 0.95) G.shake = max(G.shake || 0, 0.12); if (Math.random() < dt * 20) F.puff(R(-3, 3), 3.4, -104 + R(-0.6, 0.6), 1, { s: 0.7, a: 0.35, c: [0.42, 0.44, 0.50] }); } else if (d.got.gate && ga < 1) { ga = 1; gset(); }
      CC.step(dt); CO.step(dt); IC.step(dt); TK.step(dt); if ((zt -= dt) < 0) { zt = 0.4; const z = d.zone(); if (z && z !== zn && P.ground !== false && !(G.boss?.on)) { if (zn) D.api.area(z); zn = z; } }
      if (e && !e.dead) { if (!G.en.includes(e)) G.en.push(e); const in_ = Math.abs(P.y - A.y) < 3 && e.far(P.x, P.z) < A.R - 0.4; if (!G.boss && P.hp > 0 && G.mode === 'play' && !P.fl && in_) e.start(); else if (G.boss === e && P.hp > 0 && (P.y < A.y - 7 || P.y > A.y + 9 || e.far(P.x, P.z) > 13)) { e.reset(); G.boss = null; } }
    }
  };
}
// 棋墓的暗道：主教倒下以前，石牆上看不出有路；倒下以後那一段牆沉進地裡
export function nightDuct(d) { const w = WAY.tomb, m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), d.stoneMat(0), 1), open = () => !!S.camps.bishop; m.setMatrixAt(0, new T.Matrix4().makeScale(1, 3.5, 2.4).setPosition(93.498, -90.35, -54)); m.setColorAt(0, new T.Color(0x9a9c98)); m.frustumCulled = false; m.receiveShadow = true; d.scene.add(m); let k = open() ? 1 : 0; const set = () => { w.shut = k < 0.8; m.position.y = -3.7 * k; m.visible = k < 1; }; set();
  return { step(dt) { const o = open(); if (o && k < 1 && D_ && !G.boss?.on) { const k0 = k; k = min(1, k + dt / 3.2); if (!k0) { sfx('gate2'); G.shake = max(G.shake, 0.5); } if (Math.random() < dt * 24) F.puff(94.4, -91.8, -54 + R(-1.2, 1.2), 1, { s: 0.7, a: 0.4, c: [0.42, 0.44, 0.42] }); } else if (!o) k = 0; set(); }, enter() { k = open() ? 1 : 0; set(); } }; }
