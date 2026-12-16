import {
  clamp,
  fbm3D,
  sdTaperedCapsule,
  smin,
  v3Add,
  v3Dist,
  v3Norm,
  v3Scale,
  v3Sub,
  type Vec3,
} from '../core/math';
import type { SeededRng } from '../core/rng';
import { MaterialId } from '../matter/materials';
import { DensityField3D } from '../matter/volumeField';

export interface VascularSegment {
  a: Vec3;
  b: Vec3;
  ra: number;
  rb: number;
  order: number; // -1 = root, 0 = main trunk, 1 = primary bough, 2 = secondary branch, 3 = twig
  growthParam: number; // 0 at root tip -> 1 at crown tip
}

export interface CanopyPadAnchor {
  pos: Vec3;
  normal: Vec3;
  radius: number;
  tier: number;
}

export interface VascularTreeGraph {
  segments: VascularSegment[];
  canopyPads: CanopyPadAnchor[];
  trunkBase: Vec3;
  boundsMin: Vec3;
  boundsMax: Vec3;
}

/**
 * Method 3: Hormonal Tropism & Space-Colonization Vascular Growth Network -> Continuous Smooth-Min
 * Convolution Volumetric Field.
 *
 * Guarantees:
 *  - ZERO cylinders jammed into trunks or roots stuck into rock.
 *  - Roots physically trace and grip the sculpted 3D substrate height function!
 *  - Trunk leans, twists, and bifurcates with Hoa Ha mountain-pine grace & negative space.
 *  - Every branch fork is fused via smooth-min volumetric convolution (smin) inside a 3D DensityField,
 *    producing organic bark flares, buttress creases, and true heartwood growth rings on cross-section!
 */
