// 地底的天然石隙：把腐木棋寨、沉沒的棋墓和永夜之都真的連在一起，一路走過去。
// 兩張圖各放一條形狀完全一樣的通道，在兩頭都看不到的彎道裡換手，畫面不中斷
import * as T from '../three.js?v=bb599636';
import { PARS, SKIN } from '../skin.js?v=bb599636';
const { sin, cos, min, max, abs, hypot, floor, PI } = Math, V = T.Vector3, cl = (x, a, b) => max(a, min(b, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lp = (a, b, t) => a + (b - a) * t;
const HW = 1.25, U = { uP: { value: new V() }, uI: { value: 1 } };
class Way {
  // k 哪一張圖；off 換到永夜之都要加多少；pts 中心線（以 k 的座標）；sw 換手的位置（0～1）
  constructor(k, off, pts, o) {
    Object.assign(this, { k, off, shut: false }, o); const c = new T.CatmullRomCurve3(pts.map(p => new V(...p)), false, 'centripetal'), L = this.L = c.getLength(), n = this.n = Math.round(L / 0.45); c.arcLengthDivisions = 600; c.updateArcLengths(); this.p = c.getSpacedPoints(n); this.d = L / n; this.t = this.p.map((_, i) => { const a = this.p[max(0, i - 1)], b = this.p[min(n, i + 1)]; return new V(b.x - a.x, 0, b.z - a.z).normalize(); });
    this.S = L * o.sw; const X = this.p.map(q => q.x), Z = this.p.map(q => q.z); this.bb = [min(...X) - 3, max(...X) + 3, min(...Z) - 3, max(...Z) + 3];
  }
  hw(s) { return min(HW, this.w0(s, this.L) - 0.2); }
  H(s) { return this.h0(s, this.L); }
  // 最近的一點：s 走了多遠、l 離中心線多遠、f 地面高度
  at(x, y, z) {
    const b = this.bb; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) return null; let m = 1e9, j = 0; for (let i = 0; i <= this.n; i++) { const p = this.p[i], q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; j = i; } }
    const p = this.p[j], t = this.t[j], u = (x - p.x) * t.x + (z - p.z) * t.z, i = cl(j + u / this.d, 0, this.n), a = floor(i), e = min(this.n, a + 1), k = i - a, over = j === 0 && u < 0 ? -u : j === this.n && u > 0 ? u : 0;
    return { s: i * this.d, l: abs((x - p.x) * t.z - (z - p.z) * t.x), f: lp(this.p[a].y, this.p[e].y, k), over };
  }
  clear(x, y, z) { const q = this.at(x, y, z); if (!q || this.shut && q.s < 1.6) return -9; const h = this.H(q.s) - 0.15, u = y - q.f; if (u < -0.7 || u > h) return -9; if (q.over) return -q.over - max(0, q.l - this.hw(q.s)); return this.hw(q.s) * (1 - (max(0, u) / h) ** 2.5) ** 0.3 - q.l; }
}
export const WAY = {
  // 棋寨：升降機旁岩壁上一道天然的裂縫，往下繞到永夜之都的直井
  blight: new Way('blight', [-22, 198, 23.4], [[21.75, 62, -5.9], [21.85, 62, -7.6], [23, 62, -9.05], [25.4, 62, -9.2], [28.4, 61.9, -8.8], [32.5, 61.5, -7.4], [35.6, 61.1, -3.6], [35.4, 60.9, 1.4], [33.6, 60.7, 6], [34.4, 60.5, 11.4], [37.4, 60.2, 15.6], [41.6, 60.05, 17], [44.4, 60, 14.6], [45, 60, 10.4], [45, 60, 9.4]], { sw: 0.5, v0: 0, v1: 0, hide: 0, h0: (s, L) => 2.75 + 0.75 * sm(4, 9, s) + 1.7 * sm(L - 5, L, s), w0: (s, L) => 1.15 + 0.3 * sm(3, 8, s) + 0.9 * sm(L - 5, L, s) }),
  // 棋墓：主教聖堂石牆後面的暗道，通到下城一間空屋
  tomb: new Way('tomb', [-23, 88, 94], [[95, -92, -54], [91, -92, -54], [86.5, -92, -53.8], [82, -92.1, -54.6], [77.6, -92.3, -53.4], [74, -92.5, -49.6], [72.6, -92.5, -44], [73.4, -92.4, -39.6], [76.6, -92.1, -37], [80, -91.4, -36.7], [81.1, -90.9, -36.8], [82.6, -90.2, -38.4], [81.2, -89, -40.3], [79, -88.1, -40.3], [77.2, -88, -40.3], [76.4, -88, -40.3]], { sw: 0.5, v0: 1.8, v1: 0.75, hide: 13, h0: (s, L) => 3.2 + 1.2 * (1 - sm(1, 5, s)) + 0.9 * sm(L - 4, L - 1, s), w0: (s, L) => 1.4 + 0.35 * (1 - sm(1, 5, s)) + 0.35 * sm(L - 4, L - 1, s) })
};
const list = k => k === 'night' ? [[WAY.blight, 1], [WAY.tomb, 1]] : WAY[k] ? [[WAY[k], 0]] : [], LS = { night: list('night'), blight: list('blight'), tomb: list('tomb') };
export const wayClear = (k, x, y, z) => { let m = -9; for (const [w, n] of LS[k]) m = max(m, n ? w.clear(x - w.off[0], y - w.off[1], z - w.off[2]) : w.clear(x, y, z)); return m; };
export const wayFloor = (k, x, y, z, up = 0.62) => { for (const [w, n] of LS[k]) { const o = n ? w.off : [0, 0, 0], q = w.at(x - o[0], y - o[1], z - o[2]); if (!q || q.over || w.shut && q.s < 1.6 || q.l > HW + 0.4) continue; const f = q.f + o[1]; if (y > f - 1.2 && y < f + w.H(q.s) + 0.6 && f <= y + up) return f; } return null; };
// ---- 外觀：一圈一圈凹凸不平的岩壁 ----
const nz = (x, y, z) => 0.5 + 0.25 * sin(x * 1.7 + sin(z * 1.3) * 1.1) * cos(y * 1.9 + z * 0.7) + 0.16 * sin(x * 3.9 + y * 3.1 + 1) * sin(z * 4.3) + 0.09 * sin(x * 7.1 - z * 6.3 + y * 5.7);
let M; const mat = () => { if (M) return M; M = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.FrontSide }); M.defines = { USE_UV: '' }; M.onBeforeCompile = s => {
  Object.assign(s.uniforms, U, { uK: SKIN.k, uKn: SKIN.kn, uKg: { value: new V(1, 0, 1) }, uKq: SKIN.q, uKb: SKIN.b });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tg;attribute vec4 am;varying vec3 vW_,vN_,vT_;varying vec4 vA_;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW_=(modelMatrix*vec4(position,1.)).xyz;vN_=normal;vT_=tg;vA_=am;');
  s.fragmentShader = 'varying vec3 vW_,vN_,vT_;varying vec4 vA_;uniform vec3 uP;\n' + s.fragmentShader.replace('void main() {', PARS + 'void main() {').replace('#include <color_fragment>', `if(vA_.w>0.)discard;
kA=dFdx(vUv);kB=dFdy(vUv);vec3 c_=vec3(.105,.099,.094);kRock(vUv,kA,kB,1.,c_);float v_=texture2D(uKn,vUv*vec2(.11,.17)).r,m_=smoothstep(.5,.72,texture2D(uKn,vUv*vec2(.05,.4)+.3).r);c_*=(.62+.8*v_)*(1.-.35*m_);
vec3 N_=normalize(vN_),T_=normalize(vT_),B_=cross(N_,T_),n_=normalize(N_+T_*kN.x*.9+B_*kN.y*.9),l_=uP-vW_;float d_=dot(l_,l_);l_*=inversesqrt(d_);vec3 e_=normalize(cameraPosition-vW_);
float k_=(.22+.95*max(dot(n_,l_),0.))*2.6/(1.+.17*d_),g_=pow(max(dot(n_,normalize(l_+e_)),0.),22.)*(.10+.5*m_)*2.2/(1.+.12*d_);
diffuseColor.rgb=c_*(vColor.rgb*k_+vA_.rgb*(.55+.45*n_.y*sign(N_.y+.001)+.35*n_.x))+vColor.rgb*g_*.16;`).replace('#include <color_vertex>', ''); }; return M; };
// free：棋寨井裡的空間（通道伸出岩壁外的部分不畫）
export function wayMesh(k, free) {
  const G = new T.Group(); for (const [w, nn] of LS[k]) {
    const a0 = nn ? w.S - 17 : w.v0, a1 = nn ? w.L - w.v1 : w.S + 17, R = Math.ceil((a1 - a0) / 0.42), A = 26, B = 8, C = A + B, p = [], u = [], c = [], am = [], tg = [], ix = [], o = nn ? w.off : [0, 0, 0], warm = k === 'tomb' || w.k === 'tomb' ? [0.86, 0.92, 0.86] : [1.0, 0.70, 0.40];
    for (let r = 0; r <= R; r++) { const s = lp(a0, a1, r / R), i = cl(s / w.d, 0, w.n), a = floor(i), e = min(w.n, a + 1), q = w.p[a].clone().lerp(w.p[e], i - a), t = w.t[a].clone().lerp(w.t[e], i - a).normalize(), W = w.w0(s, w.L), H = w.H(s), en = sm(0, 2.5, min(s - w.v0, w.L - w.v1 - s)) * (w.k === 'tomb' && s > w.L - 14 ? 0.35 : w.k === 'blight' && s < 6 ? 0.2 : 1), nt = sm(w.L * 0.22, w.L * 0.8, s); let arc = 0, lx = 0, ly = 0;
      for (let j = 0; j <= C; j++) { let x, y; if (j <= A) { const g = PI * j / A, cx = cos(g), sy = sin(g); x = -W * Math.sign(cx) * abs(cx) ** 0.6; y = H * max(0, sy) ** 0.8; const X = q.x + t.z * x, Z = q.z - t.x * x, f = nz(X * 1.1, (q.y + y) * 1.1, Z * 1.1) * (0.12 + 0.46 * en) * min(1, y * 1.5), L = hypot(x / W, y / H) || 1; x += x / W / L * f; y += y / H / L * f; } else { x = W * (1 - 2 * (j - A) / B); y = j === C ? 0 : -0.05 * nz(q.x * 2 + x, 1, q.z * 2) * en; }
        if (j) arc += hypot(x - lx, y - ly); lx = x; ly = y; const X = q.x + t.z * x, Y = q.y + y, Z = q.z - t.x * x; p.push(X + o[0], Y + o[1], Z + o[2]); u.push(s, arc);   tg.push(t.x, 0, t.z);
        const F = (w.k === 'blight' ? lp(0.26, 1, sm(3, 16, s)) : 1) * lp(1, 0.78, sm(0.5, 0, abs(j - A) < 1 || j < 1 || j === C ? 0 : 1)); c.push(lp(warm[0], 0.50, nt) * F, lp(warm[1], 0.68, nt) * F, lp(warm[2], 1.12, nt) * F);
        const door = w.k === 'tomb' ? 1 - sm(0, 9, s) : 0, out = sm(w.L - 9, w.L, s), b = 0.05 + 0.35 * out; am.push(0.016 * (1 - nt) + 0.30 * door + b * 0.42 * nt + 0.02, 0.018 + 0.33 * door + b * 0.58 * nt, 0.018 + 0.31 * door + b * 1.0 * nt, free ? free(X, Y, Z) + 0.03 : -1); }
      { const q = u.length / 2 - C - 1, T0 = u[(q + A) * 2 + 1]; for (let j = 0; j <= C; j++) { const i = (q + j) * 2 + 1; if (j > A / 2) u[i] = T0 - u[i]; } }   // 紋路從兩邊的地面往上長，洞頂變高變低時才不會被拉歪
      if (r < R) for (let j = 0; j < C; j++) { const m = r * (C + 1) + j, n = m + C + 1; ix.push(m, n, m + 1, m + 1, n, n + 1); } }
    const g = new T.BufferGeometry(), F = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z)); F('position', p, 3); F('uv', u, 2); F('color', c, 3); F('am', am, 4); F('tg', tg, 3); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY((C + 1) * 8 + floor(A / 2)) > 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); }
    const m = new T.Mesh(g, mat()); m.castShadow = m.receiveShadow = false; m.name = 'way'; G.add(m);
    // 越靠近永夜之都，岩縫裡長出越多星石
    if (nn) { const K = new T.MeshBasicMaterial({ color: new T.Color(0.42, 0.9, 1.75), fog: false }), cg = new T.ConeGeometry(0.07, 0.5, 5).translate(0, 0.2, 0); let z = 7; const rn = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) { const s = lp(w.L * 0.6, w.L - 3.5, i / 8), j = Math.round(s / w.d), q = w.p[j], t = w.t[j], e = i & 1 ? 1 : -1; for (let h = 0; h < 3; h++) { const m = new T.Mesh(cg, K), l = e * (1.22 + 0.14 * rn()); m.position.set(q.x + t.z * l + o[0] + t.x * (h - 1) * 0.16, q.y - 0.05 + o[1], q.z - t.x * l + o[2] + t.z * (h - 1) * 0.16); m.rotation.set((rn() - 0.5) * 0.9, 0, (rn() - 0.5) * 0.9); m.scale.setScalar(0.5 + rn() * 0.7); G.add(m); } } }
  } return G;
}
// 突岩：跟洞裡同一種石頭
export function wayRock(g, tint) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, u = [], c = [], am = [], tg = []; for (let i = 0; i < p.count; i += 3) { const a = new V().fromBufferAttribute(p, i), b = new V().fromBufferAttribute(p, i + 1), d = new V().fromBufferAttribute(p, i + 2), n = b.clone().sub(a).cross(d.clone().sub(a)), up = abs(n.y) > max(abs(n.x), abs(n.z)); for (const q of [a, b, d]) { if (up) u.push(q.x, q.z); else u.push(Math.atan2(q.z + 9, q.x - 24) * 2.2, q.y); up ? tg.push(1, 0, 0) : tg.push(0, 0, 1); c.push(...tint); am.push(0.008, 0.006, 0.003, -1); } }
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('am', new T.Float32BufferAttribute(am, 4)); g.setAttribute('tg', new T.Float32BufferAttribute(tg, 3)); return new T.Mesh(g, mat()); }
// ---- 每一格：該換手就換手；洞裡的光從這一頭慢慢變成另一頭 ----
let last = null, told = 1; export const wayN = () => last ? last.n : null;
export function wayStep(D, P, G, ok) {
  last = null; if (!LS[D.k]) return; for (const [w, nn] of LS[D.k]) {
    const o = nn ? w.off : [0, 0, 0], x = P.x - o[0], y = P.y - o[1], z = P.z - o[2], q = w.at(x, y, z); if (w.k === 'blight' && !nn && !D.has('night') && P.y > 40 && P.y < 100 && hypot(P.x - 16.5, P.z + 9) < 9) D.fetch('night'); if (!q || w.clear(x, y + 0.2, z) < -0.45 || q.over > 1) continue;
    const to = nn ? w.k : 'night', dep = nn ? w.L - q.s : q.s; if (!D.has(to)) { if (!D.ready(to)) { if (!w.ld) { w.ld = 1; D.fetch(to).finally(() => { w.ld = 0; }); } } else if (dep > 6 && P.ground) { D.make(to); D.warm(D.ren, to); } }
    last = { w, nn, s: q.s, dep, n: sm(w.S - 9, w.S + 9, q.s), k: sm(1, 8, dep) };
    if (dep < 4.5 && !told) { told = 1; D.api.area(nn ? '永夜之都' : w.k === 'blight' ? '腐木棋寨' : '沉沒的棋墓'); }
    if (nn ? q.s < w.S - 0.6 : q.s > w.S + 0.6) { if (!D.has(to) || !ok()) { const i = Math.round(w.S / w.d), p = w.p[i], e = D.d.P; e.x = P.x = p.x + o[0]; e.z = P.z = p.z + o[2]; return; } const e = nn ? -1 : 1; D.hop(to, w.off[0] * e, w.off[1] * e, w.off[2] * e); told = 0; last.nn = nn ? 0 : 1; }
    return;
  }
}
const c0 = new T.Color(), HS = [new T.Color(0x9a8a6c), new T.Color(0x7f98d8)], HG = new T.Color(0x24262e), FG = new T.Color(0x05070b), FL = [new T.Color(0xffd9a8), new T.Color(0xc4d6ff)];
export function wayLight(D, P) {
  U.uP.value.set(P.x - sin(P.yaw) * 0.5, P.y + 2.0, P.z - cos(P.yaw) * 0.5); const d = D.d, S = d.scene, X = d.wl ??= (() => { const own = new Set(); for (const o of D.objs) o.traverse(q => own.add(q)); const l = []; S.traverse(q => { if (q.isLight && q !== d.fill && !own.has(q) && !(q.isPointLight && q.distance === 0.1)) l.push(q); }); return { l, h: l.find(q => q.isHemisphereLight), fc: S.fog.color.clone(), fl: d.fill.color.clone() }; })();
  X.b ??= [X.h.intensity, X.h.color.clone(), X.h.groundColor.clone()]; if (D.k === 'night' && X.d) { X.h.intensity = X.b[0]; X.h.color.copy(X.b[1]); X.h.groundColor.copy(X.b[2]); } if (X.d) { S.fog.color.copy(X.fc); d.fill.color.copy(X.fl); X.d = 0; } if (!last) return;
  const { k, n, w, nn, dep } = last; X.d = 1; for (const l of X.l) if (l !== X.h) l.intensity *= 1 - k; X.h.intensity = lp(X.h.intensity, 1.0, k); X.h.color.lerp(c0.copy(HS[0]).lerp(HS[1], n), k); X.h.groundColor.lerp(HG, k); S.fog.density = lp(S.fog.density, 0.012, k); S.fog.color.lerp(FG, k); d.fill.color.lerp(c0.copy(FL[0]).lerp(FL[1], n), k);
  if (nn && w.hide && dep > w.hide && d.w) for (const o of [d.w.W, d.w.water, d.w.king, ...d.w.FL]) o.visible = false;
}
