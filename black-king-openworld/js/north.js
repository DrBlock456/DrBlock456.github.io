// 北岸：齒輪古城的外觀（城樓、鐵門、崖頂出口）與門前的謎題「皇后不相見」
import * as T from './three.js?v=ea65960b';
import { scene, W, gm, lam, groundY, floorY, DYN } from './world.js?v=ea65960b';
import { G, S, clamp } from './state.js?v=ea65960b';
import * as F from './fx.js?v=ea65960b';
import { P } from './hero.js?v=ea65960b';
import { sfx } from './audio.js?v=ea65960b';
import { mouth } from './pit.js?v=ea65960b';
import { gear, gearR, meshRot, banner, windows, beamMat, iron as ironM } from './deco.js?v=ea65960b';
const { R } = F, V = T.Vector3, N = 5, CW = 2.1, BX = -222, BZ = -216, FIX = 2;
const cell = (i, j) => [BX + (i - 2) * CW, BZ + (j - 2) * CW];
let K, A, door, dk = 0, gears = [], qs = [], lines = [], red, tiles, tc = new T.Color(), root;
const ddyn = [];
// ---- 一塊塊大石磚，全部併成一次畫完 ----
export function masonry(list, geo = new T.BoxGeometry(1, 1, 1), tone = 1) {
  const mt = new T.MeshLambertMaterial({ map: K.rock(), normalMap: K.rockN() }); mt.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n{vec3 p_=instanceMatrix[3].xyz*vec3(7.13,3.71,5.17)+normal*2.3;vec2 f_=step(.5,fract(sin(vec2(p_.x+p_.y+p_.z,p_.x-p_.y*1.7+p_.z*.6))*437.5));vMapUv=mix(vMapUv,1.-vMapUv,f_);vNormalMapUv=vMapUv;}'); };
  const m = new T.InstancedMesh(geo, mt, list.length), M = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), up = new V(0, 1, 0), fw = new V(0, 0, 1), c = new T.Color(); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, ST = [0xb3aa93, 0xa39a84, 0xc0b79f, 0x958c78, 0x8a8270];
  list.forEach(([x, y, z, w, h, d, ry = 0, col, rz = 0], i) => { M.compose(new V(x, y, z), q.setFromAxisAngle(up, ry).multiply(q2.setFromAxisAngle(fw, rz)), new V(w, h, d)); m.setMatrixAt(i, M); m.setColorAt(i, c.setHex(col ?? ST[Math.floor(r() * 5)]).multiplyScalar((0.9 + r() * 0.2) * tone)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
// 一面有拱門的城樓：wd 半寬、ht 高、tw 塔半徑、th 塔高；正面朝 +z
// 拱門：起拱點高 3.05，內緣 2.12 × 1.89 的半橢圓，外緣再厚 1.28
const AY = 3.05, ix = y => y < AY ? 2.1 : y > AY + 1.89 ? 0 : 2.12 * Math.sqrt(1 - ((y - AY) / 1.89) ** 2), ox = y => y < AY ? 3.05 : y > AY + 3.15 ? 0 : 3.38 * Math.sqrt(1 - ((y - AY) / 3.15) ** 2);
const wedge = () => { const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 + 0.48 * p.getX(i))); g.computeVertexNormals(); return g; };
export function front(o, wd, ht, tw, th, bn, tone = 1) {
  const L = [], SL = [], AR = [], B = 1.55, H = 0.95; let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647, C1 = 0x9c8a68, C2 = 0x8a7a5c;
  for (let j = -4; j < Math.round(ht / H); j++) for (let x = -wd + (j & 1 ? 0 : B / 2); x <= wd; x += B) { const y = j * H + H / 2 - 0.3, yb = y - H / 2, xb = ix(yb) ? Math.min(2.5, (ix(yb) + ox(yb + H)) / 2) : 0, p = x - B * 0.49, q = x + B * 0.49; /* 碰到拱門的磚切齊，末端藏在拱石後面 */ for (let [a, b] of xb ? [[p, Math.min(q, -xb)], [Math.max(p, xb), q]] : [[p, q]]) { if (!tw) { a = Math.max(a, -wd); b = Math.min(b, wd); } if (b - a > 0.2) L.push([(a + b) / 2, y, r() * 0.12, b - a, H * 0.97, 2.4]); } }
  for (let j = 0; j < 4; j++) for (const q of [-1, 1]) for (const b of [0, 1]) { const w = (j ^ b) & 1 ? 1.3 : 1; L.push([q * (2.07 + b * 0.03 + w / 2), -0.3 + 0.8375 * (j + 0.5), b ? -0.3 : 1.04, w, 0.82, 1.36, 0, (j ^ b) & 1 ? C2 : C1]); }
  for (const b of [0, 1]) for (let i = 0; i < 11 + b; i++) { const a = Math.PI * (i + 0.5 - b * 0.5) / 11, k = !b && i === 5 ? 0.12 : 0; AR.push([Math.cos(a) * (2.76 + b * 0.03), AY + Math.sin(a) * (2.53 + k + b * 0.03), b ? -0.29 : 1.06 + (i & 1) * 0.025 + k * 0.6, 1.28 + k * 2, 0.745 + 0.055 * Math.sin(a), 1.36 + k, 0, i & 1 ? C2 : C1, a]); }
  for (let x = -wd; x <= wd; x += 1.9) L.push([x, ht + 0.35, 0.2, 1.15, 1.3, 2.6]); for (let x = -wd + 0.65; x < wd + 0.4; x += 1.9) L.push([Math.min(x, wd - 0.6), ht - 0.2, 0.35, 1.87, 0.4, 2.9]); for (let x = -wd + 1.6; x < wd - 1; x += 0.95) L.push([x, ht - 0.54, 1.5, 0.34, 0.28, 0.5, 0, C1]);
  for (const q of tw ? [-1, 1] : []) { const cx = q * (wd + tw * 0.75), n = Math.round(6.283 * tw / 1.5); for (let j = -5; j < Math.round(th / H); j++) for (let i = 0; i < n; i++) { const a = (i + (j & 1) * 0.5) / n * 6.2832, k = tw * (1 + 0.10 * clamp(1 - j / 5, 0, 1)); L.push([cx + Math.sin(a) * k, j * H + H / 2 - 0.3, 0.6 + Math.cos(a) * k, 6.283 * k / n * 1.0, H * 0.97, 0.9, a]); } for (let i = 0; i < n; i++) { const a = i / n * 6.2832; L.push([cx + Math.sin(a) * (tw + 0.25), th - 0.1, 0.6 + Math.cos(a) * (tw + 0.25), 6.283 * tw / n * 1.12, 0.6, 1.3, a]); if (i % 2) L.push([cx + Math.sin(a) * (tw + 0.35), th + 0.85, 0.6 + Math.cos(a) * (tw + 0.35), 6.283 * tw / n * 0.95, 1.3, 0.8, a]); }
    for (let j = 5; j < th / H - 2; j += 7) for (const a of [-0.9, 0, 0.9]) SL.push([cx + Math.sin(a) * (tw + 0.42), j * H + H, 0.6 + Math.cos(a) * (tw + 0.42), 0.86, 1.9, 0.4, a]); const cap = new T.Mesh(new T.CylinderGeometry(tw, tw, 0.4, 18), new T.MeshLambertMaterial({ color: 0x8a8270 })); cap.position.set(cx, th - 0.2, 0.6); o.add(cap); }
  o.add(masonry(L, undefined, tone), masonry(AR, wedge(), tone)); if (tw) o.add(windows(SL)); for (const q of bn ? [-1, 1] : []) banner(o, q * bn[0], bn[1], 1.66, bn[2], bn[3], 0.45);
}
function solid(m, wd, tw) { const c = Math.cos(m.ry), s = Math.sin(m.ry), put = (x, z, r, h) => DYN.push({ x: m.x + x * c + z * s, z: m.z - x * s + z * c, r, h, on: true }), y = m.y; for (const q of [-1, 1]) { for (let x = 3.25; x < wd; x += 1.7) put(q * x, 0, 1.2, y + 17); put(q * (wd + tw * 0.75), 0.6, tw + 0.4, y + 26); } }
export function buildNorth(h) {
  K = h; A = h.A; const g = mouth('gate'), t = mouth('top');
  { const o = root = new T.Group(); o.position.set(g.x, g.y, g.z); g.ry = 0; front(o, 9.5, 15.2, 4, 25, [5.9, 6.5, 1.5, 3.7]); solid(g, 9.5, 4);
    // 五個齒輪真的咬在一起轉：[齒數, 接在哪一個旁邊, 方向（度）]
    const Q = []; for (const [n, a, d] of [[16], [12, 0, 200], [11, 0, 340], [7, 1, 110.3], [8, 2, 69.7]]) { const m = gear(n, 0.7, Q.length ? Q[a].k + 1 : 1), q = { n, m, x: 0, y: 11.15, r: 0, k: Q.length ? Q[a].k + 1 : 1 }; if (Q.length) { const f = d * Math.PI / 180, l = gearR(n) + gearR(Q[a].n); q.x = Q[a].x + Math.cos(f) * l; q.y = Q[a].y + Math.sin(f) * l; q.r = meshRot(Q[a].n, Q[a].r, n, f); } m.position.set(q.x, q.y, 1.78); m.rotation.z = q.r; o.add(m); Q.push(q); gears.push([m, (q.k & 1 ? -1 : 1) * 5.2 / n]); }
    door = new T.Group(); for (let i = -3; i <= 3; i++) K.box(door, ironM, i * 0.62, 2.5, 0, 0.16, 5.4, 0.16); for (let j = 0; j < 5; j++) K.box(door, ironM, 0, 0.5 + j * 1.0, 0, 4.2, 0.14, 0.12); door.position.set(0, 0, 0.75); o.add(door); const nm = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), K.glyph('古')); nm.position.set(0, 7.13, 1.62); K.box(o, K.wood(0x5c4024), 0, 7.13, 1.5, 1.3, 1.3, 0.2); o.add(nm); scene.add(o); K.all.push(o); for (const x of [-1.6, -0.55, 0.55, 1.6]) { const d = { x: g.x + x, z: g.z + 0.6, r: 0.75, h: 99, on: true }; DYN.push(d); ddyn.push(d); } }
  { const o = new T.Group(); o.position.set(t.x, t.y, t.z); t.ry = Math.PI; o.rotation.y = Math.PI; front(o, 5.6, 10.6, 2.3, 13.4, [4, 6.2, 1, 3]); solid(t, 5.6, 2.3); const m = gear(7, 0.5, 0); m.position.set(0, 8.17, 1.7); o.add(m); gears.push([m, 0.5]); scene.add(o); K.all.push(o); }
  // 棋盤
  { const o = new T.Group(), M = new T.Matrix4(); o.position.set(BX, groundY(BX, BZ), BZ); tiles = new T.InstancedMesh(new T.BoxGeometry(CW * 0.965, 0.5, CW * 0.965), K.RK(0xffffff, 0.02, 0), 25); for (let i = 0; i < 25; i++) { tiles.setMatrixAt(i, M.makeTranslation((i % 5 - 2) * CW, -0.19, (Math.floor(i / 5) - 2) * CW)); tiles.setColorAt(i, tc.setHex((i & 1) ? 0x6a5c4c : 0xd6c8a6)); } tiles.receiveShadow = true; o.add(tiles); const e = 2.5 * CW + 0.35, b = K.RK(0x8a7d6a, 0.02, 0); for (const [x, z, w, d] of [[0, e, e * 2 + 0.7, 0.6], [0, -e, e * 2 + 0.7, 0.6], [e, 0, 0.6, e * 2 - 0.5], [-e, 0, 0.6, e * 2 - 0.5]]) K.box(o, b, x, -0.72, z, w, 1.6, d); scene.add(o); K.all.push(o); }
  red = beamMat([1, 0.16, 0.07], [1, 0.62, 0.42], 0.9); for (let i = 0; i < 10; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 4), red); m.visible = m.frustumCulled = false; m.renderOrder = 4; scene.add(m); lines.push(m); }
  for (let n = 0; n < 5; n++) { const mt = new T.MeshLambertMaterial({ map: lam('queen').map, color: n ? 0xb5ab95 : 0x8f8774 }), m = new T.Mesh(gm('queen'), mt); m.castShadow = true; m.scale.setScalar(0.0135); scene.add(m); const d = { x: 0, z: 0, r: 0.55, h: 99, on: false }; DYN.push(d); const q = { m, mt, d, c: n ? null : [FIX, FIX], n, x: 0, z: 0, k: 1 }; const [x, z] = home(q); q.x = x; q.z = z; qs.push(q); }
  const sx = BX + 8.2, sz = BZ + 5.6; K.stone(sx, sz, 0.35, '后'); K.it({ x: sx, z: sz, r: 3, t: '看石碑', act: read });
  K.it({ get x() { return here()[0]; }, get z() { return here()[1]; }, r: 1.7, on: () => ready() && at() !== null && !(at()[0] === FIX && at()[1] === FIX), get t() { const c = at(); return c && who(c) ? '收回皇后像' : `擺上皇后像（還有 ${qs.filter(q => !q.c).length} 座）`; }, act: use });
}
const home = q => q.c ? cell(...q.c) : [BX - 7.6, BZ - 4.2 + (q.n - 1) * 2.1], ready = () => S.camps.town && !S.pz.queen && S.stage > 4;
const at = () => { for (const q of qs) if (q.n && q.c && Math.hypot(P.x - q.x, P.z - q.z) < 1.4) return q.c; const i = Math.round((P.x - BX) / CW) + 2, j = Math.round((P.z - BZ) / CW) + 2; return i < 0 || j < 0 || i > 4 || j > 4 || Math.abs(P.y - groundY(BX, BZ)) > 1.5 ? null : [i, j]; }, here = () => { const c = at(); return c ? cell(...c) : [BX, BZ]; }, who = c => qs.find(q => q.c && q.c[0] === c[0] && q.c[1] === c[1]);
const SOL = [3, 0, 2, 4, 1], PIC = () => '<span style="display:inline-grid;grid-template-columns:repeat(5,28px);gap:3px;margin-top:8px">' + Array.from({ length: 25 }, (_, n) => { const i = n % 5, j = Math.floor(n / 5), q = SOL[i] === j; return `<i style="height:28px;line-height:28px;text-align:center;font-style:normal;background:${q ? '#d9a441' : (n & 1) ? '#4a4038' : '#7a6e5c'};color:#1a120a">${q ? '后' : ''}</i>`; }).join('') + '</span><br>（上面是古城的鐵門）';
const read = () => K.sign('皇后不相見', ['古城的鐵門連著這塊棋盤。五座皇后像都站上去、誰也看不到誰，門就會升起。', '皇后看得到<b>直線、橫線和斜線</b>上的每一格。互相看得到的兩座，中間會亮起<b>紅線</b>。', '正中央那一座推不動。其他四座，<b>站到格子上就能擺</b>，站回去可以收。', ...(S.camps.town ? [] : ['<b>有四座皇后像不見了。白棋把它們搬進了東邊的城下町，先去奪回來。</b>'])], 'queen', '照圖擺：<br>' + PIC());
const see = (a, b) => a[0] === b[0] || a[1] === b[1] || Math.abs(a[0] - b[0]) === Math.abs(a[1] - b[1]);
const clash = () => { const l = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (qs[i].c && qs[j].c && see(qs[i].c, qs[j].c)) l.push([qs[i], qs[j]]); return l; };
function use() {
  const c = at(); if (!c) return; const o = who(c); if (o) { if (o.n) { o.c = null; o.k = 0; sfx('gate2'); } return; } const q = qs.find(q => !q.c); if (!q) return; q.c = c; q.k = 0; sfx('gate2'); const [x, z] = cell(...c);
  // 皇后像落在腳下，往後退一步讓出位子
  const a = P.yaw; P.vx -= Math.sin(a) * 7; P.vz -= Math.cos(a) * 7; const l = clash(); if (qs.every(q => q.c)) { if (l.length) { sfx('no'); K.fail('queen'); G.toast('還有皇后互相看得到，門沒有動'); } else win(); } void x; void z;
}
function win() { S.pz.queen = 1; sfx('win'); A.area('皇后不相見　解開'); G.toast('齒輪開始轉動，古城的鐵門升起來了'); for (const d of ddyn) d.on = false; sfx('gate2'); G.shake = Math.max(G.shake, 0.5); A.opened('gear'); }
export const syncNorth = () => { dk = S.pz.queen ? 1 : 0; for (const d of ddyn) d.on = !dk; for (const q of qs) { q.c = q.n ? (dk ? [[0, 3], [1, 0], [3, 4], [4, 1]][q.n - 1] : null) : [FIX, FIX]; [q.x, q.z] = home(q); q.k = 1; } };
export const northPos = () => !S.camps.town ? null : !S.pz.queen ? [BX, BZ] : [mouth('gate').x, mouth('gate').z];
export const northText = () => !S.camps.town ? '往東奪回城下町，拿回四座皇后像' : !S.pz.queen ? '在古城門前的棋盤上，擺好五座皇后' : '走進齒輪古城，一路往上爬到王城';
export function stepNorth(dt) {
  if (!root || Math.hypot(P.x - BX, P.z - BZ) > 190) { for (const l of lines) l.visible = false; for (const q of qs) q.m.visible = false; return; }
  for (const [g, s] of gears) g.rotation.z += s * dt * (S.pz.queen ? 1 : 0); if (S.pz.queen && dk < 1) { dk = Math.min(1, dk + dt * 0.4); G.shake = Math.max(G.shake, 0.12); } door.position.y = dk * dk * (3 - 2 * dk) * 5.2; door.visible = dk < 1;
  const l = S.pz.queen ? [] : clash(), y0 = groundY(BX, BZ) + 0.06; qs.forEach(q => { const on = q.n === 0 || S.camps.town || S.pz.queen; q.m.visible = on; const [x, z] = home(q); q.k = Math.min(1, q.k + dt * 2.2); const u = q.k * q.k * (3 - 2 * q.k); if (q.k >= 1) { q.x = x; q.z = z; } const X = q.x + (x - q.x) * u, Z = q.z + (z - q.z) * u; q.m.position.set(X, (q.c ? y0 : groundY(X, Z)) + Math.sin(u * Math.PI) * 2.2, Z); q.d.x = x; q.d.z = z; q.d.on = on && q.k > 0.75; const b = l.some(p => p.includes(q)); q.mt.emissive.setRGB(b ? 0.35 + 0.1 * Math.sin(G.time * 6) : S.pz.queen ? 0.12 : 0, S.pz.queen ? 0.08 : 0, 0); });
  lines.forEach((m, i) => { const p = l[i]; m.visible = !!p; if (!p) return; const [a, b] = [home(p[0]), home(p[1])], dx = b[0] - a[0], dz = b[1] - a[1]; m.position.set((a[0] + b[0]) / 2, y0 + 0.45, (a[1] + b[1]) / 2); m.scale.z = Math.hypot(dx, dz); m.rotation.y = Math.atan2(dx, dz); }); red.uniforms.uO.value = 0.75 + 0.25 * Math.sin(G.time * 6);
}
