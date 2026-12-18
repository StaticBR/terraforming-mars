import {IColony} from '@/server/colonies/IColony';
import {DeferredAction} from '@/server/deferredActions/DeferredAction';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectOption} from '@/server/inputs/SelectOption';
import {IPlayer} from '@/server/IPlayer';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {ConflictExpansion} from './ConflictExpansion';
import {Raid} from './Raid';

/**
 * Asks the player whether to blockade an opponent on the colony they trade with, without a raid.
 *
 * The `andThen` callback runs once that is settled, also if there is nobody to blockade.
 */
export class SelectTradeBlockade extends DeferredAction {
  constructor(player: IPlayer, private colony: IColony) {
    super(player);
  }

  private getTargets(): ReadonlyArray<IPlayer> {
    if (!Raid.canRaid(this.player)) {
      return [];
    }
    return this.player.opponents.filter((target) => !target.isMarsBot && ConflictExpansion.isBlockadeTarget(target, this.colony));
  }

  public execute(): PlayerInput | undefined {
    const targets = this.getTargets();
    if (targets.length === 0) {
      this.cb(undefined);
      return undefined;
    }

    const options = targets.map((target) =>
      new SelectOption(message('Blockade ${0}', (b) => b.player(target)), 'Blockade').andThen(() => {
        ConflictExpansion.blockade(this.player, target, this.colony);
        this.cb(undefined);
        return undefined;
      }));
    return new OrOptions(
      ...options,
      new SelectOption('Do not blockade').andThen(() => {
        this.cb(undefined);
        return undefined;
      }),
    ).setTitle(message('Select opponent to blockade at ${0}', (b) => b.colony(this.colony)));
  }
}
