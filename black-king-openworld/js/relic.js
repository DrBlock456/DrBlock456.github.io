// 棋墓的兩把武器：裂棺巨斧、送葬燈杖。模型直接用程式做，格式和載入的模型一樣（握柄沿著 z 軸，刃朝 ±y）
import * as T from './three.js?v=9f01ff2f';
import { tex } from './model.js?v=9f01ff2f';
const PI = Math.PI, TL = ['#34393e', '#b9c3c8', '#b98d3e', '#3a2a20', '#1d1a1a', '#eafff9', '#8d8f86', '#59636a'];
// 永夜之都的武器用的顏色：深藍鋼、亮銀、星金、木、黑皮、星光、灰石、藍鐵
const TN = ['#34477f', '#c6d0e8', '#d49b3e', '#4a3324', '#26191a', '#bfe2ff', '#707a96', '#4d5e9c'], maps = {}, atlas = (TL_ = TL) => maps[TL_[0]] ??= (() => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 256; let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  TL_.forEach((col, i) => { const X = i % 4 * 128, Y = (i >> 2) * 128; g.save(); g.beginPath(); g.rect(X, Y, 128, 128); g.clip(); g.fillStyle = col; g.fillRect(X, Y, 128, 128); if (i !== 5) { const v = g.createLinearGradient(X, Y, X, Y + 128); v.addColorStop(0, 'rgba(255,255,255,.16)'); v.addColorStop(1, 'rgba(0,0,0,.26)'); g.fillStyle = v; g.fillRect(X, Y, 128, 128); for (let k = 0; k < 90; k++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.08)'; const q = 2 + r() * 14; g.fillRect(X + r() * 128, Y + r() * 128, i === 1 ? q * 4 : q, i === 1 ? 1.4 : q * 0.6); } if (i === 3) for (let k = 0; k < 12; k++) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(X, Y + k * 11, 128, 3); } } g.restore(); }); return tex(c); })();
function build(n, f, tl) {
  const P = [], N = [], UV = [], I = []; const add = (g, t, x = 0, y = 0, z = 0, o = {}) => { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new T.Vector3(...(o.s || [1, 1, 1]))); g = g.clone(); g.applyMatrix4(m); const b = P.length / 3, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(q.getX(i), q.getY(i), q.getZ(i)); UV.push((t % 4 + 0.05 + 0.9 * u.getX(i)) / 4, ((t >> 2) + 0.05 + 0.9 * (1 - u.getY(i))) / 2); } if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i); };
  // 圓柱沿著 z 軸：從 z0 到 z1
  const rod = (t, r0, r1, z0, z1, n = 14) => add(new T.CylinderGeometry(r1, r0, z1 - z0, n).rotateX(PI / 2), t, 0, 0, (z0 + z1) / 2); f(add, rod);
  return { n, h: { nv: P.length / 3, ni: I.length }, P: new Float32Array(P), W: null, N: new Float32Array(N), UV: new Float32Array(UV), I: new Uint16Array(I), map: atlas(tl) };
}
export const RELIC = {
  // 開山鎬：長木柄、鐵箍，鎬頭一邊是長尖、一邊是扁鑿
  pick: () => build('pick', (add, rod) => {
    rod(3, 3.3, 3.5, -84, 98); rod(4, 4.0, 4.0, -60, -14); for (const z of [-62, -37, -12, 60]) rod(2, 4.7, 4.7, z - 1.6, z + 1.6); add(new T.SphereGeometry(5.2, 14, 10), 0, 0, 0, -86); const C = 90;
    const S = new T.Shape(); S.moveTo(-64, -20); S.quadraticCurveTo(-36, 3, -9, 8); S.lineTo(9, 8); S.quadraticCurveTo(30, 5, 45, -5); S.lineTo(48, 1); S.quadraticCurveTo(30, 16, 9, 19); S.lineTo(-9, 19); S.quadraticCurveTo(-40, 16, -64, -20); const g = new T.ExtrudeGeometry(S, { depth: 5.4, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.8, bevelSegments: 2, curveSegments: 18 }).translate(0, -13, -2.7), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + 66) / 118, (p.getY(i) + 36) / 46); g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, -1, 0), new T.Vector3(0, 0, 1), new T.Vector3(-1, 0, 0))).translate(0, 0, C); add(g, 0);
    const E = new T.Shape(); E.moveTo(-66, -22); E.quadraticCurveTo(-52, -4, -38, 0.5); E.lineTo(-36, 13); E.quadraticCurveTo(-54, 5, -66, -22); for (const [q, w] of [[E, 6.4]]) { const h = new T.ExtrudeGeometry(q, { depth: w, bevelEnabled: true, bevelSize: 1.3, bevelThickness: 1.1, bevelSegments: 1, curveSegments: 14 }).translate(0, -13, -w / 2), v = h.attributes.uv, o = h.attributes.position; for (let i = 0; i < o.count; i++) v.setXY(i, (o.getX(i) + 68) / 34, (o.getY(i) + 38) / 40); h.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, -1, 0), new T.Vector3(0, 0, 1), new T.Vector3(-1, 0, 0))).translate(0, 0, C); add(h, 1); } add(new T.BoxGeometry(9.5, 4.5, 10), 1, 0, -47.5, C - 14.5, { rx: 0.30 });
    add(new T.BoxGeometry(12.5, 19, 15), 0, 0, 0, C + 0.5); for (const s of [-1, 1]) { add(new T.CylinderGeometry(3.0, 3.0, 2, 14).rotateZ(PI / 2), 2, s * 6.8, 0, C + 0.5); add(new T.BoxGeometry(13.4, 2.2, 16), 2, 0, s * 9.2, C + 0.5); } rod(0, 4.6, 5.6, 74, 83, 10); rod(2, 5.0, 4.0, 98, 103, 10); rod(0, 3.4, 1.0, 103, 107, 10);
  }),
  // 殘月彎刀：直柄往前一段後，寬刃向外彎成半輪月亮，刃上嵌一道金線
  khopesh: () => build('khopesh', (add, rod) => {
    rod(4, 3.0, 2.8, -19, 13, 12); for (const z of [-16, -10, -4, 2, 8]) rod(2, 3.3, 3.3, z - 0.5, z + 0.5); add(new T.SphereGeometry(4.0, 14, 10), 2, 0, 0, -21); add(new T.TorusGeometry(4.2, 1.1, 8, 20).rotateY(PI / 2), 1, 0, 0, -27); rod(2, 4.4, 5.0, 11, 15, 12); rod(0, 3.4, 2.6, 15, 36, 8); rod(2, 4.0, 4.0, 33, 36, 10); rod(2, 4.0, 4.0, 22, 24, 10);
    const N = 40, bl = (d, a, b, t, o, u0 = 0, u1 = 1) => { const s = new T.Shape(), L = [], Q = []; for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N, th = -1.42 + 2.62 * u, r = 40, w = u < 0.62 ? 3.4 + 7.6 * Math.sin(u / 0.62 * PI * 0.5) : 11 * Math.pow(1 - (u - 0.62) / 0.38, 0.72), z = 73 + Math.sin(th) * r, y = 6 - Math.cos(th) * r * 0.62; const nz = Math.sin(th), ny = -Math.cos(th); L.push([z + nz * w * a, y + ny * w * a]); Q.push([z + nz * w * b, y + ny * w * b]); } s.moveTo(...L[0]); for (const q of L.slice(1)) s.lineTo(...q); for (const q of Q.reverse()) s.lineTo(...q); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: o, bevelThickness: o * 0.8, bevelSegments: 1 }).translate(0, 0, -d / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - 28) / 90, (p.getY(i) + 34) / 50); g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, -1, 0), new T.Vector3(1, 0, 0))); add(g, t); };
    bl(0.5, 1.0, -0.42, 1, 0.45); bl(2.6, 0.30, -0.55, 0, 0.35, 0, 0.985); bl(3.3, 0.02, -0.12, 2, 0.1, 0.05, 0.84); for (const u of [0.25, 0.42, 0.59]) { const th = -1.42 + 2.62 * u; add(new T.OctahedronGeometry(1.7, 0), 5, 0, -(6 - Math.cos(th) * 24.8) , 73 + Math.sin(th) * 40, { s: [1.2, 1, 1] }); }
  }),
  // 斷誓軍刀：寬而微彎的單刃，刀背厚，護手是金色的半環
  oath: () => build('oath', (add, rod) => {
    rod(3, 3.1, 2.8, -19, 9, 12); for (const z of [-13, -5, 3]) rod(2, 3.35, 3.35, z - 0.7, z + 0.7); add(new T.SphereGeometry(4.2, 14, 10), 2, 0, 0, -21); add(new T.OctahedronGeometry(2.4, 0), 6, 0, 0, -25.5);
    const N = 30, at = u => 7 * Math.pow(u, 1.9), wd = u => (u < 0.72 ? 5.6 + 1.5 * Math.sin(u / 0.72 * PI * 0.5) : 7.1 * (1 - Math.pow((u - 0.72) / 0.28, 1.7))), bl = (d, k, t, z0, z1, o) => { const s = new T.Shape(), a = [], b = []; for (let i = 0; i <= N; i++) { const u = i / N, z = z0 + (z1 - z0) * u; a.push([z, at(u) + wd(u) * k[0]]); b.push([z, at(u) - wd(u) * k[1]]); } s.moveTo(...a[0]); for (const q of a.slice(1)) s.lineTo(...q); for (const q of b.reverse()) s.lineTo(...q); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: o, bevelThickness: o * 0.8, bevelSegments: 1 }).translate(0, 0, -d / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - z0) / (z1 - z0), (p.getY(i) + 9) / 26); g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, -1, 0), new T.Vector3(1, 0, 0))); add(g, t); };
    bl(0.5, [0.30, 0.95], 1, 11, 112, 0.5); bl(2.4, [0.55, 0.05], 0, 11, 96, 0.35); bl(3.0, [0.02, -0.08], 2, 14, 78, 0.12);
    rod(2, 4.6, 5.4, 7, 11, 12); add(new T.BoxGeometry(5.4, 25, 3.2), 2, 0, 0, 9.4); for (const s of [-1, 1]) add(new T.SphereGeometry(2.7, 12, 8), 2, 0, s * 13, 9.4); add(new T.TorusGeometry(14, 1.25, 8, 26, PI).rotateY(PI / 2).rotateX(PI / 2), 2, 0, -1, -4.6);
  }),
  coffin: () => build('coffin', (add, rod) => {
    rod(4, 3.4, 3.4, -84, 116); rod(3, 4.1, 4.1, -62, -8); for (const z of [-64, -38, -6, 12]) rod(2, 4.9, 4.9, z - 2, z + 2); add(new T.SphereGeometry(6, 14, 10), 2, 0, 0, -87); rod(0, 5.5, 3, -84, -78);
    // 兩片大斧刃：外層亮鋼、內層暗鐵，斧面上鑲著金色的棺釘
    const C = 74, bl = (k, d, t) => { for (const s of [1, -1]) { const h = new T.Shape(); h.moveTo(4, 11); h.quadraticCurveTo(24, 14, 34 - k * 2, 45 - k * 6); h.quadraticCurveTo(62 - k * 6.5, 7, 35 - k * 2, -47 + k * 6); h.quadraticCurveTo(24, -15, 4, -11); h.lineTo(4, 11); const g = new T.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelSize: 1, bevelThickness: 1.1, bevelSegments: 2, curveSegments: 18 }).translate(0, 0, -d / 2); { const b = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < b.count; i++) u.setXY(i, b.getX(i) / 64, (b.getY(i) + 50) / 100); } g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, s, 0), new T.Vector3(0, 0, 1), new T.Vector3(s, 0, 0))).translate(0, 0, C); add(g, t); } }; bl(0, 2.2, 1); bl(1, 5.4, 0);
    rod(0, 7.6, 7.6, C - 14, C + 14, 8); rod(2, 8.6, 8.6, C - 17, C - 13, 8); rod(2, 8.6, 8.6, C + 13, C + 17, 8); for (const s of [-1, 1]) for (const [y, z] of [[20, 0], [27, 13], [27, -13]]) for (const x of [-1, 1]) add(new T.SphereGeometry(2.1, 8, 6), 2, x * 3.6, s * y, C + z); for (const x of [-1, 1]) { add(new T.BoxGeometry(2, 5, 19), 2, x * 7.4, 0, C); add(new T.BoxGeometry(2, 13, 4.6), 2, x * 7.4, 0, C + 3.4); }
    rod(0, 5.4, 4.2, 112, 118); rod(1, 4.2, 0.2, 118, 140, 8);
  }),
  lampstaff: () => build('lampstaff', (add, rod) => {
    rod(4, 3.0, 2.8, -108, 110); rod(3, 3.7, 3.7, -88, -30); for (const z of [-110, -90, -28, 6, 46, 96]) rod(2, 4.3, 4.3, z - 1.7, z + 1.7); rod(0, 0.3, 3.4, -124, -110, 8); rod(0, 5.2, 3.6, 100, 108); rod(2, 6.2, 6.2, 107, 110);
    // 金色的燈環，裡面吊著一盞燈
    const C = 133; add(new T.TorusGeometry(24, 2.7, 10, 40).rotateY(PI / 2), 2, 0, 0, C); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; add(new T.ConeGeometry(2.4, 8, 6), 0, 0, Math.sin(a) * 28.5, C + Math.cos(a) * 28.5, { rx: PI / 2 - a + 0 }); }
    rod(5, 7.4, 9.0, C - 11, C + 9, 8); for (let i = 0; i < 6; i++) { const a = i * PI / 3; add(new T.BoxGeometry(1.5, 1.5, 24), 0, Math.sin(a) * 9.4, Math.cos(a) * 9.4, C - 1); } rod(0, 9.8, 11.2, C - 14, C - 10, 8); rod(0, 11.6, 3, C + 9, C + 17, 8); rod(0, 1.6, 1.6, C - 26, C - 13, 8); rod(0, 1.6, 1.6, C + 16, C + 26, 8);
    rod(0, 4.8, 4.2, C + 25, C + 29, 8); rod(1, 4.0, 0.2, C + 29, C + 49, 8);
  }),
  // ---- 永夜之都 ----
  // 墜星弓：兩支往前彎的藍鋼弓臂，鑲金箍和星星。弦和箭另外做，會跟著拉弓動
  gun9: () => build('gun9', (add, rod) => {
    for (const e of [-1, 1]) { const p = new T.CatmullRomCurve3(BOW.map(q => new T.Vector3(0, q[0] * e, q[1]))); add(new T.TubeGeometry(p, 34, 4.3, 10), 0); for (const [t, r] of [[0.13, 5.8], [0.42, 5.5], [0.74, 5.2]]) { const q = p.getPoint(t), d = p.getTangent(t); add(new T.CylinderGeometry(r, r, 7, 14), 2, q.x, q.y, q.z, { rx: Math.atan2(d.z, d.y) }); } const w = p.getPoint(0.58); add(star(12, 0.3), 2, 0, w.y, w.z + 6, { ry: PI / 2 }); add(new T.ConeGeometry(3.6, 15, 10), 2, 0, e * 153, 22, { rx: e > 0 ? 0.5 : PI - 0.5 }); }
    add(new T.CylinderGeometry(5.0, 5.0, 26, 14), 4, 0, 0, 35); for (const y of [-14, 14]) add(new T.CylinderGeometry(6.4, 6.4, 4, 16), 2, 0, y, 35); add(new T.OctahedronGeometry(4.6), 5, 0, 0, 42);
  }, TN),
  // 鐘匠巨槌：槌頭是一口鐘，鐘口朝下，背面是方鐵砧
  maul: () => build('maul', (add, rod) => {
    rod(3, 4.0, 4.2, -88, 84); rod(4, 4.8, 4.8, -62, -14); for (const z of [-64, -38, -12, 40, 62]) rod(2, 5.6, 5.6, z - 1.8, z + 1.8); add(new T.SphereGeometry(6.2, 14, 10), 2, 0, 0, -90); const Z = 92, L = (a, t) => add(nuv(new T.LatheGeometry(a.map(q => new T.Vector2(...q)), 34)), t, 0, 0, Z);
    L([[25, -40], [32, -42], [34, -37], [29, -28], [25, -10], [22.5, 8], [17, 17], [0, 19]], 2); L([[0, -24], [19, -27], [25, -40]], 4); add(new T.SphereGeometry(9, 16, 12), 1, 0, -34, Z); for (const [y, r] of [[-28, 29.4], [-2, 24.4]]) add(new T.TorusGeometry(r, 1.9, 8, 40).rotateX(PI / 2), 0, 0, y, Z); for (let i = 0; i < 6; i++) { const a = i * PI / 3; add(star(6.4, 0.34), 1, Math.sin(a) * 27.4, -14, Z + Math.cos(a) * 27.4, { ry: a }); }
    add(new T.BoxGeometry(30, 20, 30), 0, 0, 27, Z); for (const y of [17.5, 36.5]) add(new T.BoxGeometry(34, 4, 34), 2, 0, y, Z); add(new T.BoxGeometry(25, 6, 25), 7, 0, 41, Z);
  }, TN),
  // 雙城：鐵柄上架著一座橫放的塔樓，兩頭都是城垛，兩側各鑲一扇城門
  bastion: () => build('bastion', (add, rod) => {
    rod(0, 4.2, 4.4, -88, 70); rod(4, 5.0, 5.0, -62, -14); for (const z of [-64, -38, -12, 40, 62]) rod(2, 5.8, 5.8, z - 1.8, z + 1.8); rod(2, 6.4, 2.4, -98, -88, 8); rod(2, 7.4, 9.4, 64, 72, 8); const Z = 92, D = (r0, r1, y0, y1, t) => add(new T.CylinderGeometry(r1, r0, y1 - y0, 8).rotateY(PI / 8), t, 0, (y0 + y1) / 2, Z);
    D(22, 22, -30, 30, 6); for (const e of [-1, 1]) { D(e > 0 ? 22 : 28, e > 0 ? 28 : 22, e > 0 ? 24 : -31, e > 0 ? 31 : -24, 6); D(28, 28, e > 0 ? 31 : -39, e > 0 ? 39 : -31, 6); D(21, 21, e > 0 ? 39 : -40, e > 0 ? 40 : -39, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; add(new T.BoxGeometry(11, 9, 6), 6, Math.sin(a) * 22.6, e * 42, Z + Math.cos(a) * 22.6, { ry: a }); } add(new T.CylinderGeometry(24.4, 24.4, 3, 8).rotateY(PI / 8), 2, 0, e * 20, Z); }
    for (const e of [-1, 1]) { const X = e * 21; add(new T.BoxGeometry(5, 34, 27), 3, X, 0, Z); for (const q of [-1, 1]) { add(new T.BoxGeometry(7, 38, 3.4), 7, X, 0, Z + q * 14); add(new T.BoxGeometry(7, 3.4, 31), 7, X, q * 18, Z); add(new T.BoxGeometry(6.4, 2.4, 27), 7, X, q * 8, Z); } const C = X + e * 3.4; add(new T.BoxGeometry(2, 17, 9), 2, C, 0, Z); add(new T.BoxGeometry(2.4, 3, 15), 2, C, -8, Z); add(new T.BoxGeometry(2.4, 5, 14), 2, C, 7, Z); for (const q of [-1, 0, 1]) add(new T.BoxGeometry(2.4, 4, 3.2), 2, C, 11, Z + q * 5.4); }
    rod(2, 9, 6, Z + 21, Z + 27, 8); rod(1, 4.5, 0.3, Z + 27, Z + 40, 6);
  }, TN),
  // 星爐：藍鋼長柄，前端的彎月托著一座鏤空的香爐，裡面關著一顆星
  censer: () => build('censer', (add, rod) => {
    rod(0, 2.9, 2.9, -108, 104); rod(4, 3.7, 3.7, -88, -30); for (const z of [-110, -90, -28, 8, 48, 88]) rod(2, 4.2, 4.2, z - 1.7, z + 1.7); rod(2, 0.3, 3.4, -124, -110, 8); rod(2, 5.4, 3.4, 98, 106); const C = 134;
    add(new T.TorusGeometry(25, 2.4, 10, 40, PI * 1.24).rotateZ(-PI * 1.12).rotateY(PI / 2).rotateX(PI / 2), 0, 0, 0, C); for (const e of [-1, 1]) add(new T.ConeGeometry(2.6, 13, 8), 1, 0, e * 23, C + 14, { rx: PI / 2 - e * 0.35 });
    const L = (a, t) => add(nuv(new T.LatheGeometry(a.map(q => new T.Vector2(...q)), 26).rotateX(PI / 2)), t, 0, 0, C); L([[0, -21], [7, -19.5], [14, -13], [17, -5], [17.6, -3], [14.5, -3]], 2); L([[14.5, 5], [17, 5], [15.5, 9], [9, 17], [3, 23], [0, 24]], 2); L([[15.6, -5], [18.6, -4.4], [18.6, -2.6], [15.6, -2]], 0); rod(1, 2.6, 0.3, C + 23, C + 40, 8);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; add(new T.CylinderGeometry(1.0, 1.0, 9, 6).rotateX(PI / 2), 2, Math.sin(a) * 15.6, Math.cos(a) * 15.6, C + 1); if (i % 2) add(new T.ConeGeometry(1.8, 8, 5), 1, Math.sin(a) * 21, Math.cos(a) * 21, C - 3.4, { rz: -a }); }
  }, TN),
  // 星針：渾天儀當護手的細劍
  needle: () => build('needle', (add, rod) => {
    rod(1, 2.7, 0.5, 14, 130, 4); rod(5, 1.5, 0.4, 20, 104, 4); rod(2, 3.0, 3.4, 10, 22, 10); rod(4, 2.8, 3.0, -17, 11, 12); for (const z of [-14, -8, -2, 4]) rod(2, 3.2, 3.2, z - 0.5, z + 0.5); add(new T.OctahedronGeometry(5), 5, 0, 0, -21);
    for (const [a, b, r] of [[0, 0, 12.5], [0.55, 0.5, 11.2], [-0.55, -0.5, 11.2]]) add(new T.TorusGeometry(r, 1.0, 8, 36), 2, 0, 0, 12, { rx: a, ry: b }); for (const e of [-1, 1]) { add(new T.CylinderGeometry(1.0, 1.7, 13, 8).rotateZ(PI / 2), 2, e * 17, 0, 12); add(new T.OctahedronGeometry(3), 5, e * 25, 0, 12); }
  }, TN)
};
// 弓臂經過的點 [y, z]
export const BOW = [[4, 35], [40, 44], [82, 37], [118, 22], [142, 14], [156, 19]];
const nuv = g => { const u = g.attributes.uv; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < u.count; i++) { a = Math.min(a, u.getX(i)); c = Math.max(c, u.getX(i)); b = Math.min(b, u.getY(i)); d = Math.max(d, u.getY(i)); } for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - a) / (c - a || 1), (u.getY(i) - b) / (d - b || 1)); return g; };
const star = (r, k) => { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * k : r; i ? s.lineTo(Math.sin(a) * q, Math.cos(a) * q) : s.moveTo(0, r); } return nuv(new T.ExtrudeGeometry(s, { depth: r * 0.18, bevelEnabled: true, bevelThickness: r * 0.12, bevelSize: r * 0.05, bevelSegments: 1 }).translate(0, 0, -r * 0.09)); };
// 彎刃：f(t) 是 [y, z, 寬]
const blade = (f, th, n = 22) => { const s = new T.Shape(), A = [], B = []; for (let i = 0; i <= n; i++) { const [y, z, w] = f(i / n); A.push([z, y + w / 2]); B.unshift([z, y - w / 2]); } [...A, ...B].forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); return nuv(new T.ExtrudeGeometry(s, { depth: th * 0.4, bevelEnabled: true, bevelThickness: th * 0.3, bevelSize: 0.7, bevelSegments: 1 }).translate(0, 0, -th * 0.2).rotateY(-PI / 2)); };
