// 世界：地形、水、天空、草、樹、石頭、建築、晝夜、碰撞
import { ISL, HOLE, holeAt, HH, MOUTHS, CEL, cellarCut, NIGHT, LFT } from './pit.js?v=cea3a534';
import { longBridge, moldRiver, dryGrass, warpImg, wallEnds, TALL } from './river.js?v=cea3a534'; import { moldIsle, moldVaults, moldNooks, tintIsle, buildIsle } from './isle.js?v=cea3a534';
import * as T from './three.js?v=cea3a534';
import { getJSON, getImg, tex, loadModel, geo } from './model.js?v=cea3a534';
import { DECOR, PLANTED, cragGeo, terraceGeo, slabGeo, slabTex } from './nature.js?v=cea3a534';
import { LITTER, litterMat } from './litter.js?v=cea3a534';
import { L } from './shade.js?v=cea3a534';
import { loadLand, landMat, landNormals, initFar, farShadow, landU, LANDU, GROUND_GLSL, ROCK_GLSL, WALL_GLSL, THATCH_GLSL } from './land.js?v=cea3a534';
import { S as SK, makeSky, makeWater, timeOfDay } from './sky.js?v=cea3a534';
import { loadLeaf, leafMat, TREE, SZ, PLANT, shootTrees, farMat, makeGrass, updateGrass, trample, growBack, GR } from './flora.js?v=cea3a534';

// 野外五盤石棋的位置：[x, z, 轉的角度]，棋盤上不長樹
export const SITES = [[-455, 120, 0.22], [120, 190, -0.35], [135, -300, 0.5], [-415, -415, -0.15], [285, -470, 0.3]];
export const W = { t: 0, day: 0.30 };          // day：0 午夜、0.5 正午
export const scene = new T.Scene();
export const sun = new T.DirectionalLight(0xffffff, 2), hemi = new T.HemisphereLight(0xffffff, 0x887755, 2);
export const M = {};                            // 模型
const UN = { uT: { value: 0 }, uWin: { value: null }, uP: { value: new T.Vector3() }, hT: { value: null }, dT: { value: null }, gT: { value: null }, uH: { value: new T.Vector4() }, uD: { value: new T.Vector4() }, uSun: { value: new T.Vector3(0, 1, 0) }, uFogS: { value: new T.Color() }, uNight: { value: 0 }, uFade: { value: new T.Vector4(0, -999, 0, 0) } };
export const uniforms = UN;

let hs, nx, ny, st, x0, z0, dw, dh, cell, ob, fl;
// 兩個世界：地面與虛界。切換時換掉高度圖、障礙圖，並藏起另一邊的景物
let RV = null, RG = null; W.void = false;
export const defineVoid = o => { RV = { ...o, ob: null, fl: null, dw: 0, dh: 0, cell: 1 }; };
const VIS = [];
export function setRealm(v) {
  v = !!v; if (v === W.void) return; if (!RG) RG = { hs, nx, ny, st, x0, z0, dw, dh, cell, ob, fl, hT: UN.hT.value, dT: UN.dT.value }; if (!RV.hT) { const t = RV.hT = new T.DataTexture(RV.hs, RV.nx, RV.ny, T.RedFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; const d = RV.dT = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); d.needsUpdate = true; RV.ob = RV.fl = new Uint8Array(1); }
  W.void = v; const r = v ? RV : RG; ({ hs, nx, ny, st, x0, z0, dw, dh, cell, ob, fl } = r); UN.hT.value = r.hT; UN.dT.value = r.dT; UN.uH.value.set(x0, z0, st, 0); UN.uD.value.set(x0, z0, v ? nx * st : dw * cell, v ? ny * st : dh * cell);
}
// 景物的顯示切換（一般的暫時查高度不需要）
export function showRealm() { const v = W.void; for (const o of VIS) o.visible = !v; for (const i of inst) { i.im.visible = !v; if (i.sh) i.sh.visible = !v; } if (W.vg) W.vg.visible = v; lx = lz = 1e9; }
export const PL = [];                           // 地面上另外擺的平台：{x,z,w,d,y,ramp?}
export const DYN = [];                          // 會動的障礙：{x,z,r,h,on}

