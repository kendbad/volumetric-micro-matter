import {
  INSTANCE_FLOATS,
  SOLID_VERTEX_FLOATS,
  type ClusterShapeKind,
  type InstancedClusterLayer,
  type ResearchLineSet,
  type SolidMeshData,
} from '../core/types';
import { v3Norm, type Vec3 } from '../core/math';

export class SolidMeshBuilder {
  private verts: number[] = [];
  private inds: number[] = [];
  private minX = Infinity;
  private minY = Infinity;
  private minZ = Infinity;
  private maxX = -Infinity;
  private maxY = -Infinity;
  private maxZ = -Infinity;

  addVertex(
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number,
    matId: number,
    stratum: number,
    aux: number,
    ao: number,
    fx: number,
    fy: number,
    fz: number,
    scaleZone = 0.5,
  ): number {
    const idx = this.verts.length / SOLID_VERTEX_FLOATS;
    this.verts.push(
      px,
      py,
      pz,
      nx,
      ny,
      nz,
      matId,
      stratum,
      aux,
      ao,
      fx,
      fy,
      fz,
      scaleZone,
    );
    if (px < this.minX) this.minX = px;
    if (py < this.minY) this.minY = py;
    if (pz < this.minZ) this.minZ = pz;
    if (px > this.maxX) this.maxX = px;
    if (py > this.maxY) this.maxY = py;
    if (pz > this.maxZ) this.maxZ = pz;
    return idx;
  }

  addTriangle(a: number, b: number, c: number): void {
    this.inds.push(a, b, c);
  }

  addQuad(a: number, b: number, c: number, d: number): void {
    this.inds.push(a, b, c, a, c, d);
  }

  get vertexCount(): number {
    return this.verts.length / SOLID_VERTEX_FLOATS;
  }

  get triangleCount(): number {
    return this.inds.length / 3;
  }

  build(
    name: string,
    layer: 'primary' | 'substrate' | 'companion',
    opts?: { doubleSided?: boolean; translucent?: boolean },
  ): SolidMeshData {
    const empty = this.verts.length === 0;
    return {
      name,
      layer,
      vertices: new Float32Array(this.verts),
      indices: new Uint32Array(this.inds),
      boundsMin: empty ? [0, 0, 0] : [this.minX, this.minY, this.minZ],
      boundsMax: empty ? [0, 0, 0] : [this.maxX, this.maxY, this.maxZ],
      doubleSided: opts?.doubleSided,
      translucent: opts?.translucent,
    };
  }
}

export class ClusterLayerBuilder {
  private data: number[] = [];

  add(
    px: number,
    py: number,
    pz: number,
    scale: number,
    upX: number,
    upY: number,
    upZ: number,
    roll: number,
    matId: number,
    ao: number,
    aux: number,
    phase: number,
  ): void {
    const u = v3Norm([upX, upY, upZ]);
    this.data.push(px, py, pz, scale, u[0], u[1], u[2], roll, matId, ao, aux, phase);
  }

  get count(): number {
    return this.data.length / INSTANCE_FLOATS;
  }

  build(
    name: string,
    layer: 'primary' | 'substrate' | 'companion',
    shape: ClusterShapeKind,
    swayAmplitude = 0.0,
    swaySpeed = 1.0,
    orbitSpeed = 0.0,
  ): InstancedClusterLayer {
    return {
      name,
      layer,
      shape,
      instances: new Float32Array(this.data),
      count: this.count,
      swayAmplitude,
      swaySpeed,
      orbitSpeed,
    };
  }
}

export class ResearchLineBuilder {
  private verts: number[] = [];

  addSegment(a: Vec3, b: Vec3, r: number, g: number, bl: number, alpha = 0.9): void {
    this.verts.push(a[0], a[1], a[2], r, g, bl, alpha, b[0], b[1], b[2], r, g, bl, alpha);
  }

  build(name: string): ResearchLineSet {
    return {
      name,
      vertices: new Float32Array(this.verts),
      vertexCount: this.verts.length / 7,
    };
  }
}

/**
 * Generates sculpted organic micro-cluster prototype meshes for GPU instancing.
 * Never uses raw cubes or flat billboards — every micro-cluster is a true 3D multi-faceted
 * organic form with distinct silhouette from all angles.
 */
