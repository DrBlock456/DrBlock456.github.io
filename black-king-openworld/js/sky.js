// 天空、雲、日月星、水，以及一天的光線
import * as T from './three.js?v=0a2ba99c';
import { L, FILMIC, FOG_GLSL, LIGHT_GLSL, withL } from './shade.js?v=0a2ba99c';
export const S = { zen: { value: new T.Color() }, hor: { value: new T.Color() }, uN: { value: 0 }, sunD: { value: new T.Vector3() }, cLit: { value: new T.Color() }, cShd: { value: new T.Color() }, sunK: { value: 1 } };
const col = s => new T.Color(s);
// 時刻：[遠方霧色, 逆光霧色, 天頂, 日光色, 日光強度, 天光色, 天光強度, 地面反光, 曝光]
const K = [
  [0.000, '#213050', '#31456e', '#0d1836', '#acc5ff', 1.45, '#6c8cd0', 0.98, '#30385a', 1.34],
  [0.200, '#333f5e', '#4a567c', '#16223f', '#b6c5f2', 1.20, '#7690c8', 0.98, '#3c4259', 1.32],
  [0.250, '#9a94a8', '#ffab72', '#3a5688', '#ffa066', 2.20, '#a3b2d8', 1.95, '#94817a', 1.34],
  [0.300, '#c8c0b4', '#ffcf98', '#4c80ba', '#ffc488', 3.40, '#acc2e2', 1.34, '#98805c', 1.10],
  [0.380, '#bcd0da', '#ffe8c4', '#3f86cc', '#ffe2b4', 4.30, '#b2cff0', 1.50, '#96845e', 1.06],
  [0.500, '#b6d2e4', '#fbf2dc', '#347ccc', '#fff1da', 4.70, '#b2d0f4', 1.60, '#93845f', 1.04],
  [0.640, '#c0d0d6', '#ffe6be', '#4084c6', '#ffe5b8', 4.30, '#b2cef0', 1.50, '#96825c', 1.06],
  [0.710, '#d2c0a8', '#ffc486', '#4e78ac', '#ffbc72', 3.40, '#acbcda', 1.32, '#9a7c5a', 1.10],
  [0.755, '#a98a98', '#ff9456', '#425686', '#ff8c4e', 2.40, '#a8b0d4', 1.95, '#987c74', 1.34],
  [0.810, '#4b4c6c', '#8a6480', '#1f2a4c', '#b0bef0', 1.05, '#7a90c6', 1.00, '#424259', 1.32],
  [1.000, '#213050', '#31456e', '#0d1836', '#acc5ff', 1.45, '#6c8cd0', 0.98, '#30385a', 1.34]
].map(k => [k[0], col(k[1]), col(k[2]), col(k[3]), col(k[4]), k[5], col(k[6]), k[7], col(k[8]), k[9]]);
export const now = { a: new T.Color(), b: new T.Color(), z: new T.Color(), s: new T.Color(), si: 0, h: new T.Color(), hi: 0, g: new T.Color(), ev: 1 };
export function timeOfDay(d) { let i = 0; while (K[i + 1][0] < d) i++; const a = K[i], b = K[i + 1], t = (d - a[0]) / (b[0] - a[0]), n = now; n.a.lerpColors(a[1], b[1], t); n.b.lerpColors(a[2], b[2], t); n.z.lerpColors(a[3], b[3], t); n.s.lerpColors(a[4], b[4], t); n.si = a[5] + (b[5] - a[5]) * t; n.h.lerpColors(a[6], b[6], t); n.hi = a[7] + (b[7] - a[7]) * t; n.g.lerpColors(a[8], b[8], t); n.ev = a[9] + (b[9] - a[9]) * t; return n; }
// 天色：給天空與水面倒影共用
export const SKY_GLSL = `uniform vec3 zen,sunD,cLit,cShd;uniform float uN,sunK;
vec3 skyCol(vec3 v){float y=max(v.y,0.),s=max(dot(v,sunD),0.);vec3 c=mix(fogCol(v),zen,1.-exp(-y*2.9));c+=cLit*(pow(s,7.)*.075+pow(s,48.)*.14)*sunK;return c;}
`;
export function makeSky(uT) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: true, uniforms: { uT, ...S }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `precision highp float;varying vec3 d;uniform float uT;uniform sampler2D uCN;uniform vec4 uCl;${FILMIC}${FOG_GLSL}${SKY_GLSL}
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float dens(vec2 q){float b=texture2D(uCN,q).r,e=texture2D(uCN,q*3.3+.17).g,f=texture2D(uCN,q*9.1-.23).g;return b*.80+e*.16+f*.07-(1.-uCl.z);}
    void main(){vec3 v=normalize(d);float s=max(dot(v,sunD),0.);vec3 c=skyCol(v);
    c+=cLit*sunK*(pow(s,420.)*.9+smoothstep(.99978,.99990,s)*14.);
    vec3 mo=normalize(vec3(-sunD.x,max(.35,-sunD.y),-sunD.z));float mm=dot(v,mo);if(uN>.01){float dk=smoothstep(.99925,.99945,mm);vec2 mp=(v.xz-mo.xz)*26.;float cr=texture2D(uCN,mp*.23+.4).r;c=mix(c,vec3(1.5,1.6,1.75)*(.62+.6*cr),dk*uN);c+=vec3(.10,.14,.24)*uN*(pow(max(mm,0.),260.)*1.2+pow(max(mm,0.),18.)*.25);}
    if(v.y>.0){float k=0.;
      vec2 hq=v.xz/(v.y+.16)*.10;float ci=texture2D(uCN,hq*vec2(1.,1.4)+vec2(uT*.0004,0.)).b;ci=smoothstep(.55,1.05,ci)*smoothstep(.06,.4,v.y)*.42;c=mix(c,cLit*.55*sunK+cShd*.75+zen*.1,ci*(1.-uN*.55));
      vec2 q=v.xz/(v.y+.10)*.092+uCl.xy;float a=dens(q);if(a>-.02){vec2 sd=normalize(sunD.xz+1e-4)*.011*(1.2-min(1.,max(sunD.y,0.)));float a1=dens(q+sd),a2=dens(q+sd*2.6);float od=max(a1,0.)*1.5+max(a2,0.)*1.1+max(a,0.)*.7;float lt=exp(-od*3.4);k=smoothstep(.0,.17,a);float ed=1.-smoothstep(.0,.30,a);
        vec3 cc=cShd*(.80+.35*ed)+cLit*sunK*(lt*.95+.10)*(1.-.25*smoothstep(.25,.6,a));cc+=cLit*sunK*pow(s,9.)*ed*1.1;float hz=smoothstep(.015,.20,v.y);cc=mix(fogCol(v),cc,smoothstep(.0,.34,v.y)*.85+.1);c=mix(c,cc,k*hz*.96);}
      if(uN>.01){vec2 g=v.xz/(1.+v.y)*120.;vec2 id=floor(g);float r=h21(id),r2=h21(id+7.7);vec2 o=fract(g)-.5-(vec2(r2,fract(r2*7.))-.5)*.7;float st=step(.90,r)*smoothstep(.20*(.35+r2*.65),.0,length(o))*(.35+1.6*r2*r2)*(.75+.25*sin(uT*2.3+r*90.));float mw=smoothstep(.35,.0,abs(dot(v,normalize(vec3(.6,.35,-.7)))))*texture2D(uCN,v.xz*.7+.2).r;c+=uN*(1.-k)*(1.-ci)*(vec3(.85,.93,1.1)*st*(1.+mw)+vec3(.05,.065,.12)*mw*mw*1.3)*smoothstep(.02,.25,v.y);}}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }); withL(m); const s = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = 0.5; return [s, m];
}
export function makeWater(GLSL, U, wave) {
  wave.wrapS = wave.wrapT = T.RepeatWrapping; wave.colorSpace = T.NoColorSpace; wave.anisotropy = 4;
  const m = new T.ShaderMaterial({ transparent: true, fog: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2 }, wv: { value: wave }, gT: U.gT, uT: U.uT, hT: U.hT, dT: U.dT, uH: U.uH, uD: U.uD, uSunC: L.uSunC, uSkyC: L.uSkyC, ...S }, vertexShader: `varying vec3 wP;
    #include <fog_pars_vertex>
    void main(){wP=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(wP,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `precision highp float;varying vec3 wP;uniform float uT;uniform sampler2D wv,gT;uniform vec3 uSunC,uSkyC;${GLSL}
    #include <fog_pars_fragment>
    ${LIGHT_GLSL}${SKY_GLSL}
    void main(){vec2 p=wP.xz;bool in_=p.x>uD.x&&p.y>uD.y&&p.x<uD.x+uD.z&&p.y<uD.y+uD.w;float dp=in_?-hAt(p):9.;if(dp<-.6)discard;float dist=length(vFogW);
     vec3 V=-vFogW/dist;float nr=smoothstep(220.,10.,dist);
     vec2 a=texture2D(wv,p*.045+vec2(uT*.010,uT*.004)).rg-.502,b=texture2D(wv,p.yx*.11-vec2(uT*.014,-uT*.009)).rg-.502,e=texture2D(wv,p*.31+vec2(-uT*.03,uT*.025)).rg-.502;vec2 nn=a*1.1+b*.8*nr+e*.55*nr*nr;
     vec3 N=normalize(vec3(nn.x,1.65+dist*.006,nn.y));float nv=max(dot(N,V),0.),fr=.022+.978*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);
     float sv=sunVis(vec3(p.x,.2,p.y),vec3(0.,1.,0.),0.,1.);vec3 sk=skyCol(R);{vec2 q=R.xz/(R.y+.10)*.092+uCl.xy;float cd=smoothstep(.0,.2,texture2D(uCN,q).r*.9+.08-(1.-uCl.z));sk=mix(sk,cShd+cLit*sunK*.45,cd*.75*smoothstep(.02,.25,R.y));}
     // 倒影：沿反射方向走，撞到山或樹就換成那裡的顏色
     float hit=0.;vec3 hc=vec3(0.);
#ifdef REFL
     if(in_&&dist<420.){float t=1.5,t0=0.;for(int i=0;i<12;i++){vec3 q=wP+R*t;vec4 h=landAt(q.xz);if(q.y<h.a){for(int j=0;j<5;j++){float m=(t0+t)*.5;q=wP+R*m;if(q.y<landAt(q.xz).a)t=m;else t0=m;}q=wP+R*t;h=landAt(q.xz);vec3 g=texture2D(gT,(q.xz-uD.xy)/uD.zw).rgb;float sh=smoothstep(-1.,1.,q.y+.3-h.r);hc=g*(uSkyC*.42+uSunC*.20*sh);hc=mix(hc,fogCol(R),fogAmt(R*t,0.));hit=1.-smoothstep(300.,420.,dist);break;}t0=t;t=t*1.5+1.2;}}
#endif
     vec3 rf=mix(sk,hc,hit);
     float vd=dp/max(V.y,.18);vec3 ab=exp(-vec3(.95,.30,.26)*max(vd,0.)*.55);vec3 li=uSkyC*.34+uSunC*.30*sv*max(uSunW.y,.1);vec3 deep=mix(vec3(.018,.082,.085),vec3(.010,.050,.072),smoothstep(1.,8.,dp))*li*2.6;
     float al=1.-dot(ab,vec3(.33));vec3 c=deep+li*vec3(.05,.12,.10)*exp(-dp*.9)*.7;
     // 岸邊的泡沫：一波一波推上來
     float fm=texture2D(wv,p*.16+nn*.05+vec2(uT*.012,0.)).b,fm2=texture2D(wv,p*.47-vec2(uT*.02,uT*.01)).b;float w0=sin(dp*5.2-uT*1.25+fm*3.4+p.x*.05);float fo=smoothstep(.30,.95,w0*.5+.5)*smoothstep(1.15,.08,dp)*smoothstep(.25,.75,fm*.6+fm2*.6);fo=max(fo,smoothstep(.22,.03,dp+(fm-.5)*.12)*(.45+.55*fm2));fo*=smoothstep(130.,40.,dist)*step(-.05,dp);
     c=mix(c,rf,fr);al=max(al,fr);vec3 Hh=normalize(V+uSunW);float sp=pow(max(dot(N,Hh),0.),260.)*5.+pow(max(dot(N,Hh),0.),44.)*.12;c+=uSunC*sp*sv*(.4+fr*2.);
     c=mix(c,li*vec3(.95,.97,.96),fo*.85);al=max(al,fo*.85);al=clamp(al*smoothstep(-.02,.10,dp)+sp*.5,0.,.985);
     gl_FragColor=vec4(c,al);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    }` }); withL(m); m.defines = { REFL: '' }; return m;
}
