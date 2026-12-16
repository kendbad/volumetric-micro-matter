import { clamp, curlNoise3D, fbm3D, smoothstep, v3Add, v3Norm, v3Scale, worley3D, type Vec3 } from '../core/math';
import type { SeededRng } from '../core/rng';
import type { ResearchLineSet, VolumeTexture3DData } from '../core/types';
import { ResearchLineBuilder } from './meshData';

export interface CloudVolumeResult {
  volume: VolumeTexture3DData;
  streamlines: ResearchLineSet;
  solidCells: number;
  totalCells: number;
}

/**
 * Method 6A: 3D Curl-Advected Orographic Cloud Density Field.
 *
 * Evaluates an active-envelope-pruned 44x30x44 RGBA8 3D texture (hardware trilinear filtered +
 * dual-scale shader detail modulation) so synthesis completes in <120ms even on mobile Safari
 * while preserving sculptural Worley billows and real orographic deflection around the lone peak.
 */
export function synthesizeOrographicCloudVolume(
  formRng: SeededRng,
  formSeed: number,
  peakSdfAt: (x: number, y: number, z: number) => number,
): CloudVolumeResult {
  const width = 44;
  const height = 30;
  const depth = 44;
  const boundsMin: Vec3 = [-5.4, 0.1, -5.4];
  const boundsMax: Vec3 = [5.4, 5.2, 5.4];

  const data = new Uint8Array(width * height * depth * 4);
  const deckBase = formRng.range(0.85, 1.35);
  const deckTop = deckBase + formRng.range(2.2, 2.75);
  const plumeBiasX = formRng.range(-0.6, 0.6);
  const plumeBiasZ = formRng.range(-0.6, 0.6);

  let solidCells = 0;

  for (let iz = 0; iz < depth; iz++) {
    const wz = boundsMin[2] + (boundsMax[2] - boundsMin[2]) * (iz / (depth - 1));
    for (let iy = 0; iy < height; iy++) {
      const wy = boundsMin[1] + (boundsMax[1] - boundsMin[1]) * (iy / (height - 1));
      const inVertWindow = wy >= deckBase - 0.7 && wy <= deckTop + 1.4;
      for (let ix = 0; ix < width; ix++) {
        const wx = boundsMin[0] + (boundsMax[0] - boundsMin[0]) * (ix / (width - 1));
        const o = (ix + width * (iy + height * iz)) * 4;

        // Fast spatial pruning outside active atmospheric envelope
        const radial = Math.hypot((wx - plumeBiasX) * 0.88, (wz - plumeBiasZ) * 0.94);
        const macroEnvelope = 1.0 - smoothstep(2.4, 5.0, radial);
        if (!inVertWindow || macroEnvelope < 0.01) {
          data[o + 2] = 160; // neutral detail wisp channel
          continue;
        }

        const peakDist = peakSdfAt(wx, wy, wz);
        if (peakDist < -0.12) {
          data[o + 2] = 160;
          continue;
        }

        const flankProximity = Math.exp(-Math.max(0, peakDist) * 1.15);
        const orographicLift = flankProximity * 0.95;

        const curl = curlNoise3D(wx * 0.34, wy * 0.38, wz * 0.34, formSeed + 23);
        const sx = wx + curl[0] * 0.55;
        const sy = wy - orographicLift + curl[1] * 0.32;
        const sz = wz + curl[2] * 0.55;

        const lowBand =
          smoothstep(deckBase - 0.42, deckBase + 0.18, sy) * (1 - smoothstep(deckBase + 0.78, deckBase + 1.38, sy));
        const highBand =
          smoothstep(deckBase + 1.45, deckTop - 0.38, sy) * (1 - smoothstep(deckTop - 0.05, deckTop + 0.58, sy));
        const verticalMask = Math.max(lowBand, highBand * 0.88);

        if (verticalMask < 0.01 && flankProximity < 0.1) {
          data[o + 2] = 160;
          continue;
        }

        const w1 = worley3D(sx * 0.58, sy * 0.78, sz * 0.58, formSeed + 107);
        const billow = clamp(1.0 - w1.f1 * 1.02, 0, 1);
        const fbm = fbm3D(sx * 0.72, sy * 0.72, sz * 0.72, formSeed + 211, 2) * 0.5 + 0.5;
        const wisp = fbm3D(wx * 1.45, wy * 1.65, wz * 1.45, formSeed + 409, 2) * 0.5 + 0.5;

        const rockCut = smoothstep(-0.04, 0.42, peakDist);
        let density = (billow * 0.68 + fbm * 0.44 - 0.38) * verticalMask * macroEnvelope * rockCut;
        density +=
          flankProximity * rockCut * billow * 0.24 * smoothstep(0.7, 2.0, wy) * (1 - smoothstep(3.0, 4.2, wy));
        density = clamp(density * 2.45, 0, 1);

        if (density > 0.08) solidCells++;

        data[o] = Math.round(density * 255);
        data[o + 1] = Math.round(clamp(flankProximity, 0, 1) * 255);
        data[o + 2] = Math.round(clamp(wisp, 0, 1) * 255);
        data[o + 3] = Math.round(clamp(billow, 0, 1) * 255);
      }
    }
  }

  const lb = new ResearchLineBuilder();
  for (let row = -2; row <= 2; row++) {
    for (let layer = 0; layer < 2; layer++) {
      let p: Vec3 = [-4.4, deckBase + 0.4 + layer * 1.15, row * 1.45];
      for (let s = 0; s < 18; s++) {
        const pd = peakSdfAt(p[0], p[1], p[2]);
        const c = curlNoise3D(p[0] * 0.36, p[1] * 0.36, p[2] * 0.36, formSeed + 23);
        const lift = Math.exp(-Math.max(0, pd) * 1.2) * 0.85;
        const deflectZ = pd < 1.2 ? (p[2] >= 0 ? 0.55 : -0.55) * Math.exp(-Math.max(0, pd)) : 0;
        const vel = v3Norm([1.0 + c[0] * 0.28, lift + c[1] * 0.22, deflectZ + c[2] * 0.28]);
        const next = v3Add(p, v3Scale(vel, 0.48));
        lb.addSegment(p, next, 0.72, 0.9, 0.98, 0.85);
        p = next;
      }
    }
  }

  return {
    volume: {
      width,
      height,
      depth,
      boundsMin,
      boundsMax,
      data,
      kind: 'cloud_volume',
    },
    streamlines: lb.build('orographic_airflow_field'),
    solidCells,
    totalCells: width * height * depth,
  };
}

