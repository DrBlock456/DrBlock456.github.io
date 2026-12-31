// 王座廳接到遊戲裡的部分：推得開的大門、會碎的地板、第一位黑王、塌下來的屋頂、插在王座前的初王大劍
import * as T from './three.js?v=82787c85';
import { gm, lam } from './world.js?v=82787c85'; import { G, S } from './state.js?v=82787c85'; import * as F from './vfx.js?v=82787c85'; import { sfx } from './audio.js?v=82787c85';
import { P } from './hero.js?v=82787c85'; import { olMesh } from './foes.js?v=82787c85'; import { need } from './kit.js?v=82787c85'; import { stones, ringRise, ringGain } from './trove.js?v=82787c85';
import { makeLair, LAIR } from './lair.js?v=82787c85'; import { Floor } from './firstking.js?v=82787c85'; import { leaf } from './nightchurch.js?v=82787c85';
import { TH } from './dun/night_throne.js?v=82787c85'; import { solid } from './dun/night_kit.js?v=82787c85';
const { min, max, abs, floor, hypot, PI } = Math, R = F.R, V = T.Vector3, DC = [0.42, 0.44, 0.52], STO = [[0.40, 0.42, 0.50], [0.22, 0.24, 0.32], [0.55, 0.56, 0.62]];
// ---- 屋頂切成一大塊一大塊的石頭：塌的時候每一塊自己翻滾著掉下來 ----
// 太長的三角形先切短，塌下來才是一塊一塊的石頭
function fine(g, L) { const A = g.attributes, N = Object.keys(A), I = g.index, n = I ? I.count : A.position.count, O = Object.fromEntries(N.map(k => [k, []])), rd = i => Object.fromEntries(N.map(k => [k, Array.from({ length: A[k].itemSize }, (_, j) => A[k].getComponent(i, j))])), mid = (a, b) => Object.fromEntries(N.map(k => [k, a[k].map((v, j) => (v + b[k][j]) / 2)])), D = (a, b) => hypot(a.position[0] - b.position[0], a.position[1] - b.position[1], a.position[2] - b.position[2]), go = (a, b, c, k) => { const x = D(a, b), y = D(b, c), z = D(c, a), m = max(x, y, z); if (m < L || k > 9) { for (const v of [a, b, c]) for (const q of N) O[q].push(...v[q]); return; } if (m === x) { const q = mid(a, b); go(a, q, c, k + 1); go(q, b, c, k + 1); } else if (m === y) { const q = mid(b, c); go(b, q, a, k + 1); go(q, c, a, k + 1); } else { const q = mid(c, a); go(c, q, b, k + 1); go(q, a, b, k + 1); } }; for (let i = 0; i < n; i += 3) go(...[0, 1, 2].map(j => rd(I ? I.getX(i + j) : i + j)), 0); const r = new T.BufferGeometry(); for (const k of N) r.setAttribute(k, new T.BufferAttribute(new Float32Array(O[k]), A[k].itemSize)); return r; }
function rubble(groups, scn) {
  const all = new T.Group(), L = [], Q = 7; all.visible = false; scn.add(all);
  groups.forEach((g, gi) => { const bin = new Map(); for (const m of g.children) { if (!m.isMesh) continue; const q = fine(m.geometry, 3.4), A = q.attributes, p = A.position; for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, h = Math.sin(floor(x / 2.6) * 12.9 + floor(z / 2.6) * 78.2 + floor(y / 2.6) * 37.7) * 43758.5, j = (h - floor(h) - 0.5) * 3, k = [floor((x + j) / Q), floor((y - j) / Q), floor((z + j) / Q)].join(), b = bin.get(k) || bin.set(k, new Map()).get(k); (b.get(m) || b.set(m, { A, l: [] }).get(m)).l.push(i, i + 1, i + 2); } }
    for (const [k, b] of bin) { const c = new V(...k.split(',').map(v => (+v + 0.5) * Q)), o = new T.Group(); o.position.copy(c); for (const [m, { A, l }] of b) { const n = new T.BufferGeometry(); for (const a in A) { const s = A[a], w = s.itemSize, d = new Float32Array(l.length * w); l.forEach((v, i) => { for (let j = 0; j < w; j++) d[i * w + j] = s.getComponent(v, j) - (a === 'position' ? c.getComponent(j) : 0); }); n.setAttribute(a, new T.BufferAttribute(d, w)); } const e = new T.Mesh(n, m.material); o.add(e); } all.add(o); const out = abs(c.x) > 11.5 ? Math.sign(c.x) : 0; L.push({ o, c, t0: gi * 0.42 + R(0, 0.55), vx: out ? out * R(2.5, 5) : R(-0.8, 0.8), vz: c.z < -308 ? -R(2, 5) : R(-0.6, 0.6), w: [R(-1.4, 1.4), R(-0.8, 0.8), R(-1.4, 1.4)], out: out || c.z < -308 }); } });
  return { all, L, kill() { all.removeFromParent(); for (const q of L) q.o.children.forEach(m => m.geometry.dispose()); } };
}
export function throne(d, D) {
  const sc = d.scene, got = d.got, M = d.w.mats, w = d.w, F0 = w.fires[9], done = () => !!S.wild.lking, Hs = [];
  // ---- 大門：打倒雙生城堡、走過內城以後推得開 ----
  for (const e of [-1, 1]) { const h = new T.Group(), i = new T.Group(), q = leaf(M, 6.4, 6.6, 1); h.position.set(e * 3.2, 60.03, -259.72); h.scale.x = e; q.position.x = -3.2; i.add(q); h.add(i); sc.add(h); Hs.push(i); }
  const thin = (x0, x1, y0, y1, z0, z1) => Object.assign(solid(x0, x1, y0, y1, z0, z1), { T: y1, B: y0 }), gs = thin(-3.3, 3.3, 60, 72.4, -260, -259.5), ls = [-1, 1].map(e => thin(e > 0 ? 2.92 : -3.25, e > 0 ? 3.25 : -2.92, 60, 70, -262.7, -259.7)), shut = (s, on) => { s.t = on ? s.T : -99; s.b = on ? s.B : -99; };
  let k = got.kthrone ? 1 : 0, mv = 0; const set = () => { const e = k * k * (3 - 2 * k); for (const i of Hs) i.rotation.y = 1.5 * e; shut(gs, k <= 0.45); for (const s of ls) shut(s, k > 0.45); }; set();
  // ---- 地板、屋頂 ----
  const fl = new Floor(M, sc); let rb = null, ft = -1, was = null;
  const ruin = on => { w.fell = on ? 1 : 0; for (const s of TH.soft) shut(s, on); for (const l of TH.star) l[3] = on ? 3 : 0; shut(F0.s, done()); d.rebake(); };
  const wreck = () => { let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 15; i++) fl.hit(-8 + 16 * r(), TH.z0 + 3 + 32 * r(), 2 + 2.4 * r(), 0.9); fl.hit(0, -286, 6, 0.8); };
  const fall = () => { if (w.fell) return; rb ??= rubble(w.ROOFS, sc); rb.all.visible = true; for (const q of rb.L) { q.o.position.copy(q.c); q.o.rotation.set(0, 0, 0); q.o.visible = true; q.v = 0; q.g = 0; } ft = 0; w.fell = 1; for (const l of TH.star) l[3] = 0.01; sfx('quake'); sfx('shatter'); };
  const tick = dt => {
    if (ft < 0) return; ft += dt; let live = 0; for (const q of rb.L) { if (q.g) continue; live = 1; const t = ft - q.t0; if (t < 0) { q.o.rotation.z = 0.012 * Math.sin(ft * 40 + q.c.x); continue; } q.v += 21 * dt; const o = q.o; o.position.x += q.vx * dt; o.position.z += q.vz * dt; o.position.y -= q.v * dt; o.rotation.x += q.w[0] * dt; o.rotation.y += q.w[1] * dt; o.rotation.z += q.w[2] * dt; if (o.position.y < (q.out ? 57 : 61.2)) { q.g = 1; o.visible = false; if (!q.out) { const x = o.position.x, z = o.position.z; F.shatter(x, TH.y, z, 0.9, 7, STO, 1.6); F.puff(x, TH.y + 0.4, z, 4, { s: 3.2, v: 5, c: DC, a: 0.5 }); fl.hit(x, z, 2.2, 0.8); if (Math.random() < 0.28) sfx('boom', x, z); G.shakeAt(x, z, 0.5); } } }
    for (const l of TH.star) l[3] = min(3, l[3] + dt * 0.9); if (ft < 4.5 && Math.random() < dt * 26) F.puff(R(-9, 9), R(62, 70), R(-300, -268), 1, { s: 3.4, v: 1, c: DC, a: 0.3 }); if (!live || ft > 6) { ft = -1; rb.kill(); rb = null; ruin(1); }
  };
  const prep = () => { if (!w.fell) rb ??= rubble(w.ROOFS, sc); };
  const undo = () => { ft = -1; rb?.kill(); rb = null; fl.reset(); if (w.fell || was) ruin(0); was = null; };
  ruin(done()); if (done()) wreck();
  // ---- 插在王座前的劍 ----
  const W = [0, TH.y + 0.02, -298.2]; let sh = null; const show = () => { if (sh) sh.visible = done() && !got.elder; };
  need('elder').then(() => { const a = new T.Group(), q = new T.Mesh(gm('elder'), lam('elder')); q.castShadow = true; a.add(q, olMesh('elder', 0.8)); a.scale.setScalar(0.0145); a.rotation.x = PI / 2; const g = sh = new T.Group(); g.add(a); g.position.set(W[0], W[1] + 1.78, W[2]); g.rotation.set(-0.09, 0.35, 0.06); sc.add(g); show(); });
  const take = () => { if (got.elder) return; got.elder = 1; show(); D.save(); D.api.weapon('elder'); };
  const won = (_, x, y, z) => { S.wild.lking = 1; S.kills++; if (ft < 0) ruin(1); else shut(F0.s, true); G.drop(x, y + 1, z, LAIR.king.g); stones(8, x, y + 0.8, z); D.api.store(); D.api.area('第一位黑王　倒下'); sfx('win'); show(); setTimeout(() => { ringRise('oldking', x, y + 0.6, z, sc); ringGain('oldking'); }, 2600); };
  const mk = () => { const e = makeLair('king', { x: 0, y: TH.y, z: -306.1, R: 30 }, sc, won, { a: 0, mats: M, floor: fl, fall, undo, prep }); e.g.visible = true; e.pose(0); return e; }; let e = done() ? null : mk();
  const in_ = () => abs(P.y - TH.y) < 6 && abs(P.x) < 13 && P.z < -261.5 && P.z > -309;
  return {
    get e() { return e; }, floor: fl, fall, undo, tick, enter: show,
    again() { S.wild.lking = 0; undo(); if (e) { e.dead = false; e.reset(); e.g.visible = true; } else e = mk(); shut(F0.s, false); show(); return [0, TH.y + 0.02, -266, PI]; },
    opts(q) {
      if (!got.kthrone) q(0, 60.03, -258.4, 3.4, '推開王座廳的門', () => { if (G.combat > 0) return G.toast('附近還有敵人'); got.kthrone = 1; mv = 1; sfx('gate2'); D.save(); });
      if (done() && !got.elder) q(...W, 2.6, '拔起初王大劍', take);
    },
    step(dt) {
      if (got.kthrone && k < 1) { k = mv ? min(1, k + dt / 5.4) : 1; set(); if (mv && k < 0.95) { G.shake = max(G.shake || 0, 0.12); if (Math.random() < dt * 18) F.puff(R(-3, 3), 60.2, -260 + R(-0.8, 0.8), 1, { s: 0.8, a: 0.35, c: DC }); } }
      tick(dt); fl.g.visible = P.y > 20 && P.y < 160;
      if (e && !e.dead) { if (!G.en.includes(e)) G.en.push(e); if (!G.boss && P.hp > 0 && G.mode === 'play' && !P.fl && in_() && P.z < -286.5) e.start(); else if (G.boss === e && P.hp > 0 && (P.z > -258.5 || P.y < TH.y - 5 || P.y > TH.y + 24)) { e.reset(); G.boss = null; } }
    }
  };
}
void hypot;
