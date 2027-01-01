// 削韌：連續打中 boss 會累積，滿了就破勢，跪倒兩秒
import { G } from './state.js?v=4dbbba9e';
import { floorY } from './world.js?v=4dbbba9e';
import * as F from './vfx.js?v=4dbbba9e'; import { sfx } from './audio.js?v=4dbbba9e';
// 個別頭目另外寫在自己檔案的 po（第一位黑王 85、星夜主教 65、雙生城堡每座 45、掌燈人 42），沒寫的照下表
// 上限、破勢幾秒、哪些招式中不會倒（先記著，招式一結束就倒）
const BOSS = {
  wd: { m: 34, t: 3, no: ['roar', 'intro'] },
  dr: { m: 70, t: 3, no: ['dive', 'roar', 'pounce', 'strafe'] },
  me: { m: 74, t: 3, no: ['slam', 'dash', 'roar', 'enter'] },
  sv: { m: 74, t: 3, no: ['crown', 'intro', 'quake', 'knight', 'flash'] },
  gd: { m: 48, t: 3, no: ['crown', 'intro', 'slam', 'blink', 'collapse'] },
  wb: { m: 30, t: 3, no: ['roar', 'intro', 'leap', 'charge', 'ram', 'daze'] },
  gb: { m: 52, t: 3, no: ['roar', 'intro', 'rise'] }
}, KING = { m: 36, t: 3, no: ['act', 'spawn'] }, ELITE = { m: 46, t: 3, no: ['act', 'spawn'] }, SKY = ['fall', 'hover', 'jump', 'crouch', 'wait'];
const cf = e => e.dragon ? BOSS[e.cls || 'dr'] : e.t?.king ? KING : e.t?.elite ? ELITE : null;
const REC = 6; // 破勢結束後，韌性要花幾秒恢復；恢復完之前打不掉
export const maxP = e => { const c = cf(e); return c ? Math.round((e.o?.po ?? c.m) * Math.min(1.6, 1 + 0.12 * (e.pzn || 0))) : 0; };
const off = e => e.dead || ['sleep', 'dying', 'intro', 'enter', 'crown', 'roar'].includes(e.st) || e.brk > 0 || e.pzR > 0;
// 每次命中加一點，一下最多 16；v 已經算過武器輕重。牠自己露出破綻時也算，只是打對折（棋神平常浮在空中，算全額）
export function poke(e, v) { if (!cf(e) || off(e) || !(v > 0)) return; v = Math.min(v, 16) * (e.st === 'stun' && e.cls !== 'gd' ? 0.5 : 1); if (v >= 1) v = Math.round(v); else { e.pzF = (e.pzF || 0) + v; v = Math.floor(e.pzF + 1e-9); e.pzF -= v; } /* 都是整數；連射槍一發不到 1 點，先存著，湊滿 1 點才算 */ e.pz = Math.min(maxP(e), (e.pz || 0) + v); e.pzT = e.cls === 'gd' ? 16 : 6; }
function fall(e, c) {
  const t = c.t; e.pz = 0; e.pzn = (e.pzn || 0) + 1; e.brk = t; e.brT = 0;
  if (e.e) { e.e.st = 'rest'; e.e.k = t; } // 關卡裡的精英
  else if (e.topple) e.topple(t); else { F.unwarn(e.W || []); e.W = []; if (e.cancel) { e.cancel(0); e.lean = 0; e.air = 0; } e.st = 'stun'; e.k = t; }
  const q = e.aim, y = e.dragon ? e.y : floorY(e.x, e.z), r = e.dragon ? 1 + e.r * 0.5 : 1.4; sfx('crit'); sfx('bash'); sfx('boom', e.x, e.z); G.shake = Math.max(G.shake, 0.9); G.slowmo(0.12, 0.32);
  F.flash(q.x, q.y, q.z, 1.5, [1, 0.8, 0.45], 0.12); F.spark(q.x, q.y, q.z, 46, [1, 0.82, 0.4], 13, { s: 1.6 }); F.arc({ x: e.x, y: (e.e ? e.y : y) + 0.5, z: e.z, full: 1, s0: 1, s1: 5.5 * r, l: 0.55, c: [1, 0.78, 0.35] }); F.puff(e.x, e.e ? e.y : y, e.z, 16, { s: 1.3 * r, v: 5 * r });
}
export function stepPoise(dt) {
  for (const e of G.en) {
    const c = cf(e); if (!c || e.dead) continue; if (e.hp >= e.mhp && !e.brk) { e.pz = e.pzn = e.pzR = 0; }
    if (e.brk > 0) { e.brT += dt; e.brk -= dt; if (e.brk <= 0 || (e.e ? e.e.st !== 'rest' : e.st !== 'stun')) { e.brk = 0; e.pzR = REC; } continue; }
    if (e.pzR > 0) { e.pzR -= dt; e.pz = 0; continue; }
    if (e.st === 'stun') continue; // 自己露出破綻時不會退，等牠站起來才倒
    const m = maxP(e); if (e.pz >= m) { if (!off(e) && !(e.e ? SKY.includes(e.e.st) : c.no.includes(e.st))) fall(e, c); }
    else if ((e.pzT = (e.pzT || 0) - dt) < 0) e.pz = Math.max(0, (e.pz || 0) - m * 0.06 * dt);
  }
}
// 破勢的身體動作：先被打得往後一仰，再往前垮下去
export const kneel = e => !(e.brk > 0) ? 0 : e.brT < 0.32 ? -0.45 : 0.25 + 0.02 * Math.sin(e.brT * 5);
