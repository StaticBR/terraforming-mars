import {ColonyBenefit} from '../../common/colonies/ColonyBenefit';
import {ColonyName} from '../../common/colonies/ColonyName';
import {Colony} from './Colony';

export class DeimosGarrison extends Colony {
  constructor() {
    super({
      name: ColonyName.DEIMOS_GARRISON,
      build: {
        description: 'Gain 1 troop production',
        type: ColonyBenefit.GAIN_TROOP_PRODUCTION,
      },
      trade: {
        description: 'Gain n troops',
        type: ColonyBenefit.GAIN_TROOPS,
        quantity: [0, 1, 1, 2, 2, 3, 4],
      },
      colony: {
        description: 'Gain 1 troop',
        type: ColonyBenefit.GAIN_TROOPS,
      },
      expansion: 'conflict',
    });
  }
}
