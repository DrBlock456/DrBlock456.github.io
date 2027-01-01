// 大教堂接到遊戲裡的部分：大門、祭壇後的門、前庭的門、星夜主教、插在祭壇前的星爐
import * as T from './three.js?v=e3ca9328';
import { gm, lam } from './world.js?v=e3ca9328'; import { G, S } from './state.js?v=e3ca9328'; import * as F from './vfx.js?v=e3ca9328'; import { sfx } from './audio.js?v=e3ca9328';
import { P } from './hero.js?v=e3ca9328'; import { olMesh } from './foes.js?v=e3ca9328'; import { need } from './kit.js?v=e3ca9328'; import { stones, armGain } from './trove.js?v=e3ca9328'; import { clothGain } from './word.js?v=e3ca9328';
import { makeLair, LAIR } from './lair.js?v=e3ca9328'; import { mesh } from './wild.js?v=e3ca9328'; import './starbishop.js?v=e3ca9328';
import { CH } from './dun/night_church.js?v=e3ca9328'; import { solid } from './dun/night_kit.js?v=e3ca9328';
const { sin, cos, min, max, abs, sqrt, PI } = Math, R = F.R;
// 一扇木門：half＝尖拱門的半邊，不然就是整扇
export function leaf(mats, w, sp, half) {
  const s = new T.Shape(), g = 0.03, W = half ? w / 2 : w, q = new T.Group(); if (half) { s.moveTo(0, 0.02); s.lineTo(W - g, 0.02); s.lineTo(W - g, sp); for (let i = 1; i <= 12; i++) { const a = PI / 3 * i / 12; s.lineTo(max(0, -W + w * cos(a) - g), sp + w * sin(a) - g); } s.lineTo(0, 0.02); } else { s.moveTo(-w / 2 + g, 0.02); s.lineTo(w / 2 - g, 0.02); s.lineTo(w / 2 - g, sp); for (let i = 1; i <= 10; i++) { const a = PI / 3 * i / 10; s.lineTo(max(0, -w / 2 + w * cos(a) - g), sp + w * sin(a) - g); } for (let i = 9; i >= 0; i--) { const a = PI / 3 * i / 10; s.lineTo(-max(0, -w / 2 + w * cos(a) - g), sp + w * sin(a) - g); } s.lineTo(-w / 2 + g, 0.02); }
  const t = half ? 0.26 : 0.14, x0 = half ? 0 : -w / 2, e = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2), u = e.attributes.uv; e.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(e.attributes.position.count * 3).fill(0.85), 3)); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2, u.getY(i) / 2); mesh(e, mats.wood, q).receiveShadow = true;
  const ir = new T.MeshPhongMaterial({ color: 0x262a36, specular: 0x8090b8, shininess: 40 }), gd = new T.MeshPhongMaterial({ color: 0xa87c34, specular: 0xffe0a0, shininess: 60 }), bx = new T.BoxGeometry(1, 1, 1), st = new T.SphereGeometry(half ? 0.055 : 0.03, 8, 6), top = sp + w * 0.866, n = half ? 6 : 3;
  for (let i = 0; i < n; i++) { const y = (half ? 0.8 : 0.4) + i * (top - (half ? 2.4 : 1.2)) / (n - 1), L = max(0.4, (y > sp ? sqrt(max(0, w * w - (y - sp) ** 2)) - w / 2 : w / 2) - 0.05) * (half ? 1 : 2), X = half ? L / 2 : 0; for (const z of [-1, 1]) { const b = mesh(bx, ir, q, X, y, z * (t / 2 + 0.02)); b.scale.set(L - 0.06, half ? 0.22 : 0.10, 0.05); for (let k = 0.2; k < L - 0.1; k += half ? 0.5 : 0.28) mesh(st, ir, q, X - L / 2 + k, y, z * (t / 2 + 0.045)); } } void x0;
  for (const z of [-1, 1]) { mesh(new T.TorusGeometry(half ? 0.26 : 0.11, half ? 0.045 : 0.022, 10, 24), half ? gd : ir, q, half ? 0.42 : w / 2 - 0.28, half ? 1.6 : 1.1, z * (t / 2 + 0.06)); if (half) for (const y of [3.4, 5.6]) { const c = mesh(new T.OctahedronGeometry(0.34).scale(1, 1.4, 0.2), gd, q, W * 0.5, y, z * (t / 2 + 0.03)); c.castShadow = false; } } return q;
}
export function church(d, D) {
  const sc = d.scene, X = CH.x, Y = CH.y, got = d.got, M = d.w.mats;
  // 會轉開的門：碰撞跟著開關
  const doors = {}, door = (k, Hs, S0, op, T_) => { const q = doors[k] = { k: got[k] ? 1 : 0, on: 0, T: T_, Hs, S0, op, b: S0.b, t: S0.t }; q.set = () => { const e = q.k * q.k * (3 - 2 * q.k); for (const [g, a] of Hs) g.rotation.y = a * e; const o = q.k > 0.45; S0.t = o ? -99 : q.t; S0.b = o ? -99 : q.b; for (const s of op) { s.t = o ? s.T : -99; s.b = o ? s.B : -99; } }; q.set(); return q; };
  const thin = (x0, x1, y0, y1, z0, z1) => Object.assign(solid(x0, x1, y0, y1, z0, z1), { T: y1, B: y0 });
  { const Hs = [-1, 1].map(e => { const h = new T.Group(), q = leaf(M, 5.5, 7.48, 1), i = new T.Group(); h.position.set(X + e * 2.75, Y + 0.03, -130.55); i.add(q); q.position.x = -2.75; h.add(i); h.scale.x = e; sc.add(h); return [i, 1.62]; }); door('cgate', Hs, solid(X - 2.75, X + 2.75, Y, Y + 12.4, -130.8, -130.3), [-1, 1].map(e => thin(X + e * 2.6, X + e * 2.95, Y, Y + 9, -133.3, -130.9)), 4.6); }
  const single = (x, y, z) => { const h = new T.Group(), q = leaf(M, 2, 2.3, 0); h.position.set(x - 1, y + 0.04, z); q.position.x = 1; h.add(q); sc.add(h); return h; };
  { const h = single(CH.ex, Y, -181.55); door('cback', [[h, 1.75]], solid(CH.ex - 1, CH.ex + 1, Y, Y + 4.2, -181.7, -181.4), [thin(CH.ex - 1.2, CH.ex - 0.92, Y, Y + 3.9, -183.5, -181.6)], 1.8); }
  // 星爐：打倒主教以後，插在祭壇前的石板縫裡
  const W = [X, Y + 0.04, -173.4]; let sh = null; const show = () => { if (sh) sh.visible = !!S.wild.lstar && !got.censer; }; need('censer').then(() => { const a = new T.Group(), q = new T.Mesh(gm('censer'), lam('censer')); q.castShadow = true; a.add(q, olMesh('censer', 0.8)); a.scale.setScalar(0.0138); a.rotation.x = -PI / 2; const g = sh = new T.Group(); g.add(a); g.position.set(W[0], W[1] + 1.55, W[2]); g.rotation.set(0.07, 0.6, 0.05); sc.add(g); show(); });
  const take = () => { if (got.censer) return; got.censer = 1; show(); D.save(); D.api.weapon('censer'); };
  const won = (_, x, y, z) => { S.wild.lstar = 1; S.kills++; G.drop(x, y + 1, z, LAIR.star.g); stones(6, x, y + 0.8, z); setTimeout(() => armGain('star-b', P.x, P.y + 0.6, P.z, sc), 2600); setTimeout(() => clothGain(x, y + 0.7, z, sc), 5200); D.api.store(); D.api.area('星夜主教　倒下'); sfx('win'); show(); };
  const mk = () => { const e = makeLair('star', { x: X, y: Y + 0.04, z: -171.6, R: 14 }, sc, won, { a: PI }); e.g.visible = true; e.pose(0); return e; }; let e = S.wild.lstar ? null : mk();
  const open = (k, s) => { got[k] = 1; doors[k].on = 1; sfx(s); D.save(); };
  return {
    enter: show, get e() { return e; }, doors, again() { S.wild.lstar = 0; if (e) { e.dead = false; e.reset(); e.g.visible = true; } else e = mk(); show(); return [X, Y + 0.05, -152, PI]; },
    opts(q) {
      if (!got.cgate) q(X, Y, -128.6, 4, '推開大教堂的門', () => open('cgate', 'gate2')); if (S.wild.lstar && !got.censer) q(...W, 2.4, '拿起星爐', take);
      if (!got.cback) q(CH.ex, Y, -180.4, 2.2, S.wild.lstar ? '打開祭壇後面的門' : '查看祭壇後面的門', () => { if (!S.wild.lstar) { sfx('no'); return G.toast('門鎖著。鑰匙掛在主教的腰上'); } open('cback', 'gate2'); });
    },
    step(dt) {
      for (const k in doors) { const q = doors[k]; if (got[k] && q.k < 1) { q.k = q.on ? min(1, q.k + dt / q.T) : 1; q.set(); if (q.on && k === 'cgate' && q.k < 0.95) { G.shake = max(G.shake || 0, 0.10); if (Math.random() < dt * 16) F.puff(X + R(-2.6, 2.6), Y + 0.2, -130.6 + R(-0.6, 0.6), 1, { s: 0.7, a: 0.35, c: [0.42, 0.44, 0.50] }); } } }
      if (e && !e.dead) { if (!G.en.includes(e)) G.en.push(e); const h = P.y - Y, in_ = h > -1 && h < 6 && !e.far(P.x, P.z); if (!G.boss && P.hp > 0 && G.mode === 'play' && !P.fl && in_ && P.z < -147.5) e.start(); else if (G.boss === e && P.hp > 0 && (P.z > -127 || h < -3 || h > 16 || abs(P.x - X) > 30)) { e.reset(); G.boss = null; } }
    }
  };
}
void sin;
