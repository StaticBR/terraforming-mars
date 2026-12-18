
import {ColonyName} from '../common/colonies/ColonyName';
import {PlayerId} from '../common/Types';
import {Blockade} from './colonies/IColony';

export type SerializedColony = {
    name: ColonyName;
    colonies: Array<PlayerId>;
    isActive: boolean;
    trackPosition: number;
    /** @deprecated superseded by `visitors`; kept to load saves written before `visitors` existed. */
    visitor?: PlayerId;
    // Optional only because older saves lack it.
    visitors?: Array<PlayerId>;
    // Optional only because older saves lack it.
    blockades?: Array<Blockade>;
}

