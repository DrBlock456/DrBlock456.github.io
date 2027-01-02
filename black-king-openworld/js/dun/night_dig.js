// 從實心的石頭裡挖房間：同一份「洞」的清單同時產生碰撞和看得到的牆面，兩邊永遠對得上
import { at, quad, solid, carve } from './night_kit.js?v=ea5849b7';
const cuts = (a, b, H, i) => [...new Set([a, b, ...H.flatMap(h => [h[i], h[i + 1]])])].filter(v => v >= a - 1e-6 && v <= b + 1e-6).sort((p, q) => p - q);
const inH = (H, x, y, z) => { for (const h of H) if (x > h[0] && x < h[1] && y > h[2] && y < h[3] && z > h[4] && z < h[5]) return h; return null; };
// 一塊實心的石頭扣掉所有的洞，剩下的切成幾塊碰撞
export function mass(x0, x1, y0, y1, z0, z1, H) {
  H = H.filter(h => h[0] < x1 && h[1] > x0 && h[2] < y1 && h[3] > y0 && h[4] < z1 && h[5] > z0); if (!H.length) return solid(x0, x1, y0, y1, z0, z1);
  const Y = cuts(y0, y1, H, 2); for (let k = 0; k < Y.length - 1; k++) { const ym = (Y[k] + Y[k + 1]) / 2, h = H.filter(q => ym > q[2] && ym < q[3]), X = cuts(x0, x1, h, 0); let run = null; const put = () => { if (run) for (const [a, b] of run.l) solid(run.x0, run.x1, Y[k], Y[k + 1], a, b); };
    for (let i = 0; i < X.length - 1; i++) { const xm = (X[i] + X[i + 1]) / 2, g = h.filter(q => xm > q[0] && xm < q[1]), Z = cuts(z0, z1, g, 4), l = []; for (let j = 0; j < Z.length - 1; j++) if (!inH(g, xm, ym, (Z[j] + Z[j + 1]) / 2)) { if (l.length && Math.abs(l.at(-1)[1] - Z[j]) < 1e-6) l.at(-1)[1] = Z[j + 1]; else l.push([Z[j], Z[j + 1]]); }
      const key = l.join('|'); if (run && run.k === key) run.x1 = X[i + 1]; else { put(); run = { k: key, l, x0: X[i], x1: X[i + 1] }; } } put(); }
}
// 洞裡的牆、天花板（和地板）。air：外面本來就是空的地方，那一邊不砌牆。mat(軸, 朝向, 洞) 回傳材質，空的就不畫
export function faces(H, air, mat) {
  const A = [...H, ...air], P = [0, 1, 2].map(i => [...new Set(A.flatMap(h => [h[i * 2], h[i * 2 + 1]]))].sort((a, b) => a - b)); at(0, 0, 0);
  for (let ax = 0; ax < 3; ax++) { const u = ax === 0 ? 2 : 0, v = ax === 1 ? 2 : 1, U = P[u], V = P[v], D = P[ax];
    for (let d = 0; d < D.length; d++) for (const s of [1, -1]) { const m = [], nu = U.length - 1, nv = V.length - 1, w = D[d], up = D[d + 1] === undefined ? .2 : D[d + 1] - w, dn = d ? w - D[d - 1] : .2, eI = (s > 0 ? up : dn) / 2, eO = (s > 0 ? dn : up) / 2; let any = 0;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [0, 0, 0]; q[u] = (U[i] + U[i + 1]) / 2; q[v] = (V[j] + V[j + 1]) / 2; q[ax] = w + s * eI; const h = inH(H, ...q); let k = null; if (h) { q[ax] = w - s * eO; if (!inH(A, ...q)) k = mat(ax, s, h) || null; } m.push(k); if (k) any = 1; } if (!any) continue;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = m[j * nu + i]; if (!k) continue; let e = i + 1; while (e < nu && m[j * nu + e] === k) e++; let f = j + 1; for (; f < nv; f++) { let ok = 1; for (let c = i; c < e; c++) if (m[f * nu + c] !== k) { ok = 0; break; } if (!ok) break; } for (let r = j; r < f; r++) for (let c = i; c < e; c++) m[r * nu + c] = null;
        const p = (a, b) => { const q = [0, 0, 0]; q[ax] = w; q[u] = a; q[v] = b; return q; }, a = U[i], b = U[e], c0 = V[j], c1 = V[f]; let q = [p(a, c0), p(b, c0), p(b, c1), p(a, c1)]; if (ax === 2 ? s < 0 : s > 0) q = [q[1], q[0], q[3], q[2]]; quad(k, ...q, 4, ax === 1 ? [.85, .85, .85, .85] : [.8, .8, 1, 1]); } } }
}
// 把已經砌好、落在洞裡的面切掉
export const cut = H => { for (const h of H) carve(h[0] - .003, h[1] + .003, h[2] - .003, h[3] + .003, h[4] - .003, h[5] + .003); };
// 斜著往上的階梯通道：頂上一段一段地升高。dir 1 往 z 變大的方向上去
export const ramp = (x0, x1, z0, z1, y0, y1, dir, head, n) => Array.from({ length: n }, (_, i) => { const a = dir > 0 ? z0 + (z1 - z0) * i / n : z1 - (z1 - z0) * i / n, b = dir > 0 ? z0 + (z1 - z0) * (i + 1) / n : z1 - (z1 - z0) * (i + 1) / n, lo = y0 + (y1 - y0) * i / n, hi = y0 + (y1 - y0) * (i + 1) / n; return [x0, x1, i ? lo - .3 : y0, hi + head, Math.min(a, b), Math.max(a, b)]; });
