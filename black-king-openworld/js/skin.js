// 箱庭的材質：原本是一塊塊純色，這裡依顏色認出是石頭、木頭、金屬、繩子還是破布，貼上紋路、磨損的邊角和反光；
// 鐵鍊、破布、水漬、火焰改成專用的畫法。只動外觀，碰撞和位置完全不變
import * as T from './three.js?v=aa790628';
import { L, RAW } from './shade.js?v=aa790628';
export const near = U0 => { U.uC.value.set(...U0); };   // 從洞外往裡看時，太遠的火不畫
// 主角和附近敵人腳下的影子
export const feet = (P, L) => { const b = U.uB.value; let n = 0; if (P) { b[n++].set(P.x, P.y, P.z, 0.85); for (const e of L.filter(e => !e.dead && e.g.visible).map(e => [Math.hypot(e.x - P.x, e.y - P.y, e.z - P.z), e]).filter(a => a[0] < 26).sort((a, c) => a[0] - c[0]).slice(0, 7)) b[n++].set(e[1].x, e[1].y, e[1].z, e[1].ty === 'e' ? 1.3 : e[1].ty === 'k' ? 1.05 : 0.85); } if (n < 8) b[n].w = 0; };
const V = T.Vector3, U = { uK: { value: null }, uT: { value: 0 }, uC: { value: new T.Vector4(0, 0, 0, 1e9) }, uB: { value: Array.from({ length: 8 }, () => new T.Vector4()) } }, S = 512, N = 7;
// 種類
const STONE = 1, WOOD = 2, METAL = 3, ROPE = 4, BONE = 5, CLAY = 6, ROCK = 7, CHAIN = 8, RAG = 9, STAIN = 10;
const FL = ([k, s]) => s.split(' ').map(h => { const c = new T.Color('#' + h), m = Math.max(c.r, 1e-6); return [+k, c.g / m, c.b / m]; });
const PAL = Object.entries({
  1: '9a9ca6 90929d a3a5ae 888a96 9698a3 5a5c68 6d6f7c 5c5e6e d2cfc4 d8d4c6 2c2d38 23242e 7c7e88 8d8775 7c7766 9a937e 6f6b5b 74775c 5d594b 4c493d 857f6d 938c79 7f7a69 8a8472 55504a 4a4638 9a917c d8c696 37291c 6b6656 77715f 807a66 8a7f62',
  2: '3e2818 3a2616 4a321e 7d5a34 6d4c2b 8a663c 5f4426 46311c 9a8256 8b744a a58c5c 7a5530 5a4022 6b4a2a 8a4a22 a8642c 4a331c 59422a 7a6038',
  3: '8a6a34 b08a3c 3a3024 4a4030 6e5a3a 5c4e38 7a6238 d9a441 e0b04a b8542c 77706a 9a978c 39352c', 4: 'a48a5c', 5: 'b5aa8a c2b795', 6: '7a4a30 633a25', 8: '3b3a36', 9: '8c2f22 34401f 5f5838 4a4436', 10: '2b2414 37401a 241a10'
}).flatMap(FL), PMIR = Object.entries({ 1: 'b4bccd a9b1c4 bec5d4 9fa8bd b0b8ca 6a7288 c8d2e8 cfd6e6 e8ecf6 8f98ae', 3: 'c8a860 5a4a30', 2: '33457e 2b3a6c' }).flatMap(FL).concat(PAL);
// 顏色有隨機明暗，但紅綠藍的比例不變，用比例去認
function kind(c, k) { const m = Math.max(c.r, 1e-6), g = c.g / m, b = c.b / m; let r = 0, e = 2e-3; for (const p of k === 'mirror' ? PMIR : PAL) { const d = Math.abs(p[1] - g) + Math.abs(p[2] - b); if (d < e) { e = d; r = p[0]; } } if (!r && Math.abs(g - 0.2077) < 0.004 && Math.abs(b - 0.1135) < 0.004) r = k === 'blight' ? RAG : STONE; return r; }
let P; export const loadSkin = () => P ??= (async () => {
  const i = new Image(); i.src = 'w/kit.webp?v=aa790628'; await i.decode(); const c = document.createElement('canvas'); c.width = S * N; c.height = S * 3; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const o = new Uint8Array(S * S * N * 4);
  for (let l = 0; l < N; l++) for (let k = 0; k < 3; k++) { const d = g.getImageData(l * S, k * S, S, S).data, b = l * S * S * 4; for (let q = 0; q < S * S * 4; q += 4) o[b + q + k] = d[q]; }
  for (let q = 3; q < o.length; q += 4) o[q] = 255; c.width = 1; const t = U.uK.value = new T.DataArrayTexture(o, S, S, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
})();
// ---- 著色器共用段 ----
const PARS = `uniform sampler2DArray uK; uniform sampler2D uKn; uniform vec3 uKg; uniform vec4 uKq,uKb[8];
float kSp=0.,kGl=18.; vec3 kSc=vec3(1.),kN=vec3(0.,0.,1.); vec2 kA,kB;
vec3 kh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float kv(vec2 p){return texture2D(uKn,p*.21).r;}
vec3 kt(vec2 p,vec2 a,vec2 b,float l){if(uKq.w>.5){float m=max(length(a),length(b))*.7;a=vec2(m,0.);b=vec2(0.,m);}vec3 t=textureGrad(uK,vec3(p,l),a,b).rgb;return vec3(t.r*2.,(t.g-.502)*2.,(.502-t.b)*2.);}
// 一塊石頭的一邊長 s 公尺；貼圖一張是 t 公尺。太長就在中間來回對摺，太薄就只取邊緣，磨損的邊永遠貼著真正的邊
void kf(float x,float s,float t,out float u,out float g){if(s<.45*t){g=1./(.45*t);if(x<s*.5)u=x*g;else{u=(s-x)*g;g=-g;}}else if(s<1.3*t){g=1./s;u=x*g;}else{g=1./t;float m=s-t,k=ceil(m/(.8*t)),A=m/(2.*k*t),q=(x-.5*t)/m;if(x<.5*t)u=x*g;else if(s-x<.5*t)u=1.-(s-x)*g;else{float f=2.*fract(q*k)-1.;u=.5+A*(1.-abs(f));if(f>0.)g=-g;}}}
// 一塊方石：w 塊內位置 0～1、cs 公尺大小、h 亂數
void kBlock(vec2 w,vec2 cs,vec3 h,vec2 a,vec2 b,float am,inout vec3 c){vec2 u,d;kf(w.x*cs.x,cs.x,1.1,u.x,d.x);kf(w.y*cs.y,cs.y,1.1,u.y,d.y);vec2 f=vec2(h.x>.5?-1.:1.,h.y>.5?-1.:1.);u=.5+(u-.5)*f;d*=f;float l=h.z<.42?0.:h.z<.84?1.:2.;if(max(cs.x,cs.y)>1.6)l=min(l,1.);
  vec3 t=kt(u,a*d,b*d,l);t.gb*=sign(d);
  if(max(cs.x,cs.y)>1.44&&uKq.w<.5){vec2 m=w*cs,e=min(m,cs-m);float q=smoothstep(.07,.30,min(e.x,e.y)),z=h.z*39.;mat2 R=mat2(cos(z),sin(z),-sin(z),cos(z))/1.35;vec3 g=kt(R*m+h.xy*9.,R*a,R*b,6.);g.gb=g.gb*R*1.35;t=mix(t,g,q);}   // 長石塊的中段另外取樣，看不出重複
  c*=mix(1.,t.r,am)*(.86+.28*fract(h.x*7.3))*mix(vec3(1.03,1.,.95),vec3(.97,1.,1.03),fract(h.y*5.7));kN.xy=t.gb;}
void kStone(vec2 p,vec2 hf,vec2 a,vec2 b,vec2 cell,float sd,inout vec3 c){vec2 s=2.*hf,n=max(vec2(1.),floor(s/cell+.42)),g=(p/s+.5)*n;if(n.x>1.5&&n.y>1.5)g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g);kBlock(g-id,s/n,kh(vec3(id+.5,sd*97.+13.)),a,b,uKg.x,c);}
void kWood(vec2 p,vec2 hf,vec2 a,vec2 b,float sd,float ed,inout vec3 c){float W=2.*hf.x,n=ed>.5?max(1.,floor(W/.46+.35)):1.,q=(p.x/W+.5)*n,id=clamp(floor(q),0.,n-1.),w=q-id,pw=W/n;vec3 h=kh(vec3(id+.5,sd*131.,3.7));vec2 k=vec2(1./.85,1./2.1);
  vec3 t=kt(p*k+h.xy*7.,a*k,b*k,3.);c*=mix(1.,t.r,.95)*(.84+.32*h.z);kN.xy=t.gb;
  if(ed>.5){float fw=length(a)+length(b),e=max(.022,fw),z=min(1.,.022/fw),x=min(w,1.-w)*pw,y=hf.y-abs(p.y),i=1.-smoothstep(0.,e,x),j=1.-smoothstep(0.,e,y);c*=1.-.6*max(i,j)*z;kN.x+=(w>.5?1.:-1.)*i*.7*z;kN.y+=sign(p.y)*j*.7*z;}}
void kEnd(vec2 p,vec2 hf,vec2 a,vec2 b,float sd,inout vec3 c){vec3 h=kh(vec3(sd*71.,5.3,9.1));vec2 q=p-(h.xy-.5)*hf*.9;float fw=length(a)+length(b),r=length(q)*(1.+.08*sin(atan(q.y,q.x)*3.+h.z*6.)),s=sin(r*190.)*clamp(1.-fw*50.,0.,1.);vec3 t=kt(p*1.6+h.xy,a*1.6,b*1.6,5.);c*=.60*(.9+.2*s)*mix(1.,t.r,.5);}
void kMetal(vec2 p,vec2 a,vec2 b,float sd,float e,inout vec3 c){vec3 h=kh(vec3(sd*53.,2.3,4.1));vec3 t=kt(p*1.15+h.xy*5.,a*1.15,b*1.15,4.);float fw=length(a)+length(b),j=(1.-smoothstep(0.,max(.03,fw),e))*min(1.,.03/fw);c*=mix(1.,t.r,.8)*(1.+.8*j)*(uKq.w>.5?1.:.72+.56*kv(p*1.1+h.xy*9.));kN.xy=t.gb*.9;kSc=mix(vec3(.9),c*5.,.75);kSp=.85+.8*j;kGl=30.;}
void kRock(vec2 p,vec2 a,vec2 b,float am,inout vec3 c){vec3 t=kt(p*.29,a*.29,b*.29,5.),s=kt(p*1.16+.37,a*1.16,b*1.16,5.);c*=mix(1.,t.r,am)*mix(1.,s.r,am*.55);kN.xy=t.gb*1.1+s.gb*.6;}
`;
const LAMB = PARS + T.ShaderChunk.lights_lambert_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `float im=max(irradiance.r,max(irradiance.g,irradiance.b))-3.;if(im>0.)irradiance*=(3.+im/(1.+im*.16))/(im+3.);   // 燈火貼著牆時不要整片過曝
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	if(kSp>0.&&im>-3.)reflectedLight.directSpecular+=irradiance*kSc*kSp*(.10+kGl*.012)*pow(saturate(dot(geometryNormal,normalize(directLight.direction+geometryViewDir))),kGl);`);
const NORM = `#include <normal_fragment_maps>
if(uSMp.w<.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),a_=cross(q1,normal),b_=cross(normal,q0),T_=a_*kA.x+b_*kB.x,B_=a_*kA.y+b_*kB.y;float d_=max(dot(T_,T_),dot(B_,B_));if(d_>0.){float s_=inversesqrt(d_);kN.xy*=uKg.z;normal=normalize(T_*s_*kN.x+B_*s_*kN.y+normal*sqrt(max(.12,1.-min(.88,dot(kN.xy,kN.xy)))));}}`;
const OUT = s => s.replace('reflectedLight.indirectDiffuse + totalEmissiveRadiance', 'reflectedLight.indirectDiffuse + reflectedLight.directSpecular + totalEmissiveRadiance');
const VP = `attribute vec4 kb; attribute float kk; uniform vec2 uKd; varying vec3 kP,kM; flat varying vec3 kH,kI;
`, VM = `#include <begin_vertex>
{mat4 M_=modelMatrix;float kd_=uKd.x;kI=vec3(0.,uKd.y,kb.w);
#ifdef USE_INSTANCING
M_=modelMatrix*instanceMatrix;if(kk>.5)kd_=kk;kI.y=fract(dot(instanceMatrix[3].xyz,vec3(.7131,1.317,.9173)));
#endif
vec3 s_=vec3(length(M_[0].xyz),length(M_[1].xyz),length(M_[2].xyz));kH=kb.xyz*s_;kP=position*s_;kM=normal;kI.x=kd_;
if(kb.w>.5&&kb.w<1.5){if(abs(normal.y)<.7){float r_=kH.x;kP=vec3((uv.x-.5)*6.28318*r_,position.y*s_.y,0.);kM=vec3(0.,0.,1.);kH=vec3(3.14159*r_,kH.y,0.);}else kI.z=2.;}}`;
const FM = `#include <color_fragment>
{vec3 c_=diffuseColor.rgb,P_=kP,H_=kH,A_=dFdx(kP),B_=dFdy(kP),m_=abs(kM);float k_=kI.x,s_=kI.z;int n_=m_.y>max(m_.x,m_.z)?1:m_.x>m_.z?0:2,x_=n_==0?2:0,y_=n_==1?2:1;bool e_=false;
if(k_>1.5&&k_<4.5){int l_=s_>.5&&s_<2.5?1:H_.x>=max(H_.y,H_.z)?0:H_.y>=H_.z?1:2;if(l_==n_)e_=true;else if(x_==l_){int t_=x_;x_=y_;y_=t_;}}
vec2 p_=vec2(P_[x_],P_[y_]),h_=vec2(H_[x_],H_[y_]);kA=vec2(A_[x_],A_[y_]);kB=vec2(B_[x_],B_[y_]);float ed_=s_<1.5?1.:0.;
if(k_>19.)c_*=.85+.3*kv(p_*7.);else if(k_<1.5){if(s_>1.5)kRock(p_*1.7,kA*1.7,kB*1.7,uKg.x*.8,c_);else kStone(p_,h_,kA,kB,vec2(1.6,1.05),kI.y,c_);kSp=.16;kGl=14.;}
else if(k_<2.5){if(e_)kEnd(p_,h_,kA,kB,kI.y,c_);else kWood(p_,h_,kA,kB,kI.y,ed_,c_);kSp=.07;kGl=10.;}
else if(k_<3.5)kMetal(p_,kA,kB,kI.y,s_>2.5?9.:s_>1.5?h_.x-length(p_):s_>.5?h_.y-abs(p_.y):min(h_.x-abs(p_.x),h_.y-abs(p_.y)),c_);
else if(k_<4.5){float f_=length(kA)+length(kB),t_=fract(p_.y*8.+p_.x/max(h_.x,.01)*.45),u_=sin(t_*3.1416);c_*=mix(.95,.35+.95*sqrt(u_),clamp(1.4-f_*9.,0.,1.));kN.y=-cos(t_*3.1416)*.6*clamp(1.4-f_*9.,0.,1.);}
else if(k_<5.5){c_*=.8+.4*kv(p_*26.+kI.y*40.);kSp=.18;kGl=16.;}
else if(k_<6.5){float r_=sin(P_.y*70.+sin(P_.y*23.)*2.);c_*=(.9+.1*r_)*(.72+.5*kv(p_*9.+kI.y*30.));kN.y=cos(P_.y*70.)*.12;kSp=.22;kGl=22.;}
else kRock(p_,kA,kB,uKg.x,c_);
if(uSMp.w>.5)kSp=0.;else if(uKg.y>0.&&k_<2.5){vec3 u_=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix)),w_=cameraPosition+vFogW;vec2 v_=abs(u_.y)>.6?w_.xz:vec2(w_.x*.83+w_.z*.56,w_.y);vec3 n_=texture2D(uKn,v_*.062).rgb;float g_=n_.r*.62+texture2D(uKn,v_.yx*.27+.3).g*.38,o_=smoothstep(.50,.74,g_+u_.y*.17-(k_>1.5?.07:0.))*uKg.y;c_=mix(c_,vec3(.040,.052,.012)*(.6+.9*g_),o_*.8);kSp*=1.-o_*.6;float wt_=smoothstep(.54,.74,n_.b);kSp+=wt_*.22;kGl+=wt_*16.;c_*=1.-.22*wt_;}
diffuseColor.rgb=c_;}`;
const FAR = `void main() {
#ifdef USE_FOG
if(uW<.5&&exp(-fogDensity*fogDensity*vFogDepth*vFogDepth)<.004){gl_FragColor=vec4(fogColor*.96,1.);return;}   // 完全被黑暗吃掉的地方不用再算
#endif`;
const BLOB = `{vec3 w_=cameraPosition+vFogW;float q_=1.;for(int i=0;i<8;i++){vec4 b=uKb[i];if(b.w<=0.)break;vec3 d=w_-b.xyz;q_*=1.-.74*smoothstep(b.w*1.3,b.w*.45,length(d.xz))*smoothstep(1.7,0.,abs(d.y+.05));}diffuseColor.rgb*=q_;kSp*=q_;}`;
export { PARS }; export const SKIN = { kn: L.uCN, k: U.uK, q: L.uSMp, b: U.uB };
export const patch = (o, vis) => { o.fragmentShader = OUT(o.fragmentShader.replace('void main() {', FAR).replace('#include <lights_lambert_pars_fragment>', LAMB).replace('#include <normal_fragment_maps>', NORM)); o.uniforms.uK = U.uK; o.uniforms.uKn = L.uCN; o.uniforms.uKq = L.uSMp; o.uniforms.uKb = U.uB; o.uniforms.uKg = vis; };
const bounds = g => { if (g.attributes.kb) return; g.computeBoundingBox(); const b = g.boundingBox, n = g.attributes.position.count, a = new Float32Array(n * 4), x = Math.max(-b.min.x, b.max.x), y = Math.max(-b.min.y, b.max.y), z = Math.max(-b.min.z, b.max.z), c = g.type === 'CylinderGeometry' && Math.abs(g.parameters.height - (b.max.y - b.min.y)) < 1e-3 && g.parameters.thetaLength > 6.2, s = g.type === 'BoxGeometry' ? 0 : c ? 1 : 3; for (let i = 0; i < n; i++) a.set([x, y, z, s], i * 4); g.setAttribute('kb', new T.BufferAttribute(a, 4)); };
const RD = new WeakMap(), round = g => { const p = g.parameters; if (!RD.has(g)) RD.set(g, g.type === 'CylinderGeometry' && p.radialSegments === 9 ? new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 16) : g.type === 'SphereGeometry' && p.widthSegments === 8 ? new T.SphereGeometry(p.radius, 14, 9) : g); return RD.get(g); };
let seq = 0;
function dress(m, k, vis) {
  if (m.map || m.userData.kit) return; m.userData.kit = 1; const d = { value: new T.Vector2(k, (seq = (seq + 0.3819) % 1)) }; m.userData.key = 'kit'; m.flatShading = false;
  m.onBeforeCompile = o => { patch(o, vis); o.uniforms.uKd = d; o.vertexShader = VP + o.vertexShader.replace('#include <begin_vertex>', VM); o.fragmentShader = 'uniform vec2 uKd;varying vec3 kP,kM;flat varying vec3 kH,kI;\n' + o.fragmentShader.replace('#include <color_fragment>', FM + BLOB); };
}
// ---- 岩壁與房間：原本程式畫的磚縫，換成一塊塊真的方石；露出來的地方是粗岩 ----
// 結霜：1 整間都是冰，2 離冰窖入口越近霜越厚
const FROST = n => `{float a_=${n > 1 ? 'smoothstep(26.,5.,distance(wp.xz,vec2(16.,38.)))*smoothstep(-27.,-30.,wp.y)' : '1.'};if(a_>0.){vec2 q_=abs(wn.y)>.5?wp.xz:vec2(wp.x+wp.z,wp.y);float n_=kv(q_*.55)*.55+kv(q_*1.9+7.)*.30+kv(q_*6.1)*.15,m_=smoothstep(.78-.62*a_,1.02-.50*a_,n_+.10*wn.y);float v_=1.-smoothstep(.0,.05,abs(kv(q_*.8+3.)-.5));vec3 i_=mix(vec3(.105,.185,.285),vec3(.40,.56,.70),smoothstep(.35,.95,n_))+v_*.10*vec3(.5,.8,1.);diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.62,.84,1.12),a_),i_,m_);}}`;
const DR = 'diffuseColor.rgb=ruin(diffuseColor.rgb);';
const ROOMC = `{vec3 an_=abs(wn),c_=vec3(.300,.276,.218);vec2 p_=an_.x>.5?wp.zy:an_.y>.5?wp.xz:wp.xy;vec3 a_=dFdx(wp),b_=dFdy(wp);kA=an_.x>.5?a_.zy:an_.y>.5?a_.xz:a_.xy;kB=an_.x>.5?b_.zy:an_.y>.5?b_.xz:b_.xy;vec2 cs=vec2(2.3,1.1),g=p_/cs;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g);kBlock(g-id,cs,kh(vec3(id+vec2(311.5,97.5),an_.x>.5?3.:an_.y>.5?7.:11.)),kA,kB,uKg.x,c_);kSp=.16;kGl=14.;diffuseColor.rgb=c_;}`;
const SHAFTC = o => { const m = o.fragmentShader.match(/vec2 o=[^;]+;/)[0]; return `{${m}float R_=wp.x>47.||wp.z>38.?16.:24.;vec2 q_=wp.xz-o;float r2=max(dot(q_,q_),1.);vec2 p_=vec2(atan(q_.y,q_.x)*R_,wp.y);vec3 a_=dFdx(wp),b_=dFdy(wp);kA=vec2(R_*(q_.x*a_.z-q_.y*a_.x)/r2,a_.y);kB=vec2(R_*(q_.x*b_.z-q_.y*b_.x)/r2,b_.y);
float C_=6.28318*R_,i_=1./C_,bw=C_/floor(C_/1.75);vec2 f1=vec2(5.*i_,.033),f2=vec2(23.*i_,.15),f3=vec2(13.*i_,.0045);vec3 n1=textureGrad(uKn,p_*f1,kA*f1,kB*f1).rgb;vec2 cs=vec2(bw,.88),g=p_/cs;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),ce=(id+.5)*cs;float mk=textureLod(uKn,ce*vec2(2.*i_,.0126)+vec2(.63,.3),0.).r+.25*(textureLod(uKn,ce*vec2(19.*i_,.126),0.).g-.5)+.10*(kh(vec3(id+400.,5.)).x-.5);
vec3 c_=diffuseColor.rgb;if(mk>.52){c_=vec3(.250,.236,.186);kBlock(g-id,cs,kh(vec3(id+400.5,2.)),kA,kB,1.,c_);c_*=.72+.5*smoothstep(.52,.70,mk);}else{float t=C_/floor(C_/3.4);vec2 u=p_*(3.4482/t)*vec2(1.,1.);kRock(u,kA,kB,1.,c_);c_*=1.12;}
float s_=uKq.w>.5?0.:smoothstep(.52,.80,textureGrad(uKn,p_*f3,kA*f3,kB*f3).r);c_=mix(c_,vec3(.034,.042,.016),s_*.62);c_*=.72+.55*n1.g;float g_=smoothstep(.56,.80,n1.r*.7+(uKq.w>.5?.15:textureGrad(uKn,p_*f2,kA*f2,kB*f2).r*.3));c_=mix(c_,vec3(.036,.050,.012),g_*uKg.y*.75);kSp=.10+.32*s_;kGl=13.+22.*s_;diffuseColor.rgb=c_;}`; };
function walls(m, shaft, vis) {
  if (m.userData.kit) return; m.userData.kit = 1; const f = m._obc, g = o => { f.call(m, o); patch(o, vis); o.fragmentShader = o.fragmentShader.replace(DR, (shaft ? SHAFTC(o) : ck ? ROOMC.replace('vec3(.300,.276,.218)', ck > 1 ? 'vec3(.360,.400,.500)' : 'vec3(.300,.292,.276)') : ROOMC) + (shaft ? '' : BLOB) + (m.userData.ice ? FROST(m.userData.ice) : '')); }; const ck = CK; m.onBeforeCompile = g; m.customProgramCacheKey = () => shaft ? 'kit-shaft' : 'kit-room' + ck + (m.vertexColors ? 'b' : '') + (m.userData.ice ? 'i' + m.userData.ice : '');
}
// ---- 鐵鍊：一環套一環 ----
const CH = `#include <color_fragment>
{vec3 m_=abs(kM);if(m_.y>.7)discard;float w_=m_.x>m_.z?kH.z:kH.x,x=(m_.x>m_.z?kP.z:kP.x)/w_*.05,y=kP.y,f_=length(vec2(dFdx(y),dFdy(y))),P=.128,r=.0145,q=m_.x>m_.z?0.:P,a=mod(y+q,2.*P)-P,b=mod(y+q+P,2.*P)-P;vec2 v=vec2(x,sign(a)*max(abs(a)-.046,0.));float l=length(v),d=l-.0355;vec2 n=vec2(0.);float h=-1.;
if(abs(d)<r&&abs(a)<.0965){h=sqrt(1.-d*d/r/r);n=v/max(l,1e-4)*d/r;}if(abs(b)<.0965&&abs(x)<r*1.15){float t=sqrt(max(0.,1.-x*x/r/r/1.33));if(t+.35>h){h=t;n=vec2(x/r/1.15,smoothstep(.07,.0965,abs(b))*sign(b)*.7);}}
if(f_<.03){if(h<0.)discard;}else{n*=0.;diffuseColor.rgb*=.55;}
kA=vec2(m_.x>m_.z?dFdx(kP.z):dFdx(kP.x),dFdx(y));kB=vec2(m_.x>m_.z?dFdy(kP.z):dFdy(kP.x),dFdy(y));kN.xy=n*.9;diffuseColor.rgb*=.75+.6*kv(vec2(x*90.,y*40.));kSc=vec3(.55,.50,.44);kSp=.9;kGl=24.;}`;
// ---- 破布：下緣撕碎、有摺子、微微飄動 ----
const RV = `#include <begin_vertex>
{mat4 M_=modelMatrix*instanceMatrix;vec3 s_=vec3(length(M_[0].xyz),length(M_[1].xyz),length(M_[2].xyz));float h_=dot(instanceMatrix[3].xyz,vec3(.713,1.317,.917)),d_=.5-position.y;kP=vec3(position.x*s_.x,d_*s_.y,h_);kH=vec3(s_.x*.5,s_.y,0.);
float w_=sin(position.x*s_.x*9.+h_*5.)*.035*(.35+d_)+sin(uT*1.3+h_*9.+d_*3.)*.05*d_*d_+sin(uT*2.1+h_*4.+position.x*5.)*.018*d_;transformed.z+=w_/s_.z;}`;
const RF = `#include <color_fragment>
{float x=kP.x,y=kP.y,h=kP.z*7.,L_=kH.y,j=kv(vec2(x*7.+h,h))*.55+kv(vec2(x*23.+h,h*2.))*.3+kv(vec2(x*61.,h))*.15,e=y/L_+(j-.5)*min(.55,.42/L_*.9),s=kH.x-abs(x)-.05*kv(vec2(y*9.+h,3.));if(e>.93||s<0.||(kv(vec2(x*6.+h,y*5.))>.86&&y>.1))discard;
float f=length(vec2(dFdx(x),dFdx(y)))+length(vec2(dFdy(x),dFdy(y))),w=clamp(1.-f*70.,0.,1.);diffuseColor.rgb*=(.62+.62*kv(vec2(x*2.2+h,y*1.7)))*(1.+.22*w*(sin(x*420.)*.5+sin(y*420.)*.5))*mix(1.,.55,smoothstep(.72,.95,e));kA=vec2(dFdx(x),-dFdx(y));kB=vec2(dFdy(x),-dFdy(y));kN.x=cos(x*9.+kP.z*5.)*.42+(kv(vec2(x*14.+h,y*2.))-.5)*.5;}`;
// ---- 水漬與苔斑：不規則的邊，濕的地方會反光 ----
const SF = `#include <color_fragment>
{float h=kI.y*50.,a=atan(kP.z,kP.x),r=length(kP.xz/kH.xz),n=(kv(vec2(cos(a),sin(a))*2.2+h)*.6+kv(vec2(cos(a),sin(a))*6.+h)*.4-.5)*.55,e=1.-smoothstep(.62,.80,r+n*r);bool g=diffuseColor.g>diffuseColor.r;float t=kv(kP.xz*17.+h)*.6+kv(kP.xz*43.+h)*.4;if(g){e*=smoothstep(.18,.62,t+(1.-r)*.45);diffuseColor.rgb*=.7+1.1*t;kN.xy=(vec2(t,kv(kP.zx*43.))-.5)*.9;}else{diffuseColor.rgb*=.42;kSp=1.1;kGl=90.;kSc=vec3(1.);kN.xy=(vec2(kv(kP.xz*5.+h),kv(kP.zx*5.))-.5)*.08;}
kA=vec2(dFdx(kP.x),dFdx(kP.z));kB=vec2(dFdy(kP.x),dFdy(kP.z));diffuseColor.a*=e*(g?.95:.86);if(e<.02)discard;}`;
const special = (k, vis) => { const m = new T.MeshLambertMaterial({ color: 0xffffff, side: k === RAG ? T.DoubleSide : T.FrontSide, transparent: k === STAIN, depthWrite: k !== STAIN, polygonOffset: k === STAIN, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), d = { value: new T.Vector2(k, 0) }; m.userData.kit = 1; m.userData.key = 'kit' + k; const rag = k === RAG, code = k === CHAIN ? CH : rag ? RF : SF;
  m.onBeforeCompile = o => { patch(o, vis); o.uniforms.uKd = d; o.uniforms.uT = U.uT; o.vertexShader = (rag ? 'uniform float uT;' : '') + VP + o.vertexShader.replace('#include <begin_vertex>', rag ? RV : VM); o.fragmentShader = 'varying vec3 kP,kM;flat varying vec3 kH,kI;\n' + o.fragmentShader.replace('#include <color_fragment>', code); }; return m; };
// ---- 火焰：面向鏡頭的一片，用雲的雜訊往上捲；外圈帶一點光暈 ----
const flameM = fog => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uT: U.uT, uC: U.uC, uCN: L.uCN, uD: { value: fog } }, vertexShader: `attribute vec4 a;uniform float uT;uniform vec4 uC;varying vec2 u;varying vec3 vq;
  void main(){vec3 c=(modelMatrix*vec4(a.xyz,1.)).xyz,d=cameraPosition-c;d.y=0.;vec3 r=normalize(vec3(d.z,0.,-d.x)+1e-5);float s=abs(a.w);u=position.xy;vq=vec3(fract(a.x*3.7+a.z*5.3),s,length(cameraPosition-c));vec3 p=c+(r*position.x+vec3(0.,position.y,0.))*s*2.2+normalize(cameraPosition-c)*s*.25;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(uC.w<1e8&&(distance(a.xz,uC.xz)>uC.w||abs(a.y-uC.y)>9.))gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: `uniform float uT,uD;uniform sampler2D uCN;varying vec2 u;varying vec3 vq;${RAW}
  void main(){float h=vq.x,t=uT*(.92+h*.25);vec2 q=vec2(u.x*1.9,(u.y+.5)*2.1-.32);float n=texture2D(uCN,vec2(q.x*.30+h,q.y*.17-t*.23+h*3.)).r*.62+texture2D(uCN,vec2(q.x*.75+h*5.,q.y*.40-t*.55)).g*.38;
  float c=max(0.,1.-16.*pow(max(0.,length(q*vec2(1.8+q.y*1.5,.75))-n*max(0.,q.y+.25)),1.2)),k=clamp(n*c*max(0.,1.5-pow(max(q.y,0.)*.82,4.)),0.,1.),g=exp(-dot(u,u)*11.)*(1.-smoothstep(.30,.5,length(u)))*(.9+.1*sin(uT*11.+h*40.));
  vec3 o=vec3(1.55*k,1.35*k*k*k+.10*k,.9*pow(k,6.));gl_FragColor=vec4((glowOut(o)*1.12+glowOut(vec3(1.,.42,.10))*g*.055)*exp(-uD*uD*vq.z*vq.z),1.);}` });
const QUAD = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
// 一批火焰；put(第幾個, x, y, z, 大小)，大小 0 就是熄滅
export function flames(n, fog) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', QUAD.attributes.position); g.setIndex(QUAD.index); const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('a', a); g.instanceCount = n; const m = new T.Mesh(g, flameM(fog)); m.frustumCulled = false; m.renderOrder = 3; m.name = 'flame'; m.onBeforeRender = () => { U.uT.value = performance.now() / 1000 % 3600; };
  m.put = (i, x, y, z, s) => { if (a.array[i * 4 + 3] === Math.fround(s) && a.array[i * 4 + 1] === Math.fround(y)) return; a.array.set([x, y, z, s], i * 4); a.needsUpdate = true; }; return m;
}
// ---- 毒沼與焦油：會流動的表面，靠近時映出提燈的光 ----
const MUD = tar => `varying vec2 u;varying vec3 w;uniform float t,L;uniform vec3 pp;uniform sampler2D uCN;uniform vec4 uSMp;vec2 q;
vec3 F(vec2 p){float f=texture2D(uCN,(p+q)*.045+vec2(t*.0030,-t*.0022)).r*.62+texture2D(uCN,(p+q*1.4)*.15-vec2(t*.0026,t*.0020)).g*.38,d=texture2D(uCN,p*.55+q*.03).b*.6+texture2D(uCN,p*1.35).r*.4;f+=(d-.5)*.20;float m=smoothstep(${tar ? '.64,.78' : '.47,.54'},f);return vec3(f,d,m*(.30+d*.55)+texture2D(uCN,(p+q)*.09+t*.006).b*.16*(1.-m));}
void main(){q=(vec2(texture2D(uCN,u*.021+t*.0016).r,texture2D(uCN,u.yx*.021-t*.0013).g)-.5)*7.;vec3 l=pp+vec3(0.,1.6,0.)-w,v=cameraPosition-w;float e=.07,ds=length(v),d=length(l);v/=ds;l/=d;vec3 a=F(u),ax=a,az=a;if(uSMp.w<.5){ax=F(u+vec2(e,0.));az=F(u+vec2(0.,e));}float m=smoothstep(${tar ? '.64,.78' : '.47,.54'},a.x),fd=1./(1.+ds*.05);vec3 n=normalize(vec3((a.z-ax.z)*2.4*fd,1.,(a.z-az.z)*2.4*fd));
vec3 c=mix(${tar ? 'vec3(.013,.010,.008),mix(vec3(.020,.015,.010),vec3(.038,.029,.019),a.y)' : 'vec3(.036,.044,.007),mix(vec3(.070,.080,.010),vec3(.215,.215,.034),a.y)'},m);c+=(1.-smoothstep(0.,.045,abs(a.x-${tar ? '.71' : '.505'})))*${tar ? 'vec3(.008,.006,.004)' : 'vec3(.085,.092,.018)'};
vec2 k=u*.9,i=floor(k);k=fract(k)-.5;float r=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5),s=fract(t*(.10+.12*r)+r*7.),b=length(k-(vec2(fract(r*13.),fract(r*29.))-.5)*.6),z=.03+.09*r,o=step(.55,r)*smoothstep(0.,.1,s)*smoothstep(1.,.93,s)*smoothstep(z*s+.012,z*s,b);c=mix(c,c*1.8+${tar ? '.01' : 'vec3(.035,.038,.006)'},o);n=normalize(mix(n,vec3(k.x*4.,1.,k.y*4.),o*.6));m*=1.-o;
float at=1./(1.+d*d*.09)*smoothstep(15.,4.,d),g=max(dot(n,normalize(l+v)),0.),f=pow(1.-max(dot(n,v),0.),4.);
c=c*(L*1.5+max(dot(n,l),0.)*at*2.1*vec3(1.,.86,.62))+vec3(1.,.72,.38)*at*mix(pow(g,120.)*1.5+pow(g,18.)*.14,pow(g,16.)*.07,m)+${tar ? 'vec3(.010,.008,.005)' : 'vec3(.016,.019,.005)'}*f*(1.-m);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
// ---- 套到整個關卡 ----
let CK = 0; export function skin(d, k) { CK = k === 'castle' ? 1 : k === 'mirror' ? 2 : 0;
  const sc = d.scene, vis = { value: k === 'blight' ? new V(1, 0.85, 1) : new V(0.8, 0, 0.9) }, C = new T.Color(), M = new T.Matrix4(), sp = {}, cone = [], all = []; sc.traverse(o => { if (o.isMesh) all.push(o); }); const add = [], plane = new T.PlaneGeometry(1, 1, 8, 7), flat = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); flat.setAttribute('kb', new T.BufferAttribute(new Float32Array(16).map((v, i) => i % 4 < 3 ? 1 : 3), 4));
  for (const o of all) {
    if (o.isInstancedMesh && o.instanceColor && o.geometry.attributes.position.count < 200) {
      const g0 = round(o.geometry); bounds(g0); const g = new T.BufferGeometry(); g.type = g0.type; for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.setIndex(g0.index); const n = o.count, ks = new Float32Array(n), X = { [CHAIN]: [], [RAG]: [], [STAIN]: [] }, box = g0.type === 'BoxGeometry', stay = [];
      for (let i = 0; i < n; i++) { o.getColorAt(i, C); let q = kind(C, k); if (q === RAG && !box || q === CHAIN && !box || q === STAIN && g0.type !== 'CylinderGeometry') q = 0; if (X[q]) X[q].push(i); else { ks[stay.length] = q || 20; stay.push(i); } }
      const ch = d.chunks.find(c => c.m === o); for (const q of [CHAIN, RAG, STAIN]) { const l = X[q]; if (!l.length) continue; const m = new T.InstancedMesh(q === CHAIN ? g0 : q === RAG ? plane : flat, sp[q] ??= special(q, vis), l.length); l.forEach((i, j) => { o.getMatrixAt(i, M); o.getColorAt(i, C); if (q === RAG) { const e = M.elements, sx = Math.hypot(e[0], e[1], e[2]), sz = Math.hypot(e[8], e[9], e[10]); if (sx < sz) { const t = e.slice(); for (let a = 0; a < 3; a++) { e[a] = t[8 + a]; e[8 + a] = -t[a]; } } for (let a = 8; a < 11; a++) e[a] /= Math.min(sx, sz); } if (q === STAIN) M.elements[13] += 0.012; m.setMatrixAt(j, M); m.setColorAt(j, C); }); m.receiveShadow = true; m.castShadow = q === RAG; m.computeBoundingSphere(); if (q === RAG) m.boundingSphere.radius += 1; if (q === STAIN) m.renderOrder = 1; add.push(m); if (ch) d.chunks.push({ ...ch, m }); }
      if (stay.length < n) { const cm = new Float32Array(16), im = o.instanceMatrix.array, ic = o.instanceColor.array; stay.forEach((i, j) => { if (i === j) return; cm.set(im.subarray(i * 16, i * 16 + 16)); im.set(cm, j * 16); ic[j * 3] = ic[i * 3]; ic[j * 3 + 1] = ic[i * 3 + 1]; ic[j * 3 + 2] = ic[i * 3 + 2]; }); o.count = stay.length; } if (!stay.length) o.visible = false;
      g.setAttribute('kk', new T.InstancedBufferAttribute(ks, 1)); o.geometry = g; dress(o.material, STONE, vis); continue;
    }
    for (const m of [].concat(o.material)) {
      if (m.isMeshLambertMaterial) {
        if (m.map || m.emissive.r > 0) continue; if (m.userData.kit) { if (m._obc && (m === d.rockM || m.side === T.BackSide)) o.renderOrder = 1; bounds(o.geometry); continue; } if (m._obc) { if (m === d.rockM) walls(m, 1, vis); else if (m.side === T.BackSide || CK && m.userData.wall) walls(m, 0, vis); if (m.userData.kit) o.renderOrder = 1; continue; }
        let q = kind(m.color, k); if (q > ROCK) q = q === RAG ? 0 : STONE; if (o.geometry.type === 'IcosahedronGeometry') q = ROCK; if (!q) continue; bounds(o.geometry); dress(m, q, vis);
      }
      else if (m.isMeshBasicMaterial && o.geometry.type === 'ConeGeometry') cone.push(o);
      else if (m.isShaderMaterial && m.uniforms.pp && m.uniforms.L && !m.userData.kit) { m.userData.kit = 1; o.renderOrder = 1; m.uniforms.uCN = L.uCN; m.uniforms.uSMp = L.uSMp; m.fragmentShader = k === 'prison' ? MUD(true).replace('vec3(.013,.010,.008),mix(vec3(.020,.015,.010),vec3(.038,.029,.019),a.y)', 'mix(vec3(.030,.062,.060),vec3(.055,.105,.098),a.y),mix(vec3(.060,.115,.105),vec3(.130,.215,.195),a.y)') : MUD(k !== 'blight'); m.needsUpdate = true; }
      else if (m.isMeshBasicMaterial && o.geometry.type === 'SphereGeometry' && !o.isInstancedMesh && !m.userData.kit) { m.userData.kit = 1; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float kq;').replace('#include <project_vertex>', '#include <project_vertex>\nkq=abs(dot(normalize(normalMatrix*normal),normalize(mvPosition.xyz)));'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float kq;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=diffuseColor.rgb*mix(.35,1.25,kq)+pow(kq,18.)*.35;'); }; }
      else if (m.isMeshBasicMaterial && o.isInstancedMesh && !m.userData.kit) { m.userData.kit = 1; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float kq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkq=position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float kq;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(1.7,.35,smoothstep(.0,1.,kq));'); }; }
    }
  }
  // 火焰：把三角錐藏起來，換成一片片火；火把加鐵籠，營火圍一圈石頭
  const big = cone.filter(o => o.material.color.g > 0.35), tor = cone.filter(o => !big.includes(o)); for (const [l, s, f] of [[big, 0.98, 0.012], [tor, 0.46, 0.042]]) { if (!l.length) continue; const m = flames(l.length, f); l.forEach((o, i) => { m.put(i, o.position.x, o.position.y + (s > 0.6 ? 0.45 : 0.35), o.position.z, s); o.visible = false; o.material.visible = false; }); add.push(m); }
  const Q = new T.Quaternion(), E = new T.Euler(), v3 = new V(), s3 = new V(), inst = (g, q, c, l) => { if (!l.length) return; bounds(g); const m = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: c }), l.length); l.forEach((a, i) => m.setMatrixAt(i, M.compose(v3.set(a[0], a[1], a[2]), Q.setFromEuler(E.set(a[6] || 0, a[7] || 0, 0)), s3.set(a[3], a[4], a[5])))); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; dress(m.material, q, vis); add.push(m); };
  inst(new T.CylinderGeometry(1, 0.62, 1, 8), METAL, 0x5c4e38, tor.map(o => [o.position.x, o.position.y - 0.17, o.position.z, 0.115, 0.17, 0.115])); inst(new T.IcosahedronGeometry(1, 1), ROCK, 0x6f6b5b, big.flatMap((o, i) => Array.from({ length: 11 }, (_, j) => { const a = j * 0.5712 + i, r = 0.62 + 0.03 * Math.sin(j * 5.1 + i), s = 0.115 + 0.03 * Math.sin(j * 3.7 + i * 2); return [o.position.x + Math.cos(a) * r, o.position.y - 0.65 + s * 0.42, o.position.z + Math.sin(a) * r, s * 1.25, s * 0.85, s, j, j * 1.7]; })));
  for (const m of add) sc.add(m);
}
