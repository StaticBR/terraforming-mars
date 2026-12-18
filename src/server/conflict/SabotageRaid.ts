import {SABOTAGE_GAIN} from '@/common/conflict/constants';
import {Resource} from '@/common/Resource';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectOption} from '@/server/inputs/SelectOption';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

const SABOTAGEABLE: ReadonlyArray<Resource> = [Resource.STEEL, Resource.TITANIUM, Resource.PLANTS, Resource.ENERGY, Resource.HEAT];

/** A raid that cuts one of the target's standard production by one step and gives the attacker that resource. */
export class SabotageRaid implements IRaidHandler {
  public readonly label = 'Sabotage production';

  public canAffect(request: RaidRequest): boolean {
    return this.getTargets(request).length > 0;
  }

  public applyEffect(request: RaidRequest): PlayerInput | undefined {
    const {attacker, target} = request;
    const options = this.getTargets(request).map((resource) => {
      return new SelectOption(
        message('Reduce ${0} production of ${1}, gain ${2} ${0}', (b) => b.string(resource).player(target).number(SABOTAGE_GAIN)),
        'Sabotage production')
        .andThen(() => {
          target.production.add(resource, -1, {log: true, from: {player: attacker}});
          attacker.stock.add(resource, SABOTAGE_GAIN, {log: true});
          return undefined;
        });
    });
    return new OrOptions(...options)
      .setTitle(message('Select production to sabotage on ${0}', (b) => b.player(target)))
      .reduce();
  }

  private getTargets({attacker, target}: RaidRequest): Array<Resource> {
    return SABOTAGEABLE.filter((resource) => target.canHaveProductionReduced(resource, 1, attacker));
  }
}
