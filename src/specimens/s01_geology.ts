import { clamp, fbm3D, ridged3D, smin, smoothstep, v3Norm, type Vec3 } from '../core/math';
import { SeededRng, type SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenMetadata } from '../core/types';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';
import { ClusterLayerBuilder, ResearchLineBuilder } from '../form/meshData';
import { extractSurfaceNets } from '../form/surfaceNets';

export const SPECIMEN_GEOLOGY_META: SpecimenMetadata = {
  id: 'geology',
  code: 'A-01',
  familyVi: 'Địa chất & Nền',
  titleVi: 'Thanh Vân Đoạn Nhai',
  subtitleVi: 'Vách núi trầm tích phân tầng, mái hẫng kiến tạo & thảm rêu sơn thủy',
  methodTitle: 'Trường mật độ thể tích phân tầng 3D + Dual Surface Nets (bảo toàn địa tầng)',
  methodSummary:
    'Điêu khắc toàn khối vách đá và mái hẫng trong trường 3D với địa tầng uốn nếp, khe đứt gãy kiến tạo và bóc tách xói mòn; trích xuất bề mặt liên tục có Volumetric AO thực.',
  formSynthesisNote: 'Trường thể tích 64×68×64, trích xuất Dual Surface Nets + Newton iso-projection.',
  visualApproxNote: 'Cụm vi hình đá phiến xếp tầng khóa theo không gian địa tầng 3D; bóng tiếp xúc Volumetric AO.',
  verifiedSimNote: 'Tổng hợp địa chất theo quy luật kiến tạo (chưa mô phỏng xói mòn thời gian thực — thuộc Giai đoạn D).',
  defaultSeeds: { sceneSeed: 10824, formSeed: 41082, substrateSeed: 7319, detailSeed: 90421 },
  cameraPresets: [
    { id: 'hero', label: 'Toàn cảnh Nhai', target: [0.1, 2.0, 0.0], yaw: 0.62, pitch: 0.24, distance: 10.6 },
    { id: 'overhang', label: 'Mái hẫng & Khe nứt', target: [0.3, 1.8, 0.6], yaw: 1.25, pitch: -0.05, distance: 5.4 },
    { id: 'micro', label: 'Cận cảnh Địa tầng', target: [-0.4, 2.8, 0.5], yaw: 0.22, pitch: 0.14, distance: 4.1 },
    { id: 'top', label: 'Đỉnh & Bố cục', target: [0.0, 1.9, 0.0], yaw: 2.35, pitch: 0.72, distance: 11.2 },
  ],
  lighting: {
    sunDir: v3Norm([0.68, 0.50, 0.54]),
    sunColor: [1.0, 0.92, 0.76],
    skyTop: [0.13, 0.25, 0.40],
    skyHorizon: [0.66, 0.73, 0.72],
    fogColor: [0.50, 0.60, 0.65],
    fogDensity: 0.022,
    ambientStrength: 0.68,
  },
};

