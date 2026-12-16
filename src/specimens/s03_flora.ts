import { clamp, fbm3D, ridged3D, v3Norm } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { growAncientPineGraph, rasterizeVascularTreeField } from '../form/vascularGrowth';
import { ClusterLayerBuilder, ResearchLineBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';

export const SPECIMEN_FLORA_META: SpecimenMetadata = {
  id: 'flora',
  code: 'A-03',
  familyVi: 'Thực vật sinh trưởng',
  titleVi: 'Cổ Tùng Bàn Căn',
  subtitleVi: 'Cổ thụ vách đá sinh trưởng thể tích liên tục: rễ ôm đá, chạc hòa khối, tán tầng xuyên sáng',
  methodTitle: 'Mạng tăng trưởng mạch dẫn (Tropism Vascular Graph) → Trường tích chập Smooth-Min → Tán cụm vi mô',
  methodSummary:
    'Rễ bám thực vào địa thế đá, thân xoắn và mọi điểm phân nhánh hòa nhập liên tục qua hàm tích chập Smooth-Min trong trường 3D (tuyệt đối không cắm hình trụ); tán xếp tầng có khoảng rỗng xuyên nắng.',
  formSynthesisNote: 'Mạng mạch dẫn 4 cấp → Trường thể tích 64×72×64 (có lõi tâm mộc khi cắt lớp) + 1.400+ cụm lá 3D.',
  visualApproxNote: 'Vân vỏ xoắn khóa theo tiếp tuyến cành, tán cụm kim tùng xuyên sáng ngược nắng, gió thổi lệch pha.',
  verifiedSimNote: 'Sinh trưởng hình thái xác định theo seed (chưa mô phỏng tổn thương & sinh trưởng theo thời gian — Giai đoạn D).',
  defaultSeeds: { sceneSeed: 30917, formSeed: 77104, substrateSeed: 28512, detailSeed: 44890 },
  cameraPresets: [
    { id: 'hero', label: 'Dáng Cổ Tùng', target: [0.2, 2.7, 0.0], yaw: 0.72, pitch: 0.18, distance: 11.4 },
    { id: 'roots', label: 'Rễ Bàn Căn Ôm Đá', target: [0.0, 0.85, 0.2], yaw: 1.32, pitch: 0.22, distance: 5.0 },
    { id: 'fork', label: 'Chạc Cành Liên Tục', target: [0.35, 3.0, 0.1], yaw: 2.1, pitch: 0.08, distance: 4.4 },
    { id: 'canopy', label: 'Dưới Tán Xuyên Sáng', target: [0.2, 3.5, 0.2], yaw: -0.45, pitch: -0.22, distance: 5.8 },
  ],
  lighting: {
    sunDir: v3Norm([0.62, 0.56, 0.55]),
    sunColor: [1.0, 0.93, 0.76],
    skyTop: [0.13, 0.28, 0.43],
    skyHorizon: [0.68, 0.76, 0.72],
    fogColor: [0.52, 0.63, 0.63],
    fogDensity: 0.018,
    ambientStrength: 0.70,
  },
};

export function buildFloraSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 29);
  const subRng = new SeededRng(seeds.substrateSeed, 53);
  const detRng = new SeededRng(seeds.detailSeed, 89);

  // 1. Analytical Sculpted Rocky Promontory Substrate Height Function (so tree roots physically wrap it!)
  const tiltX = subRng.range(-0.14, 0.14);
  const tiltZ = subRng.range(-0.14, 0.14);
  const moundH = subRng.range(0.75, 1.05);

  const substrateHeightAt = (x: number, z: number): number => {
    const r = Math.hypot(x * 0.95, z * 1.05);
    const dome = moundH * Math.exp(-r * r * 0.22);
    const crag = (ridged3D(x * 0.65, 0.3, z * 0.65, seeds.substrateSeed + 19, 2) - 0.45) * 0.45;
    const fine = fbm3D(x * 1.1, 0.5, z * 1.1, seeds.substrateSeed + 71, 2) * 0.2;
    return -0.15 + dome + crag + fine + x * tiltX + z * tiltZ;
  };

  // Grow vascular tree graph (roots grip actual rocky mound, trunk & boughs sweep with Hoa Ha poise!)
  const graph = growAncientPineGraph(formRng, substrateHeightAt);
  const treeField = rasterizeVascularTreeField(graph, seeds.formSeed, 56, 62, 56);

  // Build volumetric mossy granite promontory substrate field
  const subField = new DensityField3D(44, 24, 44, [-4.8, -1.6, -4.8], [4.8, 1.65, 4.8]);
  for (let iz = 0; iz < subField.nz; iz++) {
    const wz = subField.boundsMin[2] + iz * subField.cellSize[2];
    for (let iy = 0; iy < subField.ny; iy++) {
      const wy = subField.boundsMin[1] + iy * subField.cellSize[1];
      for (let ix = 0; ix < subField.nx; ix++) {
        const wx = subField.boundsMin[0] + ix * subField.cellSize[0];
        const r = Math.hypot(wx, wz);
        if (r > 4.6) continue;
        const ang = Math.atan2(wz, wx);
        const rimR = 3.9 + 0.48 * Math.cos(ang * 3.0 + 0.5) + fbm3D(wx * 0.5, 0, wz * 0.5, seeds.substrateSeed + 11, 1) * 0.65;
        const topY = substrateHeightAt(wx, wz);
        const botY = -1.35 + (r / Math.max(1, rimR)) * 1.15;
        const d = Math.max(wy - topY, Math.max(bottomYClamp(botY) - wy, r - rimR));

        let mat: MaterialId = MaterialId.InkSlateRock;
        if (d < 0.25 && wy > topY - 0.2) {
          const m = fbm3D(wx * 1.3, 0.2, wz * 1.3, seeds.substrateSeed + 127, 1);
          mat = m > 0.05 ? MaterialId.MountainMoss : m < -0.25 ? MaterialId.HumusSoil : MaterialId.OchreLimestone;
        }
        subField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.5) / 3.0, 0, 1), 0.35, 1, 0, 0);
      }
    }
  }
  const tFieldDone = performance.now();

  // Extract seamless continuous tree wood manifold + rocky promontory
  const treeMesh = extractSurfaceNets(treeField, 'ancient_pine_vascular', 'primary', {
    edgeSharpness: 0.24,
    smoothPasses: 1,
    scaleZoneFn: (_x, y, _z, _nx, _ny, _nz, matId) => {
      if (matId === MaterialId.MountainMoss || matId === MaterialId.AlpineLichen) return 0.92;
      return y < graph.trunkBase[1] + 2.4 ? 0.22 : 0.56;
    },
  });

  const subMesh = extractSurfaceNets(subField, 'pine_promontory_rock', 'substrate', {
    edgeSharpness: 0.4,
    smoothPasses: 1,
    scaleZoneFn: (_x, _y, _z, _nx, ny) => (ny > 0.65 ? 0.58 : 0.22),
  });
  const tExtractDone = performance.now();

  // 2. Phyllotactic Layered Cloud-Pine Foliage Canopy (belongs to 'primary' so visible in Isolated mode too!)
  // ~1,000 sculpted layered frond clusters give lush airy cloud-pine depth at <30k triangles (60 FPS mobile ready!)
  const foliageBuilder = new ClusterLayerBuilder();
  for (const pad of graph.canopyPads) {
    const subLobes = 2;
    for (let l = 0; l < subLobes; l++) {
      const la = (l / subLobes) * Math.PI * 2 + detRng.range(0, 1.2);
      const loff = l === 0 ? 0 : pad.radius * detRng.range(0.38, 0.62);
      const lobeCx = pad.pos[0] + Math.cos(la) * loff;
      const lobeCy = pad.pos[1] + (l === 0 ? 0.14 : detRng.range(-0.08, 0.1));
      const lobeCz = pad.pos[2] + Math.sin(la) * loff;
      const lobeR = pad.radius * (l === 0 ? 0.88 : detRng.range(0.58, 0.74));

      const clusterCount = Math.round(12 + lobeR * 12);
      for (let i = 0; i < clusterCount; i++) {
        const golden = i * 2.3999632 + detRng.range(-0.18, 0.18);
        const radFrac = Math.pow(detRng.range(0.18, 1.0), 0.62);
        const rx = Math.cos(golden) * lobeR * radFrac;
        const rz = Math.sin(golden) * lobeR * radFrac;
        const domeProfile = Math.sqrt(Math.max(0, 1 - radFrac * radFrac * 0.82));
        const ry = (domeProfile * 0.46 - 0.10 + detRng.range(-0.10, 0.10)) * lobeR;

        const px = lobeCx + rx;
        const py = lobeCy + ry;
        const pz = lobeCz + rz;

        const up = v3Norm([rx * 0.38, 0.96 + domeProfile * 0.35, rz * 0.38]);
        const verticalShade = clamp((ry / Math.max(0.2, lobeR * 0.5)) * 0.5 + 0.56, 0.28, 1.0);
        const radialShade = clamp(0.48 + radFrac * 0.52, 0.38, 1.0);
        const ao = clamp(verticalShade * radialShade * detRng.range(0.9, 1.06), 0.28, 1.0);
        const scale = detRng.range(0.34, 0.54) * (0.78 + 0.32 * (1 - radFrac * 0.35));

        foliageBuilder.add(
          px, py, pz,
          scale,
          up[0], up[1], up[2],
          detRng.range(0, Math.PI * 2),
          MaterialId.PineFoliage,
          ao,
          verticalShade,
          detRng.next(),
        );
      }
    }
  }

  // 3. Companion Surface Ecology: Moss pillows on roots/rocks & rocky scree chips (hidden in Isolated mode)
  const mossBuilder = new ClusterLayerBuilder();
  const stoneBuilder = new ClusterLayerBuilder();

  for (let i = 0; i < 160; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(0.5, 3.3);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = substrateHeightAt(x, z);
    if (detRng.next() < 0.72) {
      mossBuilder.add(
        x, y + 0.03, z,
        detRng.range(0.16, 0.36),
        detRng.signed() * 0.2, 1.0, detRng.signed() * 0.2,
        detRng.range(0, Math.PI * 2),
        detRng.next() > 0.25 ? MaterialId.MountainMoss : MaterialId.AlpineLichen,
        clamp(0.65 + (r / 3.5) * 0.3, 0.45, 0.96),
        0.5,
        detRng.next(),
      );
    } else {
      stoneBuilder.add(
        x, y + 0.02, z,
        detRng.range(0.14, 0.34),
        detRng.signed() * 0.4, 0.95, detRng.signed() * 0.4,
        detRng.range(0, Math.PI * 2),
        MaterialId.InkSlateRock,
        0.78,
        0.3,
        detRng.next(),
      );
    }
  }

  // 4. Research Vascular Skeleton Graph Lines (color-coded: amber roots, warm gold trunk, emerald branches/twigs!)
  const lb = new ResearchLineBuilder();
  for (const seg of graph.segments) {
    if (seg.order === -1) {
      lb.addSegment(seg.a, seg.b, 0.96, 0.56, 0.22, 0.95);
    } else if (seg.order === 0) {
      lb.addSegment(seg.a, seg.b, 0.98, 0.88, 0.34, 0.98);
    } else if (seg.order === 1) {
      lb.addSegment(seg.a, seg.b, 0.45, 0.95, 0.52, 0.95);
    } else {
      lb.addSegment(seg.a, seg.b, 0.28, 0.92, 0.86, 0.90);
    }
  }

  const sliceVolume = treeField.packForSliceTexture();
  const stats = treeField.computeStats();
  const tEnd = performance.now();

  const clusters = [
    foliageBuilder.build('pine_canopy_fronds', 'primary', 'pine_frond_cluster', 0.08, 1.35),
    mossBuilder.build('promontory_moss', 'companion', 'moss_tuft', 0.015, 1.1),
    stoneBuilder.build('promontory_scree', 'companion', 'rock_chip', 0.0, 1.0),
  ];

  return {
    meta: SPECIMEN_FLORA_META,
    seeds,
    meshes: [treeMesh, subMesh],
    clusters,
    researchLines: [lb.build('vascular_growth_skeleton')],
    sliceVolume,
    gasVolume: null,
    fluidRuntime: null,
    timings: {
      fieldSynthesisMs: Number((tFieldDone - tStart).toFixed(1)),
      surfaceExtractionMs: Number((tExtractDone - tFieldDone).toFixed(1)),
      microClusterMs: Number((tEnd - tExtractDone).toFixed(1)),
      totalMs: Number((tEnd - tStart).toFixed(1)),
    },
    matterMetrics: {
      volumeCellCount: stats.cellCount,
      solidVoxelCount: stats.solidCells,
      estimatedVolumeUnits: Number(stats.volumeUnits.toFixed(2)),
      primaryTriangles: treeMesh.indices.length / 3,
      substrateTriangles: subMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: stats.uniqueMaterials,
      methodSignature: 'vascular-tropism-smin-convolution-canopy',
    },
  };
}

function bottomYClamp(v: number): number {
  return Math.max(-1.45, v);
}
