// 「超高」畫質才有的光影：太陽與火光的細部影子、光的反彈、火光照亮空氣、水面即時倒影
import * as T from './three.js?v=ea5849b7';
import { L, LIGHT_GLSL, withL } from './shade.js?v=ea5849b7';
const V3 = T.Vector3, V4 = T.Vector4, V2 = T.Vector2, NL = 6, t1 = () => ({ value: null });
export const U = { sun: 0, water: 0, wv: t1(), uT: { value: 0 }, lp: Array.from({ length: NL }, () => new V4()), lc: Array.from({ length: NL }, () => new V3()) };
const DEP = `uniform sampler2D tD;uniform vec4 pr;uniform vec2 px;uniform mat4 vw;
float lz(vec2 q){float d=textureLod(tD,q,0.).r;return pr.z*pr.w/(pr.w-d*(pr.w-pr.z));}
vec3 vp(vec2 q,float z){return vec3((q*2.-1.)*pr.xy*z,-z);}vec2 sc(vec3 p){return p.xy/(-p.z*pr.xy)*.5+.5;}
vec3 nrm(vec2 u,float z,vec3 P){float zl=lz(u-vec2(px.x,0.)),zr=lz(u+vec2(px.x,0.)),zb=lz(u-vec2(0.,px.y)),zt=lz(u+vec2(0.,px.y));
 vec3 dx=abs(zl-z)<abs(zr-z)?P-vp(u-vec2(px.x,0.),zl):vp(u+vec2(px.x,0.),zr)-P,dy=abs(zb-z)<abs(zt-z)?P-vp(u-vec2(0.,px.y),zb):vp(u+vec2(0.,px.y),zt)-P;vec3 n=cross(dx,dy);float l=length(n);return l>1e-9?n/l:vec3(0.,0.,1.);}
float ign(){return fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}
`, base = { tD: t1(), pr: { value: new V4() }, px: { value: new V2() }, vw: { value: new T.Matrix4() }, cw: { value: new T.Matrix4() } };
let mat, M = null;
// 影子：沿著光的方向在畫面裡走一小段，碰到東西就是被擋住。R＝太陽（陰影圖畫不出來的草根、鎧甲縫、遠樹），G＝最亮的兩盞火光
const SHF = `${DEP}uniform vec3 sv;uniform float sk;uniform vec4 lp[2];uniform mat4 cw;${LIGHT_GLSL}
float march(vec3 P,vec3 d,float len,float j,float th){float h=0.;vec3 s=d*len/float(NS);for(int i=0;i<NS;i++){vec3 q=P+s*(float(i)+j);if(q.z>-.15)break;vec2 c=sc(q);if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)break;float e=-q.z-lz(c);if(e>.012-q.z*.0015&&e<th){vec2 b=min(c,1.-c);h=smoothstep(0.,.06,min(b.x,b.y))*(1.-float(i)/float(NS)*.25);break;}}return h;}
void main(){vec2 u=(floor(gl_FragCoord.xy)*2.+.5)*px;float z=lz(u);if(z>220.){gl_FragColor=vec4(0.,0.,1.,1.);return;}vec3 P=vp(u,z),N=nrm(u,z,P);vec3 O=P+N*(.015+z*.0025);float j=ign()*.9+.25,a=0.,b=0.;
 if(sk>0.){float nl=dot(N,sv);if(nl>.02){vec3 w=(cw*vec4(P,1.)).xyz;float l=sunVis(w,(cw*vec4(N,0.)).xyz,0.,1.);if(l>.05)a=march(O,sv,.45+z*.045,j,.25+z*.03)*smoothstep(.02,.15,nl)*smoothstep(.05,.5,l)*sk;}}
 float ws=0.;for(int i=0;i<2;i++){if(lp[i].w<=0.)continue;vec3 d=lp[i].xyz-P;float l=length(d),at=lp[i].w/(1.+l*l);if(at<.02)continue;d/=l;float nl=dot(N,d);if(nl<.03)continue;b+=march(O,d,min(max(l-.55,.05),3.6),j,.55)*min(at*.9,1.)*smoothstep(.03,.2,nl);}
 gl_FragColor=vec4(a,min(b,1.),min(z,255.)/255.,1.);}`;
