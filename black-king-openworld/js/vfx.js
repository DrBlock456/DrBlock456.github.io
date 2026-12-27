// Boss 專用的特效：火牆般的震波、會溶解的能量爆發、地裂、光柱、星芒、拉長的火花。
// 用法和 fx.js 一樣，Boss 的檔案改成引用這一支就好；一般敵人和主角照舊用 fx.js
import * as T from './three.js?v=23c9e0b1';
import { scene, GLSL, floorY, withU, W } from './world.js?v=23c9e0b1';
import { RAW } from './shade.js?v=23c9e0b1';
import * as F from './fx.js?v=23c9e0b1';
import { G } from './state.js?v=23c9e0b1';
export * from './fx.js?v=23c9e0b1';
const { R } = F, V = T.Vector3, PI = Math.PI, { sin, cos, min, max, hypot, abs } = Math, U = { value: 0 }, DP = { value: 8 };
export let Q = 1;                                // 特效量：省電模式減半
export const setQ = k => { Q = k; };
const FIRE = [1, 0.50, 0.14];

// ---- 雜訊和地面圖案 ----
let NT = null, AT = null; export const noise = () => NT ??= (() => {
  const N = 256, d = new Uint8Array(N * N * 4), lat = (n, s) => { const a = []; let q = s; for (let i = 0; i < n * n; i++) { q = q * 16807 % 2147483647; a.push(q / 2147483647); } return (x, y) => { const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), A = (p, r) => a[(r % n) * n + p % n]; return (A(i, j) * (1 - u) + A(i + 1, j) * u) * (1 - v) + (A(i, j + 1) * (1 - u) + A(i + 1, j + 1) * u) * v; }; };
  const L = [4, 8, 16, 32, 64].map((n, i) => lat(n, 7 + i * 31)), M = [6, 12, 24, 48].map((n, i) => lat(n, 91 + i * 17)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; let a = 0, b = 0, w = 0.5; for (const f of L) { a += f(u, v) * w; w *= 0.52; } w = 0.55; for (const f of M) { b += (1 - abs(f(u, v) * 2 - 1)) * w; w *= 0.5; } const k = (y * N + x) * 4; d[k] = min(255, max(0, (a - 0.2) / 0.58 * 255)); d[k + 1] = min(255, max(0, (b - 0.25) / 0.7 * 255)); d[k + 2] = L[4](u, v) * 255; d[k + 3] = 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
// 左半：地裂；右半：法陣（紅＝細線、綠＝暈開的光、藍＝焦痕）
const atlas = () => AT ??= (() => {
  const S = 512, c = document.createElement('canvas'); c.width = S * 2; c.height = S; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S * 2, S); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; let sd = 11; const r = (a = 1, b) => { sd = sd * 16807 % 2147483647; const v = sd / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const both = f => { g.save(); g.filter = 'blur(9px)'; g.strokeStyle = g.fillStyle = 'rgb(0,255,0)'; f(3.2); g.restore(); g.strokeStyle = g.fillStyle = 'rgb(255,70,0)'; f(1); };
  g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip(); const B = [], br = (x, y, a, l, w, d) => { let P = [[x, y]]; const n = Math.ceil(l / 14); for (let i = 0; i < n; i++) { a += r(-0.55, 0.55); x += cos(a) * 14; y += sin(a) * 14; P.push([x, y, w * (1 - i / n)]); if (d < 2 && i > 0 && r() < 0.34) br(x, y, a + (r() < 0.5 ? -1 : 1) * r(0.5, 1.1), (l - i * 14) * r(0.4, 0.75), w * (1 - i / n) * 0.75, d + 1); } B.push(P); }; for (let i = 0; i < 11; i++) br(S / 2, S / 2, i / 11 * 6.28 + r(-0.2, 0.2), r(120, 238), r(6, 10), 0);
  both(k => { for (const P of B) for (let i = 1; i < P.length; i++) { g.lineWidth = max(1.4, (P[i][2] ?? 1) * k); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); } }); { const q = g.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, 250); q.addColorStop(0, 'rgb(0,0,255)'); q.addColorStop(0.5, 'rgb(0,0,150)'); q.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); } g.restore();
  // 法陣：雙環、刻度、符文、兩個交錯的方形，中央是旋轉的棋盤
  g.save(); g.translate(S * 1.5, S / 2); both(k => { const C = (q, w) => { g.lineWidth = w * k; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); }; C(244, 4); C(232, 1.6); C(196, 2.4); C(118, 2.2); C(110, 1.2); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, q = i % 6 ? 190 : 182; g.lineWidth = (i % 6 ? 1.4 : 3) * k; g.beginPath(); g.moveTo(cos(a) * 196, sin(a) * 196); g.lineTo(cos(a) * q, sin(a) * q); g.stroke(); }
    let z = 5; const h = () => { z = z * 48271 % 2147483647; return z / 2147483647; }; for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * 6.2832); g.translate(0, -214); g.lineWidth = 2.2 * k; g.beginPath(); for (let j = 0; j < 4; j++) { g.moveTo((h() - 0.5) * 18, (h() - 0.5) * 22); g.lineTo((h() - 0.5) * 18, (h() - 0.5) * 22); } g.moveTo(0, -11); g.lineTo(0, 11); g.stroke(); g.restore(); }
    for (const a of [0, PI / 4]) { g.save(); g.rotate(a); g.lineWidth = 2.6 * k; g.strokeRect(-138, -138, 276, 276); g.lineWidth = 1.2 * k; g.strokeRect(-130, -130, 260, 260); g.restore(); } for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; g.lineWidth = 2 * k; g.beginPath(); g.arc(cos(a) * 157, sin(a) * 157, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(cos(a) * 157, sin(a) * 157, 5 * min(1.6, k), 0, 7); g.fill(); }
    g.save(); g.rotate(PI / 4); g.lineWidth = 1.6 * k; g.strokeRect(-72, -72, 144, 144); g.globalAlpha = 0.42; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) g.fillRect(-72 + i * 36, -72 + j * 36, 36, 36); g.restore(); }); g.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; })();

