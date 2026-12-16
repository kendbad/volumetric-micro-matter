import { clamp, type Vec3 } from '../core/math';
import { MATERIAL_COUNT, MaterialId } from './materials';
import type { VolumeTexture3DData } from '../core/types';

/**
 * 3D Volumetric Matter Field (Matter Layer — Lớp Tồn Tại).
 *
 * Stores signed volumetric distance/density (< 0 inside solid matter, > 0 outside),
 * intrinsic material identity, stratum/growth coordinate, moisture/energy auxiliary value,
 * and local anisotropic flow orientation.
 */
export class DensityField3D {
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
  readonly boundsMin: Vec3;
  readonly boundsMax: Vec3;
  readonly cellSize: Vec3;

  /** Signed distance / iso-field: negative = solid matter, positive = empty space. */
  readonly sdf: Float32Array;
  /** Material ID at each volumetric cell. */
  readonly material: Uint8Array;
  /** Stratum height / growth parameter / radial ring coord in [0, 1]. */
  readonly stratum: Float32Array;
  /** Moisture, wear, or elemental qi intensity in [0, 1]. */
  readonly aux: Float32Array;
  /** Tangential orientation vector per cell (packed 3 floats). */
  readonly flow: Float32Array;

  constructor(nx: number, ny: number, nz: number, boundsMin: Vec3, boundsMax: Vec3) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.boundsMin = [boundsMin[0], boundsMin[1], boundsMin[2]];
    this.boundsMax = [boundsMax[0], boundsMax[1], boundsMax[2]];
    this.cellSize = [
      (boundsMax[0] - boundsMin[0]) / Math.max(1, nx - 1),
      (boundsMax[1] - boundsMin[1]) / Math.max(1, ny - 1),
      (boundsMax[2] - boundsMin[2]) / Math.max(1, nz - 1),
    ];

