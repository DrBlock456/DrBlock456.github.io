// 城門前庭接到遊戲裡的部分：守衛廊的小門、王城大鐵門、內城門、雙生城堡、插在棋盤中央的武器
import * as T from './three.js?v=e3ca9328';
import { gm, lam } from './world.js?v=e3ca9328'; import { G, S } from './state.js?v=e3ca9328'; import * as F from './vfx.js?v=e3ca9328'; import { sfx } from './audio.js?v=e3ca9328';
import { P } from './hero.js?v=e3ca9328'; import { olMesh } from './foes.js?v=e3ca9328'; import { need } from './kit.js?v=e3ca9328'; import { stones } from './trove.js?v=e3ca9328';
import { makeLair, LAIR } from './lair.js?v=e3ca9328'; import './twincastle.js?v=e3ca9328'; import { leaf } from './nightchurch.js?v=e3ca9328';
import { CT } from './dun/night_court.js?v=e3ca9328'; import { solid } from './dun/night_kit.js?v=e3ca9328';
const { min, max, PI } = Math, R = F.R;
export function court(d, D) {
  const sc = d.scene, Y = CT.y, got = d.got, M = d.w.mats, doors = {};
  const door = (k, Hs, S0, op, T_) => { const q = doors[k] = { k: got[k] ? 1 : 0, on: 0, T: T_, b: S0.b, t: S0.t }; q.set = () => { const e = q.k * q.k * (3 - 2 * q.k); for (const [g, a] of Hs) g.rotation.y = a * e; const o = q.k > 0.45; S0.t = o ? -99 : q.t; S0.b = o ? -99 : q.b; for (const s of op) { s.t = o ? s.T : -99; s.b = o ? s.B : -99; } }; q.set(); };
  const thin = (x0, x1, y0, y1, z0, z1) => Object.assign(solid(x0, x1, y0, y1, z0, z1), { T: y1, B: y0 });
  // 兩扇對開的大門
  const pair = (w, sp, y, z) => [-1, 1].map(e => { const h = new T.Group(), i = new T.Group(), q = leaf(M, w, sp, 1); h.position.set(e * w / 2, y, z); q.position.x = -w / 2; i.add(q); h.add(i); h.scale.x = e; sc.add(h); return [i, 1.52]; });
  { const h = new T.Group(), q = leaf(M, 2, 2.3, 0); h.position.set(CT.ex - 1, Y + 0.05, -204.75); q.position.x = 1; h.add(q); sc.add(h); door('kside', [[h, 1.5]], solid(CT.ex - 1, CT.ex + 1, Y, Y + 5, -205, -204.5), [], 1.8); }
  door('kgate', pair(8.9, 7, Y + 0.05, -200.6), solid(-4.8, 4.8, Y, Y + 15.6, -200.9, -200.3), [-1, 1].map(e => thin(e > 0 ? 4.25 : -4.8, e > 0 ? 4.8 : -4.25, Y, Y + 9, -205, -201)), 5.2);
  door('kinner', pair(6.4, 5.4, Y + 1.02, CT.z0 + 0.22), solid(-3.3, 3.3, Y + 0.9, Y + 11, CT.z0, CT.z0 + 0.4), [-1, 1].map(e => thin(e > 0 ? 3.02 : -3.3, e > 0 ? 3.3 : -3.02, Y, Y + 8, -261, CT.z0)), 4.4);
  // 打倒以後，兩座塔的武器併成一把，插在棋盤中央
  const W = [0, Y + 0.04, -238]; let sh = null; const show = () => { if (sh) sh.visible = !!S.wild.ltwin && !got.bastion; };
  need('bastion').then(() => { const a = new T.Group(), q = new T.Mesh(gm('bastion'), lam('bastion')); q.castShadow = true; a.add(q, olMesh('bastion', 0.8)); a.scale.setScalar(0.0138); a.rotation.x = PI / 2; const g = sh = new T.Group(); g.add(a); g.position.set(W[0], W[1] + 1.70, W[2]); g.rotation.set(0.10, 0.5, 0.07); sc.add(g); show(); });
  const take = () => { if (got.bastion) return; got.bastion = 1; show(); D.save(); D.api.weapon('bastion'); };
  const won = (_, x, y, z) => { S.wild.ltwin = 1; S.kills++; G.drop(x, y + 1, z, LAIR.castle.g); stones(7, x, y + 0.8, z); D.api.store(); D.api.area('雙生城堡　倒下'); sfx('win'); sfx('gate2'); show(); };
  const mk = () => { const e = makeLair('castle', { x: 0, y: CT.y + 0.04, z: -238, R: 40 }, sc, won); for (const q of e.L) q.g.visible = true; return e; }; let e = S.wild.ltwin ? null : mk();
  const open = k => { got[k] = 1; doors[k].on = 1; sfx('gate2'); D.save(); };
  return {
    enter: show, get e() { return e; }, doors, again() { S.wild.ltwin = 0; if (e) e.reset(); else e = mk(); show(); return [0, Y + 0.05, CT.z1 - 0.8, PI]; },
    opts(q) {
      if (!got.kside) q(CT.ex, Y, -203.6, 2.2, '拉開門閂', () => open('kside'));
      if (!got.kgate) { if (P.z > -200.6) q(0, Y, -198.6, 4, '查看王城鐵門', () => { sfx('no'); G.toast('鐵門從另一邊鎖住了。得找別的路繞進去'); }); else q(0, Y, -202.6, 4, '從裡面拉開王城鐵門', () => { if (G.combat > 0) return G.toast('附近還有敵人'); open('kgate'); }); }
      if (S.wild.ltwin && !got.bastion) q(...W, 2.6, '拔起雙城', take);
      if (!got.kinner && (!e || e.dead || !e.on)) q(0, Y + 1, CT.z0 + 1.2, 3.6, S.wild.ltwin ? '推開內城的門' : '查看內城的門', () => { if (S.wild.ltwin) return open('kinner'); sfx('no'); G.toast('門推不動。兩座石塔站在門的兩邊'); });
    },
    step(dt) {
      for (const k in doors) { const q = doors[k]; if (got[k] && q.k < 1) { q.k = q.on ? min(1, q.k + dt / q.T) : 1; q.set(); if (q.on && k !== 'kside' && q.k < 0.95) { G.shake = max(G.shake || 0, 0.12); if (Math.random() < dt * 18) F.puff(R(-4, 4), Y + (k === 'kgate' ? 0.2 : 1.2), (k === 'kgate' ? -201 : -258) + R(-0.8, 0.8), 1, { s: 0.8, a: 0.35, c: [0.42, 0.44, 0.50] }); } } }
      if (e && !e.dead) { for (const q of e.L) if (!q.dead && !G.en.includes(q)) G.en.push(q); e.step(dt); const h = P.y - Y; if (!G.boss && P.hp > 0 && G.mode === 'play' && !P.fl && h > -1 && h < 6 && !e.a.far(P.x, P.z) && P.z < CT.z1 - 3) e.start(); else if (G.boss === e && P.hp > 0 && (P.z > CT.z1 + 2.2 || h < -3 || h > 20)) { e.reset(); G.boss = null; } }
    }
  };
}
