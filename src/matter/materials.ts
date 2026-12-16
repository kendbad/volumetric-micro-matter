import type { Vec3 } from '../core/math';

export const MATERIAL_COUNT = 20;

export const enum MaterialId {
  InkSlateRock = 0,
  OchreLimestone = 1,
  VolcanicBasalt = 2,
  WetGorgeStone = 3,
  JadeCrystal = 4,
  AmethystCrystal = 5,
  MineralVein = 6,
  AncientBark = 7,
  Heartwood = 8,
  RootWood = 9,
  PineFoliage = 10,
  MountainMoss = 11,
  AlpineLichen = 12,
  MythicLotus = 13,
  CeladonCoral = 14,
  SporeBud = 15,
  SpringWater = 16,
  WaterfallFoam = 17,
  SpiritQiRime = 18,
  HumusSoil = 19,
}

export type ClusterPatternKind =
  | 'strata'     // 0: Elongated horizontal sedimentary rock bands
  | 'crystalline'// 1: Sharp faceted cleavage lamellae
  | 'fibrous'    // 2: Elongated twisted wood/tendril fibers aligned to flow tangent
  | 'foliage'    // 3: Clustered botanical cellular stipple
  | 'organic'    // 4: Soft concentric biological lamellae
  | 'fluid';     // 5: Streamlined caustic/foam ripples

export interface MaterialSpec {
  id: MaterialId;
  nameVi: string;
  family: string;
  densityKgM3: number;
  hardness: number; // 0..1
  /** 5-stop hue-shifted Hoa Ha color ramp [shadowDeep, shadow, mid, light, highlight] in 0..1 sRGB */
  ramp: [Vec3, Vec3, Vec3, Vec3, Vec3];
  /** Anisotropic 3D micro-cluster scale in local material space (along tangent, bitangent, normal) */
  clusterScale: Vec3;
  pattern: ClusterPatternKind;
  stepSharpness: number; // 0..1 (higher = crisper organic pixel step)
  specular: number;      // 0..1
  subsurface: number;    // 0..1
  emissive: number;      // 0..1 (restrained artistic accents only)
  clusterContrast: number; // 0..1
  debugColor: Vec3;
}

