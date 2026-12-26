// 南境大監牢（單位公尺，y 往上）。地下三層、地上兩層，全部疊在同一座石塔裡；中央的升降井從最底層直通大廳
// ROOM：[名稱, x0, x1, y0, y1, z0, z1, 選項]
export const ROOF = 47.4, ROOM = [
  ['監牢', -21, 21, -3, 47.4, -18, 18], ['', -1.95, 1.95, 27, 31.75, -31, -16.8, { door: 1, mouth: -1 }]
];
const D = (x0, x1, z0, z1, y) => [x0, x1, z0, z1, y, 'r', -1, '門'];
// 樓板：[x0, x1, z0, z1, y, 種類, 敵人數, 名稱]
export const PLAT = [
  [-4.6, 4.6, 3.45, 4.95, 9.8, 'r', 1, '井邊石橋'], [-4.6, 4.6, -4.95, -3.45, 18.4, 'r', 1, '井邊石橋'], D(-1.9, 1.9, -31, -18, 27)
];
export const RAMP = [], LAD = [], GEAR = [], MOV = [], AXE = [], CRUSH = [], ROLL = [], FRAG = [], DROP = [];
// 踏板毒箭：[踏板x, z, y, 箭孔x, 箭孔z]
export const PLATE = [[16.5, 0.5, 0, 20.7, 0.5], [-8, -12, 9, -8, -17.7], [8, 11.5, 18, 8, 17.7], [-16.5, -1, 27, -20.7, -1]];
export const FIRE = [[-10.9 - 4.2, 7.6, 0], [18.4, 2.4, 9], [-18.4, -2.6, 18], [9.4, -11.5, 27], [-14, 13, 36]];
// 絞盤：一層一座，轉動後升起通往上一層的鐵柵
export const SWITCH = [[18.6, 15.4, 0], [-18.6, -15.4, 9], [18.6, 15.4, 18]];
export const CHEST = [[-1.6, 16.6, 0, 3.14], [0, -16.6, 0, 0], [19.6, -3.4, 0, -1.57], [-19.6, 0, 9, 1.57], [0, 16.6, 9, 3.14], [8, -16.6, 9, 0], [0, -16.6, 18, 0], [0, 16.6, 18, 3.14], [19.6, 0, 18, -1.57], [-19.6, -12, 27, 1.57], [19.4, 14, 27, -1.57], [19.4, 13.4, 36, -1.57]];
export const TORCH = [[-6.6, -4.2, 27], [6.6, -4.2, 27], [-6.6, 4.2, 27], [6.6, 4.2, 27], [-17.6, -15.6, 36], [17.6, -15.6, 36], [-17.6, 5.6, 36], [17.6, 5.6, 36], [-19.6, -5, 36], [19.6, -5, 36], [-3, -16.8, 36], [3, -16.8, 36], [-2.6, 9.6, 36], [2.6, 9.6, 36], [18, 16.4, 36], [-8, 9.6, 36], [-2.7, -17.2, 27], [2.7, -17.2, 27], [-1.5, -29.6, 27], [1.5, -29.6, 27], [-12.1, -15, 0], [-3.6, 17.2, 18], [4.6, 11, 18]];
// 內牆：[x0, x1, z0, z1, y0, 高]
const wl = (x0, x1, z0, z1, y, h) => [x0, x1, z0, z1, y, h];
export const WALL = [];
// 每一層：[名稱, x0, x1, z0, z1, 基準高, 牆頂, 直向隔線 x, 橫向隔線 z, 封住的門, 每間的高低, 敵人數, 只能往下跳的門, 樓板上的洞, 樓板底, 整面敞開的隔線]。敞開的兩間要一樣高，合成一間大房間
const X5 = [-12, -4, 4, 12], Z3 = [-5, 5];
export const GRID = [
  ['最底層', -21, 21, -18, 18, 0, 8.7, X5, Z3, ['x0,2', 'x0,1', 'x2,0', 'z1,4', 'z0,4'], [[1.2, 1.2, 0.8, 2, 3.2], [-1, 0, 0, 0, 1.6], [0, -1.2, 1.2, 1.2, 2.8]], 13, [], [], undefined, ['x1,1', 'x2,1', 'x0,0', 'x2,2']],
  ['地下二層', -21, 21, -18, 18, 9, 8.7, X5, Z3, ['x3,0', 'x0,1', 'z1,0', 'x1,2'], [[2, 2, 0.4, 0.4, 0], [0.4, 0.8, null, 0.8, 1.6], [3.2, 2, 0.4, 2, 2]], 15, [], [], 8.7, ['x1,1', 'x2,1', 'z0,2', 'z1,2', 'x0,0', 'x2,0', 'x3,2']],
  ['地下一層', -21, 21, -18, 18, 18, 8.7, X5, Z3, ['z0,4', 'x2,0'], [[0.8, 0.8, 2, 1.2, 3.2], [1.2, 0.4, null, 0.4, 0.4], [0, 1.6, 1.6, 1.6, 0.4]], 16, [], [], 17.7, ['x1,1', 'x2,1', 'z0,2', 'z1,2', 'x0,0', 'x1,2', 'x2,2', 'z1,4']],
  ['守衛大廳', -21, 21, -18, 18, 27, 8.7, [-12, 12], Z3, ['z1,1', 'z0,2'], [[1.2, 0, 0], [2.4, 0, 0.8], [3.2, 2, 0.8]], 14, [], [[-2.75, 2.75, -2.75, 2.75, 1]], 26.7, ['z0,1', 'x1,0', 'z1,2']],
  ['典獄長大廳', -21, 21, -18, 18, 36, 11.4, [], [8], [], [[0], [0]], 0, [], [], 35.7]
];
// CELL：每間的地板 [x0, x1, z0, z1, y, 第幾區]；STEP：石階 [x0, x1, z0, z1, 頂, 底, 第幾區]
export const CELL = [], STEP = [];
// 上樓的長石階：[起點x, 中線z, 往哪邊(±1), 寬, 起點高, 終點高, 下層是第幾層]，上面的樓板自動開口
export const FLIGHT = [[13.2, -16.9, 1, 2.2, 3.2, 9, 0], [-13.2, 16.9, -1, 2.2, 12.2, 18, 1], [13.2, -16.9, 1, 2.2, 21.2, 27, 2], [-13.2, 16.9, -1, 2.2, 30.2, 36, 3]];
for (const [x, z, s, w, a, b, g] of FLIGHT) { const n = Math.ceil((b - a) / 0.4 - 0.01), S = 0.45, e = x + s * (n - 1) * S; for (let k = 1; k < n; k++) { const p = x + s * (k - 1) * S, q = x + s * k * S; STEP.push([Math.min(p, q), Math.max(p, q), z - w / 2, z + w / 2, a + (b - a) * k / n, a, g]); } GRID[g + 1][13].push([Math.min(x - s * 0.9, e), Math.max(x - s * 0.9, e), z - w / 2, z + w / 2, 1]); }
// 一塊地板挖掉洞，剩下的切成幾塊長方形
const carve = (r, hs) => { let l = [r]; for (const [a, b, c, d] of hs) l = l.flatMap(q => { const x0 = Math.max(q[0], a), x1 = Math.min(q[1], b), z0 = Math.max(q[2], c), z1 = Math.min(q[3], d); if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return [q]; return [[q[0], q[1], q[2], z0], [q[0], q[1], z1, q[3]], [q[0], x0, z0, z1], [x1, q[1], z0, z1]].filter(v => v[1] - v[0] > 0.02 && v[3] - v[2] > 0.02); }); return l; };
GRID.forEach(([, x0, x1, z0, z1, y, h, xs, zs, shut, HT, , jump, hole = [], b0, wide = []], g) => { const X = [x0, ...xs, x1], Z = [z0, ...zs, z1], T = 0.4, G = 1.3, H = 3.3, S = 0.45, at = (i, j) => HT[j][i];
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { if (HT[j][i] === null) continue; const [a, b, c, d, e] = [X[i], X[i + 1], Z[j], Z[j + 1], y + at(i, j)]; for (const q of carve([a, b, c, d], hole)) CELL.push([...q, e, g, b0]); }
  // 一道牆：line 牆的位置，a~b 牆的範圍，A 低座標那邊的高度，B 高座標那邊的高度
  const wall = (al, line, a, b, A, B, key) => { if (wide.includes(key)) return; if (A === null) A = B; if (B === null) B = A; const lo = y + Math.min(A, B), hi = y + Math.max(A, B), top = y + h, m = (a + b) / 2, put = (p, q, u, v) => v > u + 0.05 && WALL.push(al ? wl(line - T, line + T, p, q, u, v - u) : wl(p, q, line - T, line + T, u, v - u)); if (shut.includes(key)) return put(a, b, lo, top); put(a, m - G, lo, top); put(m + G, b, lo, top); put(m - G, m + G, hi + H, top);
    if (hi - lo < 0.05) return; const s = A < B ? -1 : 1, st = (u, v, t) => { const p = line + s * u, q = line + s * v, c = Math.min(p, q), d = Math.max(p, q); STEP.push(al ? [c, d, m - G, m + G, t, lo, g] : [m - G, m + G, c, d, t, lo, g]); }; st(0, T + 0.02, hi); if (jump.includes(key)) return; const n = Math.ceil((hi - lo) / 0.4 - 0.01); for (let k = 1; k < n; k++) st(T + (k - 1) * S, T + k * S, hi - (hi - lo) * k / n); };
  xs.forEach((x, i) => { for (let j = 0; j < Z.length - 1; j++) wall(true, x, Z[j], Z[j + 1], at(i, j), at(i + 1, j), `x${i},${j}`); });
  zs.forEach((z, j) => { for (let i = 0; i < X.length - 1; i++) wall(false, z, X[i] + (i ? T : 0), X[i + 1] - (i < X.length - 2 ? T : 0), at(i, j), at(i, j + 1), `z${j},${i}`); }); 
  // 敞開的隔間：轉角立石柱撐住樓板
  const post = new Set(); for (const k of wide) { const [i, j] = k.slice(1).split(',').map(Number); for (const q of k[0] === 'x' ? [[X[i + 1], Z[j]], [X[i + 1], Z[j + 1]]] : [[X[j], Z[i + 1]], [X[j + 1], Z[i + 1]]]) if (q[0] > x0 && q[0] < x1 && q[1] > z0 && q[1] < z1) post.add(q.join()); }
  for (const k of post) { const [a, b] = k.split(',').map(Number); WALL.push(wl(a - 0.62, a + 0.62, b - 0.62, b + 0.62, y, h)); } });
