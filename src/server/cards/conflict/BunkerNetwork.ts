import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class BunkerNetwork extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.BUNKER_NETWORK,
      tags: [Tag.BUILDING],
      cost: 10,

      requirements: {cities: 1},
      behavior: {
        conflict: {defense: 2},
      },

      metadata: {
        description: 'Requires 1 city. Increase your Defense 2 steps.',
        cardNumber: 'RPC04',
        renderData: CardRenderer.builder((b) => {
          b.defense(2);
        }),
      },
    });
  }
}
