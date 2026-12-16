import { clamp, fbm3D, ridged3D, smin, smoothstep, v3Norm } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { createGorgeFluidRuntime } from '../form/fluidSystem';
import { ClusterLayerBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';

export const SPECIMEN_FLUID_META: SpecimenMetadata = {
  id: 'fluid',
  code: 'A-05',
  familyVi: 'Chất lỏng & Thủy văn',
  titleVi: 'Phi Bộc Lưu Tuyền',
  subtitleVi: 'Lòng dẫn khe đá → mép đổ thác gia tốc trọng trường → hồ tiếp nhận sóng thực & khúc xạ chiều sâu',
  methodTitle: 'Mô phỏng nước nông 2D thời gian thực + Ống dòng thác parabol trọng lực + Hấp thụ quang học độ sâu',
  methodSummary:
    'Chất lỏng không dùng khối vuông hay họa tiết phẳng: lưới nước nông 2D giải lan truyền sóng & vận tốc quanh tảng đá theo bước thời gian cố định, nối liền mạch với dải thác thể tích rơi theo gia tốc trọng trường và khúc xạ qua bộ đệm độ sâu.',
  formSynthesisNote: 'Lòng khe & hố hồ điêu khắc thể tích 64×52×64 + dải thác parabol 2 mặt có độ dày thực + lưới nước 40×40.',
  visualApproxNote: 'Hấp thụ quang học Beer-Lambert theo độ sâu đáy thực, khúc xạ đá ngầm, vân caustic & bọt vi cụm Organic Pixel.',
  verifiedSimNote: 'ĐÃ KIỂM CHỨNG: Mô phỏng phương trình sóng/vận tốc nước nông 2D (60 Hz fixed-timestep) phản xạ qua vật cản đá & xung lực chân thác.',
  defaultSeeds: { sceneSeed: 51728, formSeed: 84210, substrateSeed: 39104, detailSeed: 71522 },
  cameraPresets: [
    { id: 'hero', label: 'Toàn cảnh Thác & Hồ', target: [0.0, 1.35, 0.7], yaw: 0.62, pitch: 0.28, distance: 10.6 },
    { id: 'lip', label: 'Mép Đổ & Lòng Dẫn', target: [0.0, 2.75, -1.1], yaw: 0.95, pitch: 0.22, distance: 5.2 },
    { id: 'plunge', label: 'Chân Thác & Bọt Sóng', target: [0.0, 0.55, 1.2], yaw: 0.42, pitch: 0.14, distance: 4.8 },
    { id: 'pool', label: 'Khúc Xạ Đáy Hồ', target: [0.2, 0.35, 1.85], yaw: -0.35, pitch: 0.58, distance: 6.0 },
  ],
  lighting: {
    sunDir: v3Norm([0.54, 0.68, 0.49]),
    sunColor: [1.0, 0.95, 0.82],
    skyTop: [0.13, 0.30, 0.45],
    skyHorizon: [0.65, 0.77, 0.78],
    fogColor: [0.48, 0.62, 0.66],
    fogDensity: 0.016,
    ambientStrength: 0.72,
  },
};

export function buildFluidSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 61);
  const subRng = new SeededRng(seeds.substrateSeed, 79);
  const detRng = new SeededRng(seeds.detailSeed, 103);

  const lipZ = formRng.range(-1.35, -1.0);
  const lipY = formRng.range(2.65, 3.15);
  const poolY = 0.25;
  const poolCenterZ = lipZ + 2.75;
  const poolRadiusX = 3.05;
  const poolRadiusZ = 2.45;
  const channelHalfWidth = formRng.range(0.62, 0.86);

  // Submerged & emergent river boulders inside the plunge pool (fed directly to shallow-water obstacle mask!)
  const boulders: { x: number; z: number; r: number; h: number }[] = [
    {
      x: formRng.range(-1.55, -0.78),
      z: poolCenterZ + formRng.range(0.25, 1.05),
      r: formRng.range(0.45, 0.68),
      h: formRng.range(0.32, 0.62),
    },
    {
      x: formRng.range(0.75, 1.65),
      z: poolCenterZ + formRng.range(-0.15, 0.85),
      r: formRng.range(0.42, 0.66),
      h: formRng.range(0.22, 0.54),
    },
    {
      x: formRng.range(-0.45, 0.55),
      z: poolCenterZ + formRng.range(1.15, 1.65),
      r: formRng.range(0.38, 0.55),
      h: formRng.range(-0.08, 0.14), // Partially submerged stone visible through refracted water!
    },
  ];

  // 1. Sculpted Volumetric Wet Stone Gorge, Carved Upper Spring Channel & Deep Concave Plunge Basin
  const gorgeField = new DensityField3D(54, 44, 54, [-4.5, -1.5, -4.3], [4.5, 4.1, 4.8]);
  const flankAsym = subRng.range(-0.35, 0.35);

  for (let iz = 0; iz < gorgeField.nz; iz++) {
    const wz = gorgeField.boundsMin[2] + iz * gorgeField.cellSize[2];
    const cliffStep = 1 - smoothstep(lipZ - 0.35, lipZ + 0.42, wz);
    for (let iy = 0; iy < gorgeField.ny; iy++) {
      const wy = gorgeField.boundsMin[1] + iy * gorgeField.cellSize[1];
      for (let ix = 0; ix < gorgeField.nx; ix++) {
        const wx = gorgeField.boundsMin[0] + ix * gorgeField.cellSize[0];
        const rOuter = Math.hypot(wx * 0.92, (wz - 0.25) * 0.88);
        if (rOuter > 4.4) continue;

        const canyonWalls = smoothstep(channelHalfWidth * 0.95, channelHalfWidth * 2.55, Math.abs(wx + flankAsym * 0.25)) * 1.15;
        const backPlateauY = lipY - 0.15 + canyonWalls * (0.75 + 0.4 * cliffStep);
        const poolDist = Math.hypot(wx / poolRadiusX, (wz - poolCenterZ) / poolRadiusZ);
        const basinRim = smoothstep(0.68, 1.05, poolDist) * 0.95;
        const basinBedY = poolY - 1.18 * (1 - clamp(poolDist * poolDist, 0, 1)) + basinRim;
        let targetTopY = backPlateauY * cliffStep + basinBedY * (1 - cliffStep);

        if (wz <= lipZ + 0.28) {
          const chMask = 1 - smoothstep(channelHalfWidth * 0.55, channelHalfWidth * 1.25, Math.abs(wx));
          const chDepth = 0.42 * chMask * smoothstep(lipZ - 3.6, lipZ - 2.2, wz);
          targetTopY = Math.min(targetTopY, lipY - 0.34) * chMask + targetTopY * (1 - chMask) - chDepth * 0.2;
        }

        const coarseBot = -1.25 + (rOuter / 3.8) * 0.82;
        const coarseD = Math.max(wy - targetTopY, Math.max(coarseBot - wy, rOuter - 3.9));
        let d = coarseD;

        if (coarseD < 0.72 && coarseD > -0.75) {
          const rimNoise = fbm3D(wx * 0.45, wy * 0.35, wz * 0.45, seeds.substrateSeed + 17, 1) * 0.58;
          const maxR = 3.72 + rimNoise;
          const crag = (ridged3D(wx * 0.88, wy * 0.72, wz * 0.88, seeds.substrateSeed + 43, 2) - 0.45) * 0.40;
          const strata = Math.sin(wy * 4.8) * 0.08;
          const undercut =
            Math.exp(-Math.pow((wz - (lipZ - 0.08)) / 0.52, 2)) *
            Math.exp(-Math.pow((wy - (poolY + (lipY - poolY) * 0.42)) / 0.85, 2)) *
            smoothstep(channelHalfWidth * 1.6, 0.2, Math.abs(wx)) *
            0.42;
          const botY = -1.25 + (rOuter / Math.max(1, maxR)) * 0.82;
          d = Math.max(wy - (targetTopY + crag + strata), Math.max(botY - wy, rOuter - maxR)) + undercut;
        }

        // Fuse sculpted river boulders seamlessly into the plunge pool floor!
        for (const b of boulders) {
          const bx = wx - b.x;
          const by = wy - (poolY - 0.35 + b.h * 0.5);
          const bz = wz - b.z;
          const distRaw = Math.hypot(bx, by * 1.15, bz) - b.r;
          if (distRaw < 0.55) {
            const bNoise = fbm3D(wx * 2.2, wy * 2.2, wz * 2.2, seeds.formSeed + 19, 1) * 0.14;
            d = smin(d, distRaw + bNoise, 0.18);
          }
        }

        const nearWater =
          wy < poolY + 0.42 ||
          (Math.abs(wx) < channelHalfWidth * 1.38 && wz < lipZ + 1.35 && wy < lipY + 0.35);
        let mat: MaterialId = nearWater ? MaterialId.WetGorgeStone : MaterialId.InkSlateRock;
        let aux = nearWater ? 0.85 : 0.25;

        if (d < 0.25 && !nearWater && wy > targetTopY - 0.22 && wy > poolY + 0.55) {
          const m = fbm3D(wx * 1.4, wy, wz * 1.4, seeds.detailSeed + 31, 1);
          if (m > 0.08) {
            mat = MaterialId.MountainMoss;
            aux = 0.72;
          } else if (m < -0.22) {
            mat = MaterialId.OchreLimestone;
          }
        } else if (wy < poolY - 0.35 && poolDist < 0.9) {
          mat = MaterialId.WetGorgeStone;
          aux = 0.95;
        }

        gorgeField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.4) / 5.4, 0, 1), aux, 1, 0, 0);
      }
    }
  }
  const tFieldDone = performance.now();

  const gorgeMesh = extractSurfaceNets(gorgeField, 'fluid_stone_gorge', 'substrate', {
    edgeSharpness: 0.46,
    smoothPasses: 1,
    scaleZoneFn: (_x, y, _z, _nx, ny, _nz, matId) =>
      matId === MaterialId.MountainMoss ? 0.9 : ny > 0.6 ? 0.55 : y < poolY ? 0.35 : 0.22,
  });
  const tExtractDone = performance.now();

  // 2. Real-Time 2D Shallow-Water & Ballistic Waterfall Fluid Runtime (Method 5)
  const fluidRuntime = createGorgeFluidRuntime({
    lipZ,
    lipY,
    poolY,
    poolCenterZ,
    poolRadiusX,
    poolRadiusZ,
    channelHalfWidth,
    boulders,
    formSeed: seeds.formSeed,
  });

  // 3. Companion Gorge Moss, Ferns & Wet River Cobbles (driven by detailSeed)
  const mossBuilder = new ClusterLayerBuilder();
  const shrubBuilder = new ClusterLayerBuilder();
  const cobbleBuilder = new ClusterLayerBuilder();

  const gv = gorgeMesh.vertices;
  const gCount = gv.length / 14;
  for (let i = 0; i < 320; i++) {
    const vi = detRng.int(0, Math.max(0, gCount - 1)) * 14;
    const px = gv[vi], py = gv[vi + 1], pz = gv[vi + 2];
    const nrmX = gv[vi + 3], nrmY = gv[vi + 4], nrmZ = gv[vi + 5];
    const ao = gv[vi + 9];

    if (py > poolY + 0.38 && nrmY > 0.58) {
      // Keep direct waterfall channel clear
      if (pz < lipZ + 0.4 && Math.abs(px) < channelHalfWidth * 1.15) continue;
      if (detRng.next() < 0.72) {
        mossBuilder.add(
          px, py + 0.02, pz,
          detRng.range(0.14, 0.34),
          nrmX * 0.25, 1.0, nrmZ * 0.25,
          detRng.range(0, Math.PI * 2),
          MaterialId.MountainMoss,
          ao,
          0.65,
          detRng.next(),
        );
      } else {
        shrubBuilder.add(
          px, py + 0.12, pz,
          detRng.range(0.24, 0.46),
          nrmX * 0.25, 1.0, nrmZ * 0.25,
          detRng.range(0, Math.PI * 2),
          MaterialId.PineFoliage,
          ao,
          0.55,
          detRng.next(),
        );
      }
    } else if (py <= poolY + 0.18 && py >= poolY - 0.9 && nrmY > 0.45 && detRng.next() < 0.45) {
      // Submerged & shoreline river pebbles visible through refracted water!
      cobbleBuilder.add(
        px, py + 0.02, pz,
        detRng.range(0.10, 0.24),
        nrmX * 0.3, 1.0, nrmZ * 0.3,
        detRng.range(0, Math.PI * 2),
        MaterialId.WetGorgeStone,
        ao,
        0.9,
        detRng.next(),
      );
    }
  }

  const sliceVolume = gorgeField.packForSliceTexture();
  const stats = gorgeField.computeStats();
  const dynWater = fluidRuntime.getDynamicMesh();
  const dynDrops = fluidRuntime.getDynamicDroplets();
  const tEnd = performance.now();

  const clusters = [
    mossBuilder.build('gorge_moss', 'companion', 'moss_tuft', 0.015, 1.3),
    shrubBuilder.build('gorge_cliff_foliage', 'companion', 'pine_frond_cluster', 0.07, 1.6),
    cobbleBuilder.build('gorge_river_cobbles', 'companion', 'rock_chip', 0.0, 1.0),
  ];

  return {
    meta: SPECIMEN_FLUID_META,
    seeds,
    meshes: [gorgeMesh],
    clusters,
    researchLines: [],
    sliceVolume,
    gasVolume: null,
    fluidRuntime,
    timings: {
      fieldSynthesisMs: Number((tFieldDone - tStart).toFixed(1)),
      surfaceExtractionMs: Number((tExtractDone - tFieldDone).toFixed(1)),
      microClusterMs: Number((tEnd - tExtractDone).toFixed(1)),
      totalMs: Number((tEnd - tStart).toFixed(1)),
    },
    matterMetrics: {
      volumeCellCount: stats.cellCount + fluidRuntime.gridW * fluidRuntime.gridH,
      solidVoxelCount: stats.solidCells,
      estimatedVolumeUnits: Number(stats.volumeUnits.toFixed(2)),
      primaryTriangles: dynWater.indices.length / 3,
      substrateTriangles: gorgeMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0) + dynDrops.count,
      uniqueMaterialIds: Array.from(new Set([...stats.uniqueMaterials, MaterialId.SpringWater, MaterialId.WaterfallFoam])).sort((a, b) => a - b),
      methodSignature: 'shallow-water-2d-sim-ballistic-waterfall-refraction',
    },
  };
}