// 光的反彈：附近亮的面把自己的顏色照到旁邊
const GIF = `${DEP}uniform sampler2D tS;
void main(){vec2 u=(floor(gl_FragCoord.xy)*2.+.5)*px;float z=lz(u);if(z>90.){gl_FragColor=vec4(0.,0.,0.,255.);return;}vec3 P=vp(u,z),N=nrm(u,z,P),s=vec3(0.);float R=2.6*(1.+z*.03);vec2 rs=min(vec2(R/(2.*z))/pr.xy,vec2(.28));
 ivec2 g=ivec2(gl_FragCoord.xy)&7;int x=g.x^g.y,k=((x&1)<<5)|((g.y&1)<<4)|((x&2)<<2)|((g.y&2)<<1)|((x&4)>>1)|(g.y>>2);float a0=6.2832*float(k)/64.,jr=(float((k*37+11)&63)+.5)/64.;
 for(int i=0;i<NG;i++){float a=(float(i)+jr)/float(NG),t=a0+float(i)*2.399963;vec2 q=u+vec2(cos(t),sin(t))*rs*a;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;float d=lz(q);if(d>150.)continue;vec3 v=vp(q,d)-P;float l=length(v)+1e-3,c=max(dot(v/l,N)-.06,0.),f=max(1.-l/(R*1.15),0.);s+=min(textureLod(tS,q,0.).rgb,vec3(3.))*c*f*a;}
 gl_FragColor=vec4(s*(7./float(NG))*smoothstep(90.,50.,z),z);}`;
const BLF = `uniform sampler2D tA;uniform int st;uniform float zk;ivec2 mx;vec4 F(ivec2 q){return texelFetch(tA,clamp(q,ivec2(0),mx),0);}float Z(vec4 c){return ZC*zk;}
void main(){mx=textureSize(tA,0)-1;ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=F(p);float z=Z(c),w=0.;if(z>240.){gl_FragColor=c;return;}vec4 s=vec4(0.);float a=Z(F(p+ivec2(1,0)))-z,b=z-Z(F(p-ivec2(1,0))),gx=abs(a)<abs(b)?a:b;a=Z(F(p+ivec2(0,1)))-z;b=z-Z(F(p-ivec2(0,1)));float gy=abs(a)<abs(b)?a:b;
 for(int j=-RR;j<=RR;j++)for(int i=-RR;i<=RR;i++){vec4 q=F(p+ivec2(i,j)*st);float k=exp(-max(0.,abs(Z(q)-z-float(st)*(gx*float(i)+gy*float(j)))-.03)*7./(1.+z*.15))+1e-3;s+=q*k;w+=k;}s/=w;gl_FragColor=KEEP;}`;
// 水面倒影：把畫面裡的樹、橋、人照進水裡（大世界的水面固定在同一個高度）
const SRF = `${DEP}uniform sampler2D tC,wv;uniform mat4 cw;uniform vec3 cp;uniform float uT;
void main(){float z=lz(u);gl_FragColor=vec4(0.);if(z>240.)return;vec3 P=vp(u,z),W=(cw*vec4(P,1.)).xyz;if(abs(W.y)>.03+z*.0012)return;vec3 V=normalize(W-cp);if(V.y>-.004)return;
 vec3 dd=cross(dFdx(W),dFdy(W));if(abs(normalize(dd).y)<.97)return;
 vec2 p=W.xz,n=(texture2D(wv,p*.045+vec2(uT*.010,uT*.004)).rg-.502)*1.1+(texture2D(wv,p.yx*.11-vec2(uT*.014,-uT*.009)).rg-.502)*.8*smoothstep(220.,10.,z);vec3 N=normalize(vec3(n.x*.10,1.,n.y*.10));
 vec3 Nf=normalize(vec3(n.x*.45,1.,n.y*.45));float fr=.03+.97*pow(1.-max(dot(Nf,-V),0.),4.);vec3 R=reflect(V,N);R.y=abs(R.y)+.004;vec3 r=(vw*vec4(normalize(R),0.)).xyz;
 float t=.25+z*.01,t0=0.;for(int i=0;i<40;i++){vec3 q=P+r*t;if(q.z>-.2)return;vec2 c=sc(q);if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return;float d=lz(c),e=-q.z-d;
  if(e>0.&&d<600.){if(e<1.2+t*.22){for(int k=0;k<6;k++){float m=(t0+t)*.5;q=P+r*m;if(-q.z-lz(sc(q))>0.)t=m;else t0=m;}c=sc(P+r*t);vec3 w=(cw*vec4(vp(c,lz(c)),1.)).xyz;if(w.y<.12)return;vec2 b=min(c,1.-c);float k=smoothstep(0.,.10,min(b.x,b.y))*smoothstep(240.,150.,z);gl_FragColor=vec4(min(textureLod(tC,c,0.).rgb,vec3(4.)),clamp(fr*1.3+.05,0.,.92)*k);return;}}
  t0=t;t+=.20+t*.11;}}`;