// ---- 著色 ----
// 預乘輸出：顏色照樣發光，同時稍微遮住後面，白天的大太陽底下也看得清楚
// 擋在鏡頭和主角中間的會自動變淡，不會蓋住主角
const NEAR = 'uniform float uPd;float nr(float z){return smoothstep(.6,2.2,z)*mix(.22,1.,smoothstep(uPd*.55,uPd*1.12,z));}';
const HEAD = `${RAW}uniform sampler2D tN;uniform float uT;
vec3 ramp(vec3 c,float h){return mix(mix(c*c*.30,c*.96,smoothstep(.04,.58,h)),mix(c,vec3(1.),.74),smoothstep(.80,1.12,h));}
vec4 lit(vec3 c,float a,float o,float k){a=clamp(a,0.,1.);float m=min(c.r,min(c.g,c.b));return vec4(glowOut(c)*a*k*mix(.66,1.,smoothstep(.35,.9,m)),a*o);}
`;
const mat = (vs, fs, un = {}, o = {}) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { ...un }, vertexShader: vs, fragmentShader: HEAD + fs, ...o }); m.uniforms.tN = { value: noise() }; m.uniforms.uT = U; m.uniforms.uPd = DP; return m; };
// live 的由放招的人每幀更新；半秒沒人動它（換場景、招式中斷）就自己收掉
class Inst {                                     // 一種特效一次畫完
  constructor(n, g, m, ord, ks = ['a', 'b', 'c']) { this.n = n; this.L = []; const q = this.g = new T.InstancedBufferGeometry(); q.setAttribute('position', g.attributes.position); q.setIndex(g.index); this.A = {}; for (const k of ks) { const b = new T.InstancedBufferAttribute(this.A[k] = new Float32Array(n * 4), 4); b.setUsage(T.DynamicDrawUsage); q.setAttribute(k, b); } q.instanceCount = 0; const e = this.m = new T.Mesh(q, m); e.frustumCulled = false; e.renderOrder = ord; scene.add(e); }
  add(o) { if (this.L.length >= this.n) { const i = this.L.findIndex(q => !q.live); this.L.splice(max(0, i), 1); } this.L.push(o); return o; }
  up(dt, f) { let n = 0; const { L, A } = this; for (let i = 0; i < L.length; i++) { const p = L[i]; p.t += dt; if (p.live && !p.own && dt > 0) { const q = p.r + p.x * 7 + p.z * 3; if (q !== p.q_) { p.q_ = q; p.id_ = 0; } else if ((p.id_ += dt) > 0.5) { p.live = 0; p.t = 0; p.l = 0.3; p.r1 = p.r; } } if (p.dead || !p.live && p.t >= p.l) continue; f(p, p.live ? 0 : p.t / p.l, n * 4, A, dt); L[n++] = p; } L.length = n; this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const k in A) { const b = this.g.attributes[k]; b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; } }
}
let walls, discs, bills, lines;
const set = (a, k, x, y, z, w) => { a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = w; };
export function initVfx() {
  { const g = new T.PlaneGeometry(1, 1, 64, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + 0.5, p.getY(i) + 0.5, 0);
    const m = mat(`${NEAR}attribute vec4 a,b,c;varying vec4 vc,vb;varying vec2 u;${GLSL}
void main(){vc=c;vb=b;u=position.xy;float an=u.x*6.2831853;float r=a.w+b.z*u.y*b.x;vec2 w=a.xz+vec2(sin(an),cos(an))*r;float y=a.y>-900.?a.y:flAt(w)-.05;vec4 m=viewMatrix*vec4(w.x,y+u.y*b.x,w.y,1.);vc.a*=nr(-m.z);gl_Position=projectionMatrix*m;}`, `varying vec4 vc,vb;varying vec2 u;void main(){float v=u.y,q=max(3.,floor(vb.w*.9+2.));vec2 p=vec2(u.x*q,v*.45-uT*1.15+vb.y);float n=texture2D(tN,p*vec2(.5,1.)).r*.62+texture2D(tN,p*vec2(1.,1.9)+vec2(.3,-uT*.7)).g*.38;
float f=n*1.32-v*(1.02-.12*n);float a=smoothstep(.06,.42,f);float h=clamp(f*1.25+exp(-v*9.)*.55,0.,1.);a=max(a,exp(-v*11.));a*=smoothstep(1.,.72,v);gl_FragColor=lit(ramp(vc.rgb,h*.95),a*vc.a*.92,.86,.9+h*.35);if(gl_FragColor.a<.003)discard;}`);
    withU(m, 'hT', 'dT', 'uH', 'uD'); walls = new Inst(48, g, m, 6); }
  { const g = new T.PlaneGeometry(2, 2, 14, 14).rotateX(-PI / 2), m = mat(`attribute vec4 a,b,c;varying vec4 vc,vb;varying vec2 p;${GLSL}
void main(){vc=c;vb=b;p=position.xz;float s=sin(b.w),k=cos(b.w);vec2 w=a.xz+vec2(p.x*k+p.y*s,-p.x*s+p.y*k)*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(w.x,(a.y>-900.?a.y:flAt(w))+.08+b.x*.008,w.y,1.);}`, `varying vec4 vc,vb;varying vec2 p;uniform sampler2D tA;void main(){float r=length(p),u=vb.y;if(r>1.)discard;vec4 o=vec4(0.);
if(vb.x<.5){vec3 t=texture2D(tA,vec2(p.x*.25+.25,p.y*.5+.5)).rgb;float rv=smoothstep(u*9.+.05,u*9.-.2,r),n=texture2D(tN,p*.9+vb.z).r;float ht=clamp(1.25-u*1.35-r*.35+(n-.5)*.6,0.,1.);float ln=t.r*rv,gl=t.g*rv*ht;float a=max(ln,gl*.75);o=lit(ramp(vc.rgb,.3+ht*ln*.75),a*ht*vc.a,.55,1.1);float bl=(t.b*.55+ln*.4)*rv*(1.-u*u)*vc.a*(.6+.5*n);o.a=max(o.a,min(.72,bl));}
else if(vb.x<1.5){float n=texture2D(tN,vec2(atan(p.x,p.y)*.9549,r*.7-uT*.5)+vb.z).r;float e=smoothstep(.42+n*.32,.93,r)*smoothstep(1.,.95,r);float l=smoothstep(.86,.93,r)*smoothstep(1.,.95,r);o=lit(ramp(vc.rgb,.35+l*.55),(e*.6+l)*vc.a,.6,1.);}
else if(vb.x<2.5){vec2 t=texture2D(tA,vec2(p.x*.25+.75,p.y*.5+.5)).rg;float n=texture2D(tN,p*.6+vec2(uT*.07,-uT*.05)).r;float a=(t.r+t.g*.5)*(.55+.75*n);o=lit(ramp(vc.rgb,.35+t.r*.5),a*vc.a,.6,1.05);}
else if(vb.x<3.5){float e=1.-r;o=lit(vc.rgb,e*e*vc.a,.25,.42);}
else{float n=texture2D(tN,p*.55+vec2(uT*.10,uT*.06)+vb.z).r,m=texture2D(tN,p*1.1-vec2(uT*.08,uT*.17)+vb.z).g;float ed=smoothstep(1.,.62,r+(n-.5)*.5);float h=smoothstep(.25,.95,n*.55+m*.6);o=lit(ramp(vc.rgb,h*.8),ed*(.35+h*.75)*vc.a,.8,.9);}
gl_FragColor=o;if(o.a<.004&&max(o.r,max(o.g,o.b))<.004)discard;}`, { tA: { value: atlas() } }, { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 });
    withU(m, 'hT', 'dT', 'uH', 'uD'); discs = new Inst(72, g, m, 3); }
  { const g = new T.PlaneGeometry(2, 2), m = mat(`${NEAR}attribute vec4 a,b,c;varying vec4 vc,vb;varying vec2 p_;void main(){vec2 p=p_=position.xy;vc=c;vb=b;vec4 m;if(b.x>4.5){vec3 d=a.xyz-cameraPosition;vec2 s=normalize(vec2(-d.z,d.x)+1e-5);m=viewMatrix*vec4(a.x+s.x*p.x*a.w,a.y+(p.y*.5+.5)*b.w,a.z+s.y*p.x*a.w,1.);}else{bool f=b.x>1.5&&b.x<2.5;float s=f?0.:sin(b.w),k=f?1.:cos(b.w);m=viewMatrix*vec4(a.xyz,1.);m.xy+=mat2(k,s,-s,k)*(f?vec2(p.x,p.y*1.45+.35):p)*a.w;m.z+=min(a.w*.35,-m.z*.3);}vc.a*=nr(-m.z);gl_Position=projectionMatrix*m;}`, `varying vec4 vc,vb;varying vec2 p_;void main(){vec2 p=p_;float r=length(p),u=vb.y,sd=vb.z;vec4 o=vec4(0.);
if(vb.x<.5||vb.x>1.5&&vb.x<2.5){float w=vb.x<.5?1.:.0;if(w<.5){float v=p.y*.5+.5;p.x=p.x*mix(1.05,2.3,v*v)+(texture2D(tN,vec2(sd,v*.35-uT*.9)).r-.5)*.9*v;p.y=p.y*.9+.12;r=length(p);}float n=texture2D(tN,p*mix(.21,.30,w)+sd+vec2(0.,-u*.22)).r,m=texture2D(tN,p*mix(.45,.62,w)-sd*1.7+vec2(u*.1,-u*.3)).g;float d=1.-r*(.92+.25*w)-(n-.5)*mix(.7,1.05,w)-(m-.5)*.45*w;float th=mix(-.02,.82,pow(u,mix(1.3,.85,w)));float a=smoothstep(th,th+mix(.50,.24,w),d)*smoothstep(1.,.86,r);float h=smoothstep(th+.02,th+.95,d+.10*(1.-u))*(1.10-u*.95);vec3 q=ramp(vc.rgb,h);q=w<.5?mix(vc.rgb*mix(.62,1.,h),q,smoothstep(.2,.7,h)):mix(q,vc.rgb*.16+vec3(.03),smoothstep(.35,.95,u)*(1.-h));o=lit(q,a*vc.a*.95,mix(.5,.95,w),.92+h*h*.4);}
else if(vb.x<1.5){vec2 q=abs(p);float e=1.-smoothstep(.55,1.,r);float c=exp(-r*7.5)*1.5+exp(-r*3.2)*.34;float x=.010/(q.y+.010)*exp(-q.x*3.1)+.010/(q.x+.010)*exp(-q.y*3.1);vec2 z=abs(mat2(.7071,.7071,-.7071,.7071)*p);x+=.45*(.008/(z.y+.008)*exp(-z.x*5.)+.008/(z.x+.008)*exp(-z.y*5.));float a=(c+x*.9)*e*(1.-u*u);o=lit(ramp(vc.rgb,min(1.,.35+c*.55+x*.5)),a*vc.a,.35,1.05);}
else if(vb.x<3.5){float n=texture2D(tN,vec2(atan(p.x,p.y)*.9549,r*.4)+sd).r;float e=smoothstep(.62+n*.24,.94,r)*smoothstep(1.,.95,r);o=lit(ramp(vc.rgb,.3+e*.5),e*vc.a*(1.-u),.5,.95);}
else if(vb.x<4.5){float an=atan(p.x,p.y);float n=texture2D(tN,vec2(an*.4775+sd,uT*.045)).r*.6+texture2D(tN,vec2(an*.9549-sd,-uT*.03)).g*.5;float a=pow(smoothstep(.42,.95,n),1.6)*pow(max(0.,1.-r),1.35)*1.3+exp(-r*9.);o=lit(ramp(vc.rgb,.35+a*.45),a*vc.a,.4,.95);}
else{float x=abs(p.x),v=p.y*.5+.5;float n=texture2D(tN,vec2(p.x*.35+sd,v*.55-uT*1.25)).r,m=texture2D(tN,vec2(p.x*1.1-sd,v*.9-uT*2.1)).g;float w=(1.-.35*v)*(.62+.5*n);float bd=smoothstep(w,w*.35,x),cr=exp(-x*x*26.);float tp=smoothstep(1.,.35,v+(n-.5)*.5);float ft=exp(-v*9.)*smoothstep(1.,.2,x);float a=(bd*(.38+.55*m)+cr)*tp+ft*.8;o=lit(ramp(vc.rgb,.25+cr*.62+ft*.2+m*.22*bd),a*vc.a*.95,.85,1.);}
gl_FragColor=o;if(o.a<.004&&max(o.r,max(o.g,o.b))<.004)discard;}`); bills = new Inst(760, g, m, 7); }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = mat(`attribute vec4 a,b,c;varying vec4 vc;varying vec3 u;void main(){vec4 A=viewMatrix*vec4(a.xyz,1.),B=viewMatrix*vec4(b.xyz,1.);vec4 p=mix(A,B,position.x);vec2 d=normalize(B.xy/max(.3,-B.z)-A.xy/max(.3,-A.z)+1e-5);float w=abs(a.w);p.xy+=vec2(-d.y,d.x)*position.y*w;vc=c;u=vec3(position.xy*vec2(a.w<0.?length(b.xyz-a.xyz):1.,1.),a.w<0.?1.+b.w:b.w);gl_Position=projectionMatrix*p;}`, `varying vec4 vc;varying vec3 u;void main(){float y=abs(u.y);if(u.z<1.){float t=u.x,e=max(0.,1.-y/mix(.12,1.,smoothstep(0.,.85,t)))*smoothstep(0.,.55,t)*smoothstep(1.,.88,t);gl_FragColor=lit(ramp(vc.rgb,.38+e*.6),e*1.7*vc.a,.6,1.2);}else{float n=texture2D(tN,vec2(u.x*.09-uT*1.6,u.y*.22+u.z)).r,m=texture2D(tN,vec2(u.x*.2-uT*2.6,u.y*.4-u.z)).g;float w=.45+.6*n;float a=smoothstep(w,w*.2,y);float c=exp(-y*y*30.);gl_FragColor=lit(ramp(vc.rgb,c+m*.35*a),(a*(.35+.5*m)+c)*vc.a,.65,1.15);}if(gl_FragColor.a<.002)discard;}`); lines = new Inst(720, g, m, 7); }
}
const near = (x, y, z, h = 1.8) => { const f = floorY(x, z); return f > -900 && abs(y - f) < h; }, gy = (x, y, z) => W.dun ? min(y, max(y - 1.5, floorY(x, z))) + 0.02 : -999;

