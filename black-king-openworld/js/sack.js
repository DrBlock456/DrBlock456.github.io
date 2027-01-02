import * as T from './three.js?v=ea5849b7';
// ---- 火藥包的模型：綁著麻繩的皮袋，上面一小截引信 ----
let bm = null; export function bagMesh() {
  if (!bm) { const M = (c, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: e }), v = a => a.map(q => new T.Vector2(...q)), rope = M(0xb8955c);
    const sack = new T.LatheGeometry(v([[0, -0.15], [0.09, -0.145], [0.145, -0.09], [0.155, -0.02], [0.125, 0.06], [0.06, 0.105], [0.045, 0.125], [0.075, 0.165], [0.05, 0.16], [0, 0.13]]), 20), p = sack.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + 0.035 * Math.sin(a * 5) * (p.getY(i) > -0.1 ? 1 : 0.3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } sack.computeVertexNormals();
    bm = [[sack, M(0x6e4a2c)], [new T.TorusGeometry(0.05, 0.013, 7, 18).rotateX(Math.PI / 2).translate(0, 0.118, 0), rope], [new T.TorusGeometry(0.157, 0.009, 6, 28).translate(0, -0.005, 0).scale(1, 1, 1), rope], [new T.TorusGeometry(0.157, 0.009, 6, 28).rotateY(Math.PI / 2), rope], [new T.CylinderGeometry(0.009, 0.009, 0.11, 6).translate(0, 0.19, 0).rotateZ(-0.18), M(0xd8c8a0)]]; }
  const g = new T.Group(); for (const [a, m] of bm) { const e = new T.Mesh(a, m); e.castShadow = true; g.add(e); } return g;
}
