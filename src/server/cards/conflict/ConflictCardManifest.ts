import {CardName} from '@/common/cards/CardName';
import {ModuleManifest} from '@/server/cards/ModuleManifest';
import {FortifyStandardProject} from '@/server/cards/conflict/FortifyStandardProject';
import {LiberateStandardProject} from '@/server/cards/conflict/LiberateStandardProject';
import {RecruitStandardProject} from '@/server/cards/conflict/RecruitStandardProject';
import {MilitiaRecruitment} from '@/server/cards/conflict/MilitiaRecruitment';
import {MercenaryContract} from '@/server/cards/conflict/MercenaryContract';
import {Armory} from '@/server/cards/conflict/Armory';
import {BunkerNetwork} from '@/server/cards/conflict/BunkerNetwork';
import {OrbitalDefenseGrid} from '@/server/cards/conflict/OrbitalDefenseGrid';
import {PlanetaryShieldGenerator} from '@/server/cards/conflict/PlanetaryShieldGenerator';

export const CONFLICT_CARD_MANIFEST = new ModuleManifest({
  module: 'conflict',
  standardProjects: {
    [CardName.RECRUIT_STANDARD_PROJECT]: {Factory: RecruitStandardProject},
    [CardName.FORTIFY_STANDARD_PROJECT]: {Factory: FortifyStandardProject},
    [CardName.LIBERATE_STANDARD_PROJECT]: {Factory: LiberateStandardProject},
  },
  projectCards: {
    [CardName.MILITIA_RECRUITMENT]: {Factory: MilitiaRecruitment},
    [CardName.MERCENARY_CONTRACT]: {Factory: MercenaryContract},
    [CardName.ARMORY]: {Factory: Armory},
    [CardName.BUNKER_NETWORK]: {Factory: BunkerNetwork},
    [CardName.ORBITAL_DEFENSE_GRID]: {Factory: OrbitalDefenseGrid},
    [CardName.PLANETARY_SHIELD_GENERATOR]: {Factory: PlanetaryShieldGenerator},
  },
});
