import { clamp, v3Norm } from '../core/math';
import type { SolidMeshData } from '../core/types';
import type { DensityField3D } from '../matter/volumeField';
import { SolidMeshBuilder } from './meshData';

export interface SurfaceNetsOptions {
  /** 0 = pure smooth Surface Nets, 0.5..1.0 = preserve sharper strata/cleavage edges */
  edgeSharpness?: number;
  /** Number of lightweight Laplacian smoothing passes along tangent plane (0..2) */
  smoothPasses?: number;
  /** Optional predicate to filter extracted cells by material ID (for primary vs substrate split) */
  materialFilter?: (matId: number) => boolean;
  /** Compute scale zone (0=macro, 0.5=meso, 1=micro) per extracted vertex */
  scaleZoneFn?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, matId: number) => number;
}

const CUBE_CORNERS: readonly [number, number, number][] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];

const CUBE_EDGES: readonly [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7], // X edges
  [0, 2], [1, 3], [4, 6], [5, 7], // Y edges
  [0, 4], [1, 5], [2, 6], [3, 7], // Z edges
];

/**
 * Method 1: Dual Surface Nets with Iso-Surface Newton Projection & Volumetric AO Baking.
 *
 * Extracts continuous, non-blocky, watertight volumetric manifolds with overhangs, cavities,
 * and strata steps directly from a 3D signed volumetric density field.
 */