export function groundY(x, z) {
  let gx = (x - x0) / st, gz = (z - z0) / st; gx = Math.max(0, Math.min(nx - 1.001, gx)); gz = Math.max(0, Math.min(ny - 1.001, gz));
  const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, a = hs[j * nx + i], b = hs[j * nx + i + 1], c = hs[(j + 1) * nx + i], d = hs[(j + 1) * nx + i + 1];
  return fx + fz < 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
function flAt(x, z) { let gx = (x - x0) / cell, gz = (z - z0) / cell; if (gx < 0 || gz < 0 || gx >= dw - 1 || gz >= dh - 1) return 0; const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * dw + i; return ((fl[k] * (1 - fx) + fl[k + 1] * fx) * (1 - fz) + (fl[k + dw] * (1 - fx) + fl[k + dw + 1] * fx) * fz) * 0.04; }
const plat = (x, z, h) => { for (const p of PL) if (Math.abs(x - p.x) < p.w / 2 && Math.abs(z - p.z) < p.d / 2) { const y = p.ramp ? p.ramp[2] + (p.ramp[3] - p.ramp[2]) * (z - p.ramp[0]) / (p.ramp[1] - p.ramp[0]) : p.y; if (y > h) h = y; } return h; };
// 把一塊障礙改成可以走的平台：fn 傳回那一格的高度，null 就不動
export function stamp(xa, xb, za, zb, fn) { const o = W.void && RG ? RG.ob : ob, l = W.void && RG ? RG.fl : fl, q = W.void && RG ? RG : { x0, z0, cell, dw }; for (let j = Math.ceil((za - q.z0) / q.cell); q.z0 + j * q.cell < zb; j++) for (let i = Math.ceil((xa - q.x0) / q.cell); q.x0 + i * q.cell < xb; i++) { const x = q.x0 + i * q.cell, z = q.z0 + j * q.cell, y = fn(x, z); if (y === null) continue; o[j * q.dw + i] = 0; l[j * q.dw + i] = Math.max(0, Math.min(255, Math.round((y - (W.void ? 86.8 : groundY(x, z))) / 0.04))); } }
export const floorY = (x, z) => { if (W.dun) return W.dun.floor(x, z); if (LFT.on && !W.void && Math.abs(x - NIGHT[0]) < 4.4 && Math.hypot(x - NIGHT[0], z - NIGHT[1]) < 4.36) return LFT.y; const h = groundY(x, z) + flAt(x, z); return !W.void && Math.abs(x + 203.4) < 9 && Math.abs(z + 11) < 20 ? plat(x, z, h) : h; };
export function obst(x, z) { if (W.dun) return 0; const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= dw || j >= dh ? 0 : ob[j * dw + i] * 0.1; }
export function normalAt(x, z, o = new T.Vector3()) { const e = 1.2; return o.set(groundY(x - e, z) - groundY(x + e, z), 2 * e, groundY(x, z - e) - groundY(x, z + e)).normalize(); }
// 半徑 r 的東西站不站得下；y＝腳的高度（跳過矮障礙）
const hitD = (d, x, z, r) => { if (!d.hx) return Math.hypot(x - d.x, z - d.z) < d.r + r; return Math.abs(x - d.x) < d.hx + r && Math.abs(z - d.z) < d.hz + r; };
export const STEP = 0.4;
// 腳下最高的物體頂端（石頭、牆頭、屋頂…），只算腳踩得到的；沒有就傳回 -1e9
export function topY(x, z, r, y) {
  let t = -1e9; if (W.dun || W.void) return t;
  for (const d of DYN) if (d.on && d.h < 98 && d.h > t && d.h <= y + STEP && hitD(d, x, z, r)) t = d.h;
  const n = Math.max(1, Math.ceil(r / cell));
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = i * r / n, b = j * r / n; if (a * a + b * b > r * r * 1.05) continue; const o = obst(x + a, z + b); if (o > 0.45 && o < 8.6) { const h = groundY(x + a, z + b) + o; if (h > t && h <= y + STEP) t = h; } }
  return t;
}
export function blocked(x, z, r, y = -1e9, stp = 0) {
  if (W.dun) return false;
  for (const d of DYN) if (d.on && hitD(d, x, z, r) && (y < -1e8 || y < d.h - stp)) return true;
  const n = Math.max(1, Math.ceil(r / cell));
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = i * r / n, b = j * r / n; if (a * a + b * b > r * r * 1.05) continue; const o = obst(x + a, z + b); if (o > 0.45 && (y < -1e8 || y < groundY(x + a, z + b) + o - (stp || 0.2))) return true; }
  return false;
}
// 移動（沿牆滑、不能爬太陡、不能走進深水）
export function move(p, dx, dz, r, o = {}) {
  const st_ = Math.ceil(Math.hypot(dx, dz) / 0.3) || 1; let hit = false; dx /= st_; dz /= st_;
  // 主角：用腳的真實高度判斷，物體頂端可以踩，坡和水不擋人（太陡會滑下來、掉進深水會淹死）
  const ok = o.hero && !W.void ? (x, z) => { if (blocked(x, z, r, p.y, STEP)) return false; const q = holeAt(x, z); if (q !== null && p.y < q + 3.5) return true; const y = Math.max(floorY(x, z), -1), c = Math.max(floorY(p.x, p.z), -1); return y < p.y + (o.air ? 0.55 : 0.35) || !o.air && y < c + 0.05 + 1.3 * Math.hypot(x - p.x, z - p.z); } : (x, z) => { if (blocked(x, z, r, o.air ? p.y : -1e9)) return false; const y = floorY(x, z); if (y < -1.0) return W.void && !!o.air && !o.foe; const c = floorY(p.x, p.z); if (o.rim && (y < o.rim - 2 || W.hole?.(x, z) && !W.hole(p.x, p.z))) return false; /* 虛界的敵人自己不會走出島外 */ const d = Math.hypot(x - p.x, z - p.z); return o.air ? y < p.y + 0.5 : (y - c) / (d + 1e-4) < (o.steep || 1.25) || y - c < 0.05; };
  for (let k = 0; k < st_; k++) {
    if (ok(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; continue; }
    hit = true; let m = false;
    for (const a of [0.5, -0.5, 1.0, -1.0, 1.35, -1.35]) { const c = Math.cos(a), s = Math.sin(a), X = (dx * c - dz * s) * c, Z = (dx * s + dz * c) * c; if (ok(p.x + X, p.z + Z)) { p.x += X; p.z += Z; m = true; break; } }
    if (!m) { if (o.hero && !W.void) { if (blocked(p.x, p.z, r, p.y, STEP)) unstick(p, r); } else if (blocked(p.x, p.z, r)) { for (let q = 0.3; q < 4; q += 0.3) { let f = 0; for (let a = 0; a < 6.28; a += 0.5) if (!blocked(p.x + Math.cos(a) * q, p.z + Math.sin(a) * q, r)) { p.x += Math.cos(a) * q; p.z += Math.sin(a) * q; f = 1; break; } if (f) break; } } break; }
  }
  return hit;
}
// 卡在東西裡時慢慢讓開，不會一下子跳走
function unstick(p, r) { for (let q = 0.2; q < 4; q += 0.2) for (let a = 0; a < 6.28; a += 0.4) if (!blocked(p.x + Math.cos(a) * q, p.z + Math.sin(a) * q, r, p.y, STEP)) { const s = Math.min(q, 0.1); p.x += Math.cos(a) * s; p.z += Math.sin(a) * s; return; } }
W.mv = move;
// 射線打地形／障礙，回傳距離
export function ray(o, d, max, step = 0.5) {
  if (W.dun) return W.dun.ray(o, d, max);
  let s = 0.2; while (s < max) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s, g = groundY(x, z), hy = W.void ? null : holeAt(x, z); if (hy !== null && y > hy && y < hy + HH) { s += 0.4; continue; } if (y < g || y < 0) break; const b = obst(x, z); if (b > 0.45 && b < 8.6 && y < g + b) break; if (b >= 8.6 && y < g + 7) break; for (const q of DYN) if (q.on && y < q.h && (q.hx ? Math.abs(x - q.x) < q.hx && Math.abs(z - q.z) < q.hz : Math.hypot(x - q.x, z - q.z) < q.r)) return s; s += step < 0.1 ? step : Math.max(step, Math.min(3, (y - g) * 0.25)); if (y > g + 60 && !W.void) break; }
  return Math.min(s, max);
}

const HGLSL = `
uniform highp sampler2D hT; uniform sampler2D dT; uniform vec4 uH; uniform vec4 uD;
float hAt(vec2 p){vec2 g=clamp((p-uH.xy)/uH.z,vec2(0.),vec2(textureSize(hT,0))-1.001);ivec2 i=ivec2(g);vec2 f=g-vec2(i);float a=texelFetch(hT,i,0).r,b=texelFetch(hT,i+ivec2(1,0),0).r,c=texelFetch(hT,i+ivec2(0,1),0).r,d=texelFetch(hT,i+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
vec4 dAt(vec2 p){return texture2D(dT,(p-uD.xy)/uD.zw+.5/vec2(${'DW'},${'DH'}));}
float flAt(vec2 p){return hAt(p)+dAt(p).g*10.2;}
`;
export let GLSL = '';
export const withU = (sh, ...k) => { for (const n of k) sh.uniforms[n] = UN[n]; };

const inst = [];                                // 近距離才畫的實例
const dm = new T.Matrix4(), dq = new T.Quaternion(), dv = new T.Vector3(), ds = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

