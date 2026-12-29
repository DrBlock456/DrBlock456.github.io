// 古老的升降機：石盤真的從地面沉進地底。上半段在大世界的石井裡，走到完全封閉的地方才接到永夜之都，接縫前後是同一座井
import * as T from './three.js?v=9f01ff2f';
import { scene as WS_, floorY, DYN, W } from './world.js?v=9f01ff2f';
import { G } from './state.js?v=9f01ff2f'; import * as F from './vfx.js?v=9f01ff2f'; import { sfx } from './audio.js?v=9f01ff2f';
import * as Hero from './hero.js?v=9f01ff2f'; import { mesh } from './wild.js?v=9f01ff2f'; import { NIGHT, LFT } from './pit.js?v=9f01ff2f';
import { skin } from './dun/night_skin.js?v=9f01ff2f'; import { PARS, SKIN, loadSkin } from './skin.js?v=9f01ff2f';
const { P, cam } = Hero, { sin, cos, min, max, abs, hypot, exp, sqrt, PI } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// s＝離地面多深；永夜之都的高度＝NT－s
export const NT = 230, END = NT - 14.2, SWAP = 26, OPEN = 62, AX = [0, 134], R0 = 4.4, RW = 4.72;
const DAY = { value: new T.Color(1, 1, 1) }, SKYM = new T.MeshBasicMaterial({ fog: false }), ST = {}, stone = c => ST[c] ??= skin(new T.MeshLambertMaterial({ color: 0xffffff }), 'trim', { c: c === 0x67728e ? [.20, .22, .27] : [.13, .145, .185], local: 1 });
const GOLD = skin(new T.MeshLambertMaterial({ color: 0xffffff }), 'metal', { c: [.42, .25, .075], local: 1, gl: 1, rf: 2 }), GEM = new T.MeshBasicMaterial({ color: new T.Color(0.7, 1.3, 2.4) }), STAR = new T.MeshBasicMaterial({ color: new T.Color(0.8, 1.5, 2.8), fog: false });
// ---- 石井 ----
let shG = null, shM = null, lamps = [];
const RAIL = [0, 1, 2, 3].map(i => PI / 8 + i * PI / 2);
export function shaft() {
  if (!shG) {
    for (let i = 0; i < 9; i++) for (const e of [0, 1]) lamps.push([5.2 + i * 6.8, i * 1.9 + e * PI + 0.6]);
    // 剖面：平的井壁，每 6.8 公尺一圈突出的石箍
    const seg = []; let a = 0; for (let i = 0; i < 10; i++) { const b = min(OPEN, 1.6 + i * 6.8); for (let s = a; s < b - 0.01; s += 0.75) seg.push([RW, s, RW, min(b, s + 0.75), 1]); if (b >= OPEN) break; seg.push([RW, b, 4.52, b + 0.12, 1.5], [4.52, b + 0.12, 4.52, b + 0.62, 1.15], [4.52, b + 0.62, RW, b + 0.74, 0.35]); a = b + 0.74; }
    const p = [], u = [], c = [], y = [], ix = [], N = 64; let k = 0;
    for (const [r0, s0, r1, s1, f] of seg) { for (const [r, s] of [[r0, s0], [r1, s1]]) for (let i = 0; i <= N; i++) { const A = i / N * PI * 2, x = sin(A) * r, z = cos(A) * r; let l = 0; for (const [ls, la] of lamps) { const q = (x - sin(la) * 4.5) ** 2 + (z - cos(la) * 4.5) ** 2 + (s - ls) ** 2; l += 1.5 / (1 + q * 0.55); } p.push(x, -s, z); u.push(i / N * 7, -s / 4.2); c.push((0.030 + l * 0.34) * f, (0.046 + l * 0.62) * f, (0.085 + l * 1.25) * f); y.push(exp(-s / 6) * f * (0.75 + 0.25 * sin(A))); } for (let i = 0; i < N; i++) { const q = k + i, o = q + N + 1; ix.push(q, q + 1, o, q + 1, o + 1, o); } k += (N + 1) * 2; }
    shG = new T.BufferGeometry(); shG.setAttribute('position', new T.Float32BufferAttribute(p, 3)); shG.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); shG.setAttribute('color', new T.Float32BufferAttribute(c, 3)); shG.setAttribute('dy', new T.Float32BufferAttribute(y, 1)); shG.setIndex(ix);
    shM = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }); shM.defines = { USE_UV: '' }; shM.onBeforeCompile = s => { Object.assign(s.uniforms, { uK: SKIN.k, uKn: SKIN.kn, uKg: { value: new T.Vector3(1, 0, 1) }, uKq: SKIN.q, uKb: SKIN.b }); s.fragmentShader = s.fragmentShader.replace('void main() {', PARS + 'void main() {').replace('#include <color_fragment>', `vec2 p_=vUv*vec2(4.237,4.2);kA=dFdx(p_);kB=dFdy(p_);vec2 cs_=vec2(1.648,.84),g_=p_/cs_;g_.x+=.5*mod(floor(g_.y),2.);vec2 id_=floor(g_);vec3 c_=vec3(.105,.112,.130),h_=kh(vec3(mod(id_.x,18.)+11.5,id_.y+97.5,3.));kBlock(g_-id_,cs_,h_,kA,kB,1.,c_);vec2 e_=min(g_-id_,1.-g_+id_)*cs_;c_*=1.-.6*(1.-smoothstep(.012,.05,min(e_.x,e_.y)));float n_=texture2D(uKn,vUv*vec2(1.,.13)).r;c_*=(.62+.76*n_)*(.80+.42*fract(h_.x*5.))*clamp(1.+kN.y*.75+kN.x*.35,.3,1.9);diffuseColor.rgb*=c_;\n#include <color_fragment>`); s.uniforms.uDay = DAY; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dy;uniform vec3 uDay;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb+=uDay*dy;'); };
  }
  const g = new T.Group(), m = new T.Mesh(shG, shM); m.castShadow = true; g.add(m);
  // 四道導軌和壁龕裡的星石
  for (const a of RAIL) { const r = mesh(new T.BoxGeometry(0.22, OPEN - 0.3, 0.20), GR(), g, sin(a) * 4.52, -OPEN / 2 - 0.15, cos(a) * 4.52, 0, a, 0); r.castShadow = false; }
  for (const [s, a] of lamps) { const l = mesh(new T.OctahedronGeometry(0.15).scale(1, 1.7, 1), STAR, g, sin(a) * 4.50, -s, cos(a) * 4.50, 0, a, 0); l.castShadow = false; const b = mesh(new T.CylinderGeometry(0.20, 0.10, 0.16, 8), GR(), g, sin(a) * 4.52, -s - 0.34, cos(a) * 4.52); b.castShadow = false; }
  return g;
}
let gr_ = null; const GR = () => gr_ ??= new T.MeshBasicMaterial({ color: 0x5a4a34, fog: false });
// ---- 會動的石盤：上面嵌著金線和八角星，底下是一整塊收窄的石頭 ----
export function disc() {
  const g = new T.Group(), a = stone(0x67728e), b = stone(0x4c5670); mesh(new T.CylinderGeometry(R0, R0, 0.42, 64), b, g, 0, -0.21, 0); mesh(new T.CylinderGeometry(4.1, 1.5, 1.5, 32), b, g, 0, -1.15, 0); mesh(new T.CylinderGeometry(4.12, 4.12, 0.05, 56), a, g, 0, 0.005, 0);
  for (const r of [4.18, 2.75]) mesh(new T.TorusGeometry(r, 0.07, 8, 72), GOLD, g, 0, 0.0, 0, PI / 2); const s = new T.Shape(); for (let i = 0; i < 16; i++) { const t = i * PI / 8, r = i % 2 ? 0.63 : i % 4 ? 1.5 : 2.55; i ? s.lineTo(sin(t) * r, cos(t) * r) : s.moveTo(0, r); }
  mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), GOLD, g, 0, 0.02, 0, -PI / 2); mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 28), GEM, g, 0, 0.05, 0).castShadow = false; for (const q of RAIL) mesh(new T.BoxGeometry(0.5, 0.34, 0.3), GOLD, g, sin(q) * 4.32, -0.22, cos(q) * 4.32, 0, q, 0); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); return g;
}
// ---- 地面：石井口、一圈不動的石框、四根斷柱 ----
let D = null, A = null, gy = 0, dw = null, sw = null, dn = null, sn = null, top = null, mist = null, dd = null;
const L = { st: 'home', s: 0, v: 0, dir: 1, t: 0, ph: 0 }; export const lift = L;
export function bindLift(d, api) { D = d; A = api; }
export function nightGate() {
  loadSkin(); const [x, z] = NIGHT, y = gy = floorY(x, z), g = new T.Group(), a = stone(0x67728e), b = stone(0x4c5670); g.position.set(x, y, z); LFT.y = y; LFT.on = 1;
  mesh(new T.LatheGeometry([[RW, -0.5], [RW - 0.24, -0.5], [RW - 0.24, 0.07], [5.92, 0.07], [6.05, -0.05], [6.2, -1.2]].map(q => new T.Vector2(...q)), 64).toNonIndexed(), b, g).material.side = T.DoubleSide; mesh(new T.TorusGeometry(5.72, 0.07, 8, 80), GOLD, g, 0, 0.075, 0, PI / 2);
  [[0.785, 4.3], [2.356, 2.1], [3.927, 5.0], [5.498, 3.1]].forEach(([t, h], i) => { const X = sin(t) * 5.35, Z = cos(t) * 5.35; mesh(new T.CylinderGeometry(0.60, 0.68, 0.5, 8), b, g, X, 0.3, Z); const p = mesh(new T.CylinderGeometry(0.40, 0.48, h, 20), a, g, X, 0.5 + h / 2, Z), q = p.geometry.attributes.position; for (let k = 0; k < q.count; k++) if (q.getY(k) > h / 2 - 0.01) { const X1 = q.getX(k), Z1 = q.getZ(k); q.setY(k, q.getY(k) - 0.55 * (X1 + 0.42) - 0.10 * (1 + sin(Math.atan2(X1, Z1) * 3 + i))); } p.geometry.computeVertexNormals(); mesh(new T.TorusGeometry(0.47, 0.05, 8, 24), GOLD, g, X, 0.62, Z, PI / 2); DYN.push({ x: x + X, z: z + Z, r: 0.62, h: y + h, on: true }); });
  g.children[0].geometry.computeVertexNormals(); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); g.children[0].castShadow = false; sw = shaft(); sw.visible = false; g.add(sw); dw = disc(); g.add(dw); WS_.add(g); g.userData.x = x; g.userData.z = z;
  G.inter.push({ x, z, r: 3.9, t: '啟動古老的升降機', on: () => L.st === 'home' && !(G.combat > 0) && !P.fl && P.y > gy - 1, act: () => wake(1) });
  return g;
}
// 永夜之都那一邊：同一座井、同一塊石盤，還有剛從井底出來時的薄霧
export function nightSide(d) {
  const o = [AX[0], 0, AX[1]]; dd = d; sn = shaft(); sn.position.set(o[0], NT, o[2]); top = mesh(new T.CircleGeometry(4.7, 40), SKYM, sn, 0, 0.1, 0, PI / 2); top.castShadow = false; sn.visible = false; dn = disc(); dn.position.set(o[0], 14.2, o[2]); d.scene.add(sn, dn);
  mist = new T.Mesh(new T.SphereGeometry(26, 32, 20), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, c: { value: new T.Color(0.026, 0.048, 0.115) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform float k;uniform vec3 c;void main(){float y=normalize(d).y;gl_FragColor=vec4(c*(1.+.35*y),k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); mist.renderOrder = 50; mist.frustumCulled = false; mist.visible = false; d.scene.add(mist);
}
const nightY = () => NT - L.s, onDisc = () => D.k === 'night' ? hypot(P.x - AX[0], P.z - AX[1]) < 4.7 && abs(P.y - nightY()) < 3.5 : !D.k && hypot(P.x - NIGHT[0], P.z - NIGHT[1]) < 4.7 && abs(P.y - (gy - L.s)) < 3.5;
// 啟動：星石亮起來、石盤震一下；第一次要在這時候把永夜之都蓋好
async function wake(dir) { if (L.st !== 'home') return; if (P.mount) Hero.mount(false); L.st = 'wake'; L.dir = dir; L.t = 0; L.v = 0; sfx('gate2'); G.shake = max(G.shake, 0.5); try { await D.fetch('night'); L.rdy = 1; } catch (e) { L.st = 'home'; G.toast('升降機沒有動靜，再試一次'); } }
export const ride = () => wake(-1);
const home = () => { L.st = 'home'; L.v = 0; L.rdy = 0; L.s = D.k === 'night' ? END : 0; };
export function stepLift(dt) {
  if (!dw || !D) return; const inN = D.k === 'night'; L.ph += dt; const lit = L.st === 'home' ? 0.75 + 0.12 * sin(L.ph * 1.7) : min(1.15, 0.75 + L.t * 0.4); GEM.color.setRGB(0.42 * lit, 0.85 * lit, 1.65 * lit);
  if (D.k && !inN || W.void) { if (L.st !== 'home') home(); L.k = D.k; return; }
  if (L.k !== D.k) { if (L.st === 'home' || !L.sw) home(); L.sw = 0; L.k = D.k; }
  if (L.st === 'wake') { L.t += dt; if (Math.random() < dt * 20) dust(); if (L.rdy && L.t > 0.9) { if (!D.has('night')) { D.make('night'); D.warm(D.ren, 'night'); return; } if (L.t > 1.4) { L.st = 'go'; sfx('gate2'); G.shake = max(G.shake, 0.7); } } }
  if (L.st === 'go') {
    const on = onDisc(); if (!on && P.hp > 0) L.dir = inN ? 1 : -1; const to = L.dir > 0 ? inN ? END : 1e9 : inN ? -1e9 : 0, left = abs(to - L.s), vm = min(12, sqrt(2 * 3.2 * left) + 0.15, inN && !on ? 9 : 99); L.v += max(-9 * dt, min(3 * dt, L.dir * vm - L.v)); if (abs(L.v) > vm) L.v = Math.sign(L.v) * vm; let ds = L.v * dt; if (left < abs(ds) + 0.004 && ds * L.dir > 0) { ds = to - L.s; }
    L.s += ds; if (on) { const q = inN ? D.d.P : P; P.y -= ds; Hero.capeMove(0, -ds * 0.985, 0); if (inN) { q.y -= ds; q.top -= ds; D.H.py -= ds; } else if (cam.py !== undefined) cam.py -= ds; }
    L.rum = (L.rum || 0) - dt; if (on && L.rum < 0) { L.rum = 0.42; sfx('thud'); G.shake = max(G.shake, abs(L.v) < 5 ? 0.22 : 0.12); }
    if (L.s === to) { sfx('gate2'); G.shake = max(G.shake, 0.6); home(); if (on && !inN) A.up(); if (on) dust(16); }
    else if (on && !inN && L.dir > 0 && L.s >= SWAP) cross(true); else if (on && inN && L.dir < 0 && L.s <= SWAP) cross(false);
    if (inN && on && L.dir > 0 && !L.nm && L.s > OPEN + 12) { L.nm = 1; A.down(); } if (!inN) L.nm = 0;
  }
  place();
}
function dust(n = 1) { const r = D.k === 'night' ? [AX[0], nightY(), AX[1]] : [NIGHT[0], gy - L.s, NIGHT[1]]; for (let i = 0; i < n; i++) { const a = Math.random() * 7; F.puff(r[0] + sin(a) * 4.5, r[1] + 0.1, r[2] + cos(a) * 4.5, 1, { s: 0.7, a: 0.35, c: [0.42, 0.44, 0.50] }); } }
// 在封閉的井裡換手：位置、鏡頭、走路的速度都接著，畫面不中斷
function cross(down) {
  const cd = down ? cam.cd : D.d.cd, dx = P.x - (down ? NIGHT[0] : AX[0]), dz = P.z - (down ? NIGHT[1] : AX[1]), h = P.y - (down ? gy - L.s : nightY()), g = P.ground, vy = P.vy, py = down ? (cam.py ?? P.y) - P.y : D.H.py - P.y, ox = P.x, oy = P.y, oz = P.z; L.sw = 1;
  if (down) { D.take('night'); const q = D.d.P, y = nightY() + h; Object.assign(q, { x: AX[0] + dx, y, z: AX[1] + dz, vy: g ? 0 : vy, kx: 0, kz: 0, psn: 0, fly: 0, lad: null, on: null, g, hp: 100, yaw: P.yaw, shove: undefined, top: y, gl: 0 }); P.x = q.x; P.y = y; P.z = q.z; LFT.n(nightY()); D.d.cd = cd ?? 4; D.H.o2 = cam.off; D.H.py = y + py; D.safe = [AX[0], 14.2, AX[1] - 1]; }
  else { D.leave(); P.x = NIGHT[0] + dx; P.z = NIGHT[1] + dz; P.y = gy - L.s + h; P.vy = g ? 0 : vy; P.ground = g; P.dry = [NIGHT[0], NIGHT[1] + 5.3]; P.sunk = 0; cam.cd = cd; cam.py = P.y + py; }
  Hero.capeMove(P.x - ox, P.y - oy, P.z - oz); L.k = D.k; L.sw = 0;
}
function place() {
  const inN = D.k === 'night', s = L.s; LFT.y = gy - (inN ? 0 : s); LFT.deep = inN ? 0 : sm(0.5, 9, s); LFT.on = 1; if (dw) dw.position.y = inN ? 0 : -s; sw.visible = !inN && (s > 0 || L.st !== 'home');
  if (!inN && W.dayC) { DAY.value.copy(W.dayC); SKYM.color.copy(W.dayC).multiplyScalar(1.6); }
  if (inN && dn) { const y = nightY(); dn.position.y = y; LFT.n?.(y); const near = hypot(P.x - AX[0], P.z - AX[1]) < 7; sn.visible = near && P.y > 100; const k = near ? sm(132, 166, P.y) : 0; mist.visible = k > 0.002; mist.material.uniforms.k.value = k; mist.position.set(P.x, P.y + 1.5, P.z); }
}