export function buildClusterPrototypeMesh(shape: ClusterShapeKind): {
  vertices: Float32Array;
  indices: Uint16Array;
} {
  // Compact prototype vertex format: [px, py, pz, nx, ny, nz, localShade, tipFactor] (8 floats)
  const verts: number[] = [];
  const inds: number[] = [];

  const pushTri = (
    p0: Vec3,
    p1: Vec3,
    p2: Vec3,
    s0: number,
    s1: number,
    s2: number,
    t0: number,
    t1: number,
    t2: number,
  ) => {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    const n = v3Norm([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
    const base = verts.length / 8;
    verts.push(
      p0[0], p0[1], p0[2], n[0], n[1], n[2], s0, t0,
      p1[0], p1[1], p1[2], n[0], n[1], n[2], s1, t1,
      p2[0], p2[1], p2[2], n[0], n[1], n[2], s2, t2,
    );
    inds.push(base, base + 1, base + 2);
  };

  const addOctaLobe = (
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    tiltX = 0,
    tiltZ = 0,
    shadeBias = 0.5,
  ) => {
    const top: Vec3 = [cx + tiltX, cy + ry, cz + tiltZ];
    const bot: Vec3 = [cx - tiltX * 0.4, cy - ry * 0.65, cz - tiltZ * 0.4];
    const ring: Vec3[] = [];
    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2 + 0.35;
      const wobble = 0.88 + 0.22 * Math.sin(i * 2.1);
      ring.push([
        cx + Math.cos(a) * rx * wobble,
        cy + ry * 0.08 * Math.cos(i * 1.7),
        cz + Math.sin(a) * rz * wobble,
      ]);
    }
    for (let i = 0; i < segs; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % segs];
      pushTri(a, b, top, shadeBias, shadeBias, 1.0, 0.55, 0.55, 1.0);
      pushTri(b, a, bot, shadeBias, shadeBias, 0.15, 0.55, 0.55, 0.0);
    }
  };

  if (shape === 'pine_frond_cluster') {
    // Sculpted layered Hoa Ha cloud-pine frond bouquet (3 interlocking 3D needle fans = 24 crisp tris)
    addOctaLobe(0, 0.18, 0, 0.96, 0.36, 0.88, 0.08, 0.04, 0.72);
    addOctaLobe(0.46, -0.02, 0.28, 0.64, 0.26, 0.58, 0.16, 0.10, 0.54);
    addOctaLobe(-0.44, 0.02, -0.26, 0.62, 0.26, 0.56, -0.14, -0.10, 0.52);
  } else if (shape === 'moss_tuft') {
    // Organic cushion mound composed of 2 nestled velvet moss pillows (16 tris)
    addOctaLobe(0, 0.08, 0, 0.76, 0.40, 0.72, 0, 0, 0.72);
    addOctaLobe(0.36, 0.02, 0.22, 0.50, 0.28, 0.46, 0.06, 0.04, 0.56);
  } else if (shape === 'crystal_needle') {
    // Sharp hexagonal bipyramidal crystal prism with authentic chamfered termination
    const segs = 6;
    const baseR = 0.26;
    const shoulderY = 0.72;
    const tipY = 1.15;
    const botY = -0.18;
    const ringBot: Vec3[] = [];
    const ringTop: Vec3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r = baseR * (i % 2 === 0 ? 1.05 : 0.92);
      ringBot.push([Math.cos(a) * r, botY, Math.sin(a) * r]);
      ringTop.push([Math.cos(a) * r * 0.86, shoulderY, Math.sin(a) * r * 0.86]);
    }
    const tip: Vec3 = [0.02, tipY, -0.01];
    const bot: Vec3 = [0, botY - 0.12, 0];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      pushTri(ringBot[i], ringBot[j], ringTop[j], 0.25, 0.25, 0.78, 0.1, 0.1, 0.75);
      pushTri(ringBot[i], ringTop[j], ringTop[i], 0.25, 0.78, 0.78, 0.1, 0.75, 0.75);
      pushTri(ringTop[i], ringTop[j], tip, 0.78, 0.78, 1.0, 0.75, 0.75, 1.0);
      pushTri(ringBot[j], ringBot[i], bot, 0.25, 0.25, 0.08, 0.1, 0.1, 0.0);
    }
  } else if (shape === 'rock_chip' || shape === 'qi_shard') {
    // Angular cleaved mineral/slate shard (faceted, stepped, non-cubic)
    const stretch = shape === 'qi_shard' ? 1.45 : 0.72;
    addOctaLobe(0, 0, 0, 0.65, 0.55 * stretch, 0.48, 0.18, -0.1, 0.62);
    addOctaLobe(0.24, -0.1 * stretch, 0.16, 0.36, 0.34 * stretch, 0.32, 0.12, 0.08, 0.45);
  } else if (shape === 'lotus_spore_bud') {
    // Organic teardrop lantern bud with scalloped collar
    addOctaLobe(0, 0.18, 0, 0.44, 0.52, 0.44, 0.03, 0, 0.82);
    addOctaLobe(0, -0.22, 0, 0.56, 0.22, 0.56, 0, 0, 0.42);
  } else {
    // foam_droplet: organic elongated droplet / foam bubble cluster
    addOctaLobe(0, 0.05, 0, 0.48, 0.58, 0.48, 0.04, 0.02, 0.85);
    addOctaLobe(0.26, -0.14, 0.18, 0.32, 0.32, 0.32, 0, 0, 0.72);
  }

  return {
    vertices: new Float32Array(verts),
    indices: new Uint16Array(inds),
  };
}
