// 蒼月鏡廊門前：謎題「鏡中棋盤」、正中央會說真話的大鏡子，以及通往鏡面的石階
import * as T from './three.js?v=b4872b1b';
import { scene, W, gm, lam, DYN, stamp } from './world.js?v=b4872b1b';
import { G, S, clamp } from './state.js?v=b4872b1b';
import * as F from './fx.js?v=b4872b1b';
import { P } from './hero.js?v=b4872b1b';
import { sfx } from './audio.js?v=b4872b1b';
import { mouth, GAL, ARCH } from './pit.js?v=b4872b1b';
import { archGeo, archFrame, reflMat, MU } from './moon.js?v=b4872b1b';
import { D } from './dungeon.js?v=b4872b1b';
import { masonry } from './north.js?v=b4872b1b';
const { R } = F, V = T.Vector3, CW = 2.1, NX = 5, NZ = 4, BX = GAL[0], BZ = -567, Y = 79.0, MZ = GAL[2], ease = u => u * u * (3 - 2 * u);
const cell = (i, j) => [BX + (i - (NX - 1) / 2) * CW, BZ + (j - (NZ - 1) / 2) * CW];   // 第 0 排最靠近鏡子
// 模型、名字、圖示、開始的格子、鏡中的格子、從哪一邊看得到（-1 西邊、1 東邊）
const SET = [['queen', '皇后', '♛', 1, 2, 3, 1, -1, 0.0205], ['knightB', '騎士', '♞', 0, 0, 4, 2, -1, 0.0205], ['pawnB', '小兵', '♟', 4, 3, 2, 0, -1, 0.0185], ['rook', '城堡', '♜', 3, 3, 0, 1, 1, 0.0205], ['bishopB', '主教', '♝', 2, 1, 1, 3, 1, 0.0205]];
let K, A, root, ps = [], sel = null, hot = [], glass, glow, gm_, rt, step_ = 0, gl = [0, 0], won = 0, door, busy = 0, at = -9, n = 0;
const near = () => { let b = null, d = 1.8; for (const q of ps) { const l = Math.hypot(P.x - q.x, P.z - q.z); if (l < d) { d = l; b = q; } } return b; };
const here = () => { const i = Math.round((P.x - BX) / CW + (NX - 1) / 2), j = Math.round((P.z - BZ) / CW + (NZ - 1) / 2); return i >= 0 && j >= 0 && i < NX && j < NZ && !ps.some(q => q.i === i && q.j === j) ? [i, j] : null; };
const ready = () => S.stage > 10 && !S.pz.mirror && !busy && !W.void && !D.k;
const reset = () => { ps.forEach((q, k) => { const s = SET[k], o = S.pz.mirror ? 5 : 3; q.i = s[o]; q.j = s[o + 1]; [q.x, q.z] = cell(q.i, q.j); q.k = 1; }); sel = null; };
// 人站在鏡子的斜前方，鏡框才會亮，鏡中才看得到棋子該站的位置
const angle = s => { const dx = P.x - BX, dz = P.z - MZ, r = Math.hypot(dx, dz), a = Math.atan2(dx, dz) * s; return S.stage > 10 && !S.pz.mirror && r > 3 && r < 34 && a > 0.2 && a < 0.62 ? 1 : 0; };
const PIC = a => '<span style="display:inline-grid;grid-template-columns:repeat(5,38px);margin-top:8px;border:2px solid #8a6a34">' + Array.from({ length: NX * NZ }, (_, k) => { const i = k % NX, j = k / NX | 0, p = SET.find((s, n) => a ? s[5] === i && s[6] === j : ps[n].i === i && ps[n].j === j); return `<i style="height:38px;line-height:38px;font-size:27px;text-align:center;font-style:normal;background:${(i + j) & 1 ? '#8fa0c4' : '#45557f'};color:#0b0e18;text-shadow:0 0 2px #dbe6ff">${p ? p[2] : ''}</i>`; }).join('') + '</span><br>（上面是鏡子）';
const read = () => K.sign('鏡中棋盤', ['鏡子裡的棋，和地上的棋站在不同的格子。<b>把地上的棋擺成鏡中的樣子</b>，鏡子就會打開。', '從正面看，鏡子只會照出現在的模樣。<b>往旁邊走，從斜斜的角度看過去</b>，鏡框發亮的時候，鏡中發光的棋子才是真話。東邊和西邊看到的不一樣。', '鏡子裡離鏡面近的，在地上也離鏡子近。站到棋子旁邊拿起來，再站到空格上放下。<br>' + PIC()], 'mirror', '擺成這樣：<br>' + PIC(1));
async function win() {
  busy = 1; S.pz.mirror = 1; sel = null; sfx('charge'); G.toast('鏡裡鏡外，一模一樣'); await new Promise(r => setTimeout(r, 1500)); sfx('win'); G.shake = 0.5; F.flash(BX, Y + 5, MZ + 1.5, 6, [0.7, 0.85, 1], 0.5); for (let i = 0; i < 6; i++) F.spark(BX + R(-3.6, 3.6), Y + R(1, 11), MZ + 0.4, 14, [0.7, 0.88, 1], 5, { l: 1.6, g: 2 }); A.area('鏡中棋盤　解開'); setTimeout(() => G.toast('鏡面像水一樣化開了，走進去就是蒼月鏡廊'), 1600); busy = 0; A.opened('mirror');
}
export function buildMirror(h) {
  K = h; A = h.A; root = new T.Group(); root.position.set(BX, Y, BZ); scene.add(root); (K.all || []).push(Object.assign(root, { userData: { x: BX, z: BZ, far: 1 } }));
  // 棋盤：月白與深藍的石板浮在水面上，外圈鑲銀邊
  const M = new T.Matrix4(), c = new T.Color(), tl = new T.InstancedMesh(new T.BoxGeometry(CW * 0.965, 0.34, CW * 0.965), K.RK(0xffffff, 0.02, 0), NX * NZ); for (let k = 0; k < NX * NZ; k++) { const i = k % NX, j = k / NX | 0, [x, z] = cell(i, j); tl.setMatrixAt(k, M.makeTranslation(x - BX, -0.17, z - BZ)); tl.setColorAt(k, c.setHex((i + j) & 1 ? 0xdfe6f2 : 0x4a5d94)); } tl.receiveShadow = true; tl.computeBoundingSphere(); root.add(tl);
  const ex = NX * CW / 2 + 0.16, ez = NZ * CW / 2 + 0.16, B = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) B.push([(i - 4) * (ex * 2 + 0.32) / 9, -0.2, s * ez, (ex * 2 + 0.32) / 9 - 0.015, 0.44, 0.34]); for (let i = 0; i < 7; i++) B.push([s * ex, -0.2, (i - 3) * (ez * 2 - 0.34) / 7, 0.34, 0.44, (ez * 2 - 0.34) / 7 - 0.015]); } root.add(masonry(B, undefined, 2.1)); const bd = new T.Mesh(new T.BoxGeometry(ex * 2, 0.16, ez * 2), K.RK(0x2c3450, 0.02, 0)); bd.position.y = -0.22; root.add(bd);
  for (const s of SET) { const mt = (s[0] === 'queen' || s[0] === 'rook' ? lam(s[0], { k: 'B', m: s[0] === 'queen' ? { color: 0x86709a, emissive: 0x1a0a24 } : { color: 0x5c5666 } }) : lam(s[0])).clone(), g = new T.Group(), m = new T.Mesh(gm(s[0]), mt); mt.emissive.setHex(0); m.castShadow = true; g.add(m); g.scale.setScalar(s[8]); g.rotation.y = Math.PI; scene.add(g); const d = { x: 0, z: 0, r: 0.6, h: Y + 2.2, on: false }; DYN.push(d); ps.push({ s, m: g, mt, d, k: 1, x: 0, z: 0, i: 0, j: 0 }); }
  const hm = new T.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), hg = new T.PlaneGeometry(CW * 0.86, CW * 0.86).rotateX(-Math.PI / 2); for (let i = 0; i < NX * NZ - SET.length; i++) { const m = new T.Mesh(hg, hm); m.visible = false; m.renderOrder = 3; scene.add(m); hot.push(m); }
  // 三級石階，從平台走上鏡框的門檻
  const L = [[78.72, -577.75, 0.6], [79.02, -578.3, 0.6], [79.32, -578.85, 0.6], [79.6, -579.95, 1.7]]; { const B = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (const [y, z, d] of L) for (let x = -3.8, w; x < 3.79; x += w) { w = Math.min(1.2 + r() * 0.7, 3.8 - x); if (3.8 - x - w < 0.6) w = 3.8 - x; B.push([BX + x + w / 2, (y + 77.9) / 2, z, w - 0.015, y - 77.9, d]); } scene.add(masonry(B, undefined, 1.75)); } L.forEach(([y, z]) => K.box(scene, K.RK(0xb89a54, 0.02, 0), BX, y - 0.045, z + (z < -579 ? 0.86 : 0.31), 7.5, 0.05, 0.03));
  // 鏡面與發亮的邊
  rt = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType }); gm_ = reflMat(rt.texture, 1); glass = new T.Mesh(archGeo(ARCH.w, ARCH.y0, ARCH.y1), gm_); glass.position.set(GAL[0], GAL[1], MZ); scene.add(glass);
  glow = new T.Mesh(archFrame(ARCH.w - 0.34, ARCH.y0 - 0.05, ARCH.y1 - 0.36, 0.13, 0.06), new T.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })); glow.position.set(GAL[0], GAL[1], MZ + 0.08); scene.add(glow);
  door = { x: BX, z: MZ - 0.3, r: 4.4, hx: 4.4, hz: 0.35, h: 99, on: true }; DYN.push(door); for (const s of [-1, 1]) DYN.push({ x: BX + s * 4.75, z: MZ - 0.1, r: 0.8, hx: 0.6, hz: 1.2, h: 99, on: true });
  mouth('glass').shut = () => !S.pz.mirror || !D.has('mirror');
  const sx = BX + 8.4, sz = -560.6; K.stone(sx, sz, -0.35, '鏡'); K.it({ x: sx, z: sz, r: 3, t: '看石碑', act: read });
  K.it({ get x() { return P.x; }, get z() { return P.z; }, r: 1, on: () => ready() && !!(sel && here() || near()), get t() { if (sel && here()) return `把黑${sel.s[1]}放在這一格`; const q = near(); return q === sel ? '放回去' : `拿起黑${q.s[1]}`; }, act() {
    const m = sel && here(); if (!m) { const q = near(); sel = q === sel ? null : q; sfx('ui'); return; } const q = sel, a = P.yaw; q.x = q.m.position.x; q.z = q.m.position.z; [q.i, q.j] = m; q.k = 0; sel = null; P.vx -= Math.sin(a) * 7; P.vz -= Math.cos(a) * 7; sfx('gate2'); if (ps.every(p => p.i === p.s[5] && p.j === p.s[6])) return void win(); if (++step_ % 7 === 0) K.fail('mirror');
  } });
}
// 平台的高度圖要等王宮的地形載入後才改
export const sill = () => { stamp(BX - ex_(), BX + ex_(), BZ - ez_(), BZ + ez_(), () => Y); stamp(BX - 3.8, BX + 3.8, MZ - 1.6, -577.4, (x, z) => z < -579.1 ? 79.6 : z < -578.55 ? 79.32 : z < -578 ? 79.02 : 78.72); };
const ex_ = () => NX * CW / 2 + 0.3, ez_ = () => NZ * CW / 2 + 0.3;
export function syncMirror() { won = S.pz.mirror ? 1 : 0; busy = 0; reset(); }
export function stepMirror(dt) {
  const on = W.pal && !W.void; root.visible = glass.visible = on; if (Math.hypot(P.x - BX, P.z - BZ) > 190 || !on) { for (const q of ps) { q.m.visible = on; q.d.on = on; } door.on = on && mouth('glass').shut(); glow.visible = false; hot.forEach(m => { m.visible = false; }); if (on) pose(); return; }
  for (const q of ps) q.k = Math.min(1, q.k + dt * 2); for (const s of [0, 1]) { const v = angle(s ? 1 : -1); if (v && gl[s] < 0.02) sfx('quest'); gl[s] = clamp(gl[s] + (v ? dt * 1.8 : -dt * 2.4), 0, 1); } if (S.pz.mirror && !busy) won = Math.min(1, won + dt * 0.7);
  door.on = mouth('glass').shut(); const g = Math.max(gl[0], gl[1]), w = busy ? 1 : S.pz.mirror ? 1 - won : 0; glow.visible = g > 0 || w > 0; glow.material.opacity = Math.max(g * (0.75 + 0.2 * Math.sin(G.time * 3)), w); gm_.uniforms.gl.value = Math.max(g * 0.05, busy ? 0.5 : 0, S.pz.mirror ? 0.35 : 0); glass.visible = door.on; MU.uT.value = G.time;
  if (g > 0.5 && Math.random() < dt * 9) { const a = R(-1, 1); F.glow.add({ x: BX + a * 4.1, y: GAL[1] + R(0.5, 10), z: MZ + 0.3, vy: 0.5, s: 0.07, l: 1.3, c: [0.7, 0.88, 1] }); } pose();
}
function pose() {
  for (const q of ps) { const [x, z] = cell(q.i, q.j), e = ease(q.k); q.m.visible = true; q.m.position.set(q.x + (x - q.x) * e, Y + Math.sin(e * Math.PI) * 0.4 + (q === sel ? 0.35 + 0.06 * Math.sin(G.time * 4) : 0), q.z + (z - q.z) * e); if (q.k >= 1) { q.x = x; q.z = z; } q.d.x = x; q.d.z = z; q.d.on = q.k > 0.8; const cd = Math.hypot(G.cam.position.x - q.m.position.x, G.cam.position.z - q.m.position.z), op = cd > 2.9; q.m.visible = op; const a = q === sel ? 0.3 + 0.1 * Math.sin(G.time * 6) : busy ? 0.35 : 0; q.mt.emissive.setRGB(a * 0.45, a * 0.75, a * 1.1); }
  let n = 0; if (sel && ready()) for (let k = 0; k < NX * NZ; k++) { const i = k % NX, j = k / NX | 0; if (ps.some(q => q.i === i && q.j === j) || !hot[n]) continue; const [x, z] = cell(i, j); hot[n].position.set(x, Y + 0.02, z); hot[n++].visible = true; } for (; n < hot.length; n++) hot[n].visible = false; hot[0].material.opacity = 0.34 + 0.12 * Math.sin(G.time * 5);
}
// ---- 倒影：從鏡子後面看一次外面的世界 ----
const vc = new T.PerspectiveCamera(), cl = new T.Plane(), c4 = new T.Vector4(), q4 = new T.Vector4(), f1 = new T.Frustum(), m1 = new T.Matrix4(), v1 = new V(), nz = new V(0, 0, 1), pt = new V(BX, 0, MZ + 0.02);
export function reflectOut(ren, cam, lv, world) {
  if (!glass || !glass.visible || !door.on || cam.position.z < MZ + 0.1 || Math.hypot(cam.position.x - BX, cam.position.z - MZ) > 60) return; f1.setFromProjectionMatrix(m1.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!f1.intersectsObject(glass)) return; n++; const far = Math.hypot(cam.position.x - BX, cam.position.z - MZ) > 38; if (n % (lv < 2 ? 3 : far ? 3 : lv < 4 ? 2 : 1) && G.time - at < 0.3) return; at = G.time;
  const h = Math.round((lv > 3 ? 760 : lv > 1 ? 520 : 340) / 8) * 8, w = Math.round(h * clamp(cam.aspect, 0.6, 2.2) / 8) * 8; if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  vc.position.copy(cam.position); vc.position.z = 2 * pt.z - cam.position.z; v1.set(0, 0, -1).transformDirection(cam.matrixWorld); v1.z *= -1; vc.up.set(0, 1, 0).transformDirection(cam.matrixWorld); vc.up.z *= -1; vc.lookAt(v1.add(vc.position)); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
  gm_.uniforms.tm.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  cl.setFromNormalAndCoplanarPoint(nz, pt).applyMatrix4(vc.matrixWorldInverse); c4.set(cl.normal.x, cl.normal.y, cl.normal.z, cl.constant); const e = vc.projectionMatrix.elements; q4.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c4.multiplyScalar(2 / c4.dot(q4)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1; e[14] = c4.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
  // 角度對的時候，只留下說真話的那幾枚，擺在它們該站的格子上
  const k = gl[0] > 0.45 ? 0 : gl[1] > 0.45 ? 1 : -1, keep = ps.map(q => [q.m.position.x, q.m.position.y, q.m.position.z, q.mt.emissive.getHex(), q.m.visible]), hv = hot.map(m => m.visible); hot.forEach(m => { m.visible = false; }); let n_ = 0; const op = hot[0].material.opacity; if (k >= 0) hot[0].material.opacity = 0.75; else for (const q of ps) q.m.visible = true; if (k >= 0) ps.forEach(q => { q.m.visible = q.s[7] === (k ? 1 : -1); const [x, z] = cell(q.s[5], q.s[6]); q.m.position.set(x, Y, z); q.mt.emissive.setRGB(0.025, 0.055, 0.1); const o = hot[n_++]; o.visible = q.m.visible; o.position.set(x, Y + 0.02, z); });
  glass.visible = glow.visible = false; const sm = ren.shadowMap, su = sm.needsUpdate, sa = sm.autoUpdate, t0 = ren.getRenderTarget(); sm.needsUpdate = sm.autoUpdate = false; ren.setRenderTarget(rt); ren.clear(); world(ren, vc); ren.setRenderTarget(t0); sm.needsUpdate = su; sm.autoUpdate = sa; glass.visible = true; glow.visible = glow.material.opacity > 0.01;
  ps.forEach((q, i) => { q.m.visible = keep[i][4]; q.m.position.set(...keep[i].slice(0, 3)); q.mt.emissive.setHex(keep[i][3]); }); hot.forEach((m, i) => { m.visible = hv[i]; }); hot[0].material.opacity = op; gm_.uniforms.on.value = 1;
}
export const mg = { get ps() { return ps; }, SET, cell, get gl() { return gl; }, get sel() { return sel; } };
