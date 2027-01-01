// 永夜之都的材質：跟其他地城用同一套石塊、木頭、金屬、岩石貼圖，再加上髒污流痕、濕石板的倒影、瓦片和玻璃
import * as T from '../three.js?v=5f56d1f4';
import { PARS, patch, SKIN } from '../skin.js?v=5f56d1f4';
export const ENV = { uSky: { value: null }, uNt: { value: 0 } };
const vis = { value: new T.Vector3(1, 0, 1.15) };
const HEAD = `uniform sampler2D uSky;uniform float uNt;float nWet=0.,nRf=0.;vec3 nRc=vec3(1.);
vec3 nSky(vec3 d){return textureLod(uSky,vec2(atan(d.z,d.x)/6.28318+.5,asin(clamp(d.y,-1.,1.))/3.14159+.5),0.).rgb;}
void nTex(vec2 p,float s,float l,float am,inout vec3 c){vec3 t=kt(p*s,kA*s,kB*s,l);c*=mix(1.,t.r,am);kN.xy+=t.gb;}
`;
// 每種材質一段：p_＝公尺單位的貼圖位置（沿著面走）、w_＝世界位置、n_＝面的方向
const SEG = {
  // 砌石牆：一塊一塊真的方石，每排高低、寬窄都不一樣；雨水沿牆流下的黑痕
  wall: `vec2 cs_=vec2(1.42,.70);float bg_=floor(p_.y/4.9);vec2 q_=p_+vec2(bg_*.63,0.);float rw_=fract(bg_*.618);cs_=rw_<.34?vec2(1.42,.70):rw_<.67?vec2(1.12,.49):vec2(1.75,.98);vec2 g_=q_/cs_;g_.x+=.5*mod(floor(g_.y),2.)+.21*fract(floor(g_.y)*.754);vec2 id_=floor(g_);kBlock(g_-id_,cs_,kh(vec3(id_+vec2(211.5,97.5),3.)),kA,kB,.85,c_);c_*=.80+.42*fract(kh(vec3(id_+9.5,3.)).x*5.);{vec2 e_=min(g_-id_,1.-g_+id_)*cs_;float f_=length(kA)+length(kB),j_=1.-smoothstep(.012,.012+max(.045,f_*.8),min(e_.x,e_.y));c_*=1.-.62*j_*min(1.,.075/max(f_,.001));}
c_*=.62+.76*smoothstep(.2,.85,n1_.r*.7+n2_.g*.3);float st_=smoothstep(.50,.78,texture2D(uKn,vec2((w_.x+w_.z)*.31,w_.y*.017)).r*.75+n1_.b*.3)*(1.-abs(n_.y));c_=mix(c_,c_*vec3(.36,.40,.46),st_*.85);nWet=st_*.16;kN.xy*=.8;kSp=.10+.07*st_;kGl=12.+4.*st_;`,
  // 雕花石條、柱子、石像：細緻的整塊石頭，邊上風化，接縫很細
  trim: `kA=wa_;kB=wb_;nTex(wq_+3.1,.62,6.,.50,c_);kN.xy*=.42;{vec3 k_=kt(wq_*.23+.4,kA*.23,kB*.23,5.);c_*=mix(1.,k_.r,.42);kN.xy+=k_.gb*.22;}
if(abs(n_.y)<.25){float y_=mod(w_.y+.35*floor((w_.x+w_.z)*.13),2.3),f_=length(vec2(kA.y,kB.y)),e_=min(y_,2.3-y_);c_*=1.-.55*(1.-smoothstep(.012,.012+max(.012,f_),e_))*min(1.,.03/max(f_,.001));}
c_*=.66+.66*smoothstep(.2,.85,n1_.r*.65+n2_.g*.35);float st_=smoothstep(.54,.80,texture2D(uKn,vec2((w_.x+w_.z)*.37+.4,w_.y*.021)).r*.75+n1_.b*.28)*(1.-abs(n_.y));c_=mix(c_,c_*vec3(.40,.44,.50),st_*.8);kSp=.11;kGl=13.;nWet=st_*.12;`,
  // 石板路：大小不一的鋪石、磨亮的表面、凹處積水
  pave: `float bg_=floor(p_.y/6.4);vec2 cs_=fract(bg_*.618)<.5?vec2(1.55,1.06):vec2(1.15,.80),g_=p_/cs_;g_.x+=.5*mod(floor(g_.y),2.)+.23*fract(floor(g_.y)*.754);vec2 id_=floor(g_);vec3 h_=kh(vec3(id_+vec2(311.5,57.5),7.));kBlock(g_-id_,cs_,h_,kA,kB,1.,c_);c_*=.70+.55*h_.y;{vec2 e_=min(g_-id_,1.-g_+id_)*cs_;float f_=length(kA)+length(kB),j_=1.-smoothstep(.010,.010+max(.035,f_*.8),min(e_.x,e_.y));c_*=1.-.55*j_*min(1.,.075/max(f_,.001));}
c_*=.62+.74*smoothstep(.2,.85,n1_.g*.6+n2_.r*.4);float pd_=smoothstep(.50,.66,n1_.r*.72+n2_.b*.34)*smoothstep(.8,.97,n_.y);kN.xy*=1.-.86*pd_;c_*=1.-.50*pd_;nWet=.22*smoothstep(.5,1.,n_.y)+.78*pd_;kSp=.26+.9*pd_;kGl=18.+46.*pd_;`,
  // 磨光的棋盤石地
  chk: `{vec3 k_=kt(p_*.5,kA*.5,kB*.5,6.);c_*=mix(1.,k_.r,.8);kN.xy=k_.gb*.4;vec3 v_=kt(p_*.31+.2,kA*.31,kB*.31,5.);c_*=mix(1.,v_.r,.7);}c_*=.72+.5*n1_.r;nWet=.62*smoothstep(.6,.95,n_.y);kSp=.6;kGl=40.;`,
  // 岩壁
  rock: `kA=wa_;kB=wb_;kRock(wq_,kA,kB,1.,c_);c_*=.60+.8*n1_.r;kSp=.14+.5*smoothstep(.55,.8,n2_.r);kGl=20.;nWet=.4*smoothstep(.55,.8,n2_.r);`,
  // 瓦：一片壓一片的石瓦，下緣有陰影，顏色深淺不一、有些缺角
  tile: `vec2 cs_=vec2(.44,.36),g_=p_/cs_;g_.x+=.5*mod(floor(g_.y),2.);vec2 id_=floor(g_),f_=g_-id_;vec3 h_=kh(vec3(id_+vec2(97.5,31.5),5.));float fw_=length(kA)+length(kB),d_=clamp(1.3-fw_*3.4,0.,1.);kN=vec3(0.);nTex(p_*1.7+h_.xy*4.,1.,6.,.9,c_);
float lw_=.05+.10*h_.z*h_.z,sh_=1.-smoothstep(lw_,lw_+.16,f_.y),sx_=1.-smoothstep(0.,.07,min(f_.x,1.-f_.x));c_*=mix(1.,(.62+.76*h_.x)*(1.-.66*sh_)*(1.-.55*sx_),d_)*mix(vec3(1.),vec3(1.12,1.,.86),step(.86,h_.y)*d_);kN.y+=(.34-.9*sh_)*d_;kN.x+=(h_.z-.5)*.34*d_;
c_*=.66+.68*n1_.r;c_=mix(c_,vec3(.05,.062,.066)*(.6+n2_.g),smoothstep(.60,.80,n1_.g*.7+n2_.r*.34)*.6);kSp=.16;kGl=16.;nWet=.16;`,
  wood: `{vec3 h_=kh(vec3(floor(p_.x/.3),2.,3.));kA=wa_;kB=wb_;nTex(vec2(wq_.x*1.1+h_.x,wq_.y*.5),1.,3.,1.,c_);}c_*=.7+.6*n1_.r;kSp=.08;kGl=12.;`,
  // 金屬：鐵件、金飾、長綠鏽的銅
  metal: `kA=wa_;kB=wb_;{vec3 t_=kt(wq_*.9,kA*.9,kB*.9,4.);kN.xy=t_.gb*.7;c_*=mix(1.,t_.r,.8);}c_*=.66+.70*n2_.g;kSc=mix(vec3(.8),c_*4.,.8);kSp=1.1;kGl=34.;nWet=.55*GL_;nRc=mix(vec3(1.),c_*5.,.8);`,
  cloth: `kA=wa_;kB=wb_;c_*=.72+.5*n2_.r;c_*=.9+.2*sin(wq_.y*260.)*clamp(1.-length(kB)*60.,0.,1.);`
};
export function skin(m, kind, o = {}) {
  const f = m._obc, rgb = `vec3(${(o.c || [1, 1, 1]).map(v => v.toFixed(4)).join(',')})`; m.defines = { ...m.defines, USE_UV: '' }; m.userData.key = 'nt-' + kind + rgb + (o.k || '') + (o.local ? 'L' : '');
  m.onBeforeCompile = s => {
    f?.call(m, s); patch(s, vis); s.uniforms.uSky = ENV.uSky; s.uniforms.uNt = ENV.uNt; if (o.local) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL_;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL_=position;');   // 會搬動的東西：紋路跟著自己走
    s.fragmentShader = (o.local ? 'varying vec3 vL_;\n' : '') + s.fragmentShader.replace('void main() {', HEAD + 'void main() {').replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p_=vUv*${(o.s || 4).toFixed(2)};vec3 w_=${o.local ? 'vL_' : 'cameraPosition+vFogW'},n_=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix)),an_=abs(n_),wx_=dFdx(w_),wy_=dFdy(w_);kA=dFdx(p_);kB=dFdy(p_);
