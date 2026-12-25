// 地上的小東西：碎石、蘑菇、倒木、樹樁、枯枝。形狀用程式長出來，表面的樹皮、年輪、石紋、青苔在材質裡算
import * as T from './three.js?v=b4872b1b';
let sd = 5; const R = (a = 0, b = 1) => { sd = sd * 16807 % 2147483647; return a + (b - a) * sd / 2147483647; }, TAU = Math.PI * 2;
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b - 0.5; };
// 收集網格。f(a, t) → [x, y, z, u, v, 種類, 明暗, 參數]；種類：0 樹皮 1 年輪 2 石頭 3 菌傘 4 菌柄 5 枯枝
function mk() {
  const P = [], N = [], U = [], K = [], I = []; const o = {
    grid(n, m, f, wrap = 1) { const b = P.length / 3, w = n + 1, q = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const e = f(i / n, j / m); P.push(e[0], e[1], e[2]); U.push(e[3], e[4]); K.push(e[5], e[6], e[7]); N.push(0, 0, 0); q.push(e); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = j * w + i, B = A + 1, C = A + w, D = C + 1; for (const [x, y, z] of [[A, C, B], [B, C, D]]) { const p = q[x], r = q[y], s = q[z], ax = r[0] - p[0], ay = r[1] - p[1], az = r[2] - p[2], bx = s[0] - p[0], by = s[1] - p[1], bz = s[2] - p[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz_ = ax * by - ay * bx; if (nx * nx + ny * ny + nz_ * nz_ < 1e-14) continue; I.push(b + x, b + y, b + z); for (const k of [x, y, z]) { const d = (b + k) * 3; N[d] += nx; N[d + 1] += ny; N[d + 2] += nz_; } } }
      if (wrap) for (let j = 0; j <= m; j++) { const a = (b + j * w) * 3, c = a + n * 3; for (let k = 0; k < 3; k++) N[a + k] = N[c + k] = N[a + k] + N[c + k]; }
      for (let i = b * 3; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l) { N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } else N[i + 1] = 1; } return o; },
    turn(a, y = 0) { const c = Math.cos(a), s = Math.sin(a); for (const L of [P, N]) for (let i = 0; i < L.length; i += 3) { const x = L[i], z = L[i + 2]; L[i] = x * c + z * s; L[i + 2] = -x * s + z * c; } for (let i = 1; i < P.length; i += 3) P[i] += y; return o; },
    done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('k', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeBoundingSphere(); return g; } }; return o;
}
// 一小截斷枝：從 p 沿 d 長出去
function stub(o, p, d, l, r0, r1) {
  const L = Math.hypot(...d), e = d.map(v => v / L), a = Math.abs(e[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], x0 = cr(a, e), xl = Math.hypot(...x0), x = x0.map(v => v / xl), y = cr(e, x), at = (s, t, r) => [0, 1, 2].map(i => p[i] + e[i] * l * t + (x[i] * Math.cos(s) + y[i] * Math.sin(s)) * r);
  o.grid(7, 2, (i, t) => { const s = -i * TAU, r = (r0 + (r1 - r0) * t) * (1 + 0.16 * nz(i * 7 % 7 + 3, t * 3)); return [...at(s, t + 0.10 * t * nz(i * 7 % 7, 9), r), i * r0 * 6, t * l, 0, 0.9, 0]; }); o.grid(7, 1, (i, t) => { const r = r1 * (1 - t); return [...at(-i * TAU, 1, r), Math.cos(i * TAU) * r, Math.sin(i * TAU) * r, 1, 1, r1]; });
}
function log() {
  sd = 21; const o = mk(), H = 1.7, rad = (a, t) => (0.385 - 0.075 * t) * (1 + 0.13 * nz(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3 + t * 5) + 0.030 * Math.cos(a * 9 + 3 * nz(t * 4, 2)) + 0.10 * Math.exp(-(((t - 0.62) * 9) ** 2)) * Math.max(0, Math.cos(a - 1.1))), cy = t => 0.05 * Math.sin(t * 3.6 + 0.4), cz = t => 0.10 * Math.sin(t * 2.7) - 0.05;
  o.grid(22, 15, (i, t) => { const a = i * TAU, r = rad(a, t); return [(t * 2 - 1) * H + (t < 0.01 || t > 0.99 ? 0.05 * nz(Math.cos(a) * 3, Math.sin(a) * 3 + t * 9) : 0), 0.26 + cy(t) + Math.sin(a) * r, cz(t) + Math.cos(a) * r, i * 2.2, t * 3.4, 0, 0.72 + 0.28 * Math.max(0, Math.sin(a)), 1]; });
  for (const e of [0, 1]) o.grid(22, 4, (i, q) => { const a = (e ? 1 : -1) * i * TAU, k = 1 - q, r = rad(a, e) * k, bk = q < 0.01 ? 0.05 * nz(Math.cos(a) * 3, Math.sin(a) * 3 + e * 9) : (e ? -1 : 1) * 0.035 * q + 0.03 * nz(Math.cos(a) * r * 9 + 5, Math.sin(a) * r * 9); return [(e * 2 - 1) * H + bk, 0.26 + cy(e) + Math.sin(a) * r, cz(e) + Math.cos(a) * r, Math.cos(a) * r, Math.sin(a) * r, 1, 0.92, 0.34]; }, 1);
  stub(o, [0.40, 0.50, 0.10], [0.35, 1, 0.45], 0.62, 0.085, 0.05); stub(o, [-0.75, 0.42, -0.22], [-0.3, 0.55, -1], 0.34, 0.075, 0.055); stub(o, [1.05, 0.36, 0.22], [0.4, 0.3, 1], 0.24, 0.05, 0.03);
  // 側面一排層孔菌
  for (const [x, y, s] of [[-0.35, 0.30, 0.17], [-0.12, 0.40, 0.13], [-0.55, 0.42, 0.11], [0.02, 0.26, 0.10]]) { const z = 0.05 + Math.sqrt(Math.max(0.01, 0.36 ** 2 - (y - 0.28) ** 2)); o.grid(8, 3, (i, t) => { const a = i * Math.PI, r = s * Math.sin(Math.min(1, t * 1.2) * 1.571), w = t > 0.9 ? 0.93 : 1; return [x - Math.cos(a) * r * 1.15 * w, y + s * 0.34 * (1 - t) ** 1.3 - (t > 0.9 ? 0.02 : 0), z - 0.03 + Math.sin(a) * r * 0.9 * w, t, i, 3, 1, 0.45]; }, 0); }
  return o.turn(0.4).done();
}
function stump() {
  sd = 33; const o = mk(), top = a => 0.57 + 0.09 * nz(Math.cos(a) * 2 + 7, Math.sin(a) * 2) + 0.17 * Math.max(0, Math.cos(a - 2.2)) ** 9, rad = (a, y) => 0.365 + 0.05 * Math.exp(-Math.max(0, y) * 5) + 0.05 * nz(Math.cos(a) * 2, Math.sin(a) * 2 + y * 3) + 0.013 * Math.cos(a * 12 + 2 * Math.sin(a * 3)) + 0.62 * Math.exp(-(y + 0.12) * 9.5) * (0.5 + 0.5 * Math.cos(a * 5 + 0.8 * Math.sin(a * 2 + 1))) ** 2.5;
  o.grid(40, 8, (i, t) => { const a = -i * TAU, y = -0.12 + (top(a) + 0.12) * t ** 1.35, r = rad(a, y); return [Math.sin(a) * r, y, Math.cos(a) * r, i * 2.7, y, 0, 0.62 + 0.38 * t, 1]; });
  o.grid(40, 5, (i, q) => { const a = -i * TAU, k = 1 - q, r = rad(a, top(a)) * (0.96 * k), h = top(a) * (1 - Math.min(1, q * 2.4)) + 0.53 * Math.min(1, q * 2.4) + (q > 0.1 ? 0.018 * nz(Math.cos(a) * r * 12, Math.sin(a) * r * 12) : 0); return [Math.sin(a) * r, h, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r, 1, 1, 0.37]; });
  for (const [a, y, s] of [[0.6, 0.30, 0.10], [0.85, 0.20, 0.08], [0.45, 0.17, 0.07]]) { const r0 = rad(a, y) - 0.02; o.grid(7, 2, (i, t) => { const b = i * Math.PI, r = s * Math.sin(Math.min(1, t * 1.15) * 1.571), u = -Math.cos(b) * r, v = r0 + Math.sin(b) * r; return [Math.sin(a) * v + Math.cos(a) * u, y + s * 0.35 * (1 - t), Math.cos(a) * v - Math.sin(a) * u, t, i, 3, 1, 0.45]; }, 0); }
  return o.done();
}
function rock(o, x, y, z, sx, sy, sz, n, m, sh) { const e = R(0, 60), ry = R(0, TAU), c = Math.cos(ry), s = Math.sin(ry); o.grid(n, m, (i, t) => { const a = i * TAU, b = (0.001 + 0.998 * t) * Math.PI, q = Math.sin(b), p = [Math.sin(a) * q, Math.cos(b), Math.cos(a) * q], k = 1 + 0.46 * nz(p[0] * 1.5 + e, p[2] * 1.5 + p[1] * 1.7) + 0.24 * nz(p[0] * 3.3 - e, p[1] * 3.1 + p[2] * 2.7), u = p[0] * sx * k, v = p[2] * sz * k; return [x + u * c + v * s, y + Math.max(-0.75, p[1]) * sy * k, z - u * s + v * c, 0, 0, 2, sh, 0.35]; }); }
function pebbles() { sd = 47; const o = mk(); rock(o, 0, 0.06, 0, 0.25, 0.15, 0.20, 9, 6, 1.0); for (let i = 0; i < 7; i++) { const r = R(0.045, 0.12), a = i * 2.4 + R(-0.4, 0.4), d = R(0.28, 0.80); rock(o, Math.cos(a) * d, r * 0.3, Math.sin(a) * d, r * R(1, 1.5), r * R(0.6, 0.85), r, 6, 4, R(0.78, 1.18)); } return o.done(); }
function shrooms() {
  sd = 61; const o = mk(); for (let i = 0; i < 6; i++) { const a = i * 2.4 + R(-0.3, 0.3), d = i ? R(0.12, 0.42) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, h = i ? R(0.09, 0.19) : 0.27, r = h * R(0.52, 0.66), red = i % 3 ? 0 : 1, lx = R(-0.10, 0.10) * h, lz = R(-0.10, 0.10) * h;
    o.grid(7, 3, (u, t) => { const b = -u * TAU, q = r * (0.30 - 0.12 * t + 0.10 * (1 - t) ** 4), w = t * t; return [x + lx * w + Math.sin(b) * q, h * 0.92 * t - 0.02, z + lz * w + Math.cos(b) * q, u, t, 4, 0.75 + 0.25 * t, 0]; });
    o.grid(11, 4, (u, t) => { const b = u * TAU, g = t * 1.62, q = r * Math.sin(Math.min(1.571, g)) * (t > 0.99 ? 0.95 : 1); return [x + lx + Math.sin(b) * q, h * 0.80 + r * 0.72 * Math.cos(Math.min(1.571, g)) - (t > 0.99 ? r * 0.08 : 0), z + lz + Math.cos(b) * q, t, u * 6, 3, 1, red]; });
    o.grid(11, 1, (u, t) => { const b = u * TAU, q = r * (0.95 - 0.75 * t); return [x + lx + Math.sin(b) * q, h * 0.80 - r * 0.08 + r * 0.16 * t, z + lz + Math.cos(b) * q, u * 24, t, 4, 0.62, 1]; }); } return o.done();
}
// 枯枝叢：從根部散開、一路分叉的細枝
function twigs() {
  sd = 83; const o = mk(); const rib = (p, d, l, w, n, up, sh) => { const c = [...p], e = [...d], Q = [[...c]]; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) e[k] += R(-0.30, 0.30); e[1] += up; const m = Math.hypot(...e); for (let k = 0; k < 3; k++) c[k] += e[k] / m * l / n; Q.push([...c]); } const a = R(0, TAU), s = [Math.cos(a), 0.2, Math.sin(a)]; o.grid(1, n, (i, t) => { const q = Q[Math.round(t * n)], v = w * (1 - 0.88 * t) * (i - 0.5); return [q[0] + s[0] * v, q[1] + s[1] * v, q[2] + s[2] * v, i, t * l, 5, sh + 0.25 * t, t]; }, 0); return Q; };
  for (let i = 0; i < 11; i++) { const a = i * 2.4 + R(-0.4, 0.4), el = R(0.45, 1.25), d = [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], l = R(0.55, 1.05), Q = rib([R(-0.06, 0.06), -0.05, R(-0.06, 0.06)], d, l, 0.034, 3, 0.05, 0.75); for (let k = 0; k < 4; k++) { const q = Q[1 + (k % 3)], b = a + (k & 1 ? 1 : -1) * R(0.5, 1.1), e2 = R(0.2, 1); rib(q, [Math.cos(b) * Math.cos(e2), Math.sin(e2), Math.sin(b) * Math.cos(e2)], l * R(0.25, 0.45), 0.018, 2, 0.05, 0.9); } } return o.done();
}
export const LITTER = () => ({ 4: pebbles(), 5: shrooms(), 6: log(), 7: stump(), 8: twigs() });
export function litterMat(t, Rr, wind, sh0) {
  const m = new T.MeshLambertMaterial({ color: 0xffffff, side: t === 8 ? T.DoubleSide : T.FrontSide }); m.customProgramCacheKey = () => 'lit' + t; m.onBeforeCompile = sh => { sh0(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 k;uniform float uT;uniform vec3 uP;uniform vec4 uD;uniform sampler2D gT;varying vec3 vK,vG,vO,vI;varying vec2 vU;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 io=instanceMatrix[3].xyz;float is_=length(instanceMatrix[0].xyz);vK=k;vU=uv*is_;vO=position*is_;vI=io;vG=texture2D(gT,(io.xz-uD.xy)/uD.zw).rgb*3.1;transformed*=smoothstep(${Rr.toFixed(1)},${(Rr * 0.75).toFixed(1)},distance(io.xz,uP.xz));
      ${wind ? 'transformed.xz+=vec2(sin(uT*1.8+io.x*.7),cos(uT*1.5+io.z*.6))*transformed.y*transformed.y*.05;vec2 aw=io.xz-uP.xz;float pd=length(aw);transformed.xz+=(aw/(pd+.01))*smoothstep(1.5,.3,pd)*transformed.y*.6;' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK,vG,vO,vI;varying vec2 vU;float lh_;').replace('#include <color_fragment>', `
      {vec2 s=vI.xz*.37;vec3 c;float a,b,e;lh_=0.;
      #if ${t} == 6 || ${t} == 7 || ${t} == 5
      if(vK.x<.5){a=texture2D(uCN,vec2(vU.x*.55,vU.y*.10)+s).r;b=texture2D(uCN,vec2(vU.x*1.5+a*.16,vU.y*.21+.3)+s).g;e=texture2D(uCN,vU*1.3+s).b;float g=smoothstep(.36,.72,a*.45+b*.62);c=mix(vec3(.030,.021,.015),vec3(.215,.155,.105),g)*(.55+.85*e);lh_=g*.030+e*.008;}
      else if(vK.x<1.5){float r=length(vU),q=atan(vU.y,vU.x+1e-5);a=texture2D(uCN,vU*.9+s).r;b=texture2D(uCN,vec2(q*.9,r*.7)+s).g;float w=.5+.5*sin((r+.03*a)*150.);c=mix(vec3(.235,.145,.070),vec3(.47,.33,.175),w*.55+.45*b)*(.62+.6*a);float ck=smoothstep(.055,.0,abs(fract(q*.95+.13*a+.2)-.5)*r*1.6)*step(.03,r);c*=1.-.72*ck;c*=mix(1.,.30,smoothstep(vK.z*.86,vK.z*.99,r));lh_=w*.003-ck*.02;}
      else
      #endif
      if(vK.x<2.5){a=texture2D(uCN,vO.xz*.8+vO.y*.5+s).r;b=texture2D(uCN,vO.xy*2.6+vO.z*1.7+s).g;e=texture2D(uCN,vO.zy*6.+vO.x*4.).b;c=mix(vec3(.125,.115,.095),vec3(.36,.33,.28),smoothstep(.25,.80,a*.6+b*.45))*(.72+.55*e);c*=mix(vec3(1.),vG,.55);lh_=(a*.6+b*.3+e*.1)*.03;}
      #if ${t} == 6 || ${t} == 7 || ${t} == 5
      else if(vK.x<3.5){a=texture2D(uCN,vO.xz*2.6+s).r;b=texture2D(uCN,vO.xz*7.+vO.y*4.+s).g;if(vK.z>.9){c=mix(vec3(.40,.030,.016),vec3(.52,.10,.03),a);c=mix(c,vec3(.62,.56,.45),smoothstep(.66,.72,b)*smoothstep(1.,.75,vU.x/length(vec2(1.))));}else if(vK.z>.3){float z=.5+.5*sin(vU.x*26.+a*4.);c=mix(vec3(.17,.095,.045),vec3(.42,.30,.18),z*.6+.4*a);c=mix(c,vec3(.62,.54,.40),smoothstep(.72,.95,vU.x));}else c=mix(vec3(.21,.105,.045),vec3(.40,.25,.13),a)*(.75+.5*smoothstep(.1,.9,vU.x));}
      else {a=texture2D(uCN,vO.xy*3.+s).r;c=vec3(.50,.44,.33)*(.7+.5*a);if(vK.z>.5)c*=.55+.45*abs(sin(vU.x*6.));}
      #endif
      #if ${t} == 8
      c=mix(vec3(.075,.050,.034),vec3(.30,.215,.135),clamp(vK.z*.7+.5*texture2D(uCN,vO.xz*1.7+s).r-.1,0.,1.));c*=mix(vec3(1.),vG,.25);
      #endif
      #if ${t} == 6 || ${t} == 7 || ${t} == 4
      {vec3 n_=inverseTransformDirection(normalize(vNormal),viewMatrix);float f=texture2D(uCN,vO.xz*.55+s*1.7).g,g=texture2D(uCN,vO.xz*4.5+vO.y*3.).r,k=smoothstep(.15,.75,n_.y+(f-.5)*.9)*smoothstep(.40,.60,f+${t === 4 ? '-.08' : t === 7 ? '-.02' : '.07'})*(vK.x<1.5&&vK.x>.5?.35:vK.x>2.5?0.:1.);c=mix(c,mix(vec3(.040,.062,.012),vec3(.150,.190,.045),g),k);lh_+=k*g*.016;}
      #endif
      diffuseColor.rgb=c*vK.y;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=clamp(dFdx(lh_)*1.3,-.38*length(px),.38*length(px)),hy=clamp(dFdy(lh_)*1.3,-.38*length(py),.38*length(py));vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);float fd=smoothstep(26.,6.,length(vViewPosition));normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*fd+1e-9);}`); }; return m;
}
