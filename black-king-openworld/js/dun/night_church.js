// 大教堂裡面：中殿、兩翼、祭壇，後面的梯塔和通往城門前庭的迴廊
import * as T from '../three.js?v=9f01ff2f';
import { sin, cos, abs, min, max, PI, round, hypot, rnd, at, quad, tri, box, geo, prism, solid, carve, alias } from './night_kit.js?v=9f01ff2f';
import { LAMP } from './night_city.js?v=9f01ff2f'; import { memo, mat4, pane, slab, gable, wallLamp, win, archway, pin, lamp, statue, stairs, PC } from './night_city.js?v=9f01ff2f';
import { wall, hang, shelf, table } from './night_upper.js?v=9f01ff2f';
export const CHC = []; // 教堂的寶箱，排在上城後面
export const CH = { x: -64, y: 17, w: 11, z0: -181, z1: -131, wx: 21.9, a0: -178.2, a1: -153.8, px: 11.5, pz: [-172.5, -166, -159.5], ex: -57.3, ey: 34, hatch: [-81.4, -166], front: null, rear: null, gate: null };
const X = CH.x, Y = CH.y, W = 11, SP = 24, FL = .04, BAY = [-175.75, -169.25, -162.75, -156.25];
// 外殼蓋好以後先挖空，再砌裡面的牆
export function hollow() {
  carve(X - 10.95, X + 10.95, Y - .3, Y + 33.6, -180.98, -129.9 - .12); // 中殿
  carve(X - 11.4, X + 11.4, Y + .01, Y + 8.2, -181.6, -171.9); // 第四層的石基從後面穿進來的部分
  for (const s of [-1, 1]) carve(X + (s > 0 ? 10.9 : -22), X + (s > 0 ? 22 : -10.9), Y - .3, Y + 14.7, -178.5, -153.7); // 兩翼
  carve(X - 4, X + 4, Y - .2, Y + 13, -130.2, -129.9); // 正門
  carve(X - 8.55, X + 8.55, Y - .2, Y + 8.2, -188.15, -181.5); // 梯塔
  carve(CH.ex - 1.5, CH.ex + 1.5, CH.ey - .1, CH.ey + 4.4, -205, -203.4); // 前庭的門洞
}
// 拱頂的畫：深藍的夜、金色的星、幾條連成棋步的線
export const heavenT = () => { const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); let sd = 77; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; g.fillStyle = '#0c1c48'; g.fillRect(0, 0, N, N); const wrap = (x, y, q, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -q && x + a < N + q && y + b > -q && y + b < N + q) f(x + a, y + b); };
  for (let i = 0; i < 46; i++) { const x = r() * N, y = r() * N, q = 60 + r() * 150, k = r(); wrap(x, y, q, (X, Y) => { const e = g.createRadialGradient(X, Y, 0, X, Y, q); e.addColorStop(0, k < .5 ? 'rgba(38,66,140,.22)' : 'rgba(4,8,28,.30)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(X - q, Y - q, q * 2, q * 2); }); }
  const star = (x, y, q, a) => wrap(x, y, q, (X, Y) => { g.beginPath(); for (let i = 0; i < 16; i++) { const t = a + i * PI / 8, R_ = i % 2 ? q * .26 : i % 4 ? q * .55 : q; g.lineTo(X + sin(t) * R_, Y + cos(t) * R_); } g.closePath(); g.fill(); });
  const P = []; for (let i = 0; i < 26; i++) P.push([r() * N, r() * N, 9 + r() * 13]); g.strokeStyle = 'rgba(214,172,88,.34)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const a = P[i], b = P.filter(q => q !== a).sort((m, n) => hypot(m[0] - a[0], m[1] - a[1]) - hypot(n[0] - a[0], n[1] - a[1]))[0]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(${r() < .7 ? '240,206,130' : '210,226,255'},${.35 + r() * .6})`; const q = 1 + r() * 2.2; g.beginPath(); g.arc(r() * N, r() * N, q, 0, 7); g.fill(); } g.fillStyle = '#f0ca7a'; for (const p of P) star(p[0], p[1], p[2], r()); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
// 彩窗：一片一片的藍、紅、金玻璃，中間站著一枚棋子
export const saintT = () => { const N = 256, H = 640, c = document.createElement('canvas'); c.width = N * 4; c.height = H; const g = c.getContext('2d'); let sd = 31; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = a => a[r() * a.length | 0], BL = ['#1d3f9e', '#2a5ccc', '#16307c', '#3d7be0', '#22489c'], RD = ['#9c1f35', '#7a1730', '#c23a45'], GD = ['#e2a83e', '#f4cc6c', '#c98a2c'];
  for (let w = 0; w < 4; w++) { const X0 = w * N; g.save(); g.beginPath(); g.rect(X0, 0, N, H); g.clip(); g.translate(X0, 0); g.fillStyle = '#10204e'; g.fillRect(0, 0, N, H); const S_ = 32; for (let j = -1; j < H / S_ + 1; j++) for (let i = -1; i < 9; i++) { const o = (j & 1) * 16, x = i * S_ + o, y = j * S_; g.fillStyle = r() < .12 ? pick(GD) : r() < .16 ? pick(RD) : pick(BL); g.beginPath(); g.moveTo(x + 16, y - 8); g.lineTo(x + 34, y + 16); g.lineTo(x + 16, y + 40); g.lineTo(x - 2, y + 16); g.closePath(); g.fill(); g.strokeStyle = '#080b16'; g.lineWidth = 2.6; g.stroke(); }
    g.lineWidth = 7; g.strokeStyle = '#080b16'; g.fillStyle = '#122a72'; g.beginPath(); g.ellipse(128, 330, 88, 190, 0, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; g.fillStyle = i & 1 ? pick(GD) : pick(RD); g.beginPath(); g.ellipse(128 + cos(a) * 88, 330 + sin(a) * 190, 11, 11, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }
    const P = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(128 + x, y) : g.moveTo(128 + x, y)); for (const [x, y] of [...pts].reverse()) g.lineTo(128 - x, y); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }; P([[0, 480], [58, 480], [54, 452], [0, 452]], GD[0]); P([[0, 452], [46, 452], [28, 390], [20, 320], [0, 320]], w === 1 ? RD[0] : '#e8e2cc'); P([[0, 320], [36, 320], [34, 304], [0, 304]], GD[1]); if (w === 0) P([[0, 304], [26, 300], [34, 262], [20, 224], [0, 196]], '#f2ecd8'); else if (w === 1) P([[0, 304], [24, 300], [34, 236], [18, 252], [0, 222]], GD[1]); else if (w === 2) P([[0, 304], [36, 304], [36, 226], [22, 226], [22, 244], [8, 244], [8, 226], [0, 226]], '#d8dcec'); else { P([[0, 304], [24, 300], [34, 250], [0, 240]], '#f2ecd8'); P([[0, 242], [6, 242], [6, 226], [18, 226], [18, 214], [6, 214], [6, 198], [0, 198]], GD[1]); }
    g.fillStyle = '#ffe9a8'; for (const [x, y] of [[62, 180], [194, 180], [70, 520], [186, 520], [128, 96]]) { g.beginPath(); for (let i = 0; i < 16; i++) { const t = i * PI / 8, q = i % 2 ? 6 : i % 4 ? 13 : 25; g.lineTo(x + sin(t) * q, y + cos(t) * q); } g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); } g.strokeStyle = '#080b16'; g.lineWidth = 8; for (const y of [150, 508]) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); } g.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const arcP = (s, t) => [s * (-W + 2 * W * cos(t)), SP + 2 * W * sin(t)];
// 星空拱頂：深藍底、金色的星
function vault(z0, z1) {
  const N = 9, A = PI / 3, L = [z0]; for (let z = z0; z < z1 - .1;) L.push(z = min(z1, z + 10)); at(X, Y, 0);
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const a = arcP(s, i / N * A), b = arcP(s, (i + 1) / N * A), u0 = i / N * 23, u1 = (i + 1) / N * 23; for (let j = 0; j + 1 < L.length; j++) { const p = L[j], q = L[j + 1], P = [[a[0], a[1], p], [a[0], a[1], q], [b[0], b[1], q], [b[0], b[1], p]], U = [[p / 23, u0 / 23], [q / 23, u0 / 23], [q / 23, u1 / 23], [p / 23, u1 / 23]], k = s > 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]; tri('heaven', [P[k[0]], P[k[1]], P[k[2]]], [U[k[0]], U[k[1]], U[k[2]]]); tri('heaven', [P[k[0]], P[k[2]], P[k[3]]], [U[k[0]], U[k[2]], U[k[3]]]); } } at(0, 0, 0);
}
// 一道尖拱肋，從地面的細柱一路長上去
const rib = () => memo('rib', () => { const s = new T.Shape(), r = 2 * W, q = r - .75; s.moveTo(W, SP); s.absarc(-W, SP, r, 0, PI / 3, false); s.absarc(W, SP, r, PI * 2 / 3, PI, false); s.lineTo(-W + .75, SP); s.absarc(W, SP, q, PI, PI - Math.acos(W / q), true); s.absarc(-W, SP, q, Math.acos(W / q), 0, true); s.lineTo(W, SP); return new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false, curveSegments: 10 }).toNonIndexed(); });
const shaft = (x, z, s, h, r = .3) => { at(x, Y, z); box('trim', -r * 2, r * 2, 0, .5, -r * 2, r * 2, { s: 3 }); prism('trim', 0, 0, r * 1.5, r, .5, .9, 8, { s: 3 }); prism('trim', 0, 0, r, r, .9, h - .9, 8, { s: 3 }); prism('trim', 0, 0, r, r * 1.9, h - .9, h - .25, 8, { s: 3 }); box('trim', -r * 2, r * 2, h - .25, h, -r * 2, r * 2, { s: 3 }); at(0, 0, 0); };
// 輪形吊燈：鐵圈上一圈蠟燭
function wheel(x, y, z, r, top, i = 2) {
  at(x, y, z); geo('iron', memo(['wh', r], () => new T.TorusGeometry(r, .07, 6, 28).rotateX(PI / 2).toNonIndexed()), mat4(0, 0, 0), 1, 3); geo('gold', memo(['wg', r], () => new T.TorusGeometry(r, .035, 6, 28).rotateX(PI / 2).toNonIndexed()), mat4(0, .1, 0), 1, 3);
  for (const a of [0, PI / 2]) { at(x, y, z, a); box('iron', -r, r, -.035, .035, -.035, .035); } const n = round(r * 7); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, X_ = sin(a) * r, Z = cos(a) * r; at(x, y, z); prism('iron', X_, Z, .05, .11, .04, .12, 6, { t: 'iron' }); prism('trim', X_, Z, .045, .04, .12, .42, 6); prism('flame', X_, Z, .04, .01, .42, .6, 5); }
  const h = r * 1.5; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, X_ = sin(a) * r, Z = cos(a) * r; geo('iron', memo('rod', () => new T.CylinderGeometry(.022, .022, 1, 5).translate(0, .5, 0).toNonIndexed()), new T.Matrix4().makeTranslation(X_, 0, Z).multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-X_, h, -Z).normalize()))).multiply(new T.Matrix4().makeScale(1, hypot(r, h), 1)), 1, 3); }
  box('iron', -.03, .03, h, top - y, -.03, .03); prism('iron', 0, 0, .1, .1, h - .1, h + .1, 8, { t: 'iron', bt: 1 }); at(0, 0, 0); lamp(x, y + .8, z, i, 0); LAMP.at(-1)[6] = .22;
}
// 長椅；o.t 倒下來的
function pew(x, z, w, fall = 0) { at(x, Y + FL, z, fall ? .5 * fall : 0); if (fall) { box('wood', -w, w, 0, .09, -.5, .5, { s: 3 }); for (const e of [-1, 1]) box('wood', e * w - .06, e * w + .06, 0, .5, -.55, .5, { s: 3 }); box('wood', -w, w, .06, .5, .02, .1, { s: 3 }); } else { box('wood', -w, w, .42, .5, -.24, .24, { s: 3 }); box('wood', -w, w, .5, 1.02, .2, .27, { s: 3 }); for (const e of [-1, 0, 1]) box('wood', e * (w - .06) - .06, e * (w - .06) + .06, 0, e ? 1.1 : .42, -.26, .3, { s: 3 }); } at(0, 0, 0); if (!fall) solid(x - w, x + w, Y, Y + 1.02, z - .26, z + .3); else solid(x - w * .9, x + w * .9, Y, Y + .5, z - .5, z + .5); }
// 石棺：上面躺著一位主教
function tomb(x, z, a, k = 1) { const c = abs(cos(a)) > .5, y = Y + FL; at(x, y, z, a); box('trim', -1.5, 1.5, 0, .22, -.85, .85, { s: 3, b: .7 }); box('trim', -1.35, 1.35, .22, .95, -.7, .7, { s: 3 }); for (let i = -2; i <= 2; i++) for (const e of [-1, 1]) box('trim', i * .55 - .07, i * .55 + .07, .22, .95, e * .7 - .05, e * .7 + .05, { s: 3, nt: 1 }); box('trim', -1.5, 1.5, .95, 1.12, -.82, .82, { s: 3 }); geo('trim', PC.B, new T.Matrix4().makeRotationZ(PI / 2).setPosition(1.25, 1.28, 0).multiply(new T.Matrix4().makeScale(1.3, 2.5, 1.3)), k, 3); at(0, 0, 0); solid(x - (c ? 1.5 : .85), x + (c ? 1.5 : .85), y, y + 1.12, z - (c ? .85 : 1.5), z + (c ? .85 : 1.5)); }
const candle = (x, z, h = 1.7, n = 5) => { const y = Y + FL; at(x, y, z); prism('gold', 0, 0, .3, .1, 0, .16, 8, { s: 3 }); prism('gold', 0, 0, .05, .045, .16, h, 8, { s: 3 }); box('gold', -.6, .6, h - .03, h + .03, -.03, .03); for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.2, k = h + (1 - abs(u) / .6) * .22; prism('gold', u, 0, .03, .09, h, k + .05, 6, { t: 'gold' }); prism('trim', u, 0, .045, .04, k + .05, k + .36, 6); prism('flame', u, 0, .04, .01, k + .36, k + .54, 5); } at(0, 0, 0); solid(x - .3, x + .3, y, y + h, z - .3, z + .3); };
export function inside() {
  alias.wall = 'pale'; const w0 = X - W, w1 = X + W;
  // ---- 地板：從中軸往外一格一格的棋盤，每格 2.5 公尺；兩翼是石板 ----
  at(0, 0, 0); const Q = 2.5, F = Y + FL; for (let i = -5; i < 5; i++) for (let j = 0; j < 20; j++) { const a = max(w0, X + i * Q), b = min(w1, X + (i + 1) * Q), z1 = -131 - j * Q, z0 = z1 - Q; if (b - a < .1) continue; quad((i + j) & 1 ? 'chkA' : 'chkB', [a, F, z1], [b, F, z1], [b, F, z0], [a, F, z0], 3.8, (i + j) & 1 ? null : [.62, .62, .62, .62]); }
  for (const s of [-1, 1]) { const a = X + s * W, b = X + s * 22; quad('pave', [min(a, b), F, -153.8], [max(a, b), F, -153.8], [max(a, b), F, -178.2], [min(a, b), F, -178.2], 3.8); } quad('pave', [X - 2.75, F, -129.8], [X + 2.75, F, -129.8], [X + 2.75, F, -131], [X - 2.75, F, -131], 3.8); solid(w0 - 11, w1 + 11, Y - 1, F, -181, -129.95);
  // ---- 中殿的四面牆 ----
  wall(X, Y, -130.02, 0, 24, 33.5, [[0, 0, 5.5, 7.48]], .98); wall(X, Y, -181, 0, 24, SP, [[CH.ex - X, 0, 2, 2.3]], 1);
  geo('wall', pane(2 * W, .01), mat4(X, Y + SP, -180.98), .9, 4); at(X, Y, -131.02, PI); geo('wall', pane(2 * W, .01), mat4(0, SP, 0), .9, 4); at(0, 0, 0);
  for (const s of [-1, 1]) wall(X + s * W, Y, -156, -s * PI / 2, 50, SP + .3, BAY.map(z => [s > 0 ? z + 156 : -(z + 156), 0, 4.9, 7.2]), .94);
  vault(-181, -131); for (const z of [-180.9, -172.9, -166.4, -159.9, -153.4, -146.2, -139, -131.9]) geo('trim', rib(), mat4(X, Y, z), 1, 3);
  for (const s of [-1, 1]) { const x = X + s * (W - .3); for (const z of [-172.5, -166, -159.5, -153, -145.8, -138.6]) shaft(x, z, s, SP); for (const z of CH.pz) solid(X + s * 10.4, X + s * 11.1, Y, Y + SP, z - .6, z + .6); for (const z of [-153, -145.8, -138.6]) solid(X + s * 10.4, X + s * 11, Y, Y + SP, z - .6, z + .6);
    // 每一排的尖拱框、上面的腰線
    for (const z of BAY) for (const [q, a] of [[W, -s], [W + .94, s]]) { at(X + s * q, Y, z, a * PI / 2); archway(0, 0, 4.9, 7.2, -.02, .2, .34); } at(X + s * W, Y, -156, -s * PI / 2); box('trim', -25, 25, 12.6, 13.1, 0, .35, { s: 3 }); box('trim', -25, 25, SP - .3, SP + .25, 0, .4, { s: 3 });
    for (const z of [...BAY, -149.4, -142.2, -135]) { at(X + s * W, Y, z, -s * PI / 2); glass(0, z < -153 ? 14.4 : 5.6, z < -153 ? 2.8 : 3.3, z < -153 ? 6.2 : 11.6); if (z > -153) { box('trim', -2.6, 2.6, 0, .5, 0, .5, { s: 3 }); } } at(0, 0, 0); }
  // 正面：玫瑰窗，門內側的拱框和兩扇小門
  at(X, Y, -131, PI); archway(0, 0, 5.5, 7.48, -.02, .4, .6); { const r = 4.6, y = 21.5; geo('rose', memo(['r', r], () => new T.CircleGeometry(r, 40).toNonIndexed()), mat4(0, y, .05), 1.35); geo('trim', memo(['t', r], () => new T.TorusGeometry(r * 1.05, r * .1, 6, 40).toNonIndexed()), mat4(0, y, .1), 1, 3); for (let i = 0; i < 8; i++) geo('trim', memo('sp' + r, () => new T.BoxGeometry(r * .05, r * .8, .2).translate(0, r * .55, 0).toNonIndexed()), new T.Matrix4().makeRotationZ(i * PI / 4).setPosition(0, y, .12), 1, 3); } box('trim', -W, W, 13.6, 14.1, 0, .4, { s: 3 }); at(0, 0, 0);
  // 祭壇：矮台、石桌、後面一尊仰頭的主教像、三扇長窗
  at(X, 0, 0); box('trim', -5.2, 5.2, Y, Y + .3, -181, -174.6, { top: 'pave', s: 3 }); box('trim', -4.4, 4.4, Y + .3, Y + .6, -181, -175.4, { top: 'pave', s: 3 }); at(0, 0, 0); solid(X - 5.2, X + 5.2, Y, Y + .3, -181, -174.6); solid(X - 4.4, X + 4.4, Y, Y + .6, -181, -175.4);
  at(X, Y + .6, -177); box('trim', -1.9, 1.9, 0, .95, -.55, .55, { s: 3 }); box('trim', -2.15, 2.15, .95, 1.15, -.75, .75, { s: 3 }); box('cloth', -.8, .8, 1.151, 1.17, -.77, .77, { nb: 1 }); quad('cloth', [-.8, .25, .775], [.8, .25, .775], [.8, 1.17, .775], [-.8, 1.17, .775], 2); at(0, 0, 0); solid(X - 2.15, X + 2.15, Y, Y + 1.75, -177.75, -176.25); statue('B', X, Y + .6, -179.4, 5.6, 1.7); for (const s of [-1, 1]) { candle(X + s * 3.4, -176.2, 2.3); lamp(X + s * 3.4, Y + 2.9, -176, 2.6, 0); LAMP.at(-1)[6] = .14; }
  at(X, Y, -181); glass(0, 10.5, 4, 11.5); for (const s of [-1, 1]) glass(s * 6.4, 10.5, 2.6, 8.4); archway(CH.ex - X, 0, 2, 2.3, -.02, .4, .34); at(X, Y, -181); archway(X - CH.ex, 0, 2, 2.3, -.02, .4, .34); geo('dark', pane(2, 2.3), mat4(X - CH.ex, 0, .04), .5); at(0, 0, 0);
  // 長椅推到兩邊，靠祭壇那幾排已經倒了
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { if (s > 0 && i === 4) continue; const z = -135.4 - i * 1.75; pew(X + s * (8.4 + (i > 6 ? .3 : 0)), z, 1.75, (s < 0 && i === 8) || (s > 0 && i === 7) ? s : 0); }
  // 吊燈
  for (const z of [-137.6, -149.6, -162.8, -173]) wheel(X, Y + 9.6, z, 2.1, Y + 42, 2.1);
  // ---- 兩翼 ----
  for (const s of [-1, 1]) { const xo = X + s * 21.9, xc = X + s * 16.9, H = 14.4; wall(xo, Y, -166, -s * PI / 2, 24.4, H, [], .55); wall(xc, Y, -178.2, 0, 10, H, [], .7); wall(xc, Y, -153.8, PI, 10, H, [], .7);
    at(0, 0, 0); const a = min(X + s * 11.94, xo), b = max(X + s * 11.94, xo); box('wood', a, b, Y + H, Y + H + .2, -178.2, -153.8, { s: 3, nt: 1 }); for (const z of [-176.6, -172.5, -166, -159.5, -155.2]) box('wood', a, b, Y + H - .55, Y + H, z - .22, z + .22, { s: 3 }); solid(a, b, Y + H, Y + H + .5, -178.2, -153.8);
    for (const z of BAY) { at(xo, Y, z, -s * PI / 2); glass(0, 4.4, 2.6, 5); } for (const z of [-172.5, -166, -159.5]) { shaft(xo - s * .3, z, s, H - .55, .24); solid(xo - s * .55, xo, Y, Y + H, z - .4, z + .4); }
    at(xc, Y, -153.8, PI); archway(0, 0, 3, 3, -.02, .3, .4); geo('wood', pane(3, 3), mat4(0, 0, .05), .7); glass(0, 8, 2.2, 3); at(0, 0, 0); wheel(xc, Y + 7.4, -166, 1.5, Y + H - .5, 1.7); }
  // 東翼：歷任主教的石棺；西翼：書架、通往地下的鐵柵
  for (const z of [-157.6, -163.2, -168.8]) tomb(X + 18.6, z, 0); statue('B', X + 14, Y, -176.4, 3.6, 1.3); CHC.push([X + 18.4, Y + FL, -175.4, 0]);
  for (const z of [-158, -161.4]) shelf(X - 21.7, Y, z, PI / 2); shelf(X - 15, Y, -154, PI); table(X - 17, Y, -158.6, 1.5, .6); statue('B', X - 14, Y, -176.4, 3.6, 1.3);
  { const [x, z] = CH.hatch; at(x, Y + FL, z); for (const e of [-1, 1]) { box('trim', e * 1.45 - .2, e * 1.45 + .2, 0, .16, -1.25, 1.25, { s: 3 }); box('trim', -1.25, 1.25, 0, .16, e * 1.05 - .2, e * 1.05 + .2, { s: 3 }); } quad('dark', [-1.25, .012, .85], [1.25, .012, .85], [1.25, .012, -.85], [-1.25, .012, -.85], 4, [.12, .12, .12, .12]); for (let i = -4; i <= 4; i++) box('iron', i * .27 - .03, i * .27 + .03, .05, .11, -.86, .86); for (const e of [-.4, .4]) box('iron', -1.25, 1.25, .04, .09, e - .04, e + .04); at(0, 0, 0); solid(x - 1.65, x + 1.65, Y, Y + .2, z - 1.25, z + 1.25); }
  delete alias.wall; tower();
}
let gi = 0; const glass = (x, y, w, h) => { const k = gi++ % 4; geo('saint', memo(['sg', w, h, k], () => { const g = pane(w, h).clone(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) + k) / 4); return g; }), mat4(x, y, .04), .85 + rnd() * .25); geo('trim', memo(['gf', w, h], () => { const k = w + .5, s = new T.Shape(), p = new T.Path(), f = (o, w, h) => { o.moveTo(-w / 2, 0); o.lineTo(w / 2, 0); o.lineTo(w / 2, h); o.absarc(-w / 2, h, w, 0, PI / 3, false); o.absarc(w / 2, h, w, PI * 2 / 3, PI, false); o.lineTo(-w / 2, 0); }; f(s, k, h); f(p, w, h); s.holes.push(p); return new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false, curveSegments: 6 }).toNonIndexed(); }), mat4(x, y, 0), 1, 3); box('trim', x - w / 2 - .5, x + w / 2 + .5, y - .3, y, 0, .4, { s: 3 }); };
// ---- 教堂後面的梯塔、迴廊 ----
function tower() {
  const x0 = X - 8, x1 = X + 8, top = Y + 22.4, ex = CH.ex, EY = CH.ey, u = ex - X;
  wall(X, Y, -188.2, PI, 17.2, 22.4, [[-u, 17, 1.8, 2]], .6); for (const s of [-1, 1]) wall(X + s * 8.6, Y, -185.1, s * PI / 2, 6.2, 22.4, [], .6); wall(X, Y, -182.2, PI, 17.2, 22.4, [[-u, 0, 2, 2.3]], .2);
  // 裡面看到的牆面（牆板本身就有厚度，內側不用再砌）
  at(0, 0, 0); box('trim', x0, x1, top - .4, top, -187.6, -182.2, { s: 3, nt: 1 }); solid(X - 8.6, X + 8.6, top - .4, top + .2, -188.2, -182); box('pave', x0, x1, Y - .2, Y + FL, -187.6, -182, { nb: 1 }); solid(x0, x1, Y - 1, Y + FL, -187.6, -181); at(0, 0, 0); quad('pave', [ex - 1, Y + FL, -181], [ex + 1, Y + FL, -181], [ex + 1, Y + FL, -182.3], [ex - 1, Y + FL, -182.3], 3.8);
  const a = X - 5.4, b = X + 5.4; stairs(a, b, -184.7, -182.4, Y, Y + 8.5, 'x', -1); slab(x0, a, Y + 7.9, Y + 8.5, -187.6, -182.2, 'trim', 'pave', { s: 3 }); stairs(a, b, -187.6, -185.1, Y + 8.5, EY, 'x', 1, .8); slab(b, x1, EY - .5, EY, -187.6, -185.1, 'trim', 'pave', { s: 3 }); slab(a, x1, Y, top - .4, -185.1, -184.7, 'wall', 'pave');
  { at(0, 0, 0); box('trim', b, x1, EY, EY + .9, -184.95, -184.7, { s: 3 }); }
  wallLamp(X + 1.4, Y + 6.5, -184.7, 0); wallLamp(X - 7.96, Y + 12, -185, PI / 2); wallLamp(X + 2, EY - .6, -185.1, PI); wallLamp(x1, EY + 2.6, -186.2, -PI / 2);
  // 塔外面：角柱、窗、尖頂
  for (const [px, pz] of [[X - 8.6, -188.2], [X + 8.6, -188.2]]) { at(px, Y, pz); box('trim', -.7, .7, 7, 20.8, -.7, .7, { s: 3 }); pin(0, 20.8, 0, .6, 5); at(0, 0, 0); solid(px - .7, px + .7, Y + 7, Y + 20.8, pz - .7, pz + .7); }
  at(X, Y, -188.2, PI); for (const q of [-4.4, 0, 4.4]) if (abs(q + u) > 1.8) for (const y of [9.6, 15.6]) win(q, y, 1.4, 2.6, .9, 0, .2); box('trim', -9, 9, 21.9, 22.5, 0, .5, { s: 3 }); for (const s of [-1, 1]) { at(X + s * 8.6, Y, -185.1, s * PI / 2); win(0, 11, 1.4, 5, .9, 0, .2); box('trim', -3.4, 3.4, 21.9, 22.5, 0, .5, { s: 3 }); } at(0, 0, 0);
  { const A = [X - 9.1, X + 9.1], y = top + .1, z = -188.7, h = 7.6, zb = -181.9; quad('tile', [A[1], y, z], [A[0], y, z], [A[0] + 2.6, y + h, zb], [A[1] - 2.6, y + h, zb], 4.2, [.8, .8, 1.1, 1.1]); for (const s of [-1, 1]) { const p = [[X + s * 9.1, y, z], [X + s * 9.1, y, zb], [X + s * 6.5, y + h, zb]]; tri('tile', s > 0 ? [p[0], p[2], p[1]] : [p[0], p[1], p[2]], [[0, 0], [1.6, 0], [1.6, 1.8]]); } }
  // 迴廊：從塔頂跨過後街，貼著地走到王城的牆邊
  const g0 = -204, g1 = -188.2, L = g1 - g0, zc = (g0 + g1) / 2; for (const s of [-1, 1]) { wall(ex + s * 2.3, EY - 1, zc, s * PI / 2, L, 5.4, [], .5); for (let i = 0; i < 4; i++) { const z = g1 - (i + .5) * L / 4; at(ex + s * 2.3, EY, z, s * PI / 2); win(0, .9, 1.7, 1.5, .8, 0, .2); at(ex + s * 1.8, EY, z, -s * PI / 2); glass(0, .9, 1.6, 1.5); } for (let i = 0; i <= 4; i++) { const z = g1 - i * L / 4 + (i ? i === 4 ? .3 : 0 : -.3); at(ex + s * 2.3, EY - 1, z, s * PI / 2); box('trim', -.3, .3, 0, 5.1, 0, .4, { s: 3 }); at(ex + s * 1.8, EY, z, -s * PI / 2); box('trim', -.18, .18, 0, 4, 0, .22, { s: 3 }); } at(0, 0, 0); }
  slab(ex - 2.3, ex + 2.3, EY - 1, EY + .04, -196, g1 + .7, 'trim', 'pave', { s: 3 }); at(0, 0, 0); box('pave', ex - 1.8, ex + 1.8, EY, EY + .04, g0 - .6, -196, { nb: 1 }); gable(ex, EY + 4.4, zc, 4.6, L, 1.1, { ax: false, e: .4 }); for (let z = g1 - 1.6; z > g0 + 1; z -= 3.2) { at(0, 0, 0); box('wood', ex - 1.8, ex + 1.8, EY + 4.05, EY + 4.3, z - .13, z + .13, { s: 3 }); } solid(ex - 2.3, ex + 2.3, EY + 4.4, EY + 6, g0, g1);
  for (const z of [-192.6, -200.2]) hang(ex, EY + 2.9, z, EY + 4.1, .9);
  // 橋下的拱：後街從底下穿過去
  for (const s of [-1, 1]) wall(ex + s * 2.3, 25, -192.1, s * PI / 2, 7.8, 8, [[0, 0, 5.6, 2.2]], .6); at(0, 0, 0); 
  // 盡頭的門洞
  wall(ex, EY, -204.4, 0, 4.4, 5, [[0, 0, 2, 2.3]], .5); at(ex, EY, -204.4); archway(0, 0, 2, 2.3, -.02, .35, .34); at(0, 0, 0);
  CHC.push([ex - 1.05, EY + .04, -202.4, PI / 2]);
}

