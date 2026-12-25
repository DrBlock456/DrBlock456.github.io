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
export const tf = m => m.T || PIT[m.d];
export const MOUTHS = []; for (const d in PIT) for (const m of PIT[d].MOUTH) { m.d = d; MOUTHS.push(m); }
export const mouth = k => MOUTHS.find(m => m.k === k);
// 站在（或鏡頭在）洞口後面的隧道裡時，傳回隧道地面的高度
export const holeAt = (x, z) => { for (const m of MOUTHS) { if (m.T) continue; const dx = x - m.x, dz = z - m.z, s = dx * m.ix + dz * m.iz; if (s > -0.6 && s < 14 && Math.abs(dx * m.iz - dz * m.ix) < 1.95) return m.y; } return null; };
export const HH = 4.7;
// 地形著色器：挖掉隧道口
export const HOLE = () => { const f = n => { const s = n.toFixed(4); return n < 0 ? `(${s})` : s; }; return MOUTHS.filter(m => !m.T).map(m => `{vec3 q=wP-vec3(${f(m.x)},${f(m.y)},${f(m.z)});float s=q.x*${f(m.ix)}+q.z*${f(m.iz)},l=abs(q.x*${f(m.iz)}-q.z*${f(m.ix)});if(s>-.05&&s<18.&&l<2.2&&q.y>-.6&&q.y<4.95)discard;}`).join(''); };