const SOUTH = ['spr0', 'spr2', 'l1', 'l2', 'l3', 'gate', 'bridge', 'stone', 'fire', 'cage', 'chest', 'banner', 'hero', 'arm1', 'arm2', 'gun1', 'gun2', 'gun3', 'sword', 'knife', 'pawn', 'pawnB', 'knight', 'knightB', 'bishop', 'bishopB', 'rook', 'queen', 'wking', 'dragon'];
const NORTH = ['l5', 'l6', 'l7', 'l8', 'l8w', 'port', 'mpawn', 'cannon', 'gun4', 'gun5', 'l12'], PAL = ['l9', 'l10', 'l11', 'guard', 'king'], VOID = ['void', 'gm'];
// 河北岸的模型在標題畫面後才開始下載，過橋前備妥
W.north = W.pal = false; W.nk = 0;
const group = (L, fin) => { let q = null; return () => q ??= (async () => { for (const n of L) { for (let t = 0; ; t++) { try { M[n] ??= await loadModel(n); break; } catch (e) { if (t > 3) { q = null; throw e; } await new Promise(r => setTimeout(r, 900 * (t + 1))); } } W.nk++; } props(L); fin(); })(); };
export const loadNorth = group(NORTH, () => { W.north = true; W.onNorth?.(); W.apart?.(); });
// 王宮的模型：機甲戰後或進城前才需要
const palG = group(PAL, () => { W.pal = true; W.onPal?.(); W.apart?.(); }); export const loadPalace = async () => { await loadNorth(); await palG(); }; const vG = group(VOID, () => { W.vd = true; W.onVoid?.(); W.apart?.(); }); export const loadVoid = async () => { await loadPalace(); await vG(); }; W.vd = false; export const NN = [NORTH.length, NORTH.length + PAL.length, NORTH.length + PAL.length + VOID.length];
export const TX = {};                            // 石塊與木料的貼圖（顏色、法線）
export async function loadWorld(on, ren) {
  const names = SOUTH;
  const [w, gi, di, wi, tx, , , ...ms] = await Promise.all([getJSON('w/world.json', on), getImg('w/ground.webp'), getImg('w/data.png'), getImg('w/wave.webp'), Promise.all(['blk', 'blkn', 'wod', 'wodn'].map(n => getImg('w/' + n + '.webp'))), loadLand(), loadLeaf().then(() => getImg('m/win.webp')).then(i => UN.uWin.value = tex(i, { linear: 1, an: 2 })), ...names.map(n => loadModel(n, on))]);
  names.forEach((n, i) => M[n] = ms[i]); ['blk', 'blkn', 'wod', 'wodn'].forEach((n, i) => { const t = TX[n] = new T.Texture(tx[i]); if (n.length < 4) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; }); Object.assign(W, w[0], w[1], w[2], w[3]);
  ({ nx, ny, x0, z0, dw, dh, cell } = W); st = W.step;
  { const b = atob(w[4].h), n = nx * ny; hs = new Float32Array(n); for (let i = 0; i < n; i++) hs[i] = (b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8) / 65535 * 140 - 12; }
  { const c = document.createElement('canvas'); c.width = dw; c.height = dh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(di, 0, 0); const d = g.getImageData(0, 0, dw, dh).data; ob = new Uint8Array(dw * dh); fl = new Uint8Array(dw * dh); for (let i = 0; i < dw * dh; i++) { ob[i] = d[i * 4]; fl[i] = d[i * 4 + 1]; } }
  moldIsle(hs, W); moldRiver(hs, W, ob, fl); for (const [x, z, r, h_ = 0] of [...moldVaults(hs, W), ...moldNooks(hs, W)]) for (let j = Math.ceil((z - r - z0) / cell); z0 + j * cell < z + r; j++) for (let i = Math.ceil((x - r - x0) / cell); x0 + i * cell < x + r; i++) if (Math.hypot(x0 + i * cell - x, z0 + j * cell - z) < r) ob[j * dw + i] = h_;
  const ht = new T.DataTexture(hs, nx, ny, T.RedFormat, T.FloatType); ht.minFilter = ht.magFilter = T.NearestFilter; ht.needsUpdate = true; UN.hT.value = ht; UN.uH.value.set(x0, z0, st, 0);
  const di2 = (() => { const c = document.createElement('canvas'); c.width = dw; c.height = dh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(di, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffff00'; dryGrass(g, W); g.beginPath(); g.arc((NIGHT[0] - x0) / cell, (NIGHT[1] - z0) / cell, 6.7 / cell, 0, 7); g.fill(); return c; })(); // 古老升降機的石盤上不長草
  const dt = tex(di2, { linear: 1 }); dt.generateMipmaps = false; dt.minFilter = T.LinearFilter; UN.dT.value = dt; UN.uD.value.set(x0, z0, dw * cell, dh * cell); GLSL = HGLSL.replace('DW', dw.toFixed(1)).replace('DH', dh.toFixed(1));
  const gt = tex(tintIsle(warpImg(gi, W), W), { an: 4 }); UN.gT.value = gt;
  for (const t of W.trees) if (t[0] === 11) t[0] = 9; W.trees.push(...PLANTED); W.trees = W.trees.filter(t => !SITES.some(q => { const x = t[1] - q[0], z = t[2] - q[1], c = Math.cos(q[2]), n = Math.sin(q[2]); return Math.abs(x * c - z * n) < 8 && Math.abs(x * n + z * c) < 9.5; })); initFar(groundY, ob, dw, dh, cell, x0, z0, W.trees, SZ);
  terrain(gt); water(wi); sky(); grass(); trees(ren); decor(w[5].dec.filter(q => !W.dry(q[1], q[2]))); props(); boards(); shadowMap();
  scene.fog = new T.FogExp2(0xcdb988, 0.0032); scene.add(sun, sun.target, hemi);
  return W;
}

function terrain(gt) {
  const N = new Float32Array(nx * ny * 3), v = new T.Vector3(); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = hs[j * nx + Math.max(0, i - 1)], b = hs[j * nx + Math.min(nx - 1, i + 1)], c = hs[Math.max(0, j - 1) * nx + i], d = hs[Math.min(ny - 1, j + 1) * nx + i]; v.set(a - b, 2 * st, c - d).normalize(); N.set([v.x, v.y, v.z], (j * nx + i) * 3); }
  landNormals(N, nx, ny, st, dw * cell, dh * cell); const mat = landMat(gt, '', UN.uT), mh = landMat(gt, HOLE(), UN.uT);
  const C = 32, grp = new T.Group(); grp.name = 'terrain';
  // 每個頂點四周的三角形各朝哪個方向（取平方平均，左右兩面不會互相抵銷），岩紋照這個方向投影才不會被拉長
  const Fw = new Uint8Array(nx * ny * 4); { const S = new Float32Array(nx * ny * 3), ad = (k, gx, gz) => { const w = Math.hypot(gx, 1, gz), e = 1 / w; S[k] += gx * gx * e; S[k + 1] += e; S[k + 2] += gz * gz * e; }; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1, x1 = (hs[b] - hs[a]) / st, z1 = (hs[c] - hs[a]) / st, x2 = (hs[d] - hs[c]) / st, z2 = (hs[d] - hs[b]) / st; for (const k of [a, b, c]) ad(k * 3, x1, z1); for (const k of [b, c, d]) ad(k * 3, x2, z2); } for (let i = 0; i < nx * ny; i++) { const s = 255 / (S[i * 3] + S[i * 3 + 1] + S[i * 3 + 2] || 1); for (let c = 0; c < 3; c++) Fw[i * 4 + c] = Math.sqrt(S[i * 3 + c] * s / 255) * 255; } }
  for (let cj = 0; cj < ny - 1; cj += C) for (let ci = 0; ci < nx - 1; ci += C) {
    const w = Math.min(C, nx - 1 - ci), h = Math.min(C, ny - 1 - cj), P = [], Q = [], U = [], I = [], Y = []; let mx = -99; for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const k = (cj + j) * nx + ci + i; P.push(x0 + (ci + i) * st, hs[k], z0 + (cj + j) * st); mx = Math.max(mx, hs[k]); Q.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); Y.push(Fw[k * 4], Fw[k * 4 + 1], Fw[k * 4 + 2], 0); U.push((ci + i) / (nx - 1) * (nx - 1) * st / (dw * cell), (cj + j) * st / (dh * cell)); }
    if (mx < -5) continue;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, c = a + w + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('fw', new T.BufferAttribute(new Uint8Array(Y), 4, true)); g.setIndex(I); g.computeBoundingSphere(); const b = g.boundingSphere, hole = Math.hypot(NIGHT[0] - b.center.x, NIGHT[1] - b.center.z) < b.radius + 12 || MOUTHS.some(q => Math.hypot(q.x - b.center.x, q.z - b.center.z) < b.radius + 22), m = new T.Mesh(g, hole ? mh : mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 0.4; m.userData.d = 0; grp.add(m);
  }
  scene.add(grp); W.terr = grp.children; VIS.push(grp);
}

