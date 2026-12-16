import type { SeedBundle } from './rng';
import type { Vec3 } from './math';

export type SpecimenId =
  | 'geology'
  | 'mineral'
  | 'flora'
  | 'mythic_bio'
  | 'fluid'
  | 'atmosphere'
  | 'qi_element';

export type LabViewMode = 'habitat' | 'isolated' | 'research';

export type ResearchOverlayMode =
  | 'raw_form'
  | 'scale_zones'
  | 'cross_section'
  | 'material_map'
  | 'skeleton_field';

export type PixelScalePreset = 'native' | 'fine_1_5' | 'classic_2';

export interface CameraPreset {
  id: string;
  label: string;
  target: Vec3;
  yaw: number;
  pitch: number;
  distance: number;
}

export interface LightingConfig {
  sunDir: Vec3;
  sunColor: Vec3;
  skyTop: Vec3;
  skyHorizon: Vec3;
  fogColor: Vec3;
  fogDensity: number;
  ambientStrength: number;
}

/**
 * Interleaved solid vertex layout (14 floats / 56 bytes per vertex):
 *  [0..2]  position (xyz)
 *  [3..5]  normal (xyz)
 *  [6..9]  matData: (materialId, stratum/growthCoord, moisture/aux, volumetricAO)
 *  [10..12] flowDir: (tx, ty, tz) anisotropic micro-cluster orientation vector
 *  [13]    scaleZone: 0.0 = Macro, 0.5 = Meso, 1.0 = Micro
 */
export const SOLID_VERTEX_FLOATS = 14;

export interface SolidMeshData {
  name: string;
  layer: 'primary' | 'substrate' | 'companion';
  vertices: Float32Array;
  indices: Uint32Array;
  boundsMin: Vec3;
  boundsMax: Vec3;
  doubleSided?: boolean;
  translucent?: boolean;
}

/**
 * Instanced 3D micro-matter cluster layout (12 floats per instance):
 *  [0..2]  world position
 *  [3]     scale
 *  [4..6]  up/primary orientation axis (normalized)
 *  [7]     roll angle (radians)
 *  [8]     materialId
 *  [9]     shadeVariation / AO
 *  [10]    subsurface / aux param
 *  [11]    phase / animation seed
 */
export const INSTANCE_FLOATS = 12;

export type ClusterShapeKind =
  | 'rock_chip'
  | 'moss_tuft'
  | 'pine_frond_cluster'
  | 'crystal_needle'
  | 'lotus_spore_bud'
  | 'foam_droplet'
  | 'qi_shard';

export interface InstancedClusterLayer {
  name: string;
  layer: 'primary' | 'substrate' | 'companion';
  shape: ClusterShapeKind;
  instances: Float32Array;
  count: number;
  swayAmplitude: number;
  swaySpeed: number;
  orbitSpeed?: number;
}

export interface ResearchLineSet {
  name: string;
  /** Interleaved pairs of vertices: [x, y, z, r, g, b, a] per endpoint (7 floats/vertex). */
  vertices: Float32Array;
  vertexCount: number;
}

export interface VolumeTexture3DData {
  width: number;
  height: number;
  depth: number;
  boundsMin: Vec3;
  boundsMax: Vec3;
  /** RGBA8 packed 3D volume: R=density/sdf, G=materialId/strata, B=detail/curl, A=secondary/qi */
  data: Uint8Array;
  kind: 'solid_slice' | 'cloud_volume' | 'qi_volume';
}

export interface FluidSimulationRuntime {
  gridW: number;
  gridH: number;
  boundsMin: Vec3;
  boundsMax: Vec3;
  update(dt: number, elapsed: number): void;
  getDynamicMesh(): SolidMeshData;
  getDynamicDroplets(): InstancedClusterLayer;
  getVelocityLines(): ResearchLineSet;
  getStats(): { waveEnergy: number; maxVelocity: number; activeCells: number };
}

export interface SpecimenMetadata {
  id: SpecimenId;
  code: string;
  familyVi: string;
  titleVi: string;
  subtitleVi: string;
  methodTitle: string;
  methodSummary: string;
  formSynthesisNote: string;
  visualApproxNote: string;
  verifiedSimNote: string;
  defaultSeeds: SeedBundle;
  cameraPresets: CameraPreset[];
  lighting: LightingConfig;
}

export interface GenerationTimings {
  fieldSynthesisMs: number;
  surfaceExtractionMs: number;
  microClusterMs: number;
  totalMs: number;
}

export interface BuiltSpecimenScene {
  meta: SpecimenMetadata;
  seeds: SeedBundle;
  meshes: SolidMeshData[];
  clusters: InstancedClusterLayer[];
  researchLines: ResearchLineSet[];
  sliceVolume: VolumeTexture3DData | null;
  gasVolume: VolumeTexture3DData | null;
  fluidRuntime: FluidSimulationRuntime | null;
  timings: GenerationTimings;
  /** Matter conservation / quantitative structural stats for Research view & automated tests. */
  matterMetrics: {
    volumeCellCount: number;
    solidVoxelCount: number;
    estimatedVolumeUnits: number;
    primaryTriangles: number;
    substrateTriangles: number;
    companionTriangles: number;
    microClusterCount: number;
    uniqueMaterialIds: number[];
    methodSignature: string;
  };
}
