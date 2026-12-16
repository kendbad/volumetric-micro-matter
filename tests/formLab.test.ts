import { describe, expect, it } from 'vitest';
import { deriveSceneSeeds, sanitizeSeed } from '../src/core/rng';
import { SPECIMEN_LIST, SPECIMEN_MAP } from '../src/specimens';
import { MATERIAL_COUNT, MATERIALS, buildMaterialLutTextureData } from '../src/matter/materials';

describe('Stage A — Volumetric Form Lab Foundation', () => {
  it('defines 20 curated Hoa Ha materials and valid GPU LUT texture data', () => {
    expect(MATERIALS.length).toBe(MATERIAL_COUNT);
    const lut = buildMaterialLutTextureData();
    expect(lut.width).toBe(MATERIAL_COUNT);
    expect(lut.height).toBe(8);
    expect(lut.data.length).toBe(MATERIAL_COUNT * 8 * 4);
  });

  it('covers all 7 foundational families using at least 6 genuinely distinct volumetric methods', () => {
    expect(SPECIMEN_LIST.length).toBe(7);
    const signatures = new Set<string>();

    for (const def of SPECIMEN_LIST) {
      const built = def.build({ ...def.meta.defaultSeeds });
      signatures.add(built.matterMetrics.methodSignature);

      // Must contain valid volumetric field data (sliceVolume or gasVolume)
      expect(built.sliceVolume !== null || built.gasVolume !== null).toBe(true);
      expect(built.matterMetrics.volumeCellCount).toBeGreaterThan(10_000);
      expect(built.matterMetrics.solidVoxelCount).toBeGreaterThan(100);
      expect(built.matterMetrics.microClusterCount).toBeGreaterThan(40);

      // Verify zero NaN/Infinity across all emitted solid meshes
      for (const m of built.meshes) {
        expect(m.indices.length).toBeGreaterThan(0);
        for (let i = 0; i < m.vertices.length; i += 13) {
          expect(Number.isFinite(m.vertices[i])).toBe(true);
        }
      }

      // Verify primary vs substrate layer separation for zero-rebuild Isolated mode
      const layers = new Set<string>([
        ...built.meshes.map((m) => m.layer),
        ...built.clusters.map((c) => c.layer),
        ...(built.gasVolume ? ['primary'] : []),
        ...(built.fluidRuntime ? ['primary'] : []),
      ]);
      expect(layers.has('primary')).toBe(true);
      expect(layers.has('substrate')).toBe(true);
    }

    expect(signatures.size).toBeGreaterThanOrEqual(6);
  }, 15_000);

  it('maintains strict seed-stream independence (detailSeed never alters primary volumetric solid mesh)', () => {
    const base = SPECIMEN_MAP.mineral.meta.defaultSeeds;
    const a = SPECIMEN_MAP.mineral.build({ ...base, detailSeed: 1001 });
    const b = SPECIMEN_MAP.mineral.build({ ...base, detailSeed: 999888 });

    const primA = a.meshes.find((m) => m.layer === 'primary')!;
    const primB = b.meshes.find((m) => m.layer === 'primary')!;
    expect(primA.vertices.length).toBe(primB.vertices.length);
    expect(primA.vertices[0]).toBe(primB.vertices[0]);
    expect(primA.vertices[100]).toBe(primB.vertices[100]);

    // Meanwhile detail clusters genuinely changed
    const clA = a.clusters[0];
    const clB = b.clusters[0];
    expect(clA.instances[0]).not.toBe(clB.instances[0]);
  });

  it('produces valid, diverse volumetric forms across arbitrary un-cherry-picked seeds', () => {
    const arbitrarySeeds = [1, 42, 1337, 202612, 987654321];

    for (const def of SPECIMEN_LIST) {
      const seenTriCounts = new Set<number>();
      for (const s of arbitrarySeeds) {
        const bundle = deriveSceneSeeds(sanitizeSeed(s));
        const built = def.build(bundle);
        expect(built.matterMetrics.solidVoxelCount).toBeGreaterThan(80);
        expect(built.matterMetrics.primaryTriangles + built.matterMetrics.substrateTriangles).toBeGreaterThan(500);
        seenTriCounts.add(built.matterMetrics.primaryTriangles + built.matterMetrics.substrateTriangles);
      }
      // Different arbitrary seeds must actually yield varied sculpted forms
      expect(seenTriCounts.size).toBeGreaterThanOrEqual(3);
    }
  }, 30_000);

  it('runs a stable real-time 2D shallow-water simulation with wave propagation for Specimen 05', () => {
    const built = SPECIMEN_MAP.fluid.build({ ...SPECIMEN_MAP.fluid.meta.defaultSeeds });
    expect(built.fluidRuntime).not.toBeNull();
    const rt = built.fluidRuntime!;

    const statsBefore = rt.getStats();
    expect(statsBefore.activeCells).toBeGreaterThan(400);
    expect(statsBefore.waveEnergy).toBeGreaterThan(0);

    for (let i = 0; i < 60; i++) {
      rt.update(1 / 60, i / 60);
    }

    const statsAfter = rt.getStats();
    expect(Number.isFinite(statsAfter.waveEnergy)).toBe(true);
    expect(statsAfter.waveEnergy).toBeGreaterThan(0);
    expect(statsAfter.maxVelocity).toBeGreaterThan(0.2);
    expect(statsAfter.maxVelocity).toBeLessThan(20);

    const mesh = rt.getDynamicMesh();
    expect(mesh.indices.length).toBeGreaterThan(3000);
  });
});