function water(wi) {
  const m = makeWater(GLSL, UN, tex(wi, { linear: 1, an: 4 })), q = new T.Mesh(new T.PlaneGeometry(5200, 4200, 1, 1).rotateX(-Math.PI / 2), m); q.position.y = 0; q.renderOrder = 1; scene.add(q); VIS.push(q); W.water = m;
  const b = new T.Mesh(new T.PlaneGeometry(5200, 4200).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0x4c5c4c })); b.position.y = -9.06; scene.add(b); VIS.push(b);   // 遠海的海床
}
function sky() { const [s] = makeSky(UN.uT); scene.add(s); VIS.push(s); }
// 哪些地方有草：每 4 公尺一格，沒草的整塊略過
let gd, gw;
function grass() {
  const k = Math.round(4 / cell), d = UN.dT.value.image, c = document.createElement('canvas'); c.width = dw; c.height = dh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(d, 0, 0); const a = g.getImageData(0, 0, dw, dh).data; gw = Math.ceil(dw * cell / 4) + 1; const gh = Math.ceil(dh * cell / 4) + 1; gd = new Uint8Array(gw * gh); for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) if (a[(j * dw + i) * 4 + 2] > 14) gd[(j * cell / 4 | 0) * gw + (i * cell / 4 | 0)] = 1;
  const q = makeGrass(GLSL, UN, UN.uT); scene.add(q); VIS.push(q); W.grassG = q;
}
const hasGrass = (x, z, p) => { for (let b = z - p / 2 + 0.5; b < z + p / 2; b += 3.9) for (let a = x - p / 2 + 0.5; a < x + p / 2; a += 3.9) { const i = (a - x0) / 4 | 0, j = (b - z0) / 4 | 0; if (i >= 0 && j >= 0 && i < gw && gd[j * gw + i]) return true; } return false; };

// 四周最低的地面：斜坡上的樹根、草叢才不會懸空
const lowY = (x, z, r) => Math.min(groundY(x + r, z), groundY(x - r, z), groundY(x, z + r), groundY(x, z - r));
function trees(ren) {
  const SC = 0.30, L = W.trees, G = TREE(), base = t => t[4] ?? lowY(t[1], t[2], 0.55 * t[3]) - 0.12;
  // 遠：把同一批樹拍成看板
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new Float32Array(L.length * 4), k = new Float32Array(L.length); L.forEach((t, i) => { o.set([t[1], base(t), t[2], SZ[t[0]] * SC * t[3]], i * 4); k[i] = t[0]; }); g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('k', new T.InstancedBufferAttribute(k, 1)); g.instanceCount = L.length;
  const m = farMat(shootTrees(ren, G), UN.uP), q = new T.Mesh(g, m); q.frustumCulled = false; scene.add(q); VIS.push(q); W.far = m;
  // 近：真的模型
  const lm = leafMat(UN.uT, UN.uP, UN.uFade, { tree: 1 }); for (let t = 0; t < 12; t++) { const list = L.filter(a => a[0] === t).map(a => ({ x: a[1], z: a[2], y: base(a), s: a[3], r: (a[1] * 3.7 + a[2]) % 6.28 })); if (!list.length) continue; add(G[t], lm, list, 68, 200, 1, 1); }
  for (let t = 0; t < 4; t++) add(geo(M.spr2, t), blend(new T.MeshLambertMaterial({ map: M.spr2.map }), 0.8, 0.75, 0, null, 1), W.rocks.filter(a => a[0] === t).map(a => ({ x: a[1], y: a[2], z: a[3], r: a[4], s: a[5] })), 170, 120, 1, 1);
}
const mkI = (g, m, n, recv) => { const im = new T.InstancedMesh(g, m, n); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.receiveShadow = !!recv; im.frustumCulled = false; im.count = 0; scene.add(im); return im; };
function add(g, m, list, R, cap, cast, recv) {
  const n = Math.min(cap, list.length), im = mkI(g, m, n, recv); if (!g.boundingSphere) g.computeBoundingSphere(); const e = { im, list, R, cap: n, cy: g.boundingSphere.center.y, r: g.boundingSphere.radius + 0.4, L: [] }; inst.push(e);
  // 影子用的那份：畫影子時才有數量，畫畫面時是零
  if (cast) { const q = e.sh = mkI(g, m, n, recv); q.castShadow = true; q.onBeforeShadow = () => { q.count = q.userData.n || 0; }; q.onBeforeRender = () => { q.count = 0; }; }
  return im;
}
// 地被
function decor(L) {
  L = L.filter(([t, x, z]) => !W.boards.some(([a, b, c, n]) => { const h = c * n / 2 + (t === 6 || t === 7 ? 1.6 : -2.4); return Math.abs(x - a) < h && Math.abs(z - b) < h; }));   // 棋盤廣場的石板上不長東西
  const PT = PLANT(), LT = LITTER(); DECOR.forEach(([Rr, cap, wind], t) => { const list = L.filter(a => a[0] === t).map(a => ({ x: a[1], z: a[2], y: lowY(a[1], a[2], 0.3 * a[3]) - 0.02, s: a[3] * 1.15, r: (a[1] * 5.3 + a[2] * 2.1) % 6.28 })); if (!list.length) return; if (PT[t]) { for (const q of list) q.s *= PT[t][1]; add(PT[t][0], leafMat(UN.uT, UN.uP, UN.uFade, { R: Rr }), list, Rr, cap, t === 0, 1); return; } add(LT[t], litterMat(t, Rr, wind, sh => withU(sh, 'uT', 'uP', 'gT', 'uD')), list, Rr, cap, t > 5 && t < 8, 1); }); }
// 棋盤廣場：一塊塊石板，越靠外缺得越多
function boards() {
  const g = slabGeo(), m = blend(new T.MeshLambertMaterial({ map: slabTex() }), 0.075, 0), q = new T.Quaternion(), e = new T.Quaternion(), v = new T.Vector3(), n = new T.Vector3(), s = new T.Vector3(), M4 = new T.Matrix4(), col = new T.Color(), a = new T.Color(), b = new T.Color(); let k0 = 5; const r = () => (k0 = k0 * 16807 % 2147483647) / 2147483647;
  for (const [cx, cz, cell_, N, tl, td] of W.boards) {
    const w = cell_ / Math.max(1, Math.round(cell_ / 2)), k = Math.round(N * cell_ / w), L = []; a.setHex(tl); b.setHex(td);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const ed = Math.min(i, j, k - 1 - i, k - 1 - j), c = Math.hypot(i - k / 2 + 0.5, j - k / 2 + 0.5) / (k / 2), miss = ed === 0 ? 0.42 : ed === 1 ? 0.18 : ed === 2 ? 0.07 : 0.015; if (r() < miss + (c > 1.12 ? 0.3 : 0)) continue; L.push([cx + (i + 0.5 - k / 2) * w, cz + (j + 0.5 - k / 2) * w, Math.floor((i + 0.5) * w / cell_) + Math.floor((j + 0.5) * w / cell_) & 1, ed]); }
    for (let i = L.length; i--;) if (normalAt(L[i][0], L[i][1], n).y < 0.955) L.splice(i, 1); const im = new T.InstancedMesh(g, m, L.length); L.forEach(([x, z, d, ed], i) => { normalAt(x, z, n); q.setFromUnitVectors(UP, n); e.setFromAxisAngle(UP, (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * (ed < 2 ? 0.16 : 0.04)); q.multiply(e); const tilt = ed < 2 ? 0.05 : 0.012; e.setFromAxisAngle(v.set(r() - 0.5, 0, r() - 0.5).normalize(), (r() - 0.5) * 2 * tilt); q.multiply(e); const f = 0.965 - r() * 0.05; M4.compose(v.set(x, groundY(x, z) + 0.085 - r() * (ed < 2 ? 0.05 : 0.02), z), q, s.set(w * f, 0.7, w * f)); im.setMatrixAt(i, M4); im.setColorAt(i, col.copy(d ? b : a).multiplyScalar(0.86 + r() * 0.24)); });
    im.receiveShadow = true; im.computeBoundingSphere(); im.userData.B = [cx, cz]; scene.add(im); VIS.push(im); (W.slabs ??= []).push(im);
  } }
