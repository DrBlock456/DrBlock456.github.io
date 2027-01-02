// 地表：六層材質（草皮、泥土、碎石路、沙、龜裂土、岩壁）依分布圖交錯，加上細部起伏、天空露出量與遠山的影子
import { ISL } from './pit.js?v=cea3a534';
import * as T from './three.js?v=cea3a534';
import { getImg } from './model.js?v=cea3a534';
import { L } from './shade.js?v=cea3a534';
const MEAN = [[0.1128, 0.1343, 0.035], [0.1776, 0.1172, 0.0527], [0.3143, 0.2255, 0.1126], [0.5783, 0.4634, 0.27], [0.3677, 0.2225, 0.1073], [0.2757, 0.2366, 0.1725]];
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
const px = (im, sx, sy, sw, sh, w, h, g) => { g ??= cv(w, h); g.drawImage(im, sx, sy, sw, sh, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
export const LT = {};                            // 貼圖
const tx = (t, o = {}) => { t.wrapS = t.wrapT = o.rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.magFilter = T.LinearFilter; t.minFilter = o.mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.generateMipmaps = !!o.mip; t.anisotropy = o.an || 1; t.unpackAlignment = 1; t.needsUpdate = true; t.onUpdate = () => { if (t.image) t.image.data = null; t.onUpdate = null; }; return t; };
export async function loadLand(q = 1024) {
  const [lc, lx, ly, lh, mat, rel, cl] = await Promise.all(['lc', 'lx', 'ly', 'lh', 'mat', 'rel', 'cloud'].map(n => getImg('w/' + n + '.webp')));
  { const n = q * q, A = new Uint8Array(n * 24), B = new Uint8Array(n * 12), g = cv(q, q); for (let i = 0; i < 6; i++) { const x = (i % 2) * 1024, y = (i >> 1) * 1024; let d = px(lc, x, y, 1024, 1024, q, q, g); A.set(d, i * n * 4); d = px(lh, x / 2, y / 2, 512, 512, q, q, g); for (let k = 0, o = i * n * 4 + 3; k < n; k++, o += 4) A[o] = d[k * 4]; d = px(lx, x, y, 1024, 1024, q, q, g); for (let k = 0, o = i * n * 2; k < n; k++, o += 2) B[o] = d[k * 4]; d = px(ly, x, y, 1024, 1024, q, q, g); for (let k = 0, o = i * n * 2 + 1; k < n; k++, o += 2) B[o] = d[k * 4]; }
    const a = new T.DataArrayTexture(A, q, q, 6); a.colorSpace = T.SRGBColorSpace; LT.tC = tx(a, { rep: 1, mip: 1, an: 4 }); const b = new T.DataArrayTexture(B, q, q, 6); b.format = T.RGFormat; LT.tN = tx(b, { rep: 1, mip: 1, an: 4 }); }
  { const w = mat.width, h = mat.height / 2, n = w * h, a = px(mat, 0, 0, w, h, w, h), b = px(mat, 0, h, w, h, w, h), A = new Uint8Array(n * 4), B = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { A[i * 4] = a[i * 4]; A[i * 4 + 1] = a[i * 4 + 1]; A[i * 4 + 2] = a[i * 4 + 2]; A[i * 4 + 3] = b[i * 4]; B[i * 2] = b[i * 4 + 1]; const lx = -642 + (i % w + 0.5) * 1278 / w - 361.8, lz = -780 + ((i / w | 0) + 0.5) * 1170 / h - 67.2; { const r = ISL.ring(lx + 361.8, lz + 67.2); if (r < 1.12) { const k = r < 0.9 ? 1 : (1.12 - r) / 0.22, v = 0.5 + 0.5 * Math.sin(lx * 0.09 + 2 * Math.sin(lz * 0.05)); A[i * 4] += (70 + 90 * v - A[i * 4]) * k; A[i * 4 + 1] += (60 - 40 * v - A[i * 4 + 1]) * k; A[i * 4 + 2] *= 1 - k; A[i * 4 + 3] *= 1 - k; B[i * 2] *= 1 - k; } } B[i * 2 + 1] = lx * lx + lz * lz < 25600 ? Math.max(0, (b[i * 4 + 2] - 32) * 1.14) : 0; } LT.mA = tx(new T.DataTexture(A, w, h)); L.uAO.value = tx(new T.DataTexture(B, w, h, T.RGFormat)); }
  { // 細部起伏 → 坡度
    const w = rel.width, h = rel.height, d = px(rel, 0, 0, w, h, w, h), B = new Uint8Array(w * h * 2), k = 2.0 / 255 / 1.2 / 1.2 * 127; for (let y = 0; y < h; y++) { const u = Math.max(0, y - 1) * w, v = Math.min(h - 1, y + 1) * w, r = y * w; for (let x = 0; x < w; x++) { const a = d[(r + Math.min(w - 1, x + 1)) * 4] - d[(r + Math.max(0, x - 1)) * 4], b = d[(v + x) * 4] - d[(u + x) * 4], o = (r + x) * 2; B[o] = Math.max(0, Math.min(255, 128 + a * k)); B[o + 1] = Math.max(0, Math.min(255, 128 + b * k)); } } LT.relA = { w, h, B }; }
  { const w = cl.width, d = px(cl, 0, 0, w, w, w, w); L.uCN.value = tx(new T.DataTexture(new Uint8Array(d.buffer.slice(0)), w, w), { rep: 1, mip: 1 }); }
}
const v3 = a => `vec3(${a.map(x => x.toFixed(4)).join()})`;
// 地面法線烤成一張：前兩格是平滑後的地形，後兩格再加上細部起伏
export function landNormals(N, nx, ny, st, W, H) {
  const { w, h, B } = LT.relA, A = new Float32Array(ny * w * 3), D = new Uint8Array(w * h * 4), q = [0, 0, 0, 0], wt = f => { const e = 1 - f; q[0] = e * e * e / 6; q[1] = (4 - 6 * f * f + 3 * f * f * f) / 6; q[2] = (4 - 6 * e * e + 3 * e * e * e) / 6; q[3] = f * f * f / 6; }, cl = (v, m) => v < 0 ? 0 : v > m ? m : v;
  for (let x = 0; x < w; x++) { const g = (x + 0.5) * W / w / st, i = Math.floor(g); wt(g - i); const k = [0, 1, 2, 3].map(t => cl(i - 1 + t, nx - 1) * 3); for (let j = 0; j < ny; j++) for (let c = 0; c < 3; c++) { const r = j * nx * 3 + c; A[(j * w + x) * 3 + c] = q[0] * N[r + k[0]] + q[1] * N[r + k[1]] + q[2] * N[r + k[2]] + q[3] * N[r + k[3]]; } }
  for (let y = 0; y < h; y++) { const g = (y + 0.5) * H / h / st, i = Math.floor(g); wt(g - i); const k = [0, 1, 2, 3].map(t => cl(i - 1 + t, ny - 1) * w * 3); for (let x = 0; x < w; x++) { const v = c => q[0] * A[k[0] + x * 3 + c] + q[1] * A[k[1] + x * 3 + c] + q[2] * A[k[2] + x * 3 + c] + q[3] * A[k[3] + x * 3 + c]; let a = v(0), b = v(1), e = v(2), l = 1 / Math.hypot(a, b, e); a *= l; b *= l; e *= l; const o = (y * w + x) * 4, m = 1.2 * Math.max(b, 0.35) / 127, u = a - (B[o / 2] - 128) * m, z = e - (B[o / 2 + 1] - 128) * m; l = 1 / Math.hypot(u, b, z); D[o] = a * 127 + 128; D[o + 1] = e * 127 + 128; D[o + 2] = u * l * 127 + 128; D[o + 3] = z * l * 127 + 128; } }
  LT.nor = tx(new T.DataTexture(D, w, h), { mip: 1, an: 2 }); LT.relA = null;
}
export const LANDU = `uniform sampler2D mA; uniform highp sampler2DArray tC,tN;`;
export const landU = sh => { sh.uniforms.mA = { value: LT.mA }; sh.uniforms.tC = { value: LT.tC }; sh.uniforms.tN = { value: LT.tN }; };
// 岩壁：從側面投影，兩種大小疊在一起。傳回顏色（相對平均值）與法線偏移
export const ROCK_GLSL = `
vec3 rockC(vec3 p,vec3 n,float dist,out vec3 dn,out float hh){vec3 a=abs(n);float ay=smoothstep(.62,.76,a.y),ax=smoothstep(.40,.60,a.x/(a.x+a.z+1e-3)),w1=(1.-ay)*(1.-ax),w2=(1.-ay)*ax;
 {vec3 f=abs(normalize(cross(dFdx(p),dFdy(p))+1e-9)),wf=f*f;wf*=wf;wf*=wf;wf/=wf.x+wf.y+wf.z;vec3 ws=mix(vec3(w2,ay,w1),wf,smoothstep(.90,.66,(w2*f.x+ay*f.y+w1*f.z)/max(f.x,max(f.y,f.z))));w2=ws.x;ay=ws.y;w1=ws.z;}   // 投影方向和真正的坡面差太多就改用坡面自己的方向
 vec2 u1=vec2(p.x+p.z*.13,p.y)/6.3,u2=vec2(p.z+p.x*.13,p.y)/6.3,u3=p.xz/6.3+.19;
 vec2 wq=(vec2(textureLod(uCN,(p.xz+p.y*.6)*.0062,4.).r,textureLod(uCN,(p.zx-p.y*.45)*.0062+.37,4.).r)-.5)*1.5;
 vec2 d1x=dFdx(u1),d1y=dFdy(u1),d2x=dFdx(u2),d2y=dFdy(u2),d3x=dFdx(u3),d3y=dFdy(u3);u1+=wq;u2+=wq;u3+=wq;vec4 c=vec4(0.);dn=vec3(0.);
#define RP(W,U,X,Y,M) if(W>.01){vec4 q=textureGrad(tC,vec3(U,5.),X,Y);vec2 m=textureGrad(tN,vec3(U,5.),X,Y).rg*2.-1.004;c+=W*q;dn+=W*M;}
 RP(w1,u1,d1x,d1y,vec3(m,0.)) RP(w2,u2,d2x,d2y,vec3(0.,m.y,m.x)) RP(ay,u3,d3x,d3y,vec3(m.x,0.,m.y))
 dn*=1.25;vec3 k=c.rgb/${v3(MEAN[5])};hh=c.a;
 bool t3=ay>.5,t2=w2>w1;vec2 U=t3?u3:t2?u2:u1,X=t3?d3x:t2?d2x:d1x,Y=t3?d3y:t2?d2y:d1y;
#define RM (t3?vec3(m.x,0.,m.y):t2?vec3(0.,m.y,m.x):vec3(m,0.))
 float nr=uSMp.w>.5?0.:smoothstep(22.,5.,dist);if(nr>.01){vec4 f=textureGrad(tC,vec3(U*4.7+.37,5.),X*4.7,Y*4.7);vec2 m=textureGrad(tN,vec3(U*4.7+.37,5.),X*4.7,Y*4.7).rg*2.-1.004;k*=mix(vec3(1.),f.rgb/${v3(MEAN[5])},.42*nr);dn+=RM*.5*nr;}
 float fr=smoothstep(16.,64.,dist);if(fr>.01){vec4 f=textureGrad(tC,vec3(U*.23+.11,5.),X*.23,Y*.23);vec2 m=textureGrad(tN,vec3(U*.23+.11,5.),X*.23,Y*.23).rg*2.-1.004;k=mix(k,mix(vec3(1.),k,.55)*f.rgb/${v3(MEAN[5])},.92*fr);hh=mix(hh,f.a,.8*fr);dn=mix(dn,RM*1.5+dn*.5,fr);}
 return k;}
`;
// 建築近看：把貼圖上畫的磚縫、木紋變成真的起伏，再疊一層細石紋；石頭最明顯，木頭、灰泥淡一些
export const WALL_GLSL = `
float wH(vec2 u){vec3 c=texture2D(map,u).rgb;return sqrt(dot(c,vec3(.32,.52,.16)));}
float wallG(vec3 o){float m=max(o.r,max(o.g,o.b)),r=o.r/(o.g+1e-3);return smoothstep(.40,.58,m)*smoothstep(.56,.70,1.-min(o.r,min(o.g,o.b))/(m+1e-3))*smoothstep(1.85,1.6,r)*smoothstep(1.,1.12,r);}   // 黃色的玻璃窗
vec3 wallN(vec3 N,vec3 P,vec2 u,float dist,float am){vec3 X=dFdx(P),Y=dFdy(P);vec2 dx=dFdx(u),dy=dFdy(u),sz=vec2(textureSize(map,0));float k=max(1.,1.25/max(1e-5,max(length(dx*sz),length(dy*sz))));k=min(k,24.);
 float h0=wH(u),hx=wH(u+dx*k)-h0,hy=wH(u+dy*k)-h0;vec3 r1=cross(Y,N),r2=cross(N,X);float dt=dot(X,r1);vec3 g=sign(dt)*(hx*r1+hy*r2)/(max(abs(dt),1e-9)*k);float l=length(g);g*=min(1.,9./(l+1e-4));return normalize(N-g*.085*am*smoothstep(90.,30.,dist));}
vec3 wallC(vec3 P,float dist,vec3 o,float am,out vec3 dn){dn=vec3(0.);float nr=smoothstep(26.,7.,dist)*am;if(nr<.01)return vec3(1.);vec3 X=dFdx(P),Y=dFdy(P),a=abs(normalize(cross(X,Y)+1e-9));bool ty=a.y>max(a.x,a.z),tx=a.x>a.z;vec2 q=ty?P.xz:tx?P.zy:P.xy,qx=ty?X.xz:tx?X.zy:X.xy,qy=ty?Y.xz:tx?Y.zy:Y.xy;
 float mx=max(o.r,max(o.g,o.b)),sa=1.-min(o.r,min(o.g,o.b))/(mx+1e-3),wd=smoothstep(.55,.75,sa)*smoothstep(1.35,1.7,o.r/(o.g+1e-3)),pl=smoothstep(.42,.62,mx)*(1.-wd),K=nr*(1.-.55*wd)*(1.-.35*pl);
 vec4 d=textureGrad(tC,vec3(q*.62+.31,5.),qx*.62,qy*.62);vec2 m=textureGrad(tN,vec3(q*.62+.31,5.),qx*.62,qy*.62).rg*2.-1.004;float l=dot(d.rgb,vec3(.32,.52,.16))/.236,n=texture2D(uCN,q*.21).g;
 dn=(ty?vec3(m.x,0.,m.y):tx?vec3(0.,m.y,m.x):vec3(m,0.))*.75*K;return vec3(1.)*mix(1.,clamp(l,.45,1.7),.42*K)*(1.+(n-.5)*.34*nr);}
`;
// 茅草屋頂：順著斜面往下的稻草纖維，顏色收成曬過的草色
export const THATCH_GLSL = `
float thK(vec3 o,vec3 P){float m=max(o.r,max(o.g,o.b)),r=o.r/(o.g+1e-3),y=abs(normalize(cross(dFdx(P),dFdy(P))+1e-9).y);return smoothstep(1.02,1.1,r)*smoothstep(1.66,1.54,r)*smoothstep(.42,.5,1.-min(o.r,min(o.g,o.b))/(m+1e-3))*smoothstep(.06,.14,m)*smoothstep(.28,.4,y)*smoothstep(.95,.88,y);}
vec3 thatchC(vec3 P,float dist,inout vec3 dn,float th){vec3 X=dFdx(P),Y=dFdy(P),n=normalize(cross(X,Y)+1e-9);vec2 t=length(n.xz)>.05?normalize(vec2(-n.z,n.x)):vec2(1.,0.),q=vec2(dot(P.xz,t)*.9,P.y*.06),qx=vec2(dot(X.xz,t)*.9,X.y*.06),qy=vec2(dot(Y.xz,t)*.9,Y.y*.06),k=vec2(2.7,3.1),k2=vec2(.21,1.9);float nr=smoothstep(42.,8.,dist),e=.02;
 float a=textureGrad(uCN,q,qx,qy).g,a2=textureGrad(uCN,q+vec2(e,0.),qx,qy).g,b=textureGrad(uCN,q*k+.37,qx*k,qy*k).r,b2=textureGrad(uCN,(q+vec2(e*.4,0.))*k+.37,qx*k,qy*k).r,c=textureGrad(uCN,q*k2+.7,qx*k2,qy*k2).g;
 dn+=vec3(t.x,0.,t.y)*((a-a2)+(b-b2)*.7)*2.2*nr*th;return vec3(1.+((a-.5)*1.1+(b-.5)*1.1)*nr+(c-.5)*.55);}
`;
// 平坦的地面：四層加泥土，依高低交錯；近處看細紋，遠處換大一號的紋理避免重複感
export const GROUND_GLSL = `
vec4 matW(vec2 q,float cn){vec4 w=texture2D(mA,q);return clamp(w+(cn-.5)*vec4(.75,-.45,.35,.5)*w*(1.-w)*4.,0.,1.);}
vec3 groundC(vec2 p,vec2 uv,vec2 dx,vec2 dy,vec4 w,vec3 mc,float dist,out vec3 an){float so=max(0.,1.-dot(w,vec4(1.)))+.02,sm=w.x+w.y+w.z+w.w+so,aw=0.,far=smoothstep(14.,55.,dist);float gk=.72*smoothstep(.12,.7,w.x/sm);bool nr=far<.985,fr=far>.02;vec3 ac=vec3(0.);an=vec3(0.);vec2 u2=mat2(.8,.6,-.6,.8)*p/13.7,dx2=mat2(.8,.6,-.6,.8)*dx*.2336,dy2=mat2(.8,.6,-.6,.8)*dy*.2336;
#define LAY(I,WW,MM,NS) if(WW>.012*sm){vec4 c=vec4(MM,.48);vec2 q=vec2(0.);if(nr){c=textureGrad(tC,vec3(uv,I),dx,dy);q=textureGrad(tN,vec3(uv,I),dx,dy).rg*2.-1.004;}if(I<.5){c=mix(vec4(MM,.48),c,gk);q*=gk;}if(fr){vec4 f=textureGrad(tC,vec3(u2,I),dx2,dy2);vec2 fq=textureGrad(tN,vec3(u2,I),dx2,dy2).rg*2.-1.004;c=mix(c,f,.62*far);q=mix(q,q*.35+fq*.8,far);}float b=WW/sm;b*=exp2(c.a*7.*(1.-far*.6));ac+=b*mix(c.rgb*1.12,c.rgb/MM*mc,.74);an+=b*vec3(q.x,0.,q.y)*NS;aw+=b;}
LAY(0.,w.x,${v3(MEAN[0])},.85) LAY(1.,so,${v3(MEAN[1])},.9) LAY(2.,w.y,${v3(MEAN[2])},.9) LAY(3.,w.z,${v3(MEAN[3])},.75) LAY(4.,w.w,${v3(MEAN[4])},1.)
an/=aw;return ac/aw;}
`;
export function landMat(gt, HOLE, uT) {
  const m = new T.MeshLambertMaterial({ map: gt }); m.defines = { GROUND: '' }; m.userData.key = HOLE ? 'hole' : 'land';
  m.onBeforeCompile = sh => { landU(sh); sh.uniforms.lT = uT; sh.uniforms.norT = { value: LT.nor };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 fw;varying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=fw.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wP;varying vec3 wN;uniform float lT;uniform sampler2D norT;${LANDU}`).replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + ROCK_GLSL + GROUND_GLSL)
      .replace('#include <map_fragment>', HOLE + `\n#include <map_fragment>
      float dist=length(vFogW);vec4 nt_=texture2D(norT,vMapUv)*2.00787-1.00787;vec3 nW=vec3(nt_.z,sqrt(max(0.,1.-dot(nt_.zw,nt_.zw))),nt_.w); vec3 mc=diffuseColor.rgb; vec2 ao_=texture2D(uAO,vMapUv).rg;float lav=ao_.g;
      vec2 uv=wP.xz/3.2,dx=dFdx(uv),dy=dFdy(uv);float cn=texture2D(uCN,wP.xz*.021).g,cm=texture2D(uCN,wP.xz*.0043).r;vec4 w=matW(vMapUv,cn);vec3 an,al=groundC(wP.xz,uv,dx,dy,w,mc,dist,an);al*=1.+(cm-.5)*.34+(cn-.5)*.16;
      float ny=nW.y+(cn-.5)*.10; float st=smoothstep(.845,.72,ny);
      if(st>.004){vec3 dn;float rh;vec3 k=rockC(wP,wN,dist,dn,rh);st=smoothstep(.12,.62,st+(rh-.38)*.75*(1.-st)*st*4.);float gr=dot(mc,vec3(.33));vec3 rc=mix(mc,vec3(gr)*vec3(1.05,1.,.92),.25)*k*(.74+.56*rh)*max(1.,.13/(gr+.02));
        float led=smoothstep(.52,.86,nW.y+dn.y*.55)*w.x;rc=mix(rc,al,led*.7);an=mix(an,dn,st);al=mix(al,rc,st);}
      {float wt=smoothstep(.75,.12,wP.y)*(1.-st*.5);al*=1.-.48*wt;}
      diffuseColor.rgb=al; vec3 nF=normalize(nW+an*(1.-.45*smoothstep(60.,260.,dist)));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(nF,0.)).xyz);')
      .replace('#include <opaque_fragment>', `{vec3 V=normalize(-vFogW),Hh=normalize(V+uSunW);float g=smoothstep(.75,.12,wP.y)*(1.-st);float sp=pow(max(dot(nF,Hh),0.),mix(18.,90.,g))*mix(.035+.05*st,.55,g);if(uW>.5)outgoingLight+=directLight.color*sp*step(0.,dot(nF,uSunW));}
      if(lav>.01){float n1=texture2D(uCN,wP.xz*.035+vec2(lT*.006,lT*.003)).r,n2=texture2D(uCN,wP.xz*.16-vec2(lT*.012,0.)).g;float h=smoothstep(.10,.75,lav+(n1-.5)*.55)*(.55+.75*n2);vec3 fire=mix(vec3(1.4,.16,.02),vec3(5.,1.9,.35),smoothstep(.45,1.05,h));outgoingLight=mix(outgoingLight,fire*h*1.5,smoothstep(.12,.5,h));}
      #include <opaque_fragment>`); };
  return m;
}
// ---- 遠處的影子：對每塊地面往太陽的方向走，記下「影子的頂端有多高」。高過這個高度的東西就照得到太陽 ----
export const FAR = { w: 0, h: 0, rt: null };
const fq = new T.Mesh(new T.BufferGeometry()), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); fq.geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); fq.frustumCulled = false;
export function initFar(hAt, ob, dw, dh, cell, x0, z0, trees, sz) {
  const k = 2, w = dw / k | 0, h = dh / k | 0, st = cell * k, A = new Float32Array(w * h), B = new Float32Array(w * h), D = new Uint16Array(w * h * 2), hf = T.DataUtils.toHalfFloat; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i, y = hAt(x0 + (i + 0.5) * st, z0 + (j + 0.5) * st); A[q] = y; let o = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) { const v = ob[(j * k + b) * dw + i * k + a]; if (v > 9 && v < 86) o = Math.max(o, v * 0.1); } B[q] = y + o; }
  for (const [t, x, z, s] of trees) { const H = sz[t] * 0.30 * s, r = (t < 4 ? 0.27 : t < 8 ? 0.40 : 0.16) * H, n = Math.ceil(r / st), ci = (x - x0) / st - 0.5, cj = (z - z0) / st - 0.5; for (let b = -n; b <= n + 1; b++) for (let a = -n; a <= n + 1; a++) { const i = (ci | 0) + a, j = (cj | 0) + b; if (i < 0 || j < 0 || i >= w || j >= h) continue; const d = Math.hypot(i - ci, j - cj) * st / r; if (d > 1) continue; const q = j * w + i; B[q] = Math.max(B[q], A[q] + H * (t < 4 ? 1 - d * 0.85 : 0.62 + 0.36 * Math.sqrt(1 - d * d))); } }
  for (let i = 0; i < w * h; i++) { D[i * 2] = hf(A[i]); D[i * 2 + 1] = hf(B[i]); }
  const t = new T.DataTexture(D, w, h, T.RGFormat, T.HalfFloatType); tx(t); FAR.w = w; FAR.h = h; FAR.i = 0; FAR.dir = new T.Vector3(); FAR.H = t;
  FAR.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); L.uFS.value = FAR.rt.texture; L.uFSr.value.set(x0, z0, 1 / (w * st), 1 / (h * st));
  FAR.m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { H: { value: t }, S: { value: new T.Vector3() }, z: { value: new T.Vector2(1 / (w * st), 1 / (h * st)) } }, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 u;uniform highp sampler2D H;uniform vec3 S;uniform vec2 z;
    void main(){float y=textureLod(H,u,0.).r,a=-60.,b=-60.,da=0.,d=1.5,l=max(length(S.xz),1e-3),tn=S.y/l;vec2 dir=S.xz/l*z;for(int i=0;i<44;i++){vec2 q=u+dir*d;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;vec2 h=textureLod(H,q,0.).rg-tn*d;if(h.r>a){a=h.r;da=d;}b=max(b,h.g);d=d*1.115+.35;}gl_FragColor=vec4(a,b,clamp(da/140.,0.,1.),y);}` }); fq.material = FAR.m;
}
// 每幀只算一條，十六幀輪完一遍；太陽跳動（休息、換時間）時一次算完
export function farShadow(ren, dir) {
  if (!FAR.rt) return; const N = 16, all = FAR.dir.dot(dir) < 0.9994, rt = ren.getRenderTarget(), ac = ren.autoClear, sa = ren.shadowMap.autoUpdate; ren.autoClear = false; ren.shadowMap.autoUpdate = false; if (all) { FAR.dir.copy(dir); FAR.i = 0; } if (FAR.i % N === 0) { FAR.S = dir.clone(); FAR.dir.copy(dir); } FAR.m.uniforms.S.value.copy(FAR.S);
  const s = Math.ceil(FAR.h / N); if (all) FAR.rt.scissorTest = false; else { FAR.rt.scissorTest = true; FAR.rt.scissor.set(0, (FAR.i % N) * s, FAR.w, s); } ren.setRenderTarget(FAR.rt); ren.render(fq, fc); FAR.i++; ren.setRenderTarget(rt); ren.autoClear = ac; ren.shadowMap.autoUpdate = sa;
}