export function growAncientPineGraph(
  formRng: SeededRng,
  substrateHeightAt: (x: number, z: number) => number,
): VascularTreeGraph {
  const segments: VascularSegment[] = [];
  const canopyPads: CanopyPadAnchor[] = [];

  // Wind-swept Hoa Ha direction determined by formSeed
  const windAz = formRng.range(0, Math.PI * 2);
  const windDir: Vec3 = [Math.cos(windAz), 0, Math.sin(windAz)];
  const perpDir: Vec3 = [-windDir[2], 0, windDir[0]];

  const baseY = substrateHeightAt(0, 0) - 0.08;
  const trunkBase: Vec3 = [0, baseY, 0];

  // 1. Grow Gnarled Buttress Roots hugging and gripping the actual substrate rock!
  const rootCount = formRng.int(5, 7);
  for (let r = 0; r < rootCount; r++) {
    const baseAngle = (r / rootCount) * Math.PI * 2 + formRng.range(-0.24, 0.24);
    const dirX = Math.cos(baseAngle);
    const dirZ = Math.sin(baseAngle);
    const rootSteps = 6;
    let cur: Vec3 = [dirX * 0.24, baseY + 0.42, dirZ * 0.24];
    let rad = formRng.range(0.28, 0.38);

    for (let s = 0; s < rootSteps; s++) {
      const stepFrac = (s + 1) / rootSteps;
      const stepLen = formRng.range(0.38, 0.56);
      const lateralWobble = Math.sin(s * 1.4 + r * 2.1) * 0.16;
      const nx = cur[0] + dirX * stepLen - dirZ * lateralWobble;
      const nz = cur[2] + dirZ * stepLen + dirX * lateralWobble;
      const rockY = substrateHeightAt(nx, nz);
      // Roots arch gracefully out of the trunk collar, then clamp down tightly over the rock shoulder
      const archLift = s === 0 ? 0.18 : s === 1 ? 0.06 : -0.06;
      const ny = rockY + archLift;
      const next: Vec3 = [nx, ny, nz];
      const nextRad = rad * formRng.range(0.72, 0.8);

      segments.push({
        a: cur,
        b: next,
        ra: rad,
        rb: nextRad,
        order: -1,
        growthParam: 0.15 * (1 - stepFrac),
      });

      // Occasional secondary root fork gripping deeper rock crevices
      if (s === 2 && formRng.next() > 0.32) {
        const side = formRng.next() > 0.5 ? 1 : -1;
        const fx = next[0] + (dirX * 0.65 - dirZ * 0.72 * side) * 0.65;
        const fz = next[2] + (dirZ * 0.65 + dirX * 0.72 * side) * 0.65;
        const fy = substrateHeightAt(fx, fz) - 0.08;
        segments.push({
          a: next,
          b: [fx, fy, fz],
          ra: nextRad * 0.82,
          rb: nextRad * 0.34,
          order: -1,
          growthParam: 0.05,
        });
      }

      cur = next;
      rad = nextRad;
    }
  }

  // 2. Grow Monumental S-Curve Twisted Main Trunk (order 0)
  const trunkSteps = 11;
  const trunkHeight = formRng.range(3.8, 4.5);
  let curP: Vec3 = [0, baseY + 0.08, 0];
  let curR = formRng.range(0.56, 0.66);
  const trunkSpine: { pos: Vec3; rad: number; t: number; dir: Vec3 }[] = [];

  for (let i = 0; i < trunkSteps; i++) {
    const t1 = (i + 1) / trunkSteps;
    const dy = (trunkHeight / trunkSteps) * (1.08 - 0.16 * t1);
    // Dramatic S-curve Hoa Ha cliff-pine gesture (leans out over abyss, then sweeps back up!)
    const swayWind = Math.sin(t1 * Math.PI * 1.15) * 0.34 + t1 * 0.24;
    const swayPerp = Math.sin(t1 * Math.PI * 2.0 + formRng.range(-0.15, 0.15)) * 0.18;

    const nextP: Vec3 = [
      curP[0] + windDir[0] * swayWind * 0.45 + perpDir[0] * swayPerp * 0.42,
      curP[1] + dy,
      curP[2] + windDir[2] * swayWind * 0.45 + perpDir[2] * swayPerp * 0.42,
    ];
    // Flare wider near base, then taper smoothly
    const nextR = curR * (i < 2 ? 0.88 : 0.91);
    const dir = v3Norm(v3Sub(nextP, curP));

    segments.push({
      a: curP,
      b: nextP,
      ra: curR,
      rb: nextR,
      order: 0,
      growthParam: 0.18 + t1 * 0.45,
    });
    trunkSpine.push({ pos: nextP, rad: nextR, t: t1, dir });
    curP = nextP;
    curR = nextR;
  }

  // 3. Grow Multi-Tier Primary Boughs (order 1) -> Secondary Branches (order 2) -> Terminal Twigs (order 3)
  // Carefully spaced tiers create dramatic Hoa Ha cloud-pine layering & airy negative space!
  const boughIndices = [4, 6, 7, 8, 9, 10];
  let azimuthCursor = windAz + formRng.range(-0.4, 0.4);

  for (let bIdx = 0; bIdx < boughIndices.length; bIdx++) {
    const spine = trunkSpine[Math.min(trunkSpine.length - 1, boughIndices[bIdx])];
    const isCrown = bIdx >= boughIndices.length - 2;
    const branchesAtNode = isCrown ? 2 : 1;

    for (let k = 0; k < branchesAtNode; k++) {
      // Golden-angle-like azimuth spiral biased slightly toward prevailing wind
      azimuthCursor += 2.25 + formRng.range(-0.35, 0.35);
      const bDirX = Math.cos(azimuthCursor) * 0.76 + windDir[0] * 0.35;
      const bDirZ = Math.sin(azimuthCursor) * 0.76 + windDir[2] * 0.35;
      const horiz = v3Norm([bDirX, 0, bDirZ]);

      const boughLen = isCrown ? formRng.range(1.45, 2.05) : formRng.range(1.9, 2.75);
      const bSteps = 5;
      let bp: Vec3 = [...spine.pos];
      let br = spine.rad * formRng.range(0.58, 0.72);
      const liftStart = isCrown ? 0.48 : bIdx === 0 ? 0.08 : 0.24;

      for (let s = 0; s < bSteps; s++) {
        const tf = (s + 1) / bSteps;
        const segLen = boughLen / bSteps;
        // Characteristic mountain-pine bough dip then upward sweep toward sunlight!
        const verticalSlope = liftStart - 0.26 * Math.sin(tf * Math.PI) + 0.38 * tf * tf;
        const lateralTwist = Math.sin(tf * 3.8 + bIdx) * 0.16;
        const move = v3Norm([
          horiz[0] - horiz[2] * lateralTwist,
          verticalSlope,
          horiz[2] + horiz[0] * lateralTwist,
        ]);
        const nextBp = v3Add(bp, v3Scale(move, segLen));
        const nextBr = br * 0.76;

        segments.push({
          a: bp,
          b: nextBp,
          ra: br,
          rb: nextBr,
          order: 1,
          growthParam: 0.55 + tf * 0.28,
        });

        // Secondary branch forks (order 2) radiating out to build layered canopy shelves
        if (s >= 1 && s <= 3) {
          const forkSide = (s + bIdx + k) % 2 === 0 ? 1 : -1;
          const forkDir = v3Norm([
            horiz[0] * 0.65 - horiz[2] * 0.75 * forkSide,
            0.34 + formRng.range(0.0, 0.22),
            horiz[2] * 0.65 + horiz[0] * 0.75 * forkSide,
          ]);
          const midSub = v3Add(nextBp, v3Scale(forkDir, formRng.range(0.42, 0.68)));
          const endSub = v3Add(
            midSub,
            v3Scale(v3Norm([forkDir[0], forkDir[1] + 0.28, forkDir[2]]), formRng.range(0.32, 0.55)),
          );
          const subR0 = nextBr * 0.78;
          const subR1 = subR0 * 0.64;
          const subR2 = subR1 * 0.58;

          segments.push({
            a: nextBp,
            b: midSub,
            ra: subR0,
            rb: subR1,
            order: 2,
            growthParam: 0.76,
          });
          segments.push({
            a: midSub,
            b: endSub,
            ra: subR1,
            rb: subR2,
            order: 3,
            growthParam: 0.94,
          });

          canopyPads.push({
            pos: [endSub[0], endSub[1] + 0.08, endSub[2]],
            normal: v3Norm([forkDir[0] * 0.22, 1.0, forkDir[2] * 0.22]),
            radius: formRng.range(0.68, 1.02),
            tier: bIdx,
          });
        }

        bp = nextBp;
        br = nextBr;
      }

      // Terminal bough canopy cloud pad
      canopyPads.push({
        pos: [bp[0], bp[1] + 0.1, bp[2]],
        normal: v3Norm([horiz[0] * 0.18, 1.0, horiz[2] * 0.18]),
        radius: isCrown ? formRng.range(0.95, 1.32) : formRng.range(0.82, 1.18),
        tier: bIdx,
      });
    }
  }

  // Crown apex pad crowning the top gesture
  const apex = trunkSpine[trunkSpine.length - 1];
  const crownTop = v3Add(apex.pos, [windDir[0] * 0.35, 0.62, windDir[2] * 0.35]);
  segments.push({
    a: apex.pos,
    b: crownTop,
    ra: apex.rad,
    rb: apex.rad * 0.42,
    order: 1,
    growthParam: 0.96,
  });
  canopyPads.push({
    pos: [crownTop[0], crownTop[1] + 0.14, crownTop[2]],
    normal: [0, 1, 0],
    radius: formRng.range(1.08, 1.38),
    tier: boughIndices.length,
  });

  // Compute tight bounding box
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const seg of segments) {
    const pad = Math.max(seg.ra, seg.rb) + 0.35;
    for (const p of [seg.a, seg.b]) {
      if (p[0] - pad < minX) minX = p[0] - pad;
      if (p[1] - pad < minY) minY = p[1] - pad;
      if (p[2] - pad < minZ) minZ = p[2] - pad;
      if (p[0] + pad > maxX) maxX = p[0] + pad;
      if (p[1] + pad > maxY) maxY = p[1] + pad;
      if (p[2] + pad > maxZ) maxZ = p[2] + pad;
    }
  }

  return {
    segments,
    canopyPads,
    trunkBase,
    boundsMin: [minX, minY, minZ],
    boundsMax: [maxX, maxY, maxZ],
  };
}

