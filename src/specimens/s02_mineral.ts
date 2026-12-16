import { clamp, fbm3D, ridged3D, v3Add, v3Norm, v3Scale } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import {
  buildFacetedCrystalClusterMesh,
  prepareCrystalPrism,
  sdPreparedCrystalPrism,
  type CrystalPrismSpec,
} from '../form/crystalField';
import { ClusterLayerBuilder, ResearchLineBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';

export const SPECIMEN_MINERAL_META: SpecimenMetadata = {
  id: 'mineral',
  code: 'A-02',
  familyVi: 'Khoáng vật & Tinh thể',
  titleVi: 'Huyền Ngọc Tinh Quặng',
  subtitleVi: 'Cụm tinh thể Bích Ngọc – Tử Tinh kết tinh theo mặt cát khai trên nền huyền nham',
  methodTitle: 'Trường SDF mặt cát khai tinh thể dị hướng + Trích xuất cạnh sắc kết hợp địa chất nền',
  methodSummary:
    'Tách biệt bản chất rắn kết tinh với đá nền: tinh thể được kiến tạo từ các mặt cát khai lục giác/tinh hệ sắc nét có bậc sinh trưởng, liên kết hữu cơ với hốc huyền nham qua kim mạch.',
  formSynthesisNote: 'Cắt mặt phẳng cát khai giải tích (Analytical Cleavage SDF) + trường thể tích hốc đá mẹ 48³.',
  visualApproxNote: 'Cụm vi hình tinh thể bậc thang, phản xạ đặc trưng góc mặt cắt và truyền sáng ngọc nội khối.',
  verifiedSimNote: 'Tổng hợp kết tinh hướng trục theo quy luật địa chất (chưa mô phỏng tăng trưởng nhiệt dịch thời gian thực).',
  defaultSeeds: { sceneSeed: 22419, formSeed: 58201, substrateSeed: 14920, detailSeed: 66712 },
  cameraPresets: [
    { id: 'hero', label: 'Toàn cảnh Tinh Quặng', target: [0.0, 1.75, 0.0], yaw: 0.78, pitch: 0.30, distance: 8.8 },
    { id: 'facets', label: 'Mặt Cát Khai Cận cảnh', target: [0.1, 2.2, 0.2], yaw: 0.15, pitch: 0.16, distance: 4.2 },
    { id: 'vein', label: 'Mạch Liên Kết Đá Mẹ', target: [0.0, 0.9, 0.3], yaw: 1.85, pitch: 0.12, distance: 4.8 },
    { id: 'top', label: 'Đối Xứng Cụm Ngọc', target: [0.0, 1.5, 0.0], yaw: 2.8, pitch: 0.85, distance: 9.2 },
  ],
  lighting: {
    sunDir: v3Norm([0.56, 0.62, 0.55]),
    sunColor: [1.0, 0.95, 0.86],
    skyTop: [0.09, 0.15, 0.26],
    skyHorizon: [0.36, 0.47, 0.56],
    fogColor: [0.24, 0.34, 0.42],
    fogDensity: 0.018,
    ambientStrength: 0.66,
  },
};

export function buildMineralSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 19);
  const subRng = new SeededRng(seeds.substrateSeed, 43);
  const detRng = new SeededRng(seeds.detailSeed, 71);

  // 1. Author Crystallographic Growth Clusters (dominant imperial jade spire + amethyst companion twins + mineral veins)
  const prisms: CrystalPrismSpec[] = [];
  const mainAz = formRng.range(0, Math.PI * 2);
  const swapPalette = formRng.next() > 0.68;
  const primaryMat = swapPalette ? MaterialId.AmethystCrystal : MaterialId.JadeCrystal;
  const secondaryMat = swapPalette ? MaterialId.JadeCrystal : MaterialId.AmethystCrystal;

  const heroTilt = formRng.range(0.14, 0.30);
  prisms.push({
    origin: [0, 0.55, 0],
    axis: v3Norm([Math.cos(mainAz) * heroTilt, 1.0, Math.sin(mainAz) * heroTilt]),
    length: formRng.range(2.6, 3.25),
    radius: formRng.range(0.56, 0.68),
    sides: 6,
    taper: 0.14,
    tipHeight: formRng.range(0.75, 1.05),
    stepCount: 4,
    matId: primaryMat,
    seedOffset: formRng.range(0, Math.PI),
  });

  const majorCount = formRng.int(6, 8);
  for (let i = 0; i < majorCount; i++) {
    const a = mainAz + (i / majorCount) * Math.PI * 2 + formRng.range(-0.24, 0.24);
    const tilt = formRng.range(0.32, 0.72);
    const radOffset = formRng.range(0.35, 0.92);
    const isSecondary = i % 3 === 1;
    prisms.push({
      origin: [Math.cos(a) * radOffset, formRng.range(0.42, 0.82), Math.sin(a) * radOffset],
      axis: v3Norm([Math.cos(a) * tilt, 1.0, Math.sin(a) * tilt]),
      length: formRng.range(1.35, 2.35),
      radius: formRng.range(0.28, 0.44),
      sides: isSecondary ? 5 : 6,
      taper: formRng.range(0.10, 0.22),
      tipHeight: formRng.range(0.45, 0.72),
      stepCount: formRng.int(2, 4),
      matId: isSecondary ? secondaryMat : primaryMat,
      seedOffset: formRng.range(0, Math.PI),
    });
  }

  const minorCount = formRng.int(10, 14);
  for (let i = 0; i < minorCount; i++) {
    const a = formRng.range(0, Math.PI * 2);
    const tilt = formRng.range(0.55, 1.15);
    const radOffset = formRng.range(0.85, 1.65);
    prisms.push({
      origin: [Math.cos(a) * radOffset, formRng.range(0.28, 0.76), Math.sin(a) * radOffset],
      axis: v3Norm([Math.cos(a) * tilt, 0.85, Math.sin(a) * tilt]),
      length: formRng.range(0.55, 1.25),
      radius: formRng.range(0.14, 0.26),
      sides: 6,
      taper: 0.18,
      tipHeight: formRng.range(0.24, 0.44),
      stepCount: 2,
      matId: i % 4 === 0 ? MaterialId.MineralVein : i % 2 === 0 ? primaryMat : secondaryMat,
      seedOffset: formRng.range(0, Math.PI),
    });
  }

  const preparedPrisms = prisms.map(prepareCrystalPrism);

  // 2. Sculpted Volcanic Basalt Host Geode Cradle + Imprinted Volumetric Slice Field
  const sliceField = new DensityField3D(46, 48, 46, [-3.6, -1.2, -3.6], [3.6, 4.6, 3.6]);
  const cradleTiltX = subRng.range(-0.12, 0.12);
  const cradleTiltZ = subRng.range(-0.12, 0.12);
  const hostField = new DensityField3D(48, 30, 48, [-4.2, -1.35, -4.2], [4.2, 2.15, 4.2]);

  const evalHostRock = (wx: number, wy: number, wz: number): { d: number; mat: MaterialId; vein: number } => {
    const r = Math.hypot(wx * 0.94, wz * 1.06);
    if (r > 3.9 || wy > 2.25) return { d: Math.max(r - 3.3, wy - 1.5), mat: MaterialId.VolcanicBasalt, vein: 0 };
    const ang = Math.atan2(wz, wx);
    const ridgeRim = 2.65 + 0.55 * Math.cos(ang * 3.0 + 0.7) + 0.25 * Math.sin(ang * 5.0);
    const craterLip = 0.72 * Math.exp(-Math.pow((r - 1.85) / 0.82, 2)) + 0.48 * Math.exp(-r * r * 0.35);
    const coarseTop = 0.22 + craterLip + wx * cradleTiltX + wz * cradleTiltZ;
    const coarseBot = -1.05 + (r / Math.max(1, ridgeRim)) * 0.95;
    const coarseD = Math.max(wy - coarseTop, Math.max(coarseBot - wy, r - ridgeRim));
    if (coarseD > 0.75) return { d: coarseD, mat: MaterialId.VolcanicBasalt, vein: 0 };

    const rough = (ridged3D(wx * 0.95, wy * 0.95, wz * 0.95, seeds.substrateSeed + 17, 2) - 0.45) * 0.54;
    const topY = coarseTop + rough;
    const botY = coarseBot + fbm3D(wx * 0.7, wy * 0.7, wz * 0.7, seeds.substrateSeed + 59, 1) * 0.22;
    const d = Math.max(wy - topY, Math.max(botY - wy, r - ridgeRim));

    let mat: MaterialId = MaterialId.VolcanicBasalt;
    let veinMask = 0;
    if (d < 0.25) {
      const veinSignal = Math.abs(Math.sin(ang * 3.0 + fbm3D(wx * 1.1, wy * 1.1, wz * 1.1, seeds.formSeed + 83, 1) * 2.2));
      veinMask = (1 - clamp(veinSignal * 4.5, 0, 1)) * clamp(1 - r / 2.8, 0, 1);
      if (veinMask > 0.32 && wy > -0.1) {
        mat = MaterialId.MineralVein;
      } else if (wy > topY - 0.16 && r > 1.7 && fbm3D(wx * 1.8, wy, wz * 1.8, seeds.detailSeed + 13, 1) > 0.28) {
        mat = MaterialId.AlpineLichen;
      }
    }
    return { d, mat, vein: veinMask };
  };

  for (let iz = 0; iz < hostField.nz; iz++) {
    const wz = hostField.boundsMin[2] + iz * hostField.cellSize[2];
    for (let iy = 0; iy < hostField.ny; iy++) {
      const wy = hostField.boundsMin[1] + iy * hostField.cellSize[1];
      for (let ix = 0; ix < hostField.nx; ix++) {
        const wx = hostField.boundsMin[0] + ix * hostField.cellSize[0];
        const hr = evalHostRock(wx, wy, wz);
        hostField.setCell(ix, iy, iz, hr.d, hr.mat, clamp((wy + 1.2) / 3.0, 0, 1), hr.vein, 1, 0, 0);
      }
    }
  }

  for (let iz = 0; iz < sliceField.nz; iz++) {
    const wz = sliceField.boundsMin[2] + iz * sliceField.cellSize[2];
    for (let iy = 0; iy < sliceField.ny; iy++) {
      const wy = sliceField.boundsMin[1] + iy * sliceField.cellSize[1];
      for (let ix = 0; ix < sliceField.nx; ix++) {
        const wx = sliceField.boundsMin[0] + ix * sliceField.cellSize[0];
        let bestCrys = 10.0;
        let crysMat: MaterialId = primaryMat;
        for (let p = 0; p < preparedPrisms.length; p++) {
          const cd = sdPreparedCrystalPrism(wx, wy, wz, preparedPrisms[p]);
          if (cd < bestCrys) {
            bestCrys = cd;
            crysMat = preparedPrisms[p].spec.matId;
          }
        }
        const hr = evalHostRock(wx, wy, wz);
        if (bestCrys < hr.d) {
          sliceField.setCell(ix, iy, iz, bestCrys, crysMat, clamp(wy / 4.2, 0, 1), 0.72, 0, 1, 0);
        } else {
          sliceField.setCell(ix, iy, iz, hr.d, hr.mat, clamp((wy + 1.2) / 3.0, 0, 1), hr.vein, 1, 0, 0);
        }
      }
    }
  }
  const tFieldDone = performance.now();

  // Extract faceted crystal cluster (Method 2) + volcanic host cradle (Method 1)
  const crystalMesh = buildFacetedCrystalClusterMesh(prisms, formRng, 'mineral_crystal_cluster', 'primary');
  const hostMesh = extractSurfaceNets(hostField, 'mineral_basalt_host', 'substrate', {
    edgeSharpness: 0.52,
    smoothPasses: 1,
    scaleZoneFn: (_x, _y, _z, _nx, _ny, _nz, matId) =>
      matId === MaterialId.MineralVein ? 0.82 : matId === MaterialId.AlpineLichen ? 0.92 : 0.25,
  });
  const tExtractDone = performance.now();

  // 3. Druzy micro-crystal needles & cleaved host-rock mineral shards along fissure seams
  const druzyBuilder = new ClusterLayerBuilder();
  const shardBuilder = new ClusterLayerBuilder();

  for (let i = 0; i < 165; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(0.45, 2.25);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    // Probe top of host rock cleanly
    let y = 1.6;
    while (y > -0.2 && hostField.sampleSdf(x, y, z) > 0) y -= 0.08;
    if (y <= -0.15) continue;
    const tilt = detRng.range(0.25, 0.95);
    druzyBuilder.add(
      x, y + 0.02, z,
      detRng.range(0.14, 0.36),
      Math.cos(a) * tilt, 1.0, Math.sin(a) * tilt,
      detRng.range(0, Math.PI * 2),
      detRng.next() < 0.62 ? primaryMat : detRng.next() < 0.65 ? secondaryMat : MaterialId.MineralVein,
      0.85,
      0.75,
      detRng.next(),
    );
  }

  for (let i = 0; i < 85; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(1.6, 3.0);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    let y = 1.5;
    while (y > -0.3 && hostField.sampleSdf(x, y, z) > 0) y -= 0.08;
    if (y <= -0.25) continue;
    shardBuilder.add(
      x, y + 0.02, z,
      detRng.range(0.12, 0.30),
      detRng.signed() * 0.5, 1.0, detRng.signed() * 0.5,
      detRng.range(0, Math.PI * 2),
      MaterialId.VolcanicBasalt,
      0.72,
      0.2,
      detRng.next(),
    );
  }

  // 4. Research Crystallographic Growth Axes & Cleavage Vectors
  const lb = new ResearchLineBuilder();
  for (const p of prisms) {
    const tip = v3Add(p.origin, v3Scale(p.axis, p.length + p.tipHeight + 0.35));
    const isJade = p.matId === MaterialId.JadeCrystal;
    lb.addSegment(p.origin, tip, isJade ? 0.25 : 0.82, isJade ? 0.96 : 0.52, isJade ? 0.80 : 0.98, 0.95);
  }

  const sliceVolume = sliceField.packForSliceTexture();
  const stats = sliceField.computeStats();
  const tEnd = performance.now();

  const clusters = [
    druzyBuilder.build('mineral_druzy_needles', 'primary', 'crystal_needle', 0.0, 1.0),
    shardBuilder.build('mineral_host_shards', 'companion', 'rock_chip', 0.0, 1.0),
  ];

  return {
    meta: SPECIMEN_MINERAL_META,
    seeds,
    meshes: [crystalMesh, hostMesh],
    clusters,
    researchLines: [lb.build('crystal_cleavage_axes')],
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
      primaryTriangles: crystalMesh.indices.length / 3,
      substrateTriangles: hostMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: stats.uniqueMaterials,
      methodSignature: 'anisotropic-cleavage-sdf-faceted-crystal',
    },
  };
}
