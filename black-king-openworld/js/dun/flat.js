// 兩塊石頭的表面剛好貼在同一個平面上時，畫面會閃爍；把後放的那塊往內縮一點點
// l：[Matrix4, Color] 的清單，單位方塊。只處理橫平豎直的方塊
export function flat(l, dry) {
  const G = new Map(), C = 3, bad = [0, 0, 0], ex = [], ax = e => { const h = [0, 0, 0]; for (let c = 0; c < 3; c++) { const v = [e[c * 4], e[c * 4 + 1], e[c * 4 + 2]], a = v.map(Math.abs), m = Math.max(...a), i = a.indexOf(m); if (a.some((q, j) => j !== i && q > Math.max(0.004, m * 0.03)) || h[i]) return null; h[i] = m / 2; h['c' + i] = c; } return h; };
  for (let n = 0; n < l.length; n++) {
    const e = l[n][0].elements, h = ax(e); if (!h) continue; const p = [e[12], e[13], e[14]], S = new Set(), ks = []; for (let i = Math.floor((p[0] - h[0]) / C); i <= Math.floor((p[0] + h[0]) / C); i++) for (let j = Math.floor((p[1] - h[1]) / C); j <= Math.floor((p[1] + h[1]) / C); j++) for (let k = Math.floor((p[2] - h[2]) / C); k <= Math.floor((p[2] + h[2]) / C); k++) { const q = i + ',' + j + ',' + k; ks.push(q); for (const o of G.get(q) || []) S.add(o); }
    for (let t = 0; t < (dry ? 1 : 8); t++) { let hit = 0; for (const o of S) for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3, u = Math.min(p[b] + h[b], o.p[b] + o.h[b]) - Math.max(p[b] - h[b], o.p[b] - o.h[b]), v = Math.min(p[c] + h[c], o.p[c] + o.h[c]) - Math.max(p[c] - h[c], o.p[c] - o.h[c]); if (u < 0.04 || v < 0.04 || u * v < 0.02) continue; for (const s of a === 1 ? [1] : [1, -1]) if (Math.abs(p[a] + s * h[a] - o.p[a] - s * o.h[a]) < 0.009) { bad[a]++; hit = 1; if (dry) { ex.push([a, ...p.map(q => +q.toFixed(1)), +(u * v).toFixed(2)]); continue; } if (h[a] < 0.03) { p[a] -= s * 0.012; continue; } p[a] -= s * 0.006; h[a] -= 0.006; } } if (!hit) break; }
    if (!dry) for (let a = 0; a < 3; a++) { const c = h['c' + a] * 4, m = Math.hypot(e[c], e[c + 1], e[c + 2]) / 2, k = h[a] / m; if (Math.abs(k - 1) > 1e-6) for (let i = 0; i < 3; i++) e[c + i] *= k; e[12 + a] = p[a]; }
    const o = { p, h }; for (const q of ks) { let g = G.get(q); if (!g) G.set(q, g = []); g.push(o); }
  }
  return dry ? [bad, ex] : bad;
}
