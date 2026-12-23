// 世界：地形、水、天空、草、樹、石頭、建築、晝夜、碰撞
import * as T from './three.js?v=822e7db4';
import { getJSON, getImg, tex, loadModel, geo } from './model.js?v=822e7db4';

export const W = { t: 0, day: 0.30 };          // day：0 午夜、0.5 正午
export const scene = new T.Scene();
export const sun = new T.DirectionalLight(0xffffff, 2), hemi = new T.HemisphereLight(0xffffff, 0x887755, 2);
export const M = {};                            // 模型
const UN = { uT: { value: 0 }, uP: { value: new T.Vector3() }, hT: { value: null }, dT: { value: null }, gT: { value: null }, uH: { value: new T.Vector4() }, uD: { value: new T.Vector4() }, uSun: { value: new T.Vector3(0, 1, 0) }, uFogS: { value: new T.Color() }, uNight: { value: 0 }, uFade: { value: new T.Vector4(0, -999, 0, 0) } };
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
export function showRealm() { const v = W.void; for (const o of VIS) o.visible = !v; for (const i of inst) i.im.visible = !v; if (W.vg) W.vg.visible = v; lx = lz = 1e9; }
export const DYN = [];                          // 會動的障礙：{x,z,r,h,on}

export function groundY(x, z) {
  let gx = (x - x0) / st, gz = (z - z0) / st; gx = Math.max(0, Math.min(nx - 1.001, gx)); gz = Math.max(0, Math.min(ny - 1.001, gz));
  const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, a = hs[j * nx + i], b = hs[j * nx + i + 1], c = hs[(j + 1) * nx + i], d = hs[(j + 1) * nx + i + 1];
  return fx + fz < 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
function flAt(x, z) { let gx = (x - x0) / cell, gz = (z - z0) / cell; if (gx < 0 || gz < 0 || gx >= dw - 1 || gz >= dh - 1) return 0; const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * dw + i; return ((fl[k] * (1 - fx) + fl[k + 1] * fx) * (1 - fz) + (fl[k + dw] * (1 - fx) + fl[k + dw + 1] * fx) * fz) * 0.04; }
export const floorY = (x, z) => groundY(x, z) + flAt(x, z);
export function obst(x, z) { const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= dw || j >= dh ? 0 : ob[j * dw + i] * 0.1; }
export function normalAt(x, z, o = new T.Vector3()) { const e = 1.2; return o.set(groundY(x - e, z) - groundY(x + e, z), 2 * e, groundY(x, z - e) - groundY(x, z + e)).normalize(); }
// 半徑 r 的東西站不站得下；y＝腳的高度（跳過矮障礙）
export function blocked(x, z, r, y = -1e9) {
  for (const d of DYN) if (d.on && Math.hypot(x - d.x, z - d.z) < d.r + r && (y < -1e8 || y < d.h)) return true;
  const n = Math.max(1, Math.ceil(r / cell));
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = i * r / n, b = j * r / n; if (a * a + b * b > r * r * 1.05) continue; const o = obst(x + a, z + b); if (o > 0.45 && (y < -1e8 || y < groundY(x + a, z + b) + o - 0.2)) return true; }
  return false;
}
// 移動（沿牆滑、不能爬太陡、不能走進深水）
export function move(p, dx, dz, r, o = {}) {
  const st_ = Math.ceil(Math.hypot(dx, dz) / 0.3) || 1; let hit = false; dx /= st_; dz /= st_;
  const ok = (x, z) => { if (blocked(x, z, r, o.air ? p.y : -1e9)) return false; const y = floorY(x, z); if (y < -1.0) return W.void && !!o.air && !o.foe; const c = floorY(p.x, p.z), d = Math.hypot(x - p.x, z - p.z); return o.air ? y < p.y + 0.5 : (y - c) / (d + 1e-4) < (o.steep || 1.25) || y - c < 0.05; };
  for (let k = 0; k < st_; k++) {
    if (ok(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; continue; }
    hit = true; let m = false;
    for (const a of [0.5, -0.5, 1.0, -1.0, 1.35, -1.35]) { const c = Math.cos(a), s = Math.sin(a), X = (dx * c - dz * s) * c, Z = (dx * s + dz * c) * c; if (ok(p.x + X, p.z + Z)) { p.x += X; p.z += Z; m = true; break; } }
    if (!m) { if (blocked(p.x, p.z, r)) { for (let q = 0.3; q < 4; q += 0.3) { let f = 0; for (let a = 0; a < 6.28; a += 0.5) if (!blocked(p.x + Math.cos(a) * q, p.z + Math.sin(a) * q, r)) { p.x += Math.cos(a) * q; p.z += Math.sin(a) * q; f = 1; break; } if (f) break; } } break; }
  }
  return hit;
}
// 射線打地形／障礙，回傳距離
export function ray(o, d, max, step = 0.5) {
  let s = 0.2; while (s < max) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s, g = groundY(x, z); if (y < g || y < 0) break; const b = obst(x, z); if (b > 0.45 && b < 8.6 && y < g + b) break; if (b >= 8.6 && y < g + 7) break; for (const q of DYN) if (q.on && y < q.h && Math.hypot(x - q.x, z - q.z) < q.r) return s; s += Math.max(step, Math.min(3, (y - g) * 0.25)); if (y > g + 60 && !W.void) break; }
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

// 霧：往太陽方向偏暖
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; uniform float fogDensity;
#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff*.96);
#endif`;

function detailTex() {                         // 地面近看的筆觸：墨點、短草、石紋
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const x = R() * S, y = R() * S, r = 14 + R() * 46, v = R() < 0.5 ? 0 : 255; for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); q.addColorStop(0, `rgba(${v},${v},${v},.075)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + a - r, y + b - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 1500; i++) { const x = R() * S, y = R() * S, l = 4 + R() * 9, a = -1.57 + (R() - 0.5) * 1.1, d = R(); g.strokeStyle = d < 0.55 ? `rgba(20,10,0,${0.10 + R() * 0.22})` : `rgba(255,250,225,${0.08 + R() * 0.15})`; g.lineWidth = 0.8 + R() * 1.1; for (const p of [-S, 0, S]) for (const q of [-S, 0, S]) { if (x + p < -12 || x + p > S + 12 || y + q < -12 || y + q > S + 12) continue; g.beginPath(); g.moveTo(x + p, y + q); g.quadraticCurveTo(x + p + Math.cos(a) * l * 0.5 + 1, y + q + Math.sin(a) * l * 0.5, x + p + Math.cos(a) * l, y + q + Math.sin(a) * l); g.stroke(); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return t;
}

const inst = [];                                // 近距離才畫的實例
const dm = new T.Matrix4(), dq = new T.Quaternion(), dv = new T.Vector3(), ds = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

const SOUTH = ['spr0', 'spr1', 'spr2', 'l1', 'l2', 'l3', 'gate', 'bridge', 'stone', 'fire', 'cage', 'chest', 'banner', 'hero', 'arm1', 'arm2', 'gun1', 'gun2', 'gun3', 'sword', 'pawn', 'pawnB', 'knight', 'knightB', 'bishop', 'bishopB', 'rook', 'queen', 'wking', 'dragon'];
const NORTH = ['l5', 'l6', 'l7', 'l8', 'l8w', 'port', 'mpawn', 'cannon', 'gun4', 'gun5', 'l12'], PAL = ['l9', 'l10', 'l11', 'guard', 'king'], VOID = ['void', 'gm'];
// 河北岸的模型在標題畫面後才開始下載，過橋前備妥
W.north = W.pal = false; W.nk = 0;
const group = (L, fin) => { let q = null; return () => q ??= (async () => { for (const n of L) { for (let t = 0; ; t++) { try { M[n] ??= await loadModel(n); break; } catch (e) { if (t > 3) { q = null; throw e; } await new Promise(r => setTimeout(r, 900 * (t + 1))); } } W.nk++; } props(L); fin(); })(); };
export const loadNorth = group(NORTH, () => { W.north = true; W.onNorth?.(); });
// 王宮的模型：機甲戰後或進城前才需要
const palG = group(PAL, () => { W.pal = true; W.onPal?.(); }); export const loadPalace = async () => { await loadNorth(); await palG(); }; const vG = group(VOID, () => { W.vd = true; W.onVoid?.(); }); export const loadVoid = async () => { await loadPalace(); await vG(); }; W.vd = false; export const NN = [NORTH.length, NORTH.length + PAL.length, NORTH.length + PAL.length + VOID.length];
export async function loadWorld(on) {
  const names = SOUTH;
  const [w, gi, di, ti, ...ms] = await Promise.all([getJSON('w/world.json', on), getImg('w/ground.webp'), getImg('w/data.png'), getImg('m/trees.webp'), ...names.map(n => loadModel(n, on))]);
  names.forEach((n, i) => M[n] = ms[i]); Object.assign(W, w[0], w[1], w[2], w[3]);
  ({ nx, ny, x0, z0, dw, dh, cell } = W); st = W.step;
  { const b = atob(w[4].h), n = nx * ny; hs = new Float32Array(n); for (let i = 0; i < n; i++) hs[i] = (b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8) / 65535 * 140 - 12; }
  { const c = document.createElement('canvas'); c.width = dw; c.height = dh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(di, 0, 0); const d = g.getImageData(0, 0, dw, dh).data; ob = new Uint8Array(dw * dh); fl = new Uint8Array(dw * dh); for (let i = 0; i < dw * dh; i++) { ob[i] = d[i * 4]; fl[i] = d[i * 4 + 1]; } }
  const ht = new T.DataTexture(hs, nx, ny, T.RedFormat, T.FloatType); ht.minFilter = ht.magFilter = T.NearestFilter; ht.needsUpdate = true; UN.hT.value = ht; UN.uH.value.set(x0, z0, st, 0);
  const dt = tex(di, { linear: 1 }); dt.generateMipmaps = false; dt.minFilter = T.LinearFilter; UN.dT.value = dt; UN.uD.value.set(x0, z0, dw * cell, dh * cell); GLSL = HGLSL.replace('DW', dw.toFixed(1)).replace('DH', dh.toFixed(1));
  const gt = tex(gi, { an: 8 }); UN.gT.value = gt;
  terrain(gt); water(); sky(); grass(); trees(ti); props();
  scene.fog = new T.FogExp2(0xcdb988, 0.0032); scene.add(sun, sun.target, hemi);
  return W;
}

function terrain(gt) {
  const N = new Float32Array(nx * ny * 3), v = new T.Vector3(); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = hs[j * nx + Math.max(0, i - 1)], b = hs[j * nx + Math.min(nx - 1, i + 1)], c = hs[Math.max(0, j - 1) * nx + i], d = hs[Math.min(ny - 1, j + 1) * nx + i]; v.set(a - b, 2 * st, c - d).normalize(); N.set([v.x, v.y, v.z], (j * nx + i) * 3); }
  const mat = new T.MeshLambertMaterial({ map: gt }), dt = detailTex();
  mat.onBeforeCompile = sh => { sh.uniforms.dt = { value: dt }; sh.uniforms.lT = UN.uT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;uniform sampler2D dt;uniform float lT;').replace('#include <map_fragment>', `#include <map_fragment>
      vec3 an=abs(normalize(wN)); vec2 sp=an.x>an.z?wP.zy:wP.xy; float st=smoothstep(.62,.5,an.y);
      float a=mix(texture2D(dt,wP.xz*.42).r,texture2D(dt,sp*.30).r,st), b=mix(texture2D(dt,wP.xz*.083).r,texture2D(dt,sp*.07).r,st); float nr=smoothstep(70.,8.,vFogDepth);
      float lav=smoothstep(.62,.9,diffuseColor.r-diffuseColor.b*1.0-.08); diffuseColor.rgb*=(1.+(a-.5)*1.7*nr)*(1.+(b-.5)*1.25);`)
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(1.5,.52,.10)*(1.+.3*sin(lT*1.7+wP.x*.6+wP.z*.4)),lav*.9);\n#include <opaque_fragment>'); };
  const C = 32, grp = new T.Group(); grp.name = 'terrain';
  for (let cj = 0; cj < ny - 1; cj += C) for (let ci = 0; ci < nx - 1; ci += C) {
    const w = Math.min(C, nx - 1 - ci), h = Math.min(C, ny - 1 - cj), P = [], Q = [], U = [], I = []; let mx = -99; for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const k = (cj + j) * nx + ci + i; P.push(x0 + (ci + i) * st, hs[k], z0 + (cj + j) * st); mx = Math.max(mx, hs[k]); Q.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); U.push((ci + i) / (nx - 1) * (nx - 1) * st / (dw * cell), (cj + j) * st / (dh * cell)); }
    if (mx < -5) continue;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, c = a + w + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
  }
  scene.add(grp); W.terr = grp.children; VIS.push(grp);
}

function water() {
  const m = new T.ShaderMaterial({ transparent: true, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uC: { value: new T.Color(1, 1, 1) } }]), vertexShader: `varying vec3 wP; ${GLSL}
    #include <fog_pars_vertex>
    void main(){wP=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(wP,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `precision highp float; varying vec3 wP;uniform float uT;uniform vec3 uC;uniform vec3 uSun; ${GLSL.replace('texelFetch', 'texelFetch')}
    #include <fog_pars_fragment>
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=wP.xz;bool in_=p.x>uD.x&&p.y>uD.y&&p.x<uD.x+uD.z&&p.y<uD.y+uD.w;float dp=in_?-hAt(p):9.;float w=n(p*.35+vec2(uT*.25,uT*.1))+.5*n(p*.9-vec2(uT*.3,0.));
    vec3 c=mix(vec3(.43,.55,.47),vec3(.20,.33,.33),clamp(dp/4.,0.,1.)); float ln=smoothstep(.06,.0,abs(fract(w*2.2+uT*.05)-.5)-.02); c+=ln*.10; c*=.92+.12*w;
    float sh=sin(dp*7.-uT*1.6+w*3.); c=mix(c,vec3(.93,.90,.78),smoothstep(.55,.9,sh)*smoothstep(1.1,.05,dp)*.75);
    vec3 V=normalize(cameraPosition-wP);vec3 N=normalize(vec3(n(p*1.3+uT*.6)-.5,2.2,n(p*1.3+9.-uT*.5)-.5));float s=pow(max(dot(reflect(-V,N),uSun),0.),90.); float fr=pow(1.-max(V.y,0.),4.);
    gl_FragColor=vec4(mix(c*uC,fogColor,fr*.45)+s*uC*.9,smoothstep(-.02,.5,dp)*.90+.05);
    #include <fog_fragment>
    }` }); m.uniforms.uT = UN.uT; m.uniforms.uSun = UN.uSun; for (const k of ['hT', 'dT', 'uH', 'uD']) m.uniforms[k] = UN[k]; W.water = m;
  const q = new T.Mesh(new T.PlaneGeometry(5200, 4200, 1, 1).rotateX(-Math.PI / 2), m); q.position.y = 0; q.renderOrder = 1; scene.add(q); VIS.push(q);
}

function sky() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, sC: { value: new T.Color() }, uT: UN.uT, uSun: UN.uSun, uN: UN.uNight }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `precision highp float;varying vec3 d;uniform vec3 a,b,sC,uSun;uniform float uT,uN;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*9.)*.07;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(a,b,1.-exp(-y*3.4));float s=max(dot(v,uSun),0.);c+=sC*(pow(s,6.)*.25+pow(s,60.)*.35);c=mix(c,vec3(1.,.95,.80)*max(sC,.25)*1.5,smoothstep(.9990,.9994,s));
    vec3 mo=normalize(vec3(-uSun.x,max(.35,-uSun.y),-uSun.z));float mm=dot(v,mo);c=mix(c,vec3(.86,.88,.90),smoothstep(.9988,.9992,mm)*uN);
    if(v.y>.0){vec2 p=v.xz/(v.y+.22);float f=fb(p*1.5+vec2(uT*.006,uT*.002));float k=smoothstep(.46,.72,f)*smoothstep(.0,.16,v.y);float ed=smoothstep(.02,.0,abs(f-.50)-.004)*.35;float sh=fb(p*1.5+vec2(uT*.006,uT*.002)-uSun.xz*.12);vec3 cc=mix(a*1.10+sC*.18,a*.66,smoothstep(.4,.75,sh));c=mix(c,cc,k*.85);c=mix(c,a*.45,ed*smoothstep(.0,.16,v.y)*.55);
      float hs=sin((v.x*60.+v.y*160.)+fb(p*4.)*6.);c*=1.-k*smoothstep(.55,.8,f)*smoothstep(.2,.9,hs)*.10;
      vec2 g=v.xz/(1.+v.y)*90.;vec2 id=floor(g);float r=h(id);c+=uN*(1.-k)*step(.955,r)*smoothstep(.16,.02,length(fract(g)-.5))*(.6+.4*sin(uT*2.+r*90.));}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` }); const s = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); VIS.push(s); W.sky = m;
}

