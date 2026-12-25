// 模型載入：m/NAME.json（base64 分段）＋ m/NAME.webp
import * as T from './three.js?v=f8554d1a';
export async function getJSON(u, on) {
  const r = await fetch(u + '?v=f8554d1a'); if (!r.ok) throw new Error(u + ' ' + r.status);
  if (!r.body || !on) return r.json();
  const rd = r.body.getReader(), out = []; for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); on(value.length); }
  return JSON.parse(await new Blob(out).text());
}
export function getImg(u) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u + '?v=f8554d1a'; }); }
export function tex(img, o = {}) { const t = new T.Texture(img); t.colorSpace = o.linear ? T.NoColorSpace : T.SRGBColorSpace; t.flipY = false; t.anisotropy = o.an ?? 4; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; }
export async function loadModel(n, on) {
  const [a, im] = await Promise.all([getJSON('m/' + n + '.json', on), getImg('m/' + n + '.webp')]);
  let len = 0; const bs = a.map(s => { const x = atob(s); len += x.length; return x; }); const u = new Uint8Array(len); let k = 0; for (const s of bs) for (let i = 0; i < s.length; i++) u[k++] = s.charCodeAt(i);
  const L = new DataView(u.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + L))), o = 4 + L;
  const nv = h.nv, P = new Float32Array(nv * 3), W = new Float32Array(nv), N = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), d = new DataView(u.buffer, o, nv * 16);
  for (let i = 0; i < nv; i++) { const q = i * 16; for (let j = 0; j < 3; j++) { P[i * 3 + j] = h.lo[j] + h.d[j] * d.getUint16(q + j * 2, true) / 65535; N[i * 3 + j] = d.getInt8(q + 8 + j) / 127; } W[i] = d.getUint16(q + 6, true) / 65535; UV[i * 2] = d.getUint16(q + 12, true) / 65535; UV[i * 2 + 1] = d.getUint16(q + 14, true) / 65535; }
  const io = o + nv * 16, I = new Uint16Array(h.ni); for (let i = 0; i < h.ni; i++) I[i] = u[io + i * 2] | u[io + i * 2 + 1] << 8;
  return { n, h, P, W, N, UV, I, map: tex(im) };
}
// 取出整個或其中一塊（sprN 每塊是一個物件）
export function geo(m, part = -1, s = 1) {
  const g = new T.BufferGeometry(); let P = m.P, N = m.N, UV = m.UV, W = m.W, I = m.I;
  if (part >= 0) { const [a, c] = m.h.parts[part], re = new Map(), ix = new Uint16Array(c); for (let i = 0; i < c; i++) { const v = I[a + i]; if (!re.has(v)) re.set(v, re.size); ix[i] = re.get(v); } const n = re.size, p = new Float32Array(n * 3), q = new Float32Array(n * 3), t = new Float32Array(n * 2); for (const [v, k] of re) { p.set(P.subarray(v * 3, v * 3 + 3), k * 3); q.set(N.subarray(v * 3, v * 3 + 3), k * 3); t.set(UV.subarray(v * 2, v * 2 + 2), k * 2); } P = p; N = q; UV = t; I = ix; W = null; }
  if (s !== 1) P = P.map(x => x * s);
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); if (W && m.h.wing) g.setAttribute('wf', new T.BufferAttribute(W, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
