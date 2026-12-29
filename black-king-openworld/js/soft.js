// 柔邊光暈的貼圖。不用畫布漸層：iPad 會在漸層裡混進雜訊，半透明的地方還原顏色時會變成一顆一顆的彩色點
import * as T from './three.js?v=9f01ff2f';
const S = 64;
// 每一點的顏色都是純白，只有透明度在變；k 是橫向幾格
export function tex(a, k = 1, rgb = null, S = 64) { const n = S * k * S, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = rgb ? rgb[i] : 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, a[i])) * 255); } const t = new T.DataTexture(d, S * k, S); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
export const ramp = (r, f) => { if (r >= 1) return f[f.length - 1][1]; let i = 1; while (f[i][0] < r) i++; const [a, x] = f[i - 1], [b, y] = f[i]; return x + (y - x) * (r - a) / (b - a); };
export const soft = f => { const a = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) a[y * S + x] = ramp(Math.hypot(x + 0.5 - 32, y + 0.5 - 32) / 32, f); return tex(a); };