export function buildGeologySpecimen(seeds: SeedBundle): BuiltSpecimenScene {
  const tStart = performance.now();
  const formRng = new SeededRng(seeds.formSeed, 11);
  const subRng = new SeededRng(seeds.substrateSeed, 23);
  const detRng = new SeededRng(seeds.detailSeed, 37);

  // Macro directional cliff overhang & karst spire geometry (driven exclusively by formSeed)
  const leanAz = formRng.range(0, Math.PI * 2);
  const leanX = Math.cos(leanAz) * formRng.range(0.55, 1.05);
  const leanZ = Math.sin(leanAz) * formRng.range(0.55, 1.05);
  const spireH = formRng.range(4.2, 4.9);
  const secondaryAng = leanAz + formRng.range(1.9, 2.8);
  const secX = Math.cos(secondaryAng) * formRng.range(1.65, 2.15);
  const secZ = Math.sin(secondaryAng) * formRng.range(1.65, 2.15);
  const secH = formRng.range(2.3, 3.0);
  const strataDipX = formRng.range(-0.24, 0.24);
  const strataDipZ = formRng.range(-0.24, 0.24);
  const faultAngle = formRng.range(0, Math.PI);
  const faultNx = Math.cos(faultAngle);
  const faultNz = Math.sin(faultAngle);

  // 1. Primary Volumetric Field: Sculpted Stratified Overhanging Cliff + Secondary Spire
  const nx = 54, ny = 58, nz = 54;
  const field = new DensityField3D(nx, ny, nz, [-4.1, -0.4, -4.1], [4.1, 5.4, 4.1]);

  for (let iz = 0; iz < nz; iz++) {
    const wz = field.boundsMin[2] + iz * field.cellSize[2];
    for (let iy = 0; iy < ny; iy++) {
      const wy = field.boundsMin[1] + iy * field.cellSize[1];
      const yNorm = clamp(wy / spireH, 0, 1.2);
      const overhangCurve = Math.sin(clamp(yNorm, 0, 1) * Math.PI * 0.92);
      const cxMain = leanX * overhangCurve * 1.15;
      const czMain = leanZ * overhangCurve * 1.15;

      for (let ix = 0; ix < nx; ix++) {
        const wx = field.boundsMin[0] + ix * field.cellSize[0];
        const dx = wx - cxMain;
        const dz = wz - czMain;
        const ang = Math.atan2(dz, dx);
        const ribProfile = 1.0 + 0.22 * Math.cos(ang * 3.0 + 0.5) + 0.12 * Math.sin(ang * 5.0 - wy * 0.45);
        const waistPinch = 1.0 - 0.26 * Math.exp(-Math.pow((wy - 1.35) / 0.72, 2));
        const shoulderFlare = 1.0 + 0.28 * Math.exp(-Math.pow((wy - 3.05) / 0.85, 2));
        const baseRad = (1.68 * (1 - clamp(yNorm, 0, 1) * 0.62) + 0.26) * waistPinch * shoulderFlare * ribProfile;
        const dMainRadial = Math.hypot(dx * 0.88, dz * 1.12) - baseRad;
        const dMainTop = wy - (spireH + 0.35);
        const dMainBot = -0.05 - wy;
        const dMain = Math.max(dMainRadial, Math.max(dMainTop, dMainBot));

        const sdx = wx - secX;
        const sdz = wz - secZ;
        const syNorm = clamp(wy / secH, 0, 1.2);
        const secRad = (1.12 * (1 - clamp(syNorm, 0, 1) * 0.58) + 0.22) * (1 + 0.18 * Math.cos(Math.atan2(sdz, sdx) * 4.0));
        const dSec = Math.max(Math.hypot(sdx, sdz) - secRad, Math.max(wy - secH, -0.05 - wy));

        let d = smin(dMain, dSec, 0.55);

        const fold = Math.sin(wx * 0.55 + wz * 0.42) * 0.28;
        const stratumY = wy + wx * strataDipX + wz * strataDipZ + fold;
        const strataStep = Math.sin(stratumY * 5.2) * 0.14 + Math.sin(stratumY * 11.5) * 0.055;

        if (d < 0.72 && d > -0.85) {
          const macroWarp = fbm3D(wx * 0.55, wy * 0.42, wz * 0.55, seeds.formSeed + 19, 2) * 0.42;
          const crag = (ridged3D(wx * 1.15, wy * 0.62, wz * 1.15, seeds.formSeed + 73, 2) - 0.5) * 0.34;
          const faultPlane = Math.abs(dx * faultNx + dz * faultNz - 0.22 + Math.sin(wy * 1.4) * 0.18);
          const fissureCarve = (1.0 - smoothstep(0.02, 0.22, faultPlane)) * 0.24 * smoothstep(0.4, 1.6, wy);
          d = d + macroWarp + crag - strataStep + fissureCarve;
        }

        const edgeMargin = Math.max(
          Math.abs(wx) - 3.65,
          Math.max(Math.abs(wz) - 3.65, Math.max(wy - 5.05, -0.22 - wy)),
        );
        if (edgeMargin > 0) d = Math.max(d, edgeMargin);

        let mat: MaterialId = MaterialId.InkSlateRock;
        let aux = 0.25;
        if (d < 0.25) {
          const bandVal = Math.sin(stratumY * 2.8) + fbm3D(wx * 0.9, stratumY * 1.4, wz * 0.9, seeds.formSeed + 109, 1) * 0.5;
          mat = bandVal > 0.22 ? MaterialId.OchreLimestone : MaterialId.InkSlateRock;
          if (wy > 0.45 && d > -0.22) {
            const moisture = fbm3D(wx * 1.6, wy * 1.6, wz * 1.6, seeds.detailSeed + 41, 1);
            if (wy > spireH * 0.65 && moisture > 0.18) {
              mat = MaterialId.AlpineLichen;
              aux = 0.5;
            } else if (moisture > 0.32 && strataStep > 0.05) {
              mat = MaterialId.MountainMoss;
              aux = 0.78;
            }
          }
          if (wy < 0.45 && bandVal < -0.15) {
            mat = MaterialId.VolcanicBasalt;
          }
        }

        const stratumNorm = clamp((stratumY + 0.5) / 6.0, 0, 1);
        const fx = Math.cos(strataDipX);
        const fy = -strataDipX * 0.6;
        const fz = Math.sin(strataDipZ);

        field.setCell(ix, iy, iz, d, mat, stratumNorm, aux, fx, fy, fz);
      }
    }
  }

  // 2. Sculpted Habitat Substrate (independent substrateSeed: terraced bedrock plinth & talus apron)
  const subField = new DensityField3D(44, 22, 44, [-5.6, -1.6, -5.6], [5.6, 1.35, 5.6]);
  const subTiltX = subRng.range(-0.08, 0.08);
  const subTiltZ = subRng.range(-0.08, 0.08);

  for (let iz = 0; iz < subField.nz; iz++) {
    const wz = subField.boundsMin[2] + iz * subField.cellSize[2];
    for (let iy = 0; iy < subField.ny; iy++) {
      const wy = subField.boundsMin[1] + iy * subField.cellSize[1];
      for (let ix = 0; ix < subField.nx; ix++) {
        const wx = subField.boundsMin[0] + ix * subField.cellSize[0];
        const r = Math.hypot(wx * 0.96, wz * 1.04);
        if (r > 5.3) continue;
        const ang = Math.atan2(wz, wx);
        const rimR = 4.65 + 0.55 * Math.cos(ang * 3.0) + fbm3D(wx * 0.45, 0, wz * 0.45, seeds.substrateSeed + 7, 1) * 0.85;
        const relief =
          0.42 * Math.exp(-r * r * 0.14) +
          fbm3D(wx * 0.55, 0, wz * 0.55, seeds.substrateSeed + 31, 2) * 0.46 +
          wx * subTiltX +
          wz * subTiltZ;
        const terracedTop = Math.floor((relief + 1.0) * 3.2) / 3.2 - 1.0;
        const topY = relief * 0.65 + terracedTop * 0.35;
        const bottomY = -1.25 + (r / Math.max(1, rimR)) * 1.05;
        const d = Math.max(wy - topY, Math.max(bottomY - wy, r - rimR));

        let mat: MaterialId = MaterialId.InkSlateRock;
        if (d < 0.25 && wy > topY - 0.22) {
          const m = fbm3D(wx * 1.2, 0.5, wz * 1.2, seeds.substrateSeed + 101, 1);
          mat = m > 0.14 ? MaterialId.MountainMoss : m < -0.22 ? MaterialId.HumusSoil : MaterialId.OchreLimestone;
        } else if (wy < -0.45) {
          mat = MaterialId.VolcanicBasalt;
        }
        subField.setCell(ix, iy, iz, d, mat, clamp((wy + 1.5) / 3.0, 0, 1), 0.3, 1, 0, 0);
      }
    }
  }
  const tFieldDone = performance.now();

  // Extract continuous volumetric manifolds
  const primaryMesh = extractSurfaceNets(field, 'cliff_primary', 'primary', {
    edgeSharpness: 0.45,
    smoothPasses: 1,
    scaleZoneFn: (_x, y, _z, _nx, ny, _nz, matId) => {
      if (matId === MaterialId.MountainMoss || matId === MaterialId.AlpineLichen) return 0.9;
      if (Math.abs(ny) > 0.68 || y > spireH * 0.72) return 0.58;
      return 0.22;
    },
  });

  const substrateMesh = extractSurfaceNets(subField, 'cliff_substrate', 'substrate', {
    edgeSharpness: 0.38,
    smoothPasses: 1,
    scaleZoneFn: (_x, _y, _z, _nx, ny) => (ny > 0.65 ? 0.55 : 0.2),
  });
  const tExtractDone = performance.now();

  // 3. Ecological Micro-Clusters (talus boulders, mossy cushions, alpine cliff shrubs — driven by detailSeed!)
  const talusBuilder = new ClusterLayerBuilder();
  const mossBuilder = new ClusterLayerBuilder();
  const cliffFoliageBuilder = new ClusterLayerBuilder();

  // Probe the extracted cliff mesh vertices directly to anchor companion micro-ecology organically on ledges!
  const vArr = primaryMesh.vertices;
  const vCount = vArr.length / 14;
  for (let i = 0; i < 420; i++) {
    const vi = detRng.int(0, Math.max(0, vCount - 1)) * 14;
    const px = vArr[vi], py = vArr[vi + 1], pz = vArr[vi + 2];
    const nrmX = vArr[vi + 3], nrmY = vArr[vi + 4], nrmZ = vArr[vi + 5];
    const ao = vArr[vi + 9];

    if (nrmY > 0.58 && py > 0.35) {
      // Sunlit rock shelves host velvet moss cushions & gnarled miniature cliff-pine tufts!
      if (detRng.next() < 0.7) {
        mossBuilder.add(
          px, py + 0.02, pz,
          detRng.range(0.14, 0.34),
          nrmX * 0.3, 1.0, nrmZ * 0.3,
          detRng.range(0, Math.PI * 2),
          detRng.next() > 0.3 ? MaterialId.MountainMoss : MaterialId.AlpineLichen,
          ao,
          0.5,
          detRng.next(),
        );
      } else if (py > 1.2) {
        cliffFoliageBuilder.add(
          px + nrmX * 0.06, py + 0.12, pz + nrmZ * 0.06,
          detRng.range(0.22, 0.44),
          nrmX * 0.35, 0.95, nrmZ * 0.35,
          detRng.range(0, Math.PI * 2),
          MaterialId.PineFoliage,
          ao,
          0.6,
          detRng.next(),
        );
      }
    } else if (Math.abs(nrmY) < 0.45 && py < 1.5 && detRng.next() < 0.35) {
      // Cleaved rock chips clinging to lower cliff fractures
      talusBuilder.add(
        px + nrmX * 0.04, py, pz + nrmZ * 0.04,
        detRng.range(0.12, 0.28),
        nrmX, nrmY + 0.3, nrmZ,
        detRng.range(0, Math.PI * 2),
        detRng.next() > 0.5 ? MaterialId.InkSlateRock : MaterialId.OchreLimestone,
        ao,
        0.3,
        detRng.next(),
      );
    }
  }

  // Scatter sculpted talus scree boulders & moss cushions on substrate apron
  const sArr = substrateMesh.vertices;
  const sCount = sArr.length / 14;
  for (let i = 0; i < 260; i++) {
    const vi = detRng.int(0, Math.max(0, sCount - 1)) * 14;
    const px = sArr[vi], py = sArr[vi + 1], pz = sArr[vi + 2];
    const nrmX = sArr[vi + 3], nrmY = sArr[vi + 4], nrmZ = sArr[vi + 5];
    const ao = sArr[vi + 9];
    if (nrmY < 0.55 || py < -0.4) continue;
    const r = Math.hypot(px, pz);
    if (r < 1.2 || r > 4.4) continue;
    if (detRng.next() < 0.58) {
      talusBuilder.add(
        px, py + 0.03, pz,
        detRng.range(0.14, 0.42),
        nrmX * 0.4 + detRng.signed() * 0.3, 0.9, nrmZ * 0.4 + detRng.signed() * 0.3,
        detRng.range(0, Math.PI * 2),
        detRng.next() > 0.45 ? MaterialId.InkSlateRock : MaterialId.OchreLimestone,
        ao,
        0.3,
        detRng.next(),
      );
    } else {
      mossBuilder.add(
        px, py + 0.02, pz,
        detRng.range(0.16, 0.38),
        nrmX * 0.2, 1.0, nrmZ * 0.2,
        detRng.range(0, Math.PI * 2),
        MaterialId.MountainMoss,
        ao,
        0.55,
        detRng.next(),
      );
    }
  }

  // 4. Research Tectonic Fault & Strata Dip Vector Lines
  const lb = new ResearchLineBuilder();
  for (let h = 0.5; h <= spireH; h += 0.75) {
    const p0: Vec3 = [-2.6, h - (-2.6) * strataDipX, -0.4];
    const p1: Vec3 = [2.6, h - 2.6 * strataDipX, -0.4];
    lb.addSegment(p0, p1, 0.94, 0.74, 0.32, 0.85);
  }
  // Tectonic fault plane trace
  for (let h = 0.2; h <= spireH; h += 0.65) {
    const fDir: Vec3 = [-faultNz, 0, faultNx];
    const pA: Vec3 = [fDir[0] * -2.2 + faultNx * 0.22, h, fDir[2] * -2.2 + faultNz * 0.22];
    const pB: Vec3 = [fDir[0] * 2.2 + faultNx * 0.22, h, fDir[2] * 2.2 + faultNz * 0.22];
    lb.addSegment(pA, pB, 0.95, 0.35, 0.35, 0.9);
  }

  const sliceVolume = field.packForSliceTexture();
  const fieldStats = field.computeStats();
  const tEnd = performance.now();

  const clusters = [
    talusBuilder.build('cliff_talus_chips', 'companion', 'rock_chip', 0.0, 1.0),
    mossBuilder.build('cliff_moss_cushions', 'companion', 'moss_tuft', 0.015, 1.2),
    cliffFoliageBuilder.build('cliff_alpine_shrubs', 'companion', 'pine_frond_cluster', 0.06, 1.5),
  ];

  return {
    meta: SPECIMEN_GEOLOGY_META,
    seeds,
    meshes: [primaryMesh, substrateMesh],
    clusters,
    researchLines: [lb.build('geology_strata_faults')],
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
      volumeCellCount: fieldStats.cellCount,
      solidVoxelCount: fieldStats.solidCells,
      estimatedVolumeUnits: Number(fieldStats.volumeUnits.toFixed(2)),
      primaryTriangles: primaryMesh.indices.length / 3,
      substrateTriangles: substrateMesh.indices.length / 3,
      companionTriangles: 0,
      microClusterCount: clusters.reduce((s, c) => s + c.count, 0),
      uniqueMaterialIds: fieldStats.uniqueMaterials,
      methodSignature: 'stratified-3d-density-surface-nets',
    },
  };
}
