import { clamp, v3Add, v3Cross, v3Dot, v3Norm, v3Scale, type Vec3 } from '../core/math';
import type { SeededRng } from '../core/rng';
import type { SolidMeshData } from '../core/types';
import { MaterialId } from '../matter/materials';
import { SolidMeshBuilder } from './meshData';

export interface CrystalPrismSpec {
  origin: Vec3;
  axis: Vec3;
  length: number;
  radius: number;
  sides: number; // 6 for hexagonal quartz/jade, 5..7 for mineral variations
  taper: number;
  tipHeight: number;
  stepCount: number; // Terraced growth lamellae along prism shaft
  matId: MaterialId;
  seedOffset: number;
}

export interface PreparedCrystalPrism {
  spec: CrystalPrismSpec;
  u: Vec3;
  v: Vec3;
  cosPlanes: Float32Array;
  sinPlanes: Float32Array;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

/** Precomputes crystal basis, cleavage plane cosines/sines, and tight AABB once for 15x faster 3D SDF queries. */
export function prepareCrystalPrism(spec: CrystalPrismSpec): PreparedCrystalPrism {
  const ax = spec.axis;
  const ref: Vec3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = v3Norm(v3Cross(ref, ax));
  const v = v3Cross(ax, u);
  const cosPlanes = new Float32Array(spec.sides);
  const sinPlanes = new Float32Array(spec.sides);
  for (let i = 0; i < spec.sides; i++) {
    const a = (i / spec.sides) * Math.PI * 2 + spec.seedOffset;
    cosPlanes[i] = Math.cos(a);
    sinPlanes[i] = Math.sin(a);
  }
  const totalLen = spec.length + spec.tipHeight;
  const endX = spec.origin[0] + ax[0] * totalLen;
  const endY = spec.origin[1] + ax[1] * totalLen;
  const endZ = spec.origin[2] + ax[2] * totalLen;
  const baseX = spec.origin[0] - ax[0] * 0.3;
  const baseY = spec.origin[1] - ax[1] * 0.3;
  const baseZ = spec.origin[2] - ax[2] * 0.3;
  const pad = spec.radius + 0.35;
  return {
    spec,
    u,
    v,
    cosPlanes,
    sinPlanes,
    minX: Math.min(baseX, endX) - pad,
    maxX: Math.max(baseX, endX) + pad,
    minY: Math.min(baseY, endY) - pad,
    maxY: Math.max(baseY, endY) + pad,
    minZ: Math.min(baseZ, endZ) - pad,
    maxZ: Math.max(baseZ, endZ) + pad,
  };
}

/** Fast analytical signed distance to a prepared faceted stepped crystal prism. */
export function sdPreparedCrystalPrism(px: number, py: number, pz: number, p: PreparedCrystalPrism): number {
  if (px < p.minX || px > p.maxX || py < p.minY || py > p.maxY || pz < p.minZ || pz > p.maxZ) {
    return 10.0;
  }
  const spec = p.spec;
  const rx = px - spec.origin[0];
  const ry = py - spec.origin[1];
  const rz = pz - spec.origin[2];
  const ax = spec.axis;
  const h = rx * ax[0] + ry * ax[1] + rz * ax[2];

  const qx = rx - ax[0] * h;
  const qy = ry - ax[1] * h;
  const qz = rz - ax[2] * h;

  const lx = qx * p.u[0] + qy * p.u[1] + qz * p.u[2];
  const lz = qx * p.v[0] + qy * p.v[1] + qz * p.v[2];

  const shaftFrac = clamp(h / Math.max(0.05, spec.length), 0, 1);
  const terrace = Math.floor(shaftFrac * spec.stepCount) / Math.max(1, spec.stepCount);
  const baseRad = spec.radius * (1 - spec.taper * shaftFrac - terrace * 0.08);
  const tipExcess = Math.max(0, h - spec.length);
  const rad = h > spec.length ? baseRad * clamp(1 - tipExcess / Math.max(0.05, spec.tipHeight), 0, 1) : baseRad;

  let maxPlane = -1e9;
  for (let i = 0; i < spec.sides; i++) {
    const d = lx * p.cosPlanes[i] + lz * p.sinPlanes[i] - rad;
    if (d > maxPlane) maxPlane = d;
  }

  const dBottom = -h - 0.25;
  const dTop = h - (spec.length + spec.tipHeight);
  return Math.max(maxPlane, Math.max(dBottom, dTop));
}

/**
 * Method 2: Analytical Cleavage-Plane Faceted Crystal Mesh Extractor.
 */
export function buildFacetedCrystalClusterMesh(
  prisms: CrystalPrismSpec[],
  rng: SeededRng,
  name: string,
  layer: 'primary' | 'substrate' | 'companion',
): SolidMeshData {
  const builder = new SolidMeshBuilder();

  for (const spec of prisms) {
    const ax = v3Norm(spec.axis);
    const ref: Vec3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = v3Norm(v3Cross(ref, ax));
    const v = v3Cross(ax, u);
    const sides = spec.sides;

    const faceRadii: number[] = [];
    for (let i = 0; i < sides; i++) {
      faceRadii.push(spec.radius * rng.range(0.84, 1.14));
    }

    const ringCount = Math.max(3, spec.stepCount + 2);
    const rings: Vec3[][] = [];
    const ringH: number[] = [];

    for (let r = 0; r < ringCount; r++) {
      const t = r / (ringCount - 1);
      const stepDrop = r > 0 && r < ringCount - 1 && r % 2 === 1 ? 0.93 : 1.0;
      const height = -0.22 + t * (spec.length + 0.22);
      const taperScale = (1 - spec.taper * t) * stepDrop;
      const pts: Vec3[] = [];
      for (let i = 0; i < sides; i++) {
        const ang = (i / sides) * Math.PI * 2 + spec.seedOffset;
        const rad = faceRadii[i] * taperScale;
        const p = v3Add(
          v3Add(spec.origin, v3Scale(ax, height)),
          v3Add(v3Scale(u, Math.cos(ang) * rad), v3Scale(v, Math.sin(ang) * rad)),
        );
        pts.push(p);
      }
      rings.push(pts);
      ringH.push(t);
    }

    const tipOffset = v3Add(v3Scale(u, rng.signed() * spec.radius * 0.14), v3Scale(v, rng.signed() * spec.radius * 0.14));
    const tipPoint = v3Add(v3Add(spec.origin, v3Scale(ax, spec.length + spec.tipHeight)), tipOffset);
    const baseCenter = v3Add(spec.origin, v3Scale(ax, -0.3));

    const emitFacetQuad = (p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, s0: number, s1: number, ao0: number, ao1: number) => {
      const e1: Vec3 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const e2: Vec3 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      let fn = v3Norm(v3Cross(e1, e2));
      const mid: Vec3 = [
        (p0[0] + p1[0] + p2[0] + p3[0]) * 0.25 - spec.origin[0],
        (p0[1] + p1[1] + p2[1] + p3[1]) * 0.25 - spec.origin[1],
        (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25 - spec.origin[2],
      ];
      const radDir: Vec3 = [
        mid[0] - ax[0] * v3Dot(mid, ax),
        mid[1] - ax[1] * v3Dot(mid, ax),
        mid[2] - ax[2] * v3Dot(mid, ax),
      ];
      if (v3Dot(fn, radDir) < 0) {
        fn = [-fn[0], -fn[1], -fn[2]];
        const i0 = builder.addVertex(p0[0], p0[1], p0[2], fn[0], fn[1], fn[2], spec.matId, s0, s0, ao0, ax[0], ax[1], ax[2], 0.5);
        const i3 = builder.addVertex(p3[0], p3[1], p3[2], fn[0], fn[1], fn[2], spec.matId, s1, s1, ao1, ax[0], ax[1], ax[2], 0.5);
        const i2 = builder.addVertex(p2[0], p2[1], p2[2], fn[0], fn[1], fn[2], spec.matId, s1, s1, ao1, ax[0], ax[1], ax[2], 0.5);
        const i1 = builder.addVertex(p1[0], p1[1], p1[2], fn[0], fn[1], fn[2], spec.matId, s0, s0, ao0, ax[0], ax[1], ax[2], 0.5);
        builder.addQuad(i0, i3, i2, i1);
      } else {
        const i0 = builder.addVertex(p0[0], p0[1], p0[2], fn[0], fn[1], fn[2], spec.matId, s0, s0, ao0, ax[0], ax[1], ax[2], 0.5);
        const i1 = builder.addVertex(p1[0], p1[1], p1[2], fn[0], fn[1], fn[2], spec.matId, s0, s0, ao0, ax[0], ax[1], ax[2], 0.5);
        const i2 = builder.addVertex(p2[0], p2[1], p2[2], fn[0], fn[1], fn[2], spec.matId, s1, s1, ao1, ax[0], ax[1], ax[2], 0.5);
        const i3 = builder.addVertex(p3[0], p3[1], p3[2], fn[0], fn[1], fn[2], spec.matId, s1, s1, ao1, ax[0], ax[1], ax[2], 0.5);
        builder.addQuad(i0, i1, i2, i3);
      }
    };

    for (let r = 0; r < ringCount - 1; r++) {
      const a0 = clamp(0.32 + ringH[r] * 0.68, 0.28, 1.0);
      const a1 = clamp(0.32 + ringH[r + 1] * 0.68, 0.28, 1.0);
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        emitFacetQuad(rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i], ringH[r], ringH[r + 1], a0, a1);
      }
    }

    const topRing = rings[ringCount - 1];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const p0 = topRing[i];
      const p1 = topRing[j];
      const e1: Vec3 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const e2: Vec3 = [tipPoint[0] - p0[0], tipPoint[1] - p0[1], tipPoint[2] - p0[2]];
      let fn = v3Norm(v3Cross(e1, e2));
      if (v3Dot(fn, ax) < 0) {
        fn = [-fn[0], -fn[1], -fn[2]];
        const v0 = builder.addVertex(p0[0], p0[1], p0[2], fn[0], fn[1], fn[2], spec.matId, 0.92, 0.9, 0.94, ax[0], ax[1], ax[2], 0.72);
        const vt = builder.addVertex(tipPoint[0], tipPoint[1], tipPoint[2], fn[0], fn[1], fn[2], spec.matId, 1.0, 1.0, 1.0, ax[0], ax[1], ax[2], 0.9);
        const v1 = builder.addVertex(p1[0], p1[1], p1[2], fn[0], fn[1], fn[2], spec.matId, 0.92, 0.9, 0.94, ax[0], ax[1], ax[2], 0.72);
        builder.addTriangle(v0, vt, v1);
      } else {
        const v0 = builder.addVertex(p0[0], p0[1], p0[2], fn[0], fn[1], fn[2], spec.matId, 0.92, 0.9, 0.94, ax[0], ax[1], ax[2], 0.72);
        const v1 = builder.addVertex(p1[0], p1[1], p1[2], fn[0], fn[1], fn[2], spec.matId, 0.92, 0.9, 0.94, ax[0], ax[1], ax[2], 0.72);
        const vt = builder.addVertex(tipPoint[0], tipPoint[1], tipPoint[2], fn[0], fn[1], fn[2], spec.matId, 1.0, 1.0, 1.0, ax[0], ax[1], ax[2], 0.9);
        builder.addTriangle(v0, v1, vt);
      }
    }

    const botRing = rings[0];
    const dn: Vec3 = [-ax[0], -ax[1], -ax[2]];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const p0 = botRing[i];
      const p1 = botRing[j];
      const v0 = builder.addVertex(p0[0], p0[1], p0[2], dn[0], dn[1], dn[2], MaterialId.MineralVein, 0.05, 0.2, 0.3, ax[0], ax[1], ax[2], 0.35);
      const vb = builder.addVertex(baseCenter[0], baseCenter[1], baseCenter[2], dn[0], dn[1], dn[2], MaterialId.MineralVein, 0.0, 0.1, 0.25, ax[0], ax[1], ax[2], 0.25);
      const v1 = builder.addVertex(p1[0], p1[1], p1[2], dn[0], dn[1], dn[2], MaterialId.MineralVein, 0.05, 0.2, 0.3, ax[0], ax[1], ax[2], 0.35);
      builder.addTriangle(v0, vb, v1);
    }
  }

  return builder.build(name, layer);
}
