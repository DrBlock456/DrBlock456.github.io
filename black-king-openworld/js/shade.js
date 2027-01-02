// 光影：所有材質共用的太陽、天光、陰影、雲影、遠近霧色。改的是 three 的著色器片段，各處材質不用另外接線
import * as T from './three.js?v=cea3a534';
export const L = {                              // 共用的著色器參數
  uW: { value: 1 },                             // 1＝大世界、0＝箱庭或虛界（用原本的打光）
  uSunW: { value: new T.Vector3(0, 1, 0) },     // 光源方向（夜裡是月亮）
  uSunC: { value: new T.Color() }, uSkyC: { value: new T.Color() }, uGndC: { value: new T.Color() }, uLamp: { value: new T.Vector4() },
  uFogA: { value: new T.Color() }, uFogB: { value: new T.Color() }, uFogG: { value: new T.Vector4(0.0016, 0.02, 0, 0) }, // 霧：遠方色、逆光色、[濃度, 隨高度變薄, 基準高, 谷霧]
  uAir: { value: new T.Vector3(0.72, 1, 1.42) },   // 大氣透視：紅、綠、藍各自被空氣吃掉多快。藍光散得最快，所以中距離偏藍、最遠才融進天色
  uSM: { value: null }, uSMx: { value: new T.Matrix4() }, uPl: { value: new T.Vector4(0, -99, 0, 0.7) }, uSMp: { value: new T.Vector4(1 / 2048, 0.05, 1, 0) },          // 近處陰影：深度圖、矩陣、[一格, 偏移, 開關, 省電]
  uFS: { value: null }, uFSr: { value: new T.Vector4() }, uAO: { value: null },                                          // 遠處陰影：影子頂端的高度；天空露出多少
  uCN: { value: null }, uCl: { value: new T.Vector4(0, 0, 0.5, 1) },                                                      // 雲的雜訊、[飄移 x, z, 雲量, 雲影深淺]
  uTone: { value: new T.Vector2(1, 1.15) }
}; L.uSunF = L.uSunW; L.uToneD = L.uTone;
const DECL = `
uniform highp sampler2DShadow uSM; uniform mat4 uSMx; uniform vec4 uSMp,uPl; uniform sampler2D uFS; uniform vec4 uFSr; uniform sampler2D uAO; uniform sampler2D uCN; uniform vec4 uCl; uniform vec3 uSunW;
float cloudSh(vec3 p){vec2 q=(p.xz-uSunW.xz/max(uSunW.y,.2)*(p.y-60.))*.00125+uCl.xy;float n=texture2D(uCN,q).r*.62+texture2D(uCN,q*2.7+.31).r*.38;return 1.-uCl.w*smoothstep(1.-uCl.z,1.22-uCl.z,n);}
vec4 landAt(vec2 p){return texture2D(uFS,(p-uFSr.xy)*uFSr.zw);}
float skyVis(vec2 p){return texture2D(uAO,(p-uFSr.xy)*uFSr.zw).r;}
float nearSh(vec3 p,vec3 n,float ndl,out float k){vec3 s=(uSMx*vec4(p+n*uSMp.y*(1.6-ndl),1.)).xyz;vec2 e=abs(s.xy-.5)*2.;k=(1.-smoothstep(.84,.97,max(e.x,e.y)))*uSMp.z*step(s.z,1.);if(k<=0.)return 1.;
  float t=uSMp.x,z=s.z-.00006;
#ifdef SH_LITE
  return (texture(uSM,vec3(s.xy+vec2(-.6,.35)*t,z))+texture(uSM,vec3(s.xy+vec2(.6,-.35)*t,z)))*.5;
#else
  if(uSMp.w<-.5){ // 超高：擋住光的東西越遠，影子邊緣越柔
   float a=0.,b=0.;for(int i=0;i<5;i++){float g=float(i)*2.513,R=i==0?0.:5.5;vec2 o=s.xy+vec2(cos(g),sin(g))*R*t;a+=texture(uSM,vec3(o,z-.005));b+=texture(uSM,vec3(o,z-.030));}
   float R=1.1+2.3*(1.-a*.2)+4.2*(1.-b*.2),q=0.;for(int i=0;i<14;i++){float g=float(i)*2.399963,r=sqrt((float(i)+.5)/14.)*R;q+=texture(uSM,vec3(s.xy+vec2(cos(g),sin(g))*r*t,z-.00004*R));}return q/14.;}
  if(uSMp.w>.5)return (texture(uSM,vec3(s.xy+vec2(-.6,.35)*t,z))+texture(uSM,vec3(s.xy+vec2(.6,-.35)*t,z)))*.5;
  return texture(uSM,vec3(s.xy,z))*.24+(texture(uSM,vec3(s.xy+vec2(1.5,.5)*t,z))+texture(uSM,vec3(s.xy+vec2(-.5,1.5)*t,z))+texture(uSM,vec3(s.xy+vec2(-1.5,-.5)*t,z))+texture(uSM,vec3(s.xy+vec2(.5,-1.5)*t,z)))*.19;
#endif
}
// 太陽照得到多少：雲影 × 山影 × 近處的樹影屋影；g＝1 表示地面（遠處要算樹影）
float sunVis(vec3 p,vec3 n,float g,float recv){float k=0.,ndl=max(dot(n,uSunW),0.),a=recv>.5?nearSh(p,n,ndl,k):1.;vec4 f=landAt(p.xz);float w=.35+f.b*3.5;float r=smoothstep(-w,w,p.y+.15-f.r);float q=mix(r,min(r,smoothstep(-.9-w*.4,.5+w*.4,p.y+.1-f.g)),g);
  if(uSMp.z<.5&&g>.5){vec3 d=p-uPl.xyz;q*=1.-.7*smoothstep(1.,.35,length(d.xz+uSunW.xz*.3)/uPl.w)*smoothstep(1.8,.3,abs(d.y));} // 沒開陰影時，腳下補一塊
  return cloudSh(p)*mix(q,min(r,a),k);}
`;
export const LIGHT_GLSL = DECL;
export const withL = sh => { for (const k in L) sh.uniforms[k] = L[k]; };
// 每一種內建材質都自動拿到共用參數；材質自己的 onBeforeCompile 照舊會跑
const MP = T.Material.prototype;
Object.defineProperty(MP, 'onBeforeCompile', { configurable: true, get() { const f = this._obc, me = this; if (this.isShaderMaterial) return f || (() => { }); return this._wrap ??= function (sh, ren) { withL(sh); f?.call(me, sh, ren); }; }, set(f) { this._obc = f; this._wrap = undefined; } });
MP.customProgramCacheKey = function () { return (this._obc ? this._obc.toString() : '') + (this.userData.key || ''); };

