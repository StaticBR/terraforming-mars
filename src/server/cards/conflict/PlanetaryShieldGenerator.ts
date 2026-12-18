import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class PlanetaryShieldGenerator extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.PLANETARY_SHIELD_GENERATOR,
      tags: [Tag.POWER, Tag.BUILDING],
      cost: 22,

      requirements: {oxygen: 6},
      behavior: {
        conflict: {defense: 4},
        production: {energy: -1},
      },

      metadata: {
        description: 'Requires 6% oxygen. Increase your Defense 4 steps and decrease your energy production 1 step.',
        cardNumber: 'RPC06',
        renderData: CardRenderer.builder((b) => {
          b.production((pb) => pb.minus().energy(1)).br;
          b.defense(4);
        }),
      },
    });
  }
}
