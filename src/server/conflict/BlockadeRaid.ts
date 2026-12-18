import {SelectColony} from '../inputs/SelectColony';
import {message} from '../logs/MessageBuilder';
import {PlayerInput} from '../PlayerInput';
import {IPlayer} from '../IPlayer';
import {IColony} from '../colonies/IColony';
import {ConflictExpansion} from './ConflictExpansion';
import {IRaidHandler, RaidPlaces} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that redirects the colony bonuses of the target on one colony tile to the attacker until the end of the generation. */
export class BlockadeRaid implements IRaidHandler {
  public readonly label = 'Blockade';

  public readonly places: RaidPlaces = {
    getRaids: (request) => {
      const {target} = request;
      return request.attacker.game.colonies
        .filter((colony) => BlockadeRaid.canBlockade(colony, target))
        .map((colony) => ({...request, colony}));
    },
    select: (request, raids, cb) => {
      const colonies = raids.flatMap((raid) => raid.colony ?? []);
      return new SelectColony(message('Select colony of ${0} to blockade', (b) => b.player(request.target)), 'Blockade', colonies)
        .andThen((colony) => cb({...request, colony}));
    },
  };

  /** True if `colony` is active, holds a colony of `target`, has no trade fleet and is not yet blockaded against `target`. */
  public static canBlockade(colony: IColony, target: IPlayer): boolean {
    return colony.isActive &&
      colony.colonies.includes(target.id) &&
      colony.visitors.length === 0 &&
      colony.blockades.every((blockade) => blockade.target !== target.id);
  }

  public canAffect(_request: RaidRequest): boolean {
    return true;
  }

  public applyEffect({attacker, target, colony}: RaidRequest): PlayerInput | undefined {
    if (colony === undefined) {
      throw new Error('No colony to blockade');
    }
    ConflictExpansion.blockade(attacker, target, colony);
    return undefined;
  }
}
