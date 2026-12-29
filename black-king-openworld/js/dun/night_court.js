// 王城：城牆、城門、牆裡的守衛廊、城門前庭，還有後面的內城外觀
import * as T from '../three.js?v=9f01ff2f';
import { sin, cos, abs, min, max, PI, round, rnd, seed, at, quad, tri, box, geo, prism, solid, carve, lerp } from './night_kit.js?v=9f01ff2f';
import { LAMP, setLO, setLK, memo, mat4, pane, slab, gable, wallLamp, win, archway, pin, lamp, tower, hall, statue, chunk, bowl, style } from './night_city.js?v=9f01ff2f';
import { wall, hang, shelf, table } from './night_upper.js?v=9f01ff2f';
export const CT = { x: 24, y: 34, z0: -258, z1: -218, ex: -57.3, qx: -20, gx: [-59.3, -18], gz: [-215, -210], home: 9.6 };
const Y = CT.y, X = CT.x, Z0 = CT.z0, Z1 = CT.z1, F = Y + .04, ZC = (Z0 + Z1) / 2;
export function castle() {
  at(0, 0, 0); box('wall', -92, 92, Y - 6, Y + 16, Z1, -204, { b: .7, top: 'pave' }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tower(s * (22 + i * 22), Y - 4, -204, 4.4, 28 + i * 3, { sp: 20 });
  for (let q = -88; q <= 88; q += 5.5) { if (abs(q) < 14) continue; at(0, Y, -204); win(q, 5, 1.7, 6, rnd() * .7 + .3, 0, .26); } at(0, 0, 0);
  for (const s of [-1, 1]) tower(s * 11, Y - 4, -201, 5.4, 34, { sp: 26 }); at(0, 0, 0); box('wall', -9, 9, Y, Y + 26, -212, -200, { nt: 1 }); at(0, Y, -200); for (const e of [-3, 0, 3]) win(e, 18, 1.8, 5, .95, 0, .26); gable(0, Y + 26, -206, 18, 12, 1.1, { ax: true, lod: 1 });
  // 挖出城門洞、守衛廊和兩頭的門
  carve(-4.85, 4.85, Y + .01, Y + 15.7, Z1 - .2, -199.8); carve(CT.gx[0], CT.gx[1], Y + .01, Y + 5.6, CT.gz[0], CT.gz[1]); carve(CT.ex - 1.9, CT.ex + 1.9, Y + .01, Y + 4.95, -210.1, -203.9); carve(CT.qx - 1.8, CT.qx + 1.8, Y + .01, Y + 5.3, Z1 - .1, -214.9);
  // 碰撞
  const S = (a, b, c, d, y0 = Y, y1 = Y + 16) => solid(a, b, y0, y1, c, d); S(-92, 92, Z1, -204, Y - 6, Y); S(-92, CT.gx[0], Z1, -204); S(CT.gx[1], -4.8, Z1, -204); S(4.8, 92, Z1, -204); S(CT.gx[0], CT.gx[1], Z1, -204, Y + 5.6); S(CT.gx[0], CT.ex - 1.9, CT.gz[1], -204); S(CT.ex + 1.9, CT.gx[1], CT.gz[1], -204); S(CT.ex - 1.9, CT.ex + 1.9, CT.gz[1], -204, Y + 4.95);
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) solid(q * (22 + i * 22) - 4.6, q * (22 + i * 22) + 4.6, Y - 4, Y + 24, -208.6, -199.4, { r: 4.6, cx: q * (22 + i * 22), cz: -204 }); S(-9, -4.8, -212, -200, Y, Y + 26); S(4.8, 9, -212, -200, Y, Y + 26); S(-4.8, 4.8, -212, -200, Y + 15.6, Y + 26); for (const q of [-1, 1]) solid(q * 11 - 5.6, q * 11 + 5.6, Y - 4, Y + 30, -206.6, -195.4, { r: 5.6, cx: q * 11, cz: -201 });
  inner(); setLO(0); setLK(.95); gate(); gallery(); court(); setLO(1); setLK(1); style();
}
// ---- 城門洞：一條長長的尖拱 ----
function gate() {
  wall(0, Y, -199.96, 0, 9.7, 15.7, [[0, 0, 9, 7]], 18.08); at(0, Y, -199.96); archway(0, 0, 9, 7, -.02, 2, 1); at(0, Y, Z1 - .04, PI); archway(0, 0, 9, 7, -.02, .9, 1); at(0, 0, 0);
  for (const z of [-204.4, -209, -213.6]) { at(0, Y, z); archway(0, 0, 8.6, 6.9, -.3, .6, .34); } at(0, 0, 0); for (const s of [-1, 1]) for (const z of [-206.7, -212.4]) wallLamp(s * 4.5, Y + 3.6, z, -s * PI / 2);
}
// ---- 守衛廊：城牆肚子裡的走道，教堂那頭進來，前庭這頭出去 ----
function gallery() {
  style(1); const [a, b] = CT.gx, [c, d] = CT.gz, L = b - a, m = (a + b) / 2, H = 5.6; at(0, 0, 0); quad('pave', [a, F, d], [b, F, d], [b, F, c], [a, F, c], 3.8); solid(a, b, Y - .5, F, c, d); quad('pave', [CT.ex - 1, F, -203.8], [CT.ex + 1, F, -203.8], [CT.ex + 1, F, d], [CT.ex - 1, F, d], 3.8); quad('pave', [CT.qx - 1.2, F, c], [CT.qx + 1.2, F, c], [CT.qx + 1.2, F, Z1 - .1], [CT.qx - 1.2, F, Z1 - .1], 3.8);
  wall(CT.ex, Y, -204.9, 0, 3.8, 4.95, [[0, 0, 2, 2.3]], 4.9); wall(m, Y, d + .1, PI, L, H, [[m - CT.ex, 0, 2, 2.3]], .2); wall(m, Y, c, 0, L, H, [[CT.qx - m, 0, 2.4, 2.6]], .3); wall(CT.qx, Y, c - .2, 0, 3.6, 5.3, [[0, 0, 2.4, 2.6]], 2.84);
  for (const [x, r] of [[a, PI / 2], [b, -PI / 2]]) wall(x, Y, (c + d) / 2, r, d - c, H, [], .1); at(0, 0, 0); box('wood', a, b, Y + H - .12, Y + H, c, d, { s: 3, nt: 1 });
  for (let x = a + 2.6; x < b - 1; x += 4.1) { at(0, 0, 0); box('wood', x - .2, x + .2, Y + H - .55, Y + H - .12, c, d, { s: 3 }); for (const [z, r] of [[c, 0], [d, PI]]) { if (abs(x - CT.ex) < 1.6 && z === d || abs(x - CT.qx) < 1.9 && z === c) continue; at(x, Y, z, r); box('trim', -.3, .3, 0, H - .5, 0, .34, { s: 3 }); box('trim', -.42, .42, H - 1, H - .5, 0, .6, { s: 3 }); at(0, 0, 0); solid(x - .3, x + .3, Y, Y + H - .5, z === c ? c : d - .34, z === c ? c + .34 : d); } }
  at(CT.ex, Y, d, PI); archway(0, 0, 2, 2.3, -.02, .3, .34); at(CT.qx, Y, c); archway(0, 0, 2.4, 2.6, -.02, .3, .34); at(CT.qx, Y, Z1 - .04, PI); archway(0, 0, 2.4, 2.6, -.02, .5, .5); at(0, 0, 0);
  // 朝前庭那邊的小窗、吊燈、守衛的桌子和書架、靠牆的長戟架
  for (let x = a + 8.75; x < b - 4; x += 4.1) { if (abs(x - CT.qx) < 3) continue; at(x, Y, c); win(0, 1.7, .9, 1.5, .8, 0, .16); } at(0, 0, 0); for (const x of [-54.5, -45, -35.5, -26]) hang(x, Y + 3.6, -212.5, Y + H - .5, 1.5);
  table(-47.4, F, -211.6, 1.3, .6); shelf(-39.2, F, d - .1, PI); shelf(-51.6, F, c + .1, 0);
  for (const x of [-32.4, -27.9]) { at(x, F, d - .1, PI); for (const y of [.7, 1.9]) box('wood', -1.2, 1.2, y, y + .1, 0, .16, { s: 3 }); for (let i = 0; i < 5; i++) { const u = -1 + i * .5; prism('wood', u, .24, .03, .03, 0, 2.5, 6); prism('iron', u, .24, .09, .01, 2.5, 3, 4, { bt: 1 }); box('iron', u - .2, u + .2, 2.34, 2.44, .21, .27); } at(0, 0, 0); solid(x - 1.2, x + 1.2, F, F + 2, d - .5, d); }
  style();
}
// 牆上的一格：扶壁
const butt = (u, h, w = .6, t = .9) => { box('trim', u - w, u + w, 0, h * .62, 0, t, { s: 3, b: .7 }); quad('trim', [u - w, h * .62, t], [u + w, h * .62, t], [u + w, h * .72, .1], [u - w, h * .72, .1], 3); };
function court() {
  // 地：四公尺一格的大棋盤，外圈一道石板
  at(0, 0, 0); const A = 20, z1 = Z1 - 2, z0 = Z0 + 2; for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) { const a = -A + i * 4, b = a + 4, p = z1 - j * 4, q = p - 4, k = (i + j) & 1; quad(k ? 'chkA' : 'chkB', [a, F, p], [b, F, p], [b, F, q], [a, F, q], 3.8, k ? null : [.72, .72, .72, .72]); }
  for (const [a, b, p, q] of [[-X, X, Z1, z1], [-X, X, z0, Z0], [-X, -A, z1, z0], [A, X, z1, z0]]) quad('pave', [a, F, p], [b, F, p], [b, F, q], [a, F, q], 3.8); solid(-X, X, Y - 1, F, Z0, Z1);
  // 城牆背面
  at(0, Y, Z1, PI); for (const q of [-22.6, -16.6, -11, -6.6, 6.6, 11, 16.6, 22.6]) butt(q, 15); for (const q of [-19.6, -13.8, 13.8, 19.6]) { if (q !== 19.6) win(q, 5.4, 1.9, 5, .9, 0, .26); else win(q, 7.4, 1.9, 3.4, .9, 0, .26); } box('trim', -X, X, 14.8, 15.5, 0, .5, { s: 3 }); for (let u = -X + .6; u < X - 1; u += 2) box('trim', u, u + 1.1, 16, 17.1, -.9, 0, { s: 3 }); at(0, 0, 0); for (const q of [-22.6, -16.6, -11, -6.6, 6.6, 11, 16.6, 22.6]) solid(q - .6, q + .6, Y, Y + 10, Z1 - .9, Z1);
  // 兩側廂房：扶壁、兩排窗、壁龕裡的石像
  for (const s of [-1, 1]) { at(s * X, Y, ZC, -s * PI / 2); for (let i = 0; i <= 6; i++) { const u = -18.6 + i * 6.2; butt(u, 24, .7, 1.1); if (i < 6) { const q = u + 3.1; win(q, 12.4, 2.4, 6.2, .75 + rnd() * .25, 0, .3); if (i % 2) { archway(q, 0, 2.6, 3.6, -.02, .4, .4); geo('dark', pane(2.6, 3.6), mat4(q, 0, .03), .5); } else win(q, 3.2, 2, 3.4, .85, 0, .26); } } box('trim', -20, 20, 9.8, 10.4, 0, .5, { s: 3 }); box('trim', -20, 20, 25.2, 26.3, 0, .7, { s: 3 }); for (let u = -19.4; u < 19; u += 2) box('trim', u, u + 1.1, 26.3, 27.4, -.9, 0, { s: 3 }); box('trim', -20, 20, 0, .7, 0, .3, { s: 3, b: .7 }); at(0, 0, 0);
    for (let i = 0; i <= 6; i++) { const z = ZC + s * (-18.6 + i * 6.2); solid(s * X, s * (X - 1.1), Y, Y + 15, z - .7, z + .7); if (i < 6) { const q = z + s * 3.1; if (i % 2) statue('PBP'[i >> 1], s * (X - 1), F, q, 2.7, 1); else wallLamp(s * X, Y + 2.4, z + s * 1.1, -s * PI / 2); } } }
  // 內城的門面
  at(0, Y, Z0); for (const s of [-1, 1]) { for (const q of [4.6, 14.4, 23]) butt(s * q, 24, .8, 1.3); win(s * 9.5, 10.6, 3, 7.4, .95, 0, .34); win(s * 18.7, 4, 2.6, 5.4, .9, 0, .3); win(s * 18.7, 14.2, 2.6, 5.4, .9, 0, .3); } box('trim', -X, X, 25.2, 26.3, 0, .7, { s: 3 }); for (let u = -X + .6; u < X - 1; u += 2) box('trim', u, u + 1.1, 26.3, 27.4, -.9, 0, { s: 3 }); box('trim', -X, X, 0, .7, 0, .3, { s: 3, b: .7 });
  { const r = 3.4, y = 18.6; geo('rose', memo(['r', r], () => new T.CircleGeometry(r, 40).toNonIndexed()), mat4(0, y, .05), 1.3); geo('trim', memo(['t', r], () => new T.TorusGeometry(r * 1.05, r * .1, 6, 40).toNonIndexed()), mat4(0, y, .1), 1, 3); for (let i = 0; i < 8; i++) geo('trim', memo('sp' + r, () => new T.BoxGeometry(r * .05, r * .8, .2).translate(0, r * .55, 0).toNonIndexed()), new T.Matrix4().makeRotationZ(i * PI / 4).setPosition(0, y, .12), 1, 3); }
  // 內城門：往前凸出來的門廊，三圈拱線，前面五級台階
  for (const [k, z] of [[0, 0], [.7, .7], [1.4, 1.4]]) { at(0, Y + 1, Z0); archway(0, 0, 6.4 + k * 1.1, 5.4, -.02, 2.2 - z, .8); } for (const s of [-1, 1]) { at(0, Y, Z0); box('trim', s * 5.6 - .55, s * 5.6 + .55, 0, 10.4, 0, 2.4, { s: 3 }); pin(s * 5.6, 10.4, 1.4, .5, 5); solid(s * 5.6 - .55, s * 5.6 + .55, Y, Y + 11, Z0, Z0 + 2.4); solid(s * 4.6 - .8, s * 4.6 + .8, Y, Y + 15, Z0, Z0 + 1.3); solid(s * 14.4 - .8, s * 14.4 + .8, Y, Y + 15, Z0, Z0 + 1.3); solid(s * 23 - .8, s * 23 + .8, Y, Y + 15, Z0, Z0 + 1.3); solid(s * 4.75, s * 3.2, Y, Y + 10, Z0, Z0 + 2.2); } at(0, 0, 0);
  for (let i = 0; i < 5; i++) { const w = 6.6 - i * .32, z = Z0 + 5 - i * .55; box('pave', -w, w, Y, Y + (i + 1) * .2, Z0, z, { nb: 1, s: 3.8 }); solid(-w, w, Y, Y + (i + 1) * .2, Z0, z); } for (const s of [-1, 1]) wallLamp(s * 5.6, Y + 4.4, Z0 + 2.4, 0);
  // 火盆、撞落的石塊
  for (const [x, z] of [[-20.6, Z1 - 4.6], [20.6, Z1 - 4.6], [-20.4, Z0 + 4.4], [20.4, Z0 + 4.4]]) { bowl(x, F, z, 1.25); LAMP.at(-1)[3] = 2.6; } for (const s of [-1, 1]) wallLamp(s * 6.6, Y + 4, Z1 - .9, PI); chunk(22, F, -240.6, .5, .4); chunk(-21.8, F, -228.2, .55, 1.1); chunk(-14.6, F, Z1 - 1.6, .45, .2); chunk(12.4, F, Z0 + 1.7, .5, .7);
}
// ---- 內城的外觀：左右高、中間低，把後面的石王讓出來 ----
function inner() {
  at(0, 0, 0); for (const s of [-1, 1]) { box('wall', min(s * X, s * 76), max(s * X, s * 76), Y, Y + 26, -320, Z1, { b: .8, top: 'pave' }); solid(s * X, s * 76, Y, Y + 26, -320, Z1); box('wall', min(s * 76, s * 92), max(s * 76, s * 92), Y, Y + 10, -320, Z1, { b: .8, top: 'pave' }); solid(s * 76, s * 92, Y, Y + 10, -320, Z1); } box('wall', -X, X, Y, Y + 26, -320, Z0, { b: .8, top: 'pave' }); solid(-X, X, Y, Y + 26, -320, Z0);
  for (const s of [-1, 1]) { hall(s * 37.6, Y + 16, -240, 20, 44, 26); hall(s * 60, Y + 10, -226, 15, 34, 20); tower(s * 50, Y + 10, -224, 5.6, 50, { sp: 32 }); tower(s * 74, Y + 6, -230, 5.4, 44, { sp: 28 }); tower(s * 58, Y + 20, -262, 8.5, 84, { sp: 54 }); tower(s * 84, Y + 10, -270, 6.4, 62, { sp: 40 }); tower(s * 33, Y + 24, -274, 5.4, 52, { sp: 36 }); tower(s * 19, Y + 16, -264, 3.6, 34, { sp: 22 }); }
  hall(0, Y + 14, -285, 28, 50, 30); // 王座廳
  for (const s of [-1, 1]) { at(0, 0, 0); for (let i = 0; i < 10; i++) { const a = i / 10, b = (i + 1) / 10, X_ = t => s * lerp(38, 52, t), y = 92, p = [X_(a), X_(b)].sort((m, n) => m - n); box('trim', p[0], p[1], y - 1.2 - abs(a - .5) * 3, y, -266, -262, { s: 3 }); } } at(0, 0, 0);
}
