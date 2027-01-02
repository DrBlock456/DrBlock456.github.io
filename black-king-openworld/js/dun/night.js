// 永夜之都：地底的星空城。獨立的場景，從星見台的升降機、腐木棋寨的直井、棋墓的暗道進來
import * as T from '../three.js?v=cea3a534';
import { sin, cos, abs, min, max, hypot, PI, floor, exp, clamp, lerp, sm, near, under as und0, solid } from './night_kit.js?v=cea3a534';
import { wayClear, wayFloor, wayMesh } from './way.js?v=cea3a534'; import * as TR from './night_tri.js?v=cea3a534';
const wc = (x, y, z) => wayClear('night', x, y, z), blocked = (x, y, z, r = .42, H, st) => wc(x, y + .1, z) < min(r, .4) && TR.depth(x, y, z, r, H, st) > 1e-4, pen = (x, y, z, r) => wc(x, y + .1, z) < min(r, .4) ? TR.depth(x, y, z, r) : 0, under = (x, y, z, r = .3) => wayFloor('night', x, y, z, 0) ?? max(und0(x, y, z, r), TR.under(x, y, z, r));
import { world, prep, step } from './night_world.js?v=cea3a534';
import { BOSS, STAR, ROOF, REG, CHEST, WELL, LIFT, WATER, LEDGE, LIFTD } from './night_city.js?v=cea3a534';
import { makeChest, OPEN } from '../chest.js?v=cea3a534'; import { S as SAVE } from '../state.js?v=cea3a534'; import { sfx } from '../audio.js?v=cea3a534'; import { LFT } from '../pit.js?v=cea3a534'; import * as F from '../fx.js?v=cea3a534'; import { DEF, make as makeNF } from '../nightfoe.js?v=cea3a534'; import { stones } from '../trove.js?v=cea3a534';
export { prep }; export const steps = ren => step(ren, FIRE);
const V = T.Vector3, { atan2 } = Math;
// 營火 [x, z, y]：星見台、市集廣場、星井樓頂、高樓群、鐘匠區、王陵、上城、大教堂
export const FIRE = [[4.5, 124, 14], [0, -20.5, 0], [16.4, 14.6, 96], [-13.5, 47.5, 57], [103, 36.5, 2.1], [-110, -17, 2], [-15.4, -133.6, 10], [-71.2, -124.2, 17], [37.2, -213.6, 60], [0, -280, 60.06]];
export const START = [0, 126, 14], DOWN = [WELL.x, WELL.y1, WELL.z + 25, PI], LIFTUP = [0, 14, 134], GATE = [0, 0, -96.5];
// 守夜卒 w（來回走）、守夜弓手 b（站著射），其他七種寫在 nightfoe.js：[種類, x, y, z, 面向, 巡邏終點 x, z]
const FOE = [['w', 17.4, 92, -5, 0, 26, -5], ['b', -17.6, 84.5, -5, PI / 2], ['garg', -16.5, 75.4, 35, PI], ['w', -30.4, 67, 29, PI / 2, -25, 29], ['w', 16, 33, 18.9, PI / 2, 24, 18.9], ['bell', 28, 42, 47, -PI / 2], ['spin', 52.5, 3.2, -108, 0], ['b', 15, 17.5, 15, 2.4], ['tear', 22, 0, 9, -PI / 2],
  ['tear', -148, 2, 10.5, PI / 2], ['b', -176, 2, 10.5, PI / 2], ['garg', 158, 11.45, -30, -PI / 2], ['hollow', 152, 6.7, -14, PI, 152, -46], ['tear', 108, 2.1, 30, -PI / 2],
  // 上城：第一層、第二層、第三層、第四層
  ['c', 0, 3.2, -110.4, 0], ['tear', 40, 3.2, -107, -PI / 2], ['hollow', -44, 3.2, -107, PI / 2, -70, -107], ['b', -86, 3.2, -110, PI / 2], ['garg', 48, 15.12, -136, 0], ['b', 56, 10, -134, -PI / 2], ['garg', -44.5, 23.8, -120.8, -PI / 2], ['w', -8, 17, -154, PI / 2, 8, -154], ['b', -26, 17, -153, PI / 2], ['exec', 38, 17, -153, -PI / 2, 20, -153], ['spin', -38.5, 17, -160.5, 0], ['b', 20, 25, -180, 0], ['spin', -34, 17, -168, 0], ['star', -30, 25, -178, PI / 2, 44, -178], ['b', -74, 25, -192.6, PI / 2],
  // 老街
  ['hollow', 0, 0, 38, 0, 0, 62],
  // 運河暗道和地下墓室
  ['spin', -75, -4.9, -121.6, 0], ['tear', -66, 3.6, -147.4, 0], ['hollow', -56.8, 3.6, -150, -PI / 2, -56.8, -166.4],
  // 內城：宴會廳、書庫、兵器庫、星廊、寢室、屋頂
  ['tear', 2.2, 35, -283, 0], ['c', 0, 35.35, -299, 0], ['w', -12.2, 35, -296, 0, -12.2, -268], ['spin', 30, 35, -289.4, PI / 2], ['tear', 24.6, 47, -289, PI], ['w', 41, 35, -289.4, -PI / 2, 24.6, -289.4], ['hollow', -31.4, 35, -286.6, PI], ['hollow', -44, 35, -290, PI / 2, -44, -302], ['w', 10, 47, -317, -PI / 2, -26, -317], ['tear', -41.6, 47, -293, PI / 2], ['garg', -30, 60, -284, 0], ['b', 23.4, 60.03, -234.4, -PI / 2], ['w', 23.6, 60.03, -246, PI, 23.6, -254],
  // 大房間、廣場和街道再補幾隊
  ['hollow', 12.2, 35, -274, PI, 12.2, -300], ['tear', -2, 35, -291, 0], ['w', -27, 35, -300, PI / 2], ['hollow', 41, 35, -303, 0], ['w', -34, 47, -303, 0], ['w', -23.4, 60.03, -248, PI, -23.4, -256],
  ['w', 12, 17, -158, 0], ['hollow', -14, 17, -146, PI / 2], ['w', 22, 3.2, -107, PI / 2, 60, -107], ['tear', -20, 3.2, -107, 0], ['w', 72, 10, -132, PI / 2], ['hollow', -10, 25, -181, -PI / 2], ['w', 8, 25, -178, 0],
  ['w', 0, 0, 20, 0], ['hollow', 0, 0, 52, PI], ['tear', 5, 0, 6, -PI / 2], ['w', -28, 0, 0, PI / 2], ['w', 92, 2.1, 30, PI / 2], ['w', 152, 6.7, -36, 0], ['tear', -160, 2, 10.5, PI / 2], ['w', -120, 2, 0, 0]];
