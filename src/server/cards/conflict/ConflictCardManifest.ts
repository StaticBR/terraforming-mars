import {CardName} from '@/common/cards/CardName';
import {ModuleManifest} from '@/server/cards/ModuleManifest';
import {FortifyStandardProject} from '@/server/cards/conflict/FortifyStandardProject';
import {LiberateStandardProject} from '@/server/cards/conflict/LiberateStandardProject';
import {RecruitStandardProject} from '@/server/cards/conflict/RecruitStandardProject';

export const CONFLICT_CARD_MANIFEST = new ModuleManifest({
  module: 'conflict',
  standardProjects: {
    [CardName.RECRUIT_STANDARD_PROJECT]: {Factory: RecruitStandardProject},
    [CardName.FORTIFY_STANDARD_PROJECT]: {Factory: FortifyStandardProject},
    [CardName.LIBERATE_STANDARD_PROJECT]: {Factory: LiberateStandardProject},
  },
});
