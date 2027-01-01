// 地下城在大世界裡的位置：關卡藏在山裡，隧道通到外面。關卡座標 ↔ 世界座標只差一次平移和轉向
// 腐木棋寨：(x, y, z) → (CX + z, OY + y, CZ - x)，往左轉 90 度；齒輪古城：不轉，朝南進、朝北出
const CX = -203.4, CZ = -71.6, OY = 24.62 - 140, GX = -222, GY = 10.2, GZ = -323.98;
export const PIT = {
  blight: { at: [CX, CZ, 0], OY, TURN: Math.PI / 2, toW: (x, y, z) => [CX + z, OY + y, CZ - x], toL: (x, y, z) => [CZ - z, y - OY, x - CX],
    // 洞口：x、z 位置，y 地面高度，(ix, iz) 往洞裡的方向，far 從洞外往裡畫多遠
    MOUTH: [{ k: 'south', x: CX, z: -35.6, y: OY + 140, ix: 0, iz: -1, far: 50 }, { k: 'west', x: CX - 41.6, z: CZ - 21.4, y: OY + 140, ix: 1, iz: 0, far: 40 }, { k: 'east', x: CX + 63.4, z: CZ + 36, y: OY + 130.7, ix: -1, iz: 0, far: 40 }] },
  gear: { at: [GX, GZ + 40, 0], OY: GY, TURN: 0, toW: (x, y, z) => [GX + x, GY + y, GZ + z], toL: (x, y, z) => [x - GX, y - GY, z - GZ],
    MOUTH: [{ k: 'gate', x: GX, z: GZ + 94, y: GY + 2.4, ix: 0, iz: -1, far: 34 }, { k: 'top', x: GX, z: GZ - 27, y: GY + 62, ix: 0, iz: 1, far: 40 }] }
};
// 王城比外面看到的城還大：城門和王宮大門各有自己的換算，中間的路只在地圖上取個大概。洞口用遮片畫，兩邊的東西不會混在一起
const CG = [-192, 72.35, -407], CP = [54, 90.3, -693.6];
PIT.castle = { door: 1, at: [-69, -550, 0], OY: 0, TURN: -0.709, toW: (x, y, z) => { const u = (294 - z) / 430; return [CG[0] + 246 * u + 0.666 * x, CG[1] + y - 18, CG[2] - 286.6 * u + 0.572 * x]; }, toL: (x, y, z) => { const a = x - CG[0], b = z - CG[2], u = (a * 246 - b * 286.6) / 142655; return [(a * 0.666 + b * 0.572) / 0.7707, y - CG[1] + 18, 294 - u * 430]; },
  MOUTH: [{ k: 'city', x: CG[0], z: CG[2], y: CG[1], ix: 0, iz: -1, far: 34, hw: 3.2, hh: 8.6, T: { TURN: 0, toW: (x, y, z) => [CG[0] + x, CG[1] + y - 18, CG[2] + z - 294], toL: (x, y, z) => [x - CG[0], y - CG[1] + 18, z - CG[2] + 294] } },
    { k: 'palace', x: CP[0], z: CP[2], y: CP[1], ix: 0, iz: -1, far: 34, hw: 1.95, hh: 4.75, T: { TURN: Math.PI, toW: (x, y, z) => [CP[0] - x, CP[1] + y - 6, CP[2] - (z + 136)], toL: (x, y, z) => [CP[0] - x, y - CP[1] + 6, -136 - (z - CP[2])] } }] };
// 蒼月鏡廊：正中央的大鏡子就是入口，鏡子裡是另一片夜空下的前庭
export const GAL = [279, 79.6, -580.32], GALZ = 127.4, ARCH = { w: 4.2, y0: 9.2, y1: 13.15 };
PIT.mirror = { door: 1, at: [279, -590, 0], OY: 0, TURN: 0, toW: (x, y, z) => [279 + x * 0.4, y, -580 + (z - 128) * 0.08], toL: (x, y, z) => [(x - 279) / 0.4, y, (z + 580) / 0.08 + 128],
  MOUTH: [{ k: 'glass', x: GAL[0], z: GAL[2], y: GAL[1], ix: 0, iz: -1, far: 60, hw: 3.9, hh: 13, arch: ARCH, T: { TURN: 0, toW: (x, y, z) => [GAL[0] + x, GAL[1] + y, GAL[2] + z - GALZ], toL: (x, y, z) => [x - GAL[0], y - GAL[1], z - GAL[2] + GALZ] } }] };