// 房裡的東西跟著地板高低走
const lev = (x, z, y) => { for (const [, x0, x1, z0, z1, b, , xs, zs, , HT] of GRID) if (Math.abs(b - y) < 0.3 && x > x0 && x < x1 && z > z0 && z < z1) return b + (HT[zs.filter(v => z > v).length][xs.filter(v => x > v).length] ?? 0); return y; };
export const HOLE = [];
for (const l of [PLATE, FIRE, SWITCH, CHEST, TORCH]) for (const q of l) q[2] = lev(q[0], q[1], q[2]);
// 石柱：[x, z, y, 高]
export const COL = []; for (const x of [-18.2, 18.2]) for (const z of [-12, -5, 2]) COL.push([x, z, 36, 10.4]);
for (const x of [-10.6, 10.6]) for (const z of [-3.4, 3.4]) COL.push([x, z, 27, 8.2]);
// 每間點一盞火把
for (const [, x0, x1, z0, z1, y, , xs, zs, , HT] of GRID.slice(0, 4)) { const X = [x0, ...xs, x1], Z = [z0, ...zs, z1]; for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { if (HT[j][i] === null || y === 27 && i === 1 && j < 2) continue; const l = (i + j) % 2, tx = l ? X[i] + 0.95 : X[i + 1] - 0.95, tz = j === 2 ? Z[j] + 0.95 : Z[j + 1] - 0.95; TORCH.push([tx, tz, lev(tx, tz, y)]); } }
export const LIFT = { w: 5.4, y0: 0, y1: 27 };
// 鐵柵：[x, z, 寬, 深, y, 高, 種類, 開門那側 x, z, 名稱]。w0～w2 由同一層的絞盤升起
export const GATE = [[-18.4, 12.6, 1.5, 0.3, 0, 3, 'cell', -18.4, 14, '牢門'], [12, -11.5, 0.5, 2.6, 3.2, 3.3, 'w0', 10, -11.5, '往地下二層的鐵柵'], [-12, 11.5, 0.5, 2.6, 12.2, 3.3, 'w1', -10, 11.5, '往地下一層的鐵柵'], [12, -11.5, 0.5, 2.6, 21.2, 3.3, 'w2', 10, -11.5, '往守衛大廳的鐵柵'], [0, 8, 2.6, 0.6, 36, 3.3, 'hall', 0, 10, '典獄長的門'], [0, -20.6, 3.9, 0.5, 27, 4.75, 'exit', 0, -18, '監牢大門']];
// 牢房的鐵欄：[x0, x1, z0, z1, 地板高, 高]
export const BARS = [[-20.9, -19.15, 12.6, 12.6, 0, 3], [-17.65, -16.4, 12.6, 12.6, 0, 3], [-16.4, -16.4, 12.6, 17.9, 0, 3]];
// 靠外牆的一排牢房：[朝哪一面牆, 沿牆從哪到哪, 樓層, 間數, 深]，n 北 s 南 e 東 w 西
export const JAIL = [['n', -20.4, -13, 0, 2, 3], ['s', 12.8, 16.4, 0, 1, 2.6], ['n', -11.2, -5, 0, 2, 2.6], ['n', 4.9, 11.2, 0, 2, 2.8], ['s', 13, 20.6, 9, 2, 3], ['n', -20.6, -20.6, 9, 0, 3], ['s', 5, 11.2, 9, 2, 2.8], ['n', -11.2, -9.6, 9, 0, 3], ['n', -20.6, -13, 18, 2, 3], ['s', -11.2, -5, 18, 2, 2.8]].filter(j => j[4]);
for (const [s, a, b, y, n, dp] of JAIL) { const Z = s === 'n' ? -18 : 18, k = s === 'n' ? 1 : -1, F = Z + k * dp, h = lev((a + b) / 2, F + k * 0.3, y); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; WALL.push(wl(x - 0.18, x + 0.18, Math.min(Z, F), Math.max(Z, F), h, 3.4)); } BARS.push([a, b, F, F, h, 3.1, 1]); WALL.push(wl(a - 0.18, b + 0.18, F - 0.2, F + 0.2, h + 3.1, 0.55)); }
// 水牢：[x0, x1, z0, z1, 水面高]，泡在水裡走不快
export const WATER = [[-21, -12, -5, 5, -0.42], [-12, -4, 5, 18, -0.62]];