function grass() {
  const N = 15000, R = 38, g = new T.InstancedBufferGeometry(), P = [], I = []; for (let b = 0; b < 6; b++) { const a = b * 2.1 + 0.4, c = Math.cos(a), s = Math.sin(a), ox = Math.cos(a * 2.7) * 0.24, oz = Math.sin(a * 2.7) * 0.24, h = 1 - (b * 0.37 % 0.5), k = P.length / 3; P.push(ox - c * 0.030, 0, oz - s * 0.030, ox + c * 0.030, 0, oz + s * 0.030, ox + s * 0.13, h, oz - c * 0.13); I.push(k, k + 1, k + 2); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { o[i * 3] = Math.random() * 2 * R; o[i * 3 + 1] = Math.random() * 2 * R; o[i * 3 + 2] = Math.random(); } g.setAttribute('o', new T.InstancedBufferAttribute(o, 3)); g.instanceCount = N;
  const m = new T.ShaderMaterial({ side: T.DoubleSide, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uL: { value: new T.Color(1, 1, 1) } }]), vertexShader: `attribute vec3 o;uniform vec3 uP;uniform float uT;uniform sampler2D gT;varying vec3 vC; ${GLSL}
    #include <fog_pars_vertex>
    void main(){float R=${R.toFixed(1)};vec2 c=uP.xz+mod(o.xy-uP.xz,2.*R)-R;vec4 D=dAt(c);float ds=length(c-uP.xz);float k=step(o.z*.98+.02,D.b)*smoothstep(R,R*.62,ds)*step(D.r,.02);float n=fract(o.z*37.3);k*=smoothstep(1.,2.6,length(cameraPosition-vec3(c.x,flAt(c)+.3,c.y)));float hh=(.26+.42*n*n)*k;
    float a=o.z*6.28;vec3 p=position;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz*(1.1+.5*n);float w=sin(uT*1.9+c.x*.35+c.y*.22)*.5+sin(uT*3.7+c.x*.9)*.2;p.y*=hh;p.xz+=vec2(.8,.45)*w*p.y*.55;vec2 to=c-uP.xz;float ps=smoothstep(1.3,.2,ds);p.xz+=normalize(to+.001)*ps*p.y*.9;p.y*=1.-ps*.5;
    vec3 wp=vec3(c.x+p.x*k,flAt(c)+p.y-.02,c.y+p.z*k);vec3 gc=pow(texture2D(gT,(c-uD.xy)/uD.zw).rgb,vec3(1.));vC=gc*mix(.72,1.55,position.y)*vec3(.94,1.06,.80)*(.88+.30*n);if(n>.95)vC=mix(vC,n>.985?vec3(.62,.16,.12):vec3(.80,.66,.32),position.y*position.y*.8);
    vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=k<.01?vec4(2.,2.,2.,1.):projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform vec3 uL;varying vec3 vC;
    #include <fog_pars_fragment>
    void main(){gl_FragColor=vec4(vC*uL,1.);
    #include <fog_fragment>
    #include <colorspace_fragment>
    }` }); for (const k of ['hT', 'dT', 'uH', 'uD', 'gT', 'uT', 'uP']) m.uniforms[k] = UN[k]; W.grass = m; const q = new T.Mesh(g, m); q.frustumCulled = false; scene.add(q); VIS.push(q); W.grassMesh = q;
}

