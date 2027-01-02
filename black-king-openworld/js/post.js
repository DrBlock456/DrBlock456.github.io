// 後製：先把整個畫面畫到高動態範圍的底片上，再加接觸陰影、光暈、日光束、色調與銳利化
import * as T from './three.js?v=cea3a534';
import { L, FILMIC, LIGHT_GLSL, withL } from './shade.js?v=cea3a534'; import * as X from './ultra.js?v=cea3a534';
const V2 = T.Vector2, V3 = T.Vector3;
export const post = { lv: 3, ok: true, rays: 0, air: 0, gi: 1, halo: 0.016, night: 0, cave: 0, look: { sat: 1, warm: new V3(1, 1, 1), cool: new V3(1, 1, 1), con: 0 } };
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const quad = new T.Mesh(tri); quad.frustumCulled = false;
const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (fs, un, def = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 u;\n' + fs, uniforms: un, defines: def, depthTest: false, depthWrite: false, toneMapped: false });
const t1 = () => ({ value: null }), v2 = () => ({ value: new V2() });
const DEP = `uniform sampler2D tD;uniform vec4 pr;float lz(vec2 q){float d=textureLod(tD,q,0.).r;return pr.z*pr.w/(pr.w-d*(pr.w-pr.z));}`;
// 接觸陰影：半解析度，沿法線半球取樣。每 8×8 格用 64 種不同的方向與距離，後面分兩段剛好糊成一片。取深度一定要對準像素中心，踩在交界上會算錯方向，畫面出現一條條直線
const aoM = mat(`${DEP}uniform vec2 px;uniform float rad;
vec3 vp(vec2 q,float z){return vec3((q*2.-1.)*pr.xy*z,-z);}
void main(){vec2 u=(floor(gl_FragCoord.xy)*2.+.5)*px;float z=lz(u);if(z>95.){gl_FragColor=vec4(1.);return;}vec3 P=vp(u,z);
 float zl=lz(u-vec2(px.x,0.)),zr=lz(u+vec2(px.x,0.)),zb=lz(u-vec2(0.,px.y)),zt=lz(u+vec2(0.,px.y));
 vec3 dx=abs(zl-z)<abs(zr-z)?P-vp(u-vec2(px.x,0.),zl):vp(u+vec2(px.x,0.),zr)-P,dy=abs(zb-z)<abs(zt-z)?P-vp(u-vec2(0.,px.y),zb):vp(u+vec2(0.,px.y),zt)-P;vec3 N=normalize(cross(dx,dy));
 float R=rad*(1.+z*.035);vec2 rs=min(vec2(R/(2.*z))/pr.xy,vec2(.16));ivec2 g4=ivec2(gl_FragCoord.xy)&7;int gx=g4.x^g4.y,gk=((gx&1)<<5)|((g4.y&1)<<4)|((gx&2)<<2)|((g4.y&2)<<1)|((gx&4)>>1)|(g4.y>>2);float a0=6.2832*float(gk)/64.,jr=(float((gk*37+11)&63)+.5)/64.,s=0.,r2=R*R;
 for(int i=0;i<NS;i++){float a=(float(i)+jr)/float(NS);float g=a0+float(i)*2.399963;vec2 q=u+vec2(cos(g),sin(g))*rs*sqrt(a)*(.25+.75*a);q=(floor(q/px)+.5)*px;vec3 v=vp(q,lz(q))-P;float vv=dot(v,v),vn=dot(v,N)-.012*z*.6-.01;float f=max(1.-vv/r2,0.);s+=f*f*max(vn,0.)/sqrt(vv+.0004);}
 float ao=max(0.,1.-s*KK/float(NS));gl_FragColor=vec4(mix(ao,1.,smoothstep(45.,90.,z)),floor(z)/255.,fract(z),1.);}`, { tD: t1(), pr: { value: new T.Vector4() }, px: v2(), rad: { value: 1.15 } }, { NS: 10, KK: '3.4' });
// 糊掉雜點：順著平面的斜度比深度，斜斜看過去的牆面、地面也糊得到，但不跨過深度落差
const blur = def => mat(`uniform sampler2D tA;ivec2 mx;vec4 F(ivec2 q){return texelFetch(tA,clamp(q,ivec2(0),mx),0);}float dz(vec4 c){return floor(c.g*255.+.5)+c.b;}float mn(float a,float b){return abs(a)<abs(b)?a:b;}
void main(){mx=textureSize(tA,0)-1;ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=F(p);float z=dz(c);if(z>200.){gl_FragColor=vec4(1.);return;}
 float gx=mn(dz(F(p+ivec2(1,0)))-z,z-dz(F(p-ivec2(1,0)))),gy=mn(dz(F(p+ivec2(0,1)))-z,z-dz(F(p-ivec2(0,1)))),s=0.,w=0.,k0=8./(1.+z*.15);
 for(int j=-RR;j<=RR;j++)for(int i=-RR;i<=RR;i++){vec4 q=F(p+ivec2(i,j)*ST);float k=(i==-RR||i==RR?.5:1.)*(j==-RR||j==RR?.5:1.)*(exp(-max(0.,abs(dz(q)-z-float(ST)*(gx*float(i)+gy*float(j)))-.02)*k0)+1e-3);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,c.b,1.);}`, { tA: t1() }, def), blM = blur({ RR: 2, ST: 1 }), bmM = blur({ RR: 1, ST: 4 });
// 光暈第一層：只留亮的地方；透明度記下是不是天空，給日光束用
const brM = mat(`${DEP}uniform sampler2D tC;uniform vec2 px;uniform float th;vec3 t(vec2 o){vec3 c=min(texture2D(tC,u+o*px).rgb,vec3(24.));return c/(1.+max(c.r,max(c.g,c.b))*.25);}
void main(){vec3 c=(t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.)))*.25;c=c/(1.-min(max(c.r,max(c.g,c.b))*.25,.9));float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,1e-4);float s=step(.99999,textureLod(tD,u,0.).r)+step(.99999,textureLod(tD,u+px*1.5,0.).r);gl_FragColor=vec4(c,s*.5);}`, { tC: t1(), tD: t1(), pr: { value: new T.Vector4() }, px: v2(), th: { value: 1 } });
const dnM = mat(`uniform sampler2D tC;uniform vec2 px;vec3 t(float x,float y){return texture2D(tC,u+vec2(x,y)*px).rgb;}void main(){gl_FragColor=vec4(t(0.,0.)*.2+(t(-1.,-1.)+t(1.,-1.)+t(-1.,1.)+t(1.,1.))*.125+(t(-2.,0.)+t(2.,0.)+t(0.,-2.)+t(0.,2.))*.075,1.);}`, { tC: t1(), px: v2() });
const upM = mat(`uniform sampler2D tC;uniform vec2 px;uniform float k;vec3 t(float x,float y){return texture2D(tC,u+vec2(x,y)*px).rgb;}void main(){gl_FragColor=vec4((t(0.,0.)*4.+(t(-1.,0.)+t(1.,0.)+t(0.,-1.)+t(0.,1.))*2.+t(-1.,-1.)+t(1.,-1.)+t(-1.,1.)+t(1.,1.))/16.*k,1.);}`, { tC: t1(), px: v2(), k: { value: 1 } }); upM.blending = T.AdditiveBlending; upM.transparent = true;
// 日光束：從太陽的位置往外拖
const ryM = mat(`uniform sampler2D tC;uniform vec2 sp;uniform float st,ar,first;void main(){vec2 d=(sp-u)*st/8.;float s=0.;vec2 q=u+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<8;i++){vec4 c=texture2D(tC,q);float v=first>.5?c.a:c.r;if(first>.5){vec2 e=(q-sp)*vec2(ar,1.);v*=exp(-dot(e,e)*3.2);}s+=v;q+=d;}gl_FragColor=vec4(vec3(s/8.),1.);}`, { tC: t1(), sp: v2(), st: { value: 1 }, ar: { value: 1 }, first: { value: 1 } });
// 空氣裡的光束：從鏡頭往前一段一段問「這裡曬不曬得到太陽」，樹影、屋影、山影、雲影之間就會透出一道道光
const NV = 14, VLF = `${DEP}uniform vec3 cp,cr,cu,cf;${LIGHT_GLSL}
void main(){float z=lz(u);vec3 d=cf+cr*(u.x*2.-1.)+cu*(u.y*2.-1.);float dl=length(d),l=min(z*dl,260.);vec3 v=d/dl;
 float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),s=0.,w=0.;
 for(int i=0;i<NV;i++){float a=(float(i)+j)/float(NV),t=l*a*a;vec3 p=cp+v*t;float dt=2.*a*exp(-max(p.y-6.,0.)*.022);
  vec3 q=(uSMx*vec4(p,1.)).xyz;vec2 e=abs(q.xy-.5)*2.;float k=(1.-smoothstep(.84,.97,max(e.x,e.y)))*uSMp.z*step(q.z,1.),h=k>0.?texture(uSM,vec3(q.xy,q.z-.0002)):1.;
  vec4 f=landAt(p.xz);float r=min(smoothstep(-1.5,1.5,p.y-f.r),smoothstep(-1.5,1.5,p.y-f.g));s+=cloudSh(p)*mix(r,h*smoothstep(-1.5,1.5,p.y-f.r),k)*dt;w+=dt;}
 float vis=s/max(w,1e-3),A=(1.-exp(-l*w/float(NV)*.0085))*smoothstep(3.,40.,l),m=max(dot(v,uSunW),0.);
#ifdef ULT
 // 整片都曬得到的地方少加一點霧，明暗交錯的地方光束才跳得出來
 float mx_=4.*vis*(1.-vis),B=(1.-exp(-min(l,90.)*w/float(NV)*.017))*smoothstep(5.,32.,l);gl_FragColor=vec4(vis*(A*(.030+.16*pow(m,4.)+.16*pow(m,16.))+B*mx_*(.05+.34*pow(m,2.5))),max(A,B*mx_)*(1.-vis)*1.5,min(z,255.)/255.,1.);}
#else
 gl_FragColor=vec4(vis*A*(.035+.20*pow(m,4.)+.25*pow(m,16.)),A*(1.-vis),min(z,255.)/255.,1.);}
#endif
`, vlU = { tD: t1(), pr: { value: new T.Vector4() }, cp: { value: new V3() }, cr: { value: new V3() }, cu: { value: new V3() }, cf: { value: new V3() } }, vlM = mat(VLF, vlU, { NV }); withL(vlM);
let vlX = null, fiX = null; // 「超高」專用，選了才建
const vbM = mat(`uniform sampler2D tA;uniform vec2 px;void main(){vec4 c=texture2D(tA,u);vec2 s=vec2(0.);float w=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec4 q=texture2D(tA,u+vec2(i,j)*px);float k=(abs(i)==2?.5:1.)*(abs(j)==2?.5:1.)*(exp(-abs(q.b-c.b)*40.*(1.-c.b*.7))+.002);s+=q.rg*k;w+=k;}gl_FragColor=vec4(s/w,c.b,1.);}`, { tA: t1(), px: v2() });
const FIF = `${DEP}//HEAD
uniform sampler2D tC,tA,tB,tR,tV;uniform vec4 vk;uniform vec2 px;uniform vec4 on;uniform vec3 rc,warm,cool;uniform float sat,shp,vig,tm,bk;${FILMIC}
void main(){vec3 c=texture2D(tC,u).rgb;
 if(on.w>.5){vec3 a=texture2D(tC,u+vec2(px.x,0.)).rgb,b=texture2D(tC,u-vec2(px.x,0.)).rgb,d=texture2D(tC,u+vec2(0.,px.y)).rgb,e=texture2D(tC,u-vec2(0.,px.y)).rgb;vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*shp,lo*.92,hi*1.06);}
 if(on.x>.5){float o=texture2D(tA,u).r;float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(o)*vec3(1.,.985,.96)+vec3(0.,.004,.012)*(1.-o),vec3(1.),smoothstep(1.2,3.,l)*.7);}
 //BODY
 if(vk.w>.0){// 光束只算四分之一大小：放大時挑深度相近的格子，樹梢、屋簷的邊才不會被糊掉
  ivec2 ts=textureSize(tV,0);vec2 g=u*vec2(ts)-.5,fr=fract(g);ivec2 g0=ivec2(floor(g));float z=min(lz(u),255.)/255.,ws=1e-5;vec2 v=vec2(0.);
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texelFetch(tV,clamp(g0+ivec2(i,j),ivec2(0),ts-1),0);float k=((i==0?1.-fr.x:fr.x)*(j==0?1.-fr.y:fr.y)+.01)/(.004+abs(q.b-z));v+=q.rg*k;ws+=k;}v/=ws;
#ifdef ULT
  vec3 ad=vk.rgb*v.r*vk.w;c=c*(1.-v.g*.34*vk.w)+ad/(1.+3.2*dot(c,vec3(.3,.6,.1))+.6*dot(ad,vec3(.33)));}
#else
  c=c*(1.-v.g*.30*vk.w)+vk.rgb*v.r*vk.w;}
#endif

 if(on.y>.5)c+=texture2D(tB,u).rgb*bk;
 if(on.z>.0)c+=rc*texture2D(tR,u).r*on.z;
 c=filmic(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c*=mix(cool,warm,smoothstep(.05,.62,l));
 vec2 q=u-.5;c*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.35);
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`, fiM = mat(FIF, { tC: t1(), tA: t1(), tB: t1(), tR: t1(), tV: t1(), tD: t1(), pr: { value: new T.Vector4() }, vk: { value: new T.Vector4() }, px: v2(), on: { value: new T.Vector4() }, rc: { value: new V3() }, warm: { value: new V3(1.012, 1.002, 0.982) }, cool: { value: new V3(0.985, 1, 1.03) }, sat: { value: 1.11 }, shp: { value: 0.16 }, vig: { value: 0.11 }, tm: { value: 0 }, bk: { value: 1 }, uTone: L.uTone });
export const finM = fiM;
// 室內：火光很集中，光暈和飽和度收一點，才不會糊成一片黃
post.room = k => { const u = fiM.uniforms; brM.uniforms.th.value = 1 + 0.7 * k; u.sat.value = 1.11 - 0.14 * k; u.bk.value = 1 - 0.55 * k; u.warm.value.set(1 + 0.012 * (1 - k), 1 + 0.002 * (1 - k), 1 - 0.018 * (1 - k)); u.cool.value.set(1 - 0.015 * (1 - k), 1, 1 + 0.03 * (1 - k)); };
let W = 0, H = 0, ms = -1, rt = null, ao = null, ao2 = null, bl = [], r1 = null, r2 = null, v1 = null, v2_ = null, ux = null;
const RT = (w, h, o = {}) => { const t = new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o }); t.texture.generateMipmaps = false; return t; };
const drop = () => { rt?.depthTexture?.dispose(); for (const t of [rt, ao, ao2, r1, r2, v1, v2_, ...bl, ...Object.values(ux || {})]) t?.dispose(); ux = null; rt = ao = ao2 = r1 = r2 = v1 = v2_ = null; bl = []; };
function fit(ren) {
  const s = ren.getDrawingBufferSize(new V2()), m = post.lv >= 2 ? 4 : 2, hi = post.lv >= 5, mk = m + (hi ? 10 : 0); if (rt && s.x === W && s.y === H && mk === ms) return; drop(); W = s.x; H = s.y; ms = mk;
  const dt = new T.DepthTexture(W, H, T.UnsignedIntType); rt = RT(W, H, { depthBuffer: true, samples: m, depthTexture: dt });
  const b = { type: T.UnsignedByteType }; ao = RT(W / 2, H / 2, b); ao2 = RT(W / 2, H / 2, b); for (let i = 0, w = W / 4, h = H / 4; i < 5 && h > 6; i++, w /= 2, h /= 2) bl.push(RT(w, h)); r1 = RT(W / 4, H / 4, b); r2 = RT(W / 4, H / 4, b); const vq = hi ? 2 : 4; v1 = RT(W / vq, H / vq, b); v2_ = RT(W / vq, H / vq, b);
  if (hi) { const n = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }; ux = { a: RT(W / 2, H / 2, n), b: RT(W / 2, H / 2, n), g: RT(W / 2, H / 2, n), h: RT(W / 2, H / 2, n), r: RT(W / 2, H / 2), s: RT(W / 2, H / 2), small: RT(W / 4, H / 4) }; }
}
const pass = (ren, m, to) => { quad.material = m; ren.setRenderTarget(to); ren.render(quad, cam); };
// 編譯著色器前先接上底片，之後就不用重編
post.bind = ren => { if (!post.on()) { ren.setRenderTarget(null); return; } fit(ren); ren.setRenderTarget(rt); };
post.on = () => post.ok && post.lv > 0;
const sv = new V3(), sd = new V3();
post.frame = (ren, c, draw) => {
  if (!post.on()) { ren.setRenderTarget(null); draw(); return; }
  fit(ren); ren.setRenderTarget(rt); draw(); const ac = ren.autoClear, sa = ren.shadowMap.autoUpdate; ren.autoClear = false; ren.shadowMap.autoUpdate = false;
  const P = c.projectionMatrix.elements, pr = [1 / P[0], 1 / P[5], c.near, c.far], lv = post.lv, U = fiM.uniforms, ult = lv >= 5;
  if (ult) {
    if (!fiX) { X.make(mat); vlX = mat(VLF, vlU, { NV: 26, ULT: '' }); withL(vlX); fiX = mat(FIF.replace('//HEAD', X.HEAD).replace('//BODY', X.BODY), Object.assign(U, { tSh: t1(), tGi: t1(), tSr: t1(), lp: { value: X.U.lp }, lc: { value: X.U.lc }, wy: { value: new T.Vector4() }, uk: { value: new T.Vector4(1, 1, 0, 0) } }), { ULT: '' }); }
    dnM.uniforms.tC.value = rt.texture; dnM.uniforms.px.value.set(1.5 / W, 1.5 / H); pass(ren, dnM, ux.small); X.run(ren, c, pass, { rt, ...ux }, pr, W, H);
    U.tSh.value = ux.a.texture; U.tGi.value = ux.g.texture; U.tSr.value = ux.s.texture; { const e = c.matrixWorld.elements; U.wy.value.set(e[1], e[5], e[9], e[13]); } U.uk.value.set(post.gi, post.halo, 0, X.U.water); U.tD.value = rt.depthTexture; U.pr.value.set(...pr);
  }
  if (lv >= 3) { const a = aoM.uniforms; a.tD.value = rt.depthTexture; a.pr.value.set(...pr); a.px.value.set(1 / W, 1 / H); pass(ren, aoM, ao); blM.uniforms.tA.value = ao.texture; pass(ren, blM, ao2); bmM.uniforms.tA.value = ao2.texture; pass(ren, bmM, ao); }
  let va = 0; if (lv >= 3 && post.air > 0.01) {
    va = post.air; const a = vlM.uniforms, e = c.matrixWorld.elements; a.tD.value = rt.depthTexture; a.pr.value.set(...pr); a.cp.value.setFromMatrixPosition(c.matrixWorld); a.cr.value.set(e[0], e[1], e[2]).multiplyScalar(pr[0]); a.cu.value.set(e[4], e[5], e[6]).multiplyScalar(pr[1]); a.cf.value.set(-e[8], -e[9], -e[10]); pass(ren, ult ? vlX : vlM, v1);
    vbM.uniforms.tA.value = v1.texture; vbM.uniforms.px.value.set(1 / v1.width, 1 / v1.height); pass(ren, vbM, v2_); U.tV.value = v2_.texture; U.tD.value = rt.depthTexture; U.pr.value.set(...pr);
  } U.vk.value.set(L.uSunC.value.r, L.uSunC.value.g, L.uSunC.value.b, va);
  let ry = 0; if (lv >= 2) {
    const b = brM.uniforms; b.tC.value = rt.texture; b.tD.value = rt.depthTexture; b.px.value.set(1 / W, 1 / H); pass(ren, brM, bl[0]);
    if (lv >= 3 && post.rays > 0.01) { sv.copy(L.uSunW.value).multiplyScalar(500).add(c.position); c.getWorldDirection(sd); const f = sd.dot(L.uSunW.value); if (f > 0.15) { sv.project(c); const o = Math.max(Math.abs(sv.x), Math.abs(sv.y)); ry = post.rays * T.MathUtils.smoothstep(f, 0.15, 0.6) * (1 - T.MathUtils.smoothstep(o, 1.1, 2.4)); if (ry > 0.01) { const r = ryM.uniforms; r.sp.value.set(sv.x * 0.5 + 0.5, sv.y * 0.5 + 0.5); r.ar.value = W / H; r.tC.value = bl[0].texture; r.first.value = 1; r.st.value = 0.85; pass(ren, ryM, r1); r.tC.value = r1.texture; r.first.value = 0; r.st.value = 0.13; pass(ren, ryM, r2); } } }
    for (let i = 1; i < bl.length; i++) { dnM.uniforms.tC.value = bl[i - 1].texture; dnM.uniforms.px.value.set(1 / bl[i - 1].width, 1 / bl[i - 1].height); pass(ren, dnM, bl[i]); }
    for (let i = bl.length - 1; i > 0; i--) { upM.uniforms.tC.value = bl[i].texture; upM.uniforms.px.value.set(1 / bl[i].width, 1 / bl[i].height); upM.uniforms.k.value = 0.72; pass(ren, upM, bl[i - 1]); }
  }
  U.tC.value = rt.texture; U.tA.value = ao.texture; U.tB.value = bl[0].texture; U.tR.value = r2.texture; U.px.value.set(1 / W, 1 / H); U.shp.value = lv >= 4 ? 0.04 : 0.16; U.on.value.set(lv >= 3 ? 1 : 0, lv >= 2 ? 1 : 0, ry, lv >= 2 ? 1 : 0);
  pass(ren, ult ? fiX : fiM, null); ren.autoClear = ac; ren.shadowMap.autoUpdate = sa;
};
// 有些裝置畫不出高動態範圍的底片：畫一塊純色試試看，讀不回來就退回直接畫
post.test = ren => {
  try { const s = new T.Scene(), k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2); s.add(new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ color: 0xffffff }))); k.position.z = 1; const dt = new T.DepthTexture(8, 8, T.UnsignedIntType), a = RT(8, 8, { depthBuffer: true, samples: 4, depthTexture: dt }), b = RT(8, 8, { type: T.UnsignedByteType }), px = new Uint8Array(4); ren.setRenderTarget(a); ren.render(s, k); const m = mat('uniform sampler2D tC,tD;void main(){gl_FragColor=vec4(texture2D(tC,u).r*.5,texture2D(tD,u).r,0.,1.);}', { tC: { value: a.texture }, tD: { value: dt } }); pass(ren, m, b); ren.readRenderTargetPixels(b, 4, 4, 1, 1, px); ren.setRenderTarget(null); a.dispose(); b.dispose(); dt.dispose(); m.dispose(); post.ok = Math.abs(px[0] - 128) < 6 && px[1] > 90 && px[1] < 165; post.px = [...px]; } catch (e) { post.ok = false; ren.setRenderTarget(null); }
  return post.ok;
};
