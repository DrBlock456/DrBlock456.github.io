// 兩個表面剛好貼在同一個平面上時，顯示卡分不出前後，畫面會出現一條條閃爍的橫紋。
// 場景建好後跑一次：方塊往內縮一點點錯開；其他形狀照 sepdata.js 的清單移開
import * as T from './three.js?v=cea3a534'; import { NUDGE } from './sepdata.js?v=cea3a534';
const done = new WeakSet(), { abs, min, max, hypot, floor, round } = Math, C = 4, GAP = 0.006, EPS = 0.0055;
const isBox = g => { const P = g.attributes.position; if (P.count !== 24 || !g.index || g.index.count !== 36) return 0; const S = [abs(P.getX(0)), abs(P.getY(0)), abs(P.getZ(0))]; for (let i = 1; i < 24; i++) if (abs(abs(P.getX(i)) - S[0]) > 1e-4 || abs(abs(P.getY(i)) - S[1]) > 1e-4 || abs(abs(P.getZ(i)) - S[2]) > 1e-4) return 0; return S.map(v => v * 2); };
const solid = m => m && !Array.isArray(m) && !m.transparent && m.depthWrite && !m.polygonOffset && !m.isShaderMaterial;
// 會走動的東西（主角、敵人）不要動
export const parts = (list, root) => { const s = new Set(), walk = (o, d) => { if (!o || typeof o !== 'object' || d > 2) return; if (o.isObject3D) { if (o !== root) s.add(o); return; } for (const k in o) { if (k === 'scene' || k === 'world') continue; const v = Object.getOwnPropertyDescriptor(o, k)?.value; if (v && typeof v === 'object') walk(v, d + 1); } }; for (const e of list) walk(e, 0); return s; };
export function separate(root, skip, key) {
  const inst = [], rest = []; root.updateMatrixWorld(true);
  const go = o => { if (skip?.has(o) || o.userData.nosep) return; if (o.isMesh && !o.isSkinnedMesh && !done.has(o) && solid(o.material) && !o.geometry.isInstancedBufferGeometry && o.geometry.attributes.position) { done.add(o); o.isInstancedMesh && o.instanceMatrix.usage !== T.DynamicDrawUsage && isBox(o.geometry) ? inst.push(o) : rest.push(o); } for (const c of o.children) go(c); }; go(root);
  boxes(inst); const L = NUDGE[key] || {}, seen = root.userData.seen ??= new Map(), K = rest.map(m => sign(m, seen)); rest.forEach((m, i) => { m.userData.sg = K[i]; if (L[K[i]]) nudge(m, L[K[i]]); }); for (const m of rest) { if (m.isInstancedMesh && m.count > 1 && m.geometry.type === 'ExtrudeGeometry') jitter(m); }
}
// 每塊方塊的世界座標：p 中心、h 半長、c 是哪一條邊朝向該軸；斜放的只管還貼齊軸向的那幾面
function boxes(L) {
  const G = new Map(), W = new T.Matrix4(), M = new T.Matrix4(), IV = new T.Matrix3(), d = new T.Vector3();
  for (const m of L) {
    const S = isBox(m.geometry), A = m.instanceMatrix.array; IV.setFromMatrix4(m.matrixWorld).invert(); let any = false;
    for (let n = 0; n < m.count; n++) {
      m.getMatrixAt(n, M); W.multiplyMatrices(m.matrixWorld, M); const e = W.elements, p = [e[12], e[13], e[14]], h = [0, 0, 0], c = [-1, -1, -1], len = [0, 0, 0]; let bad = 0;
      for (let i = 0; i < 3; i++) { const v = [e[i * 4] * S[i], e[i * 4 + 1] * S[i], e[i * 4 + 2] * S[i]], l = len[i] = hypot(...v); if (l < 1e-4) { bad = 1; break; } const k = v.findIndex(q => abs(q) > l * 0.9999); if (k >= 0) c[k] = i; for (let j = 0; j < 3; j++) h[j] += abs(v[j]) / 2; }
      if (bad || c.every(q => q < 0)) continue; const x0 = floor((p[0] - h[0]) / C), x1 = floor((p[0] + h[0]) / C), y0 = floor((p[1] - h[1]) / C), y1 = floor((p[1] + h[1]) / C), z0 = floor((p[2] - h[2]) / C), z1 = floor((p[2] + h[2]) / C); if ((x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) > 200000) continue;
      const near = new Set(), ks = []; for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) for (let k = z0; k <= z1; k++) { const q = ((i + 4096) * 8192 + j + 4096) * 8192 + k + 4096; ks.push(q); const l = G.get(q); if (l) for (const o of l) near.add(o); }
      const P = [...p], H = [...h]; for (let t = 0; t < 10; t++) { let hit = 0; for (const o of near) for (let a = 0; a < 3; a++) { if (c[a] < 0 || o.c[a] < 0) continue; const g0 = p[a] - o.p[a], f = h[a] - o.h[a], s1 = abs(g0 + f) < EPS, s2 = abs(g0 - f) < EPS; if (!s1 && !s2) continue; const b = (a + 1) % 3, q = (a + 2) % 3, u = min(p[b] + h[b], o.p[b] + o.h[b]) - max(p[b] - h[b], o.p[b] - o.h[b]), v = min(p[q] + h[q], o.p[q] + o.h[q]) - max(p[q] - h[q], o.p[q] - o.h[q]); if (u < 0.03 || v < 0.03) continue; hit = 1; for (const s of [s1 && 1, s2 && -1]) if (s) { if (h[a] < 0.03) { p[a] -= s * GAP; break; } p[a] -= s * GAP / 2; h[a] -= GAP / 2; } } if (!hit) break; any = true; }
      const o = { p, h, c }; for (const q of ks) { let l = G.get(q); if (!l) G.set(q, l = []); l.push(o); }
      d.set(p[0] - P[0], p[1] - P[1], p[2] - P[2]); if (p.some((v, a) => v !== P[a] || h[a] !== H[a])) { d.applyMatrix3(IV); const at = n * 16; A[at + 12] += d.x; A[at + 13] += d.y; A[at + 14] += d.z; for (let a = 0; a < 3; a++) { const i = c[a]; if (i < 0 || h[a] === H[a]) continue; const k = h[a] / H[a]; for (let j = 0; j < 3; j++) A[at + i * 4 + j] *= k; } }
    }
    if (any) m.instanceMatrix.needsUpdate = true;
  }
}
// 同一種拱門排成一列、互相接到的地方也錯開
function jitter(m) { const A = m.instanceMatrix.array; for (let n = 0; n < m.count; n++) for (let j = 0; j < 3; j++) A[n * 16 + 12 + j] += ((n + j) % 5 - 2) * 0.0025; m.instanceMatrix.needsUpdate = true; }
// 單獨擺放的零件：NUDGE 是用工具掃過整張地圖後得到的清單（哪一件、往哪裡移幾公釐），認不出來的就不動
const c0 = new T.Vector3(), c1 = new T.Vector3(), q0 = new T.Matrix3();
export const sign = (o, seen) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere(); const s = o.isInstancedMesh ? o.boundingSphere : g.boundingSphere, n = g.index ? g.index.count : g.attributes.position.count; c0.copy(s.center).applyMatrix4(o.matrixWorld); const k = [n, o.count || 0, round(s.radius * o.matrixWorld.getMaxScaleOnAxis() * 5), round(c0.x * 2 + 0.013), round(c0.y * 2 + 0.013), round(c0.z * 2 + 0.013)].join(), i = seen.get(k) || 0; seen.set(k, i + 1); return i ? k + '#' + i : k; };
export function nudge(o, d) { c1.set(d[0] / 1000, d[1] / 1000, d[2] / 1000); if (o.parent) { q0.setFromMatrix4(o.parent.matrixWorld).invert(); c1.applyMatrix3(q0); } o.position.add(c1); if (!o.matrixAutoUpdate) { o.matrix.elements[12] += c1.x; o.matrix.elements[13] += c1.y; o.matrix.elements[14] += c1.z; } o.updateMatrixWorld(true); }