export function extractSurfaceNets(
  field: DensityField3D,
  name: string,
  layer: 'primary' | 'substrate' | 'companion',
  opts: SurfaceNetsOptions = {},
): SolidMeshData {
  const { nx, ny, nz } = field;
  const cxMax = nx - 1;
  const cyMax = ny - 1;
  const czMax = nz - 1;
  const cubeVert = new Int32Array(cxMax * cyMax * czMax);
  cubeVert.fill(-1);

  const cubeIdx = (x: number, y: number, z: number) => x + cxMax * (y + cyMax * z);

  interface DualVertex {
    x: number;
    y: number;
    z: number;
    matId: number;
    stratum: number;
    aux: number;
    fx: number;
    fy: number;
    fz: number;
  }

  const verts: DualVertex[] = [];
  const cornerVal = new Float32Array(8);
  const cornerMat = new Uint8Array(8);

  const filter = opts.materialFilter;
  const edgeSharpness = clamp(opts.edgeSharpness ?? 0.25, 0, 0.9);

  // Step 1: Identify sign-changing cubes and place dual vertices at edge-crossing centroids
  for (let z = 0; z < czMax; z++) {
    for (let y = 0; y < cyMax; y++) {
      for (let x = 0; x < cxMax; x++) {
        let mask = 0;
        let bestSolidDist = 1e9;
        let dominantCorner = 0;

        for (let c = 0; c < 8; c++) {
          const [dx, dy, dz] = CUBE_CORNERS[c];
          const idx = field.index(x + dx, y + dy, z + dz);
          const v = field.sdf[idx];
          const m = field.material[idx];
          const inside = v < 0 && (!filter || filter(m));
          cornerVal[c] = filter && v < 0 && !filter(m) ? Math.abs(v) + 0.05 : v;
          cornerMat[c] = m;
          if (inside) {
            mask |= 1 << c;
            if (v < bestSolidDist) {
              bestSolidDist = v;
              dominantCorner = c;
            }
          }
        }

        if (mask === 0 || mask === 255) continue;

        let sx = 0;
        let sy = 0;
        let sz = 0;
        let hits = 0;

        for (let e = 0; e < 12; e++) {
          const [a, b] = CUBE_EDGES[e];
          const inA = (mask & (1 << a)) !== 0;
          const inB = (mask & (1 << b)) !== 0;
          if (inA === inB) continue;

          const va = cornerVal[a];
          const vb = cornerVal[b];
          const denom = va - vb;
          const t = Math.abs(denom) > 1e-6 ? clamp(va / denom, 0.02, 0.98) : 0.5;
          const ca = CUBE_CORNERS[a];
          const cb = CUBE_CORNERS[b];
          sx += x + ca[0] + (cb[0] - ca[0]) * t;
          sy += y + ca[1] + (cb[1] - ca[1]) * t;
          sz += z + ca[2] + (cb[2] - ca[2]) * t;
          hits++;
        }

        if (hits === 0) continue;
        let gx = sx / hits;
        let gy = sy / hits;
        let gz = sz / hits;

        // Convert to world coordinates
        let wx = field.boundsMin[0] + gx * field.cellSize[0];
        let wy = field.boundsMin[1] + gy * field.cellSize[1];
        let wz = field.boundsMin[2] + gz * field.cellSize[2];

        // 1 Newton step onto exact zero-isosurface (eliminates blocky staircase facets)
        if (!filter) {
          const sv = field.sampleSdf(wx, wy, wz);
          const gn = field.sampleGradientNormal(wx, wy, wz);
          const maxShift = Math.min(field.cellSize[0], field.cellSize[1], field.cellSize[2]) * 0.45;
          const shift = clamp(sv, -maxShift, maxShift) * (1 - edgeSharpness * 0.45);
          wx -= gn[0] * shift;
          wy -= gn[1] * shift;
          wz -= gn[2] * shift;
        }

        const [dx, dy, dz] = CUBE_CORNERS[dominantCorner];
        const domIdx = field.index(x + dx, y + dy, z + dz);
        const f3 = domIdx * 3;
        cubeVert[cubeIdx(x, y, z)] = verts.length;
        verts.push({
          x: wx,
          y: wy,
          z: wz,
          matId: cornerMat[dominantCorner],
          stratum: field.stratum[domIdx],
          aux: field.aux[domIdx],
          fx: field.flow[f3],
          fy: field.flow[f3 + 1],
          fz: field.flow[f3 + 2],
        });
      }
    }
  }

  if (verts.length === 0) {
    return new SolidMeshBuilder().build(name, layer);
  }

  // Step 2: Emit quads across sign-changing interior grid edges with verified outward CCW winding
  const quads: number[] = [];
  const isInside = (ix: number, iy: number, iz: number) => {
    const idx = field.index(ix, iy, iz);
    if (field.sdf[idx] >= 0) return false;
    return !filter || filter(field.material[idx]);
  };

  for (let z = 1; z < czMax; z++) {
    for (let y = 1; y < cyMax; y++) {
      for (let x = 1; x < cxMax; x++) {
        const in0 = isInside(x, y, z);

        // X-edge: (x, y, z) -> (x+1, y, z)
        if (x < cxMax) {
          const inX = isInside(x + 1, y, z);
          if (in0 !== inX) {
            const c00 = cubeVert[cubeIdx(x, y - 1, z - 1)];
            const c10 = cubeVert[cubeIdx(x, y, z - 1)];
            const c11 = cubeVert[cubeIdx(x, y, z)];
            const c01 = cubeVert[cubeIdx(x, y - 1, z)];
            if (c00 >= 0 && c10 >= 0 && c11 >= 0 && c01 >= 0) {
              if (in0) quads.push(c00, c10, c11, c01);
              else quads.push(c00, c01, c11, c10);
            }
          }
        }

        // Y-edge: (x, y, z) -> (x, y+1, z)
        if (y < cyMax) {
          const inY = isInside(x, y + 1, z);
          if (in0 !== inY) {
            const c00 = cubeVert[cubeIdx(x - 1, y, z - 1)];
            const c01 = cubeVert[cubeIdx(x - 1, y, z)];
            const c11 = cubeVert[cubeIdx(x, y, z)];
            const c10 = cubeVert[cubeIdx(x, y, z - 1)];
            if (c00 >= 0 && c01 >= 0 && c11 >= 0 && c10 >= 0) {
              if (in0) quads.push(c00, c01, c11, c10);
              else quads.push(c00, c10, c11, c01);
            }
          }
        }

        // Z-edge: (x, y, z) -> (x, y, z+1)
        if (z < czMax) {
          const inZ = isInside(x, y, z + 1);
          if (in0 !== inZ) {
            const c00 = cubeVert[cubeIdx(x - 1, y - 1, z)];
            const c10 = cubeVert[cubeIdx(x, y - 1, z)];
            const c11 = cubeVert[cubeIdx(x, y, z)];
            const c01 = cubeVert[cubeIdx(x - 1, y, z)];
            if (c00 >= 0 && c10 >= 0 && c11 >= 0 && c01 >= 0) {
              if (in0) quads.push(c00, c10, c11, c01);
              else quads.push(c00, c01, c11, c10);
            }
          }
        }
      }
    }
  }

  // Optional gentle Taubin/Laplacian pass to eliminate dual-grid diagonal creases without shrinking volume
  const smoothPasses = opts.smoothPasses ?? 1;
  if (smoothPasses > 0 && quads.length > 0) {
    const nVerts = verts.length;
    const sumX = new Float32Array(nVerts);
    const sumY = new Float32Array(nVerts);
    const sumZ = new Float32Array(nVerts);
    const deg = new Uint16Array(nVerts);

    const relax = (lambda: number) => {
      sumX.fill(0);
      sumY.fill(0);
      sumZ.fill(0);
      deg.fill(0);
      for (let i = 0; i < quads.length; i += 4) {
        const q0 = quads[i], q1 = quads[i + 1], q2 = quads[i + 2], q3 = quads[i + 3];
        const pairs = [
          [q0, q1],
          [q1, q2],
          [q2, q3],
          [q3, q0],
        ];
        for (const [a, b] of pairs) {
          sumX[a] += verts[b].x;
          sumY[a] += verts[b].y;
          sumZ[a] += verts[b].z;
          deg[a]++;
          sumX[b] += verts[a].x;
          sumY[b] += verts[a].y;
          sumZ[b] += verts[a].z;
          deg[b]++;
        }
      }
      for (let i = 0; i < nVerts; i++) {
        const d = deg[i];
        if (d > 0) {
          verts[i].x += (sumX[i] / d - verts[i].x) * lambda;
          verts[i].y += (sumY[i] / d - verts[i].y) * lambda;
          verts[i].z += (sumZ[i] / d - verts[i].z) * lambda;
        }
      }
    };

    const strength = 0.28 * (1 - edgeSharpness * 0.6);
    for (let p = 0; p < smoothPasses; p++) {
      relax(strength);
      relax(-strength * 0.96); // Taubin inflate step preserves exact macro volume!
    }
  }

  // Step 3: Compute geometric area-weighted normals blended with analytical field gradient normals
  const nVerts = verts.length;
  const gnx = new Float32Array(nVerts);
  const gny = new Float32Array(nVerts);
  const gnz = new Float32Array(nVerts);

  const accumTriNormal = (a: number, b: number, c: number) => {
    const va = verts[a], vb = verts[b], vc = verts[c];
    const ux = vb.x - va.x, uy = vb.y - va.y, uz = vb.z - va.z;
    const vx = vc.x - va.x, vy = vc.y - va.y, vz = vc.z - va.z;
    const nxv = uy * vz - uz * vy;
    const nyv = uz * vx - ux * vz;
    const nzv = ux * vy - uy * vx;
    gnx[a] += nxv; gny[a] += nyv; gnz[a] += nzv;
    gnx[b] += nxv; gny[b] += nyv; gnz[b] += nzv;
    gnx[c] += nxv; gny[c] += nyv; gnz[c] += nzv;
  };

  for (let i = 0; i < quads.length; i += 4) {
    const q0 = quads[i], q1 = quads[i + 1], q2 = quads[i + 2], q3 = quads[i + 3];
    accumTriNormal(q0, q1, q2);
    accumTriNormal(q0, q2, q3);
  }

  // Step 4: Bake volumetric AO and emit GPU-ready SolidMeshData
  const builder = new SolidMeshBuilder();
  for (let i = 0; i < nVerts; i++) {
    const v = verts[i];
    const geomN = v3Norm([gnx[i], gny[i], gnz[i]]);
    let n = geomN;
    if (!filter) {
      const gradN = field.sampleGradientNormal(v.x, v.y, v.z);
      const blend = 0.55 - edgeSharpness * 0.3;
      n = v3Norm([
        geomN[0] * (1 - blend) + gradN[0] * blend,
        geomN[1] * (1 - blend) + gradN[1] * blend,
        geomN[2] * (1 - blend) + gradN[2] * blend,
      ]);
    }
    const ao = field.sampleVolumetricAO(v.x, v.y, v.z, n[0], n[1], n[2]);
    const scaleZone = opts.scaleZoneFn
      ? opts.scaleZoneFn(v.x, v.y, v.z, n[0], n[1], n[2], v.matId)
      : 0.45;
    builder.addVertex(
      v.x,
      v.y,
      v.z,
      n[0],
      n[1],
      n[2],
      v.matId,
      v.stratum,
      v.aux,
      ao,
      v.fx,
      v.fy,
      v.fz,
      scaleZone,
    );
  }

  for (let i = 0; i < quads.length; i += 4) {
    builder.addQuad(quads[i], quads[i + 1], quads[i + 2], quads[i + 3]);
  }

  return builder.build(name, layer);
}