    const total = nx * ny * nz;
    this.sdf = new Float32Array(total);
    this.sdf.fill(10.0);
    this.material = new Uint8Array(total);
    this.stratum = new Float32Array(total);
    this.aux = new Float32Array(total);
    this.flow = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      this.flow[i * 3] = 1;
    }
  }

  index(ix: number, iy: number, iz: number): number {
    return ix + this.nx * (iy + this.ny * iz);
  }

  worldPos(ix: number, iy: number, iz: number): Vec3 {
    return [
      this.boundsMin[0] + ix * this.cellSize[0],
      this.boundsMin[1] + iy * this.cellSize[1],
      this.boundsMin[2] + iz * this.cellSize[2],
    ];
  }

  setCell(
    ix: number,
    iy: number,
    iz: number,
    sdfVal: number,
    matId: MaterialId,
    stratumVal: number,
    auxVal: number,
    fx = 1,
    fy = 0,
    fz = 0,
  ): void {
    const idx = this.index(ix, iy, iz);
    this.sdf[idx] = sdfVal;
    this.material[idx] = matId;
    this.stratum[idx] = stratumVal;
    this.aux[idx] = auxVal;
    const f3 = idx * 3;
    this.flow[f3] = fx;
    this.flow[f3 + 1] = fy;
    this.flow[f3 + 2] = fz;
  }

  /** Trilinear sample of the signed distance field at arbitrary world coordinates. */
  sampleSdf(wx: number, wy: number, wz: number): number {
    const fx = clamp((wx - this.boundsMin[0]) / this.cellSize[0], 0, this.nx - 1.0001);
    const fy = clamp((wy - this.boundsMin[1]) / this.cellSize[1], 0, this.ny - 1.0001);
    const fz = clamp((wz - this.boundsMin[2]) / this.cellSize[2], 0, this.nz - 1.0001);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const z0 = Math.floor(fz);
    const tx = fx - x0;
    const ty = fy - y0;
    const tz = fz - z0;
    const x1 = Math.min(this.nx - 1, x0 + 1);
    const y1 = Math.min(this.ny - 1, y0 + 1);
    const z1 = Math.min(this.nz - 1, z0 + 1);

    const s = this.sdf;
    const c000 = s[this.index(x0, y0, z0)];
    const c100 = s[this.index(x1, y0, z0)];
    const c010 = s[this.index(x0, y1, z0)];
    const c110 = s[this.index(x1, y1, z0)];
    const c001 = s[this.index(x0, y0, z1)];
    const c101 = s[this.index(x1, y0, z1)];
    const c011 = s[this.index(x0, y1, z1)];
    const c111 = s[this.index(x1, y1, z1)];

    const x00 = c000 + (c100 - c000) * tx;
    const x10 = c010 + (c110 - c010) * tx;
    const x01 = c001 + (c101 - c001) * tx;
    const x11 = c011 + (c111 - c011) * tx;
    const y0v = x00 + (x10 - x00) * ty;
    const y1v = x01 + (x11 - x01) * ty;
    return y0v + (y1v - y0v) * tz;
  }

  /** Computes central-difference normal directly from the 3D volumetric field. */
  sampleGradientNormal(wx: number, wy: number, wz: number): Vec3 {
    const ex = this.cellSize[0] * 0.85;
    const ey = this.cellSize[1] * 0.85;
    const ez = this.cellSize[2] * 0.85;
    const gx = this.sampleSdf(wx + ex, wy, wz) - this.sampleSdf(wx - ex, wy, wz);
    const gy = this.sampleSdf(wx, wy + ey, wz) - this.sampleSdf(wx, wy - ey, wz);
    const gz = this.sampleSdf(wx, wy, wz + ez) - this.sampleSdf(wx, wy, wz - ez);
    const len = Math.hypot(gx, gy, gz);
    if (len < 1e-6) return [0, 1, 0];
    return [gx / len, gy / len, gz / len];
  }

  /**
   * Computes true 3D volumetric Ambient Occlusion by probing the density field along the
   * surface normal + hemisphere directions. Produces crisp contact crevices even with post-FX off.
   */
  sampleVolumetricAO(wx: number, wy: number, wz: number, nx: number, ny: number, nz: number): number {
    const step = Math.min(this.cellSize[0], this.cellSize[1], this.cellSize[2]);
    let occ = 0;
    let weight = 0;
    const radii = [1.4, 3.0, 5.4, 8.2];
    for (let i = 0; i < radii.length; i++) {
      const dist = radii[i] * step;
      const d = this.sampleSdf(wx + nx * dist, wy + ny * dist, wz + nz * dist);
      // If free space at distance `dist` is less than `dist`, nearby solid matter is occluding
      const expected = dist;
      const deficit = clamp((expected - d) / Math.max(0.05, expected), 0, 1);
      const w = 1 / (i + 1);
      occ += deficit * w;
      weight += w;
    }
    // Also probe slightly upward for sky occlusion under overhangs
    const upDist = 4.5 * step;
    const dUp = this.sampleSdf(wx + nx * step, wy + upDist, wz + nz * step);
    const skyDeficit = clamp((upDist - dUp) / upDist, 0, 1) * 0.45;
    const rawOcc = clamp((occ / Math.max(1e-5, weight)) * 0.85 + skyDeficit, 0, 0.92);
    return clamp(1 - rawOcc * 0.82, 0.16, 1.0);
  }

  /** Quantifies solid cells and physical volume for conservation/research audits. */
  computeStats(): { cellCount: number; solidCells: number; volumeUnits: number; uniqueMaterials: number[] } {
    const cellCount = this.nx * this.ny * this.nz;
    let solidCells = 0;
    const matSet = new Set<number>();
    for (let i = 0; i < cellCount; i++) {
      if (this.sdf[i] <= 0) {
        solidCells++;
        matSet.add(this.material[i]);
      }
    }
    const voxelVol = this.cellSize[0] * this.cellSize[1] * this.cellSize[2];
    return {
      cellCount,
      solidCells,
      volumeUnits: solidCells * voxelVol,
      uniqueMaterials: Array.from(matSet).sort((a, b) => a - b),
    };
  }

  /**
   * Packs the volumetric field into a GPU-ready RGBA8 3D texture for real-time
   * Research Cross-Section slicing (showing true internal strata/heartwood/veins!).
   * R: solidness/depth inside volume (0 = empty, >0.5 = solid interior, higher = deeper core)
   * G: normalized material ID
   * B: stratum/growth ring coord
   * A: aux (moisture/qi)
   */
  packForSliceTexture(): VolumeTexture3DData {
    const { nx, ny, nz } = this;
    const data = new Uint8Array(nx * ny * nz * 4);
    const diag = Math.hypot(
      this.boundsMax[0] - this.boundsMin[0],
      this.boundsMax[1] - this.boundsMin[1],
      this.boundsMax[2] - this.boundsMin[2],
    );
    const invRange = 1 / Math.max(0.25, diag * 0.18);

    for (let i = 0; i < nx * ny * nz; i++) {
      const s = this.sdf[i];
      // 0.5 marks the exact iso-surface boundary; > 0.5 is solid interior, < 0.5 is exterior air
      const encodedSdf = clamp(0.5 - s * invRange * 0.5, 0, 1);
      const o = i * 4;
      data[o] = Math.round(encodedSdf * 255);
      data[o + 1] = Math.round((clamp(this.material[i], 0, MATERIAL_COUNT - 1) / (MATERIAL_COUNT - 1)) * 255);
      data[o + 2] = Math.round(clamp(this.stratum[i], 0, 1) * 255);
      data[o + 3] = Math.round(clamp(this.aux[i], 0, 1) * 255);
    }

    return {
      width: nx,
      height: ny,
      depth: nz,
      boundsMin: [...this.boundsMin],
      boundsMax: [...this.boundsMax],
      data,
      kind: 'solid_slice',
    };
  }
}