// ---- 色調曲線：暗部扎實、中間調自然、亮部柔和地收掉 ----
const C = T.ShaderChunk;
export const FILMIC = `
uniform vec2 uTone; // 曝光、暗部收緊
vec3 filmic(vec3 x){x=max(x*uTone.x,0.);const float m=.24,l=.36;float S0=m+(1.-m)*l,CP=-1./(1.-S0);
  vec3 w0=1.-smoothstep(0.,m,x),w2=step(S0,x),w1=1.-w0-w2;return m*pow(x/m,vec3(uTone.y))*w0+x*w1+(1.-(1.-S0)*exp(CP*(x-S0)))*w2;}
`;
// ---- 霧：越遠越融進天色，朝太陽的方向偏暖；谷地比山頂濃。天空的地平線用同一個公式，接縫才看不出來 ----
export const FOG_GLSL = `
uniform vec3 uFogA,uFogB,uSunF,uAir; uniform vec4 uFogG;
vec3 fogCol(vec3 v){float s=max(dot(v,uSunF),0.);return mix(uFogA,uFogB,clamp(pow(s,4.)*.55+pow(s,24.)*.45,0.,1.));}
float airOD(vec3 d,float cy){float l=length(d),t=d.y*uFogG.y,u=abs(t)>1e-3?(1.-exp(-t))/t:1.,e=l*.00128;e*=e*e;return uFogG.x*l*smoothstep(8.,190.,l)+uFogG.w*l*exp(-max(cy-uFogG.z,0.)*uFogG.y)*u*smoothstep(0.,75.,l)+e*e;}
float fogAmt(vec3 d,float cy){return 1.-exp(-airOD(d,cy));}
// 空氣本身的光：薄的時候偏藍，厚到底就是地平線的顏色
vec3 airMix(vec3 c,vec3 f,vec3 d,float cy){float o=airOD(d,cy);vec3 t=exp(-o*uAir);return c*t+f*mix(vec3(.84,.95,1.10),vec3(1.),1.-exp(-o*1.6))*(1.-t);}
`;
const OUTS = `
#define OUTSRGB (linearToOutputTexel(vec4(.5)).r>.6)
`;
// 特效的顏色原本是直接寫到螢幕上的；底片是線性的，要換算回去。會發光的多給一點亮度，後製才暈得開
export const RAW = `${OUTS}vec3 rawOut(vec3 c){return OUTSRGB?c:pow(max(c,0.),vec3(2.2));}
vec3 glowOut(vec3 c){return OUTSRGB?c:pow(max(c,0.),vec3(1.9))*1.9;}
`;
C.fog_pars_vertex = `#ifdef USE_FOG
varying float vFogDepth; varying vec3 vFogW;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
vFogDepth=-mvPosition.z; vFogW=mvPosition.xyz*mat3(viewMatrix);
#endif`;
C.fog_pars_fragment = `uniform float uW;
#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity;
${OUTS}${FILMIC}${FOG_GLSL}
vec3 outFog(vec3 c){vec3 f=fogCol(normalize(vFogW));if(OUTSRGB)f=linearToOutputTexel(vec4(filmic(f),1.)).rgb;return airMix(c,f,vFogW,cameraPosition.y);}
#endif`;
// 箱庭：藍色的夜霧也分層，黑漆漆的地牢照舊
C.fog_fragment = `#ifdef USE_FOG
if(uW<.5){vec3 ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*mix(vec3(1.),vec3(.70,1.,1.45),smoothstep(.006,.03,fogColor.b-fogColor.r)));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff*.96);}else gl_FragColor.rgb=outFog(gl_FragColor.rgb);
#endif`;
// 不走後製時（低畫質）直接在材質裡套同一條曲線
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/, 'uniform vec2 uToneD; vec3 CustomToneMapping(vec3 x){x=max(x*uToneD.x,0.);const float m=.24,l=.36;float S0=m+(1.-m)*l,CP=-1./(1.-S0);vec3 w0=1.-smoothstep(0.,m,x),w2=step(S0,x),w1=1.-w0-w2;return m*pow(x/m,vec3(uToneD.y))*w0+x*w1+(1.-(1.-S0)*exp(CP*(x-S0)))*w2;}');