int ax_=an_.y>.62?1:an_.x>an_.z?0:2;vec2 wq_=ax_==1?w_.xz:ax_==0?w_.zy:w_.xy,wa_=ax_==1?wx_.xz:ax_==0?wx_.zy:wx_.xy,wb_=ax_==1?wy_.xz:ax_==0?wy_.zy:wy_.xy;
vec2 nq_=ax_==1?w_.xz:vec2(w_.x*.83+w_.z*.56,w_.y);vec3 n1_=texture2D(uKn,nq_*.021).rgb,n2_=texture2D(uKn,nq_.yx*.13+.37).rgb;vec3 c_=diffuseColor.rgb*${rgb};
${SEG[kind].replace('GL_', (o.gl ?? 1).toFixed(2))}
diffuseColor.rgb=c_;}`).replace('#include <opaque_fragment>', `if(nWet>.01&&uSMp.w<.5){vec3 V_=normalize(vFogW),N_=normalize(inverseTransformDirection(normal,viewMatrix)),R_=reflect(V_,N_);float F_=.05+.95*pow(1.-max(dot(-V_,N_),0.),4.);R_.y=abs(R_.y)+.02;outgoingLight+=nSky(normalize(R_))*nRc*nWet*(${o.gl ? '.55+.45*' : ''}F_)*${(o.rf || 1.5).toFixed(2)};}
#include <opaque_fragment>`);
  }; return m;
}
// 彩窗：厚薄不勻的老玻璃、窗後透出來的燈，光會跟著看的角度移動
export function pane(m) { m.defines = { USE_UV: '' }; m.userData.key = 'nt-pane'; m.onBeforeCompile = s => { s.uniforms.uKn = SKIN.kn; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D uKn;void main() {').replace('#include <color_fragment>', `#include <color_fragment>
{vec3 w_=cameraPosition+vFogW,V_=normalize(vFogW),X_=normalize(dFdx(w_)),U_=vec3(0.,1.,0.);vec3 N_=normalize(cross(dFdx(w_),dFdy(w_))),S_=normalize(cross(U_,N_)+1e-4);float dn_=max(abs(dot(V_,N_)),.25);vec2 of_=vec2(dot(V_,S_),V_.y)/dn_*.26;vec2 c_=vUv-vec2(.5,.36)+of_*vec2(1.,.5);
float lt_=exp(-dot(c_*vec2(1.5,1.15),c_*vec2(1.5,1.15))*3.2);vec3 n_=texture2D(uKn,vec2(w_.x+w_.z,w_.y)*.9).rgb,b_=texture2D(uKn,floor(vec2(w_.x+w_.z,w_.y)*.36)*.137).rgb;float e_=smoothstep(0.,.10,min(min(vUv.x,1.-vUv.x),vUv.y));
diffuseColor.rgb*=(.26+1.25*lt_)*(.62+.76*n_.r)*(.70+.6*b_.g)*(.35+.65*e_);}`); }; return m; }
