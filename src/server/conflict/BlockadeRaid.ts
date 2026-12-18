import {SelectColony} from '@/server/inputs/SelectColony';
import {message} from '@/server/logs/MessageBuilder';
import {Priority} from '@/server/deferredActions/Priority';
import {PlayerInput} from '@/server/PlayerInput';
import {IPlayer} from '@/server/IPlayer';
import {IColony} from '@/server/colonies/IColony';
import {ConflictExpansion} from './ConflictExpansion';
import {IRaidHandler, RaidPlaces} from './IRaidHandler';
import {RaidRequest} from './Raid';

/**
 * A raid that gives the attacker the trade income and the target's colony bonuses of one colony tile.
 *
 * It also redirects the target's colony bonuses there to the attacker until the end of the next generation.
 * It isn't a trade, so it neither uses a trade fleet nor triggers effects of trading.
 */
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
      colony.visitors.length === 0 &&
      ConflictExpansion.isBlockadeTarget(target, colony);
  }

  public canAffect(_request: RaidRequest): boolean {
    return true;
  }

  public applyEffect({attacker, target, colony}: RaidRequest): PlayerInput | undefined {
    if (colony === undefined) {
      throw new Error('No colony to blockade');
    }
    ConflictExpansion.blockade(attacker, target, colony);
    colony.giveTradeIncome(attacker);
    for (const owner of colony.colonies) {
      if (owner === target.id) {
        // This priority resolves the bonuses after any choice the income needs.
        attacker.defer(() => colony.giveColonyBonus(attacker), Priority.GAIN_RESOURCE_OR_PRODUCTION);
      }
    }
    colony.resetTrack(attacker);
    return undefined;
  }
}
