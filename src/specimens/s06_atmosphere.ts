import { clamp, fbm3D, ridged3D, smin, v3Norm } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { ClusterLayerBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';
import { synthesizeOrographicCloudVolume } from '../form/volumetricGas';

export const SPECIMEN_ATMOSPHERE_META: SpecimenMetadata = {
  id: 'atmosphere',
  code: 'A-06',
  familyVi: 'Chất khí & Khí quyển',
  titleVi: 'Vân Hải Khí Lưu',
  subtitleVi: 'Biển mây đa tầng uốn quanh cô phong địa hình qua trường thể tích 3D & tán xạ mặt trời',
  methodTitle: 'Trường mật độ khí 3D cuốn xoáy địa hình (Orographic Curl-Advected 3D Volume) + Raymarching sâu',
  methodSummary:
    'Không dùng tấm giấy billboard hay khối đá trắng: mật độ mây đa tầng lưu thực trong Texture 3D (56×36×56), bị trường địa hình đỉnh núi đẩy dâng và rẽ dòng; dựng hình bằng Raymarching tích hợp bộ đệm độ sâu và tán xạ Henyey-Greenstein.',
  formSynthesisNote: 'Trường khí 3D 56×36×56 (Worley billow + curl-noise + nâng địa hình) & cô phong đá nền 52×64×52.',
  visualApproxNote: 'Tán xạ ngược nắng viền bạc (silver-lining), tự đổ bóng 4 bước trong thể tích, sắc độ tầng Organic Pixel mềm.',
  verifiedSimNote: 'Trường khí lưu địa hình tĩnh kết hợp cuốn dịch liên tục (chưa giải Navier-Stokes khí tượng toàn vị diện — Giai đoạn C/D).',
  defaultSeeds: { sceneSeed: 62319, formSeed: 91504, substrateSeed: 47218, detailSeed: 29481 },
  cameraPresets: [
    { id: 'hero', label: 'Biển Mây Cô Phong', target: [0.0, 2.35, 0.0], yaw: 0.72, pitch: 0.22, distance: 11.2 },
    { id: 'inside', label: 'Tiến Vào Lòng Mây', target: [0.2, 2.2, 0.4], yaw: 1.45, pitch: 0.06, distance: 5.2 },
    { id: 'above', label: 'Vượt Trên Biển Mây', target: [0.0, 2.5, 0.0], yaw: -0.48, pitch: 0.68, distance: 10.4 },
    { id: 'under', label: 'Nhìn Từ Đáy Mây', target: [0.0, 2.1, 0.0], yaw: 2.35, pitch: -0.18, distance: 9.6 },
  ],
  lighting: {
    sunDir: v3Norm([0.74, 0.44, 0.50]),
    sunColor: [1.0, 0.91, 0.74],
    skyTop: [0.13, 0.24, 0.42],
    skyHorizon: [0.76, 0.73, 0.68],
    fogColor: [0.58, 0.63, 0.70],
    fogDensity: 0.014,
    ambientStrength: 0.94,
  },
};

export function buildAtmosphereSpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 73);
  const subRng = new SeededRng(seeds.substrateSeed, 89);
  const detRng = new SeededRng(seeds.detailSeed, 113);

  // 1. Sculpted Slender Hoa Ha Lone Peak (Cô Phong) piercing through the 3D volumetric cloud sea!
  const peakH = subRng.range(4.35, 4.95);
  const leanX = subRng.range(-0.45, 0.45);
  const leanZ = subRng.range(-0.45, 0.45);
  const wingAz = subRng.range(0, Math.PI * 2);
  const wingX = Math.cos(wingAz) * 1.45;
  const wingZ = Math.sin(wingAz) * 1.45;

  const peakSdfAt = (wx: number, wy: number, wz: number): number => {
    const yn = clamp(wy / peakH, 0, 1.2);
    const cx = leanX * Math.sin(clamp(yn, 0, 1) * Math.PI * 0.85);
    const cz = leanZ * Math.sin(clamp(yn, 0, 1) * Math.PI * 0.85);
    const dx = wx - cx;
    const dz = wz - cz;
    const ang = Math.atan2(dz, dx);
    const flute = 1.0 + 0.2 * Math.cos(ang * 3.0 + 0.4) + 0.1 * Math.sin(ang * 5.0 - wy * 0.5);
    const rad = (1.35 * Math.pow(1 - clamp(yn, 0, 1) * 0.82, 0.85) + 0.14) * flute;
    const dMain = Math.max(Math.hypot(dx * 0.92, dz * 1.08) - rad, Math.max(wy - peakH, -0.8 - wy));

    const wRad = 0.85 * (1 - clamp(wy / 2.6, 0, 1) * 0.72) + 0.14;
    const dWing = Math.max(Math.hypot(wx - wingX, wz - wingZ) - wRad, Math.max(wy - 2.6, -0.8 - wy));

    let d = smin(dMain, dWing, 0.45);
    if (d < 0.65 && d > -0.65) {
      d += (ridged3D(wx * 1.05, wy * 0.7, wz * 1.05, seeds.substrateSeed + 29, 2) - 0.46) * 0.34;
      d -= Math.sin(wy * 4.8) * 0.06;
    }
    return d;
  };

  const peakField = new DensityField3D(46, 54, 46, [-3.3, -0.95, -3.3], [3.3, 5.2, 3.3]);
  for (let iz = 0; iz < peakField.nz; iz++) {
    const wz = peakField.boundsMin[2] + iz * peakField.cellSize[2];
    for (let iy = 0; iy < peakField.ny; iy++) {
      const wy = peakField.boundsMin[1] + iy * peakField.cellSize[1];
      for (let ix = 0; ix < peakField.nx; ix++) {
        const wx = peakField.boundsMin[0] + ix * peakField.cellSize[0];
        let d = peakSdfAt(wx, wy, wz);
        const rimCut = Math.max(Math.abs(wx) - 2.95, Math.max(Math.abs(wz) - 2.95, -0.82 - wy));
        if (rimCut > 0) d = Math.max(d, rimCut);

        let mat: MaterialId = wy > peakH * 0.62 ? MaterialId.OchreLimestone : MaterialId.InkSlateRock;
        if (d < 0.22 && d > -0.22) {
          if (wy > 2.2 && fbm3D(wx * 1.6, wy * 1.6, wz * 1.6, seeds.detailSeed + 17, 1) > 0.24) {
            mat = MaterialId.AlpineLichen;
          } else if (wy > 0.6 && wy < 2.6 && fbm3D(wx * 1.8, wy, wz * 1.8, seeds.detailSeed + 51, 1) > 0.3) {
            mat = MaterialId.MountainMoss;
          }
        }
        peakField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.0) / 6.0, 0, 1), 0.35, 1, 0, 0);
      }
    }
  }

  // 2. Synthesize 3D Orographic Volumetric Cloud Bank (Method 6A) wrapping directly around peakSdfAt!
  const cloudRes = synthesizeOrographicCloudVolume(formRng, seeds.formSeed, peakSdfAt);
  const tFieldDone = performance.now();

  const peakMesh = extractSurfaceNets(peakField, 'atmosphere_lone_peak', 'substrate', {
    edgeSharpness: 0.48,
    smoothPasses: 1,
    scaleZoneFn: (_x, y) => (y > peakH * 0.7 ? 0.65 : 0.25),
  });
  const tExtractDone = performance.now();

  // 3. Companion Alpine Pine Tufts, Cliff Lichen & Wind-Carved Crag Shards clinging to peak ledges & flanks!
  const summitPineBuilder = new ClusterLayerBuilder();
  const lichenBuilder = new ClusterLayerBuilder();
  const cragShardBuilder = new ClusterLayerBuilder();
  const pv = peakMesh.vertices;
  const pCount = pv.length / 14;
  for (let i = 0; i < 620 && summitPineBuilder.count + lichenBuilder.count + cragShardBuilder.count < 140; i++) {
    const vi = detRng.int(0, Math.max(0, pCount - 1)) * 14;
    const px = pv[vi], py = pv[vi + 1], pz = pv[vi + 2];
    const nrmX = pv[vi + 3], nrmY = pv[vi + 4], nrmZ = pv[vi + 5];
    const ao = pv[vi + 9];
    if (py < 0.2) continue;

    if (nrmY > 0.26 && py > 1.85 && summitPineBuilder.count < 42) {
      // Wind-swept miniature cliff-pines clinging to rocky shoulders piercing above the cloud sea!
      summitPineBuilder.add(
        px + nrmX * 0.04, py + 0.07, pz + nrmZ * 0.04,
        detRng.range(0.18, 0.36),
        nrmX * 0.42, 0.92, nrmZ * 0.42,
        detRng.range(0, Math.PI * 2),
        MaterialId.PineFoliage,
        ao,
        0.72,
        detRng.next(),
      );
    } else if (nrmY > 0.14 && lichenBuilder.count < 64) {
      lichenBuilder.add(
        px + nrmX * 0.02, py + 0.02, pz + nrmZ * 0.02,
        detRng.range(0.12, 0.26),
        nrmX * 0.5, 0.85, nrmZ * 0.5,
        detRng.range(0, Math.PI * 2),
        py > 2.4 ? MaterialId.AlpineLichen : MaterialId.MountainMoss,
        ao,
        0.55,
        detRng.next(),
      );
    } else if (cragShardBuilder.count < 36) {
      cragShardBuilder.add(
        px + nrmX * 0.03, py, pz + nrmZ * 0.03,
        detRng.range(0.12, 0.24),
        nrmX, nrmY + 0.35, nrmZ,
        detRng.range(0, Math.PI * 2),
        py > peakH * 0.58 ? MaterialId.OchreLimestone : MaterialId.InkSlateRock,
        ao,
        0.35,
        detRng.next(),
      );
    }
  }

  const peakStats = peakField.computeStats();
  const tEnd = performance.now();

  const clusters = [
    summitPineBuilder.build('peak_summit_pines', 'companion', 'pine_frond_cluster', 0.09, 1.8),
    lichenBuilder.build('peak_alpine_lichen', 'companion', 'moss_tuft', 0.01, 1.0),
    cragShardBuilder.build('peak_crag_chips', 'companion', 'rock_chip', 0.0, 1.0),
  ];

  return {
    meta: SPECIMEN_ATMOSPHERE_META,
    seeds,
    meshes: [peakMesh],
    clusters,
    researchLines: [cloudRes.streamlines],
    sliceVolume: peakField.packForSliceTexture(),
    gasVolume: cloudRes.volume,
    fluidRuntime: null,
    timings: {
      fieldSynthesisMs: Number((tFieldDone - tStart).toFixed(1)),
      surfaceExtractionMs: Number((tExtractDone - tFieldDone).toFixed(1)),
      microClusterMs: Number((tEnd - tExtractDone).toFixed(1)),
      totalMs: Number((tEnd - tStart).toFixed(1)),
    },
    matterMetrics: {
      volumeCellCount: cloudRes.totalCells + peakStats.cellCount,
      solidVoxelCount: cloudRes.solidCells,
      estimatedVolumeUnits: Number((cloudRes.solidCells * 0.0052).toFixed(2)),
      primaryTriangles: 2, // Full-volume 3D raymarcher (zero billboard polygons!)
      substrateTriangles: peakMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: peakStats.uniqueMaterials,
      methodSignature: '3d-orographic-curl-cloud-raymarch',
    },
  };
}
