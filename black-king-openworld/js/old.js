// 支線「老黑兵的承諾」：他說會回村裡，卻沒有回來。沿著西岸的草蓆、空瓶和壓痕，找到北邊岔路上的他，一起守住三波白棋
// S.old：t 聽說過了（記下當時的主線進度） c 看過的線索 s 0 還在外面 1 守住了、正要回去 2 住在村裡 -1 沒等到你 h 頭盔帶回去了
import * as T from './three.js?v=cea3a534';
import { scene, W, TX, blend, gm, lam, floorY, blocked, DYN } from './world.js?v=cea3a534';
import { G, S, angd, clamp, damp } from './state.js?v=cea3a534';
import { Foe, olMesh } from './foes.js?v=cea3a534';
import { gemOn } from './stats.js?v=cea3a534';
import * as F from './fx.js?v=cea3a534';
import { P } from './hero.js?v=cea3a534';
import { sfx } from './audio.js?v=cea3a534';
const { R } = F, V = T.Vector3;
let A, me, hut, helm, flag, SITE = [-491.5, -45], NW = Math.PI + 0.3, HOME, mats = {}, fight = null, talking = 0, lean = 0, ox = 0, oz = 0, lost = null, t = 0;
const PATH = [[-512, 99], [-519, 84], [-531, 67], [-529, 48], [-522, 32], [-517, 16], [-514, 2], [-507, -12], [-501, -24], [-496, -36], [-492, -44]], CLUE = [];
const live = () => !!(S.camps.warden && S.talk.jail), st = () => S.old.s || 0;
const lamb = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), wood = c => lamb(c, { map: TX.wod, normalMap: TX.wodn });
const put = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
// 舊鐵盔：寬邊、鉚釘，額頭上有一道凹痕。單位跟著棋子的模型走
let hG; export function cap() {
  hG ??= [new T.LatheGeometry([[24.5, 0], [25.5, 0.5], [25.3, 1.8], [18.5, 5.2], [17.6, 6.5], [17.2, 12], [14.8, 18.5], [10, 23.5], [4, 25.6], [0, 26]].map(q => new T.Vector2(...q)), 30), new T.LatheGeometry([[17.9, 6.4], [18.6, 7], [18.4, 9.6], [17.6, 10]].map(q => new T.Vector2(...q)), 30), new T.SphereGeometry(1.1, 8, 6)];
  { const p = hG[0].attributes.position; if (!hG.d) { hG.d = 1; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x - 9, y - 17, z - 12); if (d < 8) { const k = 1 - 0.2 * (1 - d / 8); p.setXYZ(i, x * k, y, z * k); } } hG[0].computeVertexNormals(); } }
  mats.iron ??= new T.MeshPhongMaterial({ color: 0x5b5a5c, specular: 0x55555c, shininess: 26, side: T.DoubleSide, map: TX.blk }); mats.rim ??= new T.MeshPhongMaterial({ color: 0x8a6a34, specular: 0x5a4a28, shininess: 30 });
  const g = new T.Group(); put(g, hG[0], mats.iron, 0, 0, 0); put(g, hG[1], mats.rim, 0, 0, 0); for (let i = 0; i < 10; i++) { const a = i * 0.628; put(g, hG[2], mats.rim, Math.sin(a) * 18.5, 8.2, Math.cos(a) * 18.5); } return g;
}
export const wearCap = g => { const c = cap(); c.position.set(0, 77, -0.6); c.rotation.set(-0.07, 0, 0.05); g.add(c); return g; };
// 貼著地面的一片：四角都照地形彎
export function decal(x, z, w, l, a, m, n = 4) { const g = new T.PlaneGeometry(w, l, n, n * 2).rotateX(-Math.PI / 2), p = g.attributes.position, s = Math.sin(a), c = Math.cos(a); for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i), X = x + u * c + v * s, Z = z - u * s + v * c; p.setXYZ(i, X, floorY(X, Z) + 0.045, Z); } g.computeVertexNormals(); const q = new T.Mesh(g, m); q.receiveShadow = true; return q; }
export const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q; };
function matTex() { return cv(256, 512, g => { // 草蓆：一上一下編起來，邊上鬆了幾根
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let j = 0; j < 64; j++) for (let i = 0; i < 16; i++) { if ((i < 1 || i > 14 || j < 2 || j > 61) && r() < 0.35) continue; const v = 0.62 + r() * 0.34 + ((i + j) & 1 ? 0.12 : -0.12); g.fillStyle = `rgb(${176 * v | 0},${146 * v | 0},${88 * v | 0})`; g.fillRect(i * 16 + 1, j * 8 + 0.6, 15, 7); g.fillStyle = 'rgba(40,26,10,.34)'; g.fillRect(i * 16 + ((i + j) & 1 ? 0 : 13), j * 8, 3, 8); } }); }
const ringTex = () => cv(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(50,36,20,.34)'); q.addColorStop(0.6, 'rgba(44,30,17,.42)'); q.addColorStop(0.8, 'rgba(34,22,12,.68)'); q.addColorStop(0.92, 'rgba(70,52,30,.26)'); q.addColorStop(1, 'rgba(70,52,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
const dragTex = () => cv(32, 128, g => { for (let i = 0; i < 32; i++) { const u = Math.abs(i - 15.5) / 15.5, a = u < 0.5 ? 0.55 : 0.55 * (1 - (u - 0.5) * 2); g.fillStyle = `rgba(38,25,13,${a.toFixed(2)})`; for (let j = 0; j < 128; j += 4) if (Math.sin(j * 1.3 + i) > -0.85) g.fillRect(i, j, 1, 4); } });
const ashTex = () => cv(128, 128, g => { let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 56, q = 3 + r() * 9, v = 18 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v * 0.96 | 0},${v * 0.9 | 0},${(0.5 * (1 - d / 66)).toFixed(2)})`; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, q, 0, 7); g.fill(); } });
export const dm = (f, o = {}) => new T.MeshLambertMaterial({ map: f(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...o });
let bG; function bottle(x, z, ry, c, lie = 1) { bG ??= [new T.LatheGeometry([[0, 0], [0.085, 0], [0.12, 0.03], [0.13, 0.09], [0.115, 0.15], [0.07, 0.2], [0.04, 0.23], [0.037, 0.31], [0.05, 0.315], [0.05, 0.335], [0.03, 0.335]].map(q => new T.Vector2(...q)), 18)];
  const g = new T.Group(), m = new T.MeshPhongMaterial({ color: c, specular: 0xffffff, shininess: 90, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false }); const q = put(g, bG[0], m, 0, 0, 0); if (lie) { q.rotation.set(Math.PI / 2 - 0.16, 0, 0); q.position.set(0, 0.125, -0.15); } g.position.set(x, floorY(x, z), z); g.rotation.y = ry; return g; }
// 碎掉的白兵：半截埋在土裡
function broken(g, x, z, ry, tilt, n = 'pawn') { const q = new T.Group(), m = new T.Mesh(gm(n), lam(n)); m.castShadow = m.receiveShadow = true; q.add(m, olMesh(n, 0.8)); q.scale.setScalar(0.0165); q.rotation.set(tilt, ry, 0, 'YXZ'); q.position.set(x, floorY(x, z) + (tilt > 1 ? 0.3 : -0.35), z); g.add(q); }
const rockG = []; function rock(g, x, z, s, k) { const q = rockG[k % 3] ??= (() => { const e = new T.IcosahedronGeometry(1, 3), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 0.86 + 0.13 * Math.sin(a * 3.1 + k * 2) * Math.cos(c * 2.7 + k) + 0.09 * Math.sin(b * 5 + a * 4 + k); p.setXYZ(i, a * n * 1.2, Math.min(b * n, 0.72 + 0.06 * a) * 0.8, c * n); } e.computeVertexNormals(); return e; })(); mats.rk ??= blend(lamb(0x8d8878, { map: TX.blk, normalMap: TX.blkn }), 0.6, 0.6); const m = put(g, q, mats.rk, x, floorY(x, z) + s * 0.22, z, 0.1, k * 1.9, 0.07); m.scale.setScalar(s); DYN.push({ x, z, r: s * 0.95, h: floorY(x, z) + s * 0.8, on: true }); }

export function buildOld(a) {
  A = a; const g = new T.Group(); scene.add(g); me = { x: 0, z: 0, y: 0, yaw: 3.1, hp: 100, cd: 1 }; SITE = A.freeSpot(...SITE, 1.6); HOME = A.freeSpot(W.P.village[0] + 4, W.P.village[1] + 9, 0.9);
  // 他本人：黑兵的棋身，戴著舊鐵盔
  me.g = A.mesh('pawnB', ...SITE, 0.0145, 0, 0.8); wearCap(me.g); me.d = { x: 0, z: 0, r: 0.6, h: 99, on: false }; DYN.push(me.d);
  const it = o => G.inter.push(Object.assign(o, { hush: 1 }));
  G.inter.push({ get x() { return me.x; }, get z() { return me.z; }, r: 3, t: '和老黑兵交談', on: () => me.d.on && !fight && !talking, act: speak });
  // 一路拖過去的壓痕：圓圓的底座，旁邊跟著一條長長的刮痕
  const pt = []; { let c = 0; for (let i = 0; i + 1 < PATH.length; i++) { const [x1, z1] = PATH[i], [x2, z2] = i === PATH.length - 2 ? SITE : PATH[i + 1], l = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(l / 1.3)); for (let k = 0; k < n; k++) { const u = (k + R(-0.28, 0.28)) / n, w = Math.sin(c++ * 0.31) * 0.6 + R(-0.12, 0.12), x = x1 + (x2 - x1) * u - (z2 - z1) / l * w, z = z1 + (z2 - z1) * u + (x2 - x1) / l * w; if (floorY(x, z) > 0.5 && !blocked(x, z, 0.5)) pt.push([x, z, Math.atan2(x2 - x1, z2 - z1)]); } } }
  const mr = dm(ringTex), md = dm(dragTex); trail = pt; const G_ = [[], []]; pt.forEach(([x, z, a], i) => { if (i % 13 > 10 || R(1) < 0.12) return; const q = R(0.66, 0.84); G_[0].push(decal(x, z, q, q, a, mr, 2).geometry); if (i % 13 < 9 && R(1) < 0.75) G_[1].push(decal(x + Math.cos(a) * 0.62, z - Math.sin(a) * 0.62, 0.2, 1.05, a, md, 1).geometry); });
  G_.forEach((L, i) => { const n = L.reduce((q, e) => q + e.attributes.position.count, 0), p = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = []; let o = 0; for (const e of L) { p.set(e.attributes.position.array, o * 3); no.set(e.attributes.normal.array, o * 3); uv.set(e.attributes.uv.array, o * 2); for (const k of e.index.array) ix.push(k + o); o += e.attributes.position.count; } const e = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(p, 3)); e.setAttribute('normal', new T.BufferAttribute(no, 3)); e.setAttribute('uv', new T.BufferAttribute(uv, 2)); e.setIndex(ix); const q = new T.Mesh(e, i ? md : mr); q.receiveShadow = true; g.add(q); });
  // 一、岸邊的草蓆：睡過一晚的營地
  { const [x, z] = A.freeSpot(-534, 60, 2.2); g.add(decal(x, z, 1.05, 2.1, 0.7, new T.MeshLambertMaterial({ map: matTex(), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4 }), 8)); g.add(decal(x + 2, z + 0.7, 1.9, 1.9, 0, dm(ashTex), 4)); mats.rk ??= 0; for (let i = 0; i < 7; i++) { const b = i * 0.9 + 0.2, X = x + 2 + Math.cos(b) * 0.72, Z = z + 0.7 + Math.sin(b) * 0.72; mats.pb ??= lamb(0x77736a, { map: TX.blk }); const q = put(g, new T.IcosahedronGeometry(0.15 + (i % 3) * 0.03, 1), mats.pb, X, floorY(X, Z) + 0.05, Z, i, i * 2, 0); q.scale.y = 0.75; } mats.ch ??= lamb(0x1b1613); for (const [r, o] of [[0.5, 0], [2.3, 0.1], [4, -0.08]]) put(g, new T.CylinderGeometry(0.045, 0.055, 0.8, 7), mats.ch, x + 2 + o, floorY(x + 2, z + 0.7) + 0.09, z + 0.7, Math.PI / 2 - 0.08, 0, r);
    g.add(bottle(x - 0.95, z + 0.75, 2, 0xd8b090)); CLUE.push([x, z]); it({ x, z, r: 2.8, t: '看草蓆', on: look, act: () => clue(0, '岸邊的草蓆', ['一張編得很密的草蓆，跟大監牢最底層那張一模一樣。火堆已經冷了。', '灰燼旁邊有一圈圓圓的壓痕，拖著一條腿，往北邊去了。村子在東邊，他卻沒有往那裡走。']) }); }
  // 二、水邊的空瓶
  { const [x, z] = A.freeSpot(-517, 14, 1.4); [[0, 0, 0.4, 0xd06a50], [0.55, 0.35, 2.6, 0xd06a50], [-0.4, 0.6, 4.4, 0x86b2ee]].forEach(([a, b, r, c]) => g.add(bottle(x + a, z + b, r, c))); CLUE.push([x, z]); it({ x, z, r: 2.6, t: '看空瓶', on: look, act: () => clue(1, '倒在草裡的空瓶', ['三只空瓶，兩紅一藍。瓶口還是溼的。', '他把藏了那麼久的藥水，在同一個地方全喝完了。只有要打仗的人才會這樣喝。']) }); }
  // 三、碎掉的白兵
  { const [x, z] = A.freeSpot(-501, -21, 1.8); broken(g, x, z, 0.8, 1.42); broken(g, x + 1.9, z - 1.1, 3.9, 1.5); broken(g, x - 1.2, z - 1.7, 2.1, 0.5); CLUE.push([x, z]); it({ x, z, r: 3, t: '看碎掉的白兵', on: look, act: () => clue(2, '碎掉的白兵', ['三枚白兵，都是從正面被撞碎的。', '牠們從北邊的土路繞過來，想從背後進村子。有人搶先一步，站在牠們前面。']) }); }
  // 岔路：倒在地上的石頭、寫著村名的舊路標，和他插在地上的黑旗
  const [sx, sz] = SITE; { const [x, z] = A.freeSpot(sx + 5, sz + 2.2, 0.8), y = floorY(x, z), p = new T.Group(), w1 = blend(wood(0x6a4c2e), 0.3, 0), w2 = wood(0x8a6a42); p.position.set(x, y, z); p.rotation.set(0.04, 0.3, -0.07); put(p, new T.CylinderGeometry(0.085, 0.11, 3, 9), w1, 0, 1.1, 0); for (const [n, h, r, l] of [['黑兵村', 2.2, -1.3, 1.5], ['海岸', 1.78, 2.75, 1.1]]) { const q = new T.Group(), s = new T.Shape([[-0.2, -0.15], [l - 0.2, -0.15], [l, 0], [l - 0.2, 0.15], [-0.2, 0.15]].map(e => new T.Vector2(...e))), e = new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }), u = e.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 1.6, u.getX(i) * 0.6); put(q, e, w2, 0, 0, 0.1); const tx = new T.MeshLambertMaterial({ transparent: true, map: cv(256, 64, c => { c.fillStyle = 'rgba(30,18,8,.86)'; c.font = '700 46px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 34); }), polygonOffset: true, polygonOffsetFactor: -2 }); for (const f of [0, 1]) { const b = put(q, new T.PlaneGeometry(1.04, 0.26), tx, l / 2 - 0.2, 0, f ? 0.086 : 0.176, 0, f ? Math.PI : 0, 0); b.castShadow = false; } q.position.y = h; q.rotation.y = r; p.add(q); } g.add(p); DYN.push({ x, z, r: 0.2, h: y + 2.8, on: true }); }
  for (const [dx, dz, s, k] of [[-7, -1.5, 1.25, 0], [-6.2, 0.6, 0.7, 1], [6.6, -3.4, 1.4, 2], [7.4, -1.2, 0.75, 0]]) { const x = sx + dx, z = sz + dz; if (!blocked(x, z, s)) rock(g, x, z, s, k); }
  flag = new T.Group(); { put(flag, new T.CylinderGeometry(0.035, 0.045, 3.3, 8), wood(0x5a4028), 0, 1.35, 0); const sp = put(flag, new T.ConeGeometry(0.075, 0.34, 4), mats.iron, 0, 3.15, 0); sp.scale.z = 0.4; const e = new T.PlaneGeometry(1.25, 0.8, 10, 5), p = e.attributes.position, u = e.attributes.uv; const cl = put(flag, e, new T.MeshLambertMaterial({ side: T.DoubleSide, alphaTest: 0.5, map: cv(256, 164, c => { c.fillStyle = '#1b1a20'; c.fillRect(0, 0, 256, 164); c.strokeStyle = '#8f7434'; c.lineWidth = 6; c.strokeRect(9, 9, 300, 146); c.fillStyle = '#b8964a'; c.font = '110px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♟\uFE0E', 122, 88); c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[256, 20, 26], [250, 96, 20], [256, 150, 30], [190, 40, 7], [60, 128, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }) }), 0.65, 2.5, 0); flag.cl = cl; flag.p0 = p.array.slice(); }
  { const x = sx - 1.5, z = sz - 0.4; flag.position.set(x, floorY(x, z), z); flag.rotation.set(0.05, 0.5, 0.06); g.add(flag); DYN.push({ x, z, r: 0.14, h: floorY(x, z) + 3, on: true }); }
  // 沒等到你：只剩頭盔和碎片
  lost = new T.Group(); g.add(lost); { const c = cap(), x = sx + 0.3, z = sz + 0.2; c.scale.setScalar(0.0145); c.position.set(x, floorY(x, z) + 0.1, z); c.rotation.set(0.5, 0.4, 0.35); lost.add(c); lost.c = c; const m = [0x2c211a, 0x1d1714, 0x7c6228].map(q => lamb(q)); for (let i = 0; i < 20; i++) { const b = i * 2.4, r = 0.35 + i * 0.09, X = x + Math.cos(b) * r, Z = z + Math.sin(b) * r, q = put(lost, new T.TetrahedronGeometry(0.09 + (i % 4) * 0.035), m[i % 5 === 4 ? 2 : i & 1], X, floorY(X, Z) + 0.03, Z, i, i * 1.7, i * 0.6); } for (const [dx, dz, r, tl] of [[-3, -3, 1, 1.45], [2.4, -4.2, 4, 1.5], [4.6, -1.4, 2.4, 0.5], [-1, -5.8, 5, 1.4], [-5, 1.6, 0.2, 1.48]]) broken(lost, sx + dx, sz + dz, r, tl); }
  G.inter.push({ x: sx + 0.3, z: sz + 0.2, r: 2.8, hush: 1, t: '撿起頭盔', on: () => st() === -1 && !S.old.h, async act() { S.old.h = 1; sync(); sfx('coin'); await A.talk('旁白', ['凹了一塊的舊鐵盔，裡面還墊著一角草蓆。', '周圍全是白棋的碎片，數不清有幾枚。牠們一步也沒有走過這裡。', '你把頭盔收進懷裡，帶回村子。']); A.store(); } });
  helm = cap(); helm.scale.setScalar(0.0145); { const x = HOME[0], z = HOME[1], y = floorY(x, z); hut = new T.Group(); put(hut, new T.CylinderGeometry(0.07, 0.085, 1.7, 8), wood(0x6a4c2e), 0, 0.45, 0); helm.position.set(0, 1.22, 0); helm.rotation.set(0.1, 0.4, 0); hut.add(helm); hut.position.set(x, y, z); g.add(hut); hut.d = { x, z, r: 0.25, h: y + 1.4, on: false }; DYN.push(hut.d); G.inter.push({ x, z, r: 2.4, hush: 1, t: '看老黑兵的頭盔', on: () => hut.visible, act: () => A.talk('老黑兵的頭盔', ['村民替他立了一根木樁。每天早上都有人來把鐵盔擦亮。']) }); }
  root = g; sync(); return sync;
}
let trail = [], root;
const look = () => live() && st() === 0;
const told = () => { if (S.old.t === undefined) S.old.t = S.stage; };
async function clue(i, n, L) { told(); const c = S.old.c ||= []; if (!c.includes(i)) { c.push(i); sfx('quest'); } await A.talk(n, L); A.store(); }
// 該在哪裡、看不看得到
function sync() {
  stop(); const s = st(), on = live() && s >= 0, h = s === 2 ? HOME : SITE; me.d.on = on; me.g.visible = on; me.g.userData.off = !on; me.x = me.d.x = me.g.userData.x = h[0]; me.z = me.d.z = me.g.userData.z = h[1]; me.y = floorY(...h); me.g.position.set(h[0], me.y, h[1]); me.hp = 100; ox = oz = lean = 0; root.visible = live(); lost.visible = s === -1; lost.c.visible = !S.old.h; hut.visible = s === -1 && !!S.old.h; hut.d.on = hut.visible;
}
// 黑主教提起他
export async function elderOld() {
  if (!live() || S.stage < 1) return; const o = S.old, s = st();
  if (s === 0) { if (o.t === undefined) { told(); A.store(); return A.talk('黑主教', ['對了，陛下。監牢裡那個戴鐵盔的老黑兵，說好要回村裡來，可是到現在連影子都沒看見。', '他的腿受過傷，走不了大路上的坡。要回來，多半是沿著西邊的海岸慢慢繞。']); } if (S.stage === 2 || S.stage === 3) return A.talk('黑主教', ['老黑兵還是沒有回來。昨天夜裡，北邊的土路有打鬥聲，天亮以後就停了。', '……我怕他等不了太久。']); return; }
  if (s === 2 && !o.e) { o.e = 1; A.store(); return A.talk('黑主教', ['他回來了。一身都是白棋的粉，倒頭就睡了兩天。', '那條土路我們連想都沒想過。要不是你們守在那裡，村子已經不在了。']); }
  if (s === -1 && o.h && !o.e) { o.e = 1; A.store(); return A.talk('黑主教', ['……是他的頭盔。', '他說會回來，就真的走到了離村子最近的地方。我們會替他立一根木樁。陛下，別太責怪自己。']); }
}
const HOMEL = [['村裡的草蓆比牢裡的軟多了，反而睡不著。', '腿還是老樣子，可是現在走到哪裡都有人扶。'], ['年輕的時候，我也想走到棋盤的另一頭。走到一半才發現，後面沒有人守著。', '所以我就停下來了。這一停就是四十年。'], ['您在外面打仗，村子這邊有我。', '白棋要是再從北邊繞過來，我還站得住。']];
async function speak() {
  talking = 1; const s = st(); told();
  if (s === 2) { await A.talk('老黑兵', S.stage > 13 ? ['兩位陛下都回來了。我守的那條路，總算沒有白守。'] : HOMEL[(S.old.n = ((S.old.n ?? -1) + 1) % HOMEL.length)]); }
  else if (s === 1) await A.talk('老黑兵', ['您先走吧。這一次我真的會回村裡，不繞路了。']);
  else { await A.talk('老黑兵', S.old.m ? ['牠們退到路的另一頭了，還沒走遠。', '陛下，再陪我站一次。'] : ['陛下？您怎麼找到這裡的……', '說好要回村裡，我沒忘。可是走到岸邊的時候，看見白棋從北邊的土路繞過來。', '村裡那些孩子連槍都沒摸過。這條路要是沒人守，牠們天黑以前就進村了。', '別勸我走。我的腿跑不動，但站在這裡擋著，還行。', '……聽，牠們又來了。']); if (P.hp > 0 && G.mode === 'play') { S.old.m = 1; A.store(); begin(); } }
  talking = 0;
}
// ---- 三波白棋 ----
const WAVE = [['pawn', 'pawn', 'pawn', 'pawn'], ['pawn', 'knight', 'pawn', 'bishop', 'pawn'], ['pawn', 'knight', 'pawn', 'bishop', 'pawn', 'knight', 'pawn']], SAY = ['「來了！站穩！」', '「還有一批！」', '「最後一批了，撐住！」'];
const HOST = { get me() { return me; }, get site() { return SITE; }, get on() { return !!fight; }, hit: (d, e) => hitMe(d, e) };
export class Raider extends Foe { // 衝著同伴來的白棋：你靠近或打到牠，才會轉過來對付你
  constructor(t, x, z, o = HOST) { super(t, x, z, { hpk: 0.8, dmg: 0.9 }); this.ho = o; this.hx = o.site[0]; this.hz = o.site[1]; this.st = 'chase'; this.mad = 0; this.raid = 1; this.wm = !!(this.W); this.cd = R(0.3, 1); }
  foeOf() { const me = this.ho.me; if (this.st === 'wind' || this.st === 'act') return this.ro ? me : null; this.ro = this.ho.on && me.hp > 0 && this.mad <= 0 && Math.hypot(P.x - this.x, P.z - this.z) > 5.5; return this.ro ? me : null; }
  update(dt) { this.mad -= dt; const x = this.x, z = this.z; super.update(dt); if (this.dead || this.st !== 'chase') { this.jam = 0; return; } // 被樹或石頭擋住就往旁邊繞
    if (this.side > 0) this.side -= dt; else if (this.mv > 1 && Math.hypot(this.x - x, this.z - z) < this.mv * dt * 0.3) { if ((this.jam = (this.jam || 0) + dt) > 0.35) { this.jam = 0; this.side = R(0.7, 1.4); this.sg = this.sg > 0 ? -1 : 1; } } else this.jam = 0; }
  bend(go) { return this.side > 0 ? (tx, tz, v) => { const a = Math.atan2(tx - this.x, tz - this.z) + this.sg * 1.35; go(this.x + Math.sin(a) * 6, this.z + Math.cos(a) * 6, v); } : go; }
  hurt(d, o = {}) { if (!o.old) this.mad = 7; super.hurt(d, o); }
  ai(D, go, act) { go = this.bend(go); if (!this.ro) return super.ai(D, go, act); if (D > 2.6) return go(this.ho.me.x, this.ho.me.z, this.t.v * 1.15); if (this.cd <= 0) { this.wind(0.55, Math.atan2(this.dx, this.dz)); } }
  fire() { if (!this.ro) return super.fire(); this.u = 0; this.h2 = 0; }
  act(s) { if (!this.ro) return super.act(s); this.u += s / 0.32; const u = Math.min(1, this.u), v = u < 0.5 ? 6.5 : -5; this.lean = 0.4 * Math.sin(u * Math.PI); this.x += Math.sin(this.a) * v * s; this.z += Math.cos(this.a) * v * s; this.y = floorY(this.x, this.z); if (u > 0.45 && !this.h2) { this.h2 = 1; const me = this.ho.me; if (this.ho.on && Math.hypot(me.x - this.x, me.z - this.z) < 2.6 && me.hp > 0) this.ho.hit(this.ty === 'pawn' ? 5 : 9, this); } if (u >= 1) { this.lean = 0; this.st = 'rec'; this.k = 0.5; this.cd = R(1.3, 2.4); } }
  die(o) { this.fell = 1; super.die(o); }
}
function hitMe(d, e) { me.hp -= d; const l = Math.hypot(me.x - e.x, me.z - e.z) || 1; ox += (me.x - e.x) / l * 0.35; oz += (me.z - e.z) / l * 0.35; sfx('bash', me.x, me.z); F.spark(me.x - (me.x - e.x) / l * 0.5, me.y + 0.8, me.z - (me.z - e.z) / l * 0.5, 9, [1, 0.8, 0.5], 6); if (me.hp < 40 && !fight.w) { fight.w = 1; G.toast('老黑兵快撐不住了'); } if (me.hp <= 0) { me.hp = 0; fight.down = 1; G.toast('老黑兵倒下了，還有呼吸。別讓牠們過去'); sfx('thud', me.x, me.z); } }
function begin() { me.hp = 100; me.cd = 1; fight = { n: -1, k: 1.2, L: [], f: 0 }; sfx('warn', me.x, me.z - 20); }
function wave() {
  const f = fight; f.n++; f.L = []; const N = WAVE[f.n]; G.toast(SAY[f.n]); sfx('neigh', SITE[0], SITE[1] - 24);
  N.forEach((k, i) => { for (let q = 0; q < 14; q++) { const a = NW + (i / (N.length - 1) - 0.5) * 0.9 + R(-0.12, 0.12) + (q > 6 ? R(-0.9, 0.9) : 0), r = 27 + R(0, 5) - q * 0.6, x = SITE[0] + Math.sin(a) * r, z = SITE[1] + Math.cos(a) * r; if (blocked(x, z, 1) || floorY(x, z) < 0.8 || Math.hypot(x - P.x, z - P.z) < 9) continue; f.L.push(new Raider(k, x, z)); return; } f.L.push(new Raider(k, SITE[0] + i * 1.8 - 10, SITE[1] - 20)); });
}
function stop() { if (!fight) return; for (const e of fight.L) if (!e.dead) e.gone(); G.en = G.en.filter(e => !e.dead); fight = null; me.hp = 100; }
async function won() {
  const dn = fight.down; fight = null; S.old.s = 1; S.vow = true; const on = gemOn('vow'); A.store(); sfx('win'); A.area('北邊的土路　守住了'); talking = 1; await new Promise(r => setTimeout(r, 2200)); me.hp = 100;
  if (G.mode === 'play' && P.hp > 0) { await A.talk('老黑兵', [dn ? '……還活著。我還以為這次真的要躺平了。' : '哈……牠們退了。真的退了。', '四十年前也是在這種路口，先王叫我守著，他去搬救兵。我守了三天，等到的是他本人。', '這是他那時候別在我身上的。現在該給您了。']); if (G.mode === 'play') await A.talk('不退之徽', ['別在胸前的舊鐵徽，正面只有一枚小兵。身邊八公尺內有三個以上的敵人時，所有傷害提高 20%。', on]); if (G.mode === 'play') await A.talk('老黑兵', ['仗打完了，我也該回村裡了。答應過您的。']); }
  talking = 0; A.store();
}
export function stepOld(dt) {
  t += dt; if (!me) return; if (root.visible !== live()) sync(); const s = st(); if (!live()) return; const D = Math.hypot(P.x - me.x, P.z - me.z);
  // 說好的時間過了：毒龍倒下以後還沒去找他
  if (s === 0 && !fight && !talking && S.old.t < 3 && S.stage >= 4 && D > 90) { S.old.s = -1; sync(); A.store(); return; }
  if (s === 1 && !talking && D > 55) { S.old.s = 2; sync(); A.store(); return; }
  // 草上的壓痕：走近了才看得出來
  if (s < 2) for (const [x, z] of trail) if (Math.abs(x - P.x) < 17 && Math.abs(z - P.z) < 17) W.tramp(x, z, 0.3, 0.6); if (s < 2 && Math.hypot(CLUE[0][0] - P.x, CLUE[0][1] - P.z) < 16) { W.tramp(CLUE[0][0], CLUE[0][1], 0.9, 1); W.tramp(CLUE[0][0] + 2, CLUE[0][1] + 0.7, 0.8, 1); }
  if (Math.hypot(P.x - SITE[0], P.z - SITE[1]) < 90) { const p = flag.cl.geometry.attributes.position, q = flag.p0; for (let i = 0; i < p.count; i++) { const x = q[i * 3] + 0.625, k = x / 1.25; p.setZ(i, Math.sin(x * 4.2 - t * 5 + q[i * 3 + 1] * 1.4) * 0.13 * k); p.setY(i, q[i * 3 + 1] - 0.14 * k * k + Math.sin(x * 3 - t * 4) * 0.02 * k); } p.needsUpdate = true; flag.cl.geometry.computeVertexNormals(); }
  if (fight) {
    const f = fight; if (P.hp <= 0 || D > 62 || f.L.some(e => e.dead && !e.fell)) { stop(); return; } G.combat = Math.max(G.combat, 1);
    if (f.L.every(e => e.dead)) { f.k -= dt; if (f.k <= 0) { if (f.n >= WAVE.length - 1) { won(); return; } f.k = 2.6; wave(); } }
    // 他自己也打：等白棋靠近，整個身體撞上去
    me.cd -= dt; let b = null, bd = 3.1; for (const e of f.L) if (!e.dead && !(e.air > 1)) { const l = Math.hypot(e.x - me.x, e.z - me.z) - e.r; if (l < bd) { bd = l; b = e; } }
    if (b) me.want = Math.atan2(b.x - me.x, b.z - me.z); else me.want = NW;
    if (b && me.hp > 0 && me.cd <= 0) { me.cd = 2.1; me.atk = 0; me.e = b; }
  } else me.want = D < 9 ? Math.atan2(P.x - me.x, P.z - me.z) : s === 0 ? NW : me.yaw;
  let px = 0, pz = 0, ln = 0; if (me.atk !== undefined) { me.atk += dt / 0.55; const u = me.atk, k = u < 0.35 ? -0.25 * u / 0.35 : u < 0.55 ? -0.25 + 1.5 * (u - 0.35) / 0.2 : 1.25 * (1 - (u - 0.55) / 0.45); if (u >= 0.5 && me.e) { const e = me.e; me.e = null; if (!e.dead && Math.hypot(e.x - me.x, e.z - me.z) < 4.4 + e.r) { const l = Math.hypot(e.x - me.x, e.z - me.z) || 1; e.hurt(26, { x: e.x, y: e.y + 0.9, z: e.z, dx: (e.x - me.x) / l, dz: (e.z - me.z) / l, kb: 7, bz: 1, old: 1 }); sfx('bash', me.x, me.z); F.spark(e.x, e.y + 0.8, e.z, 9, [1, 0.88, 0.6], 6); } } px = Math.sin(me.yaw) * k * 0.9; pz = Math.cos(me.yaw) * k * 0.9; ln = k * 0.38; if (u >= 1) me.atk = undefined; }
  if (me.atk === undefined || me.atk < 0.3) me.yaw += angd(me.yaw, me.want) * Math.min(1, dt * 6); ox = damp(ox, 0, 7, dt); oz = damp(oz, 0, 7, dt); ox = clamp(ox, -0.5, 0.5); oz = clamp(oz, -0.5, 0.5);
  const down = me.hp <= 0; lean = damp(lean, down ? 1.15 : 0.05 + (1 - me.hp / 100) * 0.14, 5, dt); const g = me.g, br = down ? 0 : Math.sin(t * 1.7) * 0.012; g.position.set(me.x + ox + px, me.y + (down ? 0.12 * lean : 0), me.z + oz + pz); g.rotation.set(lean + ln, me.yaw, 0.05, 'YXZ'); g.scale.set(0.0145 * (1 - br * 0.5), 0.0145 * (1 + br), 0.0145 * (1 - br * 0.5));
}
// 他守著的那條土路：這附近平常的那隊白棋，在他守住以前就是要偷襲的人，之後也不再出現
export const oldRoad = (x, y) => x === 380 && y === 1320 && live() && st() >= 0;
export const oldBusy = () => !!fight, oldMe = () => ({ me, SITE, HOME, CLUE, fight, trail });