/**
 * Evaluates the entire Vascular Tree Graph into a continuous 3D DensityField using
 * smooth-min (`smin`) implicit convolution, gnarled twisted bark furrowing, hollow crevices,
 * and moss colonization on upward-facing root/bough shoulders!
 */
export function rasterizeVascularTreeField(
  graph: VascularTreeGraph,
  formSeed: number,
  nx = 64,
  ny = 72,
  nz = 64,
): DensityField3D {
  const field = new DensityField3D(nx, ny, nz, graph.boundsMin, graph.boundsMax);

  // Precompute segment bounding boxes & directions with guaranteed minimum Nyquist radius (>= 1.25x cell size)
  const minVolRadius = Math.max(field.cellSize[0], field.cellSize[1], field.cellSize[2]) * 1.26;
  const segBoxes = graph.segments.map((s) => {
    const dir = v3Norm(v3Sub(s.b, s.a));
    const len = Math.max(0.01, v3Dist(s.a, s.b));
    const ra = Math.max(s.ra, minVolRadius);
    const rb = Math.max(s.rb, minVolRadius);
    const pad = Math.max(ra, rb) + 0.48;
    return {
      s,
      ra,
      rb,
      dir,
      len,
      minX: Math.min(s.a[0], s.b[0]) - pad,
      maxX: Math.max(s.a[0], s.b[0]) + pad,
      minY: Math.min(s.a[1], s.b[1]) - pad,
      maxY: Math.max(s.a[1], s.b[1]) + pad,
      minZ: Math.min(s.a[2], s.b[2]) - pad,
      maxZ: Math.max(s.a[2], s.b[2]) + pad,
    };
  });

  // Optional ancient trunk hollow crevice carved cleanly into lower trunk
  const hollowCenter: Vec3 = [
    graph.trunkBase[0] + 0.28,
    graph.trunkBase[1] + 1.05,
    graph.trunkBase[2] + 0.22,
  ];

  for (let iz = 0; iz < nz; iz++) {
    const wz = field.boundsMin[2] + iz * field.cellSize[2];
    for (let iy = 0; iy < ny; iy++) {
      const wy = field.boundsMin[1] + iy * field.cellSize[1];
      for (let ix = 0; ix < nx; ix++) {
        const wx = field.boundsMin[0] + ix * field.cellSize[0];

        let d = 10.0;
        let closestDist = 10.0;
        let domOrder = 0;
        let domGrowth = 0;
        let fx = 0, fy = 1, fz = 0;

        for (let k = 0; k < segBoxes.length; k++) {
          const sb = segBoxes[k];
          if (wx < sb.minX || wx > sb.maxX || wy < sb.minY || wy > sb.maxY || wz < sb.minZ || wz > sb.maxZ) {
            continue;
          }
          const seg = sb.s;
          const res = sdTaperedCapsule(
            wx, wy, wz,
            seg.a[0], seg.a[1], seg.a[2],
            seg.b[0], seg.b[1], seg.b[2],
            sb.ra, sb.rb,
          );
          const kBlend = clamp(Math.max(sb.ra, sb.rb) * 0.58, 0.12, 0.36);
          d = smin(d, res.dist, kBlend);
          if (res.dist < closestDist) {
            closestDist = res.dist;
            domOrder = seg.order;
            domGrowth = seg.growthParam;
            fx = sb.dir[0];
            fy = sb.dir[1];
            fz = sb.dir[2];
          }
        }

        if (d < 0.38) {
          // Sculpt twisted longitudinal ancient bark ridges directly into the 3D volume!
          const angle = Math.atan2(wz - graph.trunkBase[2], wx - graph.trunkBase[0]);
          const twist = angle * 6.0 + wy * 2.2;
          const barkFurrow = Math.sin(twist + fbm3D(wx * 2.2, wy * 1.1, wz * 2.2, formSeed + 41, 2) * 2.2) * 0.032;
          const gnarl = fbm3D(wx * 3.1, wy * 2.4, wz * 3.1, formSeed + 97, 2) * 0.038;
          const scaleFactor = domOrder >= 2 ? 0.35 : 1.0;
          d += (barkFurrow + gnarl) * scaleFactor;

          // Subtle ancient weathered crevice on trunk side
          const dHollow = Math.hypot((wx - hollowCenter[0]) * 1.2, (wy - hollowCenter[1]) * 0.65, (wz - hollowCenter[2]) * 1.2) - 0.24;
          if (dHollow < 0.08) {
            d = Math.max(d, -dHollow * 0.55);
          }
        }

        // Assign physically grounded materials: Heartwood deep inside (visible in Cross-Section!),
        // RootWood on roots, Moss on damp upper crevices, AncientBark on trunk/boughs
        let mat: MaterialId = MaterialId.AncientBark;
        let stratum = domGrowth;
        let aux = 0.25;

        if (d < -0.14) {
          mat = MaterialId.Heartwood;
          // Concentric annual growth rings inside heartwood!
          stratum = clamp(Math.abs(d) * 3.2, 0, 1);
        } else if (domOrder === -1) {
          mat = MaterialId.RootWood;
          aux = 0.55;
        } else {
          // Damp mountain moss colonizing sheltered lower/upward bark faces
          const mossNoise = fbm3D(wx * 2.6, wy * 2.6, wz * 2.6, formSeed + 313, 2);
          if (wy < graph.trunkBase[1] + 2.3 && mossNoise > 0.26) {
            mat = MaterialId.MountainMoss;
            aux = 0.8;
          } else if (mossNoise < -0.34 && domOrder <= 1) {
            mat = MaterialId.AlpineLichen;
            aux = 0.4;
          }
        }

        field.setCell(ix, iy, iz, d, mat, stratum, aux, fx, fy, fz);
      }
    }
  }

  return field;
}