const KD = { w: { nk: 'watch', ty: 'p', K: { hp: 2, sp: 3.1, see: 13, r: 2.7, wind: .62, dash: 5.5, dt: .24, push: 11, up: 4.2, dmg: 12, rest: 1.15 } }, c: { nk: 'cap', ty: 'p', K: { hp: 2, sp: 3.4, see: 12, r: 3.7, hr: 3.6, wind: .8, dash: 7, dt: .28, push: 15, up: 5, dmg: 19, rest: 1.3 } }, b: { nk: 'archer', ty: 'a', K: { hp: 2, sp: 0, see: 27, r: 27, wind: 1.3, push: 7, up: 3, dmg: 10, rest: 2.1 } } };
const WHY = { w: '被守夜卒的長戟砍倒了', b: '被守夜弓手射倒了' };
let ADD = null; const chestSolid = () => { if (ADD) return; ADD = 1; for (const [x, y, z] of CHEST) solid(x - .7, x + .7, y, y + 1, z - .7, z + .7); };

export default function (H) {
const ren = H.ren, w = world(ren, FIRE), { mesh, S, BX, mats, U } = w; chestSolid(); TR.load(w.W, mats); LFT.n = y => { LIFTD.s.t = y; LIFTD.s.b = y - .5; };
const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .12, 1500), FOG = w.FOG, DEEP = new T.Color(0x0a1020); scene.fog = new T.FogExp2(FOG, .0034); scene.add(w.scene); scene.add(wayMesh('night')); w.W.visible = true;
const P = { x: START[0], y: START[2], z: START[1], vy: 0, kx: 0, kz: 0, yaw: PI, hp: 100, g: true, cp: 0, top: 0, lad: null, inv: 0, psn: 0, fly: 0, on: null, gl: 0 }, I = { x: 0, y: 0, run: false };
const got = { maul: 0, needle: 0 }; let t = 0, yaw = PI, pit = .2, cd = 5, first = 0; const R = F.R, say = s => H.say(s), hurt = (d, why) => { if (P.hp > 0) P.hp = H.hurt(d, why); };
// ---- 碰撞與視線：170 公尺以上只有直井、走道和升降梯井是空的 ----
const inR = (x, y, z, r = .4) => { if (wc(x, y, z) >= r) return true; if (y < 169 || hypot(x, z - 134) < 4.75 - r) return true; if (y < WELL.y1 + 13 && hypot(x - WELL.x, z - WELL.z) < WELL.r - r - (y > 238 ? .5 : .1)) return true; for (const q of REG) { if (y < q[4] || y > q[5]) continue; const li = q[1] - q[0] > 6 && q[3] - q[2] > 6, ax = q[1] - q[0] > 6, a = li ? -r : ax ? .5 : -r, b = li ? -r : ax ? -r : .5; if (x > q[0] - a && x < q[1] + a && z > q[2] - b && z < q[3] + b) return true; } return false; };
const hitWall = (x, y, z, r = .4) => { if (!inR(x, y, z, min(r, .4))) return true; const d = pen(x, y, z, r); if (d < 1e-4) return false; if (hypot(x - P.x, z - P.z) >= 1.2 || abs(y - P.y) >= 1.5) return true; const o = pen(P.x, y, P.z, r); return !(o > 1e-4 && d <= o + 1e-5); };
// 走路：撞到東西就順著邊滑過去；滑不過去再一個方向一個方向試
const walk = (X, Z) => { let x = X, z = Z; for (let i = 0; i < 5; i++) { const d = pen(x, P.y, z, .4); if (d < 1e-3) { if (!inR(x, P.y, z)) break; P.x = x; P.z = z; return; } if (!TR.push.x && !TR.push.z) break; x += TR.push.x * (d + .002); z += TR.push.z * (d + .002); if (hypot(x - P.x, z - P.z) > .5) break; } if (!hitWall(X, P.y, P.z)) P.x = X; else P.kx = 0; if (!hitWall(P.x, P.y, Z)) P.z = Z; else P.kz = 0; };
const within = (x, y, z, m = 0) => near(x, z, max(m, .02), (s, q) => y < q && y > (s.f && s.th ? q - s.th : s.b));
const solidAt = (x, y, z) => wc(x, y, z) < .05 && (!inR(x, y, z, .05) || y < WATER || within(x, y, z) || TR.touch(x, y, z, .15));
const inside = (x, y, z, m = 0) => wc(x, y, z) > m || inR(x, y, z, m) && !within(x, y, z, m);
const ray = (o, d, m) => { for (let s = .25; s < m; s += .3) if (solidAt(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return m; };
const under2 = (x, y, z) => { const h = under(x, y + .62, z, .26); return [h < -900 ? -999 : h, null]; }, hAt = (f, x, z) => { const h = under(x, (f?.y ?? P.y) + .3, z, .26); return h < -900 ? null : h; };
const sees = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = hypot(dx, dy, dz) || 1; return ray(a, { x: dx / l, y: dy / l, z: dz / l }, l) >= l - .1; };
const blob = r => { const m = new T.Mesh(w.blobG, w.blobM); m.scale.setScalar(r); m.renderOrder = 1; return m; }, mine = blob(1); scene.add(mine);

// ---- 敵人 ----
const reset = e => { Object.assign(e, { x: e.x0, y: e.y0, z: e.z0, vy: 0, kx: 0, kz: 0, hp: e.K.hp, st: 'idle', k: .4, yaw: e.yaw0, air: 0, dead: 0, mem: 0, bob: 0, lk: 0, lean: 0, did: 0, leg: 0 }); };
const out = (x, y, z) => { for (let i = 0; i < 6; i++) { const q = TR.depth(x, y, z, .42); if (q < 1e-3 || !TR.push.x && !TR.push.z) break; x += TR.push.x * (q + .01); z += TR.push.z * (q + .01); } return [x, z]; }; // 出生點貼到牆就往外挪
const foes = FOE.map(([k, x, y, z, a, px, pz]) => { [x, z] = out(x, y, z); if (px !== undefined) [px, pz] = out(px, y, pz); const g = new T.Group(); g.rotation.order = 'YXZ'; scene.add(g); const h = under(x, y + .7, z, .26), Y = h > -900 ? h : y, e = { kk: k, ...(KD[k] || { nk: k, nf: 1, ty: DEF[k].ty, K: DEF[k].K, kw: DEF[k].kw, elite: DEF[k].elite }), f: { y: Y }, g, x0: x, y0: Y, z0: z, yaw0: a, p2: px === undefined ? null : [px, pz], W: [], nm: 0 }; e.b = e.e1 = e.e2 = g; e.sh = blob(.95); scene.add(e.sh); reset(e); return e; });
const knock = (dx, dz, p, up, dmg, why) => { if (P.inv > 0 || P.hp <= 0 || H.dodge()) return false; const d = hypot(dx, dz) || 1; P.kx = dx / d * p; P.kz = dz / d * p; P.vy = up; P.g = false; P.fly = .7; P.inv = 1; P.top = max(P.y, P.top); hurt(dmg, why); return true; };
// 箭：飛過去拖一道藍光，釘在牆上一會兒
const shaftG = new T.CylinderGeometry(.016, .016, 1, 6).rotateX(PI / 2), tipG = new T.ConeGeometry(.045, .16, 6).rotateX(PI / 2), wood = S(0x2a2c36, .7), glowM = new T.MeshBasicMaterial({ color: new T.Color(1.2, 1.9, 3.2) }), arrows = [];
const shoot = (o, d, v, dmg, why) => { const g = new T.Group(); mesh(shaftG, wood, g); mesh(tipG, glowM, g, 0, 0, .55); g.position.copy(o); d.normalize(); g.lookAt(o.x + d.x, o.y + d.y, o.z + d.z); scene.add(g); arrows.push({ g, d: d.clone().multiplyScalar(v), t: 3, dmg, why, s: 0 }); };
const arrowStep = dt => { for (let i = arrows.length; i--;) { const a = arrows[i], p = a.g.position; a.t -= dt; if (!a.s) { const ox = p.x, oy = p.y, oz = p.z; a.d.y -= 1.5 * dt; p.addScaledVector(a.d, dt); a.g.lookAt(p.x + a.d.x, p.y + a.d.y, p.z + a.d.z); F.trail({ x: ox, y: oy, z: oz }, p, .05, [.35, .6, 1.2], .22); if (hypot(p.x - P.x, p.z - P.z) < .5 && p.y > P.y - .1 && p.y < P.y + 1.95 && knock(a.d.x, a.d.z, 7, 3, a.dmg, a.why)) { sfx('bash', p.x, p.z); a.t = 0; } else if (solidAt(p.x, p.y, p.z)) { a.s = 1; a.t = min(a.t, 2.5); F.spark(p.x, p.y, p.z, 6, [.6, .8, 1.2], 4); } } if (a.t <= 0) { scene.remove(a.g); arrows.splice(i, 1); } } };
const go = (e, dx, dz, edge = true) => { for (const [a, b] of [[dx, 0], [0, dz]]) { if (!a && !b) continue; const x = e.x + a, z = e.z + b; const d = pen(x, e.y, z, .4); if (d > 1e-4 && d > pen(e.x, e.y, e.z, .4) || !inR(x, e.y, z)) continue; const h = under(x, e.y + .62, z, .26); if (edge && h < e.y - .8) continue; e.x = x; e.z = z; if (edge) e.y = h; } };
// 新的七種敵人：行為寫在 nightfoe.js
const nf = makeNF({ P, pen, under, inR, knock, sees, shoot, solidAt, foes, WATER, say, killed: k => got['x_' + k] && !SAVE.test, won: e => { got['x_' + e.nk] = 1; stones(3, e.x, e.y + 1, e.z); say(DEF[e.nk].n + '　倒下'); }, fell: (e, wet) => { if (e.elite) { Object.assign(e, { x: e.x0, y: e.y0, z: e.z0, vy: 0, air: 0, jp: 0, kx: 0, kz: 0 }); return; } e.dead = .01; e.hp = 0; if (wet) sfx('splash'); else { F.shatter(e.x, e.y, e.z, 1.6, 16, [[.42, .46, .58], [.2, .24, .38]], 1); sfx('shatter', e.x, e.z); } say('把敵人打下去了'); } });
const angle = (a, b) => atan2(sin(b - a), cos(b - a));
function foeStep(dt) {
  if (H.calm()) return; nf.tick(dt); const calm = P.gl || FIRE.some(q => abs(q[2] - P.y) < 1.5 && hypot(q[0] - P.x, q[1] - P.z) < 4.5); let busy = 0; for (const e of foes) if (!e.dead && (e.st === 'wind' || e.st === 'dash')) busy++;
  for (const e of foes) {
    const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz), dy = P.y - e.y, nr = d < 50 && abs(dy) < 24, K = e.K, bow = e.kk === 'b'; e.sh.visible = false; if (e.dead) { e.dead += dt; e.g.visible = false; continue; } e.g.visible = d < 110 && abs(dy) < 70 && w.W.visible; if (!nr && !e.air) { if (e.st !== 'idle') { e.st = 'idle'; e.mem = 0; } if (!e.g.visible) continue; }
    if ((e.lk -= dt) < 0) { e.lk = .25 + Math.random() * .1; e.los = nr && d < K.see + 8 && sees({ x: e.x + (e.cl ? e.cl.nx * .7 : 0), y: e.y + (e.cl ? 0 : 1.5), z: e.z + (e.cl ? e.cl.nz * .7 : 0) }, { x: P.x, y: P.y + 1.2, z: P.z }); }
    const see = nr && e.los && P.hp > 0 && !calm && d < (e.mem > 0 ? K.see + 6 : K.see) && (bow || abs(dy) < 4); e.mem = calm || P.hp <= 0 ? 0 : see ? 2.6 : max(0, e.mem - dt); e.k -= dt; if (e.nf) { if (!nr) e.mv = null; nf.run(e, dt, { d, dy, see, calm }); if (!e.air && !e.cl && !e.dead && d < 45) { e.sh.visible = e.g.visible && !e.off; e.sh.position.set(e.x, e.y + .04, e.z); } continue; } let mv = 0, lean = 0; const want = atan2(dx, dz), face = q => { e.yaw += angle(e.yaw, want) * min(1, dt * q); };
    if (e.air || hypot(e.kx, e.kz) > .4) { const s = exp(-5 * dt); go(e, e.kx * dt, e.kz * dt, false); e.kx *= s; e.kz *= s; const h = under(e.x, e.y + (e.air ? .3 : .62), e.z, .26); if (!e.air && h < e.y - .8) { e.air = 1; e.vy = 0; } else if (!e.air) e.y = h; if (e.air) { e.vy -= 20 * dt; const n = e.y + e.vy * dt; if (e.vy <= 0 && n <= h) { const drop = e.y0 - h; e.y = h; e.vy = 0; e.air = 0; if (drop > 6) { e.dead = .01; e.hp = 0; F.shatter(e.x, e.y, e.z, 1.6, 16, [[.42, .46, .58], [.2, .24, .38]], 1); sfx('shatter', e.x, e.z); say('把敵人打下去了'); } } else e.y = n; if (e.y < WATER - .3) { e.dead = .01; e.hp = 0; sfx('splash'); say('把敵人打下去了'); } } }
    else if (e.st === 'wind') { face(e.k > .16 ? (bow ? 3.5 : 7) : 0); lean = bow ? 0 : -.16; if (bow && !see && e.k > .2) { e.st = 'rest'; e.k = .6; } else if (e.k < 0) { e.did = 0; if (bow) { const o = e.tip ? e.tip.getWorldPosition(new V()) : new V(e.x, e.y + 1.5, e.z), q = hypot(P.x - o.x, P.z - o.z) / 24; shoot(o, new V(P.x - o.x, P.y + 1.05 - o.y + .75 * q * q, P.z - o.z), 24, K.dmg, WHY.b); sfx('bolt', e.x, e.z); e.st = 'rest'; e.k = K.rest; } else { e.st = 'dash'; e.k = K.dt; sfx('slash', e.x, e.z); } } }
    else if (e.st === 'dash') { mv = K.dash; lean = .26; if (!e.did && d < (K.hr || 2.7) && abs(angle(e.yaw, want)) < .85 && abs(dy) < 1.6 && e.k < K.dt - .05) { if (knock(sin(e.yaw) + dx / (d || 1) * .4, cos(e.yaw) + dz / (d || 1) * .4, K.push, K.up, K.dmg, WHY.w)) sfx('bash', e.x, e.z); e.did = 1; } if (d < 1) mv = 0; if (e.k < 0) { e.st = 'rest'; e.k = K.rest; } }
    else if (e.st === 'rest') { if (bow) face(2); if (e.k < 0) e.st = 'idle'; }
    else if (e.mem > 0) { face(6); if (see && d < (bow ? K.r : K.r * .92) && (bow || abs(dy) < 1.6)) { if (busy < 2 && e.k < 0) { e.st = 'wind'; e.k = K.wind; busy++; if (bow) sfx('latch', e.x, e.z); } } else if (!bow && d > 1.4) mv = K.sp; }
    else { const q = e.p2 && e.leg ? e.p2 : [e.x0, e.z0], bx = q[0] - e.x, bz = q[1] - e.z, b = hypot(bx, bz); if (b > .5) { e.yaw += angle(e.yaw, atan2(bx, bz)) * min(1, dt * 5); mv = 1.3; e.stk = (e.stk || 0) + dt; if (e.stk > 9) { e.leg ^= 1; e.stk = 0; } } else if (e.p2) { if ((e.ps = (e.ps ?? 1.5) - dt) < 0) { e.leg ^= 1; e.ps = 1.5; e.stk = 0; } } else e.yaw += angle(e.yaw, e.yaw0) * min(1, dt * 3); }
    if (mv && !e.air) { let sx = 0, sz = 0; for (const o of foes) if (o !== e && !o.dead) { const q = hypot(e.x - o.x, e.z - o.z); if (q < 1 && q > .01 && abs(o.y - e.y) < 2) { sx += (e.x - o.x) / q * dt * 2; sz += (e.z - o.z) / q * dt * 2; } } go(e, sin(e.yaw) * mv * dt + sx, cos(e.yaw) * mv * dt + sz); e.bob += abs(mv) * dt * 3; }
    e.lean += (lean - e.lean) * min(1, dt * 12); e.g.position.set(e.x, e.y + abs(sin(e.bob)) * .06, e.z); e.g.rotation.set(e.lean, e.yaw, sin(e.bob) * .04); if (!e.air && d < 45) { e.sh.visible = e.g.visible; e.sh.position.set(e.x, e.y + .04, e.z); }
    if (e.arm) { const u = e.st === 'wind' ? 1 - max(0, e.k) / K.wind : 0; if (bow) e.draw = e.st === 'wind' ? sm(.1, .85, u) : 0; else { const q = e.st === 'wind' ? -1.2 * sm(0, .75, u) : e.st === 'dash' ? lerp(-1.2, 1.4, sm(K.dt, K.dt * .4, e.k)) : e.st === 'rest' ? 1.4 * sm(K.rest * .3, K.rest * .85, e.k) : .12; e.arm.rotation.x += (q - e.arm.rotation.x) * min(1, dt * (e.st === 'dash' ? 40 : 12)); } if (e.str) e.str(e.draw || 0); }
  }
}
// ---- 寶箱：裝的東西由外面決定 ----
const chests = CHEST.map(([x, y, z, a]) => { const c = { x, y, z, a, ...makeChest(), open: 0 }; c.g.position.set(x, y, z); c.g.rotation.y = a; scene.add(c.g); return c; });
const options = () => {
  const L = [], q = (x, y, z, r, s, f) => { const d = hypot(P.x - x, P.z - z); if (d < r && abs(P.y - y) < 1.6) L.push([d, s, f]); }; if (P.hp <= 0 || P.gl) return null;
  chests.forEach((c, i) => { if (!c.open && !c.busy) q(c.x, c.y, c.z, 2, '打開寶箱', () => H.chest(i, c)); }); FIRE.forEach((f, i) => (i !== 9 || SAVE.wild.lking) && q(f[0], f[2], f[1], 2.3, H.fireT(i), () => { P.cp = i; H.fire(i); }));
  H.opts(q, P); return L.sort((a, b) => a[0] - b[0])[0] || null;
};
// ---- 每一步 ----
const safe = { x: P.x, y: P.y, z: P.z, t: 0 }, god = () => SAVE.test && SAVE.inv, back = () => Object.assign(P, { x: safe.x, y: safe.y, z: safe.z, vy: 0, kx: 0, kz: 0, g: true, top: safe.y, fly: 0, gl: 0 });
const sunk = () => { if (P.hp <= 0) return; if (god()) return back(); F.puff(P.x, P.y + 1, P.z, 14, { c: [.4, .5, .75], s: 1.2 }); sfx('splash'); hurt(1000, '河水把你吞沒了'); };
const feetAt = (x, y, z) => under(x, y, z, .26);
function step(dt) {
  t += dt; w.env(dt, cam, yaw); P.inv = max(0, P.inv - dt); P.fly = max(0, P.fly - dt);
  const n = max(1, Math.ceil(dt / .02)), h_ = dt / n; for (let i = 0; i < n; i++) {
    const s = 5 * H.sp * I.y * (P.gl ? .35 : 1); if (I.y) P.yaw = yaw; const e = exp(-4 * h_); P.kx *= e; P.kz *= e; let vx = (P.fly > .35 ? 0 : sin(yaw) * s) + P.kx, vz = (P.fly > .35 ? 0 : cos(yaw) * s) + P.kz; const wd = hypot(P.x - WELL.x, P.z - WELL.z);
    // 跳進井底的星光：慢慢把人往下送，落在星井樓的屋頂
    if (P.y < STAR && P.y > ROOF + .4 && wd < 9 && (P.gl || P.y > 140 && !P.g)) { if (!P.gl) { if (P.top - P.y > 17 && !god()) { hurt(1000, '摔得太重了，要沿著石樑一層一層跳'); P.top = P.y; return; } P.gl = 1; P.top = P.y; say('星光接住了你'); sfx('charge'); } vx += (WELL.x - P.x) * .7; vz += (WELL.z - P.z) * .7; P.vy = lerp(P.vy, -lerp(3.2, 19, sm(ROOF + 2, ROOF + 44, P.y)), min(1, h_ * 1.6)); P.top = P.y; P.fly = 0; }
    else if (P.gl && !P.g) { P.vy = max(P.vy, -6); P.top = P.y; }
    const X = P.x + vx * h_, Z = P.z + vz * h_; walk(X, Z);
    // 貼著牆落下或站在牆邊：慢慢推離牆面，但不會把人推下平台
    { const y = P.y, d = pen(P.x, y, P.z, .4); if (d > .02 && (TR.push.x || TR.push.z)) { const q = min(d, (P.g ? 1.5 : 5) * h_), x = P.x + TR.push.x * q, z = P.z + TR.push.z * q; if (inR(x, y, z) && pen(x, y, z, .4) < d && (!P.g || feetAt(x, y + .62, z) > y - .3)) { P.x = x; P.z = z; } } }
    if (P.g) { const g = feetAt(P.x, P.y + .62, P.z); if (g >= P.y - .5) { P.y = g; P.vy = 0; P.top = g; if (TR.steep.x || TR.steep.z) walk(P.x + TR.steep.x * 3.5 * h_, P.z + TR.steep.z * 3.5 * h_); } else { P.g = false; P.vy = 0; P.top = P.y; } }
    if (!P.g) { if (!P.gl) P.vy = max(-46, P.vy - 20 * h_); const y = P.y + P.vy * h_; if (P.vy > 0 && (blocked(P.x, y + .3, P.z, .2, 1.8, .3) || !inR(P.x, y + 1.9, P.z) && y > 169)) P.vy = 0; else P.y = y; P.top = max(P.top, P.y); const h = feetAt(P.x, P.y + max(.3, -P.vy * h_ + .1), P.z);
      if (P.vy <= 0 && P.y <= h) { const d = P.top - h; P.y = h; P.vy = 0; P.g = true; P.top = h; if (P.gl) { P.gl = 0; if (!first) { first = 1; H.arrive?.(); } } else if (d > 12.5) { if (god()) return back(); hurt(1000, '摔得太重了'); } else if (d > 7.2) hurt(floor((d - 6) * 5), '摔得太重了'); } }
  }
  if (P.y > 168 && !inR(P.x, P.y, P.z, 0)) P.y = 168; if (P.y < WATER + .3) sunk(); else if (P.g && (safe.t -= dt) < 0) { safe.t = .5; if (feetAt(P.x + .5, P.y + .3, P.z) > P.y - .5 && feetAt(P.x - .5, P.y + .3, P.z) > P.y - .5 && feetAt(P.x, P.y + .3, P.z + .5) > P.y - .5 && feetAt(P.x, P.y + .3, P.z - .5) > P.y - .5) Object.assign(safe, { x: P.x, y: P.y, z: P.z }); }
  foeStep(dt); arrowStep(dt); for (const c of chests) if (!c.busy) c.li.rotation.x = c.open ? OPEN : 0;
}
// ---- 出生、鏡頭 ----
const spot = i => { const [x, z, y] = FIRE[i]; for (const r of [2, 2.4, 1.7]) for (let k = 0; k < 12; k++) { const a = k * PI / 6 + (i ? 0 : PI), X = x + sin(a) * r, Z = z + cos(a) * r, h = feetAt(X, y + .4, Z); if (abs(h - y) < .5 && !blocked(X, h, Z, .5)) return [X, h, Z]; } return [x, y, z + 1.9]; };
const put = i => { const [x, y, z] = spot(i); Object.assign(P, { x, y, z, vy: 0, kx: 0, kz: 0, g: true, hp: 100, inv: 1, psn: 0, fly: 0, gl: 0, cp: i, top: y }); Object.assign(safe, { x, y, z }); foes.forEach(reset); for (const a of arrows) scene.remove(a.g); arrows.length = 0; };
const inT = p => hypot(p.x, p.z - 134) < 5; const clr = p => wc(p.x, p.y, p.z) > .25 || (inT(P) && P.y > 23 ? hypot(p.x, p.z - 134) < 4.35 && p.y > P.y - .1 : (p.y <= 169 || inR(p.x, p.y, p.z, .35)) && p.y > WATER + .4 && !near(p.x, p.z, .18, (s, q) => p.y < q + .15 && p.y > (s.f && s.th ? q - s.th : s.b) - .15) && !TR.touch(p.x, p.y, p.z, .16));
// 整座城的影子只算一次：先把會動的東西藏起來
let baked = false; const bake = () => { baked = true; const hid = []; for (const o of scene.children) if (o !== w.scene && !o.isLight && o.visible) { o.visible = false; hid.push(o); } w.W.visible = true; w.SH.visible = false; const rt = new T.WebGLRenderTarget(4, 4), old = ren.getRenderTarget(), sm_ = ren.shadowMap, au = sm_.autoUpdate; w.sun.intensity = 1; w.sun.castShadow = true; w.sun.shadow.needsUpdate = true; sm_.autoUpdate = false; sm_.needsUpdate = true; cam.position.set(0, 400, 0); cam.lookAt(0, 500, 1); cam.updateMatrixWorld(); ren.setRenderTarget(rt); ren.render(scene, cam); ren.setRenderTarget(old); sm_.autoUpdate = au; rt.dispose(); w.sun.shadow.autoUpdate = false; w.sun.shadow.needsUpdate = false; for (const o of hid) o.visible = true; };
const v = new V(), v2 = new V(), sz = new T.Vector2();
function view(dt) {
  if (!baked) bake(); const tw = inT(P), hi = P.y > 150 && !tw, city = tw ? P.y < 174 : P.y < 230, deep = tw ? 0 : sm(172, 235, P.y); for (const g of w.ROOFS) g.visible = city && !w.fell; w.RUIN.visible = city && !!w.fell; w.king.position.y = 26 - 17 * (P.y > 58 && P.y < 72 && abs(P.x) < 14 && P.z > -311 ? sm(-259.5, -264, P.z) : 0); w.SH.visible = hi; w.W.visible = w.water.visible = w.king.visible = city; for (const c of w.FL) c.visible = city; for (const c of chests) c.g.visible = c.y > 170 ? hi : city && hypot(c.x - P.x, c.z - P.z) < 130; w.bigStar.visible = P.y < 150; w.fires.forEach((f, i) => { const ok = i !== 9 || !!SAVE.wild.lking, on = ok && !!SAVE.fires['night:' + i]; f.g.visible = city && ok; f.f.visible = on; f.l[3] = on ? 1.5 : 0; });
  scene.fog.density = lerp(.0034, .016, P.y > 172 ? deep : 0); scene.fog.color.copy(FOG).lerp(DEEP, deep); w.sun.intensity = 2.1 * (1 - sm(160, 178, P.y)); U.h.value = ren.getDrawingBufferSize(sz).y;
  H.py += (P.y - H.py) * min(1, dt * 14); if (abs(H.py - P.y) > 4 || P.gl) H.py = P.y; const f = v.set(sin(yaw) * cos(pit), -sin(pit), cos(yaw) * cos(pit)), pv = v2.set(P.x, H.py + 1.9, P.z), rx = -cos(yaw), rz = sin(yaw); if (!clr(pv)) pv.y = P.y + 1.45; { let o = H.off; const y = pv.y; while (o > .05 && !clr({ x: P.x + rx * (o + .15), y, z: P.z + rz * (o + .15) })) o -= .1; H.o2 = (H.o2 ?? o) + (o - (H.o2 ?? o)) * min(1, dt * 14); pv.x += rx * max(0, H.o2); pv.z += rz * max(0, H.o2); }
  const D0 = P.gl ? max(7.5, H.camD) : H.camD; let d = D0; for (let s = .3; s <= D0; s += .2) if (!clr({ x: pv.x - f.x * s, y: pv.y - f.y * s, z: pv.z - f.z * s })) { d = max(.45, s - .3); break; } cd += (d - cd) * min(1, dt * (d < cd ? 25 : 4)); cam.position.copy(pv).addScaledVector(f, -cd); cam.lookAt(cam.position.x + f.x, cam.position.y + f.y, cam.position.z + f.z); cam.updateMatrixWorld(); w.lights(P, dt || 1);
  w.dome.position.copy(cam.position); w.stars.position.copy(cam.position); w.motes.material.uniforms.o.value.copy(cam.position); w.dome.visible = w.stars.visible = w.haze.visible = P.y <= 172;
  const g = feetAt(P.x, P.y + .4, P.z); mine.visible = P.y - g < 7; mine.position.set(P.x, g + .05, P.z); mine.scale.setScalar(clamp(1.05 - (P.y - g) / 7, .05, 1));
}
const on = (l, f) => l.reduce((a, q, i) => (f(q) && a.push(i), a), []);
return {
  rebake() { baked = false; }, H, scene, cam, P, I, foes, floors: [], chests, FIRE, TORCH: [], put, spot, step, view, options, jump() { }, under: under2, hAt, inside, hitWall, walls: [], sol: [], reset, ray, kick: knock, frags: [], pend: [], rolls: [], sw: [], gates: [], openGate() { }, shutGate() { }, chunks: [], LF: null, mount() { }, power: 0, jk: 1.09, far: 1500, START,
  get cd() { return cd; }, set cd(q) { cd = q; }, set yaw(q) { yaw = q; }, set pit(q) { pit = q; }, get t() { return t; },
  nf, w, BOSS, LEDGE, WELL, solidAt, sees, blocked, feetAt, zone: () => P.y < -1 && wc(P.x, P.y + .2, P.z) > -.4 ? '' : zone(P), get got() { return got; }, clearShots() { for (const a of arrows) scene.remove(a.g); arrows.length = 0; },
  load(st) { for (const i of st.c || []) if (chests[i]) chests[i].open = 1; Object.assign(got, st.g || {}); first = st.f || 0; }, save: () => ({ c: on(chests, c => c.open), g: { ...got }, f: first })
};
}

