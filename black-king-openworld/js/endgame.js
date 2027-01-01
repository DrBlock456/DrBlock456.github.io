// 支線「一步將死」：野外五盤下到一半的石棋。只能走一步；走對，國王腳下的石板會打開；走錯，白棋活過來
// S.mates：解開的棋局（照順序） S.mateH：聽過黑主教提起 S.mateS：劍拿走了
import * as T from './three.js?v=a3b2e58e';
import { scene, W, TX, lam, gm, floorY, DYN, SITES } from './world.js?v=a3b2e58e';
import { G, S } from './state.js?v=a3b2e58e';
import { Foe, olMesh } from './foes.js?v=a3b2e58e';
import { decal, cv, dm } from './old.js?v=a3b2e58e';
import { board } from './robe.js?v=a3b2e58e';
import { stones } from './trove.js?v=a3b2e58e';
import { need, gain, grant } from './kit.js?v=a3b2e58e';
import * as F from './vfx.js?v=a3b2e58e';
import { P } from './hero.js?v=a3b2e58e';
import { sfx } from './audio.js?v=a3b2e58e';
import { D } from './dungeon.js?v=a3b2e58e';
const { R } = F, { sin, cos, hypot, min, max, PI, round } = Math, CW = 1.75, ease = u => u * u * (3 - 2 * u), wait = s => new Promise(r => setTimeout(r, s * 1000));
const MD = { w: { k: 'wking', q: 'queen', r: 'rook', p: 'pawn', n: 'knight', b: 'bishop' }, b: { q: 'queen', r: 'rook', b: 'bishopB', n: 'knightB' } }, SC = { k: 0.0205, q: 0.0185, r: 0.0180, b: 0.0185, n: 0.0190, p: 0.0160 }, NM = { q: '皇后', r: '城堡', b: '主教', n: '騎士', k: '國王', p: '小兵' }, TYP = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };
// 每一局都只有一步將死（用程式把所有走法試過）
const ROUND = [
  { x: SITES[0][0], z: SITES[0][1], a: SITES[0][2], st: 1, ok: () => true, t: ['第一局。黑棋的國王沒有擺上來，因為他正站在旁邊看。', '第二局在東邊，出了峽谷往南，湖水旁邊的草地上。'],
    s: [['w', 'k', 4, 0], ['w', 'p', 3, 1], ['w', 'p', 5, 1], ['w', 'r', 2, 4], ['w', 'n', 0, 4], ['w', 'b', 6, 3], ['b', 'r', 7, 3], ['b', 'r', 4, 2], ['b', 'n', 4, 1]] },
  { x: SITES[1][0], z: SITES[1][1], a: SITES[1][2], st: 1, ok: () => true, t: ['第二局。最響的那一步，往往不是對的那一步。', '第三局在大河對岸。過了邊境營地，再往北走。'],
    s: [['w', 'k', 6, 0], ['w', 'p', 7, 2], ['w', 'r', 1, 1], ['w', 'n', 2, 3], ['w', 'b', 3, 1], ['w', 'p', 7, 3], ['b', 'n', 2, 2], ['b', 'q', 5, 2], ['b', 'b', 3, 5]] },
  { x: SITES[2][0], z: SITES[2][1], a: SITES[2][2], st: 5, ok: () => !!W.north, t: ['第三局。將軍以前，先數一數他還有幾格可以逃。', '第四局在高地上，城門的西邊。抬頭就看得見城牆。'],
    s: [['w', 'k', 1, 0], ['w', 'p', 0, 1], ['w', 'r', 5, 0], ['w', 'n', 6, 1], ['w', 'b', 5, 3], ['b', 'b', 7, 2], ['b', 'b', 1, 1], ['b', 'r', 1, 5]] },
  { x: SITES[3][0], z: SITES[3][1], a: SITES[3][2], st: 5, ok: () => !!W.north, t: ['第四局。走到他面前去，只要背後有人撐著，他就不敢碰你。', '最後一局在城牆裡面，月影小徑東邊的草地。'],
    s: [['w', 'k', 4, 1], ['w', 'p', 3, 1], ['w', 'r', 3, 4], ['w', 'n', 2, 5], ['w', 'b', 0, 4], ['w', 'r', 0, 3], ['b', 'q', 5, 4], ['b', 'n', 3, 2], ['b', 'b', 2, 1]] },
  { x: SITES[4][0], z: SITES[4][1], a: SITES[4][2], st: 9, ok: () => !!W.pal, t: ['第五局。有時候要走的那一枚，不是動手的那一枚。', '五局都下完的人，這把劍就是他的。'],
    s: [['w', 'k', 6, 1], ['w', 'p', 5, 1], ['w', 'p', 7, 1], ['w', 'n', 5, 0], ['w', 'b', 0, 3], ['w', 'q', 0, 5], ['w', 'r', 7, 5], ['b', 'r', 3, 4], ['b', 'b', 2, 7], ['b', 'n', 0, 1], ['b', 'q', 1, 6]] }
];
// ---- 棋規 ----
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], X4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]], N8 = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], ON = (f, r) => f >= 0 && r >= 0 && f < 8 && r < 8, on = (b, f, r) => b.find(p => p.f === f && p.r === r);
function moves(b, p, att) { const L = [], go = (f, r) => { if (!ON(f, r)) return 1; const o = on(b, f, r); if (!o || o.c !== p.c || att) L.push([f, r]); return o; }; if (p.t === 'n') for (const [x, y] of N8) go(p.f + x, p.r + y); else if (p.t === 'k') for (const [x, y] of [...D4, ...X4]) go(p.f + x, p.r + y); else if (p.t === 'p') { for (const x of [-1, 1]) { const o = on(b, p.f + x, p.r + 1); if (ON(p.f + x, p.r + 1) && (att || o && o.c !== p.c)) L.push([p.f + x, p.r + 1]); } if (!att && !on(b, p.f, p.r + 1)) { L.push([p.f, p.r + 1]); if (p.r === 1 && !on(b, p.f, 3)) L.push([p.f, 3]); } } else for (const [x, y] of p.t === 'r' ? D4 : p.t === 'b' ? X4 : [...D4, ...X4]) for (let n = 1; n < 8; n++) if (go(p.f + x * n, p.r + y * n)) break; return L; }
const check = b => { const k = b.find(p => p.t === 'k'); return b.some(p => p.c === 'b' && moves(b, p, 1).some(m => m[0] === k.f && m[1] === k.r)); };
const after = (b, p, m) => b.filter(q => !(q.f === m[0] && q.r === m[1])).map(q => q === p ? { ...q, f: m[0], r: m[1] } : q);
const reply = b => { for (const t of ['r', 'p', 'n', 'b', 'q', 'k']) for (const p of b) if (p.c === 'w' && p.t === t) for (const m of moves(b, p)) if (!check(after(b, p, m))) return [p, m]; return null; };
// ---- 棋盤 ----
let A, L = [], hot = [], hm, cur = null, blade = null; const mates = () => (S.mates ||= []), done = i => mates().includes(i), free = () => !D.k && !W.void;
const at = (q, f, r) => { const u = (3.5 - f) * CW, v = (r - 3.5) * CW, s = sin(q.o.a), c = cos(q.o.a); return [q.o.x + u * c + v * s, q.o.z - u * s + v * c]; };
const cellAt = (q, x, z) => { const X = x - q.o.x, Z = z - q.o.z, s = sin(q.o.a), c = cos(q.o.a), f = round(3.5 - (X * c - Z * s) / CW), r = round((X * s + Z * c) / CW + 3.5); return ON(f, r) ? [f, r] : null; };
const flat = q => q.ps.filter(p => !p.out).map(p => ({ c: p.c, t: p.t, f: p.f, r: p.r, q: p }));
const M = {}, mt = (k, c, o = {}) => M[k] ??= new T.MeshPhongMaterial({ color: c, specular: 0x161412, shininess: 8, ...o });
const mesh = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
function make(i) {
  const o = ROUND[i], g = new T.Group(), q = L[i] = { i, o, g, ps: [], sel: null, busy: 0, foes: null, lid: 0 }; scene.add(g); g.add(decal(o.x, o.z, CW * 8, CW * 8, o.a, dm(() => board(8, 0, 11 + i * 17)), 28));
  o.s.forEach(([c, t, f, r], k) => { const n = MD[c][t], m = new T.MeshLambertMaterial({ map: lam(n).map, color: c === 'w' ? 0xb4ac9c : t === 'q' || t === 'r' ? 0x3a3430 : 0x8a8480 }), h = new T.Group(), b = new T.Mesh(gm(n), m); b.castShadow = b.receiveShadow = true; h.add(b, olMesh(n, 0.7)); h.scale.setScalar(SC[t]); h.rotation.order = 'YXZ'; g.add(h); const d = { x: 0, z: 0, r: t === 'p' ? 0.46 : 0.55, h: 99, on: false }; DYN.push(d); q.ps.push({ c, t, f, r, f0: f, r0: r, g: h, m, d, k: 1, x: 0, z: 0, tl: [sin(k * 5 + i) * 0.035, cos(k * 3 + i * 2) * 0.035], ya: (c === 'b' ? PI : 0) + o.a + sin(k * 7 + i) * 0.12 }); });
  q.kg = q.ps.find(p => p.t === 'k');
  // 國王腳下的石板：下面是一個小石穴
  { const [x, z] = at(q, q.kg.f0, q.kg.r0), y = floorY(x, z), h = new T.Group(), st = mt('st', 0x8c8474, { map: TX.blk }); h.position.set(x, y, z); h.rotation.y = o.a; g.add(h); const hole = mesh(h, new T.PlaneGeometry(1.0, 1.0).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x0b0908 }), 0, 0.075, 0); hole.castShadow = false; for (const e of [-1, 1]) { mesh(h, new T.BoxGeometry(1.3, 0.3, 0.16), st, 0, 0.0, e * 0.57); mesh(h, new T.BoxGeometry(0.16, 0.3, 1.0), st, e * 0.57, 0.0, 0); } q.lidM = mesh(h, new T.BoxGeometry(1.16, 0.12, 1.16), st, 0, 0.2, 0); q.pit = h; q.kx = x; q.kz = z; }
  // 倒在盤邊的石板，刻著字
  { const s = sin(o.a), c = cos(o.a), u = 5.1, v = 8.3, x = o.x + u * c + v * s, z = o.z - u * s + v * c, y = floorY(x, z), h = new T.Group(); h.position.set(x, y, z); h.rotation.set(0.16, o.a + 0.35, 0.05, 'YXZ'); g.add(h); const top = M['tp' + i] = new T.MeshPhongMaterial({ specular: 0x161412, shininess: 6, map: cv(256, 176, k => { let n = 7 + i; const r = () => (n = n * 16807 % 2147483647) / 2147483647; k.fillStyle = '#8f8878'; k.fillRect(0, 0, 256, 176); for (let e = 0; e < 700; e++) { k.fillStyle = `rgba(${r() < 0.5 ? '40,36,28' : '180,172,150'},${(r() * 0.16).toFixed(2)})`; k.beginPath(); k.arc(r() * 256, r() * 176, 1 + r() * 6, 0, 7); k.fill(); } k.fillStyle = 'rgba(28,24,18,.86)'; k.font = '64px serif'; k.textAlign = 'center'; k.fillText('♔', 128, 74); k.fillRect(56, 92, 144, 2.5); for (let e = 0; e < 3; e++) for (let w = 0; w < 9; w++) if (r() > 0.14) k.fillRect(50 + w * 18, 106 + e * 18, 11, 2.6), k.fillRect(54 + w * 18, 101 + e * 18, 2.4, 11); }) }), sd = mt('sd', 0x7d7666, { map: TX.blk }); mesh(h, new T.BoxGeometry(1.7, 0.34, 1.15), [sd, sd, top, sd, sd, sd], 0, 0.1, 0); DYN.push({ x, z, r: 0.7, h: y + 0.35, on: true }); q.tx = x; q.tz = z; G.inter.push({ x, z, r: 2.6, hush: 1, t: '讀石板上的字', on: () => free() && S.stage >= o.st, act: () => read(q) }); }
  sync(q, 1);
}
function read(q) { const n = mates().length; return A.talk('石板', done(q.i) ? [...q.o.t, `五局裡，已經下完 ${n} 局。`] : ['輪到黑棋，只能走一步。讓白王無路可逃。', '走近一枚黑棋選它，再站到亮起來的格子上。走錯了，白棋會自己動手。', ...q.o.t]); }
function sync(q, now) { q.sel = null; q.busy = done(q.i) ? 1e9 : 0; for (const p of q.ps) { p.f = p.f0; p.r = p.r0; p.out = p.t === 'k' && done(q.i) ? 1 : 0; p.k = 1; p.fall = 0; [p.x, p.z] = at(q, p.f, p.r); } if (now) q.lid = done(q.i) ? 1 : 0; }
const slide = (p, m) => { p.x = p.g.position.x; p.z = p.g.position.z; p.f = m[0]; p.r = m[1]; p.k = 0; sfx('gate2'); };
function crush(q, p) { p.out = 1; const [x, z] = at(q, p.f, p.r); F.shatter(x, floorY(x, z), z, 2, 30, p.c === 'w' ? [[0.8, 0.76, 0.66], [0.6, 0.56, 0.48]] : [[0.25, 0.22, 0.22], [0.4, 0.36, 0.36]]); sfx('shatter', x, z); G.shake = max(G.shake, 0.3); }
async function play(q, p, m) {
  const id = q.busy = G.time + 1, b = flat(q), me = b.find(o => o.q === p), n = after(b, me, m), hit = on(b, ...m); q.sel = null; slide(p, m); await wait(0.55); if (q.busy !== id) return; if (hit) crush(q, hit.q); await wait(0.6); if (q.busy !== id) return;
  const c = check(n), a = c && reply(n); if (c && !a) return win(q);
  sfx('no'); if (c) { const t = a[0].q, h = on(n, ...a[1]); slide(t, a[1]); G.toast(t.t === 'k' ? '將軍！可是國王走開了' : h ? `將軍！可是被白${NM[t.t]}吃掉了` : `將軍！可是白${NM[t.t]}擋住了`); await wait(0.55); if (q.busy !== id) return; if (h) crush(q, h.q); await wait(0.5); } else { G.toast('這一步沒有將到國王'); await wait(0.7); }
  if (q.busy !== id || P.hp <= 0) return sync(q); wake(q);
}
// 走錯：盤上的白棋活過來
function wake(q) { q.foes = []; q.ft = 0; sfx('roar'); G.shake = max(G.shake, 0.5); for (const p of q.ps) if (p.c === 'w' && p.t !== 'k' && !p.out) { const x = p.g.position.x, z = p.g.position.z, e = new Foe(TYP[p.t], x, z); e.st = 'chase'; e.yaw = p.ya; e.cd = R(0.6, 2); p.awk = 1; F.puff(x, floorY(x, z) + 0.4, z, 8, { s: 1, v: 3 }); G.en.push(e); q.foes.push(e); } }
function calm(q, quiet) { for (const e of q.foes || []) if (!e.dead) e.gone(); G.en = G.en.filter(e => !e.dead); q.foes = null; for (const p of q.ps) p.awk = 0; sync(q); if (!quiet) { for (const p of q.ps) if (!p.out) F.puff(p.x, floorY(p.x, p.z) + 0.2, p.z, 3, { s: 0.8 }); sfx('gate2'); G.toast('棋局重新擺好了'); } }
async function win(q) {
  q.busy = 1e9; const n = mates(); n.push(q.i); A.store(); const k = q.kg; G.toast('將死'); sfx('charge'); k.fall = 0.001; await wait(1.4); sfx('boom', q.kx, q.kz); G.shake = 0.7; F.shatter(q.kx, floorY(q.kx, q.kz), q.kz, 3, 50, [[0.8, 0.76, 0.66], [0.6, 0.5, 0.3]], 1.5); k.out = 1; await wait(0.7); q.open = 1; sfx('gate2', q.kx, q.kz); await wait(1.2); stones(1, q.kx, floorY(q.kx, q.kz) + 0.5, q.kz); A.store();
  await wait(1.4); if (n.length < 5) return A.area(`一步將死　${n.length}／5`); A.area('五局都下完了'); sword();
}
// 五局都解開：最後那一盤的石穴裡，慢慢升起一把劍
function sword(now) { if (blade || S.mateS || mates().length < 5) return; const q = L[mates()[4]]; if (!q) return; blade = { q, u: now ? 1 : 0 }; need('checker').then(() => { const g = new T.Group(), b = new T.Mesh(gm('checker'), lam('checker')); b.castShadow = true; g.add(b, olMesh('checker', 0.7)); g.scale.setScalar(0.0175); g.rotation.set(PI / 2, 0, 0.5); q.g.add(g); blade.g = g; if (!now) sfx('charge', q.kx, q.kz); }); }
async function take() { const b = blade; blade = null; b.g?.removeFromParent(); S.mateS = 1; F.flash(b.q.kx, floorY(b.q.kx, b.q.kz) + 1.2, b.q.kz, 1.4, [1, 0.86, 0.5], 0.3); sfx('win'); if (grant('checker')) await gain('checker', ['劍身上的黑白格子，跟腳下這盤棋一模一樣。'], 1); else G.toast('已經有終局了'); A.store(); }
export function elderEnd() { if (S.mateH || mates().length) return; S.mateH = 1; A.store(); return A.talk('黑主教', ['陛下喜歡下棋嗎？村子南邊，看得見海的草坡上，有一盤沒下完的石棋。', '那是很久以前留下來的。聽說一共有五盤，每一盤都輪到黑棋，而且只差一步。', '小孩子去亂動過，結果石頭做的白兵追著他們跑回村子。沒有把握的話，先不要碰。']); }
// ---- 操作 ----
const legal = q => q.sel ? moves(flat(q), flat(q).find(o => o.q === q.sel)) : [];
const pick = q => { let b = null, d = 1.6; for (const p of q.ps) if (p.c === 'b' && !p.out) { const l = hypot(P.x - p.x, P.z - p.z); if (l < d) { d = l; b = p; } } return b; };
const step1 = q => { if (!q.sel) return null; const c = cellAt(q, P.x, P.z), K = legal(q), d = m => { const [x, z] = at(q, ...m); return hypot(P.x - x, P.z - z); }; return c && K.find(m => m[0] === c[0] && m[1] === c[1]) || K.filter(m => d(m) < 1.7 && q.ps.some(p => !p.out && p.f === m[0] && p.r === m[1])).sort((a, b) => d(a) - d(b))[0]; };
const ready = () => cur && !cur.busy && !cur.foes && !P.mount && P.hp > 0;
export function buildEnd(a) {
  A = a; hm = new T.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); for (let i = 0; i < 28; i++) { const m = new T.Mesh(new T.PlaneGeometry(CW * 0.84, CW * 0.84, 4, 4).rotateX(-PI / 2), hm); m.geometry.userData.p = m.geometry.attributes.position.array.slice(); m.visible = false; m.frustumCulled = false; m.renderOrder = 3; scene.add(m); hot.push(m); }
  G.inter.push({ hush: 1, get x() { return P.x; }, get z() { return P.z; }, r: 1, on: () => ready() && !!(step1(cur) || pick(cur)), get t() { const m = step1(cur); if (m) return `黑${NM[cur.sel.t]}走到這一格`; const p = pick(cur); return p === cur.sel ? '放回去' : `選這枚黑${NM[p?.t]}`; }, act() { const q = cur, m = step1(q); if (m) { const p = q.sel, a = P.yaw; P.vx -= sin(a) * 7; P.vz -= cos(a) * 7; return play(q, p, m); } const p = pick(q); q.sel = p === q.sel ? null : p; sfx('ui'); } });
  G.inter.push({ hush: 1, get x() { return blade ? blade.q.kx : 1e6; }, get z() { return blade ? blade.q.kz : 1e6; }, r: 2.4, t: '拔起終局', on: () => !!blade?.g && blade.u >= 1 && free(), act: take });
  return resync = () => { for (const q of L) if (q) { if (q.foes) calm(q, 1); else sync(q, 1); } if (blade && (S.mateS || mates().length < 5)) { blade.g?.removeFromParent(); blade = null; } sword(1); };
}
let shown = null, resync;
export function stepEnd(dt) {
  if (!A) return; ROUND.forEach((o, i) => { if (!L[i] && o.ok()) { make(i); sword(1); } }); cur = null; let hs = null;
  for (const q of L) {
    if (!q) continue; const d = free() ? hypot(P.x - q.o.x, P.z - q.o.z) : 1e9, vis = d < 190 && S.stage >= q.o.st; q.g.visible = vis; if (d < 9.5 && vis) cur = q;
    if (q.foes) { q.ft += dt; const live = q.foes.filter(e => !e.dead && G.en.includes(e)); if (P.hp <= 0 || d > 70) calm(q, 1); else if (!live.length && (q.fw = (q.fw || 0) + dt) > 1.6) { q.fw = 0; calm(q); } }
    if (!vis) { for (const p of q.ps) p.d.on = false; continue; }
    if (q.open && q.lid < 1) q.lid = min(1, q.lid + dt * 0.8); const l = ease(q.lid); q.pit.visible = q.lid > 0; q.lidM.position.set(l * 1.08, 0.2 - l * 0.06, l * 0.22); q.lidM.rotation.set(0, l * 0.3, -l * 0.16);
    for (const p of q.ps) { p.k = min(1, p.k + dt * 2); if (p.fall) p.fall += dt; const [x, z] = at(q, p.f, p.r), e = ease(p.k), X = p.x + (x - p.x) * e, Z = p.z + (z - p.z) * e, s = !p.out && !p.awk; p.g.visible = s; p.g.position.set(X, floorY(X, Z) - 0.05 + sin(e * PI) * (p.t === 'n' ? 2 : 0.3), Z); if (p.k >= 1) { p.x = x; p.z = z; } p.d.x = x; p.d.z = z; p.d.on = s && p.k > 0.8; const a = p === q.sel ? 0.24 + 0.1 * sin(G.time * 6) : 0; p.m.emissive.setRGB(a, a * 0.7, a * 0.2); p.g.rotation.set(p.tl[0], p.ya, p.tl[1] + (p.fall ? 1.45 * min(1, p.fall * p.fall * 0.55) : 0)); }
    if (d < 32) for (let i = -3; i <= 3; i += 1.5) for (let j = -3; j <= 3; j += 1.5) { const [x, z] = at(q, 3.5 + i, 3.5 + j); W.tramp(x, z, 1.9, 1); } if (d < 32) W.tramp(q.tx, q.tz, 1.1, 1);
  }
  if (blade?.g) { const q = blade.q, y = floorY(q.kx, q.kz); blade.u = min(1, blade.u + dt * 0.4); blade.g.position.set(q.kx, y + 1.9 - 2.2 * (1 - ease(blade.u)), q.kz); if (Math.random() < dt * 5) F.glow.add({ x: q.kx + R(-0.4, 0.4), y: y + R(0.2, 2), z: q.kz + R(-0.4, 0.4), vy: 0.5, s: 0.06, l: 1, c: [1, 0.86, 0.5], k: 1 }); }
  // 能走的格子亮起來，貼著地面
  if (cur?.sel && !cur.busy && hypot(P.x - cur.o.x, P.z - cur.o.z) < 9.5) hs = cur.sel; else for (const q of L) if (q && q !== cur) q.sel = null; if (hs !== shown) { shown = hs; const K = hs ? legal(cur) : []; hot.forEach((m, i) => { const c = K[i]; m.visible = !!c; if (!c) return; const [x, z] = at(cur, ...c), p = m.geometry.attributes.position, o = m.geometry.userData.p, s = sin(cur.o.a), k = cos(cur.o.a); for (let j = 0; j < p.count; j++) { const u = o[j * 3], v = o[j * 3 + 2], X = x + u * k + v * s, Z = z - u * s + v * k; p.setXYZ(j, X, floorY(X, Z) + 0.075, Z); } p.needsUpdate = true; }); } if (hs) hm.opacity = 0.42 + 0.14 * sin(G.time * 5);
}
export const endDbg = () => ({ L, ROUND, at, play, moves, flat, check, after, reply, blade, calm, take, legal, hot, resync });