// ---- 單一元件 ----
// 往外推的光焰牆：r0→r1，h 是高度；live 的由呼叫的人每幀改 r、al
export const wall = o => walls.add({ t: 0, l: 0.5, h: 1.5, fl: 0.18, al: 1, sd: R(1), ...o, y: gy(o.x, o.y, o.z) });
export const disc = (k, o) => discs.add({ t: 0, k, l: 1, al: 1, rot: R(6.28), sd: R(1), r1: o.r, ...o, y: gy(o.x, o.y, o.z) });
export const bill = (k, o) => bills.add({ t: 0, k, vx: 0, vy: 0, vz: 0, s: 0.5, gs: 0, l: 0.5, al: 1, rot: k === 1 || k === 2 || k >= 4 ? 0 : R(6.28), sd: R(1), dr: 0, g: 0, h: 1, c: [1, 1, 1], ...o });
// 火花：沿著飛行方向拉長
export const streak = o => lines.add({ t: 0, vx: 0, vy: 0, vz: 0, w: 0.045, l: 0.5, g: 12, dr: 1.2, len: 0.055, al: 1, ...o });
export const beam = (a, b, w, c, l = 0.12, al = 1) => lines.add({ t: 0, l, w, c, al, sg: [a.x, a.y, a.z, b.x, b.y, b.z], sd: R(0.9) });
export const streaks = (x, y, z, n, c, v = 9, o = {}) => { n = Math.ceil(n * Q); for (let i = 0; i < n; i++) { const a = R(6.28), b = R(o.b0 ?? -0.1, 1.35), s = v * R(0.35, 1.15); streak({ x, y, z, vx: cos(a) * cos(b) * s + (o.dx || 0), vy: sin(b) * s * (o.u || 1), vz: sin(a) * cos(b) * s + (o.dz || 0), w: R(0.03, 0.07) * (o.s || 1), l: R(0.3, 0.75) * (o.l || 1), c, g: o.g ?? 14 }); } };
export const star = (x, y, z, s, c, l = 0.25, al = 1) => bill(1, { x, y, z, s, gs: s * 1.2, l, c, al });
export const halo = (x, y, z, s0, s1, c, l = 0.4, al = 0.9) => bill(3, { x, y, z, s: s0, gs: (s1 - s0) / l, l, c, al });
export const pillar = (x, y, z, r, h, c, l = 0.6, al = 1) => bill(5, { x, y: y - 0.1, z, s: r, h, l, c, al, fo: 1 });
export const cast = (x, z, y, r, c, l, o = {}) => disc(2, { x, y, z, r, r1: r, l, c, vr: 0.5, io: 1, al: 0.85, ...o });
// 能量往一點聚集
export function gather(p, c, r = 2, n = 1) { for (let i = 0; i < n; i++) { const a = R(6.28), b = R(-0.6, 1), l = R(0.25, 0.45), q = r * R(0.7, 1.2), X = cos(a) * cos(b) * q, Y = sin(b) * q, Z = sin(a) * cos(b) * q; streak({ x: p.x + X, y: p.y + Y, z: p.z + Z, vx: -X / l, vy: -Y / l, vz: -Z / l, l, g: 0, dr: 0, c, w: 0.05, len: 0.09, fi: 1 }); } }
export function burst(x, y, z, r, c, n = 6, l = 0.7) { n = Math.max(2, Math.round(n * (0.4 + 0.6 * Q))); bill(0, { x, y: y + r * 0.3, z, s: r * 0.55, gs: r * 1.0, l: l * 0.8, c, dr: 3 }); for (let i = 0; i < n; i++) { const a = R(6.28), q = R(0.2, 0.6) * r; bill(0, { x: x + cos(a) * q * 0.5, y: y + R(0.15, 0.5) * r, z: z + sin(a) * q * 0.5, vx: cos(a) * r * 1.9, vz: sin(a) * r * 1.9, vy: R(0.3, 1.7) * r, dr: 3.2, s: r * R(0.24, 0.42), gs: r * R(0.4, 0.8), l: l * R(0.75, 1.3), c }); } }

