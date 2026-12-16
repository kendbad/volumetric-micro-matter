import { clamp, fbm3D, ridged3D, v3Norm } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { synthesizeMorphogenesisField } from '../form/morphogenesis';
import { ClusterLayerBuilder, ResearchLineBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';

export const SPECIMEN_MYTHIC_BIO_META: SpecimenMetadata = {
  id: 'mythic_bio',
  code: 'A-04',
  familyVi: 'Sinh cơ huyền ảo',
  titleVi: 'Linh San Hô Quỳnh Liên',
  subtitleVi: 'Cấu trúc sinh trưởng phân tầng cộng sinh khoáng vật – phiến liên bán trong suốt & bào tử treo',
  methodTitle: 'Biến thái vi phân 3D (Differential Morphogenesis) + Trụ xoắn sợi cộng sinh',
  methodSummary:
    'Hình thái ngoài Trái Đất phát sinh từ trường giao thoa sóng sinh trưởng (gợn mép vi phân) và các mạch dẫn san hô xoắn bện liên tục trong thể tích 3D, cộng sinh cùng tinh thể mầm và linh bào.',
  formSynthesisNote: 'Trường biến thái vi phân 64×68×64 trích xuất bề mặt liên tục + cụm mầm tinh thể/bào tử.',
  visualApproxNote: 'Tán xạ xuyên phiến Quỳnh Liên, cụm vi hình gân tỏa đồng tâm, dao động nhẹ của linh bào treo.',
  verifiedSimNote: 'Tổng hợp biến thái hình thái xác định (chưa mô phỏng phân hóa/thích nghi sinh thái — Giai đoạn D).',
  defaultSeeds: { sceneSeed: 41802, formSeed: 63914, substrateSeed: 50128, detailSeed: 88219 },
  cameraPresets: [
    { id: 'hero', label: 'Toàn cảnh Quỳnh Liên', target: [0.0, 2.35, 0.0], yaw: 0.55, pitch: 0.24, distance: 9.8 },
    { id: 'lamella', label: 'Viền Phiến & Bào Tử', target: [0.4, 2.5, 0.5], yaw: 1.15, pitch: 0.05, distance: 4.5 },
    { id: 'under', label: 'Gân San Hô Mặt Dưới', target: [0.0, 1.9, 0.0], yaw: -0.65, pitch: -0.26, distance: 5.2 },
    { id: 'crown', label: 'Đỉnh Liên & Xoắn Ốc', target: [0.0, 2.6, 0.0], yaw: 2.2, pitch: 0.84, distance: 8.6 },
  ],
  lighting: {
    sunDir: v3Norm([0.48, 0.64, 0.60]),
    sunColor: [1.0, 0.90, 0.82],
    skyTop: [0.11, 0.16, 0.28],
    skyHorizon: [0.42, 0.50, 0.58],
    fogColor: [0.26, 0.34, 0.42],
    fogDensity: 0.022,
    ambientStrength: 0.9,
  },
};

export function buildMythicBioSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 41);
  const subRng = new SeededRng(seeds.substrateSeed, 67);
  const detRng = new SeededRng(seeds.detailSeed, 97);

  // 1. Primary Differential Morphogenesis Volumetric Field (Method 4)
  const morph = synthesizeMorphogenesisField(formRng, seeds.formSeed, 54, 58, 54);

  // 2. Sculpted Damp Obsidian-Shale Mineral Hollow Substrate (independent substrateSeed)
  const subField = new DensityField3D(42, 22, 42, [-4.4, -1.45, -4.4], [4.4, 1.25, 4.4]);
  const hollowBias = subRng.range(0.15, 0.35);

  for (let iz = 0; iz < subField.nz; iz++) {
    const wz = subField.boundsMin[2] + iz * subField.cellSize[2];
    for (let iy = 0; iy < subField.ny; iy++) {
      const wy = subField.boundsMin[1] + iy * subField.cellSize[1];
      for (let ix = 0; ix < subField.nx; ix++) {
        const wx = subField.boundsMin[0] + ix * subField.cellSize[0];
        const r = Math.hypot(wx, wz);
        if (r > 4.2) continue;
        const ang = Math.atan2(wz, wx);
        const rimR = 3.65 + 0.42 * Math.sin(ang * 4.0 + 0.6) + fbm3D(wx * 0.55, 0, wz * 0.55, seeds.substrateSeed + 13, 1) * 0.55;
        const rimRise = hollowBias * Math.exp(-Math.pow((r - 2.2) / 0.9, 2));
        const rough = (ridged3D(wx * 0.85, 0.4, wz * 0.85, seeds.substrateSeed + 41, 2) - 0.48) * 0.36;
        const topY = 0.08 + rimRise + rough;
        const botY = -1.2 + (r / Math.max(1, rimR)) * 0.95;
        const d = Math.max(wy - topY, Math.max(botY - wy, r - rimR));

        let mat: MaterialId = MaterialId.WetGorgeStone;
        if (d < 0.25 && r < 1.65 && wy > topY - 0.16) {
          mat = fbm3D(wx * 2.0, wy, wz * 2.0, seeds.detailSeed + 19, 1) > 0.12 ? MaterialId.CeladonCoral : MaterialId.VolcanicBasalt;
        } else if (wy < -0.35) {
          mat = MaterialId.VolcanicBasalt;
        }
        subField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.4) / 2.6, 0, 1), 0.5, 1, 0, 0);
      }
    }
  }
  const tFieldDone = performance.now();

  const primaryMesh = extractSurfaceNets(morph.field, 'mythic_lotus_coral', 'primary', {
    edgeSharpness: 0.2,
    smoothPasses: 1,
    scaleZoneFn: (_x, _y, _z, _nx, _ny, _nz, matId) =>
      matId === MaterialId.SporeBud ? 0.95 : matId === MaterialId.MythicLotus ? 0.6 : 0.25,
  });

  const subMesh = extractSurfaceNets(subField, 'mythic_shale_basin', 'substrate', {
    edgeSharpness: 0.42,
    smoothPasses: 1,
    scaleZoneFn: () => 0.25,
  });
  const tExtractDone = performance.now();

  // 3. Hanging Luminous Spore Lantern Buds & Symbiotic Micro-Crystal Buds (primary + companion)
  const sporeBuilder = new ClusterLayerBuilder();
  const symCrystalBuilder = new ClusterLayerBuilder();
  const basinMossBuilder = new ClusterLayerBuilder();

  for (const anchor of morph.sporeAnchors) {
    // 2-3 tiered hanging spore droplets gently swaying beneath each scalloped lotus rim!
    const chainLen = detRng.int(2, 3);
    for (let k = 0; k < chainLen; k++) {
      const drop = 0.12 + k * detRng.range(0.18, 0.28);
      sporeBuilder.add(
        anchor.pos[0] + detRng.signed() * 0.05,
        anchor.pos[1] - drop,
        anchor.pos[2] + detRng.signed() * 0.05,
        detRng.range(0.08, 0.16) * (1 - k * 0.18),
        0, -1, 0,
        detRng.range(0, Math.PI * 2),
        k === chainLen - 1 ? MaterialId.SporeBud : MaterialId.MythicLotus,
        0.92,
        0.95,
        detRng.next(),
      );
    }
  }

  // Symbiotic jade micro-crystal buds sprouting around the braided celadon base folds
  for (let i = 0; i < 64; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(0.45, 1.35);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = detRng.range(0.12, 0.95);
    symCrystalBuilder.add(
      x, y, z,
      detRng.range(0.12, 0.28),
      Math.cos(a) * 0.55, 1.0, Math.sin(a) * 0.55,
      detRng.range(0, Math.PI * 2),
      detRng.next() < 0.6 ? MaterialId.JadeCrystal : MaterialId.SporeBud,
      0.86,
      0.85,
      detRng.next(),
    );
  }

  // Damp basin velvet moss & symbiotic coral nodules around outer substrate rim
  for (let i = 0; i < 120; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(1.15, 3.15);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    let y = 1.0;
    while (y > -0.4 && subField.sampleSdf(x, y, z) > 0) y -= 0.07;
    if (y <= -0.35) continue;
    basinMossBuilder.add(
      x, y + 0.02, z,
      detRng.range(0.14, 0.34),
      detRng.signed() * 0.25, 1.0, detRng.signed() * 0.25,
      detRng.range(0, Math.PI * 2),
      detRng.next() < 0.55 ? MaterialId.MountainMoss : MaterialId.CeladonCoral,
      0.78,
      0.65,
      detRng.next(),
    );
  }

  // 4. Research Morphogen Attractor & Radial Wave Ribs
  const lb = new ResearchLineBuilder();
  for (const [a, b] of morph.morphogenRibs) {
    lb.addSegment(a, b, 0.96, 0.54, 0.68, 0.9);
  }

  const sliceVolume = morph.field.packForSliceTexture();
  const stats = morph.field.computeStats();
  const tEnd = performance.now();

  const clusters = [
    sporeBuilder.build('mythic_hanging_spores', 'primary', 'lotus_spore_bud', 0.14, 1.6),
    symCrystalBuilder.build('mythic_symbiotic_crystals', 'primary', 'crystal_needle', 0.0, 1.0),
    basinMossBuilder.build('mythic_basin_ecology', 'companion', 'moss_tuft', 0.02, 1.2),
  ];

  return {
    meta: SPECIMEN_MYTHIC_BIO_META,
    seeds,
    meshes: [primaryMesh, subMesh],
    clusters,
    researchLines: [lb.build('morphogenesis_ribs')],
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
      primaryTriangles: primaryMesh.indices.length / 3,
      substrateTriangles: subMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: stats.uniqueMaterials,
      methodSignature: '3d-differential-morphogenesis-helical-lamella',
    },
  };
}