// 南境大監牢：大門朝北，地下三層在地底下，外面只看得到地上兩層的石堡
export const JAIL = [-540, 12, 252];
PIT.prison = { door: 1, at: [JAIL[0], JAIL[2] + 20, 0], OY: 0, TURN: 0, toW: (x, y, z) => [JAIL[0] + x, JAIL[1] + y - 27, JAIL[2] + z + 31], toL: (x, y, z) => [x - JAIL[0], y - JAIL[1] + 27, z - JAIL[2] - 31],
  MOUTH: [{ k: 'jail', x: JAIL[0], z: JAIL[2], y: JAIL[1], ix: 0, iz: 1, far: 34, hw: 1.95, hh: 4.75, T: { TURN: 0, toW: (x, y, z) => [JAIL[0] + x, JAIL[1] + y - 27, JAIL[2] + z + 31], toL: (x, y, z) => [x - JAIL[0], y - JAIL[1] + 27, z - JAIL[2] - 31] } }] };
// 沉沒的棋墓：地窖口在風車高崖，墓本身在東北海上的灰島底下。兩邊靠灰霧寶箱相連
export const CEL = [-337.5, 25.3, -43.5]; const cw = (x, y, z) => [CEL[0] + x + 300, CEL[1] + y + 60, CEL[2] + z - 42], cl = (x, y, z) => [x - CEL[0] - 300, y - CEL[1] - 60, z - CEL[2] + 42];
// 灰島：關卡座標加上 (x, z) 就是世界座標；ring 小於 1 是島上，外面是海
export const ISL = { x: 495, z: -715, cx: 545, cz: -655, top: 62, ring: (x, z) => Math.hypot((x - 545) / 150, (z + 655) / 125) };
PIT.tomb = { door: 1, at: [540, -650, 0], OY: 0, TURN: 0, toW: (x, y, z) => x < -200 ? cw(x, y, z) : [Math.min(630, ISL.x + x), y, Math.max(-772, ISL.z + z)], toL: (x, y, z) => x < 200 ? cl(x, y, z) : [x - ISL.x, y, z - ISL.z],
  MOUTH: [{ k: 'cellar', n: '風車地窖', x: CEL[0], z: CEL[2], y: CEL[1], ix: 0, iz: -1, far: 34, hw: 1.4, hh: 3.3, up: 0.3, T: { TURN: 0, toW: cw, toL: cl } }] };
// 彎月寶庫：五座土丘，各通往一間圓廳。五間都在同一個場景裡，沿著 x 每隔 200 公尺一間
export const VAULT = [[212, -48, 13.3], [532, 60, 6.6], [504, -203, 9.9], [-446, -333, 9.6], [-138, -612, 81.5]], VX_ = 200;
{ const T_ = VAULT.map(([x, z, y], i) => ({ TURN: 0, toW: (a, b, c) => [x + a - i * VX_, y + b, z + c], toL: (a, b, c) => [a - x + i * VX_, b - y, c - z] })), at = x => T_[Math.min(4, Math.max(0, Math.round(x / VX_)))]; let bi = 0;
  PIT.vault = { door: 1, at: [0, 0, 0], OY: 0, TURN: 0, toW: (x, y, z) => at(x).toW(x, y, z), toL: (x, y, z) => { let d = 1e9; VAULT.forEach((q, i) => { const l = Math.hypot(q[0] - x, q[1] - z); if (l < d) { d = l; bi = i; } }); return T_[bi].toL(x, y, z); },
    MOUTH: VAULT.map(([x, z, y], i) => ({ k: 'vault' + i, n: '彎月寶庫', x, z, y, ix: 0, iz: -1, far: 40, hw: 1.4, hh: 3.3, T: T_[i] })) }; }
