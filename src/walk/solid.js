/* Solid surfaces: every static triangle in a grid, for standing on, bumping into, climbing and ray casts. */
import * as THREE from 'three';
const CELL = 4;
export class Solid {
  constructor(terrain) { this.terrain = terrain; this.tri = []; this.grid = new Map(); this.big = []; this.mark = null; this.q = 0; }
  add(root) {
    root.updateMatrixWorld(true);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    root.traverse(o => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.ghost || o.material.transparent || o.material.isShaderMaterial) return;
      const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
        this.push(a, b, c);
      }
    });
  }
  push(a, b, c) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return;
    const t = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, ny / l];
    const id = this.tri.push(t) - 1;
    const x0 = Math.floor(Math.min(a.x, b.x, c.x) / CELL), x1 = Math.floor(Math.max(a.x, b.x, c.x) / CELL), z0 = Math.floor(Math.min(a.z, b.z, c.z) / CELL), z1 = Math.floor(Math.max(a.z, b.z, c.z) / CELL);
    if ((x1 - x0 + 1) * (z1 - z0 + 1) > 220) { this.big.push(id); return; }
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 100003 + z; let g = this.grid.get(k); if (!g) this.grid.set(k, g = []); g.push(id); }
  }
  near(x, z, r, fn) {
    const q = ++this.q; if (!this.mark || this.mark.length < this.tri.length) this.mark = new Int32Array(this.tri.length + 1024);
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const g = this.grid.get(i * 100003 + j); if (g) for (const id of g) if (this.mark[id] !== q) { this.mark[id] = q; fn(this.tri[id]); }
    }
    for (const id of this.big) fn(this.tri[id]);
  }
  /* highest walkable surface at (x, z) that is not above `top` */
  ground(x, z, top) {
    let best = this.terrain(x, z);
    this.near(x, z, .01, t => {
      if (Math.abs(t[9]) < .55) return;
      const x0 = t[0], z0 = t[2], d = (t[5] - z0 !== 0 || t[3] - x0 !== 0) ? (t[5] - t[8]) * (x0 - t[6]) + (t[6] - t[3]) * (z0 - t[8]) : 0; if (!d) return;
      const l1 = ((t[5] - t[8]) * (x - t[6]) + (t[6] - t[3]) * (z - t[8])) / d, l2 = ((t[8] - z0) * (x - t[6]) + (x0 - t[6]) * (z - t[8])) / d, l3 = 1 - l1 - l2;
      if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) return;
      const y = l1 * t[1] + l2 * t[4] + l3 * t[7]; if (y <= top && y > best) best = y;
    });
    return best;
  }
  /* slide a body (radius r, feet at y) out of walls; returns the corrected [x, z] */
  push_out(x, y, z, r = .33, heights = [.8, 1.25, 1.65]) {
    const list = []; this.near(x, z, r + .1, t => { if (Math.max(t[1], t[4], t[7]) > y + .45 && Math.min(t[1], t[4], t[7]) < y + 2.1) list.push(t); });
    for (let it = 0; it < 3; it++) {
      let moved = false;
      for (const t of list) for (const h of heights) {
        const p = closest(x, y + h, z, t), dx = x - p[0], dy = y + h - p[1], dz = z - p[2], d = Math.hypot(dx, dy, dz);
        if (d >= r) continue;
        const dh = Math.hypot(dx, dz); if (dh < 1e-5) continue;
        const push = Math.sqrt(Math.max(0, r * r - dy * dy)) - dh; if (push <= 0) continue;
        x += dx / dh * push; z += dz / dh * push; moved = true;
      }
      if (!moved) break;
    }
    return [x, z];
  }
  /* distance to the first surface along a ray, or `max` */
  ray(ox, oy, oz, dx, dy, dz, max) {
    let best = max; const seen = new Set();
    const test = t => {
      const e1x = t[3] - t[0], e1y = t[4] - t[1], e1z = t[5] - t[2], e2x = t[6] - t[0], e2y = t[7] - t[1], e2z = t[8] - t[2];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-8) return;
      const sx = ox - t[0], sy = oy - t[1], sz = oz - t[2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) return;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) return;
      const d = (e2x * qx + e2y * qy + e2z * qz) / det; if (d > 0 && d < best) best = d;
    };
    for (let s = 0; s <= max + CELL; s += CELL * .5) {
      const k = Math.floor((ox + dx * Math.min(s, max)) / CELL) * 100003 + Math.floor((oz + dz * Math.min(s, max)) / CELL);
      if (!seen.has(k)) { seen.add(k); const g = this.grid.get(k); if (g) for (const id of g) test(this.tri[id]); }
      if (s > best + CELL) break;
    }
    for (const id of this.big) test(this.tri[id]);
    return best;
  }
}
/* closest point on a triangle (Ericson) */
function closest(px, py, pz, t) {
  const [ax, ay, az, bx, by, bz, cx, cy, cz] = t;
  const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az, apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; if (d1 <= 0 && d2 <= 0) return [ax, ay, az];
  const bpx = px - bx, bpy = py - by, bpz = pz - bz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) return [bx, by, bz];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [ax + abx * v, ay + aby * v, az + abz * v]; }
  const cpx = px - cx, cpy = py - cy, cpz = pz - cz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) return [cx, cy, cz];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [ax + acx * w, ay + acy * w, az + acz * w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return [bx + (cx - bx) * w, by + (cy - by) * w, bz + (cz - bz) * w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [ax + abx * v + acx * w, ay + aby * v + acy * w, az + abz * v + acz * w];
}
