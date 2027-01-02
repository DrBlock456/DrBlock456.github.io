// 箱庭關卡：把關卡模組接上遊戲的主角、鏡頭、武器、敵人模型與存檔
import { wayStep, wayLight } from './dun/way.js?v=ea5849b7';
import { kneel } from './poise.js?v=ea5849b7'; import { crowd } from './crowd.js?v=ea5849b7'; import { boxed, boxGain } from './word.js?v=ea5849b7'; import { CUT, power, worn, gem, RINGS } from './stats.js?v=ea5849b7'; import { what, POT, ESS } from './loot.js?v=ea5849b7'; import { guard, ARMD } from './armor.js?v=ea5849b7'; import { armGain, armDrop, Mimic, stones, ringRise, ringGain, seam, stepSeams, keyGain, vialGain, essGain } from './trove.js?v=ea5849b7'; import { makeChest } from './chest.js?v=ea5849b7'; import { NK, NAMES, need, convert, look, brood } from './brood.js?v=ea5849b7';
import * as Rite from './rite.js?v=ea5849b7';
import * as T from './three.js?v=ea5849b7';
import { WD_PARTS } from './warden.js?v=ea5849b7';
import { loadModel } from './model.js?v=ea5849b7';
import { scene, W, M, SHD, gm, lam, sun, hemi, groundY, floorY } from './world.js?v=ea5849b7';
import { G, S, HARD, clamp, damp } from './state.js?v=ea5849b7';
import * as F from './fx.js?v=ea5849b7';
import * as Hero from './hero.js?v=ea5849b7';
import { TY, olMesh } from './foes.js?v=ea5849b7';
import { sfx } from './audio.js?v=ea5849b7';
import { EXTRA } from './dunx.js?v=ea5849b7';
import { PIT, MOUTHS, tf, ISL } from './pit.js?v=ea5849b7'; import { separate, parts } from './sep.js?v=ea5849b7';
import { SHAFT, wallR } from './dun/blight_level.js?v=ea5849b7';
import { L } from './shade.js?v=ea5849b7';
import { post } from './post.js?v=ea5849b7';
import { archGeo } from './moon.js?v=ea5849b7';
import { skin, loadSkin, near as lit, feet, flames } from './skin.js?v=ea5849b7';
const { P, cam } = Hero, { R } = F, V = T.Vector3, WHITE = [[0.86, 0.80, 0.68], [0.72, 0.66, 0.55], [0.92, 0.88, 0.78], [0.82, 0.58, 0.20]];
// n 名稱、at 入口在地面的位置、hp／dmg 敵人強度、gold 寶箱金幣
export const DUN = { prison: { n: '南境大監牢', fn: ['最底層', '地下二層', '地下一層', '守衛大廳', '典獄長門前'], at: PIT.prison.at, hp: 0.42, dmg: 0.6, gold: [40, 90], fires: 5, yaw: Math.PI }, blight: { n: '腐木棋寨', at: PIT.blight.at, hp: 1.25, dmg: 1, gold: [110, 190], fires: 9 }, gear: { n: '齒輪古城', at: PIT.gear.at, hp: 1.7, dmg: 1.3, gold: [240, 400], fires: 5, yaw: Math.PI }, castle: { n: '王城', at: PIT.castle.at, hp: 2, dmg: 1.45, gold: [420, 700], fires: 10, yaw: Math.PI }, mirror: { n: '蒼月鏡廊', at: PIT.mirror.at, hp: 2.2, dmg: 1.55, gold: [600, 950], fires: 6, yaw: Math.PI }, tomb: { n: '沉沒的棋墓', fn: ['墓原營火', '大廳入口', '岔路前', '軌道暗道', '棋盤前', '升降亭'], at: PIT.tomb.at, hp: 2.7, dmg: 1.9, gold: [560, 900], fires: 6, yaw: Math.PI }, night: { n: '永夜之都', fn: ['星見台', '市集廣場', '星井樓頂', '高樓群', '鐘匠區', '王陵', '上城街區', '大教堂前庭', '內城升降台', '王座廳'], at: PIT.night.at, hp: 3, dmg: 2, gold: [640, 980], fires: 10, yaw: Math.PI }, vault: { n: '彎月寶庫', at: [0, 0, 0], hp: 1.6, dmg: 1.3, gold: [600, 900], fires: 0, yaw: Math.PI },
  mine: { n: '廢棄礦坑', fn: ['裝礦大廳'], at: PIT.mine.at, hp: 1.45, dmg: 1.15, gold: [260, 420], fires: 1, yaw: Math.PI }, sluice: { n: '淹水的水道', fn: ['沉沙池'], at: PIT.sluice.at, hp: 1.55, dmg: 1.2, gold: [280, 450], fires: 1, yaw: Math.PI }, crypt: { n: '白棋墓穴', fn: ['前室'], at: PIT.crypt.at, hp: 2.05, dmg: 1.5, gold: [420, 640], fires: 1, yaw: Math.PI } };