function hex(h: string): Vec3 {
  const n = Number.parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const MATERIALS: readonly MaterialSpec[] = [
  {
    id: MaterialId.InkSlateRock,
    nameVi: 'Thạch Mặc Trầm Tích',
    family: 'Địa chất',
    densityKgM3: 2680,
    hardness: 0.82,
    ramp: [hex('#121c29'), hex('#233548'), hex('#455b6e'), hex('#7b919d'), hex('#cad4cb')],
    clusterScale: [7.5, 22.0, 7.5],
    pattern: 'strata',
    stepSharpness: 0.72,
    specular: 0.16,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.22,
    debugColor: hex('#4f7cac'),
  },
  {
    id: MaterialId.OchreLimestone,
    nameVi: 'Hoàng Nhai Đá Vôi',
    family: 'Địa chất',
    densityKgM3: 2520,
    hardness: 0.72,
    ramp: [hex('#25201e'), hex('#51443a'), hex('#87745e'), hex('#bda484'), hex('#e8d8bc')],
    clusterScale: [6.5, 19.0, 6.5],
    pattern: 'strata',
    stepSharpness: 0.68,
    specular: 0.12,
    subsurface: 0.02,
    emissive: 0.0,
    clusterContrast: 0.24,
    debugColor: hex('#d4a373'),
  },
  {
    id: MaterialId.VolcanicBasalt,
    nameVi: 'Huyền Nham Núi Lửa',
    family: 'Địa chất',
    densityKgM3: 2950,
    hardness: 0.92,
    ramp: [hex('#0a0d13'), hex('#141b25'), hex('#242d3a'), hex('#3d4a5a'), hex('#687785')],
    clusterScale: [9.0, 14.0, 9.0],
    pattern: 'strata',
    stepSharpness: 0.78,
    specular: 0.24,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.2,
    debugColor: hex('#3d405b'),
  },
  {
    id: MaterialId.WetGorgeStone,
    nameVi: 'Thạch Thấp Khê',
    family: 'Địa chất',
    densityKgM3: 2740,
    hardness: 0.85,
    ramp: [hex('#09131a'), hex('#152832'), hex('#284552'), hex('#4b7380'), hex('#a8d0d6')],
    clusterScale: [8.0, 18.0, 8.0],
    pattern: 'strata',
    stepSharpness: 0.74,
    specular: 0.62,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.18,
    debugColor: hex('#2a6f97'),
  },
  {
    id: MaterialId.JadeCrystal,
    nameVi: 'Bích Ngọc Tinh Thể',
    family: 'Khoáng vật',
    densityKgM3: 3320,
    hardness: 0.95,
    ramp: [hex('#072b2a'), hex('#10615a'), hex('#27a38d'), hex('#6ed9b9'), hex('#defff2')],
    clusterScale: [12.0, 26.0, 12.0],
    pattern: 'crystalline',
    stepSharpness: 0.86,
    specular: 0.88,
    subsurface: 0.65,
    emissive: 0.08,
    clusterContrast: 0.16,
    debugColor: hex('#2ec4b6'),
  },
  {
    id: MaterialId.AmethystCrystal,
    nameVi: 'Tử Tinh Huyền Khoáng',
    family: 'Khoáng vật',
    densityKgM3: 2650,
    hardness: 0.9,
    ramp: [hex('#191030'), hex('#3d2569'), hex('#754aab'), hex('#b685e3'), hex('#f2deff')],
    clusterScale: [11.0, 24.0, 11.0],
    pattern: 'crystalline',
    stepSharpness: 0.86,
    specular: 0.85,
    subsurface: 0.58,
    emissive: 0.07,
    clusterContrast: 0.16,
    debugColor: hex('#9d4edd'),
  },
  {
    id: MaterialId.MineralVein,
    nameVi: 'Kim Mạch Khoáng Thạch',
    family: 'Khoáng vật',
    densityKgM3: 4100,
    hardness: 0.88,
    ramp: [hex('#2b1d0c'), hex('#5e3f17'), hex('#a3742b'), hex('#dbb050'), hex('#fcf0b8')],
    clusterScale: [14.0, 14.0, 14.0],
    pattern: 'crystalline',
    stepSharpness: 0.82,
    specular: 0.78,
    subsurface: 0.1,
    emissive: 0.06,
    clusterContrast: 0.22,
    debugColor: hex('#e9c46a'),
  },
  {
    id: MaterialId.AncientBark,
    nameVi: 'Cổ Tùng Bì Mộc',
    family: 'Thực vật',
    densityKgM3: 740,
    hardness: 0.58,
    ramp: [hex('#191210'), hex('#36241d'), hex('#5b3e30'), hex('#85604a'), hex('#b89477')],
    clusterScale: [24.0, 6.0, 24.0],
    pattern: 'fibrous',
    stepSharpness: 0.62,
    specular: 0.08,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.28,
    debugColor: hex('#8d5b4c'),
  },
  {
    id: MaterialId.Heartwood,
    nameVi: 'Tâm Mộc Cổ Thụ',
    family: 'Thực vật',
    densityKgM3: 820,
    hardness: 0.64,
    ramp: [hex('#2d1810'), hex('#5c3422'), hex('#91593a'), hex('#c2855c'), hex('#e6c298')],
    clusterScale: [18.0, 18.0, 18.0],
    pattern: 'organic',
    stepSharpness: 0.66,
    specular: 0.12,
    subsurface: 0.05,
    emissive: 0.0,
    clusterContrast: 0.24,
    debugColor: hex('#c97d60'),
  },
  {
    id: MaterialId.RootWood,
    nameVi: 'Bàn Căn Thổ Mộc',
    family: 'Thực vật',
    densityKgM3: 790,
    hardness: 0.62,
    ramp: [hex('#161411'), hex('#302922'), hex('#524638'), hex('#7a6953'), hex('#a8967d')],
    clusterScale: [20.0, 7.0, 20.0],
    pattern: 'fibrous',
    stepSharpness: 0.62,
    specular: 0.09,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.26,
    debugColor: hex('#7f6a52'),
  },
  {
    id: MaterialId.PineFoliage,
    nameVi: 'Tùng Châm Bích Tán',
    family: 'Thực vật',
    densityKgM3: 320,
    hardness: 0.22,
    ramp: [hex('#0a2422'), hex('#14453d'), hex('#26735b'), hex('#50a173'), hex('#a8d993')],
    clusterScale: [16.0, 16.0, 16.0],
    pattern: 'foliage',
    stepSharpness: 0.56,
    specular: 0.1,
    subsurface: 0.52,
    emissive: 0.0,
    clusterContrast: 0.25,
    debugColor: hex('#2d936c'),
  },
  {
    id: MaterialId.MountainMoss,
    nameVi: 'Sơn Đài Rêu Mềm',
    family: 'Sinh thái phủ',
    densityKgM3: 240,
    hardness: 0.15,
    ramp: [hex('#0e2418'), hex('#1f4d2b'), hex('#3e7d3c'), hex('#71ab50'), hex('#bddc7e')],
    clusterScale: [20.0, 20.0, 20.0],
    pattern: 'foliage',
    stepSharpness: 0.52,
    specular: 0.06,
    subsurface: 0.25,
    emissive: 0.0,
    clusterContrast: 0.26,
    debugColor: hex('#70e000'),
  },
  {
    id: MaterialId.AlpineLichen,
    nameVi: 'Thạch Y Địa Y',
    family: 'Sinh thái phủ',
    densityKgM3: 260,
    hardness: 0.2,
    ramp: [hex('#222e28'), hex('#425c50'), hex('#6e8f7a'), hex('#a2ba9c'), hex('#d8e3c8')],
    clusterScale: [18.0, 18.0, 18.0],
    pattern: 'foliage',
    stepSharpness: 0.58,
    specular: 0.08,
    subsurface: 0.15,
    emissive: 0.0,
    clusterContrast: 0.22,
    debugColor: hex('#b5e48c'),
  },
  {
    id: MaterialId.MythicLotus,
    nameVi: 'Quỳnh Liên Linh Phiến',
    family: 'Sinh cơ huyền ảo',
    densityKgM3: 480,
    hardness: 0.36,
    ramp: [hex('#291229'), hex('#63274a'), hex('#b04d6c'), hex('#e69194'), hex('#ffe7d1')],
    clusterScale: [14.0, 10.0, 14.0],
    pattern: 'organic',
    stepSharpness: 0.56,
    specular: 0.26,
    subsurface: 0.72,
    emissive: 0.09,
    clusterContrast: 0.18,
    debugColor: hex('#f28482'),
  },
  {
    id: MaterialId.CeladonCoral,
    nameVi: 'San Hô Bích Cốt',
    family: 'Sinh cơ huyền ảo',
    densityKgM3: 1180,
    hardness: 0.68,
    ramp: [hex('#0b242c'), hex('#1a4f5a'), hex('#368a91'), hex('#77c4c4'), hex('#d1f5ee')],
    clusterScale: [18.0, 9.0, 18.0],
    pattern: 'fibrous',
    stepSharpness: 0.64,
    specular: 0.34,
    subsurface: 0.42,
    emissive: 0.06,
    clusterContrast: 0.2,
    debugColor: hex('#48cae4'),
  },
  {
    id: MaterialId.SporeBud,
    nameVi: 'Linh Bào Huỳnh Quang',
    family: 'Sinh cơ huyền ảo',
    densityKgM3: 290,
    hardness: 0.25,
    ramp: [hex('#283818'), hex('#5f8c2a'), hex('#aad448'), hex('#e4f781'), hex('#ffffd1')],
    clusterScale: [16.0, 16.0, 16.0],
    pattern: 'organic',
    stepSharpness: 0.5,
    specular: 0.25,
    subsurface: 0.85,
    emissive: 0.34,
    clusterContrast: 0.14,
    debugColor: hex('#e9ff70'),
  },
  {
    id: MaterialId.SpringWater,
    nameVi: 'Thanh Tuyền Lưu Thủy',
    family: 'Chất lỏng',
    densityKgM3: 1000,
    hardness: 0.02,
    ramp: [hex('#07222c'), hex('#0e4959'), hex('#1d7d8a'), hex('#58bac0'), hex('#d1f2f4')],
    clusterScale: [10.0, 10.0, 10.0],
    pattern: 'fluid',
    stepSharpness: 0.42,
    specular: 0.92,
    subsurface: 0.6,
    emissive: 0.0,
    clusterContrast: 0.14,
    debugColor: hex('#00b4d8'),
  },
  {
    id: MaterialId.WaterfallFoam,
    nameVi: 'Bộc Bố Bạch Ba',
    family: 'Chất lỏng',
    densityKgM3: 420,
    hardness: 0.01,
    ramp: [hex('#496c7a'), hex('#7fa5b0'), hex('#b7d4db'), hex('#e3f3f5'), hex('#ffffff')],
    clusterScale: [14.0, 14.0, 14.0],
    pattern: 'fluid',
    stepSharpness: 0.58,
    specular: 0.35,
    subsurface: 0.75,
    emissive: 0.04,
    clusterContrast: 0.18,
    debugColor: hex('#caf0f8'),
  },
  {
    id: MaterialId.SpiritQiRime,
    nameVi: 'Ngưng Linh Huyền Băng',
    family: 'Linh khí & Nguyên tố',
    densityKgM3: 1850,
    hardness: 0.76,
    ramp: [hex('#0d2638'), hex('#1c5678'), hex('#4297ba'), hex('#8fdbf0'), hex('#edfcff')],
    clusterScale: [14.0, 22.0, 14.0],
    pattern: 'crystalline',
    stepSharpness: 0.76,
    specular: 0.82,
    subsurface: 0.72,
    emissive: 0.24,
    clusterContrast: 0.18,
    debugColor: hex('#90e0ef'),
  },
  {
    id: MaterialId.HumusSoil,
    nameVi: 'Thổ Nhưỡng Tầng Phủ',
    family: 'Địa chất',
    densityKgM3: 1450,
    hardness: 0.3,
    ramp: [hex('#1a1511'), hex('#362920'), hex('#594536'), hex('#7e654f'), hex('#ab9175')],
    clusterScale: [15.0, 15.0, 15.0],
    pattern: 'foliage',
    stepSharpness: 0.56,
    specular: 0.05,
    subsurface: 0.0,
    emissive: 0.0,
    clusterContrast: 0.24,
    debugColor: hex('#6f4e37'),
  },
];

function patternCode(kind: ClusterPatternKind): number {
  switch (kind) {
    case 'strata': return 0;
    case 'crystalline': return 1;
    case 'fibrous': return 2;
    case 'foliage': return 3;
    case 'organic': return 4;
    case 'fluid': return 5;
  }
}

/**
 * Packs all 20 materials into a 20x8 RGBA8 lookup texture for single-fetch mobile GPU shading.
 * Rows 0..4: 5 hue-shifted RGB ramp stops (A = aux)
 * Row 5: (stepSharpness, specular, subsurface, emissive)
 * Row 6: (clusterScale.x/32, clusterScale.y/32, clusterScale.z/32, patternCode/7)
 * Row 7: (debugColor.r, debugColor.g, debugColor.b, clusterContrast)
 */
export function buildMaterialLutTextureData(): { width: number; height: number; data: Uint8Array } {
  const width = MATERIAL_COUNT;
  const height = 8;
  const data = new Uint8Array(width * height * 4);
  const put = (col: number, row: number, r: number, g: number, b: number, a: number) => {
    const idx = (row * width + col) * 4;
    data[idx] = Math.max(0, Math.min(255, Math.round(r * 255)));
    data[idx + 1] = Math.max(0, Math.min(255, Math.round(g * 255)));
    data[idx + 2] = Math.max(0, Math.min(255, Math.round(b * 255)));
    data[idx + 3] = Math.max(0, Math.min(255, Math.round(a * 255)));
  };

  for (let i = 0; i < MATERIAL_COUNT; i++) {
    const m = MATERIALS[i];
    for (let s = 0; s < 5; s++) {
      const c = m.ramp[s];
      put(i, s, c[0], c[1], c[2], 1.0);
    }
    put(i, 5, m.stepSharpness, m.specular, m.subsurface, m.emissive);
    put(i, 6, m.clusterScale[0] / 32, m.clusterScale[1] / 32, m.clusterScale[2] / 32, patternCode(m.pattern) / 7);
    put(i, 7, m.debugColor[0], m.debugColor[1], m.debugColor[2], m.clusterContrast);
  }
  return { width, height, data };
}
