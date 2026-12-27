// 重武器砸到地面：地裂、掀起的土塊、碎石和塵土（不發光）。武器真的碰到地的那一刻才出現
import * as T from './three.js?v=8e88a9e7';
import { scene, floorY, W } from './world.js?v=8e88a9e7';
import { RAW } from './shade.js?v=8e88a9e7';
import { G } from './state.js?v=8e88a9e7';
import * as F from './fx.js?v=8e88a9e7'; import * as H from './hero.js?v=8e88a9e7'; import { ground } from './arms.js?v=8e88a9e7'; import { sfx } from './audio.js?v=8e88a9e7';
const { R } = F, V = T.Vector3, PI2 = Math.PI * 2, NS = 72;
// p：力道，r：裂痕範圍，bl：刀刃（沿著刃裂開），沒有就是鎚頭（往四周裂開）
const KIND = { ultra: { p: 1.15, r: 2.7, bl: 1 }, hammer: { p: 1.2, r: 2.5 }, coffin: { p: 1.2, r: 2.6, bl: 1 }, pick: { p: 1.2, r: 2.4 }, greatsword: { p: 0.8, r: 1.9, bl: 1 }, glaive: { p: 0.85, r: 2.1, bl: 1 } };
const slots = [], slabs = []; let cur = 0, sm, done = -1;
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), qa = new T.Quaternion(), v = new V(), s3 = new V(), UP = new V(0, 1, 0), col = new T.Color();
function slabGeo() { // 不規則的厚土板：上寬下窄，上面淺、側面深
  const n = 6, a = [], p = [], c = []; for (let i = 0; i < n; i++) { const t = i / n * PI2 + (i % 2 ? 0.22 : -0.12), r = [1, 0.78, 0.94, 0.7, 1.02, 0.84][i]; a.push([Math.cos(t) * r, Math.sin(t) * r]); }
  const put = (q, k) => { p.push(...q); c.push(k, k, k); }; for (let i = 0; i < n; i++) { const A = a[i], B = a[(i + 1) % n], h = 0.05 * (i % 3), h2 = 0.05 * ((i + 1) % n % 3); put([0, 0.06, 0], 1); put([B[0], h2, B[1]], 0.92); put([A[0], h, A[1]], 0.92); const la = [A[0] * 0.66, -0.75, A[1] * 0.66], lb = [B[0] * 0.66, -0.75, B[1] * 0.66]; put([A[0], h, A[1]], 0.62); put([B[0], h2, B[1]], 0.62); put(la, 0.34); put([B[0], h2, B[1]], 0.62); put(lb, 0.34); put(la, 0.34); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
export function initImpact() {
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { k: { value: 0 }, o: { value: 0 }, c: { value: new T.Color() }, l: { value: 1 } }, vertexShader: 'attribute vec3 q;varying vec3 u;varying vec2 w;void main(){u=q;w=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `${RAW}varying vec3 u;varying vec2 w;uniform float k,o,l;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=mod(w,64.);if(u.y>k)discard;float a;vec3 q;if(u.z>.5){float g=n(p*3.1)*.6+n(p*9.)*.4;a=smoothstep(1.,.35,u.y+(g-.5)*.75)*(.55+.4*g);q=c*(.42+.5*n(p*17.)*g+.12*g);}else{float e=abs(u.x)+(n(p*13.)-.5)*.5;float d=smoothstep(.62,.40,e);a=max(d*.94,smoothstep(1.,.62,e)*.5);q=mix(c*1.12,c*.07,d);}gl_FragColor=vec4(rawOut(q*l),a*o);if(gl_FragColor.a<.01)discard;}` }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); slots.push({ m, t: 9 });
  }
  const mt = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); mt.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvq=position*2.2+instanceMatrix[3].xyz*3.;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vq;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>', '#include <color_fragment>\nfloat ng=n3(vq*3.)*.5+n3(vq*8.)*.3+n3(vq*21.)*.2;diffuseColor.rgb*=.45+1.1*ng*ng*1.5;'); };
  sm = new T.InstancedMesh(slabGeo(), mt, NS); sm.frustumCulled = false; sm.castShadow = sm.receiveShadow = true; sm.count = 0; sm.setColorAt(0, col.setRGB(1, 1, 1)); scene.add(sm);
}
// 裂痕：彎彎折折、越走越細，會分岔
function cracks(x, z, y0, rad, A, main) {
  const p = [], q = [], ix = []; const line = (X, Z, a, len, w, d0, br) => { let n = Math.max(3, Math.round(len / 0.2)), a0 = a, last = -1; for (let i = 0; i <= n; i++) { const t = i / n, y = floorY(X, Z); if (Math.abs(y - y0) > 1.1) break; const W_ = w * Math.pow(1 - t, 0.75) * R(0.75, 1.25) + 0.012, c = Math.cos(a), s = Math.sin(a), k = p.length / 3, d = Math.min(1, d0 + t * len / rad * 0.9); for (const e of [-1, 1]) { const px = X + c * W_ * e, pz = Z - s * W_ * e; p.push(px, floorY(px, pz) + 0.03, pz); q.push(e, d, 0); } if (last >= 0) ix.push(last, last + 1, k, k, last + 1, k + 1); last = k; if (br && i > 1 && i < n - 1 && Math.random() < 0.42) line(X, Z, a + (Math.random() < 0.5 ? -1 : 1) * R(0.5, 1.05), len * (1 - t) * R(0.35, 0.65), W_ * 0.6, d, br - 1); a = a0 + R(-0.5, 0.5); X += Math.sin(a) * len / n; Z += Math.cos(a) * len / n; } };
  // 翻出來的泥土
  { const k = p.length / 3, N = 22, M_ = 4, e = main ? 1.45 : 1; for (let j = 0; j <= M_; j++) for (let i = 0; i < N; i++) { const t = i / N * PI2, r = j / M_ * rad * 0.62, u = Math.cos(t) * r * e, s = Math.sin(t) * r * (main ? 0.55 : 1), X = x + Math.sin(A) * u + Math.cos(A) * s, Z = z + Math.cos(A) * u - Math.sin(A) * s, y = floorY(X, Z); p.push(X, (Math.abs(y - y0) > 1.1 ? y0 - 0.5 : y) + 0.02, Z); q.push(0, j / M_, 1); if (j) { const b = k + (j - 1) * N, c = b + N, n = (i + 1) % N; ix.push(b + i, b + n, c + i, c + i, b + n, c + n); } } }
  if (main) { line(x, z, A, rad * 1.25, 0.15, 0, 2); line(x, z, A + Math.PI, rad * 0.6, 0.12, 0, 1); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const o = R(-0.2, 0.7) * rad * (i ? 1 : 0.4); line(x + Math.sin(A) * o, z + Math.cos(A) * o, A + s * R(0.7, 1.35), rad * R(0.45, 0.8), 0.075, 0.15, 1); } }
  else { const n = 8; for (let i = 0; i < n; i++) line(x, z, A + i / n * PI2 + R(-0.2, 0.2), rad * R(0.65, 1.1), R(0.08, 0.14), 0, 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); return g;
}
function slab(x, z, y0, s, a, tilt, up, c) { const y = floorY(x, z); if (Math.abs(y - y0) > 0.9) return; if (slabs.length >= NS) slabs.shift(); const k = R(0.8, 1.12); slabs.push({ x, y, z, s, a, tilt: tilt + R(-0.12, 0.12), up, r: R(6.28), t: -R(0.035), l: R(2.4, 3.4), c: c.map(q => q * k), h: R(0.55, 0.95) }); }
export function impact(x, z, y, A, K, pw, len = 0) {
  const st = W.dun || W.void, c = st ? [0.42, 0.37, 0.30] : [0.42, 0.315, 0.175], dc = st ? [0.66, 0.56, 0.42] : [0.60, 0.50, 0.35], rad = K.r * (0.75 + 0.25 * pw / K.p) * (pw > K.p ? 1.12 : 1), sa = Math.sin(A), ca = Math.cos(A);
  const S = slots[cur++ % slots.length]; S.m.geometry.dispose(); S.m.geometry = cracks(x, z, y, rad, A, K.bl); S.t = 0; S.m.visible = true; S.m.material.uniforms.c.value.setRGB(...c); W.tramp?.(x, z, rad * 0.8, 1);
  // 土塊：鎚頭把四周壓得翹起來；刀刃把兩邊的地掀開
  if (K.bl) { const n = Math.round(5 + pw * 2); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const o = (i + R(0.1, 0.9)) / n * 2 - 1, u = o * (len * 0.5 + 0.5 * pw), b = (0.30 + 0.16 * R(1)) * (1.15 - 0.45 * Math.abs(o)), z_ = R(0.2, 0.36) * (0.75 + pw * 0.3) * (1.2 - 0.5 * Math.abs(o)); slab(x + sa * u + ca * s * b, z + ca * u - sa * s * b, y, z_, A + s * Math.PI / 2, 0.55 - 0.2 * Math.abs(o), 0.10 * pw, c); } }
  else { const n = Math.round(9 + pw * 3); for (let i = 0; i < n; i++) { const a = i / n * PI2 + R(-0.12, 0.12), b = 0.62 * pw + R(0.22); slab(x + Math.sin(a) * b, z + Math.cos(a) * b, y, R(0.24, 0.42) * (0.75 + pw * 0.3), a + Math.PI, 0.62, 0.13 * pw, c); if (i % 2) slab(x + Math.sin(a + 0.2) * (b + 0.5), z + Math.cos(a + 0.2) * (b + 0.5), y, R(0.16, 0.26), a + Math.PI, 0.35, 0.05, c); } }
  // 碎石、往上噴的泥土、貼地往外衝的塵土、慢慢散掉的煙塵
  const along = () => K.bl ? R(-0.5, 0.5) * (len + 0.6) : 0, at = o => [x + sa * o, z + ca * o];
  for (let i = 0; i < 3; i++) { const [X, Z] = at(along()); F.shatter(X, y + 0.05, Z, 0.35, Math.round(8 * pw), [c, c.map(q => q * 0.7), c.map(q => q * 1.2)], 0.95 * pw); }
  for (let i = 0; i < 34 * pw; i++) { const [X, Z] = at(along()), a = R(PI2), s = R(0.4, 2.6) * pw, e = R(0.55, 0.9); F.dust.add({ x: X, y: y + 0.1, z: Z, vx: Math.sin(a) * s, vy: R(3, 8.5) * pw, vz: Math.cos(a) * s, s: R(0.05, 0.15), gs: 0.22, l: R(0.45, 0.85), c: c.map(q => q * e), a: 0.95, k: 1, g: 17, dr: 0.6, asp: R(1, 2.2), vr: R(-3, 3) }); }
  const N = Math.round(26 + 8 * pw); for (let i = 0; i < N; i++) { const a = i / N * PI2 + R(0.2), s = R(6.5, 9) * pw, [X, Z] = at(along() * 0.7); F.dust.add({ x: X + Math.sin(a) * 0.4, y: y + 0.22, z: Z + Math.cos(a) * 0.4, vx: Math.sin(a) * s, vy: R(0.1, 0.7), vz: Math.cos(a) * s, s: R(0.34, 0.55), gs: 1.5, l: R(0.55, 0.95), c: dc, a: 0.6, k: 1, dr: 4.6, vr: R(-1.5, 1.5) }); }
  for (let i = 0; i < 9 * pw; i++) { const [X, Z] = at(along()); F.dust.add({ x: X + R(-0.4, 0.4), y: y + R(0.2, 0.5), z: Z + R(-0.4, 0.4), vx: R(-1, 1), vy: R(0.6, 2.6) * pw, vz: R(-1, 1), s: R(0.3, 0.55), gs: 0.8, l: R(0.7, 1.5), c: dc, a: 0.3, k: 1, dr: 2.4, vr: R(-0.8, 0.8) }); }
  F.spark(x, y + 0.12, z, Math.round((st ? 12 : 5) * pw), [1, 0.82, 0.5], 7, { s: 0.7 });
  G.shake = Math.max(G.shake, 0.75 + 0.45 * pw); G.slowmo(0.05, 0.045 + 0.035 * pw); sfx('quake', x, z);
}
export function stepImpact(dt) {
  const P = H.P; if (P.sl >= 0 && P.slI !== done && P.mv?.a === 'O' && !P.sk && !P.bn && KIND[P.mh] && (P.ground || !P.mv.air)) { const t = P.sl / P.slT, h = P.mv.h?.[0] ?? 0.5; if (t > h - 0.03 && t < h + 0.22) { const q = ground(t > h + 0.07 ? 0.4 : 0.12); if (q) { done = P.slI; const K = KIND[P.mh]; impact(q.x, q.z, q.y, q.a, K, K.p * (P.mv.air ? 1.25 : 1), q.len); } } }
  const lm = Math.min(1, 0.22 + (W.lum || 1) * 0.78); for (const s of slots) { if (!s.m.visible) continue; s.t += dt; const u = s.m.material.uniforms; u.k.value = Math.min(1.01, 0.25 + s.t * 9); u.o.value = Math.min(1, Math.max(0, (4.2 - s.t) / 1.4)); u.l.value = lm; if (s.t > 4.2) s.m.visible = false; }
  let n = 0; for (const b of slabs) { b.t += dt; if (b.t > b.l) continue; slabs[n] = b; const t = Math.max(0, b.t), e = Math.min(1, t / 0.07), pop = e < 1 ? e * 1.25 : 1 + 0.25 * Math.exp(-(t - 0.07) * 14), out = Math.max(0, (b.t - b.l + 0.9) / 0.9), k = pop * (1 - out); q4.setFromAxisAngle(v.set(-Math.cos(b.a), 0, Math.sin(b.a)), b.tilt * k).multiply(qa.setFromAxisAngle(UP, b.r)); sm.setMatrixAt(n, m4.compose(v.set(b.x, b.y - 0.06 + (b.up + 0.06) * k - out * b.s * 0.9 - (1 - e) * 0.3, b.z), q4, s3.set(b.s, b.s * b.h, b.s))); sm.setColorAt(n, col.setRGB(...b.c)); n++; } slabs.length = n; sm.count = n; if (n) { sm.instanceMatrix.needsUpdate = true; sm.instanceColor.needsUpdate = true; }
}
