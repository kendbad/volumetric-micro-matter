import type { SeedBundle } from '../core/rng';
import type { BuiltSpecimenScene, SpecimenId, SpecimenMetadata } from '../core/types';
import { buildGeologySpecimen, SPECIMEN_GEOLOGY_META } from './s01_geology';
import { buildMineralSpecimen, SPECIMEN_MINERAL_META } from './s02_mineral';
import { buildFloraSpecimen, SPECIMEN_FLORA_META } from './s03_flora';
import { buildMythicBioSpecimen, SPECIMEN_MYTHIC_BIO_META } from './s04_mythic_bio';
import { buildFluidSpecimen, SPECIMEN_FLUID_META } from './s05_fluid';
import { buildAtmosphereSpecimen, SPECIMEN_ATMOSPHERE_META } from './s06_atmosphere';
import { buildQiSpecimen, SPECIMEN_QI_META } from './s07_qi_element';

export interface SpecimenDefinition {
  meta: SpecimenMetadata;
  build: (seeds: SeedBundle) => BuiltSpecimenScene;
}

export const SPECIMEN_LIST: readonly SpecimenDefinition[] = [
  { meta: SPECIMEN_GEOLOGY_META, build: buildGeologySpecimen },
  { meta: SPECIMEN_MINERAL_META, build: buildMineralSpecimen },
  { meta: SPECIMEN_FLORA_META, build: buildFloraSpecimen },
  { meta: SPECIMEN_MYTHIC_BIO_META, build: buildMythicBioSpecimen },
  { meta: SPECIMEN_FLUID_META, build: buildFluidSpecimen },
  { meta: SPECIMEN_ATMOSPHERE_META, build: buildAtmosphereSpecimen },
  { meta: SPECIMEN_QI_META, build: buildQiSpecimen },
];

export const SPECIMEN_MAP: Record<SpecimenId, SpecimenDefinition> = {
  geology: SPECIMEN_LIST[0],
  mineral: SPECIMEN_LIST[1],
  flora: SPECIMEN_LIST[2],
  mythic_bio: SPECIMEN_LIST[3],
  fluid: SPECIMEN_LIST[4],
  atmosphere: SPECIMEN_LIST[5],
  qi_element: SPECIMEN_LIST[6],
};