// 最後合成時要用的：火光照亮空氣（每盞燈沿視線積分，不用取樣）＋上面幾張圖
export const HEAD = `uniform sampler2D tSh,tGi,tSr;uniform vec4 lp[${NL}];uniform vec3 lc[${NL}];uniform vec4 uk,wy;
vec4 up2(sampler2D t,vec2 u,float z,int m){ivec2 ts=textureSize(t,0);vec2 g=u*vec2(ts)-.5,f=fract(g);ivec2 o=ivec2(floor(g));vec4 s=vec4(0.);float w=1e-5;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texelFetch(t,clamp(o+ivec2(i,j),ivec2(0),ts-1),0);float d=m==0?q.b*255.:q.a,k=((i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)+.01)/(.02+abs(d-min(z,255.))/(1.+z*.1));s+=q*k;w+=k;}return s/w;}
`;
export const BODY = `{float z=lz(u);if(uk.w>.5){vec4 r=texture2D(tSr,u);c=mix(c,r.rgb,r.a*step(abs(dot(vec4(vec3((u*2.-1.)*pr.xy,-1.)*z,1.),wy)),.05+z*.002));}
 if(z<220.){vec4 s=up2(tSh,u,z,0);float l=dot(c,vec3(.3,.6,.1));float hi=smoothstep(2.5,6.,l);c*=1.-(1.-hi)*s.r*vec3(.70,.66,.58);c*=1.-(1.-hi)*s.g*vec3(.90,.88,.84);
  vec3 g=up2(tGi,u,z,1).rgb;float m=max(c.r,max(c.g,c.b));vec3 al=mix(vec3(.34),c/(m+.02),.62)*(.45+.55*smoothstep(0.,.25,m));c+=g*al*uk.x;}
 vec3 v=vec3((u*2.-1.)*pr.xy,-1.);float vl=length(v);v/=vl;float Z=min(z,400.)*vl;vec3 a=vec3(0.);for(int i=0;i<${NL};i++){if(lp[i].w<=0.)continue;float b=dot(lp[i].xyz,v),h=sqrt(max(dot(lp[i].xyz,lp[i].xyz)-b*b,0.)+.05);float q=(atan((Z-b)/h)+atan(b/h))/h;a+=lc[i]*q*exp(-h*.85);}a*=uk.y;a/=1.+.9*max(a.r,max(a.g,a.b));c+=a/(1.+2.5*dot(c,vec3(.3,.6,.1)));}
`;
// 倒影糊一點：上下糊得比左右多，像水面輕輕晃
const SBF = `uniform sampler2D tA;uniform vec2 px;void main(){vec4 s=vec4(0.);float w=0.;for(int j=-4;j<=4;j++)for(int i=-1;i<=1;i++){vec4 q=texture2D(tA,u+vec2(float(i)*1.2,float(j)*1.3)*px);float k=exp(-float(j*j)*.13-float(i*i)*.6);s+=vec4(q.rgb*q.a,q.a)*k;w+=k;}gl_FragColor=vec4(s.rgb/max(s.a,1e-4),s.a/w);}`;
const sh2 = () => ({ value: [U.lp[0], U.lp[1]] });
export function make(mk) {
  mat = mk; const b = () => ({ ...base });
  const sh = mat(SHF, { ...b(), sv: { value: new V3() }, sk: { value: 0 }, lp: sh2() }, { NS: 14 }); withL(sh);
  const gi = mat(GIF, { ...b(), tS: t1() }, { NG: 14 });
  const bs = mat(BLF, { tA: t1(), st: { value: 1 }, zk: { value: 255 } }, { RR: 1, ZC: 'c.b', KEEP: 'vec4(s.rg,c.b,1.)' }), bg = mat(BLF, { tA: t1(), st: { value: 1 }, zk: { value: 1 } }, { RR: 2, ZC: 'c.a', KEEP: 'vec4(s.rgb,c.a)' });
  const sr = mat(SRF, { ...b(), tC: t1(), wv: U.wv, uT: U.uT, cp: { value: new V3() } });
  const sb = mat(SBF, { tA: t1(), px: { value: new V2() } }); return M = { sh, gi, bs, bg, sr, sb };
}
// 目前畫面裡最有感的幾盞燈。每兩秒重新找一次，亮度每一幀更新
const seen = new WeakMap(), tv = new V3(); let pick = [];
export function lights(scn, cam, skip, me) {
  let q = seen.get(scn); const n = performance.now(); if (!q || n - q.t > 2000) { const l = []; scn.traverse(o => { if (o.isPointLight) l.push(o); }); seen.set(scn, q = { t: n, l }); }
  const L_ = []; for (const o of q.l) { if (o === skip || !(o.intensity > 0.05)) continue; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) { v = false; break; } if (!v) continue; tv.setFromMatrixPosition(o.matrixWorld); if (me && Math.hypot(tv.x - me.x, tv.z - me.z) < 0.9 && Math.abs(tv.y - me.y - 1) < 1.8) continue; const d = tv.distanceTo(cam.position); if (d > 60) continue; L_.push([o.intensity / (4 + d * d), o, tv.clone().applyMatrix4(cam.matrixWorldInverse), d]); }
  L_.sort((a, b) => b[0] - a[0]); pick = L_.slice(0, NL);
  for (let i = 0; i < NL; i++) { const e = pick[i]; if (!e) { U.lp[i].set(0, 0, 0, 0); U.lc[i].set(0, 0, 0); continue; } const o = e[1], f = 1 - T.MathUtils.smoothstep(e[3], 35, 60); U.lp[i].set(e[2].x, e[2].y, e[2].z, o.intensity); U.lc[i].set(o.color.r, o.color.g, o.color.b).multiplyScalar(Math.min(o.intensity, 30) * f); }
  return pick.length;
}
const sv = new V3();
export function run(ren, c, pass, R, pr, W, H) {
  base.tD.value = R.rt.depthTexture; base.pr.value.set(...pr); base.px.value.set(1 / W, 1 / H); base.vw.value.copy(c.matrixWorldInverse); base.cw.value.copy(c.matrixWorld);
  sv.copy(L.uSunW.value).transformDirection(c.matrixWorldInverse); M.sh.uniforms.sv.value.copy(sv); M.sh.uniforms.sk.value = U.sun;
  pass(ren, M.sh, R.a); M.bs.uniforms.tA.value = R.a.texture; M.bs.uniforms.st.value = 1; pass(ren, M.bs, R.b); M.bs.uniforms.tA.value = R.b.texture; M.bs.uniforms.st.value = 2; pass(ren, M.bs, R.a);
  M.gi.uniforms.tS.value = R.small.texture; pass(ren, M.gi, R.g); M.bg.uniforms.tA.value = R.g.texture; M.bg.uniforms.st.value = 1; pass(ren, M.bg, R.h); M.bg.uniforms.tA.value = R.h.texture; M.bg.uniforms.st.value = 3; pass(ren, M.bg, R.g);
  if (U.water) { M.sr.uniforms.tC.value = R.small.texture; M.sr.uniforms.cp.value.copy(c.position); pass(ren, M.sr, R.r); M.sb.uniforms.tA.value = R.r.texture; M.sb.uniforms.px.value.set(1 / R.r.width, 1 / R.r.height); pass(ren, M.sb, R.s); }
}