// ---- 蓋掉 fx.js 的同名函式 ----
// 現在這隻 Boss 的主色
export const hue = (b = G.boss) => { if (!b) return [1, 0.78, 0.35]; const e = b.lead || b; if (e.o?.gl || e.o?.fx) return e.o.gl || e.o.fx; switch (e.cls) { case 'wd': return e.ph > 1 ? [1, 0.45, 0.12] : [1, 0.68, 0.30]; case 'gb': return e.ph > 1 ? [0.30, 1, 0.80] : [0.45, 0.95, 0.85]; case 'sv': return e.ph > 2 ? [1, 0.52, 0.18] : [1, 0.72, 0.26]; case 'gd': return e.tint?.() || [0.66, 0.36, 1]; case 'me': return e.rage ? [1, 0.36, 0.16] : [0.30, 0.66, 1]; } return e.dragon && !e.cls ? [0.62, 1, 0.22] : [1, 0.78, 0.35]; };
export function boom(x, y, z, r, fire = true) {
  const c = fire ? FIRE : hue(), g = near(x, y, z); star(x, y + r * 0.25, z, r * 1.5, c, 0.24); burst(x, y, z, r, c, 4 + min(7, r * 1.1), 0.5 + min(0.5, r * 0.07)); streaks(x, y + 0.3, z, 10 + r * 3.5, c, 5 + r * 2, { s: 0.8 + r * 0.12 }); F.puff(x, y, z, 6 + min(8, r | 0), { s: r * 0.5, v: r * 1.1, c: fire ? [0.22, 0.17, 0.14] : [0.5, 0.46, 0.40], a: 0.5, l: 1.5, u: 2.2 });
  if (!g) { halo(x, y, z, r * 0.3, r * 1.5, c, 0.32); return; } wall({ x, y, z, r: r * 0.35, r1: r * 1.45, h: 0.5 + r * 0.55, l: 0.42 + r * 0.03, c }); disc(3, { x, y, z, r: r * 2.4, l: 0.5, c, al: 0.9 }); disc(1, { x, y, z, r: r * 0.4, r1: r * 1.75, l: 0.45, c }); if (r > 1.7) disc(0, { x, y, z, r: r * 1.45, l: 1.6 + min(1.6, r * 0.2), c }); if (r >= 6) pillar(x, y, z, r * 0.38, r * 2.1, c, 0.6);
}
export function arc(o) {
  const { x, y, z, s0, s1, l, c } = o; if (o.full) { const g = near(x, y, z, 2.2), D = abs(s1 - s0); if (g) { disc(1, { x, y, z, r: s0, r1: s1 * 1.04, l, c }); wall({ x, y, z, r: s0 * 0.95, r1: s1, h: max(0.45, min(3.4, D * 0.2)), l, c }); } else if (s1 > s0) halo(x, y, z, s0, s1, c, min(l, 0.7), 0.6); return; }
  F.arc(o); if (o.nb) return; const a = (o.rot || 0) + PI / 2; F.arc({ ...o, s0: s0 * 1.08, s1: s1 * 1.16, l: l * 1.3, c: c.map(v => v * 0.55) }); for (let i = 0; i < 9 * Q; i++) { const b = a + R(-1, 1); streak({ x: x + sin(b) * s0, y: y + R(-0.2, 0.3), z: z + cos(b) * s0, vx: sin(b) * R(5, 14) + (o.vx || 0), vz: cos(b) * R(5, 14) + (o.vz || 0), vy: R(0, 3), l: R(0.2, 0.45), c, w: 0.06 }); }
}
export function flash(x, y, z, s, c, l = 0.08, k = 0) { F.flash(x, y, z, s * (l > 0.07 ? 0.5 : 0.7), c, l, k); if (l <= 0.07) { if (R(1) < 0.3) star(x, y, z, s * 1.5, c, 0.12, 0.6); if (R(1) < 0.75 * Q) gather({ x, y, z }, c, 0.8 + s * 1.1); return; } star(x, y, z, s * 1.7, c, max(0.2, l * 1.5)); if (s > 1.4) halo(x, y, z, s * 0.4, s * 1.8, c, 0.3, 0.7); }
export function spark(x, y, z, n, c, v = 6, o = {}) { F.spark(x, y, z, n, c, v, o); if (n > 3 || R(1) < 0.4) streaks(x, y, z, n * 0.7, c, v * 1.25, { s: o.s || 1, l: o.l || 1, g: o.g ?? 9, b0: -0.5 }); }
export function shatter(x, y, z, h, n, c, pw = 1, d = null) { F.shatter(x, y, z, h, n, c, pw, d); streaks(x, y + h * 0.3, z, min(40, n * 0.4), hue(), 5 * pw, { g: 10, l: 1.3 }); }
export function trail(a, b, w, c, l = 0.12, wb) { F.trail(a, b, w, c, l, wb); if (w > 0.1) beam(a, b, w * 2.4, c, l * 1.25, 0.6 * (c[3] ?? 1)); }
export function bolt(a, b, w, c, j = 0.5, n = 9, l = 0.06) { for (let k = 0; k < 2; k++) { let p = a.clone(); for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(new V(R(-j, j), R(-j, j), R(-j, j))); trail(p, q, w * (k ? 0.5 : 1.2), c, l * (k ? 1.6 : 1.1)); p = q; } } star(b.x, b.y, b.z, 0.5 + w * 3, c, 0.12, 0.8); }
// 原本圓圓的光點，大顆的換成會燒散的火苗
// 偏白的顏色染上一點 Boss 的主色，火焰才看得出層次
export const tn = c => { const m = min(c[0], c[1], c[2]); if (m < 0.45) return c; const h = hue(), k = min(0.75, (m - 0.45) * 1.6); return c.map((v, i) => v + (h[i] - v) * k); };
export const glow = { add(o) { if (!((o.s || 0) >= 0.22) || o.k === 2 || o.l < 0.09) return F.glow.add(o); const h = max(0.1, o.l || 0.5); const v = hypot(o.vx || 0, o.vz || 0); return bill(v > 5 || (o.gs || 0) > 1.5 ? 0 : 2, { x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, s: o.s * 1.35, gs: o.gs || 0, l: h * 1.25, c: tn(o.c || [1, 1, 1]), c2: o.c2, al: min(1, (o.a ?? 1) * 1.25), dr: o.dr || 0, g: o.g || 0 }); } };

