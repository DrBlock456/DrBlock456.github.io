// 王城門前：謎題「一步將死」、升起的鐵柵、城門背面的木門，以及王宮正面的出口門廊與石階
import * as T from './three.js?v=ea65960b';
import { scene, W, gm, lam, groundY, floorY, DYN, stamp } from './world.js?v=ea65960b';
import { G, S, clamp } from './state.js?v=ea65960b';
import * as F from './fx.js?v=ea65960b';
import { P } from './hero.js?v=ea65960b';
import { sfx } from './audio.js?v=ea65960b';
import { mouth } from './pit.js?v=ea65960b';
import { front, masonry } from './north.js?v=ea65960b';
import { iron } from './deco.js?v=ea65960b';
const { R } = F, CW = 2.4, BX = -192, BZ = -388, ease = u => u * u * (3 - 2 * u);
// 黑棋在南邊（玩家這一側），所以由南往北看：左邊是 h 線，最遠的是第一列
const cell = (f, r) => [BX + (3.5 - f) * CW, BZ + (r - 3.5) * CW];
const SET = [['w', 'k', 7, 0], ['w', 'r', 6, 0], ['w', 'p', 6, 1], ['w', 'p', 7, 1], ['w', 'n', 6, 3], ['w', 'b', 4, 5], ['b', 'q', 3, 3], ['b', 'r', 7, 3], ['b', 'b', 5, 2], ['b', 'n', 4, 3]];
const MD = { w: { k: 'wking', r: 'rook', p: 'pawn', n: 'knight', b: 'bishop' }, b: { q: 'queen', r: 'rook', b: 'bishopB', n: 'knightB' } }, SC = { k: 0.0235, q: 0.0215, r: 0.0215, b: 0.022, n: 0.0225, p: 0.0195 }, NM = { q: '皇后', r: '城堡', b: '主教', n: '騎士', k: '國王', p: '小兵' };
const far = []; let K, A, root, ps = [], up = 0, sel = null, busy = 0, down = 0, tiles, hot = [], port, back, pdoor, pdyn, open = 0;
// ---- 棋規：夠判斷將軍、將死就好 ----
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], X4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]], N8 = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], ON = (f, r) => f >= 0 && r >= 0 && f < 8 && r < 8, on = (b, f, r) => b.find(p => p.f === f && p.r === r);
function moves(b, p, att) { const L = [], go = (f, r) => { if (!ON(f, r)) return 1; const o = on(b, f, r); if (!o || o.c !== p.c || att) L.push([f, r]); return o; }; if (p.t === 'n') for (const [x, y] of N8) go(p.f + x, p.r + y); else if (p.t === 'k') for (const [x, y] of [...D4, ...X4]) go(p.f + x, p.r + y); else if (p.t === 'p') { for (const x of [-1, 1]) { const o = on(b, p.f + x, p.r + 1); if (ON(p.f + x, p.r + 1) && (att || o && o.c !== p.c)) L.push([p.f + x, p.r + 1]); } if (!att && !on(b, p.f, p.r + 1)) { L.push([p.f, p.r + 1]); if (p.r === 1 && !on(b, p.f, 3)) L.push([p.f, 3]); } } else for (const [x, y] of p.t === 'r' ? D4 : p.t === 'b' ? X4 : [...D4, ...X4]) for (let n = 1; n < 8; n++) if (go(p.f + x * n, p.r + y * n)) break; return L; }
const check = b => { const k = b.find(p => p.t === 'k'); return b.some(p => p.c === 'b' && moves(b, p, 1).some(m => m[0] === k.f && m[1] === k.r)); };
const after = (b, p, m) => b.filter(q => !(q.f === m[0] && q.r === m[1])).map(q => q === p ? { ...q, f: m[0], r: m[1] } : q);
const reply = b => { for (const t of ['r', 'p', 'n', 'b', 'k']) for (const p of b) if (p.c === 'w' && p.t === t) for (const m of moves(b, p)) if (!check(after(b, p, m))) return [p, m]; return null; };
const flatB = () => ps.filter(q => !q.out).map(q => ({ c: q.c, t: q.t, f: q.f, r: q.r, q }));
// ---- 棋盤與棋子 ----
const reset = () => { ps.forEach((q, i) => { [q.f, q.r] = SET[i].slice(2); q.out = 0; q.k = 1; [q.x, q.z] = cell(q.f, q.r); q.tip = 0; }); sel = null; busy = 0; };
const slide = (q, m) => { q.x = q.m.position.x; q.z = q.m.position.z; q.f = m[0]; q.r = m[1]; q.k = 0; sfx('gate2'); };
const wait = s => new Promise(r => setTimeout(r, s * 1000));
async function play(q, m) {
  const id = busy = G.time + 1, b = flatB(), p = b.find(o => o.q === q), n = after(b, p, m), hit = on(b, m[0], m[1]); sel = null; slide(q, m); await wait(0.55); if (busy !== id) return; if (hit) { hit.q.out = 1; const [x, z] = cell(...m); F.shatter(x, y0(), z, 2, 30, [[0.86, 0.8, 0.68], [0.72, 0.66, 0.55]]); sfx('shatter'); G.shake = Math.max(G.shake, 0.3); }
  await wait(0.7); if (busy !== id) return; const c = check(n), a = c && reply(n); if (c && !a) return win();
  sfx('no'); if (c) { const t = a[0].q, h = on(n, ...a[1]); slide(t, a[1]); G.toast(t.t === 'k' ? '將軍！可是國王走開了' : h ? `將軍！可是被白${NM[t.t]}吃掉了` : `將軍！可是白${NM[t.t]}擋住了`); await wait(0.55); if (busy !== id) return; if (h) { h.q.out = 1; const [x, z] = cell(...a[1]); F.shatter(x, y0(), z, 2, 30, [[0.25, 0.22, 0.28], [0.4, 0.36, 0.42]]); sfx('shatter'); } } else G.toast('這一步沒有將到國王');
  K.fail('mate'); await wait(1.7); if (busy !== id) return; reset(); for (const o of ps) { const [x, z] = cell(o.f, o.r); F.puff(x, y0(), z, 3, { s: 0.8 }); } sfx('gate2');
}
async function win() { const k = ps[0]; busy = 1e9; S.pz.mate = 1; sfx('charge'); G.toast('將死'); k.fall = 0.001; await wait(1.5); sfx('boom'); G.shake = 0.8; const [x, z] = cell(k.f, k.r); F.shatter(x, y0(), z, 3, 60, [[0.9, 0.85, 0.72], [0.85, 0.62, 0.2]], 1.6); k.out = 1; await wait(0.8); down = 0.001; sfx('gate'); A.area('一步將死　解開'); A.mated(); }
const y0 = () => groundY(BX, BZ) + 0.1, ready = () => S.stage === 8 && !S.pz.mate && up >= 1 && !busy;
const near = () => { let b = null, d = 1.95; for (const q of ps) if (q.c === 'b' && !q.out) { const l = Math.hypot(P.x - q.x, P.z - q.z); if (l < d) { d = l; b = q; } } return b; };
const here = () => { const f = Math.round(3.5 - (P.x - BX) / CW), r = Math.round((P.z - BZ) / CW + 3.5); return ON(f, r) ? [f, r] : null; };
const legal = () => sel ? moves(flatB(), flatB().find(o => o.q === sel)) : [];
const step1 = () => { if (!sel) return; const c = here(), L = legal(), d = m => { const [x, z] = cell(...m); return Math.hypot(P.x - x, P.z - z); }; return c && L.find(m => m[0] === c[0] && m[1] === c[1]) || L.filter(m => d(m) < 2.1 && ps.some(q => !q.out && q.f === m[0] && q.r === m[1])).sort((a, b) => d(a) - d(b))[0]; };
const PIC = a => { const U = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }; return '<span style="display:inline-grid;grid-template-columns:repeat(8,30px);margin-top:8px;border:2px solid #8a6a34">' + Array.from({ length: 64 }, (_, i) => { const r = i >> 3, f = 7 - (i & 7), p = SET.find(s => s[2] === f && s[3] === r), h = a && (f === 4 && r === 3 || f === 6 && r === 2); return `<i style="height:30px;line-height:30px;font-size:22px;text-align:center;font-style:normal;background:${h ? '#d9a441' : (f + r) & 1 ? '#b09a74' : '#6a553c'};color:${p?.[0] === 'w' ? '#fffaf0' : '#120c08'};text-shadow:0 0 2px ${p?.[0] === 'w' ? '#000' : '#cbb488'}">${p ? U[p[1]] : ''}</i>`; }).join('') + '</span><br>（上面是城門，白王在左上角）'; };
const read = () => K.sign('一步將死', ['輪到黑棋。<b>只能走一步</b>，讓白王被將軍，而且逃不掉、擋不住、也吃不掉您的棋。', '站到<b>黑色棋像</b>旁邊選一枚，能走的格子會亮起來；<b>站到亮的格子上</b>，棋像就會走過去。', '走錯了，白棋會應一步給您看，然後棋局重新擺好。', '國王死了，城門自然會開。<br>' + PIC()], 'mate', '照圖走，黑騎士跳到另一個亮格：<br>' + PIC(1));
const stone = (c, h = 0.02) => K.RK(c, h, 0);
export function buildMate(h) {
  K = h; A = h.A; root = new T.Group(); root.position.set(BX, y0(), BZ); scene.add(root);
  const M = new T.Matrix4(), c = new T.Color(); tiles = new T.InstancedMesh(new T.BoxGeometry(CW * 0.97, 0.6, CW * 0.97), stone(0xffffff), 64); for (let i = 0; i < 64; i++) { tiles.setMatrixAt(i, M.makeTranslation((i % 8 - 3.5) * CW, -0.3, ((i >> 3) - 3.5) * CW)); tiles.setColorAt(i, c.setHex((i + (i >> 3)) & 1 ? 0xd6c8a6 : 0x665848)); } tiles.receiveShadow = true; root.add(tiles);
  const e = 4 * CW + 0.35, b = stone(0x8a7d6a); for (const [x, z, w, d] of [[0, e, e * 2 + 0.7, 0.7], [0, -e, e * 2 + 0.7, 0.7], [e, 0, 0.7, e * 2 - 0.7], [-e, 0, 0.7, e * 2 - 0.7]]) K.box(root, b, x, -0.62, z, w, 1.3, d); const bd = new T.Mesh(new T.BoxGeometry(e * 2, 0.3, e * 2), stone(0x3a3028)); bd.position.y = -0.24; root.add(bd);
  SET.forEach(([cl, t, f, r]) => { const n = MD[cl][t], mt = (cl === 'b' && (t === 'q' || t === 'r') ? lam(n, { k: 'B', m: t === 'q' ? { color: 0x86709a, emissive: 0x1a0a24 } : { color: 0x5c5666 } }) : lam(n)).clone(), g = new T.Group(), m = new T.Mesh(gm(n), mt); mt.emissive.setHex(0); m.castShadow = true; g.add(m); g.scale.setScalar(SC[t]); g.rotation.y = cl === 'b' ? Math.PI : 0; scene.add(g); const d = { x: 0, z: 0, r: 0.62, h: 99, on: false }; DYN.push(d); ps.push({ c: cl, t, f, r, m: g, mt, d, k: 1, x: 0, z: 0 }); });
  const hm = new T.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), hg = new T.PlaneGeometry(CW * 0.86, CW * 0.86).rotateX(-Math.PI / 2); for (let i = 0; i < 28; i++) { const m = new T.Mesh(hg, hm); m.visible = false; m.renderOrder = 3; scene.add(m); hot.push(m); }
  const sx = BX - 12.2, sz = BZ + 10.6; K.stone(sx, sz, 0.35, '將'); K.it({ x: sx, z: sz, r: 3, t: '看石碑', act: read });
  K.it({ get x() { return P.x; }, get z() { return P.z; }, r: 1, on: () => ready() && !!(step1() || near()), get t() { const m = step1(); if (m) return `黑${NM[sel.t]}走到這一格`; const q = near(); return q === sel ? '放回去' : `選這枚黑${NM[q.t]}`; }, act() { const m = step1(); if (m) { const q = sel, a = P.yaw; P.vx -= Math.sin(a) * 8; P.vz -= Math.cos(a) * 8; return play(q, m); } const q = near(); sel = q === sel ? null : q; sfx('ui'); } });
  const m1 = mouth('city'), m2 = mouth('palace'); m1.shut = () => !S.pz.mate; m2.shut = () => S.stage < 11;
  // 城門背面：從王宮那一側看，門是關著的
  { const g = new T.Group(), w = K.wood(0x5c4024); g.position.set(m1.x, m1.y, -415.9); for (let i = 0; i < 9; i++) K.box(g, w, -3.2 + i * 0.8, 4.3, 0, 0.78, 8.8, 0.34); for (const y of [1.2, 4.2, 7]) K.box(g, iron, 0, y, -0.22, 7.1, 0.34, 0.12); scene.add(g); far.push(g); DYN.push({ x: m1.x, z: -415.9, r: 3.6, hx: 3.6, hz: 0.6, h: 99, on: true }); K.it({ x: m1.x, z: -418.5, r: 3.4, on: () => S.stage > 8, t: '推城門', act: () => G.toast('門從裡面閂死了，這一邊打不開') }); }
  // 王宮正面的出口
  { const o = new T.Group(); o.position.set(m2.x, m2.y, m2.z); front(o, 4.6, 8.2, 0, 0, null, 1.75); K.box(o, stone(0xd8cba8), 0, -0.29, 0.35, 4.4, 0.6, 2.4); scene.add(o); far.push(o); pdoor = new T.Group(); const w = K.wood(0x5c4024); for (let i = 0; i < 6; i++) K.box(pdoor, w, -1.8 + i * 0.72, 2.5, 0, 0.7, 5.2, 0.24); for (const y of [0.9, 2.5, 4]) K.box(pdoor, iron, 0, y, 0.16, 4.3, 0.22, 0.08); pdoor.position.z = 0.35; o.add(pdoor); for (const q of [-1, 1]) DYN.push({ x: m2.x + q * 3.5, z: m2.z, r: 1.4, hx: 1.35, hz: 1.25, h: 99, on: true }); pdyn = { x: m2.x, z: m2.z + 0.4, r: 2, hx: 2.1, hz: 0.4, h: 99, on: true }; DYN.push(pdyn);
    // 石階：從廣場一級一級走上圓台
    const L = [], n = 12, yb = groundY(m2.x, -637); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const top = 86.8 + 4.5 * (i + 1) / n, z = -636.9 - (i + 0.5) * 0.8; for (let x = -5, w; x < 4.99; x += w) { w = Math.min(1.5 + r() * 0.8, 5 - x); if (5 - x - w < 0.7) w = 5 - x; L.push([m2.x + x + w / 2, (top + yb - 0.6) / 2, z - 0.1, w * 0.985, top - yb + 0.6, 1.0]); } } const m = masonry(L, undefined, 1.75); scene.add(m); far.push(m); }
}
// 王宮的圓台、平台與石階原本整塊當成障礙，照模型的高度改成可以走
export function podium() {
  const p = W.props.find(q => q[0] === 'l12'); if (!p) return; const g = gm('l12'), a = g.attributes.position, ix = g.index, s = p[6], N = ix ? ix.count : a.count, c = 0.3, X0 = 16, Z0 = -698, nx = 254, nz = 180, H = new Float32Array(nx * nz).fill(-99), v = k => { const i = ix ? ix.getX(k) : k; return [(p[2] + a.getX(i) * s - X0) / c, p[3] + a.getY(i) * s, (p[4] + a.getZ(i) * s - Z0) / c]; };
  for (let k = 0; k < N; k += 3) { const q = v(k), b = v(k + 1), d = v(k + 2), x1 = Math.max(0, Math.ceil(Math.min(q[0], b[0], d[0]))), x2 = Math.min(nx - 1, Math.max(q[0], b[0], d[0])), z1 = Math.max(0, Math.ceil(Math.min(q[2], b[2], d[2]))), z2 = Math.min(nz - 1, Math.max(q[2], b[2], d[2])), D = (b[2] - d[2]) * (q[0] - d[0]) + (d[0] - b[0]) * (q[2] - d[2]); if (Math.abs(D) < 1e-6) continue; for (let j = z1; j <= z2; j++) for (let i = x1; i <= x2; i++) { const u = ((b[2] - d[2]) * (i - d[0]) + (d[0] - b[0]) * (j - d[2])) / D, w = ((d[2] - q[2]) * (i - d[0]) + (q[0] - d[0]) * (j - d[2])) / D; if (u < -0.01 || w < -0.01 || u + w > 1.01) continue; const y = u * q[1] + w * b[1] + (1 - u - w) * d[1]; if (y > H[j * nx + i]) H[j * nx + i] = y; } }
  const m = mouth('palace'); stamp(X0 + 1, X0 + nx * c - 2, Z0 + 1, -636.4, (x, z) => { const h = H[Math.round((z - Z0) / c) * nx + Math.round((x - X0) / c)], dx = Math.abs(x - m.x); if (dx < 2.3 && z < m.z + 2) return m.y; if (dx < 5.2 && z > -646.6) return Math.min(91.3, Math.max(86.8, 86.8 + 4.5 * (-636.5 - z) / 9.6)); return h > 90.1 && h < 91.5 ? h : null; });
}
export function syncMate() { up = S.stage > 8 || S.stage === 8 ? 1 : 0; down = S.pz.mate ? 1 : 0; reset(); if (S.pz.mate) busy = 1e9; open = S.pz.mate ? 1 : 0; ps[0].fall = 0; pose(0); }
function pose() {
  const y = y0(), u = ease(up); root.visible = up > 0; root.position.y = y - (1 - u) * 1.6; const s = ease(clamp(down, 0, 1));
  for (const q of ps) { const [x, z] = cell(q.f, q.r), e = ease(q.k), X = q.x + (x - q.x) * e, Z = q.z + (z - q.z) * e; q.m.visible = up > 0 && down < 1 && !q.out; q.m.position.set(X, y - (1 - u) * 5 - s * 4.5 + Math.sin(e * Math.PI) * (q.t === 'n' ? 2.4 : 0.35), Z); if (q.k >= 1) { q.x = x; q.z = z; } q.d.x = x; q.d.z = z; q.d.on = up >= 1 && !down && !q.out && q.k > 0.8; const a = q === sel ? 0.28 + 0.1 * Math.sin(G.time * 6) : 0; q.mt.emissive.setRGB(a, a * 0.7, a * 0.2); q.m.rotation.z = q.fall ? 1.45 * Math.min(1, q.fall * q.fall * 0.55) + 0.05 * Math.sin(G.time * 40) * (q.fall < 1 ? 1 : 0) : 0; }
  const L = ready() ? legal() : []; hot.forEach((m, i) => { const c = L[i]; m.visible = !!c; if (c) { const [x, z] = cell(...c); m.position.set(x, y + 0.03, z); } }); if (L.length) hot[0].material.opacity = 0.42 + 0.14 * Math.sin(G.time * 5);
}
export const doors = () => { for (const o of far) o.visible = W.north; if (pdoor) pdoor.visible = pdyn.on = S.stage < 11; };
export function stepMate(dt, ok) {   // ok：王城已經準備好，鐵柵可以升起
  if (S.stage === 8 && up < 1 && G.mode === 'play') { up = Math.min(1, up + dt * 0.45); if (Math.hypot(P.x - BX, P.z - BZ) < 60) { G.shake = Math.max(G.shake, 0.22); if (Math.random() < 0.7) F.puff(BX + R(-10, 10), y0(), BZ + (Math.random() < 0.5 ? -10 : 10), 2, { s: 1.6 }); } if (up >= 1) { G.toast('地面升起一盤下到一半的棋'); sfx('thud'); } }
  if (down && down < 1) down = Math.min(1, down + dt * 0.4); for (const q of ps) { q.k = Math.min(1, q.k + dt * 2); if (q.fall) q.fall += dt; }
  if (S.pz.mate && ok && open < 1) { if (!open) sfx('gate'); open = Math.min(1, open + dt * 0.32); G.shake = Math.max(G.shake, 0.16); }
  doors(); if (Math.hypot(P.x - BX, P.z - BZ) < 170) pose(); return open;
}