const inGpu = {}; let lx = 1e9, lz = 1e9;
const CF = new T.Frustum(), CM = new T.Matrix4(), CS = new T.Sphere();
function updateNear(p, cam) {
  if (Math.hypot(p.x - lx, p.z - lz) >= 3) { lx = p.x; lz = p.z; for (const e of inst) { const R = e.R, q = []; for (const a of e.list) { if (Math.abs(a.x - lx) > R || Math.abs(a.z - lz) > R) continue; const d = Math.hypot(a.x - lx, a.z - lz); if (d > R) continue; a.d = d; a.m ??= new Float32Array(dm.compose(dv.set(a.x, a.y, a.z), dq.setFromAxisAngle(UP, a.r), ds.setScalar(a.s)).elements); q.push(a); } q.sort((a, b) => a.d - b.d); if (q.length > e.cap) q.length = e.cap; e.L = q; } }
  cull(cam);
}
const put = (im, n) => { const a = im.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, n * 16); a.needsUpdate = true; };
export function cull(cam) {
  if (cam) CF.setFromProjectionMatrix(CM.multiplyMatrices(cam.projectionMatrix, CM.copy(cam.matrixWorld).invert())); const t = sun.target.position, h = SHD.half;
  for (const e of inst) {
    const A = e.im.instanceMatrix.array, B = e.sh?.instanceMatrix.array; let n = 0, m = 0; for (const a of e.L) { const y = a.y + e.cy * a.s, r = e.r * a.s; if (B && SHD.on) { const X = a.x - t.x, Y = y - t.y, Z = a.z - t.z; if (Math.abs(X * sx.x + Y * sx.y + Z * sx.z) < h + r && Math.abs(X * sy.x + Y * sy.y + Z * sy.z) < h + r) { B.set(a.m, m * 16); m++; } } if (cam) { CS.center.set(a.x, y, a.z); CS.radius = r; if (!CF.intersectsSphere(CS)) continue; } A.set(a.m, n * 16); n++; }
    e.im.count = n; if (n) put(e.im, n); if (B) { e.sh.userData.n = m; if (m) put(e.sh, m); }
  }
}
W.cull = cull;