// 蓄力：能量往一點收，中間越來越亮
export function focus(p, c, r, dt, k = 1) { if (R(1) < dt * 46 * Q) gather(p, c, r * 1.25); if (R(1) < dt * 14) star(p.x, p.y, p.z, R(0.9, 1.4) * k, c, 0.16, 0.8); }
// 從地底衝上來的光柱：先畫一個小法陣，再炸開
export const omen = (x, y, z, r, c, l) => { cast(x, z, y, r, c, l + 0.25, { vr: 2.2, al: 0.7 }); disc(3, { x, y, z, r: r * 1.5, l: l + 0.2, c, al: 0.5, io: 1 }); };
export function geyser(x, y, z, r, c, h = 9) { pillar(x, y, z, r, h, c, 0.7); pillar(x, y, z, r * 0.45, h * 1.25, c, 0.5); burst(x, y, z, r * 0.95, c, 5, 0.6); wall({ x, y, z, r: r * 0.5, r1: r * 1.9, h: 1.5, l: 0.42, c }); disc(0, { x, y, z, r: r * 1.7, l: 1.7, c }); streaks(x, y + 0.3, z, 18, c, 11, { u: 1.8, l: 1.2 }); star(x, y + 1, z, r * 1.6, c, 0.25); }

// 兵器砸地、插進地面
export function impact(x, y, z, r, c = hue()) { disc(0, { x, y, z, r: r * 1.5, l: 1.6, c }); wall({ x, y, z, r: r * 0.3, r1: r * 1.5, h: 0.5 + r * 0.45, l: 0.4, c }); disc(1, { x, y, z, r: r * 0.4, r1: r * 1.8, l: 0.45, c }); star(x, y + 0.4, z, r * 1.2, c, 0.22); burst(x, y, z, r * 0.6, c, 4, 0.5); streaks(x, y + 0.3, z, 20, c, 7 + r * 2); }
// 跟著飛行物的火尾，飛行物消失時炸開
export function comet(g, c, s = 0.6) { let q = null; const p = new V(); G.shots.push({ up(dt) { if (!g.parent) { if (q) { burst(q.x, q.y - 0.3, q.z, s * 2, c, 4, 0.5); star(q.x, q.y, q.z, s * 3, c, 0.25); streaks(q.x, q.y, q.z, 14, c, 8); } return false; } g.getWorldPosition(p); q ??= p.clone(); const d = p.distanceTo(q); for (let i = 0; i < 2; i++) { const k = R(1); bill(2, { x: q.x + (p.x - q.x) * k + R(-0.1, 0.1), y: q.y + (p.y - q.y) * k, z: q.z + (p.z - q.z) * k + R(-0.1, 0.1), vy: R(0.2, 1), s: s * R(0.7, 1.2), l: R(0.25, 0.5), c }); } if (d > 1e-3) beam(q, p, s * 0.55, c, 0.3); star(p.x, p.y, p.z, s * 1.7, c, 0.06, 0.7); q.copy(p); void dt; return true; } }); }

