import { clamp, fbm3D, ridged3D, v3Norm } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { buildFacetedCrystalClusterMesh, type CrystalPrismSpec } from '../form/crystalField';
import { ClusterLayerBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';
import { synthesizeSpiritQiField } from '../form/volumetricGas';

export const SPECIMEN_QI_META: SpecimenMetadata = {
  id: 'qi_element',
  code: 'A-07',
  familyVi: 'Linh khí & Nguyên tố',
  titleVi: 'Ngưng Linh Huyền Mạch',
  subtitleVi: 'Trường linh khí xoắn kép ngưng tụ băng tinh nguyên tố, nâng mảnh thạch & tuần hoàn bảo toàn',
  methodTitle: 'Trường thế nguyên tố & xoắn dòng 3D (Coupled Curl-Potential Field) + Ngưng tụ vật chất thực',
  methodSummary:
    'Không biểu diễn linh khí chỉ bằng hạt phát sáng: trường thế 3D hữu hạn ngân sách năng lượng thực sự tác động lên vật chất xung quanh — làm kết tinh viền huyền băng trên địa mạch và nâng định hướng các mảnh đá/tinh thể theo đường dòng xoắn.',
  formSynthesisNote: 'Trường linh khí 3D 48×56×48 + tinh thể huyền băng pha chuyển + 54 mảnh vật chất lơ lửng theo đường dòng.',
  visualApproxNote: 'Raymarching thể tích phân tầng ngọc–kim + quỹ đạo tuần hoàn mượt quanh trục xoắn.',
  verifiedSimNote: 'Ngân sách mật độ tích phân hữu hạn & vị trí cân bằng theo trường vector 3D (chưa triển khai hấp thụ/tiêu hao động theo sinh linh — Giai đoạn D).',
  defaultSeeds: { sceneSeed: 73411, formSeed: 29841, substrateSeed: 61037, detailSeed: 15923 },
  cameraPresets: [
    { id: 'hero', label: 'Toàn cảnh Huyền Mạch', target: [0.0, 2.45, 0.0], yaw: 0.68, pitch: 0.22, distance: 10.6 },
    { id: 'rime', label: 'Pha Chuyển Huyền Băng', target: [0.0, 1.15, 0.2], yaw: 1.4, pitch: 0.18, distance: 5.0 },
    { id: 'vortex', label: 'Lõi Xoắn & Mảnh Lơ Lửng', target: [0.0, 3.1, 0.0], yaw: -0.52, pitch: 0.05, distance: 5.8 },
    { id: 'top', label: 'Đối Xứng Tuần Hoàn', target: [0.0, 2.2, 0.0], yaw: 2.4, pitch: 0.86, distance: 9.8 },
  ],
  lighting: {
    sunDir: v3Norm([0.44, 0.66, 0.60]),
    sunColor: [0.96, 0.95, 0.86],
    skyTop: [0.08, 0.14, 0.24],
    skyHorizon: [0.28, 0.42, 0.50],
    fogColor: [0.16, 0.26, 0.34],
    fogDensity: 0.02,
    ambientStrength: 0.88,
  },
};

export function buildQiSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 83);
  const subRng = new SeededRng(seeds.substrateSeed, 97);
  const detRng = new SeededRng(seeds.detailSeed, 127);

  // 1. Synthesize 3D Coupled Elemental Spirit-Qi Potential & Curl Field (Method 6B)
  const qiRes = synthesizeSpiritQiField(formRng, seeds.formSeed);

  // 2. Sculpted Ancient Fractured Spirit-Stone Conduit Basin (substrate layer)
  const basinField = new DensityField3D(46, 28, 46, [-4.2, -1.35, -4.2], [4.2, 2.05, 4.2]);
  const fissureCount = subRng.int(4, 6);
  const fissurePhase = subRng.range(0, Math.PI * 2);

  for (let iz = 0; iz < basinField.nz; iz++) {
    const wz = basinField.boundsMin[2] + iz * basinField.cellSize[2];
    for (let iy = 0; iy < basinField.ny; iy++) {
      const wy = basinField.boundsMin[1] + iy * basinField.cellSize[1];
      for (let ix = 0; ix < basinField.nx; ix++) {
        const wx = basinField.boundsMin[0] + ix * basinField.cellSize[0];
        const r = Math.hypot(wx, wz);
        if (r > 4.2) continue;
        const ang = Math.atan2(wz, wx);

        const maxR = 3.55 + 0.42 * Math.cos(ang * 3.0 + fissurePhase) + fbm3D(wx * 0.55, 0, wz * 0.55, seeds.substrateSeed + 19, 1) * 0.55;
        const collar = 0.82 * Math.exp(-Math.pow((r - 1.95) / 0.72, 2));
        const centerWell = -0.68 * Math.exp(-r * r * 1.15);
        const fissureWave = Math.abs(Math.sin(ang * fissureCount * 0.5 + fissurePhase + r * 0.35));
        const fissureCut = (1 - clamp(fissureWave * 4.5, 0, 1)) * 0.34 * clamp(1 - r / 3.2, 0, 1);

        const coarseTop = 0.25 + collar + centerWell - fissureCut;
        const botY = -1.15 + (r / Math.max(1, maxR)) * 0.95;
        const coarseD = Math.max(wy - coarseTop, Math.max(botY - wy, r - maxR));
        let d = coarseD;
        let topY = coarseTop;
        if (coarseD < 0.65 && coarseD > -0.65) {
          const crag = (ridged3D(wx * 0.9, wy * 0.8, wz * 0.9, seeds.substrateSeed + 53, 2) - 0.45) * 0.38;
          topY = coarseTop + crag;
          d = Math.max(wy - topY, Math.max(botY - wy, r - maxR));
        }

        let mat: MaterialId = MaterialId.VolcanicBasalt;
        let aux = 0.2;
        if (d < 0.25) {
          if (fissureCut > 0.14 || (r < 1.25 && wy > topY - 0.22)) {
            mat = r < 1.25 ? MaterialId.SpiritQiRime : MaterialId.MineralVein;
            aux = 0.88;
          } else if (wy > topY - 0.18 && r > 2.2 && fbm3D(wx * 1.5, wy, wz * 1.5, seeds.detailSeed + 23, 1) > 0.24) {
            mat = MaterialId.AlpineLichen;
          }
        }

        basinField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.3) / 3.2, 0, 1), aux, 1, 0, 0);
      }
    }
  }
  const tFieldDone = performance.now();

  const basinMesh = extractSurfaceNets(basinField, 'qi_conduit_basin', 'substrate', {
    edgeSharpness: 0.52,
    smoothPasses: 1,
    scaleZoneFn: (_x, _y, _z, _nx, _ny, _nz, matId) =>
      matId === MaterialId.SpiritQiRime || matId === MaterialId.MineralVein ? 0.88 : 0.25,
  });

  // 3. Phase-Transition Crystallizing Rime Spires condensing physically along the inner basin rim!
  const rimePrisms: CrystalPrismSpec[] = [];
  const spireCount = formRng.int(7, 10);
  for (let i = 0; i < spireCount; i++) {
    const a = (i / spireCount) * Math.PI * 2 + formRng.range(-0.2, 0.2);
    const rad = formRng.range(0.95, 1.65);
    const leanIn = -formRng.range(0.22, 0.48); // Leaning slightly inward along the elemental potential gradient!
    rimePrisms.push({
      origin: [Math.cos(a) * rad, 0.35, Math.sin(a) * rad],
      axis: v3Norm([Math.cos(a) * leanIn, 1.0, Math.sin(a) * leanIn]),
      length: formRng.range(0.85, 1.75),
      radius: formRng.range(0.16, 0.30),
      sides: 6,
      taper: 0.25,
      tipHeight: formRng.range(0.42, 0.72),
      stepCount: 3,
      matId: i % 3 === 0 ? MaterialId.JadeCrystal : MaterialId.SpiritQiRime,
      seedOffset: formRng.range(0, Math.PI),
    });
  }
  const rimeMesh = buildFacetedCrystalClusterMesh(rimePrisms, formRng, 'qi_phase_rime_spires', 'primary');
  const tExtractDone = performance.now();

  // 4. Levitating Fractured Stone & Condensed Crystal Shards Orbiting Equilibrium Streamlines (primary layer!)
  const levStoneBuilder = new ClusterLayerBuilder();
  const levCrystalBuilder = new ClusterLayerBuilder();

  for (const sh of qiRes.shardOrbits) {
    if (sh.isCrystal) {
      levCrystalBuilder.add(
        sh.pos[0], sh.pos[1], sh.pos[2],
        sh.scale,
        sh.axis[0], sh.axis[1], sh.axis[2],
        detRng.range(0, Math.PI * 2),
        detRng.next() < 0.65 ? MaterialId.SpiritQiRime : MaterialId.JadeCrystal,
        0.95,
        0.92,
        sh.phase,
      );
    } else {
      levStoneBuilder.add(
        sh.pos[0], sh.pos[1], sh.pos[2],
        sh.scale,
        sh.axis[0], sh.axis[1], sh.axis[2],
        detRng.range(0, Math.PI * 2),
        detRng.next() < 0.6 ? MaterialId.VolcanicBasalt : MaterialId.MineralVein,
        0.82,
        0.55,
        sh.phase,
      );
    }
  }

  // Companion outer rubble chips around the fractured basin collar
  const rubbleBuilder = new ClusterLayerBuilder();
  for (let i = 0; i < 95; i++) {
    const a = detRng.range(0, Math.PI * 2);
    const r = detRng.range(1.9, 3.25);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    let y = 1.6;
    while (y > -0.3 && basinField.sampleSdf(x, y, z) > 0) y -= 0.08;
    if (y <= -0.25) continue;
    rubbleBuilder.add(
      x, y + 0.02, z,
      detRng.range(0.12, 0.28),
      detRng.signed() * 0.4, 1.0, detRng.signed() * 0.4,
      detRng.range(0, Math.PI * 2),
      MaterialId.VolcanicBasalt,
      0.74,
      0.25,
      detRng.next(),
    );
  }

  const basinStats = basinField.computeStats();
  const tEnd = performance.now();

  const clusters = [
    levStoneBuilder.build('qi_levitating_stone_shards', 'primary', 'qi_shard', 0.0, 1.0, 0.32),
    levCrystalBuilder.build('qi_levitating_rime_crystals', 'primary', 'crystal_needle', 0.0, 1.0, 0.48),
    rubbleBuilder.build('qi_basin_rubble', 'companion', 'rock_chip', 0.0, 1.0, 0.0),
  ];

  return {
    meta: SPECIMEN_QI_META,
    seeds,
    meshes: [rimeMesh, basinMesh],
    clusters,
    researchLines: [qiRes.streamlines],
    sliceVolume: basinField.packForSliceTexture(),
    gasVolume: qiRes.volume,
    fluidRuntime: null,
    timings: {
      fieldSynthesisMs: Number((tFieldDone - tStart).toFixed(1)),
      surfaceExtractionMs: Number((tExtractDone - tFieldDone).toFixed(1)),
      microClusterMs: Number((tEnd - tExtractDone).toFixed(1)),
      totalMs: Number((tEnd - tStart).toFixed(1)),
    },
    matterMetrics: {
      volumeCellCount: qiRes.totalCells + basinStats.cellCount,
      solidVoxelCount: qiRes.solidCells,
      estimatedVolumeUnits: qiRes.energyBudget,
      primaryTriangles: rimeMesh.indices.length / 3,
      substrateTriangles: basinMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: Array.from(new Set([...basinStats.uniqueMaterials, MaterialId.SpiritQiRime, MaterialId.JadeCrystal])).sort((a, b) => a - b),
      methodSignature: '3d-coupled-elemental-qi-curl-phase-condensation',
    },
  };
}
