import {ColonyName} from '../colonies/ColonyName';
import {Color} from '../Color';

export type ColonyModel = {
  colonies: Array<Color>;
  isActive: boolean;
  name: ColonyName;
  trackPosition: number;
  /** Colors of the trade fleets on this tile, one entry per fleet. */
  visitors: Array<Color>;
  /** Colors of the players blockading this tile and of their targets. Each blockade ends with `lastGeneration`. */
  blockades: Array<{attacker: Color, target: Color, lastGeneration: number}>;
}

export function simpleColonyModel(name: ColonyName): ColonyModel {
  return {
    colonies: [],
    isActive: false,
    name: name,
    trackPosition: 0,
    visitors: [],
    blockades: [],
  };
}
