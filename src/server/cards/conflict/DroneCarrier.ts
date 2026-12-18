import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardResource} from '@/common/CardResource';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IActionCard} from '@/server/cards/ICard';
import {IPlayer} from '@/server/IPlayer';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectOption} from '@/server/inputs/SelectOption';
import {DRONE_CARRIER_ATTACK, DRONE_CARRIER_FLOATER_COST} from '@/common/conflict/constants';

export class DroneCarrier extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.DRONE_CARRIER,
      tags: [Tag.VENUS, Tag.MILITARY],
      cost: 15,
      resourceType: CardResource.FLOATER,
      requirements: {venus: 8},

      metadata: {
        cardNumber: 'RPC15',
        renderData: CardRenderer.builder((b) => {
          b.effect('Each floater here gives +1 Defense.', (eb) => {
            eb.resource(CardResource.FLOATER).startEffect.defense(1);
          }).br;
          b.action('Add 1 floater here, or remove 2 floaters here for +2 Attack on your next raid.', (ab) => {
            ab.empty().startAction.resource(CardResource.FLOATER).or().minus().resource(CardResource.FLOATER, 2).text('+2 attack', {size: Size.SMALL});
          });
        }),
        description: {text: 'Requires Venus 8%.', align: 'right'},
      },
    });
  }

  public getRaidDefenseBonus(): number {
    return this.resourceCount;
  }

  public canAct(): boolean {
    return true;
  }

  public action(player: IPlayer) {
    const add = new SelectOption('Add 1 floater here', 'Add floater').andThen(() => {
      player.addResourceTo(this, {qty: 1, log: true});
      return undefined;
    });
    if (this.resourceCount < DRONE_CARRIER_FLOATER_COST) {
      return add.cb(undefined);
    }
    return new OrOptions(
      add,
      new SelectOption('Remove 2 floaters here for +2 Attack on your next raid', 'Remove floaters').andThen(() => {
        player.removeResourceFrom(this, DRONE_CARRIER_FLOATER_COST, {log: true});
        player.conflictData.nextRaidAttack += DRONE_CARRIER_ATTACK;
        return undefined;
      }),
    );
  }
}
