// 終焉虛界：漂在虛空裡的碎棋盤。島嶼配置、高度圖、天空、場景物件、跌落
import * as T from './three.js?v=cea3a534';
import { scene, M, W, gm, lam, uniforms as UN, setRealm, defineVoid, floorY, DYN } from './world.js?v=cea3a534';
import { G, S, clamp } from './state.js?v=cea3a534';
import * as F from './fx.js?v=cea3a534';
import { RAW } from './shade.js?v=cea3a534'; import { gem } from './stats.js?v=cea3a534'; import { guard } from './armor.js?v=cea3a534';
const { R } = F;
export const VX = 4000, VZ = 0, VH = 20, isV = id => /^void/.test(id || '');
const rnd = s => { let k = s; return () => (k = (k * 16807) % 2147483647) / 2147483647; };
// 島：[名稱, 中心x, 中心z, 高度, 半徑（格）]
export const ISLE = { shore: [0, 122, 20, 3.6], hub: [0, 62, 21.5, 3.1], vsoul: [-78, 40, 24, 5.2], vsun: [78, 40, 24, 5.2], vmoon: [0, -4, 23.5, 5.2], fore: [0, -68, 25.5, 2.7] };
export const ARENA = { x: VX, z: VZ - 116, y: 26 };
export const TILES = [], PATHS = [];
const at = new Map(), put = (x, z, y, k) => { const id = Math.round(x * 10) + ',' + Math.round(z * 10); if (at.has(id)) return; at.set(id, 1); TILES.push({ x: VX + x, z: VZ + z, y, k }); };
{
  const r = rnd(77);
  for (const n in ISLE) { const [cx, cz, y, ra] = ISLE[n], q = Math.ceil(ra); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) { const d = Math.hypot(i, j); if (d > ra + 0.05 + (r() - 0.6) * 0.7) continue; put(cx + i * 5, cz + j * 5, y, (i + j) & 1); } }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) put((i - 5.5) * 5, -116 + (j - 5.5) * 5, 26, (i + j) & 1);
  // 踏腳石：一格一格，中間隔 2.1 公尺的空隙
  const path = (a, b, ax) => { const A = ISLE[a], B = ISLE[b], h = ax ? 1 : 0, s = Math.sign(B[h ? 1 : 0] - A[h ? 1 : 0]), edge = (I, d) => { let m = 0; for (const t of TILES) { const u = h ? t.z - VZ - I[1] : t.x - VX - I[0], v = h ? t.x - VX - I[0] : t.z - VZ - I[1]; if (Math.abs(v) < 3 && Math.hypot(u, v) < 34 && u * d > m) m = u * d; } return (h ? I[1] : I[0]) + d * (m + 2.5); }, p0 = edge(A, s), p1 = edge(B, -s), L = Math.abs(p1 - p0), sl = Math.abs(ax ? B[0] - A[0] : B[1] - A[1]) > 1, n = Math.max(1, sl ? Math.floor((L - 1.2) / 6.2) : Math.round((L - 2.1) / 7.1)), g = (L - n * 5) / (n + 1); PATHS.push([a, b, n, +g.toFixed(2)]); for (let i = 0; i < n; i++) { const u = sl ? (i + 0.5) / n : (i + 1) / (n + 1), c = p0 + s * (g * (i + 1) + 5 * i + 2.5), o = (h ? A[0] + (B[0] - A[0]) * u : A[1] + (B[1] - A[1]) * u) + (i % 2 ? 1.6 : -1.6) * (n > 1 && !sl ? 1 : 0), y = A[2] + (B[2] - A[2]) * u; h ? put(o, c, y, i & 1) : put(c, o, y, i & 1); } };
  path('shore', 'hub', 1); path('hub', 'vsoul', 0); path('hub', 'vsun', 0); path('hub', 'vmoon', 1); path('vmoon', 'fore', 1);
  for (const x of [-2.5, 2.5]) put(x, -84, 25.75, x > 0 ? 1 : 0);                                         // 接上棋盤的石階
}
export const VF = [['voidshore', VX - 6, VZ + 128], ['voidhub', VX + 5, VZ + 66], ['voidheart', VX + 5, VZ - 65]];
// 高度圖：0.5 公尺一格
{
  const st = 0.5, x0 = VX - 130, z0 = VZ - 160, nx = 521, ny = 621, h = new Float32Array(nx * ny).fill(-60);
  for (const t of TILES) { const a = Math.max(0, Math.ceil((t.x - 2.5 - x0) / st - 1e-6)), b = Math.floor((t.x + 2.5 - x0) / st + 1e-6), c = Math.max(0, Math.ceil((t.z - 2.5 - z0) / st - 1e-6)), d = Math.floor((t.z + 2.5 - z0) / st + 1e-6); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) h[j * nx + i] = Math.max(h[j * nx + i], t.y); }
  defineVoid({ hs: h, nx, ny, st, x0, z0 });
}
export function inVoid(fn) { const o = W.void; setRealm(true); try { return fn(); } finally { setRealm(o); } }
// ---- 天空 ----
const HOLE = new T.Vector3(0.10, 0.42, -1).normalize();
function sky() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { uT: UN.uT, H: { value: HOLE }, uK: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `precision highp float;varying vec3 d;uniform float uT,uK;uniform vec3 H;
    float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);} float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);} float fb(vec3 p){return n(p)*.52+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*8.9)*.07;}
    void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.105,.055,.19),vec3(.022,.014,.055),smoothstep(-.25,.75,v.y));
      float f=fb(v*2.6+vec3(0.,uT*.004,0.)),q=fb(v*4.2+f*1.6);c+=vec3(.34,.11,.50)*pow(smoothstep(.36,.80,f),1.6)*.75;c+=vec3(.07,.20,.40)*smoothstep(.50,.82,q)*.6;c+=vec3(.55,.20,.30)*smoothstep(.60,.86,f*.6+q*.5)*.45;
      float ink=smoothstep(.018,.0,abs(q-.50)-.003);c*=1.-ink*.30;
      vec3 s3=v*70.;vec3 id=floor(s3);float r=h(id);float st=step(.965,r)*smoothstep(.34,.02,length(fract(s3)-.5));c+=st*(.55+.45*sin(uT*1.7+r*90.))*mix(vec3(1.,.9,.75),vec3(.75,.85,1.),fract(r*77.));
      vec3 U=normalize(cross(vec3(0.,1.,0.),H)),Vv=cross(H,U);float z=dot(v,H);if(z>.2){vec2 p=vec2(dot(v,U),dot(v,Vv))/z;float k=1.+uK*.5;p/=k;float a=.38;mat2 ro=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 e=ro*p;float l=length(p),D=length(e*vec2(1.,3.6));float an=atan(e.y*3.6,e.x);
        float sw=.6+.4*n(vec3(an*3.+D*16.-uT*.5,D*26.,uT*.1));float disc=smoothstep(.17,.22,D)*smoothstep(.56,.24,D);vec3 dc=mix(vec3(1.,.86,.62),vec3(.72,.22,.95),smoothstep(.20,.50,D));float front=step(e.y,0.);
        c=mix(c,vec3(.30,.10,.45),exp(-l*l*9.)*.55);float ring=smoothstep(.022,.0,abs(l-.150)-.006);c+=dc*disc*sw*1.15*(1.-front);c+=vec3(1.,.80,.60)*ring*1.0;c*=smoothstep(.128,.142,l);c+=dc*disc*sw*1.25*front;}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` });
  const s = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; W.vsky = m; return s;
}
// 鏡面：漩渦
export function mirrorDisc(r) { const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { uT: UN.uT }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${RAW}varying vec2 u;uniform float uT;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=u/${r.toFixed(2)};float l=length(p);if(l>1.)discard;float a=2.6*(1.-l)-uT*.35;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float f=n(q*4.+uT*.1)*.6+n(q*9.-uT*.15)*.4;vec3 c=mix(vec3(.05,.02,.12),vec3(.42,.16,.75),smoothstep(.30,.78,f));c+=vec3(.75,.85,1.)*smoothstep(.70,.86,f)*.6;c+=step(.955,h(floor(q*26.)))*smoothstep(.4,.1,length(fract(q*26.)-.5))*.9;c+=vec3(.8,.55,1.)*smoothstep(.82,1.,l)*.8;gl_FragColor=vec4(rawOut(c),.96);}` }); return new T.Mesh(new T.CircleGeometry(r, 40), m); }
const add = (c, a) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
export const K = 0.14, SEAL = { vsoul: [0.66, 0.36, 1], vsun: [1, 0.66, 0.18], vmoon: [0.50, 0.74, 1] };
let g = null, orbs = {}, wall, debris;
export const portal = { on: null };
export function mirrorGate(x, z, yaw, s = K) { const q = new T.Group(), a = new T.Mesh(gm('void', 6), lam('void')); a.castShadow = true; q.add(a); const d = mirrorDisc(19.6); d.position.set(0, 29, 0); q.add(d); q.position.set(x, floorY(x, z), z); q.rotation.y = yaw; q.scale.setScalar(s); scene.add(q); return q; }
// 裝飾：[部件, x, z, 大小, 轉向, 擋路半徑]
const PROPS = [[3, -14, 116, 1, 0.3, 1.1], [9, 13, 113, 1, 1, 0.8], [8, 14, 131, 1.5, 4.2, 3.0], [4, -14, 128, 1, 0, 1.6], [3, -12, 71, 1, 0, 1.1], [3, 12, 71, 1, 0.2, 1.1], [9, 11, 53, 1, 2, 0.8], [4, -12, 53, 0.9, 2, 1.5],
  [5, -92, 27, 1.5, 0.5, 3.4], [3, -98, 46, 1.2, 0, 1.3], [3, -60, 24, 1.2, 0, 1.3], [9, -90, 57, 1.1, 0, 0.9], [4, -66, 57, 1.2, 1, 1.8], [8, 92, 26, 1.7, -0.7, 3.2], [3, 98, 46, 1.2, 0, 1.3], [3, 62, 24, 1.2, 0, 1.3], [9, 66, 57, 1.1, 2, 0.9], [4, 90, 57, 1.2, 1, 1.8],
  [3, -20, -12, 1.2, 0, 1.3], [3, 20, -12, 1.2, 0, 1.3], [4, -16, 10, 1.2, 0, 1.8], [5, 16, 10, 1.3, 2.4, 3.0], [9, -14, -20, 1, 1, 0.9], [9, 14, -20, 1, 3, 0.9], [3, -9, -72, 1.3, 0, 1.4], [3, 9, -72, 1.3, 0, 1.4]];
for (const p of PROPS) DYN.push({ x: VX + p[1], z: VZ + p[2], r: p[5], h: 99, on: true });
for (const k in SEAL) DYN.push({ x: VX + ISLE[k][0], z: VZ + ISLE[k][1], r: 1.9, h: 99, on: true });
// 模型下載完才搭景
export function buildVoid() {
  if (g) return; g = W.vg = new T.Group(); g.visible = W.void; scene.add(g); g.add(sky()); const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), r = rnd(9), L = lam('void'); W.vtile = [];
  const grp = {}; for (const t of TILES) { const a = t.z < VZ - 82 ? 'A' + (t.x > VX) + (t.z > ARENA.z) : Object.keys(ISLE).sort((a, b) => Math.hypot(t.x - VX - ISLE[a][0], t.z - VZ - ISLE[a][1]) - Math.hypot(t.x - VX - ISLE[b][0], t.z - VZ - ISLE[b][1]))[0]; (grp[t.k + a] ||= []).push(t); }
  for (const q_ in grp) { const l = grp[q_], k = +q_[0], im = new T.InstancedMesh(gm('void', k), L, l.length); im.castShadow = im.receiveShadow = true; l.forEach((t, i) => { im.setMatrixAt(i, m.compose(p.set(t.x, t.y, t.z), q.setFromEuler(e.set(0, (r() * 4 | 0) * Math.PI / 2, 0)), s.set(0.1445, K, 0.1445))); t.im = im; t.i = i; }); im.computeBoundingSphere(); im.boundingSphere.radius += 3; g.add(im); }
  const put = (n, x, y, z, sx, sy, yaw) => { const o = new T.Mesh(gm('void', n), L); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); o.scale.set(sx, sy, sx); o.rotation.y = yaw; o.updateMatrix(); o.matrixAutoUpdate = false; g.add(o); return o; };
  for (const n in ISLE) { const [x, z, y, ra] = ISLE[n], k = ra * 5 / 34 * 0.98; put(2, VX + x, y - 1.4, VZ + z, k, k * 0.8, r() * 6); } for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) { const k = i ? 0.46 : 0.7; put(2, VX + i * 14.5, 24.4, ARENA.z + j * 14.5, k, k * (i ? 0.7 : 0.9), r() * 6); }
  for (const [n, x, z, k, a] of PROPS) put(n, VX + x, inVoid(() => floorY(VX + x, VZ + z)), VZ + z, K * k, K * k, a);
  for (const k in SEAL) { const [x, z, y] = ISLE[k], c = SEAL[k]; const o = put(7, VX + x, y, VZ + z, K * 1.25, K * 1.25, 0); void o; const b = new T.Mesh(new T.IcosahedronGeometry(1.35, 2), new T.MeshBasicMaterial({ color: new T.Color(...c) })); b.position.set(VX + x, y + 5.45, VZ + z); g.add(b); const v = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 260, 14, 1, true).translate(0, 130, 0), add(new T.Color(...c), 0.20)); v.position.copy(b.position); g.add(v); orbs[k] = { b, v }; }
  wall = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 9, 40, 1, true, Math.PI * 0.5, Math.PI), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: UN.uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: RAW + 'varying vec2 u;uniform float uT;void main(){vec2 p=u*vec2(14.,6.);float k=max(smoothstep(.42,.5,abs(fract(p.x)-.5)),smoothstep(.42,.5,abs(fract(p.y)-.5)));float c=mod(floor(p.x)+floor(p.y),2.);gl_FragColor=vec4(glowOut(vec3(.62,.32,1.)),(k*.7+c*.16+.08)*(1.-u.y*.8)*(.8+.2*sin(uT*2.+p.y*2.)));}' })); wall.position.set(VX, 29.6, VZ - 79); g.add(wall);
  // 遠處漂浮的殘骸
  const N = 90, far = [0, 1, 2].map(n => { const im = new T.InstancedMesh(gm('void', n), L, N); im.count = 0; im.frustumCulled = false; g.add(im); return im; }); for (let i = 0; i < N; i++) { const a = -1.05 + r() * 5.24, d = 170 + r() * 330, n = i % 9 === 2 ? 2 : i % 9 === 5 ? 0 : i % 9 === 8 ? 1 : i % 3, k = n === 2 ? 0.2 + r() * 0.9 : 0.12 + r() * 0.5; far[n].setMatrixAt(far[n].count++, m.compose(p.set(VX + Math.cos(a) * d, -40 + r() * 170, VZ - 10 + Math.sin(a) * d), q.setFromEuler(e.set(r() * 1.2 - 0.6, r() * 6, r() * 1.2 - 0.6)), s.setScalar(k))); }
  // 近處緩緩浮沉的碎格
  debris = []; for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = 34 + r() * 90, o = new T.Mesh(gm('void', i & 1), L), x = Math.cos(a) * d, z = -5 + Math.sin(a) * d * 1.2; if (TILES.some(t => Math.hypot(t.x - VX - x, t.z - VZ - z) < 11)) continue; o.position.set(VX + x, 6 + r() * 30, VZ + z); o.scale.setScalar(0.05 + r() * 0.09); o.rotation.set(r() - 0.5, r() * 6, r() - 0.5); o.userData = { y: o.position.y, k: r() * 6 }; g.add(o); debris.push(o); }
}
let safe = [VX, VZ + 122], sT = 0, crumb = [];
export const setSafe = (x, z) => { safe = [x, z]; };
const solid = (x, z) => floorY(x, z) > 0;
// 每幀：碎格浮沉、棋印光柱、跌落、記住安全位置
export function updateVoid(dt, P, place) {
  if (!W.void || !g) return; const t = W.t; for (const o of debris) { o.position.y = o.userData.y + Math.sin(t * 0.4 + o.userData.k) * 1.6; o.rotation.y += dt * 0.08; } for (const k in orbs) { const q = orbs[k], on = !S.camps[k]; q.v.visible = on; q.b.scale.setScalar(on ? 1 + 0.06 * Math.sin(t * 3) : 0.55); if (Math.random() < dt * (on ? 16 : 5)) F.glow.add({ x: q.b.position.x + R(-1.6, 1.6), y: q.b.position.y + R(-1, 1), z: q.b.position.z + R(-1.6, 1.6), vy: R(1, 4), s: 0.12, l: 1.3, c: SEAL[k] }); } wall.visible = S.stage < 13;
  if (Math.random() < dt * 20) F.glow.add({ x: P.x + R(-26, 26), y: P.y + R(-4, 9), z: P.z + R(-26, 26), vy: R(0.2, 0.7), s: 0.05, l: 3, fi: 1, c: [0.72, 0.5, 1] });
  for (let i = crumb.length - 1; i >= 0; i--) { const c = crumb[i]; c.k -= dt; if (c.k > 0) continue; c.v += 22 * dt; c.y -= c.v * dt; c.a += dt * c.w; tileAt(c.t, c.y, c.a); if (c.y < -50) crumb.splice(i, 1); }
  if (P.hp > 0 && P.y < 9) { const d = P.mhp * 0.12; place(safe[0], safe[1]); P.y += 0.2; P.inv = 0; G.hurtP(d / (gem('armor') ? 0.9 : 1) / guard(), null); P.inv = 1.2; G.toast('虛空把你推回了石板上'); return; }
  if (P.ground && P.hp > 0 && (sT -= dt) < 0) { sT = 0.25; if ([[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([a, b]) => solid(P.x + a, P.z + b))) safe = [P.x, P.z]; }
  if (S.stage < 13 && P.z < VZ - 76 && G.mode === 'play') { P.z = VZ - 76; F.spark(P.x, P.y + 1, P.z - 0.4, 3, [0.7, 0.4, 1], 3); }
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
function tileAt(t, y, a = 0) { if (!t.im) return; t.im.setMatrixAt(t.i, _m.compose(_p.set(t.x, y, t.z), _q.setFromEuler(_e.set(a, 0, a * 0.6)), _s.set(0.1445, K, 0.1445))); t.im.instanceMatrix.needsUpdate = true; }
// 棋盤外圈崩落（棋神最終階段）
export const arenaRing = n => TILES.filter(t => { const i = Math.round((t.x - VX) / 5 + 5.5), j = Math.round((t.z - ARENA.z) / 5 + 5.5); return i >= 0 && j >= 0 && i < 12 && j < 12 && Math.min(i, j, 11 - i, 11 - j) === n; });
let rim = 0; W.hole = (x, z) => rim > 0 && z < VZ - 85 && Math.max(Math.abs(x - VX), Math.abs(z - ARENA.z)) > 30 - 5 * rim; // 已經崩落的那幾圈
export function crumble(n) { rim = n + 1; for (const t of arenaRing(n)) crumb.push({ t, k: R(0, 1.3), v: 0, y: t.y, a: 0, w: R(-1.2, 1.2) }); }
export function mend() { rim = 0; crumb = []; for (const n of [0, 1]) for (const t of arenaRing(n)) tileAt(t, t.y); }
// 虛界地圖
export const vmp = (x, z) => [((x - VX + 160) / 320) * 100, ((z - VZ + 155) / 310) * 100];
export function drawMap(c, w, h) {
  const g2 = c.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h / 2, w * 0.7); g2.addColorStop(0, '#3a2358'); g2.addColorStop(1, '#0d0818'); c.fillStyle = g2; c.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(230,215,255,${0.15 + r() * 0.6})`; const s = r() < 0.9 ? 1 : 2; c.fillRect(r() * w, r() * h, s, s); }
  for (const t of TILES) { const [a, b] = vmp(t.x, t.z), u = 5 / 320 * w, v = 5 / 310 * h; c.fillStyle = '#150c22'; c.fillRect(a / 100 * w - u / 2 - 1, b / 100 * h - v / 2 - 1, u + 2, v + 3); } for (const t of TILES) { const [a, b] = vmp(t.x, t.z), u = 5 / 320 * w, v = 5 / 310 * h; c.fillStyle = t.k ? '#c9b68c' : '#6a4f86'; c.fillRect(a / 100 * w - u / 2, b / 100 * h - v / 2, u - 0.5, v - 0.5); }
}
