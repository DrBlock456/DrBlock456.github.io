/* 光線與鏡頭：實拍天空 HDRI、太陽陰影、環境遮蔽、光暈、底片調色。畫質分 高／中／低 */
import { T, clamp } from './util.js';
import { HDRLoader } from '../lib/pp/HDRLoader.js';
import { EffectComposer } from '../lib/pp/EffectComposer.js';
import { RenderPass } from '../lib/pp/RenderPass.js';
import { ShaderPass } from '../lib/pp/ShaderPass.js';
import { UnrealBloomPass } from '../lib/pp/UnrealBloomPass.js';
import { GTAOPass } from '../lib/pp/GTAOPass.js';
export const SUN = new T.Vector3(-.56, .74, -.44).normalize();
export async function loadSky() { const t = await new HDRLoader().loadAsync(new URL('../tex/sky.hdr', import.meta.url).href); return t; }
export function setupSky(ren, scene, hdr) {
  const { data: d, width: w, height: h } = hdr.image, half = d instanceof Uint16Array, get = i => half ? T.DataUtils.fromHalfFloat(d[i]) : d[i], set = (i, v) => { d[i] = half ? T.DataUtils.toHalfFloat(v) : v; }; let best = 0, bi = 0; const hz = [0, 0, 0], up = [0, 0, 0]; let n = 0, nu = 0;
  for (let y = 0; y < h / 2; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, l = get(i) + get(i + 1) + get(i + 2); if (l > best) { best = l; bi = y * w + x; } if (l < 24) { up[0] += get(i); up[1] += get(i + 1); up[2] += get(i + 2); nu++; if (y > h * .46) { for (let k = 0; k < 3; k++) hz[k] += get(i + k); n++; } } }
  const avg = up.map(v => v / nu), hor = hz.map(v => v / n), lum = (avg[0] + avg[1] + avg[2]) / 3, gain = .62 / lum;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, g = clamp((y - h * .497) / (h * .02), 0, 1), kk = [.34, .32, .29]; for (let k = 0; k < 3; k++) set(i + k, Math.min(get(i + k) * gain, 26) * (1 - g) + kk[k] * .62 * g); } hdr.needsUpdate = true;
  hdr.mapping = T.EquirectangularReflectionMapping; hdr.minFilter = hdr.magFilter = T.LinearFilter; const px = bi % w, ph = ((px + .5) / w - .5) * Math.PI * 2, want = Math.atan2(SUN.z, SUN.x), rot = ph - want; // 把照片裡的太陽轉到場景的太陽方位
  const pm = new T.PMREMGenerator(ren); scene.environment = pm.fromEquirectangular(hdr).texture; scene.background = hdr; for (const e of [scene.environmentRotation, scene.backgroundRotation]) e.set(0, rot, 0); scene.environmentIntensity = .78; scene.backgroundIntensity = 1.05;
  const fc = new T.Color(hor[0] * gain * .9, hor[1] * gain * .9, hor[2] * gain * .9); const m = Math.max(fc.r, fc.g, fc.b); if (m > .95) fc.multiplyScalar(.95 / m); scene.fog = new T.FogExp2(fc, .0021);
}
const Final = { uniforms: { tDiffuse: { value: null }, t: { value: 0 }, hurt: { value: 0 }, asp: { value: 1 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;uniform sampler2D tDiffuse;uniform float t,hurt,asp;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=vU-.5;float r=dot(c*vec2(min(asp,1.6)*.75,1.),c*vec2(min(asp,1.6)*.75,1.));vec2 o=c*r*.0045;vec3 k=vec3(texture2D(tDiffuse,vU+o).r,texture2D(tDiffuse,vU).g,texture2D(tDiffuse,vU-o).b);k*=1.-.62*r;gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,1.24);vec3 s=sqrt(max(g,0.));s=mix(s,s*s*(3.-2.*s),.7);s+=(1.-s)*vec3(.004,.006,.011);s*=mix(vec3(.985,1.,1.018),vec3(1.014,1.,.975),smoothstep(.15,.8,l));g=s*s;gl_FragColor=vec4(g,1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=(h(gl_FragCoord.xy+fract(t)*vec2(311.,173.))-.5)*.022;}` };
export function makeLook(ren, scene, cam, sun) {
  const L = { q: 'mid', comp: null, w: 1, h: 1 }; ren.toneMapping = T.AgXToneMapping; ren.toneMappingExposure = 1.6;
  L.set = q => { L.q = q; ren.toneMappingExposure = q === 'low' ? 1.25 : 1.6; const sz = { high: 4096, mid: 2048, low: 1024 }[q]; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.setScalar(sz); sun.shadow.map?.dispose(); sun.shadow.map = null; } L.comp?.dispose(); L.gt?.dispose?.(); L.comp = L.gt = null;
    if (q !== 'low') { const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), c = L.comp = new EffectComposer(ren, rt); c.addPass(new RenderPass(scene, cam)); if (q === 'high') { const g = L.gt = new GTAOPass(scene, cam, 4, 4); g.updateGtaoMaterial({ radius: .7, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12, screenSpaceRadius: false }); g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 }); g.blendIntensity = .9; c.addPass(g); }
      L.bloom = new UnrealBloomPass(new T.Vector2(4, 4), .16, .55, 1.6); c.addPass(L.bloom); L.fin = new ShaderPass(Final); L.fin.material.toneMapped = true; c.addPass(L.fin); L.size(L.w, L.h, L.pr || 1); } };
  L.size = (w, h, pr) => { L.w = w; L.h = h; L.pr = pr; if (L.comp) { L.comp.setPixelRatio(pr); L.comp.setSize(w, h); L.fin.uniforms.asp.value = w / h; } };
  L.render = t => { if (L.comp) { L.fin.uniforms.t.value = t % 10; L.comp.render(); } else ren.render(scene, cam); };
  return L;
}