const NK3 = k => k === 'mine' || k === 'sluice' || k === 'crypt';
// 被灰霧送進棋墓以後，點燃地面上的營火之前，不能看地圖也不能傳送
export const sealed = () => D.k === 'tomb' && P.x > -200 && !S.fires['tomb:0'] && !S.fires['tomb:5'];
G.push = (dx, dz) => { const q = D.k ? D.d.P : P; if (D.k && !D.d.inside(q.x + dx, q.y + 0.6, q.z + dz, 0.5)) return; q.x += dx; q.z += dz; if (D.k) { P.x = q.x; P.z = q.z; } };
export const isD = id => String(id).includes(':'), dn = id => { const [k, i] = String(id).split(':'); return [k, +i]; };
export const D = { k: null, d: null, objs: [], api: null, ren: null, safe: null };
const cache = {}; const pit = () => PIT[D.k];
Rite.bind(D); D.has = k => !!cache[k]; D.can = k => !!mods[k]; D.refresh = () => { for (const k in cache) cache[k].fresh = 1; };
// 關卡模組原本的網頁介面用不到，給它一個什麼都接得住的空殼
const nil = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () { } : nil, set: () => true, apply: () => nil, construct: () => nil, has: () => true });
const elm = w => /毒/.test(w) ? 'pois' : /火|熔|燒/.test(w) ? 'fire' : '';
const save = () => { if (D.d) { S.dun[D.k] = { ...(S.dun[D.k] || {}), ...D.d.save() }; } }; D.save = save;
function host(k) {
  const q = DUN[k], H = { ren: D.ren, $: () => nil, window: {}, addEventListener() { }, requestAnimationFrame() { }, document: { createElement: t => document.createElement(t), body: nil, addEventListener() { } }, sp: 1, py: 0, off: 0.6, camD: 5.2, sun, hemi, sv: new V(), day: 0,
    say: s => G.toast(s), dodge: () => P.dodge > 0 && P.inv > 0 || G.mode === 'act', calm: () => !!P.sit, immortal: () => S.test && S.inv, iced: () => S.ice || S.sword && !S.test, frost(x, y, z, r) { F.arc({ x, y: y + 0.2, z, full: 1, s0: 0.8, s1: r, l: 0.5, c: [0.16, 0.42, 0.8] }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = r * (0.35 + 0.6 * Math.random()); F.shatter(x + Math.sin(a) * q, y, z + Math.cos(a) * q, 0.5, 1, [[0.6, 0.85, 1], [0.85, 0.95, 1]], 0.7); } F.puff(x, y + 0.2, z, 16, { c: [0.75, 0.88, 1], s: 0.8 }); sfx('shatter'); },
    hurt(d, why) { if (P.hp > 0 && Rite.busy()) return P.hp / P.mhp * 100; if (P.hp <= 0 || S.test && S.inv) return 0; if (/摔/.test(why) && worn('wood')) d *= 0.5; if (/騎士|白兵|毒箭|城堡|白后/.test(why) || NAMES.test(why)) d = Hero.foeDmg(d * q.dmg) / q.dmg; if (d < 1.2) { P.hp -= d * q.dmg * (gem('armor') ? 0.9 : 1) * guard(elm(why)) * (worn('watch') && P.hp < P.mhp * 0.3 ? 0.75 : 1) * (P.mt.stone > 0 ? 0.8 : 1) * (/毒/.test(why) && P.pur > 0 ? 0.5 : 1); G.ui.hurt(null, 0); if (P.hp <= 0) { P.hp = 0.01; P.inv = 0; Hero.hurtP(99); } } else { P.inv = 0; Hero.hurtP(d > 900 ? 9999 : d * q.dmg, null, 0, 0, elm(why)); } if (P.hp <= 0 && why) G.toast(why); return Math.max(0, P.hp / P.mhp * 100); },
    fireT: i => S.fires[k + ':' + i] ? '在營火休息' : '點燃營火', fire(i) { D.api.fire(k + ':' + i); save(); }, lit: i => !!S.fires[k + ':' + i],
    chest(i, c) { Rite.openChest({ x: c.x, y: c.y, z: c.z, a: c.a, c, ring: RINGS[c.kind]?.c, done: () => { if (c.mimic) return eaten(); c.open = 1; H.loot(i, c); } }); },
    loot(i, c) { if (D.x?.loot) { D.x.loot(i, c); save(); D.api.store(); return; } const g = q.gold, n = Math.round((g[0] + (i * 37 % 100) / 100 * (g[1] - g[0])) / 10) * 10; if (c.kind !== 'key') G.drop(c.x, c.y + 1, c.z, n); const L = D.d.chests.filter(c => !c.del && !c.mimic); if (RINGS[c.kind]) { ringRise(c.kind, c.x, c.y + 0.6, c.z, D.d.scene); ringGain(c.kind); } else if (c.kind === 'key') keyGain(c.x, c.y + 0.6, c.z, D.d.scene); else if (c.kind === 'stone') stones(1, c.x, c.y + 0.8, c.z); else if (ARMD[k]?.[i] && !S.gar.includes(ARMD[k][i])) armGain(ARMD[k][i], c.x, c.y + 0.6, c.z, D.d.scene); else if (ESS[k]?.includes(i)) essGain(c.x, c.y + 0.6, c.z, D.d.scene); else if (boxed(k, i)) { save(); boxGain(boxed(k, i), c.x, c.y + 0.6, c.z, D.d.scene); } else if (POT[k]?.includes(i)) { vialGain(c.x, c.y + 0.6, c.z, D.d.scene); } else G.toast(`寶箱裡有 ${n} 金（${L.filter(c => c.open).length}／${L.length}）`); save(); D.api.store(); },
    warp() { if (D.d !== cache[k]?.d || !D.k) return; const b = Math.sin(P.yaw), a = Math.cos(P.yaw); F.flash(P.x + b, P.y + 1.8, P.z + a, 3.2, [0.6, 0.8, 1.2], 0.35, 2); F.spark(P.x, P.y + 1.4, P.z, 26, [0.7, 0.85, 1.2], 7); sfx('charge'); G.ui.warp?.(); },
    gate(g, n) { D.x?.gate?.(g, n); }, winch(i, n) { sfx('gate2'); save(); D.api.store(); D.x?.winch?.(i, n); },
    end() { D.x?.end?.(); }, opts(add, p) { D.x?.opts?.(add, p); } };
  return H;
}
// ---- 敵人：關卡裡的棋子換上遊戲的模型，並接到槍與劍的判定 ----
const KT = { p: 'pawn', k: 'knight', a: 'bishop', e: 'queen' }, TINT = { a: [0.74, 0.86, 0.50] }, sky = e => e.ty === 'e' && e.kind !== undefined, wq = e => /白后/.test(e.name || ''), kt = e => e.nk ? NK[e.nk].m : sky(e) ? wq(e) ? 'queen' : e.kind ? 'knight' : 'rook' : KT[e.ty], ELT = {}, ty = e => e.nk ? NK[e.nk].t : sky(e) ? ELT[kt(e)] ??= { ...TY[kt(e)], elite: 1, g: TY.queen.g * 1.5 } : TY[kt(e)]; // 王城的精英怪是放大的城堡和騎士
G.scn = scene;
function dress(e) {
  const n = kt(e), t = e.nk ? NK[e.nk].t : TY[n], m = new T.MeshLambertMaterial({ map: lam(n).map }), g = new T.Group(), b = new T.Mesh(gm(n), m); if (TINT[e.ty]) m.color.setRGB(...TINT[e.ty]); if (e.ice) m.color.setRGB(0.50, 0.80, 1.22); if (wq(e)) m.color.setRGB(...(e.kind ? [0.72, 0.52, 1.02] : [0.86, 0.97, 1.16])); b.castShadow = true; for (const c of e.g.children) c.visible = false; g.add(b, olMesh(n, e.ty === 'e' ? 0.9 : 0.8)); g.scale.setScalar(t.s * (e.ty === 'e' ? 1.1 : 1)); e.g.add(g); e.gx = g; e.gm = m; e.gh = gm(n).boundingBox.max.y * t.s * (sky(e) ? 2.1 : 1); if (sky(e)) e.g.scale.setScalar(2.1); if (e.nk) look(e);
}
class Px {
  constructor(e) { const t = ty(e), q = DUN[D.k]; Object.assign(this, { e, t, ty: kt(e), r: t.r * (sky(e) ? 1.9 : 1), h: e.gh, name: e.name || e.n || t.n, barT: 0, burn: 0, frost: 0, air: 0, hit: 0, sq: 0, d: 99 }); this.hp = this.mhp = (sky(e) ? TY.queen.hp * (e.name === '守門的城堡' ? 1.5 : 1) : t.hp) * q.hp * HARD * (e.ty === 'e' ? 0.8 : 1); this.dead = e.dead > 2; }
  get x() { return this.e.x; } get y() { return this.e.y; } get z() { return this.e.z; }
  get aim() { return new V(this.e.x, this.e.y + this.h * 0.62, this.e.z); }
  get st() { const e = this.e; return e.amb || e.off ? 'sleep' : { idle: 'idle', wind: 'wind', dash: 'act' }[e.st] || 'rec'; }
  set st(v) { if (this.e.off) return; if (v === 'stun') { this.e.st = 'rest'; this.e.k = 1.3; } }
  set k(v) { if (this.e && this.e.st === 'rest') this.e.k = v; }
  cancel(t) { if (this.e.off) return; this.e.st = 'rest'; this.e.k = Math.max(0.3, t); }
  gone() { this.dead = true; }
  hurt(d, o = {}) {
    const e = this.e; if (this.dead || e.dead || this.st === 'sleep') return; if (e.nk) [d, o] = D.H.brood.hurt(this, d, o); this.hp -= d; this.hit = 1; this.barT = 4; this.sq = 1; e.hit = 0.15; F.tally(this, d, o.crit);
    if (o.dx !== undefined && o.kb > 1) { const l = Math.hypot(o.dx, o.dz) || 1, w = e.kw ?? (e.ty === 'e' ? 0 : e.ty === 'k' ? 0.45 : 0.9), p = Math.min(9, o.kb) * w; e.kx = o.dx / l * p; e.kz = o.dz / l * p; if (e.ty !== 'k' && e.ty !== 'e' && w > 0.6 && o.kb > 4) { e.air = 1; e.vy = 3.4; } if (w && (e.ty !== 'k' || e.st !== 'wind')) { e.st = 'rest'; e.k = 0.5; } }
    if (this.hp <= 0) this.die(o); else e.hp = Math.max(0.01, e.K.hp * this.hp / this.mhp);
  }
  die(o = {}) { if (this.dead) return; this.dead = true; const e = this.e, big = e.ty === 'e'; if (e.nk) D.H.brood.die(this); F.shatter(e.x, e.y, e.z, this.h, big ? 60 : 20, WHITE, big ? 1.6 : 1, o.dx !== undefined ? { x: o.dx * Math.min(1, (o.kb || 0) / 8), z: o.dz * Math.min(1, (o.kb || 0) / 8) } : null); F.puff(e.x, e.y + 0.5, e.z, 9, { c: [0.86, 0.82, 0.72], s: this.h * 0.45 }); F.spark(e.x, e.y + this.h * 0.6, e.z, 12, [1, 0.8, 0.4], 7); sfx('shatter', e.x, e.z); G.drop(e.x, e.y + 1, e.z, this.t.g * DUN[D.k].hp); armDrop(D.k, big || this.t.elite, e.x, e.y + 0.8, e.z, D.d.scene); S.kills++; if (gem('rose') && P.hp > 0) P.hp = Math.min(P.mhp, P.hp + 4); if (big) { G.shake = Math.max(G.shake, 0.6); G.slowmo(0.25, 0.7); sfx('win'); } e.hp = 0; e.dead = sky(e) ? 3 : 2; e.g.visible = false; if (sky(e)) save(); }
  update(dt) {
    const e = this.e; if (e.dead) { this.dead = true; if (e.dead < 1.5) { if (e.nk) D.H.brood.die(this); S.kills++; G.drop(P.x, P.y + 2, P.z, this.t.g * 0.6); } return; } const dx = P.x - e.x, dz = P.z - e.z; if (e.nk) D.H.brood.heal(this, dt); this.d = e.st === 'wait' || e.st === 'frozen' || e.st === 'stand' ? 99 : Math.hypot(dx, dz) + Math.abs(P.y - e.y) * 2; this.barT -= dt; this.hit = Math.max(0, this.hit - dt * 5); this.sq = Math.max(0, this.sq - dt * 5); if (e.st === 'wind' || e.st === 'dash') G.combat = 3.5;
    if (this.frost > 0) { this.frost -= dt; if (e.st === 'wind' || e.st === 'rest') e.k += dt * 0.5; if (Math.random() < dt * 8) F.spark(e.x, e.y + R(this.h), e.z, 1, [0.6, 0.9, 1], 1, { g: 1 }); }
    if (this.burn > 0) { this.burn -= dt; this.bt = (this.bt || 0) - dt; if (Math.random() < dt * 26) F.glow.add({ x: e.x + R(-0.4, 0.4), y: e.y + R(this.h), z: e.z + R(-0.4, 0.4), vy: 1.6, s: 0.22, gs: 0.3, l: 0.4, c: [1, 0.6, 0.2], c2: [0.8, 0.1, 0], k: 1 }); if (this.bt <= 0) { this.bt = 0.4; this.hurt(CUT * (3 + (power(1) - 1) * 3.3), { cls: 'fire' }); if (this.dead) return; } }
    if (e.g.visible) { const k = this.hit * 0.5, f = this.frost > 0 ? 0.25 : 0; e.gm.emissive.setRGB(k, k * 0.9 + f * 0.3, k * 0.7 + f); const s = 1 + this.sq * 0.12; e.gx.scale.set(this.t.s * s, this.t.s * (2 - s), this.t.s * s); e.gx.rotation.x += (kneel(this) * 1.6 - e.gx.rotation.x) * Math.min(1, dt * 12); }
  }
}
const foes = () => { G.en = D.d.foes.map(e => new Px(e)); for (const c of D.d.chests) if (c.mimic) { c.mimic.reset(); if (!c.mimic.dead) G.en.push(c.mimic); } };
// 被寶箱怪吃掉：當場死亡，不滅棋魂也救不了
const eaten = () => { if (S.test && S.inv) return G.toast('無敵中：寶箱怪把你吐了出來'); P.hp = 0; P.eaten = 1; G.toast('那不是寶箱'); G.died('被寶箱怪吃掉了'); };
// 寶箱內容表：拿掉的收走，戒指寶箱加上微光，寶箱怪換上牠自己的箱子
function stock(d, k) { d.chests.forEach((c, i) => { const w = c.kind = what(k, i); if (w === 'del') { c.g.removeFromParent(); c.open = c.del = 1; } else if (RINGS[w]) seam(c, w); else if (w === 'mimic') { const n = makeChest(1); d.scene.add(n.g); c.g.removeFromParent(); Object.assign(c, n); new Mimic(c, k, DUN[k], d); } }); }
D.respawn = () => { cache[D.k].fresh = 0; D.H.brood.clear(); D.d.foes.forEach(D.d.reset); D.d.foes.forEach(D.H.brood.reset); foes(); };
// ---- 測試模式的飛行：機關和敵人照常運作，主角自己飛；牆和岩壁還是擋得住，樓板只能往上穿 ----
const glide = (d, q, wx, wz, dt) => {
  const x = q.x, y = q.y, z = q.z, v = Math.hypot(wx, wz); q.vy = 0; q.lad = null; q.top = y; d.step(dt); if (!D.k) return; Object.assign(q, { x, y, z, vy: 0, kx: 0, kz: 0, fly: 0, psn: 0, lad: null, on: null, g: true, top: y, axe: undefined, shove: undefined });
  const n = Math.max(1, Math.ceil(v * dt / 0.2)); for (let i = 0; i < n; i++) { const X = q.x + wx * dt / n, Z = q.z + wz * dt / n; if (!d.hitWall(X, q.y, q.z)) q.x = X; if (!d.hitWall(q.x, q.y, Z)) q.z = Z; }
  const ny = q.y + P.flv * dt, up = P.flv <= 0 || !d.inside(q.x, q.y + 1.4, q.z, 0.3) || d.inside(q.x, ny + 1.6, q.z, 0.3) || d.inside(q.x, ny + 4.5, q.z, 0.3); q.y = Math.max(up ? ny : q.y, d.under(q.x, q.y + 0.1, q.z)[0]); if (D.k === 'tomb' && q.y < 0.4 && q.y > -3 && d.land(q.x, q.z) < 0) q.y = 0.4; if (v > 0.1) q.yaw = P.yaw; P.x = q.x; P.y = q.y; P.z = q.z; P.vy = 0; P.ground = true; if (P.flv < -1 && q.y >= y - 0.001 && hook.safe()) Hero.setFly(false); return Math.hypot(q.x - x, q.z - z) / Math.max(dt, 1e-3);
};
// ---- 主角移動：交給關卡引擎，再把結果同步回來 ----
const hook = {
  get lad() { return !!D.d.P.lad; },
  move(wx, wz, dt, I) {
    const d = D.d, q = d.P, H = D.H, v = Math.hypot(wx, wz), ox = q.x, oy = q.y, oz = q.z, g0 = P.ground; q.hp = P.hp > 0 ? 100 : 0; if (P.hp > 0 && !D.lock) { if (q.lad) { d.yaw = cam.yaw; d.I.x = 0; d.I.y = I.my || 0; d.I.run = I.run; H.sp = 1; } else { d.I.run = false; d.I.x = 0; d.I.y = v > 0.05 ? 1 : 0; H.sp = v > 0.05 ? v / 5 : 1; if (v > 0.05) d.yaw = Math.atan2(wx, wz); } } else { d.I.x = d.I.y = 0; }
    if (P.fl) return glide(d, q, wx, wz, dt); if (P.soft) q.top = q.y;
    const f0 = q.fly; d.step(dt); if (!D.k) return; if (q.fly > f0 && P.sl >= 0 && P.hp > 0 && worn('rock')) { q.fly = 0; q.kx = q.kz = 0; q.vy = Math.min(q.vy, 0); } if (q.fly > 0.35) P.mvx = P.mvz = 0; P.x = q.x; P.y = q.y; P.z = q.z; P.vy = q.vy; P.ground = q.g || !!q.lad; if (P.ground && !g0) { P.dj = 0; P.land = 1; F.puff(P.x, P.y, P.z, 4); sfx('thud'); } if (q.lad) { P.yaw = P.mYaw = q.yaw; P.sl = -1; P.ph += Math.abs(q.y - oy) * 2.4; } if (q.g && P.hp > 0 && !q.on?.g) D.safe = [q.x, q.y, q.z];
    return Math.hypot(q.x - ox, q.z - oz) / Math.max(dt, 1e-3);
  },
  safe() { const q = D.d.P; return D.d.under(q.x, q.y + 0.1, q.z)[0] > (D.k === 'tomb' ? -96.5 : D.k === 'night' ? -5.7 : -50); },
  jump(v) { const q = D.d.P; if (q.lad) { q.lad = null; P.ground = false; return; } q.vy = (v > 9 ? 8.8 : 7.6) * (D.d.jk || 1); q.g = false; q.on = null; q.top = q.y; },
  vel(v) { D.d.P.vy = v; },
  floor: (x, z) => { const [h] = D.d.under(x, P.y + 1, z); return h > -900 ? h : P.y - 30; },
  ray: (o, d, m) => D.d.ray(o, d, m)
};
const sync = yaw => { const q = D.d.P; Object.assign(q, { vy: 0, kx: 0, kz: 0, psn: 0, inv: 1, fly: 0, lad: null, on: null, g: true, hp: 100, top: q.y, axe: undefined, shove: undefined }); P.x = q.x; P.y = q.y; P.z = q.z; P.vx = P.vz = P.vy = P.mvx = P.mvz = 0; P.ground = true; P.capeInit = 1; if (yaw !== undefined) P.yaw = q.yaw = cam.yaw = yaw; cam.pit = 0.2; D.H.py = P.y; D.H.o2 = undefined; D.safe = [q.x, q.y, q.z]; };
// 站到第 i 座營火旁，或指定的 [x, y, z, yaw]
D.put = at => { Rite.clear(); const d = D.d; if (Array.isArray(at)) { d.put(0); Object.assign(d.P, { x: at[0], y: at[1], z: at[2] }); sync(at[3]); } else { d.put(at); const f = d.FIRE[at]; sync(at ? Math.atan2(f[0] - d.P.x, f[1] - d.P.z) : DUN[D.k].yaw ?? Math.PI / 2); } D.respawn(); };
const FERRY0 = [341.5, -605]; // 在島外的海上停止飛行時，回到對面的海崖
const mods = {}; D.ready = k => !!mods[k] && !D.lazy[k]; D.lazy = {}; D.prep = k => D.lazy[k] === 1 && (D.lazy[k] = 2, D.fetch(k)); const flight = {}; D.fetch = (k, lazy) => flight[k + !!lazy] ??= fetch1(k, lazy).finally(() => { delete flight[k + !!lazy]; }); const fetch1 = async (k, lazy) => { const [m] = await Promise.all([mods[k] ? 0 : import(`./dun/${k}.js?v=ea5849b7`), loadSkin(), need(k), ...(k === 'prison' ? [...WD_PARTS, 'cage'].map(async n => { M[n] ??= await loadModel(n); }) : [])]); mods[k] ??= m.default; const f = preps[k] ??= m.prep; stepper[k] ??= m.steps; if (lazy) { D.lazy[k] = 1; return; } if (f) await f(); D.lazy[k] = 0; }; const preps = {}, stepper = {}, EZ = {};
// 每種模型、每種材質第一次出現的那個物件：只要先畫過它們，之後整張圖一起畫就不會卡
const drawn = o => o.isMesh || o.isPoints || o.isLine || o.isSprite, firsts = s => { const h = new Set(), L = []; s.traverseVisible(o => { if (!drawn(o) || !o.material) return; let n = 0; for (const q of [o.geometry?.uuid, ...[o.material].flat().map(m => m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.receiveShadow ? 's' : ''))]) if (!h.has(q)) { h.add(q); n = 1; } if (n) L.push(o); }); return L; };
const some = (ren, s, L) => { const M = new Map(), cu = L.map(o => o.frustumCulled), au = ren.shadowMap.autoUpdate; s.traverse(o => { if (drawn(o)) { M.set(o, o.layers.mask); o.layers.mask = 0; } }); L.forEach(o => { o.layers.mask = M.get(o); o.frustumCulled = false; }); ren.shadowMap.autoUpdate = false; ren.render(s, G.cam); ren.shadowMap.autoUpdate = au; L.forEach((o, i) => { o.frustumCulled = cu[i]; }); for (const [o, m] of M) o.layers.mask = m; };
// 邊走邊蓋：每一格只做一點點，全部做好才回傳 true。順序是分段蓋模型、組合、背景編譯材質、送進顯示卡
D.ease = k => {
  if (!D.ready(k)) { D.fetch(k).catch(() => {}); return false; } const e = EZ[k]; if (cache[k] && (!e || e.d !== cache[k])) return true;
  if (!e) { const t = performance.now(), f = stepper[k]; if (f) do { if (f(D.ren)) { EZ[k] = { n: 0 }; break; } } while (performance.now() - t < 8); else EZ[k] = { n: 0 }; return false; }
  if (e.n === 0) { e.d = D.make(k); e.n = 1; return false; }
  if (e.n === 1) { e.n = 2; D.warm(D.ren, k, true).catch(() => {}).finally(() => { e.n = 3; }); return false; }
  if (e.n === 3) { e.L ??= firsts(e.d.d.scene); if (!e.L.length) { e.n = 4; return false; } const t = performance.now(); do D.warm(D.ren, k, e.L.splice(0, 4)); while (e.L.length && performance.now() - t < 8); return false; }
  if (e.n === 4) { D.warm(D.ren, k); delete EZ[k]; return true; } return false;
};
D.make = k => {
  if (cache[k]) return cache[k];
  const H = host(k), d = mods[k](H); H.door = () => { sfx('gate2'); save(); D.api.store(); }; convert(d, k); crowd(d, k); d.foes.forEach(dress); H.brood = brood(d, k, H); d.fill = new T.PointLight(k === 'mirror' || k === 'vault' || k === 'night' ? 0xc4d6ff : k === 'sluice' ? 0xd2ece4 : k === 'crypt' ? 0xe2e2ea : 0xffd9a8, 5, 11, 1.4); d.scene.add(d.fill); d.load(S.dun[k] || {}); stock(d, k); if (k === 'blight') d.scene.add(rim(d)); cache[k] = { d, H, x: EXTRA[k]?.(d, D), fresh: 1 }; if (k !== 'tomb' && k !== 'vault' && k !== 'night' && !NK3(k)) skin(d, k); if (k !== 'night') { const s = parts(d.foes, d.scene); for (const o of D.objs) s.add(o); separate(d.scene, s, k); } hearth(d, k); return cache[k];
};
// 營火：和大世界同一個模型（石圈、木柴、插著的劍和王冠）；沒點燃就沒有火焰，點燃了才燒起來
let FRM; const fireM = () => FRM ??= new T.MeshLambertMaterial({ map: M.fire.map }); // 不用大世界那份：它會依地面高度混上泥土
// 石圈半徑約 0.95：原本的位置會卡進牆或懸在邊緣外，就挪到最近的平整地方
function seat(d) {
  const ok = (x, y, z) => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, X = x + Math.sin(a) * 0.95, Z = z + Math.cos(a) * 0.95; if (!d.inside(X, y + 0.4, Z, 0) || d.hitWall(X, y, Z) || Math.abs([d.under(X, y + 0.6, Z)].flat()[0] - y) > 0.12) return false; } return true; };
  for (const f of d.FIRE) { const [x, z, y] = f; if (ok(x, y, z)) continue; find: for (let r = 0.1; r < 1.6; r += 0.1) for (let i = 0; i < 16; i++) { const X = x + Math.sin(i * Math.PI / 8) * r, Z = z + Math.cos(i * Math.PI / 8) * r; if (ok(X, y, Z)) { f[0] = X; f[1] = Z; break find; } } }
}
function hearth(d, k) {
  if (!d.FIRE.length || k === 'night') return; seat(d); d.FIRE.forEach(([x, z, y], i) => { const m = new T.Mesh(gm('fire'), fireM()); m.position.set(x, y, z); m.rotation.y = i * 2.1 + 0.4; m.scale.setScalar(0.022); m.castShadow = m.receiveShadow = true; d.scene.add(m); });
  if (k === 'tomb' || NK3(k)) return; const f = flames(d.FIRE.length, 0.012); d.scene.add(f); (d.burn = () => d.FIRE.forEach(([x, z, y], i) => { const on = S.fires[k + ':' + i]; f.put(i, x, on ? y + 1.12 : 0, z, on ? 1.12 : 0); }))();
}
D.scene = k => cache[k]?.d.scene; D.build = async k => { await D.fetch(k); return D.make(k); };
// 井頂：岩壁往上收攏成一座封死的石穹頂，看不到外面
function rim(d) { const s = SHAFT[0], n = 110, m = 9, p = [], c = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, u = j / m * Math.PI / 2, y = s.y1 - 0.2 + Math.sin(u) * 8, r = j === m ? 0 : wallR(s, a, s.y1 - 0.2) * Math.cos(u) * (1 + (j ? 0.03 * Math.sin(a * 9 + j * 2) : 0)); p.push(Math.cos(a) * r, y + (j && j < m ? 0.35 * Math.sin(a * 7 + j * 3) : 0), Math.sin(a) * r); const k = 0.85 + 0.25 * Math.sin(j * 1.9 + a * 5); c.push(0.30 * k, 0.24 * k, 0.14 * k); if (i < n && j < m) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); { const q = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, v = new V(q.getX(a) + q.getX(b), q.getY(a) + q.getY(b), q.getZ(a) + q.getZ(b)).normalize(); q.setXYZ(a, v.x, v.y, v.z); q.setXYZ(b, v.x, v.y, v.z); } } return new T.Mesh(g, d.rockM); }
// 主角、特效和敵人名單在兩個世界之間換手
function attach(k) { const c = D.make(k); if (D.k === k) return; if (!D.k) D.wen = G.en; /* 從關卡直接到另一個關卡時，大世界的敵人名單（毒龍在裡面）要留著 */ D.d = c.d; D.H = c.H; D.x = c.x; D.k = k; D.near = null; G.scn = c.d.scene; W.dun = hook; G.shots.length = 0; for (const o of D.objs) D.d.scene.add(o); dummy(scene).visible = true; dummy(D.d.scene).visible = false; F.host(D.d.scene); if (c.fresh || !c.den) D.respawn(); else G.en = c.den; D.x?.enter?.(); }
// 在石隙裡從一張圖走進另一張圖：位置、鏡頭、速度全部接著
D.hop = (k, dx, dy, dz) => { const w = D.wen, a = D.k, o = D.d.P, cd = D.d.cd, py = D.H.py - P.y, o2 = D.H.o2, s = { x: o.x + dx, y: o.y + dy, z: o.z + dz, vy: o.vy, g: o.g, kx: o.kx, kz: o.kz, top: o.top + dy, yaw: o.yaw }; save(); cache[a].den = G.en; attach(k); D.wen = w; Object.assign(D.d.P, { psn: 0, inv: 0, fly: 0, lad: null, on: null, hp: 100, gl: 0, shove: undefined }, s); P.x = s.x; P.y = s.y; P.z = s.z; D.d.cd = cd; D.H.o2 = o2; D.H.py = s.y + py; D.d.yaw = cam.yaw; D.safe = [s.x, s.y, s.z]; Hero.capeMove(dx, dy, dz); D.api.store(); };
D.take = attach; // 升降機在井裡換手用
D.enter = async (k, at) => { await D.fetch(k); D.jump(k, at); };
D.jump = (k, at) => { attach(k); D.put(at); D.d.yaw = cam.yaw; D.cam(0.016, G.cam); };
D.leave = () => { if (!D.k) return; save(); cache[D.k].den = G.en; D.k = null; W.dun = null; G.scn = scene; for (const o of D.objs) scene.add(o); dummy(scene).visible = false; dummy(D.d.scene).visible = true; F.host(scene); G.en = (D.wen || []).filter(e => !e.dead); G.shots.length = 0; cam.cd = undefined; if (D.stale) { D.stale = 0; D.api.spawn(true); } };
// 讀別的存檔或重新開始時，丟掉已經動過的關卡
D.forget = () => { D.leave(); D.stale = 0; uns.clear(); for (const o in cache) { dums.delete(cache[o].d.scene); delete cache[o]; delete EZ[o]; } };
// ---- 走過洞口：位置、速度、視角一起換算，畫面不中斷 ----
const turn = a => { const c = Math.cos(a), s = Math.sin(a); for (const [x, z] of [['vx', 'vz'], ['mvx', 'mvz'], ['ddx', 'ddz']]) { const u = P[x] || 0, v = P[z] || 0; P[x] = u * c + v * s; P[z] = v * c - u * s; } P.yaw += a; if (P.mYaw !== undefined) P.mYaw += a; cam.yaw += a; P.capeInit = 1; };
D.cross = () => {
  if (W.void || P.hp <= 0 || G.mode !== 'play') return; if (D.k === 'tomb' && P.x < -200) G.cellarIn?.();
  // 飛進灰島四周的霧就到了墓原，飛出去就回到海上
  if (P.fl && (!D.k || D.k === 'tomb' && P.x > -200 && P.y > -3)) {
    const x = D.k ? P.x + ISL.x : P.x, z = D.k ? P.z + ISL.z : P.z, r = ISL.ring(x, z);
    if (!D.k && r < 1.06 && P.y < ISL.top - 3 && mods.tomb) { const cd = cam.cd; if (P.mount) Hero.mount(false); attach('tomb'); const q = D.d.P; P.capeInit = 1; Object.assign(q, { x: x - ISL.x, y: P.y, z: z - ISL.z, vy: 0, kx: 0, kz: 0, psn: 0, fly: 0, lad: null, on: null, g: true, hp: 100, yaw: P.yaw, shove: undefined }); q.top = q.y; P.x = q.x; P.z = q.z; P.ground = true; D.d.view.o = undefined; D.d.cd = cd ?? 5; D.H.o2 = cam.off; D.H.py = q.y; D.safe = D.d.spot(0); D.api.area(DUN.tomb.n); return; }
    if (D.k && (r > 1.1 || P.y > ISL.top)) { const cd = D.d.cd, y = P.y; D.leave(); P.capeInit = 1; P.x = x; P.z = z; P.y = y; P.vy = 0; P.dry = [FERRY0[0], FERRY0[1]]; P.sunk = 0; cam.cd = cd; cam.py = y; D.api.out('isle'); return; }
  }
  for (const m of D.k ? pit().MOUTH : MOUTHS) {
    if (!D.k && (!cache[m.d] || m.shut?.())) continue; const p = tf(m), hw = m.hw || 2.15, [x, y, z] = D.k ? p.toW(P.x, P.y, P.z) : [P.x, P.y, P.z];
    const dx = x - m.x, dz = z - m.z, s = dx * m.ix + dz * m.iz, l = Math.abs(dx * m.iz - dz * m.ix); if (l > hw + 1.25 || Math.abs(y - m.y) > 4 || Math.abs(s) > 4) continue;
    if (!D.k && s > 0.1) { if (l > hw || y - m.y > 3.5) continue; if (P.mount) Hero.mount(false); const cd = cam.cd; attach(m.d); const q = D.d.P, [X, Y, Z] = p.toL(x, y, z), nc = P.capeInit; if (p.TURN) turn(-p.TURN); else if (!nc) Hero.capeMove(X - x, Y - y, Z - z); /* 披風跟著平移，不重新甩 */ Object.assign(q, { x: X, y: Math.max(Y, p.toL(m.x, m.y, m.z)[1]), z: Z, vy: 0, kx: 0, kz: 0, psn: 0, fly: 0, lad: null, on: null, g: true, hp: 100, yaw: P.yaw, shove: undefined }); q.top = q.y; P.x = q.x; P.y = q.y; P.z = q.z; P.ground = true; D.d.cd = D.cc = cd ?? 5; D.H.o2 = cam.off; D.H.py = q.y; D.safe = [q.x, q.y, q.z]; if (m.k === 'east') D.d.upTo = 130.7; D.d.mount?.(X, Y, Z); D.api.area(m.n || DUN[m.d].n); D.api.in?.(m.k); return; }
    if (D.k && s < -0.1) { const cd = D.cc ?? D.d.cd, a = p.TURN; const ox = P.x, oy = P.y, oz = P.z; D.leave(); if (a) turn(a); else if (!P.capeInit) Hero.capeMove(x - ox, y - oy, z - oz); P.x = x; P.z = z; P.y = Math.max(y, (m.T ? floorY : groundY)(x, z)); D.was = m.T ? m : null; P.vy = 0; P.ground = true; P.dry = [x, z]; P.sunk = 0; cam.cd = cd; cam.py = P.y; D.api.out(m.k); return; }
  }
};
D.pos = () => D.k ? pit().toW(P.x, P.y, P.z) : [P.x, P.y, P.z]; D.turn = () => D.k ? pit().TURN : 0;
// 離洞口越近，外面的天光越強
const daylight = (n, x, y, z) => { const p = PIT[n]; let k = 0; let nm = null, nd = 40; for (const m of p.MOUTH) { const [a, b, c] = tf(m).toL(m.x, m.y, m.z), d = Math.hypot(a - x, (b - y) * 2, c - z); if (d < nd) { nd = d; nm = m; } k = Math.max(k, 1 - d / 15); } k = clamp(k, 0, 1); const h = cache[n].H; h.day = k * k * (3 - 2 * k) * (n === 'gear' ? 0.8 : 1); f.copy(sun.position).sub(sun.target.position).normalize(); p.door ? nm?.T.TURN ? h.sv.set(-f.x, f.y, -f.z) : h.sv.copy(f) : p.TURN ? h.sv.set(-f.z, f.y, f.x) : h.sv.copy(f); };
// ---- 畫面：大世界和棋寨共用同一張深度圖，從洞口看得到另一邊 ----
const c2 = new T.PerspectiveCamera(), up = new V(0, 1, 0), q1 = new T.Quaternion(), hid = [];
const other = (c, inn, o = D.k && !near()[0] ? same : tf(D.k ? near()[0] : MOUTHS[0])) => { q1.setFromAxisAngle(up, inn ? o.TURN : -o.TURN); const p = (inn ? o.toW : o.toL)(c.position.x, c.position.y, c.position.z); c2.position.set(...p); c2.quaternion.copy(q1).multiply(c.quaternion); c2.near = c.near; c2.far = c.far; c2.projectionMatrix.copy(c.projectionMatrix); c2.projectionMatrixInverse.copy(c.projectionMatrixInverse); c2.fov = c.fov; c2.aspect = c.aspect; c2.updateMatrixWorld(); return c2; };
D.other = other;
// 從這個洞口望進去看不到的東西（太深或太遠），從外面畫的時候略過
const uns = new Map(), unseen = (d, m, a, b, e) => { const q = uns.get(m.k); if (q && q.d === d) return q.L; const L = [], bx = new T.Box3(), sk = new Set(d.chunks.map(c => c.m)); for (const o of d.scene.children) { if (o.isLight || sk.has(o) || o.name === 'flame' || o.renderOrder === -10) continue; bx.setFromObject(o); if (bx.isEmpty() || D.objs.includes(o)) continue; const dy = Math.max(bx.min.y - b - 8, b - 9 - bx.max.y, 0), dx = Math.max(bx.min.x - a, a - bx.max.x, 0), dz = Math.max(bx.min.z - e, e - bx.max.z, 0); if (dy > 0 || Math.hypot(dx, dz) > m.far) L.push(o); } uns.set(m.k, { d, L }); return L; };
// 最近的洞口：在外面用世界座標，在裡面用關卡座標
const near = (x = P.x, y = P.y, z = P.z) => { let b = null, bd = 1e9; for (const m of D.k ? pit().MOUTH : MOUTHS) { if (!cache[m.d]) continue; const q = D.k ? tf(m).toL(m.x, m.y, m.z) : [m.x, m.y, m.z], d = Math.hypot(x - q[0], y - q[1], z - q[2]); if (d < bd) { bd = d; b = m; } } return [b, bd]; };
D.seesWorld = () => near()[1] < 34;
// 站在裡面時，鏡頭朝著洞口（或已經伸到洞外）才需要畫外面
const facing = c => { const p = pit(); f.set(0, 0, -1).applyQuaternion(c.quaternion); for (const m of p.MOUTH) { const [a, b, e] = tf(m).toL(m.x, m.y + 2, m.z), x = a - c.position.x, y = b - c.position.y, z = e - c.position.z, d = Math.hypot(x, y, z); if (d < 7 || d < 60 && (x * f.x + y * f.y + z * f.z) / d > 0.2) return true; } return false; };
// 王城的洞口：先畫另一邊，清掉深度，再在門洞放一片看不見的遮片，最後畫鏡頭所在的這一邊
const maskM = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, fog: false }), mask = new T.Mesh(new T.PlaneGeometry(1, 1), maskM); mask.renderOrder = -100; mask.frustumCulled = false; mask.visible = false;
const flatG = mask.geometry, arcG = new Map(), hang = (s, m, inn) => { const [a, b, e] = inn ? tf(m).toL(m.x, m.y, m.z) : [m.x, m.y, m.z]; s.add(mask); if (m.arch) { const q = m.arch; if (!arcG.has(m)) arcG.set(m, archGeo(q.w, q.y0, q.y1)); mask.geometry = arcG.get(m); mask.position.set(a, b, e); mask.scale.set(1, 1, 1); } else { mask.geometry = flatG; const u = m.up || 0; mask.position.set(a, b + (m.hh + u) / 2 - 0.3, e); mask.scale.set(m.hw * 2 + 0.16, m.hh + 0.7 + u, 1); } mask.visible = true; mask.updateMatrixWorld(); };
// 另一邊的鏡頭把近處裁平面貼到門洞上，門洞和鏡頭之間的東西不畫
const cp = new T.Plane(), cv = new T.Vector4(), cq = new T.Vector4(), clipAt = (c, m, off, g = -1) => { cp.normal.set(g * m.ix, 0, g * m.iz); cp.constant = -(cp.normal.x * (m.x + m.ix * off) + cp.normal.z * (m.z + m.iz * off)); cp.applyMatrix4(c.matrixWorldInverse); if (cp.constant > -0.05) return; const q = c.projectionMatrix.elements; cv.set(cp.normal.x, cp.normal.y, cp.normal.z, cp.constant); cq.set((Math.sign(cv.x) + q[8]) / q[0], (Math.sign(cv.y) + q[9]) / q[5], -1, (1 + q[10]) / q[14]); cv.multiplyScalar(2 / cv.dot(cq)); q[2] = cv.x; q[6] = cv.y; q[10] = cv.z + 1; q[14] = cv.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); };
// 從外面看進去：洞口以外的天花板和牆（關卡為了接洞口多做的那一段）不能畫，不然會有一大片擋在門洞前
const CLIP = { tomb: 1, vault: 1, prison: 1 }, clipIn = (c, m, t) => { const q = c.clone(); clipAt(q, m, 0, 1); const o = other(c, false, t); o.projectionMatrix.copy(q.projectionMatrix); o.projectionMatrixInverse.copy(q.projectionMatrixInverse); return o; };
const side = (c, m) => (c.x - m.x) * m.ix + (c.z - m.z) * m.iz;
const over = (ren, fn) => { ren.clearDepth(); ren.autoClear = false; fn(); ren.autoClear = true; mask.visible = false; };
const G0 = new T.Group(); G0.matrixAutoUpdate = false; const e0 = new V(), e1 = new V(), e2 = new V();
const both = (m, inn, fn) => { // inn：畫的是裡面那一邊
  const t = tf(m), q = D.k ? t.toW(P.x, P.y, P.z) : [P.x, P.y, P.z], s = (q[0] - m.x) * m.ix + (q[2] - m.z) * m.iz; if (!m.T || !!D.k === inn || Math.abs(s) > 1.6 || Math.abs((q[0] - m.x) * m.iz - (q[2] - m.z) * m.ix) > (m.hw || 2.15) + 1) return fn();
  const k = inn ? t.toL : t.toW, o = k(m.x, m.y, m.z), a = k(m.x + 1, m.y, m.z), b = k(m.x, m.y, m.z + 1), to = inn ? cache[m.d].d.scene : scene, from = inn ? scene : D.d.scene; G0.matrix.makeBasis(e0.set(a[0] - o[0], 0, a[2] - o[2]), up, e1.set(b[0] - o[0], 0, b[2] - o[2])); const [u, v, w] = [m.x, m.y, m.z]; e2.set(u, v, w).applyMatrix4(G0.matrix); G0.matrix.setPosition(o[0] - e2.x, o[1] - e2.y, o[2] - e2.z); G0.matrixWorldNeedsUpdate = true;
  for (const q of D.objs) G0.add(q); to.add(G0); dummy(to).visible = false; fn(); for (const q of D.objs) from.add(q); to.remove(G0); dummy(to).visible = true; for (const q of D.objs) q.updateMatrixWorld(true);
};
function doorway(ren, c, m) {   // 主角在王城裡、靠近門洞
  const d = D.d, sm = ren.shadowMap, nu = sm.needsUpdate, t = tf(m), w = new V(...t.toW(c.position.x, c.position.y, c.position.z)), out = side(w, m) < 0; d.fill.intensity = 5; ren.setClearColor(0x060503);
  if (out) { sm.autoUpdate = false; sm.needsUpdate = nu; feet(P, d.foes); { const q = other(c, true, t).clone(); if (CLIP[m.d]) clipAt(q, m, 0, 1); const o = other(c, false, INV(t)); o.projectionMatrix.copy(q.projectionMatrix); o.projectionMatrixInverse.copy(q.projectionMatrixInverse); inner(ren, d, o); } hang(scene, m, false); over(ren, () => both(m, false, () => world(ren, other(c, true, t)))); return; }
  sm.autoUpdate = false; sm.needsUpdate = false; const o = other(c, true, t); clipAt(o, m, 0.8); both(m, false, () => world(ren, o)); hang(d.scene, m, true); sm.autoUpdate = false; sm.needsUpdate = nu; feet(P, d.foes); over(ren, () => bare(ren, d, c));
}
const same = { TURN: 0, toL: (x, y, z) => [x, y, z], toW: (x, y, z) => [x, y, z] }, INV = () => same;
D.pre = null; const world = (ren, c) => { L.uW.value = W.void ? 0 : 1; ren.shadowMap.autoUpdate = SHD.on || W.void; ren.render(scene, c); }, inner = (ren, d, c) => { L.uW.value = 0; ren.render(d.scene, c); };
// 疊在外面的畫面上時不能有底色，不然洞口外的天光會被整片蓋掉
// 門洞以外的縫隙用一個暗色的大球補起來：遮片先寫好深度，球畫不進門洞裡
const veil = new T.Mesh(new T.SphereGeometry(70, 16, 12), new T.MeshBasicMaterial({ side: T.BackSide, fog: false })); veil.renderOrder = -99; veil.frustumCulled = false;
const bare = (ren, d, c) => { const b = d.scene.background; if (b) { d.scene.background = null; veil.material.color.copy(b); veil.position.copy(c.position); d.scene.add(veil); veil.updateMatrixWorld(); } inner(ren, d, c); if (b) { d.scene.remove(veil); d.scene.background = b; } };
// 鏡廊的鏡子：先把鏡中的樣子畫到貼圖上。省電時畫小一點、隔幾張才畫一次
let rn = 0; const RQ = { skip: false, n: 2, w: 640, h: 400 }, refl = (ren, d, c) => { const lv = post.lv, k = lv > 3 ? 1.5 : lv > 2 ? 1.2 : lv > 1 ? 0.9 : 0.6, h = Math.round(400 * k); RQ.skip = lv < 2 && rn++ % 2 > 0; RQ.n = lv > 1 ? 2 : 1; RQ.h = h; RQ.w = Math.round(h * Math.min(2.2, Math.max(0.6, c.aspect)) / 8) * 8; const w = L.uW.value, t = ren.getRenderTarget(); L.uW.value = 0; ren.autoClear = true; d.reflect(ren, c, RQ); ren.setRenderTarget(t); L.uW.value = w; };
D.draw = (ren, c) => {
  const sm = ren.shadowMap; const p = c.position;
  if (!D.k) {
    if (!W.void && W.pal) D.pre?.(ren, c, post.lv, (r, q) => { L.uW.value = 1; r.render(scene, q); });
    const [m, bd] = W.void ? [] : near(p.x, p.y, p.z); if (!m) { world(ren, c); return; } const d = cache[m.d].d; f.set(0, 0, -1).applyQuaternion(c.quaternion); if (D.was && (side(p, D.was) < 0 || Math.hypot(p.x - D.was.x, p.z - D.was.z) > 14)) D.was = null; const back = D.was === m; const see = back || m.shut?.() ? back : bd < 60 && (bd < 8 || f.x * (m.x - p.x) + f.y * (m.y - p.y) + f.z * (m.z - p.z) > 0) && (p.x - m.x) * m.ix + (p.z - m.z) * m.iz < 6;
    if (!see) { world(ren, c); return; }
    const o = d.P, k = [o.x, o.y, o.z, o.yaw], t = tf(m), [a, b, e] = t.toL(m.x + m.ix * 3, m.y, m.z + m.iz * 3); o.x = a; o.y = b; o.z = e; const cd = d.cd; daylight(m.d, a, b, e); d.view(0); d.cd = cd; [o.x, o.y, o.z, o.yaw] = k; for (const q of d.chunks) q.m.visible = Math.abs((q.y0 + q.y1) / 2 - b) < 18 && Math.hypot(q.x - a, q.z - e) < 60; d.fill.intensity = 0; for (const e of d.foes) e.g.visible = false;
    sm.autoUpdate = false; sm.needsUpdate = false; for (const o of unseen(d, m, a, b, e)) if (o.visible) { o.visible = false; hid.push(o); } ren.setClearColor(0x060503); lit([a, b, e, m.far]); feet(); const on = () => { for (const o of hid) o.visible = true; hid.length = 0; lit([0, 0, 0, 1e9]); };
    if (back) { const c1 = c.clone(); clipAt(c1, m, 0.8); world(ren, c1); sm.autoUpdate = false; hang(d.scene, m, true); over(ren, () => both(m, true, () => bare(ren, d, other(c, false, t)))); on(); return; }
    if (d.reflect) refl(ren, d, other(c, false, t)); both(m, true, () => inner(ren, d, CLIP[m.d] ? clipIn(c, m, t) : other(c, false, t))); on(); if (m.T) { hang(scene, m, false); over(ren, () => world(ren, c)); return; } ren.autoClear = false; world(ren, c); ren.autoClear = true; return;
  }
  if (D.d.reflect) refl(ren, D.d, c);
  const d = D.d, nu = sm.needsUpdate, full = D.seesWorld() && facing(c); if (full && pit().door) return doorway(ren, c, near()[0]); d.fill.intensity = 5; ren.setClearColor(0x060503); sm.autoUpdate = false; sm.needsUpdate = false;
  if (full) { world(ren, other(c, true)); sm.autoUpdate = false; ren.autoClear = false; }
  sm.needsUpdate = nu; feet(P, d.foes); inner(ren, d, c); ren.autoClear = true;
};
// 開場時先把主角的材質在兩邊都編譯好，走進洞口才不會頓一下
// 主角身上帶著幾盞燈；主角不在的那一邊放同樣數量的暗燈，燈數不變，著色器就不用重編
const dums = new Map(), dummy = s => { let g = dums.get(s); if (!g) { g = new T.Group(); let n = 0; for (const o of D.objs) o.traverse(q => { if (q.isPointLight) n++; }); for (let i = 0; i < n; i++) g.add(new T.PointLight(0, 0, 0.1)); s.add(g); dums.set(s, g); } return g; };
D.warm = (ren, n, pre) => { let job; const d = cache[n].d, cull = [], sm = ren.shadowMap, m0 = PIT[n].MOUTH[0]; if (m0) { daylight(n, ...tf(m0).toL(m0.x, m0.y, m0.z)); d.view(0); } L.uW.value = 0; post.bind(ren); const go = s => { if (pre) { if (pre === true) job = ren.compileAsync(s, G.cam); else some(ren, s, pre); return; } ren.compile(s, G.cam); s.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; cull.push(o); } }); sm.autoUpdate = false; sm.needsUpdate = true; ren.render(s, G.cam); for (const o of cull) o.frustumCulled = true; cull.length = 0; };
  for (const c of d.chunks) c.m.visible = true; const mine = D.d === d && D.k === n; dummy(d.scene).visible = false; for (const o of D.objs) d.scene.add(o); go(d.scene); if (!mine) { for (const o of D.objs) (D.k ? D.d.scene : scene).add(o); dummy(d.scene).visible = true; } dummy(scene).visible = !!D.k; ren.setRenderTarget(null); return job; };