// ---- 每一幀 ----
const ez = u => 1 - (1 - u) * (1 - u);
export function stepVfx(dt) {
  if (!walls) return; U.value += dt; { const c = G.cam?.position, p = G.p; if (c && p) DP.value = max(3, hypot(c.x - p.x, c.y - p.y - 1, c.z - p.z)); }
  walls.up(dt, (p, u, k, A) => { const r = p.live ? p.r : p.r + ((p.r1 ?? p.r) - p.r) * (p.lin ? u : ez(u)), e = p.live ? 1 : min(1, u * 9) * (1 - u ** 1.7); set(A.a, k, p.x, p.y, p.z, r); set(A.b, k, p.h * (p.live ? 1 : 0.55 + 0.45 * sin(min(1, u * 1.6) * PI * 0.5)), p.sd, p.fl, r); set(A.c, k, p.c[0], p.c[1], p.c[2], p.al * e); });
  discs.up(dt, (p, u, k, A, d) => { p.rot += (p.vr || 0) * d; const r = p.live ? p.r : p.r + (p.r1 - p.r) * ez(u), e = p.live ? 1 : p.k === 0 ? min(1, (1 - u) * 4) : p.io ? min(1, u * 7, (1 - u) * 4) : p.k === 4 ? min(1, u * 8, (1 - u) * 5) : 1 - u * u; set(A.a, k, p.x, p.y, p.z, r); set(A.b, k, p.k, u, p.sd, p.rot); set(A.c, k, p.c[0], p.c[1], p.c[2], p.al * e); });
  bills.up(dt, (p, u, k, A, d) => { const f = Math.exp(-p.dr * d); p.vx *= f; p.vy = p.vy * f - p.g * d; p.vz *= f; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; if (p.vr) p.rot += p.vr * d; const c = p.c2 ? p.c.map((v, i) => v + (p.c2[i] - v) * u) : p.c, w = p.k >= 5 ? p.s * (0.5 + 0.5 * min(1, u * 8)) * (1 - 0.7 * u * u) : max(0.01, p.s + p.gs * p.t * (p.k === 0 ? 1 - 0.45 * u : 1)); set(A.a, k, p.x, p.y, p.z, w); set(A.b, k, p.k, u, p.sd, p.k >= 5 ? p.h * min(1, 0.25 + u * 7) : p.rot); set(A.c, k, c[0], c[1], c[2], p.al * (p.live ? 1 : p.k === 4 ? min(1, u * 5, (1 - u) * 4) : p.k >= 5 ? min(1, (1 - u) * 2.4) : 1)); });
  lines.up(dt, (p, u, k, A, d) => { let e = 1 - u * u; if (p.sg) { const s = p.sg; set(A.a, k, s[0], s[1], s[2], -p.w * (1 - 0.6 * u)); set(A.b, k, s[3], s[4], s[5], p.sd); e = 1 - u; } else { const f = Math.exp(-p.dr * d); p.vx *= f; p.vy = p.vy * f - p.g * d; p.vz *= f; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; set(A.a, k, p.x - p.vx * p.len, p.y - p.vy * p.len, p.z - p.vz * p.len, p.w); set(A.b, k, p.x, p.y, p.z, 0); if (p.fi) e *= min(1, u * 3); } set(A.c, k, p.c[0], p.c[1], p.c[2], p.al * e); });
}
export const counts = () => [walls, discs, bills, lines].map(p => p.L.length);

