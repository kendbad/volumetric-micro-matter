/**
 * Independent Deterministic PRNG Streams
 *
 * Strictly separates randomness by domain (formSeed, substrateSeed, detailSeed, sceneSeed)
 * so modifying one seed stream never perturbs unrelated streams.
 */

export interface SeedBundle {
  sceneSeed: number;
  formSeed: number;
  substrateSeed: number;
  detailSeed: number;
}

export const MAX_SEED = 999_999_999;

export function sanitizeSeed(value: number | string): number {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^-?\d+$/.test(trimmed)) {
      return sanitizeSeed(Number.parseInt(trimmed, 10));
    }
    // FNV-1a hash for arbitrary text seeds
    let h = 2166136261 >>> 0;
    for (let i = 0; i < trimmed.length; i++) {
      h ^= trimmed.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h % (MAX_SEED + 1);
  }
  if (!Number.isFinite(value)) return 1024;
  const n = Math.abs(Math.floor(value));
  return n % (MAX_SEED + 1);
}

/** SplitMix32 mixer for high-entropy seed derivation without cross-stream correlation. */
export function mixSeed(seed: number, salt: number): number {
  let x = ((seed >>> 0) + Math.imul(salt >>> 0, 0x9e3779b9)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function deriveSceneSeeds(sceneSeed: number): SeedBundle {
  const s = sanitizeSeed(sceneSeed);
  return {
    sceneSeed: s,
    formSeed: mixSeed(s, 101) % (MAX_SEED + 1),
    substrateSeed: mixSeed(s, 211) % (MAX_SEED + 1),
    detailSeed: mixSeed(s, 307) % (MAX_SEED + 1),
  };
}

/** Mulberry32 deterministic PRNG stream with ergonomic range helpers. */
export class SeededRng {
  private state: number;

  constructor(seed: number, salt = 0) {
    this.state = mixSeed(sanitizeSeed(seed), salt ^ 0x517cc1b7) || 0x1a2b3c4d;
  }

  /** Uniform float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Uniform float in [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** Signed float in [-1, 1). */
  signed(): number {
    return this.next() * 2 - 1;
  }

  /** Inclusive integer in [min, max]. */
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /** Approximate standard normal (Box-Muller clamped to [-3, 3]). */
  gaussian(): number {
    const u1 = Math.max(1e-7, this.next());
    const u2 = this.next();
    const g = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.max(-3, Math.min(3, g));
  }

  /** Fork an independent child stream without altering sequence invariants carelessly. */
  fork(salt: number): SeededRng {
    return new SeededRng(mixSeed(this.state, salt), salt);
  }
}

/** Fast deterministic 3D integer lattice hash in [0, 1). */
export function hash3i(x: number, y: number, z: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
