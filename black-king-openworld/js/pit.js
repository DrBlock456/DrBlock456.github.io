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
export const MOUTHS = []; for (const d in PIT) for (const m of PIT[d].MOUTH) { m.d = d; MOUTHS.push(m); }
export const mouth = k => MOUTHS.find(m => m.k === k);
// 站在（或鏡頭在）洞口後面的隧道裡時，傳回隧道地面的高度
export const holeAt = (x, z) => { for (const m of MOUTHS) { const dx = x - m.x, dz = z - m.z, s = dx * m.ix + dz * m.iz; if (s > -0.6 && s < 14 && Math.abs(dx * m.iz - dz * m.ix) < 1.95) return m.y; } return null; };
export const HH = 4.7;
// 地形著色器：挖掉隧道口
export const HOLE = () => { const f = n => { const s = n.toFixed(4); return n < 0 ? `(${s})` : s; }; return MOUTHS.map(m => `{vec3 q=wP-vec3(${f(m.x)},${f(m.y)},${f(m.z)});float s=q.x*${f(m.ix)}+q.z*${f(m.iz)},l=abs(q.x*${f(m.iz)}-q.z*${f(m.ix)});if(s>-.05&&s<18.&&l<2.2&&q.y>-.6&&q.y<4.95)discard;}`).join(''); };