// ---- 登場、換階段、倒下：所有 Boss 共用 ----
const T_ = new Map();
const level = e => e.cls === 'me' || !e.cls && e.dragon ? e.rage ? 2 : 1 : e.mad ? 2 : e.ph || 1;
export function erupt(x, y, z, k, c) { // k：體型
  const r = 2.2 + k; pillar(x, y, z, k * 1.0, k * 6, c, 1.15); pillar(x, y, z, k * 0.45, k * 7.5, [1, 1, 1].map((v, i) => (v + c[i]) / 2), 0.8, 0.8); cast(x, z, y, r * 2.4, c, 2.4); disc(0, { x, y, z, r: r * 2.2, l: 3, c }); for (let i = 0; i < 3; i++) wall({ x, y, z, r: r * 0.4, r1: r * (2.2 + i * 1.3), h: 1.2 + k * 0.7 - i * 0.3, l: 0.6 + i * 0.28, c }); star(x, y + k * 1.4, z, k * 4, c, 0.5); halo(x, y + k * 1.4, z, k * 0.5, k * 5, c, 0.6); burst(x, y, z, k * 1.7, c, 9, 0.95); streaks(x, y + 0.6, z, 60, c, 9 + k * 3, { s: 1.3, l: 1.6, u: 1.5 });
}
// 高速移動：身後拖著火焰和速度線，地上留下一道燒過的痕跡
function rush(e, s, k, h, c, dt, vx, vz, v) {
  const X = vx / v, Z = vz / v; s.gap += v * dt; for (let i = 0; i < min(4, v * dt * 2.2) * Q; i++) { const a = R(-1, 1) * k, y = e.y + R(0.1, h * 0.75), l = R(0.25, 0.5); bill(2, { x: e.x - X * k * 0.6 - Z * a, y, z: e.z - Z * k * 0.6 + X * a, vx: vx * 0.22, vz: vz * 0.22, vy: R(0.5, 2.5), dr: 2, s: R(0.4, 0.8) * (0.5 + k * 0.4), gs: 0.5, l, c, al: 0.85 }); streak({ x: e.x - Z * a * 1.3, y, z: e.z + X * a * 1.3, vx: vx * 0.5, vz: vz * 0.5, g: 0, dr: 1, len: 0.12, l: R(0.18, 0.35), c, w: 0.05 }); }
  if (s.gap > 2.2 + k * 0.5 && near(e.x, e.y, e.z, 1.2)) { s.gap = 0; disc(0, { x: e.x, y: e.y, z: e.z, r: 1.3 + k * 0.9, l: 1.5, c }); wall({ x: e.x, y: e.y, z: e.z, r: k * 0.6, r1: k * 1.9 + 0.6, h: 0.7 + k * 0.4, l: 0.32, c }); }
}
const drop = s => { if (s.ray) { s.ray.dead = 1; s.ray = null; } };
export function stepBoss(dt) {
  const b = G.boss, L = !b ? [] : Array.isArray(b.L) && b.L[0]?.hurt ? b.L : [b]; for (const [e, s] of T_) if (!L.includes(e) || b.on === false) { if (s.was === 'dying' && s.pos && e.dead) finale(...s.pos); drop(s); T_.delete(e); } if (!(dt > 0)) return;
  for (const e of L) {
    if (b.on === false || !(e.hp > 0) && !T_.has(e)) continue; const k = max(1, e.r || 1), h = e.h || k * 3, y = e.y + (e.air || 0) * (e.cls === 'sv' || e.cls === 'gd' ? 0 : 1); let s = T_.get(e);
    if (!s) { T_.set(e, s = { lv: level(e), was: '', a: 0, x: e.x, z: e.z, gap: 0, v: 0 }); const c = hue(e); cast(e.x, e.z, e.y, 3 + k * 2.6, c, 2.6); wall({ x: e.x, y: e.y, z: e.z, r: k, r1: 5 + k * 3, h: 1.4 + k * 0.5, l: 0.8, c }); streaks(e.x, e.y + 0.5, e.z, 30, c, 8 + k * 2, { l: 1.4, u: 1.4 }); }
    if (s.end) continue; const c = hue(e), q = level(e); if (!e.dead) s.pos = [e.x, y, e.z, k, h, c];
    if (e.st === 'dying' && !e.dead) { s.was = 'dying'; const a = e.aim; s.ray ??= bill(4, { live: 1, own: 1, x: a.x, y: a.y, z: a.z, s: k, c, al: 0.2 }); s.ray.x = a.x; s.ray.y = a.y; s.ray.z = a.z; s.ray.s = min(k * 7, s.ray.s + dt * k * 2.6); s.ray.al = min(1, s.ray.al + dt * 0.7); for (let i = 0; i < 2; i++) if (R(1) < 22 * dt * Q) { const t = R(6.28); streak({ x: a.x + cos(t) * k * 0.5, y: y + R(0.2, h * 0.8), z: a.z + sin(t) * k * 0.5, vx: cos(t) * R(3, 9), vy: R(2, 9), vz: sin(t) * R(3, 9), c, l: R(0.5, 1), g: 3, w: 0.07 }); } if (R(1) < dt * 16) bill(2, { x: a.x + R(-k, k), y: y + R(0, h * 0.7), z: a.z + R(-k, k), vy: R(1, 4), s: R(0.4, 0.9) * k * 0.6, l: R(0.6, 1), c }); continue; }
    if (s.was === 'dying' && e.dead) { finale(...s.pos); drop(s); s.end = 1; continue; } if (e.dead) continue; s.was = e.st;
    if (q > s.lv) erupt(e.x, y, e.z, k, c); s.lv = q; const dx = e.x - s.x, dz = e.z - s.z; s.x = e.x; s.z = e.z; if (e.gn || e.g && !e.g.visible) continue;
    const v = hypot(dx, dz) / dt; s.v = v > 90 ? 0 : v; if (s.v > (e.cls === 'dr' || !e.cls && e.dragon ? 15 : 11)) rush({ x: e.x, y, z: e.z }, s, k, h, c, dt, dx / dt, dz / dt, v);
    // 身上一直冒著的氣焰：半血後更濃
    s.a += dt * Q * (q > 1 ? 20 : 8); while (s.a > 1) { s.a--; const t = R(6.28), w = k * R(0.7, 1.15); bill(2, { x: e.x + cos(t) * w, y: y + R(0, h * (q > 1 ? 0.6 : 0.3)), z: e.z + sin(t) * w, vx: cos(t) * 0.4, vz: sin(t) * 0.4, vy: R(0.9, 2.4) + (q > 1 ? 1.2 : 0), s: R(0.22, 0.5) * (0.6 + k * 0.32), gs: -0.1, l: R(0.6, 1.1), c, al: q > 1 ? 0.8 : 0.5 }); if (R(1) < 0.4) streak({ x: e.x + cos(t) * w, y: y + R(0.1, h * 0.7), z: e.z + sin(t) * w, vy: R(2, 5), vx: R(-0.6, 0.6), vz: R(-0.6, 0.6), g: -1, l: R(0.6, 1.2), c, w: 0.035, al: 0.9 }); }
  }
}
// 倒下的瞬間：光從身體裡炸開
export function finale(x, y, z, k, h, c) { erupt(x, y, z, k * 1.25, c); bill(4, { x, y: y + h * 0.45, z, s: k * 4, gs: k * 5, l: 1.5, c }); for (let i = 0; i < 26 * Q; i++) { const a = R(6.28), q = R(0.3, 1.6) * k; bill(2, { x: x + cos(a) * q, y: y + R(0, h), z: z + sin(a) * q, vx: cos(a) * R(0.5, 3), vz: sin(a) * R(0.5, 3), vy: R(1, 5), dr: 0.8, s: R(0.3, 0.8) * (0.6 + k * 0.3), l: R(1, 2.2), c }); } F.flash(x, y + h * 0.4, z, k * 2, c, 0.3); }
