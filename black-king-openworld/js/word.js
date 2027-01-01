// 真言：在石環得到「真言起語」後，坐營火時把碎語塞進去，戰鬥中唸一次，塞著的碎語一起生效。坐營火才能再唸
import * as T from './three.js?v=e3ca9328';
import { G, S, store } from './state.js?v=e3ca9328'; import { scene, W, floorY } from './world.js?v=e3ca9328'; import * as H from './hero.js?v=e3ca9328'; import * as F from './vfx.js?v=e3ca9328'; import { sfx } from './audio.js?v=e3ca9328'; import { pic } from './icons.js?v=e3ca9328'; import * as Q from './stats.js?v=e3ca9328'; import { around, stun } from './arms.js?v=e3ca9328'; import { poke } from './poise.js?v=e3ca9328'; import { ringRise } from './trove.js?v=e3ca9328';
const { P } = H, { R } = F;
const had = (k, i) => s => !!s.dun?.[k]?.c?.includes(i);
// 碎語：has 是「什麼時候算拿到」，直接看存檔裡打倒過誰、開過哪個箱子，所以舊存檔不會漏。s 是持續幾秒
export const WORDS = {
  blood: { n: '碎語「血」', c: [1, 0.25, 0.16], d: '立刻恢復 50% 體力', t: '刻得最深的一個字。摸上去，指尖會跟著心跳。', has: s => !!s.man },
  breath: { n: '碎語「息」', s: 20, c: [0.55, 1, 0.5], d: '20 秒內，耐力恢復快一倍', t: '白后把它含在舌頭底下，所以從來沒有人看過她喘氣。', has: s => !!s.elites?.river },
  blade: { n: '碎語「刃」', s: 30, c: [1, 0.82, 0.45], d: '30 秒內，近戰傷害提高 20%', t: '石板的斷口比刀還利。斷角騎士的手套上，有一道一樣寬的裂口。', has: s => !!s.wild?.horn },
  powder: { n: '碎語「火藥」', s: 30, c: [1, 0.55, 0.2], d: '30 秒內，槍械傷害提高 20%', t: '聞起來像剛打完仗。古城的工匠不准任何人在爐子旁邊唸它。', has: had('gear', 7) },
  stone: { n: '碎語「石」', s: 30, c: [0.85, 0.74, 0.52], d: '30 秒內，受到的傷害減少 20%', t: '這個字本來就是石頭。唸它的人，只是提醒身體一聲。', has: s => !!s.wild?.hulk },
  feather: { n: '碎語「羽」', s: 60, c: [0.95, 0.93, 0.82], d: '60 秒內，身上的重量只算一半', t: '從井底撿上來的。它當初一定掉得很慢。', has: had('blight', 12) },
  source: { n: '碎語「源」', s: 12, c: [0.35, 0.7, 1], d: '12 秒內，戰技和禱言不消耗法力', t: '鏡子裡的那一塊，字是反的。唸起來卻一樣。', has: had('mirror', 7) },
  no: { n: '碎語「不」', s: 1e9, c: [0.78, 0.66, 1], d: '擋掉下一次攻擊的傷害', t: '歷代國王最常說的一個字。王城把它鎖了起來。', has: had('castle', 2) },
  crack: { n: '碎語「裂」', s: 30, c: [1, 0.7, 0.28], d: '30 秒內，削韌效果提高 40%', t: '整塊石板，就是從這個字開始碎的。', has: s => !!s.elites?.moor },
  end: { n: '碎語「終」', s: 5, c: [1, 0.35, 0.18], d: '5 秒後以自己為中心大爆炸，自己也會受傷', t: '最後一個字。刻它的人沒有刻完，剩下的半筆是別人補上的。', has: had('night', 11) }
};
for (const k in WORDS) { WORDS[k].id = k; WORDS[k].ic = pic('w-' + k); }
export const WK = Object.keys(WORDS), START = { n: '真言起語', ic: pic('w-start'), d: '把碎語塞進去，戰鬥中唸出來。每次坐營火後可以唸一次', t: '石環圍著它站了多久，它就在那裡等了多久。第一個聽見它說話的人是你。' }, CLOTH = { n: '真言布', ic: pic('w-cloth'), d: '真言可以多塞一個碎語', t: '寫滿字的舊布條。墨早就乾了，靠近耳朵卻還聽得見有人在唸。' };
// 真言布三塊：毒龍、棋墓深處的寶箱、星夜主教
export const CLOTHS = [s => s.stage >= 4, had('tomb', 11), s => !!s.wild?.lstar];
export const cloths = () => S.test ? 3 : CLOTHS.filter(f => f(S)).length, slots = () => S.man ? 1 + cloths() : 0, hasW = k => !!(S.test ? S.man : WORDS[k].has(S)), owned = () => WK.filter(hasW);
export const inSet = () => (S.mw ||= []).filter(hasW).slice(0, slots());
// 塞進去或拿出來；滿了回傳 false
export function put(k) { const L = inSet(), i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else { if (!hasW(k)) return false; if (L.length >= slots()) { if (slots() > 1) return false; L.length = 0; /* 只有一格：直接換 */ } L.push(k); } S.mw = L; return true; }
export const fresh = () => { S.mu = 0; clear(); }; export function clear() { for (const k in P.mt) P.mt[k] = 0; P.pur = 0; P.ct = 0; P.cf = null; }
// 唸
export function speak() {
  if (!S.man) return; const L = inSet(); if (!L.length) { sfx('no'); return G.toast('真言裡沒有碎語。坐在營火旁可以塞進去'); } if (S.mu) { sfx('no'); return G.toast('真言已經唸過了，坐營火後才能再唸'); }
  if (!H.chant({ T: 1.35, at: 0.95, k: 'w', c: WORDS[L[0]].c, f() { S.mu = 1; store(); const y = P.y + 1.4; F.num(P.x, P.y + 2.7, P.z, '真言', 'skill'); for (const k of L) act(k); sfx('win'); F.arc({ x: P.x, y: P.y + 0.5, z: P.z, full: 1, s0: 0.5, s1: 4.6, l: 0.6, c: WORDS[L[0]].c }); F.puff(P.x, P.y, P.z, 12, { s: 1, v: 4 }); L.forEach((k, i) => setTimeout(() => F.spark(P.x, y, P.z, 18, WORDS[k].c, 7), i * 70)); G.shake = Math.max(G.shake, 0.3); } }, speak)) return;
  sfx('charge');
}
function act(k) { if (k === 'blood') { P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.5); return; } P.mt[k] = WORDS[k].s; }
// 每一幀：倒數、身上的光；「終」到時間就炸
export function stepWord(dt) {
  const m = P.mt; if (P.pur > 0) P.pur -= dt; for (const k in m) { if (!(m[k] > 0)) continue; if (P.hp <= 0) { m[k] = 0; continue; } const b = m[k]; if (b < 1e8) m[k] = b - dt;
    if (k === 'end') { const u = 1 - m[k] / 5, c = WORDS.end.c; if (Math.ceil(b) !== Math.ceil(m[k]) && m[k] > 0) sfx('fuse'); for (let i = 0; i < 2; i++) if (Math.random() < dt * (20 + 50 * u)) { const a = R(6.28), r = R(0.6, 2.4); F.glow.add({ x: P.x + Math.cos(a) * r, y: P.y + R(0.1, 2.4), z: P.z + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.9, vz: -Math.sin(a) * r * 1.9, s: 0.07 + 0.08 * u, l: 0.45, c }); } if (m[k] <= 0) blow(); }
    else if (Math.random() < dt * 2.5) F.glow.add({ x: P.x + R(-0.45, 0.45), y: P.y + R(0.2, 1.9), z: P.z + R(-0.45, 0.45), vy: R(0.4, 0.9), s: 0.045, l: 0.7, c: WORDS[k].c, a: 0.7 }); }
}
function blow() {
  const x = P.x, y = P.y, z = P.z, A = 430 * Q.best() * Q.CUT; F.boom(x, y, z, 6.2, true); F.impact(x, y, z, 5, [1, 0.45, 0.16]); F.puff(x, y + 0.4, z, 26, { s: 2.2, v: 9, c: [0.30, 0.25, 0.23] }); sfx('boom', x, z); sfx('quake', x, z); G.shake = Math.max(G.shake, 1.3); G.slowmo(0.2, 0.16);
  around(x, z, 7, (e, l, v) => { const q = e.aim; e.hurt(A * (1 - 0.4 * l / (7 + e.r)), { x: q.x, y: q.y, z: q.z, dx: v.x, dz: v.z, crit: true, kb: 9 }); if (!e.dead) { stun(e, 1.5); poke(e, 14); } });
  if (!(S.test && S.inv)) { P.hp = Math.max(1, P.hp - P.mhp * 0.35); P.hurtT = 1; G.ui?.hurt(null, 0); sfx('hurt'); }
}
// 「不」：擋掉這一下。回傳 true 表示擋住了
G.ward = () => { if (!(P.mt.no > 0)) return false; P.mt.no = 0; P.inv = 0.5; const c = WORDS.no.c; F.flash(P.x, P.y + 1.3, P.z, 1.6, c, 0.16, 2); F.arc({ x: P.x, y: P.y + 1, z: P.z, full: 1, s0: 0.6, s1: 3, l: 0.35, c }); F.spark(P.x, P.y + 1.3, P.z, 26, c, 9); F.num(P.x, P.y + 2.6, P.z, '擋下', 'big'); sfx('crit'); return true; };
// ---- 拿到的時候 ----
export function wordGain(k, x, y, z, scn) { const q = WORDS[k]; sfx('win'); ringRise('w-' + k, x, y, z, scn); G.toast(`${q.n}　${S.man ? q.d : '要先得到真言起語才用得了'}`); }
export function clothGain(x, y, z, scn) { sfx('win'); ringRise('w-cloth', x, y, z, scn); G.toast(S.man ? `真言布　真言現在可以塞 ${slots()} 個碎語` : '真言布　要先得到真言起語才用得了'); }
// 寶箱裡是不是放著碎語或真言布
const BOX = { gear: { 7: 'powder' }, blight: { 12: 'feather' }, mirror: { 7: 'source' }, castle: { 2: 'no' }, night: { 11: 'end' }, tomb: { 11: 'cloth' } };
export const boxed = (area, i) => BOX[area]?.[i]; export const boxGain = (k, x, y, z, scn) => k === 'cloth' ? clothGain(x, y, z, scn) : wordGain(k, x, y, z, scn);
// ---- 掉落物：發光的符文、布條 ----
const tx = {}; export function shardMesh(k) { const t = tx[k] ??= (() => { const t = new T.TextureLoader().load(`w/ic/w-${k}.webp`); t.colorSpace = T.SRGBColorSpace; return t; })(), g = new T.Group(), m = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(0.62); g.add(m); return g; }
let gc = null; export function clothMesh() { if (!gc) { gc = new T.PlaneGeometry(0.16, 0.44, 4, 18); const p = gc.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getY(i) * 15 + p.getX(i) * 4)); gc.computeVertexNormals(); const c = document.createElement('canvas'); c.width = 64; c.height = 176; const x = c.getContext('2d'); x.fillStyle = '#c0a674'; x.fillRect(0, 0, 64, 176); x.strokeStyle = '#6a160c'; x.lineWidth = 2.6; x.lineCap = 'round'; let q = 9; const r = (a, b) => a + (b - a) * ((q = q * 16807 % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) { const y = 14 + i * 18; for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(r(10, 30), y + r(-5, 5)); x.quadraticCurveTo(32, y + r(-9, 9), r(36, 54), y + r(-5, 5)); x.stroke(); } x.beginPath(); x.moveTo(r(22, 42), y - 7); x.lineTo(r(22, 42), y + 7); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; gc.m = new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); } const g = new T.Group(); g.add(new T.Mesh(gc, gc.m)); return g; }
// ---- 石環：碰水晶。現有的石頭、地形都不動，只多一個互動點 ----
const C = [(861 - 1200) * 0.6 + 0.1, (1300 - 1400) * 0.6 - 9.2];   // 石臺正中央那顆水晶
export const circle = { r: 3.6, x: C[0], z: C[1], on: () => !S.man && !W.void, t: '觸碰水晶', hush: 1 };
export async function touch(talk) {
  if (S.man) return; G.mode = 'act'; P.vx = P.vz = P.mvx = P.mvz = 0; P.sl = -1; if (P.mount) H.mount(false); P.yaw = Math.atan2(C[0] - P.x, C[1] - P.z); const y = P.y, c = [0.5, 1, 0.92], wait = s => new Promise(ok => { let t = 0; G.shots.push({ up(dt) { t += dt; if (t < s) return true; ok(); return false; } }); });
  sfx('charge'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.35, x = C[0] + Math.cos(a) * 5.6, z = C[1] + Math.sin(a) * 5.6, h = y + 1.9; F.flash(x, h, z, 0.9, c, 0.5, 2); F.spark(x, h, z, 10, c, 3); F.trail({ x, y: h, z }, { x: C[0], y: y + 3, z: C[1] }, 0.05, [...c, 0.8], 0.6); sfx('ui'); await wait(0.19); }
  F.flash(C[0], y + 3, C[1], 2.6, c, 0.5, 2); F.spark(C[0], y + 3, C[1], 60, c, 8); G.shake = Math.max(G.shake, 0.4); sfx('win'); await wait(0.7);
  S.man = 1; S.mu = 0; S.mw = ['blood']; store(); ringRise('w-blood', C[0] + (P.x - C[0]) * 0.55, y + 1.5, C[1] + (P.z - C[1]) * 0.55, scene); await wait(1.9); G.mode = 'play'; if (P.hp <= 0) return;
  await talk('石環', ['……', '你沒有聽見聲音，卻聽懂了一個字。']); await talk('真言起語', [START.t, `得到「真言起語」和碎語「血」。${WORDS.blood.d}。`, `${G.touch ? '按武器欄左邊的真言鍵' : '按 G'} 唸出真言，每次坐營火後可以唸一次。在營火旁可以更換碎語。`]); const n = cloths(), m = owned().length; if (n || m > 1) G.toast(`身上的真言布和碎語都有了反應：可以塞 ${1 + n} 個，碎語共 ${m} 個`); store();
}