// 接縫融合：靠近地面的部分漸漸換成腳下的地面顏色，看起來像從土裡長出來
// gnd：模型自己帶著一塊地面時，那塊地面改用和地形同一套材質（用原圖的綠／紅比例認出來）
export function blend(m, hgt = 0.9, dust = 0.35, tint = 0, gnd = null, rk = 0, wl = 1, win = 0) {
  if (rk || m.normalMap || !m.map) wl = 0; const tha = wl && [1, 2, 3, 7].includes(win); const old = m.onBeforeCompile; m.onBeforeCompile = (sh, ren) => { old?.call(m, sh, ren); withU(sh, 'hT', 'dT', 'uH', 'uD', 'gT', 'uNight', 'uWin'); if (gnd || rk || wl) landU(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 bP;varying float bN;').replace('#include <project_vertex>', `#include <project_vertex>
    {vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
    #ifdef USE_INSTANCING
    q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
    #endif
    bP=(modelMatrix*q).xyz;bN=normalize(mat3(modelMatrix)*nn).y;}`);
    if (rk !== 1) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(uW>.5)reflectedLight.indirectDiffuse*=1.+.60*(1.-abs(bN));');
    if (gnd) sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + GROUND_GLSL).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gk>.01)normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vec3(0.,1.,0.)*.9+inverseTransformDirection(normal,viewMatrix)*.6+gn),0.)).xyz),gk));');
    if (wl) sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + WALL_GLSL + (tha ? THATCH_GLSL : '')).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float d_=length(vFogW);if(d_<90.){vec3 n_=wallN(inverseTransformDirection(normal,viewMatrix),bP,vMapUv,d_,${wl.toFixed(2)}*(1.-.75*wG));normal=normalize((viewMatrix*vec4(normalize(n_+wD),0.)).xyz);}}`).replace('#include <emissivemap_fragment>', win ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.52,.17)*wG*uNight*(.35+1.5*smoothstep(.40,.56,texture2D(uCN,floor(bP.xz/3.1)*.137+floor(bP.y/2.7)*.31).r));' : '#include <emissivemap_fragment>');
    if (rk) sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + ROCK_GLSL).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(rkA>.01)normal=normalize((viewMatrix*vec4(normalize(inverseTransformDirection(normal,viewMatrix)+rkN*rkA),0.)).xyz);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 bP;varying float bN;uniform sampler2D gT;${win ? 'uniform sampler2D uWin;uniform float uNight;' : ''}${gnd || rk || wl ? LANDU : ''}${GLSL}
    float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>', `#include <map_fragment>${rk ? '\nvec3 rkN=vec3(0.);float rkA=0.;' : ''}
    ${wl ? `vec3 wO=diffuseColor.rgb,wD;float wG=${win ? `texture2D(uWin,vec2((vMapUv.x+${(win - 1) / 3 | 0}.)/3.,vMapUv.y)).${'rgb'[(win - 1) % 3]}` : '0.'};diffuseColor.rgb*=wallC(bP,length(vFogW),wO,${wl.toFixed(2)}*(1.-.85*wG),wD);${tha ? '{float th=thK(wO,bP)*(1.-wG);if(th>.01)diffuseColor.rgb*=mix(vec3(1.),thatchC(bP,length(vFogW),wD,th),th);}' : ''}` : ''}
    {float up=bP.y-hAt(bP.xz),n=bn(bP.xz*2.3+bP.y*1.7)*.6+bn(bP.xz*7.+bP.y*5.)*.4;float k=smoothstep(${hgt.toFixed(2)},0.,up+(n-.5)*${(hgt * 0.9).toFixed(2)})*.96;k=max(k,smoothstep(.62,.95,bN+(n-.5)*.5)*${dust.toFixed(2)}*smoothstep(${(hgt * 5).toFixed(2)},${hgt.toFixed(2)},up));vec3 gc=texture2D(gT,(bP.xz-uD.xy)/uD.zw).rgb;${tint ? `{float l=dot(diffuseColor.rgb,vec3(.33)),g=dot(gc,vec3(.33))+.02;diffuseColor.rgb=mix(diffuseColor.rgb,gc*(l/g)*mix(1.,clamp(g/.26,.35,1.1),.8),${tint.toFixed(2)});}` : ''}${rk === 1 ? `{float l=dot(diffuseColor.rgb,vec3(.33)),gw=smoothstep(1.03,.86,gc.g/(gc.r+1e-3));vec3 st_=mix(vec3(.300,.272,.222),gc*mix(1.,.24/(dot(gc,vec3(.33))+.02),.45),gw);diffuseColor.rgb=st_*clamp(.45+l*3.2,.55,1.25);rkA=1.;}` : rk === 2 ? `{vec3 o=texture2D(map,vMapUv).rgb;rkA=smoothstep(1.55,1.95,o.r/(o.g+1e-4))*smoothstep(.07,.14,o.r)*smoothstep(1.2,3.,up);}` : ''}${rk ? `if(rkA>.01){float rh_;vec3 k_=rockC(bP,normalize(cross(dFdx(bP),dFdy(bP))),length(vFogW),rkN,rh_);diffuseColor.rgb*=mix(vec3(1.),k_,.9*rkA);}` : ''}${wl || gnd || rk ? `if(k>.02){vec3 a=abs(normalize(cross(dFdx(bP),dFdy(bP))+1e-9)),X=dFdx(bP)/2.6,Y=dFdy(bP)/2.6;bool ty=a.y>.6,tx=a.x>a.z;vec2 q=(ty?bP.xz:tx?bP.zy:bP.xy)/2.6,qx=ty?X.xz:tx?X.zy:X.xy,qy=ty?Y.xz:tx?Y.zy:Y.xy;float gg=step(1.02+(n-.5)*.2,gc.g/(gc.r+1e-3));vec3 gd=textureGrad(tC,vec3(q,1.-gg),qx,qy).rgb/mix(vec3(.1776,.1172,.0527),vec3(.1128,.1343,.035),gg);gc*=mix(vec3(1.),gd,.85);}` : ''}diffuseColor.rgb=mix(diffuseColor.rgb,gc*(.82+.36*n),k);}${gnd ? `
    float gk=0.;vec3 gn=vec3(0.);{vec2 uv=bP.xz/3.2,dx=dFdx(uv),dy=dFdy(uv);vec3 o=texture2D(map,vMapUv).rgb;float r=o.g/(o.r+1e-4),s=1.-min(o.r,min(o.g,o.b))/(max(o.r,max(o.g,o.b))+1e-4);gk=smoothstep(${(gnd[0] - 0.05).toFixed(2)},${(gnd[0] + 0.05).toFixed(2)},r)*(1.-smoothstep(${(gnd[1] - 0.04).toFixed(2)},${(gnd[1] + 0.04).toFixed(2)},r))*smoothstep(.24,.36,s)*smoothstep(.50,.72,bN)*smoothstep(.9,.4,abs(bP.y-flAt(bP.xz)));if(gk>.01){vec2 q=(bP.xz-uD.xy)/uD.zw;float cn=texture2D(uCN,bP.xz*.021).g,cm=texture2D(uCN,bP.xz*.0043).r;vec3 al=groundC(bP.xz,uv,dx,dy,matW(q,cn),texture2D(gT,q).rgb,length(vFogW),gn);diffuseColor.rgb=mix(diffuseColor.rgb,al*(1.+(cm-.5)*.34+(cn-.5)*.16),gk);}}` : ''}`); }; m.customProgramCacheKey = () => 'bl' + hgt + '_' + dust + '_' + tint + '_' + (gnd || '') + '_' + rk + '_' + wl + '_' + win + (m.normalMap ? 'n' : '') + '_' + (old ? old.toString().length : 0); return m; }
// 接地高度、灰塵、染色、自帶地面、岩壁、近看細節、夜裡亮燈的窗
// 每個模型的 [貼地高度, 積塵, 染色, 地面色, 岩石, 近看細節, 夜裡亮窗在 win.webp 的第幾張]
const BL = { l1: [1.6, 0.3, 0, [0.72, 2], 0, 1, 3], l2: [1.8, 0.6], l3: [2.2, 0.6, 0, [0.42, 0.72], 2], l5: [1.4, 0.5, 0, [0.42, 0.72], 0, 1, 7], l6: [1.2, 0.4, 0, null, 0, 1, 2], l7: [1.2, 0.4, 0, null, 0, 1, 4], l9: [1.2, 0.4], l10: [1.2, 0.3, 0, null, 0, 1, 5], l11: [1.2, 0.3, 0, null, 0, 1, 9], l12: [1.8, 0.3, 0, null, 0, 1, 6], spr0: [0.8, 0, 0, null, 0, 1, 1], gate: [2.6, 0.5], stone: [0.7, 0.4, 0, null, 0, 0.5], fire: [0.16, 0, 0, null, 0, 0.25], bridge: [0.9, 0.3], l8: [1.6, 0.2], l8w: [1.6, 0.2], banner: [0.4, 0, 0, null, 0, 0.35], cage: [0.3, 0, 0, null, 0, 0.6] };
export const mats = {};
export function lam(n, o = {}) { return mats[n + (o.k || '')] ??= ((m) => BL[n] ? blend(m, ...BL[n]) : m)(new T.MeshLambertMaterial({ map: M[n].map, alphaTest: o.a ? 0.5 : 0, ...o.m })); }
const gc = {}; export function gm(n, part = -1) { return gc[n + part] ??= n === 'ultra' ? longGrip(geo(M[n], part)) : geo(M[n], part); }
// 特大劍的握柄加長 12 公分，讓兩手握得開；柄尾形狀不變、劍身不動
function longGrip(g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 8) p.setZ(i, z - 12 * Math.min(1, (8 - z) / 42)); } p.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
const farP = [];
// 城牆：每一段都貼著地面蓋，段與段之間用同一面牆切下來的一截補滿，不留縫
function sink(g, x, y, z, r, s, sx = s, sy = s, lo = -1e9) { const p = g.attributes.position, c = Math.cos(r), d = Math.sin(r); for (let i = 0; i < p.count; i++) if (p.getY(i) * sy < 1) { let h; const X = p.getX(i) * sx, Q = p.getZ(i) * s;  h = groundY(x + X * c + Q * d, z - X * d + Q * c) - y - 0.5; if (h < lo) h = lo; if (h < p.getY(i) * sy) p.setY(i, h / sy); } p.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
const midY = (a, b) => { const l = []; for (let i = 0; i <= 12; i++) l.push(groundY(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12)); return l.sort((p, q) => p - q)[6] - 0.2; };
const wend = (q, x) => [q[2] + Math.cos(q[5]) * x * q[6], q[4] - Math.sin(q[5]) * x * q[6]];
// 從城牆模型切出 x 在 a～b 之間的一截（不含塔樓），平移到以 0 為中心
function slab(a, b) {
  const g = gm('l8w'), A = ['position', 'normal', 'uv'].map(k => g.attributes[k]), o = [[], [], []], ix = g.index.array, get = i => A.flatMap(t => t.itemSize > 2 ? [t.getX(i), t.getY(i), t.getZ(i)] : [t.getX(i), t.getY(i)]);
  const cut = (P, w, s) => { const R = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = (p[0] - w) * s, v = (q[0] - w) * s; if (u >= 0) R.push(p); if (u * v < 0) { const k = u / (u - v); R.push(p.map((e, j) => e + (q[j] - e) * k)); } } return R; };
  for (let t = 0; t < ix.length; t += 3) { let P = [get(ix[t]), get(ix[t + 1]), get(ix[t + 2])]; if (P.every(p => p[0] < a) || P.every(p => p[0] > b)) continue; P = cut(cut(P, a, 1), b, -1); for (let i = 1; i < P.length - 1; i++) for (const p of [P[0], P[i], P[i + 1]]) { o[0].push(p[0] - (a + b) / 2, p[1], p[2]); o[1].push(p[3], p[4], p[5]); o[2].push(p[6], p[7]); } }
  const r = new T.BufferGeometry(); o.forEach((v, i) => r.setAttribute(['position', 'normal', 'uv'][i], new T.Float32BufferAttribute(v, i > 1 ? 2 : 3))); return r;
}
function wallFill() {
  const L = W.props.filter(q => q[0] === 'l8' || q[0] === 'l8w').sort((a, b) => a[2] - b[2]), s = 0.34, C = {};
  for (let i = 1; i < L.length; i++) {
    const p = L[i - 1], q = L[i], a = wend(p, p[0] === 'l8' ? 58 : 44), b = wend(q, q[0] === 'l8' ? -58 : -52), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = T.MathUtils.clamp(l / s, 12, 80), k = w.toFixed(1), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    // 高度跟兩邊接的牆一致，取比較高的那一段再低一點點，表面才不會疊在一起
    const y = Math.max(p[0] === 'l8' ? q[3] : p[3], q[0] === 'l8' ? p[3] : q[3]) - 0.12, m = new T.Mesh(sink((C[k] ??= slab(8 - w / 2, 8 + w / 2)).clone(), x, y, z, r, s, s, s * TALL), lam('l8w')); m.position.set(x, y, z); m.rotation.y = r; m.scale.set(s, s * TALL, s * 0.95); m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = 'l8w'; m.userData.R = 720; scene.add(m); farP.push(m);
  }
}
function props(only = null) {
  if (only?.includes('l8w')) { for (const q of W.props) if (q[0] === 'l8w') q[3] = Math.max(q[3], midY(wend(q, -55), wend(q, 50))); const L = W.props.filter(q => q[0] === 'l8w').sort((a, b) => a[2] - b[2]); L[0][3] = L[1][3]; L.at(-1)[3] = L.at(-2)[3]; wallFill(); wallEnds(W, scene, DYN, blend(new T.MeshLambertMaterial({ color: 0xe4d6b8, map: TX.blk, normalMap: TX.blkn }), 0.7, 0.2), farP); }
  for (const [n, part, x, y, z, r, s] of W.props) { if (only ? !only.includes(n) : NORTH.includes(n) || PAL.includes(n)) continue; if (n === 'l1') { const p = gm(n, part).attributes.position, c = Math.cos(r), d = Math.sin(r); for (let i = 0; i < p.count; i++) { const X = p.getX(i) * s, Q = p.getZ(i) * s, a = x + X * c + Q * d, b = z - X * d + Q * c; if (Math.abs(a - CEL[0]) > 9 || Math.abs(b - CEL[2]) > 10) continue; const k = cellarCut(a, b), g = groundY(a, b) - y, Y = p.getY(i) * s - g; if (k < 1 && Y > 0) p.setY(i, (g + Y * k - 0.08 * (1 - k)) / s); } } if (n === 'gate') { const p = gm(n, part).attributes.position, c = Math.cos(r), d = Math.sin(r); for (let i = 0; i < p.count; i++) { const Y = p.getY(i) * s; if (Y < 1) { const X = p.getX(i) * s, Q = p.getZ(i) * s; p.setY(i, Math.min(Y, groundY(x + X * c + Q * d, z - X * d + Q * c) - y - 0.4 + Math.max(0, Y) * 0.3) / s); } } } const m = new T.Mesh(n === 'l8w' ? sink(gm(n, part).clone(), x, y, z, r, s, s, s * TALL, W.wends.some(q => q[2] === x) ? -1.6 : -1e9) : n === 'bridge' && z < 0 ? longBridge(gm(n, part), s) : gm(n, part), lam(n, {})); m.position.set(x, y, z); m.rotation.y = r; m.scale.set(s, n === 'l8w' ? s * TALL : s, s); m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = n; scene.add(m); m.userData.R = n === 'l12' ? 900 : n === 'l8' || n === 'l8w' ? 720 : Math.max(150, gm(n, part).boundingSphere.radius * s * 16); farP.push(m); if (n === 'gate') W.gateMesh = m; if (n === 'l12') for (const [g, q] of [[cragGeo(groundY, y), blend(new T.MeshLambertMaterial({ color: 0x8a857c }), 0.8, 0.75, 0, null, 1)], [terraceGeo(groundY, y), blend(new T.MeshLambertMaterial({ color: 0xeaddc4, map: TX.blk, normalMap: TX.blkn, vertexColors: true }), 0.7, 0.2)]]) { const c = new T.Mesh(g, q); g.translate(-x, 0, -z); c.position.set(x, 0, z); c.updateMatrix(); c.castShadow = c.receiveShadow = true; c.matrixAutoUpdate = false; c.name = 'crag'; c.userData.R = 900; scene.add(c); farP.push(c); } }
}

// ---- 近處的陰影：跟著玩家走，只涵蓋鏡頭前方一帶 ----
export const SHD = { on: true, half: 38, res: 2048, set(hi) { const r = hi ? 3072 : 2048; if (r === SHD.res) return; SHD.res = r; SHD.half = hi ? 45 : 38; const m = sun.shadow.map; if (!m) return; m.depthTexture.dispose(); m.dispose(); shadowMap(); smI = 0; sun.shadow.needsUpdate = true; } };
function shadowMap() {
  const s = sun.shadow, d = new T.DepthTexture(SHD.res, SHD.res, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; s.mapSize.set(SHD.res, SHD.res); s.map = new T.WebGLRenderTarget(SHD.res, SHD.res, { depthTexture: d, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); const c = s.camera; c.left = c.bottom = -SHD.half; c.right = c.top = SHD.half; c.near = 20; c.far = 230; c.updateProjectionMatrix(); s.bias = -0.0006; s.normalBias = 0.06; L.uSM.value = d; L.uSMx.value = s.matrix; L.uSMp.value.set(1 / SHD.res, 0.045, 1, 0);
}
const sx = new T.Vector3(), sy = new T.Vector3(), sc = new T.Vector3(), LD = new T.Vector3(0, 1, 0), fw = new T.Vector3();
// 影子的格子對齊，走動時邊緣才不會閃
function aimSun(p, cam) {
  fw.set(0, 0, -1); if (cam) fw.applyQuaternion(cam.quaternion); fw.y = 0; fw.normalize(); sc.set(p.x + fw.x * SHD.half / 2, p.y + 2, p.z + fw.z * SHD.half / 2); sx.crossVectors(UP, LD).normalize(); sy.crossVectors(LD, sx); const t = 2 * SHD.half / SHD.res, a = Math.round(sc.dot(sx) / t) * t, b = Math.round(sc.dot(sy) / t) * t, c = Math.round(sc.dot(LD)); sun.target.position.copy(sx).multiplyScalar(a).addScaledVector(sy, b).addScaledVector(LD, c); sun.position.copy(sun.target.position).addScaledVector(LD, 120); sun.target.updateMatrixWorld();
}
W.tramp = trample; let smI = 0; W.pre = ren => { if (!smI && sun.shadow.map) { smI = 1; ren.initRenderTarget(sun.shadow.map); } /* 低畫質不畫陰影，陰影圖也要先建好，不然顯示卡會拒絕畫 */ L.uSMp.value.z = SHD.on ? 1 : 0; if (!W.void) farShadow(ren, L.uSunW.value); };

// ---- 晝夜 ----
const cT = new T.Color(), warm = new T.Color('#5a2c20'), CL = new T.Vector2(); W.drift = 0;
export let lairK = 0; let isleStep = null; const GREY = new T.Color(), mistK = p => 1 - T.MathUtils.smoothstep(Math.max(ISL.ring(p.x, p.z), 1 + (p.y - ISL.top) / 90), 1.06, 1.42);
export function updateWorld(dt, p, cam) {
  W.t += dt; UN.uT.value = W.t; UN.uP.value.set(p.x, p.y, p.z); if (!W.hold) W.day = (W.day + dt / 780) % 1; const d = W.day, n = timeOfDay(d);
  const B = W.lair, q = Math.hypot(p.x - B[0], p.z - B[1]); lairK += ((q < 90 ? Math.min(1, (90 - q) / 45) : 0) - lairK) * Math.min(1, dt * 2);
  const ad = Math.abs(d - 0.5), night = T.MathUtils.smoothstep(ad, 0.27, 0.36); UN.uNight.value = night; W.night = night;
  const an = (d - 0.25) * Math.PI * 2, v = UN.uSun.value.set(Math.cos(an) * 0.8, Math.max(-0.4, Math.sin(an) * 0.9), 0.42).normalize(), lv = dv.copy(v); if (night > 0.5) lv.set(-v.x, 0.75, 0.5).normalize(); else if (lv.y < 0.25) { lv.y = 0.25; lv.normalize(); }
  const low = T.MathUtils.smoothstep(ad, 0.17, 0.25) * (1 - night), day = 1 - night; // low：太陽貼近地平線
  // 日月交班時先暗下來再換方向；光的方向一小格一小格地動，影子邊緣才穩
  const swap = T.MathUtils.smoothstep(Math.abs(ad - 0.315), 0, 0.022); if (LD.dot(lv) < 0.999996) LD.copy(lv);
  if (W.void) { voidLight(p); return; }
  const lk = lairK, dim = 1 - 0.30 * lk; aimSun(p, cam); sun.color.copy(n.s); const ul = SHD.res > 2048 ? 1 : 0; sun.intensity = n.si * swap * dim * (1.10 + 0.08 * low) * (1 + 0.24 * ul); hemi.color.copy(n.h).lerp(warm, lk * 0.45); hemi.groundColor.copy(n.g).lerp(warm, lk * 0.6); hemi.intensity = n.hi * (1 - 0.15 * lk) * (1 - 0.05 * day) * (1 - 0.16 * ul);
  L.uSunW.value.copy(LD); L.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity); L.uSkyC.value.copy(hemi.color).multiplyScalar(hemi.intensity); L.uGndC.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity);
  cT.copy(warm).multiplyScalar(0.25 + 0.75 * Math.min(1, n.si / 4)); L.uFogA.value.copy(n.a).lerp(cT, lk * 0.7); L.uFogB.value.copy(n.b).lerp(cT, lk * 0.6); SK.zen.value.copy(n.z).lerp(cT, lk * 0.6); L.uAir.value.set(0.72 + 0.16 * low, 1, 1.42 - 0.20 * low); L.uFogG.value.set(0.00125 + 0.0003 * night + 0.0016 * lk, 0.030, 2, 0.0010 + 0.0008 * night + 0.0009 * T.MathUtils.smoothstep(ad, 0.16, 0.24) * (1 - night)); scene.fog.color.copy(L.uFogA.value); scene.fog.density = 0.003;
  SK.uN.value = night; SK.sunD.value.copy(v); SK.cLit.value.copy(n.s).multiplyScalar(night > 0.5 ? 0.16 : 0.35 + 0.65 * Math.min(1, n.si / 4)); SK.cShd.value.copy(n.h).multiplyScalar(n.hi * (0.42 - 0.20 * night)).lerp(cT, lk * 0.5); SK.sunK.value = night > 0.5 ? swap : swap;
  const mk = W.mk = mistK(p); if (mk > 0) { const g = GREY.setRGB(0.262, 0.309, 0.309).multiplyScalar(0.16 + 0.84 * (1 - night)); L.uFogA.value.lerp(g, mk); L.uFogB.value.lerp(g, mk); SK.zen.value.lerp(g, mk); SK.cLit.value.lerp(g, mk); SK.cShd.value.lerp(g, mk); SK.sunK.value *= 1 - mk; L.uFogG.value.x += 0.030 * mk * mk; sun.intensity *= 1 - 0.6 * mk; L.uSunC.value.multiplyScalar(1 - 0.6 * mk); scene.fog.color.copy(L.uFogA.value); }
  (W.dayC ??= new T.Color()).copy(hemi.color).multiplyScalar(hemi.intensity * 0.30); W.dayC.r += sun.color.r * sun.intensity * 0.10; W.dayC.g += sun.color.g * sun.intensity * 0.10; W.dayC.b += sun.color.b * sun.intensity * 0.10;
  if (LFT.deep > 0 && !W.dun) { const k = LFT.deep; sun.intensity *= 1 - k; L.uSunC.value.multiplyScalar(1 - k); hemi.color.lerp(DPA, k); hemi.groundColor.lerp(DPB, k); hemi.intensity += (2.2 - hemi.intensity) * k; L.uSkyC.value.copy(hemi.color).multiplyScalar(hemi.intensity); L.uGndC.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity); } // 沉進石井：陽光照不到了
  isleStep ??= buildIsle(scene); isleStep(dt, p, 1 - night, L.uFogA.value); W.drift = W.t; L.uCl.value.set(W.drift * 0.00052, W.drift * 0.00023, 0.44 + 0.06 * Math.sin(W.t * 0.004), 0.62 * (1 - night * 0.4)); W.ev = n.ev; const lu = (n.hi * 0.80 + n.si * 0.55) / Math.PI; W.lum = Math.min(1, lu); growBack(dt); if (cam) updateGrass(cam, groundY, hasGrass);
  updateNear(p, cam); if ((W.fc = (W.fc || 0) + 1) % 12 === 0) { const on = {}; for (const m of farP) { const d = Math.hypot(m.position.x - p.x, m.position.z - p.z); m.visible = d < Math.min(720, m.userData.R); if (d < m.userData.R + 80) on[m.name] = 1; } for (const n of ['l1', 'l2', 'l3', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'l11']) if (!on[n] && M[n] && inGpu[n]) { M[n].map.dispose(); inGpu[n] = 0; } else if (on[n]) inGpu[n] = 1; for (const b of W.slabs) b.visible = Math.hypot(b.userData.B[0] - p.x, b.userData.B[1] - p.z) < 260; for (const c of W.terr) { const s = c.geometry.boundingSphere, q = c.userData.d = Math.hypot(s.center.x - p.x, s.center.z - p.z); c.visible = q < 640 + s.radius; } }
}
const DPA = new T.Color(0x7f9be0), DPB = new T.Color(0x34364f);
// 虛界的光：左後方一盞冷白的月光，四周是紫色的天光
function voidLight(p) {
  const k = W.vk || 0, v = UN.uSun.value.set(-0.45, 0.78, 0.44).normalize(), tx = 2 * SHD.half / SHD.res; sun.target.position.set(Math.round(p.x / tx) * tx, p.y, Math.round(p.z / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(v, 120); W.ev = 1; sun.color.setRGB(1, 0.90, 0.84); sun.intensity = 2.5 - k * 0.5; hemi.color.setRGB(0.80, 0.70, 1); hemi.groundColor.setRGB(0.42, 0.24, 0.62); hemi.intensity = 2.0; scene.fog.color.setRGB(0.080, 0.044, 0.150); scene.fog.density = 0.0042; UN.uNight.value = 1; W.night = 1; W.lum = 1; if (W.vsky) W.vsky.uniforms.uK.value += (k - W.vsky.uniforms.uK.value) * 0.03;
}
