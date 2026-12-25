// 門面的裝飾：鐵籃火把、旗幟、窗、常春藤、金屬與齒輪
import * as T from './three.js?v=f8554d1a';
import { uniforms as UN } from './world.js?v=f8554d1a';
import { L, RAW } from './shade.js?v=f8554d1a';
import { flames } from './skin.js?v=f8554d1a';
const O = new T.Object3D(), TAU = Math.PI * 2;
let sd = 7; const rn = (a = 1, b) => { sd = sd * 16807 % 2147483647; const u = sd / 2147483647; return b === undefined ? u * a : a + u * (b - a); };
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); return O.matrix.clone(); };
// 好幾塊併成一塊，一次畫完
export function fuse(l) {
  const P = [], N = [], U = [], I = []; for (const [g0, m] of l) { const g = g0.clone(); if (m) g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u.getX(i), u.getY(i)); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const mesh = (g, m) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
// ---- 金屬：手工打的紋路、一點銅綠，迎著太陽會反光 ----
export function metal(c, v = 0.3) {
  const m = new T.MeshLambertMaterial({ color: c }); m.userData.key = 'metal' + v;
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vMp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp=position;');
    sh.fragmentShader = 'varying vec3 vMp;uniform vec3 uSunC,uSkyC;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 mq_=vMp.xy+vMp.zz*vec2(.83,.57);float m1_=texture2D(uCN,mq_*.10).r,m2_=texture2D(uCN,mq_*.37+.37).g,m3_=texture2D(uCN,mq_*vec2(1.9,.6)).b;
      diffuseColor.rgb*=.42+.70*m1_+.45*m3_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.20,.16),smoothstep(.52,.80,m2_*.65+m1_*.35)*${v.toFixed(2)});`)
      .replace('#include <opaque_fragment>', `if(uW>.5){vec3 V_=-normalize(vFogW),H_=normalize(V_+uSunW),R_=reflect(-V_,wNor_);float nv_=max(dot(wNor_,V_),0.),nh_=max(dot(wNor_,H_),0.);outgoingLight+=diffuseColor.rgb*(uSunC*sunV_*(pow(nh_,40.)*1.2+pow(nh_,10.)*.16)+uSkyC*aoV_*(.25+pow(1.-nv_,4.))*smoothstep(-.3,.8,R_.y)*.5)*(.5+m3_);}
      #include <opaque_fragment>`);
  }; return m;
}
export const bronze = [metal(0x9a7236, 0.35), metal(0x6d553a, 0.22)], iron = metal(0x3a3632, 0.05);
// ---- 齒輪：n 齒，節圓半徑 r，厚 h；輻條之間是鏤空的。齒距都一樣，兩個靠在一起才咬得上 ----
export const PITCH = 1.2, gearR = n => n * PITCH / TAU;
export function gear(n, h, k = 0) {
  const r = gearR(n), st = TAU / n, s = new T.Shape(), a0 = 0.30, d0 = 0.34, pt = (a, q) => [Math.cos(a) * q, Math.sin(a) * q]; let f = 1;
  for (let i = 0; i < n; i++) for (const [d, q] of [[0.19, r - d0], [0.27, r], [0.35, r + a0], [0.65, r + a0], [0.73, r], [0.81, r - d0]]) { const [x, y] = pt((i + d) * st, q); f ? s.moveTo(x, y) : s.lineTo(x, y); f = 0; } s.closePath();
  const ro = r - d0 - 0.13 * r - 0.04, ri = r * 0.36, sp = n > 13 ? 6 : 5, w = 0.07 * r + 0.03, big = ro - ri > 0.55;
  for (let i = 0; i < sp; i++) { const b = i * TAU / sp, q = new T.Path(); if (big) { const o = Math.asin(w / ro), e = Math.asin(w / ri), M = 9, H = []; for (let j = 0; j <= M; j++) H.push(pt(b + o + (TAU / sp - 2 * o) * j / M, ro)); for (let j = 4; j >= 0; j--) H.push(pt(b + e + (TAU / sp - 2 * e) * j / 4, ri)); q.setFromPoints(H.map(p => new T.Vector2(...p))); } else { const [x, y] = pt(b, r * 0.5); q.absarc(x, y, r * 0.13, 0, TAU); } s.holes.push(q); }
  const g = new T.ExtrudeGeometry(s, { depth: h - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelOffset: -0.04, bevelSegments: 1, curveSegments: 7 }); g.translate(0, 0, -(h - 0.08) / 2);
  const rim = new T.LatheGeometry([[ro + 0.02, 0], [ro + 0.05, 0.07], [ro + 0.09 * r, 0.07], [ro + 0.09 * r + 0.03, 0]].map(q => new T.Vector2(...q)), 48).rotateX(Math.PI / 2), hub = new T.LatheGeometry([[0.001, 0.34], [0.09 * r, 0.32], [0.12 * r, 0.2], [0.21 * r, 0.17], [0.23 * r, 0]].map(q => new T.Vector2(...q)), 24).rotateX(Math.PI / 2), bolt = new T.CylinderGeometry(0.035 * r + 0.02, 0.04 * r + 0.025, 0.09, 6).rotateX(Math.PI / 2);
  const o = new T.Group(); o.add(mesh(fuse([[g], [rim, at(0, 0, h / 2)]]), bronze[k & 1]), mesh(fuse([[hub, at(0, 0, h / 2)], ...Array.from({ length: sp }, (_, i) => { const [x, y] = pt(i * TAU / sp, r * 0.295); return [bolt, at(x, y, h / 2 + 0.03)]; }), ...Array.from({ length: big ? sp : 0 }, (_, i) => { const [x, y] = pt(i * TAU / sp, ro + 0.05 * r); return [bolt, at(x, y, h / 2 + 0.09)]; })]), iron)); return o;
}
// b 齒輪接在 a 旁邊（方向 φ）時該轉多少，牙齒才會落在對方的齒縫裡
export const meshRot = (na, ra, nb, phi) => { const sa = TAU / na, sb = TAU / nb, ua = (phi - ra) / sa; return phi + Math.PI - (0.5 - (ua - Math.floor(ua))) * sb; };
// ---- 旗幟：深紅底、金邊、齒輪城堡徽；風吹會動 ----
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let flagM; const flagMat = () => flagM ??= (() => {
  const [c, g] = canvas(256, 768); g.fillStyle = '#741b18'; g.fillRect(0, 0, 256, 768); for (let i = 0; i < 9; i++) { const x = rn(256), w = rn(14, 40), q = g.createLinearGradient(x - w, 0, x + w, 0), k = i & 1 ? '255,150,120' : '20,0,0'; q.addColorStop(0, `rgba(${k},0)`); q.addColorStop(0.5, `rgba(${k},.16)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 768); }
  g.globalAlpha = 0.07; for (let y = 0; y < 768; y += 3) { g.fillStyle = y % 6 ? '#000' : '#ffb090'; g.fillRect(0, y, 256, 1); } for (let x = 0; x < 256; x += 3) { g.fillStyle = x % 6 ? '#000' : '#ffb090'; g.fillRect(x, 0, 1, 768); } g.globalAlpha = 1;
  const gold = g.createLinearGradient(0, 0, 256, 768); gold.addColorStop(0, '#e2b558'); gold.addColorStop(0.5, '#c18f36'); gold.addColorStop(1, '#d9a94c'); g.strokeStyle = g.fillStyle = gold; const edge = (d, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(d, -9); g.lineTo(d, 768 - d * 1.5); g.lineTo(128, 640 - d * 1.5); g.lineTo(256 - d, 768 - d * 1.5); g.lineTo(256 - d, -9); g.stroke(); }; edge(9, 14); edge(25, 3);
  // 徽章：一圈齒輪，中間一座城堡棋
  g.save(); g.translate(128, 262); g.beginPath(); const N = 12; for (let i = 0; i < N; i++) for (const [d, q] of [[0.14, 74], [0.26, 90], [0.74, 90], [0.86, 74]]) { const a = (i + d) / N * TAU; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.moveTo(58, 0); g.arc(0, 0, 58, 0, TAU, true); g.fill('evenodd');
  g.beginPath(); for (const [x, y] of [[-29, -40], [-17, -40], [-17, -30], [-6, -30], [-6, -40], [6, -40], [6, -30], [17, -30], [17, -40], [29, -40], [29, -17], [18, -10], [21, 21], [31, 27], [31, 39], [-31, 39], [-31, 27], [-21, 21], [-18, -10], [-29, -17]]) g.lineTo(x, y); g.closePath(); g.fill(); g.restore();
  for (const y of [120, 404]) for (const [x, q] of [[-34, 7], [0, 11], [34, 7]]) { g.beginPath(); g.moveTo(128 + x, y - q); g.lineTo(128 + x + q * 0.75, y); g.lineTo(128 + x, y + q); g.lineTo(128 + x - q * 0.75, y); g.fill(); } g.lineWidth = 6; for (const y of [470, 500]) { g.beginPath(); g.moveTo(44, y - 26); g.lineTo(128, y + 26); g.lineTo(212, y - 26); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); m.userData.key = 'flag';
  m.onBeforeCompile = sh => { sh.uniforms.uFt = UN.uT; sh.vertexShader = 'uniform float uFt;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    {float k=1.-uv.y;vec3 o=modelMatrix[3].xyz;float h=uFt*1.15+o.x*.7+o.z*.4;transformed.z+=(sin(h+position.y*1.2)*.055+sin(h*2.1+position.y*2.3+position.x*2.5)*.028)*k*(.3+.7*k);transformed.x+=sin(h*.7+position.y*.8)*.03*k*k;}`); }; return m;
})();
// 掛在橫桿上，(x, y, z) 是橫桿中央，牆在 z - gap
export function banner(o, x, y, z, w, l, gap = 0.35) {
  const g = new T.PlaneGeometry(w, l, 12, 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const e = Math.abs(p.getX(i)) / (w / 2), t = 0.5 - p.getY(i) / l, L = l * (0.8333 + 0.1667 * e), d = t * L; p.setY(i, -d); u.setY(i, 1 - d / l); p.setZ(i, (0.015 + 0.05 * t) * Math.sin(p.getX(i) / w * 15 + 0.6) + 0.02 * t * Math.sin(p.getX(i) / w * 31 + t * 3)); } g.computeVertexNormals();
  const f = mesh(g, flagMat()); f.position.set(x, y, z); o.add(f); const rod = new T.CylinderGeometry(0.045, 0.045, w + 0.4, 8).rotateZ(Math.PI / 2), ball = new T.SphereGeometry(0.1, 10, 8), arm = new T.BoxGeometry(0.07, 0.07, gap), ring = new T.TorusGeometry(0.07, 0.02, 5, 10).rotateY(Math.PI / 2);
  o.add(mesh(fuse([[rod, at(x, y, z)], ...[-1, 1].flatMap(s => [[ball, at(x + s * (w / 2 + 0.24), y, z)], [arm, at(x + s * (w / 2 + 0.1), y, z - gap / 2)], [ring, at(x + s * (w / 2 + 0.1), y, z)]])]), bronze[0]));
}
// ---- 窗：石框裡一扇拱窗，鉛條格子後面透出燈光，天黑了更亮。每一格 [x, y, z, 寬, 高, 厚, 朝向] ----
export function windows(l) {
  const m = new T.MeshLambertMaterial({ color: 0xffffff }); m.userData.key = 'window'; m.onBeforeCompile = sh => {
    sh.uniforms.uNt = UN.uNight; sh.vertexShader = 'varying vec3 vQp,vQn;varying vec2 vQh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQp=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vQn=normal;vQh=fract(instanceMatrix[3].xy*vec2(.37,.73)+instanceMatrix[3].z*.19);');
    sh.fragmentShader = 'varying vec3 vQp,vQn;varying vec2 vQh;uniform float uNt;vec3 glow_;\n' + sh.fragmentShader.replace('#include <color_fragment>', `
      vec2 q=vQp.xy;float e_=texture2D(uCN,vQp.xy*.35+vQp.z*.6+vQh).r,e2_=texture2D(uCN,vQp.zy*.9+vQp.xy*.7+vQh).g;vec3 st_=vec3(.42,.36,.26)*(.55+.55*e_+.35*e2_);glow_=vec3(0.);
      if(vQn.z>.5){float d=q.y>.52?length(vec2(q.x,q.y-.52))-.24:max(abs(q.x)-.24,-.74-q.y);float jt=q.y>.52?abs(fract((atan(q.y-.52,q.x)/3.1416)*5.)-.5)*.5:abs(fract((q.y+.74)*2.38)-.5)*.42;if(d>0.)st_*=1.-.55*smoothstep(.03,.0,jt);st_*=.62+.38*smoothstep(0.,.07,d);
        if(d<0.){float in_=smoothstep(0.,-.09,d+.02*step(0.,q.x));vec2 g_=vec2(q.x+q.y*.62,q.x-q.y*.62)*5.2;float ld=min(abs(fract(g_.x)-.5),abs(fract(g_.y)-.5)),pn=smoothstep(.045,.10,ld)*step(.025,-d);st_=mix(vec3(.035,.032,.03),vec3(.05,.045,.05),pn)*(.5+.5*in_);float cl=.65+.35*fract(sin(dot(floor(g_),vec2(12.9,78.2)))*437.5);glow_=vec3(1.,.50,.17)*pn*in_*cl*(.35+.65*exp(-dot(vec2(q.x,q.y+.25),vec2(q.x,q.y+.25))*2.2))*(.16+1.25*uNt);}}
      diffuseColor.rgb=st_;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow_;'); };
  const q = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, l.length); l.forEach(([x, y, z, w, h, d, ry], i) => q.setMatrixAt(i, at(x, y, z, 0, ry, 0, w, h, d))); q.receiveShadow = q.castShadow = true; q.computeBoundingSphere(); return q;
}
export const LAMPS = [];                         // 火把照亮附近用：世界座標
// ---- 鐵籃火把：[x, y, z, 大小]，(x, y, z) 是籃子底部 ----
export function torches(o, l) {
  const bar = new T.BoxGeometry(0.022, 0.34, 0.022), hoop = r => new T.TorusGeometry(r, 0.018, 5, 14).rotateX(Math.PI / 2), cup = new T.CylinderGeometry(0.13, 0.05, 0.1, 10), coal = new T.IcosahedronGeometry(0.075, 0), A = [], C = []; const f = flames(l.length, 0.0035);
  l.forEach(([x, y, z, s], i) => { const M = (a, b, c, ...r) => at(x + a * s, y + b * s, z + c * s, ...r); A.push([cup, M(0, 0.05, 0, 0, 0, 0, s)], [hoop(0.15), M(0, 0.12, 0, 0, 0, 0, s)], [hoop(0.21), M(0, 0.4, 0, 0, 0, 0, s)]); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; O.rotation.order = 'YXZ'; A.push([bar, M(Math.sin(a) * 0.178, 0.25, Math.cos(a) * 0.178, 0.2, a, 0, s)]); O.rotation.order = 'XYZ'; } for (let k = 0; k < 8; k++) C.push([coal, M(rn(-0.09, 0.09), rn(0.16, 0.26), rn(-0.09, 0.09), k, k * 2, 0, s)]); f.put(i, x, y + 0.72 * s, z, 0.62 * s); });
  o.add(mesh(fuse(A), iron), mesh(fuse(C), new T.MeshLambertMaterial({ color: 0x1c0d08, emissive: 0xb0380a })), f);
}
// ---- 常春藤：一束束垂下來的葉子。[x, y, z, 長, 朝向, 1＝貼著牆] ----
let ivyM; const ivyMat = () => ivyM ??= (() => {
  const W = 128, H = 512, [c, g] = canvas(W, H); for (let e = 0; e < 3; e++) for (let s = 0; s < 4; s++) { const x0 = 26 + s * 25 + rn(-6, 6), len = H * [0.97, 0.80, 0.9, 0.7][(s + e) % 4], ph = rn(6); const X = y => x0 + Math.sin(y * 0.018 + ph) * 9 + Math.sin(y * 0.05 + ph * 2) * 3; if (!e) { g.strokeStyle = '#2c2a14'; g.lineWidth = 2.4; g.beginPath(); for (let y = 0; y < len; y += 6) g.lineTo(X(y), y); g.stroke(); }
    for (let y = rn(8); y < len; y += rn(11, 20)) { const k = 1 - 0.45 * y / len, z = rn(9, 15) * k, sg = rn() < 0.5 ? -1 : 1, a = sg * rn(0.5, 1.5), h = rn(66, 96), l = 13 + e * 6 + rn(8); g.save(); g.translate(X(y), y); g.rotate(a); g.fillStyle = `hsl(${h},${rn(34, 52)}%,${l}%)`; g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(z * 0.75, z * 0.05, z * 0.7, z * 0.75, z * 0.36, z * 0.85); g.lineTo(0, z * 1.55); g.lineTo(-z * 0.36, z * 0.85); g.bezierCurveTo(-z * 0.7, z * 0.75, -z * 0.75, z * 0.05, 0, -1); g.fill(); g.strokeStyle = `hsla(${h},40%,${l + 13}%,.7)`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, z * 1.35); g.stroke(); g.restore(); } }
  const d = g.getImageData(0, 0, W, H).data, q = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((H - 1 - y) * W + x) * 4, a = d[i + 3], k = a / 255; q[j] = d[i] * k + 44 * (1 - k); q[j + 1] = d[i + 1] * k + 56 * (1 - k); q[j + 2] = d[i + 2] * k + 20 * (1 - k); q[j + 3] = a; }
  const t = new T.DataTexture(q, W, H); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return new T.MeshLambertMaterial({ map: t, alphaTest: 0.36, side: T.DoubleSide });
})();
export function ivy(o, l) {
  const A = []; for (const [x, y, z, len, ry, flat] of l) for (const r of flat ? [0] : [0.5, 0.5 + Math.PI / 2]) { const g = new T.PlaneGeometry(0.62, len, 1, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / len; p.setY(i, -t * len); p.setZ(i, flat ? 0.02 + 0.05 * Math.sin(t * 5 + x) * t : 0.07 * Math.sin(t * 3.5 + x * 3)); u.setY(i, (1 - t) * Math.min(1, len / 2.5)); } g.computeVertexNormals(); A.push([g, at(x, y, z, 0, ry + r * (flat ? 0 : 1), 0)]); }
  const m = mesh(fuse(A), ivyMat()); o.add(m); return m;
}
// ---- 車出來的石座、銅鐘 ----
const lathe = (p, n = 32, u = 0, v = 1) => { const g = new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n); if (u) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); } return g; };
export const column = (r, h) => lathe([[r * 1.55, -0.7], [r * 1.55, 0.13], [r * 1.42, 0.17], [r * 1.36, 0.27], [r * 1.05, 0.38], [r * 0.93, h * 0.55], [r * 0.95, h - 0.34], [r * 1.12, h - 0.25], [r * 1.3, h - 0.2], [r * 1.32, h - 0.07], [r * 1.24, h], [0.001, h]], 28, Math.max(2, Math.round(r * 5)), 1.1);
export const plinth = () => lathe([[1.34, -0.7], [1.34, 0.08], [1.24, 0.13], [1.12, 0.18], [1.07, 0.3], [1.16, 0.37], [1.18, 0.48], [1.12, 0.5], [0.001, 0.5]], 40, 4, 0.8);
export const bellGeo = () => fuse([[lathe([[0.001, 0.03], [0.13, 0.02], [0.17, -0.02], [0.30, -0.06], [0.36, -0.16], [0.38, -0.28], [0.41, -0.30], [0.41, -0.335], [0.39, -0.355], [0.41, -0.46], [0.45, -0.62], [0.485, -0.74], [0.525, -0.755], [0.525, -0.80], [0.515, -0.82], [0.57, -0.92], [0.64, -1.01], [0.685, -1.06], [0.68, -1.10], [0.62, -1.11], [0.52, -0.96], [0.42, -0.70], [0.34, -0.30], [0.001, -0.14]], 40)], [new T.CylinderGeometry(0.022, 0.028, 0.9, 6), at(0, -0.6, 0)], [new T.SphereGeometry(0.095, 12, 9), at(0, -1.08, 0)], [new T.TorusGeometry(0.09, 0.03, 6, 14), at(0, 0.08, 0)]]);
// 一排排木瓦疊成的小屋頂：屋脊沿 x，寬 w、坡長 l、屋脊高 y
export function shingles(o, m, w, l, y, tilt) {
  const nx = Math.round(w / 0.27), ny = Math.max(2, Math.round(l / 0.27)), q = new T.InstancedMesh(new T.BoxGeometry(0.262, 0.045, 0.42), m, nx * ny * 2 + 1), c = new T.Color(); let k = 0;
  for (const s of [-1, 1]) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = (j + 0.62) * l / ny, x = (i + 0.5 - nx / 2) * w / nx + (j & 1 ? 0.05 : -0.05); q.setMatrixAt(k, at(x, y - Math.sin(tilt) * d + 0.03, s * Math.cos(tilt) * d, s * (tilt - 0.10) + rn(-0.02, 0.02), rn(-0.03, 0.03), rn(-0.02, 0.02))); q.setColorAt(k++, c.setScalar(rn(0.72, 1.08))); }
  q.setMatrixAt(k, at(0, y + 0.06, 0, 0, 0, 0, w / 0.262 * 1.02, 2, 0.42)); q.setColorAt(k, c.setScalar(0.8)); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); o.add(q); return q;
}
// ---- 水晶：切面、邊緣透亮，裡面有會隨視角滑動的雲絮；emissive 是點亮後的光 ----
export function crystalMat(c, e) {
  const m = new T.MeshLambertMaterial({ color: c, emissive: e }); m.userData.key = 'cry'; m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vMp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp=position;');
    sh.fragmentShader = 'varying vec3 vMp;uniform vec3 uSunC,uSkyC;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{vec3 V_=normalize(vViewPosition);float nv_=max(dot(normal,V_),0.),fr_=pow(1.-nv_,2.4);vec2 p_=vMp.xy*.42+vMp.zx*.27+V_.xy*.16;float a_=texture2D(uCN,p_).r,b_=texture2D(uCN,p_*2.7+.4).g,in_=smoothstep(.30,.80,a_*.65+b_*.35),vn_=smoothstep(.06,.0,abs(b_-.52))*.6;
      vec3 V2_=-normalize(vFogW),R_=reflect(-V2_,wNor_);float g_=pow(max(dot(R_,uSunW),0.),60.);
      outgoingLight=outgoingLight*(.35+.45*in_)+diffuseColor.rgb*uSkyC*(.22+fr_*1.5+vn_*.4)*smoothstep(-.6,.8,R_.y)+uSunC*g_*sunV_*1.2+emissive*(.25+.9*in_*nv_+vn_*.7+fr_*1.3);}
      #include <opaque_fragment>`); }; return m;
}
const flat = g => { const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };
export const crystalGeo = () => { const one = flat(lathe([[0.001, -1], [0.36, -0.42], [0.43, 0.30], [0.001, 1]], 6)); return fuse([[one], ...[[0.4, 0.42, 0.5], [2.5, 0.34, 0.62], [4.6, 0.38, 0.4]].map(([a, s, t]) => [one, at(Math.sin(a) * 0.30, -0.52, Math.cos(a) * 0.30, Math.cos(a) * t, a, -Math.sin(a) * t, s)])]); };
// 托著水晶的銅爪：底在 0，n 根
export const claws = (r = 0.6, n = 4) => fuse([...Array.from({ length: n }, (_, k) => [new T.TorusGeometry(r, 0.036, 6, 12, 1.42).rotateZ(-Math.PI / 2), at(0, r - 0.02, 0, 0, k / n * TAU + 0.4, 0)]), [new T.CylinderGeometry(0.2, 0.26, 0.09, 16), at(0, 0.03, 0)]]);
export const rings = r => fuse([[new T.TorusGeometry(r, 0.03, 6, 40), at(0, 0, 0, Math.PI / 2 - 0.35)], [new T.TorusGeometry(r * 0.96, 0.026, 6, 40), at(0, 0, 0, 0.2, 0.9)], [new T.TorusGeometry(r * 0.92, 0.024, 6, 40), at(0, 0, 0, 0.2, 2.4)]]);
// 轉盤：前面有一個尖角，指著光射出去的方向；箭頭是鑲在上面的金片
export const turntable = () => { const s = new T.Shape(), a = 0.36; s.absarc(0, 0, 1.02, Math.PI / 2 + a, Math.PI / 2 - a + TAU, false); s.lineTo(0, 1.62); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 1, curveSegments: 36 }).rotateX(Math.PI / 2).translate(0, 0.08, 0); };
export const arrow = () => { const s = new T.Shape(); for (const [x, y] of [[0, 1.5], [0.27, 1.04], [0.09, 1.09], [0.09, 0.80], [-0.09, 0.80], [-0.09, 1.09], [-0.27, 1.04]]) s.lineTo(x, y); return new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, 0.13, 0); };
// ---- 光束：永遠面向鏡頭的一條柔光，裡面有飄動的微塵 ----
export const beamMat = (c1 = [1, 0.72, 0.28], c2 = [1, 0.95, 0.78], w = 1.5) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: UN.uT, uCN: L.uCN, uO: { value: 1 }, uA: { value: new T.Vector3(...c1) }, uB: { value: new T.Vector3(...c2) }, uWd: { value: w } }, vertexShader: 'varying vec2 u;varying float l;uniform float uWd;void main(){vec3 a=(modelMatrix*vec4(0.,0.,-.5,1.)).xyz,b=(modelMatrix*vec4(0.,0.,.5,1.)).xyz,c=mix(a,b,uv.y),d=normalize(b-a),s=normalize(cross(d,c-cameraPosition)+1e-5);u=vec2(uv.x*2.-1.,uv.y*length(b-a));l=length(b-a);gl_Position=projectionMatrix*viewMatrix*vec4(c+s*(uv.x-.5)*uWd,1.);}', fragmentShader: `${RAW}varying vec2 u;varying float l;uniform float uT,uO;uniform vec3 uA,uB;uniform sampler2D uCN;void main(){float r=abs(u.x),n=texture2D(uCN,vec2(u.y*.10-uT*.03,u.x*.22+uT*.015)).r,e=smoothstep(-.1,.4,u.y)*smoothstep(-.1,.4,l-u.y);float a=exp(-r*r*420.)*.80+exp(-r*r*26.)*(.10+.42*n*n)+.035*pow(1.-r,2.);gl_FragColor=vec4(glowOut(mix(uA,uB,exp(-r*r*160.)))*a*(1.-pow(r,4.))*e*uO,1.);}` });
// ---- 石碑：圓頂、削邊 ----
let sg; export const stele = () => sg ??= (() => { const s = new T.Shape(); s.moveTo(-0.76, 0); s.lineTo(0.76, 0); s.lineTo(0.74, 1.42); s.quadraticCurveTo(0.70, 1.92, 0, 1.98); s.quadraticCurveTo(-0.70, 1.92, -0.74, 1.42); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -0.14); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.5 + 0.5, u.getY(i) * 0.5); const base = (w, h, d, y) => { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv; [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([p, q], i) => { for (let k = i * 4; k < i * 4 + 4; k++) u.setXY(k, u.getX(k) * p * 0.55 + i * 0.17, u.getY(k) * q * 0.55 + i * 0.29); }); return [g, at(0, y, 0)]; }; return fuse([[g], base(2.0, 0.5, 0.84, -0.07), base(1.78, 0.16, 0.62, 0.24)]); })();