// ---- 打光 ----
C.shadowmap_pars_fragment = `#ifdef USE_FOG
${DECL}
#endif
` + C.shadowmap_pars_fragment;
// 大世界：日光用自己的陰影；天光依朝向分上下，低處和林下比較暗
C.lights_fragment_begin = C.lights_fragment_begin
  .replace('IncidentLight directLight;', `IncidentLight directLight;
#ifdef USE_FOG
vec3 wPos_=cameraPosition+vFogW, wNor_=inverseTransformDirection(normal,viewMatrix); float sunV_=1., aoV_=1.;
if(uW>.5){
#ifdef GROUND
  sunV_=sunVis(wPos_,wNor_,1.,1.); aoV_=ao_.r;
#else
  float recv_=0.;
  #ifdef USE_SHADOWMAP
  recv_=receiveShadow?1.:0.;
  #endif
  sunV_=sunVis(wPos_,wNor_,0.,recv_);
  #if !defined( LEAFY ) && !defined( FLAT_SHADED )
  sunV_*=smoothstep(0.,.15,dot(inverseTransformDirection(normalize(vNormal)*(gl_FrontFacing?1.:-1.),viewMatrix),uSunW));   // 面本身背對太陽就不吃日光，免得凹凸紋理把假陰影的條紋帶出來
  #endif
  aoV_=mix(skyVis(wPos_.xz+wNor_.xz*2.2),1.,smoothstep(.5,9.,wPos_.y-landAt(wPos_.xz).a));
#endif
}
#endif`)
  .replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/, m => `
#ifdef USE_FOG
if(uW>.5)directLight.color*=sunV_;else
#endif
${m}`)
  .replace(/(getDirectionalLightInfo\( directionalLight, directLight \);)/, `$1
#if defined( USE_FOG ) && !( defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS ) )
if(uW>.5)directLight.color*=sunV_;
#endif`);
C.lights_fragment_end = `#if defined( USE_FOG ) && defined( RE_IndirectDiffuse )
if(uW>.5){
irradiance*=.90+.40*dot(wNor_,normalize(vec3(uSunW.z,.42,-uSunW.x)));   // 天光從側面稍微強一點，背光的岩壁和牆面才看得出起伏
#ifdef GROUND
irradiance*=mix(.34+.66*aoV_,.92+.34*aoV_,st);
#else
irradiance*=.50+.50*aoV_;
#endif
}
#endif
` + C.lights_fragment_end;