// 走到哪一區：城裡各處的名字
const inC = P => P.x > -76 && P.x < -52 && P.z < -130 && P.z > -182 || P.z < -153 && P.z > -179 && P.x > -87 && P.x < -41;
const inI = P => P.z > -260 && P.z < -98 && P.y < 15.8 && P.x > -86 && P.x < -51 && (P.z < -160.5 && P.x < -79.8 ? P.y > 3 : P.z < -141 ? P.y > 3 && P.y < 9.5 : P.z < -127 ? P.y < 3.7 && P.x > -80 && P.x < -77 : P.y < 2 && P.y > -5.6 && P.x < -72) ? P.z < -141 ? '地下墓室' : '運河暗道' : P.z < -258 && P.y > 34.5 && P.y < 59 && abs(P.x) < 57 ? P.z < -313.5 && P.y > 46 ? '星廊' : P.x > 16.5 ? '書庫' : P.x < -50 ? '內城' : P.x < -16.5 ? P.y < 46 ? '兵器庫' : '國王寢室' : '宴會廳' : abs(P.x) < 14 && P.z < -260.4 && P.z > -310 && P.y > 59 && P.y < 70 ? '王座廳' : P.z < -204 && P.y > 58.5 && P.y < 64 ? abs(P.x) < 21 && P.z > -260 ? '天橋' : P.x > 21.4 && P.z > -218.4 && P.x < 41 ? '內城升降台' : '內城屋頂' : P.z < -204 && P.y > 49 && P.y < 64 ? '內城城牆' : null;
export const zone = P => inI(P) ?? zone0(P), zone0 = P => P.y > 15 && P.y < 24 && inC(P) ? '大教堂' : P.z < -182 && P.z > -204.6 && (P.y > 33 ? P.x > -59.4 && P.x < -55.2 : P.x > -72.4 && P.x < -55.6 && P.z > -188 && !(P.y > 24.6 && P.y < 25.2 && P.x > -58)) ? '大教堂迴廊' : P.z < -204.6 && P.z > -260 && P.y > 32 && P.y < 60 ? (P.z > -217.4 ? P.x < -14 ? '城牆守衛廊' : '王城城門前' : '城門前庭') : P.z < -98 && P.x > -98 && P.x < 84 && P.y < 60 ? (P.z < -194 && P.y > 31 ? '王城城門前' : P.x < -34 && P.y > 15 && P.y < 24 ? '大教堂前庭' : '上城街區') : hypot(P.x, P.z - 134) < 8 ? (P.y < 24 ? '星見台' : '') : P.x < -92 && P.y < 100 ? P.y < 5.6 && P.x < -128 ? '王陵墓道' : P.z < -57 && P.x < -156 ? '靈廟' : '王陵' : P.x > 92 && P.y < 100 && !(P.y > 16.5 && P.z > 19 && P.z < 25) ? hypot(P.x - 173, P.z + 22) < 9 ? '鐘塔' : P.x > 134 && P.x < 156 && P.z > 41 && P.z < 69 ? '鑄鐘廠' : '鐘匠區' : P.y > 36 && P.y < 60 && P.x > 39.4 && P.z > 37 && P.z < 52 ? '舊鐘樓' : P.y > 26 && P.y < 169 && !P.gl ? '高樓群' : P.y > 170 ? P.z > WELL.z + 8 ? '無名的走道' : '直井' : P.gl ? '墜落的星光' : P.z > 86 ? '星見台' : P.z < -194 && P.y > 31 ? '王城城門前' : P.z < -98 && P.x < -34 && P.y > 15 && P.y < 24 ? '大教堂前庭' : P.z < -98 ? '上城街區' : P.z < -72 || P.z > 60 ? '星河運河' : abs(P.x) < 33 && P.z < -14 && P.z > -56 ? '市集廣場' : P.x > 13 && P.x < 33 && P.z > 0 && P.z < 18 ? '星井樓' : P.y > 16.5 && P.z > 19 && P.z < 25 ? '星河水道橋' : P.x < -40 ? P.z > 10 ? '王座庭' : '沉城' : P.x > 39 && P.z > 26 ? '塔樓街' : P.x > 39 && P.z < -5 && P.z > -54 ? '觀星館' : '老街';
