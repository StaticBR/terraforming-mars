import {ColonyName} from '../colonies/ColonyName';
import {Color} from '../Color';

export type ColonyModel = {
  colonies: Array<Color>;
  isActive: boolean;
  name: ColonyName;
  trackPosition: number;
  /** Colors of the trade fleets on this tile, one entry per fleet. */
  visitors: Array<Color>;
  /** Colors of the players blockading this tile, each against the colors of its target. */
  blockades: Array<{attacker: Color, target: Color}>;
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
