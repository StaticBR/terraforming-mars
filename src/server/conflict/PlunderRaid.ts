import {PLUNDER_LOOT} from '@/common/conflict/constants';
import {StealResources} from '@/server/deferredActions/StealResources';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectOption} from '@/server/inputs/SelectOption';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that steals one kind of standard resource. */
export class PlunderRaid implements IRaidHandler {
  public readonly label = 'Plunder';

  public canAffect(request: RaidRequest): boolean {
    return this.getLoot(request).length > 0;
  }

  public applyEffect(request: RaidRequest): PlayerInput | undefined {
    const {attacker, target} = request;
    const options = this.getLoot(request).map(({resource, amount}) => {
      const quantity = StealResources.getQuantity(target, resource, amount);
      return new SelectOption(
        message('Steal ${0} ${1} from ${2}', (b) => b.number(quantity).string(resource).player(target)),
        'Steal')
        .andThen(() => {
          target.stock.steal(resource, quantity, attacker, {log: true});
          return undefined;
        });
    });
    return new OrOptions(...options)
      .setTitle(message('Select what to steal from ${0}', (b) => b.player(target)))
      .reduce();
  }

  private getLoot({attacker, target, loot}: RaidRequest) {
    return (loot ?? PLUNDER_LOOT).filter(({resource, amount}) => {
      return StealResources.getCandidates(attacker, resource, amount).includes(target);
    });
  }
}