const pv = new V(), f = new V();
// 鏡頭跟著主角穿過門洞：往下看時會撞上門楣，先把鏡頭放低一點，從門楣底下過去，過了再慢慢抬回來
cam.fl = 0; const flat = cam.flat = dt => {
  const [m, b] = near(), p = cam.pit - cam.rx; let want = 0;
  if (m?.T && m.hh && b < 9 && p > 0 && !P.aiming && !P.mount && !P.sit && (D.k || D.was === m || m.por)) {
    const t = m.T, a = cam.yaw, o = cam.off ?? 0.62, X = P.x - Math.cos(a) * o, Z = P.z + Math.sin(a) * o, q = D.k ? t.toW(X, P.y + 1.95, Z) : [X, P.y + 1.95, Z], e = D.k ? t.toW(X - Math.sin(a), P.y + 1.95, Z - Math.cos(a)) : [X - Math.sin(a), 0, Z - Math.cos(a)], ux = e[0] - q[0], uz = e[2] - q[2], s = (q[0] - m.x) * m.ix + (q[2] - m.z) * m.iz, k = ux * m.ix + uz * m.iz, l = (q[0] - m.x) * m.iz - (q[2] - m.z) * m.ix, lk = ux * m.iz - uz * m.ix;
    if (Math.abs(k) > 0.3) for (const f of m.por ? [-m.por, -0.75, 0] : [-0.75, 0]) { if (!D.k && D.was !== m && (f > s || k > 0)) continue; const h = (f - s) / k; if (h < 0.2 || h > cam.d + 0.3 || Math.abs(l + lk * h) > m.hw + 0.4) continue; want = Math.max(want, p - Math.atan(Math.max(0.05, m.y + m.hh - 0.45 - q[1]) / h)); }
  }
  cam.fl += (want - cam.fl) * Math.min(1, dt * (want > cam.fl ? 20 : 4.5)); if (cam.fl < 0.0005) cam.fl = 0;
};
// 剛走出洞口時鏡頭還在洞裡：大世界的鏡頭把那裡當成山壁，會突然拉近，這裡告訴它哪些地方是空的
cam.free = (x, y, z) => { const m = D.was; if (D.k || !m?.T || !cache[m.d]) return false; const s = (x - m.x) * m.ix + (z - m.z) * m.iz, l = Math.abs((x - m.x) * m.iz - (z - m.z) * m.ix); if (s < -0.9 || l > 6 || s > 9) return false; if (s < 0.1) return l < m.hw - 0.1 && y > m.y + 0.2 && y < m.y + m.hh - 0.2; return cache[m.d].d.inside(...m.T.toL(x, y, z), 0.25); };
// 站在洞口附近時，鏡頭可以伸到洞外：關卡自己的鏡頭只認得裡面，一進門就會被門框擠近，看起來像往前跳了一下
const reach = (c, dt) => {
  const [m, b] = near(), cv = D.d.cd; if (!m?.T || b > 9 || P.hp <= 0) { D.cc = undefined; return; }
  const t = m.T, p = cam.pit - cam.rx - cam.fl, x = Math.sin(cam.yaw) * Math.cos(p), y = -Math.sin(p), z = Math.cos(cam.yaw) * Math.cos(p), X = c.position.x + x * cv, Y = c.position.y + y * cv, Z = c.position.z + z * cv, sd = q => (q[0] - m.x) * m.ix + (q[2] - m.z) * m.iz; let out = 0, s = 0.3;
  for (; s <= cam.d; s += 0.2) { const a = X - x * s, h = Y - y * s, e = Z - z * s, q = t.toW(a, h, e); if (sd(q) > 0) { if (!D.d.inside(a, h, e, 0.28)) break; continue; } if (!out) { if (Math.abs((q[0] - m.x) * m.iz - (q[2] - m.z) * m.ix) > (m.hw || 2.15) - 0.15 || q[1] > m.y + (m.hh || 4) - 0.25) break; out = 1; } if (q[1] < floorY(q[0], q[2]) + 0.32) break; }
  const want = out ? Math.max(cv, s > cam.d ? cam.d : s - 0.3) : cv; if (!out && (D.cc === undefined || D.cc <= cv + 0.02)) { D.cc = undefined; return; } D.cc ??= cv; D.cc += (want - D.cc) * Math.min(1, dt * (want < D.cc ? 9 : 5)); c.position.set(X - x * D.cc, Y - y * D.cc, Z - z * D.cc);
};
D.cam = (dt, c) => {
  wayStep(D, P, G, () => !G.boss?.on && P.hp > 0);
  cam.rx = damp(cam.rx, 0, 8, dt); const z = P.aiming && Hero.WP[P.wi].zoom; cam.d = damp(cam.d, P.aiming ? (z ? 1.7 : 2.9) : P.sit ? 4.4 : 5.2, 9, dt); cam.off = damp(cam.off ?? 0.6, P.aiming ? 0.85 : P.sit ? 0.62 + (Hero.sitOff() - 0.62) * P.sit.k : 0.62, 9, dt); cam.fov = damp(cam.fov, z ? 26 : P.aiming ? 48 : P.running ? 66 : 60, 9, dt); flat(dt); const p = cam.pit - cam.rx - cam.fl; Object.assign(D.H, { camD: cam.d, off: cam.off }); D.d.yaw = cam.yaw; D.d.pit = p; daylight(D.k, P.x, P.y, P.z); D.d.view(dt); wayLight(D, P); c.position.copy(D.d.cam.position); reach(c, dt); D.d.fill.position.set(c.position.x, c.position.y + 0.5, c.position.z); f.set(Math.sin(cam.yaw) * Math.cos(p), -Math.sin(p), Math.cos(cam.yaw) * Math.cos(p));
  G.shake = Math.min(G.shake, 2); const sh = D.api.shake() ? G.shake * G.shake * 0.3 : 0; G.shake = Math.max(0, G.shake - dt * 2.2); c.position.x += R(-sh, sh); c.position.y += R(-sh, sh); Hero.joltCam(c, dt); c.up.set(R(-sh, sh) * 0.15, 1, R(-sh, sh) * 0.15); c.lookAt(pv.copy(c.position).add(f)); if (Math.abs(c.fov - cam.fov) > 0.05) { c.fov = cam.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
};
let sv = 0;
D.world = dt => { W.t += dt; D.H.brood.step(dt); D.x?.step?.(dt); stepSeams(D.d.chests, dt); if (worn('fang')) D.d.P.psn = 0; if ((sv += dt) > 3) { sv = 0; save(); }
  D.d.burn?.(); D.d.FIRE.forEach((q, i) => { if (S.fires[D.k + ':' + i] || D.k === 'night' && i === 9 && !S.wild.lking || Math.random() > dt * 4 || Math.hypot(q[0] - P.x, q[1] - P.z) > 40 || Math.abs(q[2] - P.y) > 12) return; F.glow.add({ x: q[0] + R(-0.4, 0.4), y: q[2] + R(0.3, 1.2), z: q[1] + R(-0.4, 0.4), vy: 0.7, s: 0.07, l: 1.2, c: [1, 0.8, 0.4] }); });
  const d = D.d, i = Math.floor(R(d.FIRE.length)), q = d.FIRE[i]; if (S.fires[D.k + ':' + i] && Math.hypot(q[0] - P.x, q[1] - P.z) < 26 && Math.abs(q[2] - P.y) < 9) for (let n = 0; n < 2; n++) F.glow.add({ x: q[0] + R(-0.3, 0.3), y: q[2] + 0.4, z: q[1] + R(-0.3, 0.3), vy: R(1, 2.1), s: R(0.1, 0.25), gs: -0.2, l: R(0.45, 0.9), c: [1, 0.72, 0.25], c2: [0.9, 0.2, 0.03], k: 1, a: 0.6 });
  const o = G.mode === 'play' && P.hp > 0 ? d.options() : null; return o ? { t: o[1], act: o[2] } : null; };