export interface QiVolumeResult {
  volume: VolumeTexture3DData;
  streamlines: ResearchLineSet;
  shardOrbits: { pos: Vec3; axis: Vec3; scale: number; phase: number; isCrystal: boolean }[];
  energyBudget: number;
  solidCells: number;
  totalCells: number;
}

/**
 * Method 6B: 3D Coupled Elemental Potential & Helical Spirit-Qi Condensation Field.
 */
export function synthesizeSpiritQiField(formRng: SeededRng, formSeed: number): QiVolumeResult {
  const width = 42;
  const height = 48;
  const depth = 42;
  const boundsMin: Vec3 = [-3.6, 0.15, -3.6];
  const boundsMax: Vec3 = [3.6, 5.65, 3.6];

  const data = new Uint8Array(width * height * depth * 4);
  const arms = formRng.int(3, 4);
  const twistRate = formRng.range(1.25, 1.85);
  const waistY = formRng.range(2.2, 2.8);

  let solidCells = 0;
  let energySum = 0;

  for (let iz = 0; iz < depth; iz++) {
    const wz = boundsMin[2] + (boundsMax[2] - boundsMin[2]) * (iz / (depth - 1));
    for (let iy = 0; iy < height; iy++) {
      const fy = iy / (height - 1);
      const wy = boundsMin[1] + (boundsMax[1] - boundsMin[1]) * fy;
      const verticalEnvelope = smoothstep(0.02, 0.16, fy) * (1 - smoothstep(0.84, 0.99, fy));
      const dyW = (wy - waistY) * 0.46;
      const targetR = 0.62 + dyW * dyW * 1.15;

      for (let ix = 0; ix < width; ix++) {
        const wx = boundsMin[0] + (boundsMax[0] - boundsMin[0]) * (ix / (width - 1));
        const r = Math.hypot(wx, wz);
        if (r > targetR + 1.45 || verticalEnvelope < 0.01) continue;

        const theta = Math.atan2(wz, wx);
        const radialShell = Math.exp(-Math.pow((r - targetR) / 0.58, 2));
        const coreColumn =
          Math.exp(-Math.pow(r / 0.42, 2)) * smoothstep(0.08, 0.35, fy) * (1 - smoothstep(0.75, 0.98, fy));

        const helixWave = Math.cos(theta * arms - wy * twistRate) * 0.5 + 0.5;
        const secondaryWave = Math.sin(theta * (arms + 2) + wy * twistRate * 1.4) * 0.5 + 0.5;
        const curlTurb = fbm3D(wx * 0.9, wy * 0.9, wz * 0.9, formSeed + 55, 2) * 0.5 + 0.5;

        const rawDensity =
          (radialShell * (0.28 + 0.72 * Math.pow(helixWave, 1.5)) + coreColumn * 0.72) *
          (0.65 + 0.55 * curlTurb) *
          verticalEnvelope;
        const density = clamp(rawDensity * 1.4, 0, 1);

        if (density > 0.08) solidCells++;
        energySum += density;

        const phaseField = clamp(helixWave * 0.7 + (1 - fy) * 0.3, 0, 1);
        const strataField = clamp(secondaryWave * radialShell * 1.2, 0, 1);

        const o = (ix + width * (iy + height * iz)) * 4;
        data[o] = Math.round(density * 255);
        data[o + 1] = Math.round(phaseField * 255);
        data[o + 2] = Math.round(strataField * 255);
        data[o + 3] = Math.round(clamp(curlTurb, 0, 1) * 255);
      }
    }
  }

  const shardOrbits: { pos: Vec3; axis: Vec3; scale: number; phase: number; isCrystal: boolean }[] = [];
  const shardCount = 58;
  for (let i = 0; i < shardCount; i++) {
    const f = i / shardCount;
    const wy = 0.75 + f * 4.2 + formRng.range(-0.18, 0.18);
    const dyW = (wy - waistY) * 0.46;
    const ringR = 0.72 + dyW * dyW * 1.18 + formRng.range(-0.24, 0.32);
    const armIndex = i % arms;
    const theta = (armIndex / arms) * Math.PI * 2 + (wy * twistRate) / arms + formRng.range(-0.35, 0.35);
    const pos: Vec3 = [Math.cos(theta) * ringR, wy, Math.sin(theta) * ringR];
    const axis = v3Norm([-Math.sin(theta) * 0.75, 0.62, Math.cos(theta) * 0.75]);
    const isCrystal = i % 3 === 0 || wy > waistY + 0.6;
    shardOrbits.push({
      pos,
      axis,
      scale: isCrystal ? formRng.range(0.14, 0.34) : formRng.range(0.16, 0.42),
      phase: formRng.next(),
      isCrystal,
    });
  }

  const lb = new ResearchLineBuilder();
  for (let a = 0; a < arms; a++) {
    const baseTheta = (a / arms) * Math.PI * 2;
    let prev: Vec3 | null = null;
    for (let s = 0; s <= 26; s++) {
      const f = s / 26;
      const wy = 0.45 + f * 4.75;
      const dyW = (wy - waistY) * 0.46;
      const r = 0.65 + dyW * dyW * 1.15;
      const th = baseTheta + wy * (twistRate / Math.max(1, arms * 0.6));
      const p: Vec3 = [Math.cos(th) * r, wy, Math.sin(th) * r];
      if (prev) {
        lb.addSegment(prev, p, 0.34, 0.92, 0.94, 0.9);
      }
      prev = p;
    }
  }

  const voxelVol =
    ((boundsMax[0] - boundsMin[0]) / width) *
    ((boundsMax[1] - boundsMin[1]) / height) *
    ((boundsMax[2] - boundsMin[2]) / depth);

  return {
    volume: {
      width,
      height,
      depth,
      boundsMin,
      boundsMax,
      data,
      kind: 'qi_volume',
    },
    streamlines: lb.build('spirit_qi_circulation_field'),
    shardOrbits,
    energyBudget: Number((energySum * voxelVol).toFixed(2)),
    solidCells,
    totalCells: width * height * depth,
  };
}