function trees(ti) {
  const sz = [34.09, 29.05, 36.32, 24.9, 27.1, 23.91, 29.47, 21.59, 20.7, 15.24, 17.47, 20.98], SC = 0.30, L = W.trees; for (const t of L) if (t[0] === 11) t[0] = 9;
  // 遠：面向鏡頭的貼圖
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new Float32Array(L.length * 4), k = new Float32Array(L.length); L.forEach((t, i) => { o.set([t[1], groundY(t[1], t[2]) - 0.15, t[2], sz[t[0]] * SC * t[3]], i * 4); k[i] = t[0]; }); g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('k', new T.InstancedBufferAttribute(k, 1)); g.instanceCount = L.length;
  const tt = tex(ti); tt.anisotropy = 1;
  const m = new T.ShaderMaterial({ fog: true, side: T.DoubleSide, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { mp: { value: null }, uL: { value: new T.Color(1, 1, 1) } }]), vertexShader: `attribute vec4 o;attribute float k;uniform vec3 uP;varying vec2 v;varying float n;
    #include <fog_pars_vertex>
    void main(){vec2 d=o.xz-cameraPosition.xz;float l=length(o.xz-uP.xz);vec2 r=normalize(vec2(-d.y,d.x));vec3 w=o.xyz+vec3(r.x*position.x,position.y,r.y*position.x)*o.w;v=vec2((mod(k,4.)+position.x*.985+.5)/4.,(floor(k/4.)+1.-position.y*.985-.007)/3.);n=fract(o.x*7.31)*.3+.85;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=l<62.?vec4(2.,2.,2.,1.):projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform sampler2D mp;uniform vec3 uL;varying vec2 v;varying float n;
    #include <fog_pars_fragment>
    void main(){vec4 c=texture2D(mp,v);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*uL*n,1.);
    #include <fog_fragment>
    #include <colorspace_fragment>
    }` }); m.uniforms.mp.value = tt; m.uniforms.uP = UN.uP; W.far = m; const q = new T.Mesh(g, m); q.frustumCulled = false; scene.add(q); VIS.push(q);
  // 近：真的模型
  for (let t = 0; t < 12; t++) { const mm = t < 8 ? M.spr1 : M.spr2, list = L.filter(a => a[0] === t).map(a => ({ x: a[1], z: a[2], y: groundY(a[1], a[2]) - 0.15, s: SC * a[3], r: (a[1] * 3.7 + a[2]) % 6.28 })); if (list.length) near(geo(mm, t < 8 ? t : t - 4), mm.map, list, 62, 130, t < 8); }
  for (let t = 0; t < 4; t++) near(geo(M.spr2, t), M.spr2.map, W.rocks.filter(a => a[0] === t).map(a => ({ x: a[1], y: a[2], z: a[3], r: a[4], s: a[5] })), 170, 120, 0);
}
function near(g, map, list, R, cap, leaf) {
  const m = new T.MeshLambertMaterial({ map, side: leaf ? T.DoubleSide : T.FrontSide });
  if (leaf) m.onBeforeCompile = sh => { withU(sh, 'uT', 'uFade'); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying vec3 wQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 io=instanceMatrix*vec4(0.,0.,0.,1.);float wv=smoothstep(8.,34.,position.y);transformed.xz+=vec2(sin(uT*1.3+io.x),cos(uT*1.1+io.z))*wv*.9;wQ=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wQ;uniform vec4 uFade;').replace('#include <map_fragment>', `#include <map_fragment>
    {vec3 a=uFade.xyz-cameraPosition;float t=clamp(dot(wQ-cameraPosition,a)/dot(a,a),0.,.95);float d=length(wQ-cameraPosition-a*t);if(d<1.7&&mod(gl_FragCoord.x+gl_FragCoord.y*2.,4.)<smoothstep(1.7,.7,d)*4.5)discard;}`); };
  const im = new T.InstancedMesh(g, m, Math.min(cap, list.length)); im.castShadow = true; im.receiveShadow = !leaf; im.frustumCulled = false; im.count = 0; scene.add(im); inst.push({ im, list, R });
}
const inGpu = {}; let lx = 1e9, lz = 1e9;
function updateNear(p, f) {
  if (!f && Math.hypot(p.x - lx, p.z - lz) < 3) return; lx = p.x; lz = p.z;
  for (const { im, list, R } of inst) { let n = 0; for (const a of list) { if (Math.abs(a.x - lx) > R || Math.abs(a.z - lz) > R || Math.hypot(a.x - lx, a.z - lz) > R) continue; if (n >= im.instanceMatrix.count) break; dm.compose(dv.set(a.x, a.y, a.z), dq.setFromAxisAngle(UP, a.r), ds.setScalar(a.s)); im.setMatrixAt(n++, dm); } im.count = n; im.instanceMatrix.needsUpdate = true; }
}

export const mats = {};
export function lam(n, o = {}) { return mats[n + (o.k || '')] ??= new T.MeshLambertMaterial({ map: M[n].map, alphaTest: o.a ? 0.5 : 0, ...o.m }); }
const gc = {}; export function gm(n, part = -1) { return gc[n + part] ??= geo(M[n], part); }
const farP = [];
function props(only = null) {
  for (const [n, part, x, y, z, r, s] of W.props) { if (only ? !only.includes(n) : NORTH.includes(n) || PAL.includes(n)) continue; if (n === 'gate') { const p = gm(n, part).attributes.position, c = Math.cos(r), d = Math.sin(r); for (let i = 0; i < p.count; i++) { const Y = p.getY(i) * s; if (Y < 1) { const X = p.getX(i) * s, Q = p.getZ(i) * s; p.setY(i, Math.min(Y, groundY(x + X * c + Q * d, z - X * d + Q * c) - y - 0.4 + Math.max(0, Y) * 0.3) / s); } } } const m = new T.Mesh(gm(n, part), lam(n, {})); m.position.set(x, y, z); m.rotation.y = r; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = n; scene.add(m); m.userData.R = n === 'l12' ? 900 : Math.max(150, gm(n, part).boundingSphere.radius * s * 16); farP.push(m); if (n === 'gate') W.gateMesh = m; }
}

// ---- 晝夜 ----
const K = [ // 時刻, 地平線, 天頂, 太陽色, 太陽強度, 環境強度, 環境天光
  [0.00, '#2c3348', '#121a30', '#9fb4e2', 1.05, 1.2, '#8c9cc8'], [0.20, '#4a4a5c', '#232c48', '#a6b4dc', 1.0, 1.25, '#98a4c4'], [0.27, '#e0a878', '#7c8ca0', '#ffb878', 1.7, 1.45, '#d8c4b4'], [0.36, '#dccb9c', '#86a4a8', '#ffe2ae', 2.5, 1.85, '#e8e0cc'], [0.5, '#d9cea6', '#7ea2ac', '#fff0cc', 2.8, 1.95, '#eae6d6'], [0.66, '#dcc692', '#84a0a4', '#ffe0a4', 2.5, 1.85, '#e8dec8'], [0.76, '#e09a5c', '#8a7c88', '#ff9c54', 1.9, 1.4, '#d8b8a4'], [0.83, '#6a5464', '#2c3252', '#b0a6d0', 1.0, 1.25, '#a49cbc'], [1.00, '#2c3348', '#121a30', '#9fb4e2', 1.05, 1.2, '#8c9cc8']].map(k => [k[0], new T.Color(k[1]), new T.Color(k[2]), new T.Color(k[3]), k[4], k[5], new T.Color(k[6])]);
const cA = new T.Color(), cB = new T.Color(), cS = new T.Color(), cH = new T.Color(), cT = new T.Color(), warm = new T.Color('#6a3a30');
export let lairK = 0;
export function updateWorld(dt, p, cam) {
  W.t += dt; UN.uT.value = W.t; UN.uP.value.set(p.x, p.y, p.z); if (!W.hold) W.day = (W.day + dt / 780) % 1; const d = W.day; let i = 0; while (K[i + 1][0] < d) i++; const a = K[i], b = K[i + 1], t = (d - a[0]) / (b[0] - a[0]);
  cA.lerpColors(a[1], b[1], t); cB.lerpColors(a[2], b[2], t); cS.lerpColors(a[3], b[3], t); cH.lerpColors(a[6], b[6], t); const sI = a[4] + (b[4] - a[4]) * t, hI = a[5] + (b[5] - a[5]) * t;
  const L = W.lair, q = Math.hypot(p.x - L[0], p.z - L[1]); lairK += ((q < 90 ? Math.min(1, (90 - q) / 45) : 0) - lairK) * Math.min(1, dt * 2); cT.copy(warm).multiplyScalar(0.55 + 0.45 * Math.min(1, hI / 1.8)); cA.lerp(cT, lairK * 0.65); cB.lerp(cT, lairK * 0.55); cT.multiplyScalar(0.5);
  const night = T.MathUtils.smoothstep(Math.abs(d - 0.5), 0.27, 0.36); UN.uNight.value = night; W.night = night;
  const an = (d - 0.25) * Math.PI * 2, v = UN.uSun.value.set(Math.cos(an) * 0.8, Math.max(-0.4, Math.sin(an) * 0.9), 0.42).normalize(), lv = dv.copy(v); if (night > 0.5) lv.set(-v.x, 0.75, 0.5).normalize(); else if (lv.y < 0.25) { lv.y = 0.25; lv.normalize(); }
  const tx = 90 / 1536; sun.target.position.set(Math.round(p.x / tx) * tx, p.y, Math.round(p.z / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(lv, 120); sun.color.copy(cS); sun.intensity = sI * (1 - 0.35 * lairK); hemi.color.copy(cH); hemi.groundColor.copy(cH).multiplyScalar(0.55); hemi.groundColor.r *= 1.12; hemi.intensity = hI;
  if (W.void) { voidLight(p); return; }
  scene.fog.color.copy(cA); scene.fog.density = 0.0030 + 0.0012 * night + 0.003 * lairK; const s = W.sky.uniforms; s.a.value.copy(cA); s.b.value.copy(cB); s.sC.value.copy(cS).multiplyScalar(1 - night * 0.9);
  const lu = (hI * 0.80 + sI * 0.55) / Math.PI; cT.copy(cH).multiplyScalar(hI * 0.80 / Math.PI).add(dq2(cS, sI * 0.55 / Math.PI)); W.grass.uniforms.uL.value.copy(cT); W.far.uniforms.uL.value.copy(cT).multiplyScalar(1.02); W.water.uniforms.uC.value.copy(cT).multiplyScalar(0.95); W.lum = lu;
  updateNear(p); if ((W.fc = (W.fc || 0) + 1) % 12 === 0) { const on = {}; for (const m of farP) { const d = Math.hypot(m.position.x - p.x, m.position.z - p.z); m.visible = d < Math.min(720, m.userData.R); if (d < m.userData.R + 80) on[m.name] = 1; } for (const n of ['l1', 'l2', 'l3', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'l11']) if (!on[n] && M[n] && inGpu[n]) { M[n].map.dispose(); inGpu[n] = 0; } else if (on[n]) inGpu[n] = 1; for (const c of W.terr) { const s = c.geometry.boundingSphere; c.visible = Math.hypot(s.center.x - p.x, s.center.z - p.z) < 640 + s.radius; } }
}
// 虛界的光：左後方一盞冷白的月光，四周是紫色的天光
function voidLight(p) {
  const k = W.vk || 0, v = UN.uSun.value.set(-0.45, 0.78, 0.44).normalize(), tx = 90 / 1536; sun.target.position.set(Math.round(p.x / tx) * tx, p.y, Math.round(p.z / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(v, 120); sun.color.setRGB(1, 0.90, 0.84); sun.intensity = 2.5 - k * 0.5; hemi.color.setRGB(0.80, 0.70, 1); hemi.groundColor.setRGB(0.42, 0.24, 0.62); hemi.intensity = 2.0; scene.fog.color.setRGB(0.080, 0.044, 0.150); scene.fog.density = 0.0042; UN.uNight.value = 1; W.night = 1; W.lum = 1; if (W.vsky) W.vsky.uniforms.uK.value += (k - W.vsky.uniforms.uK.value) * 0.03;
}
const tc = new T.Color(); const dq2 = (c, k) => tc.copy(c).multiplyScalar(k);
