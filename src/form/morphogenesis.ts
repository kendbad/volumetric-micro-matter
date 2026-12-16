import { clamp, fbm3D, smin, v3Norm, type Vec3 } from '../core/math';
import type { SeededRng } from '../core/rng';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';

export interface MorphogenesisConfig {
  tiers: number;
  petalHarmonics: number;
  spiralTwist: number;
  height: number;
  maxRadius: number;
  braidCount: number;
}

export interface MorphogenesisResult {
  field: DensityField3D;
  config: MorphogenesisConfig;
  sporeAnchors: { pos: Vec3; dir: Vec3; tier: number }[];
  morphogenRibs: [Vec3, Vec3][];
}

/**
 * Method 4: 3D Differential Morphogenesis & Reaction-Diffusion Lamellar Field.
 *
 * Sculpted entirely from coupled morphogen wave-interference equations + helical braided
 * nutrient conduits inside a 3D volumetric field — creating scalloped translucent lotus-coral
 * tiers, curled wavy rims, and symbiotic celadon-coral support ribs (no assembled primitives!).
 */
export function synthesizeMorphogenesisField(
  formRng: SeededRng,
  formSeed: number,
  nx = 64,
  ny = 68,
  nz = 64,
): MorphogenesisResult {
  const config: MorphogenesisConfig = {
    tiers: formRng.int(4, 5),
    petalHarmonics: formRng.int(5, 7),
    spiralTwist: formRng.range(0.55, 1.05) * (formRng.next() > 0.5 ? 1 : -1),
    height: formRng.range(4.2, 4.9),
    maxRadius: formRng.range(2.3, 2.75),
    braidCount: formRng.int(3, 4),
  };

  const baseY = 0.05;
  const boundsMin: Vec3 = [-3.4, -0.35, -3.4];
  const boundsMax: Vec3 = [3.4, config.height + 0.9, 3.4];
  const field = new DensityField3D(nx, ny, nz, boundsMin, boundsMax);

  // Pre-compute tiered scalloped shelf definitions (asymmetrical golden-ratio-ish progression)
  const tierDefs: {
    yCenter: number;
    radius: number;
    phase: number;
    cupSlope: number;
    rippleAmp: number;
    tiltX: number;
    tiltZ: number;
  }[] = [];

  for (let t = 0; t < config.tiers; t++) {
    const f = t / Math.max(1, config.tiers - 1);
    const yCenter = baseY + 0.72 + f * (config.height - 1.25);
    // Broad basal crown tapering organically toward the delicate luminous apex bud
    const profile = Math.sin(f * Math.PI * 0.78 + 0.35);
    const radius = config.maxRadius * (0.48 + 0.56 * profile) * (1 - f * 0.22);
    tierDefs.push({
      yCenter,
      radius,
      phase: t * 1.18 + formRng.range(0, 0.45),
      cupSlope: 0.24 + f * 0.22,
      rippleAmp: 0.14 + (1 - f) * 0.08,
      tiltX: formRng.range(-0.14, 0.14),
      tiltZ: formRng.range(-0.14, 0.14),
    });
  }

  // Spine lean for sculptural asymmetry
  const leanX = formRng.range(-0.35, 0.35);
  const leanZ = formRng.range(-0.35, 0.35);

  const spineAt = (y: number): Vec3 => {
    const t = clamp((y - baseY) / config.height, 0, 1);
    const s = Math.sin(t * Math.PI);
    return [leanX * s + Math.sin(t * 4.2) * 0.12, y, leanZ * s + Math.cos(t * 3.8) * 0.1];
  };

  for (let iz = 0; iz < nz; iz++) {
    const wz = field.boundsMin[2] + iz * field.cellSize[2];
    for (let iy = 0; iy < ny; iy++) {
      const wy = field.boundsMin[1] + iy * field.cellSize[1];
      const sp = spineAt(wy);
      const yNorm = clamp((wy - baseY) / config.height, 0, 1);

      for (let ix = 0; ix < nx; ix++) {
        const wx = field.boundsMin[0] + ix * field.cellSize[0];
        const dx = wx - sp[0];
        const dz = wz - sp[2];
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);

        // 1. Braided helical celadon-coral central nutrient core
        let dCore = 10.0;
        const coreRBase = 0.46 * (1 - yNorm * 0.62) + 0.12;
        if (wy >= baseY - 0.28 && wy <= baseY + config.height + 0.15) {
          for (let b = 0; b < config.braidCount; b++) {
            const bAng = (b / config.braidCount) * Math.PI * 2 + wy * config.spiralTwist * 1.45;
            const orbit = coreRBase * (0.58 + 0.28 * (1 - yNorm));
            const bx = Math.cos(bAng) * orbit;
            const bz = Math.sin(bAng) * orbit;
            const strandR = 0.19 * (1 - yNorm * 0.45) + 0.06;
            const dStrand = Math.hypot(dx - bx, dz - bz) - strandR;
            dCore = smin(dCore, dStrand, 0.14);
          }
          // Tapered basal anchor flare gripping substrate
          const baseFlare = Math.hypot(dx, dz) - (0.95 * Math.exp(-Math.max(0, wy - baseY) * 1.65) + 0.25);
          dCore = smin(dCore, Math.max(baseFlare, baseY - 0.28 - wy), 0.18);
          // Clamp top & bottom of column cleanly
          dCore = Math.max(dCore, baseY - 0.28 - wy);
          dCore = Math.max(dCore, wy - (baseY + config.height + 0.05));
        }

        // 2. Reaction-diffusion undulating lotus-coral membrane tiers
        let dMembrane = 10.0;
        let closestTierFrac = 0;
        for (let t = 0; t < tierDefs.length; t++) {
          const td = tierDefs[t];
          if (Math.abs(wy - td.yCenter) > 1.35 || r > td.radius + 0.65) continue;

          // Scalloped lobing along circumference (differential rim growth buckling!)
          const lobeWave =
            Math.cos(theta * config.petalHarmonics + td.phase) * 0.16 +
            Math.sin(theta * (config.petalHarmonics * 2 - 1) - td.phase * 1.3) * 0.07;
          const localMaxR = td.radius * (1 + lobeWave);
          const rn = clamp(r / Math.max(0.2, localMaxR), 0, 1.5);

          // Graceful upward-cupping dish curve + undulating biological frill at outer margin
          const rimBuckle =
            Math.sin(theta * config.petalHarmonics + td.phase + rn * 2.4) * td.rippleAmp * rn * rn;
          const tilt = dx * td.tiltX + dz * td.tiltZ;
          const dishY = td.yCenter + td.cupSlope * rn * rn * td.radius * 0.55 + rimBuckle + tilt;

          // Membrane thickness tapers gently from structural hub to delicate fluted edge
          const halfThick = 0.085 + 0.095 * (1 - clamp(rn, 0, 1)) + 0.025 * Math.cos(theta * config.petalHarmonics * 2);
          const dVert = Math.abs(wy - dishY) - halfThick;
          const dRad = r - localMaxR;
          // Smooth rounded biological edge (not a razor-thin zero-thickness plane!)
          const dTier = Math.hypot(Math.max(0, dVert), Math.max(0, dRad)) + Math.min(0, Math.max(dVert, dRad));

          if (dTier < dMembrane) {
            closestTierFrac = clamp(rn, 0, 1);
          }
          dMembrane = smin(dMembrane, dTier, 0.14);
        }

        // 3. Pointed fluted luminous lotus-crystal apex bud
        const apexSp = spineAt(baseY + config.height);
        const ady = wy - (apexSp[1] - 0.05);
        const adx = wx - apexSp[0];
        const adz = wz - apexSp[2];
        const budT = clamp(ady / 0.88, 0, 1.2);
        const budFlute = 1.0 + 0.16 * Math.cos(Math.atan2(adz, adx) * config.petalHarmonics);
        const budRad = Math.sin(clamp(budT, 0, 1) * Math.PI * 0.88) * 0.34 * (1 - budT * 0.42) * budFlute;
        const dBud = Math.max(Math.hypot(adx, adz) - budRad, Math.max(ady - 0.86, -0.15 - ady));

        // 4. Fuse core, scalloped membranes, and apex bud continuously via smooth-min!
        let d = smin(dCore, dMembrane, 0.22);
        d = smin(d, dBud, 0.16);

        if (d < 0.35) {
          // Fine radial morphogen striations sculpted into the 3D field
          const veinWave = Math.sin(theta * config.petalHarmonics * 3.0 + r * 3.6) * 0.022;
          const bioNoise = fbm3D(wx * 2.8, wy * 2.8, wz * 2.8, formSeed + 61, 2) * 0.028;
          d += veinWave + bioNoise;
        }

        // Material assignment reflecting true biological structure:
        // CeladonCoral braided core & veins, MythicLotus scalloped membranes, SporeBud apex & glowing rim nodes
        let mat: MaterialId = MaterialId.MythicLotus;
        let stratum = closestTierFrac;
        let aux = 0.35;

        if (dBud < dCore + 0.08 && dBud < dMembrane + 0.08) {
          mat = MaterialId.SporeBud;
          aux = 0.92;
        } else if (dCore < dMembrane + 0.05) {
          mat = MaterialId.CeladonCoral;
          stratum = yNorm;
          aux = 0.5;
        } else {
          // Radial veins of celadon coral reinforcing underside/hub of lotus petals
          const veinSignal = Math.sin(theta * config.petalHarmonics * 2.0 + r * 2.0);
          if (closestTierFrac < 0.32 || (veinSignal > 0.72 && closestTierFrac < 0.72)) {
            mat = MaterialId.CeladonCoral;
            aux = 0.45;
          } else if (closestTierFrac > 0.88) {
            mat = MaterialId.SporeBud;
            aux = 0.78;
          } else {
            mat = MaterialId.MythicLotus;
            aux = 0.55 + 0.35 * closestTierFrac;
          }
        }

        // Flow tangent aligned radially along petals or helically along braided core
        const fx = mat === MaterialId.CeladonCoral ? -Math.sin(theta) * 0.5 : Math.cos(theta);
        const fy = mat === MaterialId.CeladonCoral ? 0.86 : 0.25;
        const fz = mat === MaterialId.CeladonCoral ? Math.cos(theta) * 0.5 : Math.sin(theta);

        field.setCell(ix, iy, iz, d, mat, stratum, aux, fx, fy, fz);
      }
    }
  }

  // Collect hanging spore-bud anchors along scalloped petal rims + research morphogenesis rib lines
  const sporeAnchors: { pos: Vec3; dir: Vec3; tier: number }[] = [];
  const morphogenRibs: [Vec3, Vec3][] = [];

  for (let t = 0; t < tierDefs.length; t++) {
    const td = tierDefs[t];
    const sp = spineAt(td.yCenter);
    const ribCount = config.petalHarmonics * 2;
    for (let k = 0; k < ribCount; k++) {
      const ang = (k / ribCount) * Math.PI * 2 + td.phase * 0.5;
      const lobe = 1 + Math.cos(ang * config.petalHarmonics + td.phase) * 0.15;
      const rr = td.radius * lobe * 0.92;
      const rx = sp[0] + Math.cos(ang) * rr;
      const rz = sp[2] + Math.sin(ang) * rr;
      const ry = td.yCenter + td.cupSlope * td.radius * 0.48 + (rx - sp[0]) * td.tiltX + (rz - sp[2]) * td.tiltZ;

      morphogenRibs.push([sp, [rx, ry, rz]]);
      if (k % 2 === 0) {
        sporeAnchors.push({
          pos: [rx, ry - 0.08, rz],
          dir: v3Norm([Math.cos(ang) * 0.25, -1.0, Math.sin(ang) * 0.25]),
          tier: t,
        });
      }
    }
  }

  return { field, config, sporeAnchors, morphogenRibs };
}
