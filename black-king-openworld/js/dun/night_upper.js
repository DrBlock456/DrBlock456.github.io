// 上城街區：主城大門後面，一層一層往上的街道。所有房子、圍牆、階梯都是實心的
import * as T from '../three.js?v=e0859b3e';
import { sin, cos, abs, min, max, PI, round, R, rnd, at, quad, tri, box, geo, prism, solid, wp } from './night_kit.js?v=e0859b3e';
import { setLO, setLK, style, mat4, pane, slab, column, gable, wallLamp, chunk, drum, bowl, win, archway, pin, lamp, lantern, post, house, tower, hall, statue, stairs } from './night_city.js?v=e0859b3e'; import { hollow, inside } from './night_church.js?v=e0859b3e'; import { mass } from './night_dig.js?v=e0859b3e'; import { CRY } from './night_crypt.js?v=e0859b3e';
// [前緣 z, 高度, 半寬]
export const ST = [[-98, 3.2, 150], [-122, 10, 135], [-146, 17, 120], [-172, 25, 108], [-196, 34, 96]];
export const UPC = []; // 寶箱，排在原本的後面，舊存檔的編號才不會亂
export const XR = 80, XL = -94; // 街區的左右城牆
const CX = -64, CY = 17, PZ = -119; // 大教堂的中軸、地面、前庭邊緣
const shp = (L, h, H) => { const s = new T.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, h); s.lineTo(-L / 2, h); s.lineTo(-L / 2, 0); for (const [u, y, w, k] of H) { const p = new T.Path(), b = max(y, .001); p.moveTo(u - w / 2, b); p.lineTo(u - w / 2, y + k); p.absarc(u + w / 2, y + k, w, PI, PI * 2 / 3, true); p.absarc(u - w / 2, y + k, w, PI / 3, 0, true); p.lineTo(u + w / 2, b); p.lineTo(u - w / 2, b); s.holes.push(p); } return s; };
// 一面有門洞的牆：外皮在 z = 0，往裡面長 t。門洞 [位置, 離地, 寬, 直邊高]
export function wall(x, y, z, a, L, h, H, t = .6) {
  at(x, y, z, a); geo('wall', new T.ExtrudeGeometry(shp(L, h, H), { depth: t, bevelEnabled: false, curveSegments: 6 }), mat4(0, 0, -t), .9, 4);
  const S = (u0, u1, y0, y1) => { if (u1 - u0 < .02 || y1 - y0 < .02) return; const p = wp(u0, 0, -t), q = wp(u1, 0, 0); solid(p[0], q[0], y + y0, y + y1, p[2], q[2]); };
  let c = -L / 2; for (const [u, v, w, k] of [...H].sort((p, q) => p[0] - q[0])) { S(c, u - w / 2, 0, h); S(u - w / 2, u + w / 2, 0, v); S(u - w / 2, u + w / 2, v + k + w * .6, h); c = u + w / 2; } S(c, L / 2, 0, h); at(0, 0, 0);
}
export const shelf = (x, y, z, a) => { at(x, y, z, a); box('wood', -1.5, 1.5, 0, 3, -.05, .08); for (const e of [-1.5, 1.5]) box('wood', e - .06, e + .06, 0, 3.1, 0, .55); for (let i = 0; i < 5; i++) { box('wood', -1.5, 1.5, i * .72, i * .72 + .06, 0, .52); if (i < 4) for (let b = -1.38; b < 1.3;) { const w = R(.07, .15), h = R(.4, .6); if (rnd() < .88) box(['cloth', 'bookA', 'bookB', 'wood'][Math.floor(rnd() * 4)], b, b + w * .92, i * .72 + .06, i * .72 + .06 + h, .08, .44); b += w; } } const c = abs(cos(a)) > .5; at(0, 0, 0); solid(x - (c ? 1.5 : .55), x + (c ? 1.5 : .55), y, y + 3, z - (c ? .55 : 1.5), z + (c ? .55 : 1.5)); };
export const table = (x, y, z, w = 1.3, d = .6) => { at(x, y, z); box('wood', -w, w, .82, .94, -d, d, { s: 3 }); for (const e of [-1, 1]) for (const f of [-1, 1]) box('wood', e * (w - .15) - .07, e * (w - .15) + .07, 0, .82, f * (d - .12) - .07, f * (d - .12) + .07); for (const e of [-1, 1]) box('wood', -w * .9, w * .9, .44, .52, e * (d + .5) - .16, e * (d + .5) + .16); for (const u of [-w * .7, w * .7]) for (const e of [-1, 1]) box('wood', u - .05, u + .05, 0, .44, e * (d + .5) - .12, e * (d + .5) + .12); prism('gold', -.3, .1, .11, .05, .94, 1.1, 8); prism('trim', -.3, .1, .035, .035, 1.1, 1.4, 6); prism('flame', -.3, .1, .035, .01, 1.4, 1.52, 5); at(0, 0, 0); solid(x - w, x + w, y, y + .94, z - d, z + d); };
const barrel = (x, y, z, s = 1) => { at(x, y, z); prism('wood', 0, 0, .38 * s, .48 * s, 0, .55 * s, 12, { s: 3 }); prism('wood', 0, 0, .48 * s, .38 * s, .55 * s, 1.1 * s, 12, { s: 3, t: 'wood' }); for (const k of [.2, .8]) prism('iron', 0, 0, .45 * s, .45 * s, (k - .05) * 1.1 * s, (k + .05) * 1.1 * s, 12); at(0, 0, 0); solid(x - .42 * s, x + .42 * s, y, y + 1.1 * s, z - .42 * s, z + .42 * s); };
export const hang = (x, y, z, top, i = 1.2) => { at(x, y, z); lantern(0, 0, 0, 1.2); box('iron', -.03, .03, .7, top - y, -.03, .03); at(0, 0, 0); lamp(x, y, z, i, 0); };
// 靠著擋土牆的大屋：從下面的街走進來，沿後牆的樓梯上去，從上一層的街出去
function thru(x, zb, w, d, g, rise, fl, o = {}) {
  const st = o.st ?? 1, m = o.m ?? 1, z = zb + d / 2, h = fl * 4.4 + .6, n = max(1, round(w / 3.6)), bw = w / n, k = o.k ?? 1, t = .6; style(st);
  house(x, z, w, d, fl, { g, shell: 1, roof: o.roof || 'gable', doors: [[0, k]], skip: [2], nodoor: 1, ax: o.ax });
  const L = rise / .78, xs = x - m * (w / 2 - t), xe = xs + m * L, lx = (xe + m * .1 + x + m * (w / 2 - t)) / 2, dw = 1.9;
  wall(x, g, z + d / 2, 0, w, h, [[-w / 2 + (k + .5) * bw, 0, 1.9, 1.9]]); wall(x + w / 2, g, z, PI / 2, d, h, []); wall(x - w / 2, g, z, -PI / 2, d, h, []); wall(x, g, zb, PI, w, h, [[-(lx - x), rise, dw, 1.9]]);
  // 上面那條街看到的背面
  at(x, g, zb, PI); const U = -(lx - x), hi = h - rise; at(x, g + rise, zb, PI); archway(U, 0, dw, 1.9, -.02, .34, .28); for (const e of [-1, 1]) box('trim', e * w / 2 - .42, e * w / 2 + .42, 0, hi - .7, 0, .34, { s: 3 }); for (let y = 4.4; y < hi - 2; y += 4.4) box('trim', -w / 2 - .16, w / 2 + .16, y - .1, y + .22, 0, .2, { s: 3 }); box('trim', -w / 2 - .42, w / 2 + .42, hi - .25, hi + .12, 0, .44, { s: 3 });
  for (let i = 0; i < n; i++) { const u = -w / 2 + (i + .5) * bw; for (let y = 0; y < hi - 3; y += 4.4) if (y > 1 || abs(u - U) > 2) win(u, y + 1.4, 1.3, 1.5, rnd() + .15); } at(0, 0, 0); wallLamp(x - U + m * -1.7, g + rise + 2.9, zb, PI);
  // 裡面：木地板、後牆的樓梯、上層的走道、樑、燈
  at(0, 0, 0); box('wood', x - w / 2 + t, x + w / 2 - t, g - .1, g + .03, zb + t, zb + d - t, { s: 3, nb: 1 });
  const sx = [xs, xe].sort((a, b) => a - b); stairs(sx[0], sx[1], zb + t, zb + t + 2, g, g + rise, 'x', m, .45, 'wood');
  const gx = [xe, x + m * (w / 2 - t)].sort((a, b) => a - b), Y = g + rise; slab(gx[0], gx[1], Y - .4, Y, zb, zb + d - t - (o.short || 0), 'wood', 'wood', { s: 3 }); slab(lx - dw / 2, lx + dw / 2, Y - .4, Y, zb - .3, zb + t, 'trim', 'pave');
  const px = m > 0 ? gx[0] : gx[1]; for (const q of [zb + 3.2, zb + d - t - 1.2]) { at(px, g, q); box('wood', -.16, .16, 0, rise - .4, -.16, .16, { s: 3 }); at(0, 0, 0); solid(px - .16, px + .16, g, Y - .4, q - .16, q + .16); }
  at(0, 0, 0); box('trim', x - w / 2 + t, x + w / 2 - t, g + h - .5, g + h - .02, zb + t, zb + d - t, { s: 3, nt: 1, k: .75 }); solid(x - w / 2, x + w / 2, g + h - .5, g + h, zb, zb + d); for (let q = x - w / 2 + 2.4; q < x + w / 2 - 1; q += 3) box('wood', q - .2, q + .2, g + h - 1, g + h - .5, zb + t, zb + d - t, { s: 3 });
  for (const [a, D, W2] of [[0, zb + t, w], [PI, zb + d - t, w]]) { at(x, g, D, a); for (let i = 0; i < n; i++) { const u = -w / 2 + (i + .5) * bw, X = x + (a ? -u : u); for (let f = 0; f < fl; f++) { const yy = f * 4.4 + 1.5; if (a && f === 0 && abs(X - (x - w / 2 + (k + .5) * bw)) < 1.8) continue; if (!a && (g + yy < g + rise || abs(X - lx) < 2)) continue; win(u, yy, 1.1, 1.3, rnd() * .7, 0, .13); } } } at(0, 0, 0);
  for (const e of [-1, 1]) { at(x - e * (w / 2 - t), g, z, e * PI / 2); const nn = max(2, round(d / 4)); for (let i = 0; i < nn; i++) for (let f = 0; f < fl; f++) { const y = f * 4.4 + 1.5, u = -d / 2 + (i + .5) * d / nn; if (abs(y - rise) < 2 && y < rise || e === m && y < rise) continue; win(u * .86, y, 1.1, 1.3, rnd() * .8 + .1, 0, .13); } } at(0, 0, 0);
  hang(x - m * w * .16, g + 4.3, zb + d * .62, g + h - .5, 1.7); hang(lx, Y - 1.5, zb + d * .55, Y - .4, 1.2); hang(lx, Y + 3.1, zb + d * .55, g + h - .5, .9);
  style(); return { x0: x - w / 2 + t, x1: x + w / 2 - t, z0: zb + t, z1: zb + d - t, lx, Y };
}
// 街區兩側的城牆：每一層高一截，接縫有塔
function rampart(x, s) {
  const seg = [[-102.5, -122, 3.2, 22], [-122, -146, 10, 27], [-146, -172, 17, 35], [-172, -196, 25, 43], [-196, -206, 34, 50]];
  for (const [a, b, y, top] of seg) { slab(min(x, x + s * 2.6), max(x, x + s * 2.6), y - 14, top, b, a, 'wall', 'pave', { b: .6 }); at(x, y, (a + b) / 2, -s * PI / 2); const L = a - b, n = max(1, round(L / 6)), H = top - y; for (let i = 0; i <= n; i++) { const u = -L / 2 + i * L / n; box('trim', u - .45, u + .45, 0, H * .62, 0, .9, { s: 3, b: .7 }); quad('trim', [u - .45, H * .62, .9], [u + .45, H * .62, .9], [u + .45, H * .72, .1], [u - .45, H * .72, .1], 3); if (i < n) win(u + L / n / 2, H * .34, 1.5, H * .22, rnd() * .8, 0, .22); } box('trim', -L / 2, L / 2, H - 1, H - .3, 0, .5, { s: 3 }); for (let u = -L / 2 + .6; u < L / 2 - 1; u += 2) box('trim', u, u + 1.1, H, H + 1.1, -.9, 0, { s: 3 }); at(0, 0, 0); }
  for (const [z, y, h] of [[-103, 3.2, 26], [-146, 10, 30], [-196, 25, 34]]) tower(x + s * 2, y - 6, z, 3.4, h, { sol: 1, sp: 13 });
}
function church() { // 大教堂：外觀照舊，前面多一塊前庭；裡面挖空，寫在 night_church.js
  at(0, 0, 0); box('wall', XL, -34, 3, CY, -190, PZ, { b: .7, top: 'pave', nb: 1 }); mass(XL, -34, 3, CY, -190, PZ, CRY); at(0, 0, PZ); box('trim', XL, -34, CY - .6, CY + .05, 0, .5, { s: 3 }); for (let q = -90; q <= -38; q += 6.5) { box('trim', q - .7, q + .7, 3.2, CY - 2, 0, 1.3, { s: 3 }); quad('trim', [q - .7, CY - 2, 1.3], [q + .7, CY - 2, 1.3], [q + .7, CY - .8, .2], [q - .7, CY - .8, .2], 3); } at(0, 0, 0);
  hall(CX, CY, -156, 24, 52, 34); for (const s of [1, -1]) for (let i = 0; i <= 7; i++) { const q = -182 + i * 52 / 7, X = CX + s * 12; if (q < -179 || q > -153) solid(X, X + s * 2.4, CY, CY + 21, q - .55, q + .55); } for (const e of [-1, 1]) solid(CX + e * 12 - 1.1, CX + e * 12 + 1.1, CY, CY + 35, -130.8, -128.6);
  for (const e of [-1, 1]) tower(CX + e * 16.5, CY, -131, 5.2, 48, { sp: 30, sol: 1 }); tower(CX, CY + 40, -166, 3.6, 22, { sp: 30 });
  for (const e of [-1, 1]) { const X = CX + e * 17; hall(X, CY, -166, 11, 26, 15, { face: 0 }); for (let i = 0; i <= 4; i++) solid(X + e * 5.5, X + e * 7.9, CY, CY + 9.3, -179 + i * 6.5 - .55, -179 + i * 6.5 + .55);
    at(X, CY, -153); archway(0, 0, 3, 3, 0, .5, .4); geo('wood', pane(3, 3), mat4(0, 0, .06), .8); win(0, 8.4, 2.2, 3.4, .9, 0, .24); box('trim', -5.9, 5.9, 14.4, 15.2, 0, .5, { s: 3 }); at(0, 0, 0);
    for (let i = 0; i < 4; i++) { at(CX + e * 12.4, CY, -176 + i * 7, e * PI / 2); for (let j = 0; j < 6; j++) { const f = j / 6, g = (j + 1) / 6, Y = t => 27 - 10 * t * t; quad('trim', [-.4, Y(g), g * 10], [.4, Y(g), g * 10], [.4, Y(f), f * 10], [-.4, Y(f), f * 10], 3); quad('trim', [-.4, Y(g) - 1.4 - g, g * 10], [-.4, Y(g), g * 10], [-.4, Y(f), f * 10], [-.4, Y(f) - 1.4 - f, f * 10], 3); quad('trim', [.4, Y(f) - 1.4 - f, f * 10], [.4, Y(f), f * 10], [.4, Y(g), g * 10], [.4, Y(g) - 1.4 - g, g * 10], 3); } box('trim', -.7, .7, 0, 18, 9.4, 11, { s: 3 }); pin(0, 18, 10.2, .6, 7); } } at(0, 0, 0);
  for (const e of [-1, 1]) { wallLamp(CX + e * 5.2, CY + 4.2, -128.8, 0); post(CX + e * 12, CY, PZ - 2.4); } statue('B', CX - 21, CY, PZ - 3, 4.6, 2.2); statue('B', CX + 21, CY, PZ - 3, 4.6, 2.2); hollow(); inside();
}
// 第四層的石基：讓開教堂後半截和梯塔
const around = (w, y0, y1, z) => { const S = (a, b, c) => solid(a, b, y0, y1, -320, c); S(-w, CX - 22, z); S(CX + 22, w, z); for (const s of [-1, 1]) S(CX + s * 22, CX + s * 11.5, -178.3); for (const s of [-1, 1]) S(CX + s * 11.5, CX + s * 8.3, -181.5); S(CX - 8.3, CX + 8.3, -188); };
export function upper(mix) {
  const inR = x => x > XL - 4 && x < XR + 4;
  ST.forEach(([z, y, w], i) => {
    const y0 = i ? ST[i - 1][1] : -12, brk = i === 3; at(0, 0, 0); box('wall', -w, w, y0, y, -320, z, { b: .65, top: 'pave', nb: 1, s: 3.8 }); brk ? around(w, y0, y, z) : mass(-w, w, i ? y0 : -12, y, -320, z, CRY); at(0, 0, z); box('trim', -w, w, y - .6, y + .05, 0, .5, { s: 3 });
    // 樓梯和大屋的位置不要扶壁
    const clear = [[], [[17, 31], [47.5, 53], [XL, -34]], [[31, 36], [XL, -34]], [[17.5, 36.5], [XL, -34]], []][i];
    for (let q = -w; q <= w; q += 8) { if (abs(q) < 11 || clear.some(c => q > c[0] - .9 && q < c[1] + .9)) continue; box('trim', q - .8, q + .8, y0, y - 1.6, 0, 1.6, { s: 3 }); quad('trim', [q - .8, y - 1.6, 1.6], [q + .8, y - 1.6, 1.6], [q + .8, y - .6, .2], [q - .8, y - .6, .2], 3); if (i && inR(q)) solid(q - .8, q + .8, y0, y - 1.6, z, z + 1.6); if (i && q + 8 <= w && !clear.some(c => q + 4 > c[0] - 1.6 && q + 4 < c[1] + 1.6)) win(q + 4, y0 + .8, 2.2, (y - y0) * .4, rnd() * .9, 0, .3); }
    if (i) { if (!brk) stairs(-7, 7, z, z + 9, y0, y, 'z', -1); for (const e of [-1, 1]) { at(0, 0, 0); box('trim', min(e * 7, e * 9), max(e * 7, e * 9), y0, y + .4, z, z + 3, { s: 3 }); solid(e * 7, e * 9, y0, y + .4, z, z + 3); statue(['R', 'B', 'Q', 'K'][i - 1], e * 8, y + .4, z + 1.5, 3.4, 1.4); lamp(e * 7, y + 3, z + 8, 1); } } at(0, 0, 0);
  });
  for (const s of [-1, 1]) { at(0, 0, 0); slab(min(s * 14, s * 150), max(s * 14, s * 150), 3.2, 10, -102.5, -100.5, 'wall', 'trim'); at(0, 3.2, -102.5, PI); for (let q = 18; q < 92; q += 6) { const c = -s * q; box('trim', c - .5, c + .5, 0, 5.2, 0, .8, { s: 3, b: .7 }); quad('trim', [c - .5, 5.2, .8], [c + .5, 5.2, .8], [c + .5, 5.9, .1], [c - .5, 5.9, .1], 3); if (q < 90) { archway(c - s * 3, 0, 3.4, 2.2, 0, .34, .4); geo('dark', pane(1.2, 1.6), mat4(c - s * 3, 1.4, .02), .8); } } box('trim', min(-s * 14, -s * 95), max(-s * 14, -s * 95), 0, .6, 0, .3, { s: 3, b: .7 }); box('trim', min(-s * 14, -s * 95), max(-s * 14, -s * 95), 6.1, 6.7, 0, .5, { s: 3 }); at(0, 0, 0); for (let q = 18; q < 92; q += 6) solid(s * q - .5, s * q + .5, 3.2, 8.4, -103.3, -102.5); at(0, 3.2, -100.5); for (let q = 20; q < 148; q += 8) { box('trim', s * q - .5, s * q + .5, 0, 7.4, 0, .7, { s: 3 }); win(s * (q + 4), 1.8, 1.7, 2.2, rnd() * .8, 0, .24); } at(0, 0, 0); }
  // 城牆外面：照舊是遠景
  for (let i = 0; i < 4; i++) { const [z, y, w] = ST[i], zz = z - 11; for (const s of [-1, 1]) for (let x = (s > 0 ? XR : -XL) + 5; x < w - 8;) { const W = R(10, 17), D = R(10, 13); mix(i % 2 ? 'noble' : 'old', s * (x + W / 2), y, zz + R(-1, 1), W, D, R(9, 19)); x += W + R(1.5, 4); } }
  setLO(0); setLK(.9); rampart(XR, 1); rampart(XL, -1); church();
  const H = (st, x, z, w, d, fl, g, o = {}) => { style(st); const t = house(x, z, w, d, fl, { g, ...o }); style(); return t; };
  // ---- 第一層：貼著城牆的窄街 ----
  { const g = 3.2, q = thru(24, -122, 14, 10, g, 6.8, 3, { st: 1, k: 1, m: 1 }); // 酒館
    table(q.x0 + 5.6, g, q.z1 - 1.9, 1.5); barrel(q.x1 - .6, g, q.z1 - .7); barrel(q.x1 - 1.6, g, q.z1 - .7); barrel(q.x1 - .7, g, q.z1 - 1.8, .9); barrel(q.x1 - .65, g, q.z0 + .7); shelf(q.x0 + 5, g, q.z0 + .1, 0); }
  H(2, 39.2, -117.4, 15, 9, 1, g0(0), { roof: 'flat' }); H(0, 61, -117, 15, 9.6, 2, g0(0)); H(3, 74.2, -116.6, 10.6, 10.4, 3, g0(0), { roof: 'hip' });
  stairs(48.2, 51.8, -122, -112.8, 3.2, 10, 'z', -1); // 窄巷裡的石階
  H(0, -24, -117, 14, 9.6, 2, g0(0)); H(1, -42, -114.2, 15, 9, 2, g0(0), { ax: true }); H(2, -59.4, -114.4, 16, 9.2, 1, g0(0), { roof: 'flat' }); H(3, -76, -114, 14, 9.4, 2, g0(0), { roof: 'hip' });
  for (const [x, z] of [[-9.6, -106.2], [13.8, -110.4], [33.2, -104.6], [53.4, -104.6], [72, -104.6], [-32.8, -108.4], [-50.6, -104.6], [-68, -104.6]]) post(x, 3.2, z);
  barrel(-32.6, 3.2, -115.4); barrel(-32.7, 3.2, -116.8, .9); barrel(45, 3.2, -103.4); barrel(46.1, 3.2, -103.3, .85); chunk(-88.4, 3.2, -112, .9, .5); drum(-86, 3.2, -106.6, .5, 3.2, .7); statue('R', -90.6, 3.2, -117, 3.4, 1.5);
  // ---- 第二層：小廣場，往左是教堂前庭的石階 ----
  stairs(-34, -22, -129.6, -124.2, 10, 17, 'x', -1); at(0, 0, 0); box('trim', -34, -22.4, 9, 10.4, -130.6, -129.6, { s: 3 }); solid(-34, -22.4, 9, 10.4, -130.6, -129.6);
  H(1, -27.2, -140.8, 13, 10, 2, g0(1)); H(2, 24, -140.8, 13.6, 10, 2, g0(1)); H(3, 44, -141, 15, 9.6, 1, g0(1), { roof: 'flat' }); H(0, 61.4, -140.4, 18, 10.8, 3, g0(1), { roof: 'hip' }); H(1, 75.4, -141, 9, 9.6, 2, g0(1));
  stairs(31.6, 35.4, -146, -136.4, 10, 17, 'z', -1); H(0, 65, -127.2, 14, 7, 1, g0(1)); 
  at(13.6, 10, -128.6); prism('trim', 0, 0, 2.6, 2.6, 0, .75, 8, { t: 'trim', s: 3 }); prism('trim', 0, 0, 2.8, 2.8, .62, .85, 8, { s: 3, t: 'pool' }); prism('trim', 0, 0, .7, .55, 0, 1.7, 8, { t: 'trim', s: 3 }); at(0, 0, 0); solid(10.8, 16.4, 10, 10.85, -131.4, -125.8, { r: 2.8, cx: 13.6, cz: -128.6 }); solid(13, 14.2, 10, 11.7, -129.2, -128);
  for (const [x, z] of [[-9.8, -124.6], [9.8, -124.6], [-18.6, -132], [17.6, -134], [37.8, -124.8], [55.4, -132.4], [77, -130]]) post(x, 10, z); barrel(29.6, 10, -134.6); barrel(-19.4, 10, -141.6);
  // ---- 第三層：往上的大階梯塌了，路分成左邊的教堂側巷、右邊的宅邸 ----
  { const g = 17, q = thru(27, -172, 19, 12.4, g, 8, 4, { st: 1, k: 1, m: 1, roof: 'hip' }); // 宅邸
    shelf(q.x0 + 7.4, g, q.z1 - .1, PI); shelf(q.x0 + 10.8, g, q.z1 - .1, PI); table(q.x0 + 5, g, q.z0 + 5.4, 1.9, .7); table(q.x1 - 2.6, g, q.z1 - 3, 1.2, .6); at(q.x0 + 6, g + .03, q.z0 + 5.4); box('cloth', -4.4, 4.4, 0, .03, -2.1, 2.1, { nb: 1 }); at(0, 0, 0); shelf(q.x1 - .1, q.Y, q.z1 - 2.4, -PI / 2); UPC.push([q.x1 - 1.4, q.Y, q.z1 - 5.4, -PI / 2]); }
  for (const [x, y, z, s, a] of [[-3.6, 17, -169.6, 1.9, .5], [2.4, 17, -170.2, 2.1, -.3], [5.4, 17, -168, 1.3, .9], [-5.6, 17, -167, 1.1, 1.3], [-.6, 17, -166.4, 1.4, .2], [3.4, 17, -164.6, .8, .7], [-2.6, 17, -163.4, .7, 1.1]]) chunk(x, y, z, s, a); at(0, 0, 0); for (let i = 0; i < 9; i++) { const w = 7 - i * .25 - rnd() * 1.6; box('pave', -w, w - rnd() * 1.4, 17, 17.2 + i * .2, -172, -165 - i * .62, { nb: 1, s: 3.8 }); }
  solid(-6.4, 6.4, 17, 17.9, -172, -167.4); solid(-6, 6, 17.9, 18.8, -172, -169.8);
  H(3, -21.4, -165.6, 14, 12, 3, g0(2), { roof: 'hip' }); H(0, 47.4, -165.6, 15, 12, 2, g0(2)); H(2, 65.6, -165.9, 17, 12, 3, g0(2)); H(1, 50, -152.4, 13, 7.4, 1, g0(2), { roof: 'flat' }); H(3, 69, -152, 15, 8, 2, g0(2)); 
  stairs(-38.4, -34.6, -172, -161.6, 17, 25, 'z', -1); slab(-41.7, -38.4, 17, 25, -172, -161.6, 'wall', 'pave', { b: .7 }); // 教堂側巷
  for (const [x, z] of [[-10.4, -148.6], [10.4, -148.6], [-11.6, -161], [14.8, -158], [-31.4, -158.6], [40, -157], [59, -157]]) post(x, 17, z); bowl(-31, 17, -148.8, 1.1); lamp(-31, 19.6, -148.8, 1, 0); drum(-36.6, 17, -149, .5, 3, .3);
  // ---- 第四層：王城腳下 ----
  H(1, 26, -189.8, 17, 11.6, 2, g0(3)); H(0, 45.4, -189.4, 15, 12, 3, g0(3), { roof: 'hip' }); H(2, 65, -189.6, 17, 11.6, 2, g0(3)); H(3, -23, -189.6, 14, 11.6, 2, g0(3)); H(1, 60, -177.6, 14, 7, 1, g0(3), { roof: 'flat' });
  for (const [x, z] of [[-10.6, -174.4], [10.6, -174.4], [-12.6, -183], [12.6, -183], [38, -179.6], [-33, -176], [-48, -187.4], [-80, -187.4]]) post(x, 25, z); statue('K', -40, 25, -189, 4.4, 2); statue('Q', -88, 25, -189, 4.4, 2); chunk(-6, 25, -173.6, .7, .4); chunk(5, 25, -173.4, .5, .8);
  // ---- 王城門前 ----
  for (const x of [-15.6, 15.6]) bowl(x, 34, -198.4, 1.3), lamp(x, 37, -198.4, 1.4, 0);
  UPC.push([39.2, 8.2, -119.2, 0], [-89.4, 3.2, -119.6 + 1.6, PI / 2 + .3]);
  setLO(1); setLK(1); style();
}
const g0 = i => ST[i][1];
