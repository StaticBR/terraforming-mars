import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class Armory extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.ARMORY,
      tags: [Tag.MILITARY, Tag.BUILDING],
      cost: 14,

      behavior: {
        conflict: {troopProduction: 1},
        production: {steel: 1},
      },

      metadata: {
        description: 'Increase your troop production 1 step and your steel production 1 step.',
        cardNumber: 'RPC03',
        renderData: CardRenderer.builder((b) => {
          b.production((pb) => pb.troops(1).br.plus().steel(1));
        }),
      },
    });
  }
}
