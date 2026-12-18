import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {ActionCard} from '@/server/cards/ActionCard';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class Barracks extends ActionCard implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.BARRACKS,
      tags: [Tag.MILITARY, Tag.BUILDING],
      cost: 11,

      action: {
        spend: {steel: 1},
        conflict: {troops: 2},
      },

      metadata: {
        cardNumber: 'RPC12',
        renderData: CardRenderer.builder((b) => {
          b.action('Spend 1 steel to gain 2 troops.', (eb) => {
            eb.steel(1).startAction.troops(2);
          });
        }),
      },
    });
  }
}