// 三座小型地牢：廢棄礦坑（風車丘北面的岩壁，朝南進）、淹水的水道（河岸，朝北進）、白棋墓穴（高原南坡，朝北進）
export const NOOK = { mine: [-364, -103, 13.6, 1, '廢棄礦坑'], sluice: [-434, -190, 3.4, -1, '淹水的水道'], crypt: [-226, -497, 80.6, -1, '白棋墓穴'] };
for (const k in NOOK) { const [x, z, y, d, n] = NOOK[k], T = { TURN: d > 0 ? Math.PI : 0, toW: (a, b, c) => [x - d * a, y + b, z - d * c], toL: (a, b, c) => [-d * (a - x), b - y, -d * (c - z)] }; PIT[k] = { door: 1, at: [x, z, 0], OY: 0, ...T, MOUTH: [{ k, n, x, z, y, ix: 0, iz: d, far: 34, hw: 1.5, hh: 3.3, por: k === 'mine' ? 2.8 : 0, T }] }; }
// 永夜之都：在地底深處，沒有洞口相連，坐古老的升降機過去。at 是升降機在地面的位置
export const LFT = { on: 0, y: 0, deep: 0, n: null }; // 古老的升降機：石盤現在的高度、有多深
export const NIGHT = [60, -14]; PIT.night = { door: 1, at: [NIGHT[0], NIGHT[1], 0], OY: 0, TURN: 0, toW: (x, y, z) => [NIGHT[0] + x * 0.3, y, NIGHT[1] + z * 0.3], toL: (x, y, z) => [(x - NIGHT[0]) / 0.3, y, (z - NIGHT[1]) / 0.3], MOUTH: [] };
export const tf = m => m.T || PIT[m.d];
export const MOUTHS = []; for (const d in PIT) for (const m of PIT[d].MOUTH) { m.d = d; MOUTHS.push(m); }
export const mouth = k => MOUTHS.find(m => m.k === k);
// 站在（或鏡頭在）洞口後面的隧道裡時，傳回隧道地面的高度
export const holeAt = (x, z) => { for (const m of MOUTHS) { if (m.T) continue; const dx = x - m.x, dz = z - m.z, s = dx * m.ix + dz * m.iz; if (s > -0.6 && s < 14 && Math.abs(dx * m.iz - dz * m.ix) < 1.95) return m.y; } return null; };
export const HH = 4.7;
// 地形著色器：挖掉隧道口
export const HOLE = () => { const f = n => { const s = n.toFixed(4); return n < 0 ? `(${s})` : s; }; return MOUTHS.filter(m => !m.T).map(m => `{vec3 q=wP-vec3(${f(m.x)},${f(m.y)},${f(m.z)});float s=q.x*${f(m.ix)}+q.z*${f(m.iz)},l=abs(q.x*${f(m.iz)}-q.z*${f(m.ix)});if(s>-.05&&s<18.&&l<2.2&&q.y>-.6&&q.y<4.95)discard;}`).join('') + `if(distance(wP.xz,vec2(${f(NIGHT[0])},${f(NIGHT[1])}))<5.3)discard;`; };
// 風車的土丘有一角壓在地窖門前，挖平。k 是原本高度保留幾成（w/data.png 裡的地面高度用同一條算式烤好了）
export function cellarCut(X, Z) { const { abs, max, min, hypot } = Math, x = X - CEL[0], z = Z - CEL[2], sm = a => { a = max(0, min(1, a)); return a * a * (3 - 2 * a); }; if (abs(x) < 3.1 && z > -6.5 && z < 0) return 0; const k = sm(hypot(max(abs(x) - 4.3, 0), max(-1.2 - z, z - 6, 0)) / 2.6); return z < -1.2 && abs(x) > 3.1 ? max(k, sm((-1.2 - z) / 2.4)) : k; }
